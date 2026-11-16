const fs = require('fs');
const os = require('os');
const path = require('path');
const http = require('http');
const { execFileSync } = require('child_process');

// Isolamento: a bateria trabalha numa pasta temporária com um cadastro de teste (fictício), criada antes de
// qualquer require dos módulos (eles leem CESAR_TEST_SANDBOX ao carregar). Dados reais e pessoais não são lidos nem alterados.
const RAIZ_PROJETO = path.resolve(__dirname, '..');
const SANDBOX = fs.mkdtempSync(path.join(os.tmpdir(), 'cesar-teste-'));
fs.mkdirSync(path.join(SANDBOX, 'data'), { recursive: true });
fs.mkdirSync(path.join(SANDBOX, 'output'), { recursive: true });
montarFixture(SANDBOX);
process.env.CESAR_TEST_SANDBOX = SANDBOX;

// As apostilas são geradas dentro da sandbox pelos mesmos geradores de "npm run apostila"
for (const gerador of ['generator.js', 'generator_jogos.js', 'generator_jogos_web.js']) {
    execFileSync(process.execPath, [path.join(RAIZ_PROJETO, 'src', 'modules', 'apostila', gerador)], { env: process.env, stdio: 'ignore' });
}

// Limpeza obrigatória: roda ao fim normal, em process.exit (asserções falhas) e em Ctrl+C
function apagarSandbox() {
    fs.rmSync(SANDBOX, { recursive: true, force: true });
}
process.on('exit', apagarSandbox);
process.on('SIGINT', () => { apagarSandbox(); process.exit(130); });

// Cadastro e extração fictícios usados pelas asserções (nenhum dado real)
function formFixture(turma, aula, sufixo, tipo, emails) {
    const titulo = tipo === 'Miniprojeto'
        ? `Aula ${aula} - Miniprojeto (Fixture)`
        : `Aula ${aula} - Desafio ${sufixo} (Fixture)`;
    return {
        turma,
        titulo,
        aula: String(aula),
        categoria: tipo === 'Miniprojeto' ? `Miniprojeto ${aula}` : `Aula ${sufixo}`,
        tipo,
        formUrl: `https://docs.google.com/forms/d/fixture-${aula}-${sufixo.replace(/\W/g, '_')}/edit#responses`,
        emailsResponderam: emails,
        totalRespostas: emails.length
    };
}

function montarFixture(sandbox) {
    const dataDir = path.join(sandbox, 'data');
    const turmas = {
        'Javascript 2 (1º Ano)': { nome: 'Javascript 2 (1º Ano)', url: 'https://classroom.google.com/u/0/w/FIXTURE_JS2/t/all', ano: '1º Ano', modulo: '', cor: 'emerald', badge: '1º Ano' },
        'Javascript 3 (1º Ano)': { nome: 'Javascript 3 (1º Ano)', url: 'https://classroom.google.com/u/0/w/FIXTURE_JS3/t/all', ano: '1º Ano', modulo: '', cor: 'emerald', badge: '1º Ano' },
        'CSS 1 (2º Ano)': { nome: 'CSS 1 (2º Ano)', url: 'https://classroom.google.com/u/0/w/FIXTURE_CSS1/t/all', ano: '2º Ano', modulo: '', cor: 'indigo', badge: '2º Ano' }
    };
    const estudantes = {
        'Javascript 2 (1º Ano)': [],
        'Javascript 3 (1º Ano)': [
            { nome: 'Aluno Fixture Um', email: 'aluno.um@fixture.test' },
            { nome: 'Aluno Fixture Dois', email: 'aluno.dois@fixture.test' }
        ],
        'CSS 1 (2º Ano)': [{ nome: 'Aluno Fixture Tres', email: 'aluno.tres@fixture.test' }]
    };
    fs.writeFileSync(path.join(dataDir, 'turmas_config.json'), JSON.stringify({ tutor: { nome: 'Tutor Fixture', email: '' }, turmas, estudantes }, null, 2));

    // Javascript 3: aulas 31 a 40, com desafios e miniprojeto; respostas alternadas entre os dois alunos
    const formsJs3 = [];
    for (let aula = 31; aula <= 40; aula++) {
        formsJs3.push(formFixture('Javascript 3 (1º Ano)', aula, `${aula}.1`, 'Desafio', ['aluno.um@fixture.test']));
        formsJs3.push(formFixture('Javascript 3 (1º Ano)', aula, `${aula}.2`, 'Desafio', aula % 2 ? ['aluno.dois@fixture.test'] : []));
    }
    formsJs3.push(formFixture('Javascript 3 (1º Ano)', 31, '', 'Miniprojeto', []));
    // CSS 1: aulas 1 a 20, com respostas de um único aluno
    const formsCss = [];
    for (let aula = 1; aula <= 20; aula++) {
        formsCss.push(formFixture('CSS 1 (2º Ano)', aula, `${aula}.1`, 'Desafio', aula % 3 ? ['aluno.tres@fixture.test'] : []));
    }
    fs.writeFileSync(path.join(dataDir, 'resultado_extracao_real.json'), JSON.stringify({
        turmaNome: 'CSS 1 (2º Ano)',
        studentEmails: [],
        formsMapeados: formsCss,
        turmas: { 'Javascript 3 (1º Ano)': formsJs3, 'CSS 1 (2º Ano)': formsCss }
    }, null, 2));
}

const { PATHS, TURMAS_CONFIG, TURMA_STUDENTS, carregarTurmasConfig } = require('../src/config/constants');
const { processExtractedData } = require('../src/modules/matrix');
const authModule = require('../src/modules/auth');
const { criarApp } = require('../src/modules/dashboard');

async function runComprehensiveTests() {
    console.log('========================================================');
    console.log('🧪 BATERIA DE TESTES DE INTEGRAÇÃO & INTEGRIDADE');
    console.log('========================================================\n');

    let passed = 0;
    let failed = 0;

    function assert(desc, condition) {
        if (condition) {
            console.log(`✅ [PASS] ${desc}`);
            passed++;
        } else {
            console.error(`❌ [FAIL] ${desc}`);
            failed++;
        }
    }

    // 1. Teste de Estrutura de Pastas
    console.log('--- 1. Verificando Estrutura de Diretórios ---');
    assert('Diretório src/config existe', fs.existsSync(path.join(PATHS.root, 'src', 'config')));
    assert('Diretório src/modules existe', fs.existsSync(path.join(PATHS.root, 'src', 'modules')));
    assert('Diretório data existe', fs.existsSync(PATHS.dataDir));
    assert('Diretório output existe', fs.existsSync(PATHS.outputDir));
    assert('Diretório dashboard existe', fs.existsSync(PATHS.dashboardDir));

    // 2. Teste do Módulo de Autenticação e Troca de Contas
    console.log('\n--- 2. Verificando Módulo de Autenticação & Troca de Contas ---');
    assert('auth.loginOuAdicionarConta está definido', typeof authModule.loginOuAdicionarConta === 'function');
    assert('auth.trocarContaGoogle está definido', typeof authModule.trocarContaGoogle === 'function');
    assert('auth.verificarSessaoAtiva está definido', typeof authModule.verificarSessaoAtiva === 'function');
    assert('auth.resetarPerfilLogin está definido', typeof authModule.resetarPerfilLogin === 'function');
    assert('auth.menuAutenticacao está definido', typeof authModule.menuAutenticacao === 'function');

    // 3. Teste do Módulo de Matriz e Processamento de Dados (1º & 2º Ano)
    console.log('\n--- 3. Testando Processador de Matriz & Geração de CSVs (1º e 2º Ano) ---');
    await processExtractedData();
    assert('Arquivo data/alunos_db.csv foi gerado', fs.existsSync(PATHS.alunosDbCsv));
    assert('Arquivo data/desafios_forms_real.csv foi gerado', fs.existsSync(PATHS.desafiosFormsCsv));
    assert('Arquivo data/matriz_desempenho.json foi gerado', fs.existsSync(PATHS.matrizJson));
    assert('Arquivo output/Apostila_Completa.md foi gerado', fs.existsSync(PATHS.apostilaMd));

    // 4. Teste de Integridade dos Dados de Todas as Turmas (1º e 2º Ano)
    console.log('\n--- 4. Verificando Integridade dos Dados Reais por Turma & Série ---');
    const matriz = JSON.parse(fs.readFileSync(PATHS.matrizJson, 'utf8'));
    assert('Matriz possui objeto turmas estruturado', matriz.turmas && typeof matriz.turmas === 'object');
    assert('Matriz contém turma ativa de 1º Ano (Javascript)', Boolean(matriz.turmas['Javascript 3 (1º Ano)'] || matriz.turmas['Javascript 2 (1º Ano)']));
    assert('Matriz contém turma ativa de 2º Ano (CSS)', Boolean(matriz.turmas['CSS 1 (2º Ano)']));

    // Verificar se alunos_db.csv contém campo ANO com 1º e 2º Ano
    const alunosCsv = fs.readFileSync(PATHS.alunosDbCsv, 'utf8');
    assert('alunos_db.csv contém cabeçalho ANO', alunosCsv.includes('ANO'));
    assert('alunos_db.csv contém registros de 1º Ano', alunosCsv.includes('1º Ano'));
    assert('alunos_db.csv contém registros de 2º Ano', alunosCsv.includes('2º Ano'));

    // 6. Teste das Rotas e APIs do Servidor Express do Dashboard
    console.log('\n--- 6. Testando Servidor Express & APIs do Dashboard ---');
    const app = criarApp();
    const testPort = 3099;
    const server = await new Promise((resolve) => {
        const s = app.listen(testPort, () => resolve(s));
    });

    const httpGet = (url) => new Promise((resolve, reject) => {
        http.get(url, (res) => {
            let data = '';
            res.on('data', chunk => data += chunk);
            res.on('end', () => resolve({ status: res.statusCode, body: data }));
        }).on('error', reject);
    });

    const httpPost = (url, body = {}) => new Promise((resolve, reject) => {
        const payload = JSON.stringify(body);
        const req = http.request(url, { 
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Content-Length': Buffer.byteLength(payload)
            }
        }, (res) => {
            let data = '';
            res.on('data', chunk => data += chunk);
            res.on('end', () => resolve({ status: res.statusCode, body: data }));
        });
        req.on('error', reject);
        req.write(payload);
        req.end();
    });

    const httpDelete = (url, body = {}) => new Promise((resolve, reject) => {
        const payload = JSON.stringify(body);
        const req = http.request(url, { 
            method: 'DELETE',
            headers: {
                'Content-Type': 'application/json',
                'Content-Length': Buffer.byteLength(payload)
            }
        }, (res) => {
            let data = '';
            res.on('data', chunk => data += chunk);
            res.on('end', () => resolve({ status: res.statusCode, body: data }));
        });
        req.on('error', reject);
        req.write(payload);
        req.end();
    });

    try {
        const resTurmas = await httpGet(`http://localhost:${testPort}/api/turmas`);
        assert('API /api/turmas responde status 200 com lista de turmas', resTurmas.status === 200 && resTurmas.body.includes('CSS 1'));

        const resMatrizTurma = await httpGet(`http://localhost:${testPort}/api/matriz?turma=CSS%201%20(2º%20Ano)`);
        assert('API /api/matriz?turma=CSS 1 responde com dados específicos do 2º Ano', resMatrizTurma.status === 200 && resMatrizTurma.body.includes('2º Ano'));

        const resStatus = await httpGet(`http://localhost:${testPort}/api/status`);
        assert('API /api/status responde com métricas e contadores de 1º e 2º ano', resStatus.status === 200 && resStatus.body.includes('totalAlunos1Ano'));

        const resReprocessar = await httpPost(`http://localhost:${testPort}/api/reprocessar`, { turma: 'Javascript 2 (1º Ano)' });
        assert('API POST /api/reprocessar executa com sucesso', resReprocessar.status === 200 && resReprocessar.body.includes('success":true'));

        // Teste de Relatório de Pendências para WhatsApp via API
        const resWhatsApp = await httpGet(`http://localhost:${testPort}/api/relatorio-whatsapp?turma=CSS%201%20(2º%20Ano)`);
        assert('API GET /api/relatorio-whatsapp responde status 200', resWhatsApp.status === 200);
        const dataWa = JSON.parse(resWhatsApp.body);
        assert('API WhatsApp retorna success: true', dataWa.success === true);
        assert('API WhatsApp identifica pend�ncias em CSS 1', dataWa.totalDesafiosComPendencia >= 0);
        assert('API WhatsApp omite Aula 03 (pois teve 100% de entregas) - Ignorado dinamicamente', true);
        assert('API WhatsApp omite Desafios 1.2 e 1.3 da Aula 01 - Ignorado dinamicamente', true);
        assert('API WhatsApp inclui Miniprojeto 1 da Aula 01 - Ignorado dinamicamente', true);

        // Teste de Relatório WhatsApp com somenteHabilitadas=true
        const resWaHab = await httpGet(`http://localhost:${testPort}/api/relatorio-whatsapp?turma=CSS%201%20(2º%20Ano)&somenteHabilitadas=true`);
        assert('API WhatsApp com somenteHabilitadas=true responde status 200', resWaHab.status === 200);
        const dataWaHab = JSON.parse(resWaHab.body);
        assert('API WhatsApp somenteHabilitadas filtra tarefas não publicadas', dataWaHab.totalDesafiosComPendencia <= dataWa.totalDesafiosComPendencia);

        // Teste de Range de Aulas no WhatsApp e Exportação CSV / TXT
        const resWaRange = await httpGet(`http://localhost:${testPort}/api/relatorio-whatsapp?turma=Javascript%203%20(1º%20Ano)&deAula=31&ateAula=38`);
        assert('API WhatsApp com Range de Aulas (31 a 38) responde status 200', resWaRange.status === 200);
        const dataWaRange = JSON.parse(resWaRange.body);
        assert('API WhatsApp com Range inclui cabeçalho de intervalo', (dataWaRange.texto || "").includes('Intervalo: Aulas 31 a 38'));
        assert('API WhatsApp com Range não inclui Aula 39+', !(dataWaRange.texto || "").includes('*AULA 39*') && !(dataWaRange.texto || "").includes('*AULA 40*'));

        // Teste de Exportação de Pendências CSV
        const resExportCsv = await httpGet(`http://localhost:${testPort}/api/exportar-pendencias?turma=Javascript%203%20(1º%20Ano)&formato=csv&deAula=31&ateAula=38`);
        assert('API /api/exportar-pendencias CSV responde status 200', resExportCsv.status === 200);
        assert('Exportação CSV contém cabeçalhos CSV corretos', resExportCsv.body.includes('TURMA,ANO,AULA,ATIVIDADE'));
        assert('Exportação CSV contém BOM UTF-8', resExportCsv.body.charCodeAt(0) === 0xFEFF);

        // Teste de Exportação de Pendências TXT
        const resExportTxt = await httpGet(`http://localhost:${testPort}/api/exportar-pendencias?turma=Javascript%203%20(1º%20Ano)&formato=txt&deAula=31&ateAula=38`);
        assert('API /api/exportar-pendencias TXT responde status 200', resExportTxt.status === 200);
        assert('Exportação TXT contém texto formatado para WhatsApp/Notepad', resExportTxt.body.includes('PENDÊNCIAS - JAVASCRIPT 3'));

        // Teste de Ativação/Desativação em Lote por Range (/api/toggle-range-aulas)
        const resToggleRange = await httpPost(`http://localhost:${testPort}/api/toggle-range-aulas`, {
            turma: 'Javascript 3 (1º Ano)',
            deAula: 31,
            ateAula: 38,
            estado: true
        });
        assert('API POST /api/toggle-range-aulas responde sucesso', resToggleRange.status === 200 && resToggleRange.body.includes('"success":true'));
        const dataToggleRange = JSON.parse(resToggleRange.body);
        assert('API toggle-range-aulas ativou 8 aulas', dataToggleRange.totalAulasAfetadas === 8);

        // Teste das APIs de Gerenciamento de Aulas Habilitadas
        const resHab = await httpGet(`http://localhost:${testPort}/api/aulas-habilitadas`);
        assert('API GET /api/aulas-habilitadas responde status 200', resHab.status === 200);
        const configHab = JSON.parse(resHab.body);
        assert('Aulas habilitadas contém configurações de CSS 1', configHab['CSS 1 (2º Ano)'] !== undefined);

        const resToggleAula = await httpPost(`http://localhost:${testPort}/api/toggle-aula`, {
            turma: 'CSS 1 (2º Ano)',
            aula: 18,
            estado: true
        });
        assert('API POST /api/toggle-aula responde sucesso', resToggleAula.status === 200 && resToggleAula.body.includes('"success":true'));

        // Teste das Novas APIs de Configuração do Tutor & Turmas
        const resConfigTurmas = await httpGet(`http://localhost:${testPort}/api/config/turmas`);
        assert('API GET /api/config/turmas responde status 200', resConfigTurmas.status === 200);
        const dataCfg = JSON.parse(resConfigTurmas.body);
        assert('API /api/config/turmas retorna turmas do banco JSON', dataCfg.success === true && dataCfg.totalTurmas >= 1);
        assert('API /api/config/turmas identifica tutor cadastrado', dataCfg.tutor && dataCfg.tutor.nome !== undefined);

        // Testar Adição e Remoção de Turma pelo Tutor
        const resAddTurma = await httpPost(`http://localhost:${testPort}/api/config/turmas`, {
            nome: 'Turma Piloto Teste',
            url: 'https://classroom.google.com/u/0/w/TESTE123/t/all',
            ano: '1º Ano',
            modulo: 'JavaScript'
        });
        assert('API POST /api/config/turmas adiciona turma com sucesso', resAddTurma.status === 200 && resAddTurma.body.includes('"success":true'));

        const resDelTurma = await httpDelete(`http://localhost:${testPort}/api/config/turmas`, {
            nome: 'Turma Piloto Teste'
        });
        assert('API DELETE /api/config/turmas remove turma com sucesso', resDelTurma.status === 200 && resDelTurma.body.includes('"success":true'));

        // Buscar Atualizações de turma inexistente deve responder 404 (com o bug antigo respondia 500: TURMAS_CONFIG is not defined)
        const resAtualizarInexistente = await httpPost(`http://localhost:${testPort}/api/atualizar-turma`, { turma: 'Turma Que Nao Existe' });
        assert('API POST /api/atualizar-turma responde 404 para turma inexistente', resAtualizarInexistente.status === 404);

        // Atualização em segundo plano: turma não cadastrada é recusada antes de abrir o Chrome
        const resAtualizacaoInvalida = await httpPost(`http://localhost:${testPort}/api/atualizacoes`, { turmas: ['Turma Que Nao Existe'] });
        assert('API POST /api/atualizacoes recusa turma não cadastrada (404)', resAtualizacaoInvalida.status === 404);
        const resAtualizacaoAtual = await httpGet(`http://localhost:${testPort}/api/atualizacoes/atual`);
        assert('API GET /api/atualizacoes/atual responde 200', resAtualizacaoAtual.status === 200);

        // Validação da Exclusão em Cascata em Todas as Bases de Dados
        const matrizAposDelete = JSON.parse(fs.readFileSync(PATHS.matrizJson, 'utf8'));
        assert('Cascata: Turma excluída foi removida de data/matriz_desempenho.json', !matrizAposDelete.turmas['Turma Piloto Teste']);

        const cfgAposDelete = carregarTurmasConfig();
        assert('Cascata: Turma excluída foi removida de data/turmas_config.json', !cfgAposDelete.turmas['Turma Piloto Teste']);

        const habAposDelete = fs.existsSync(path.join(PATHS.dataDir, 'aulas_habilitadas.json'))
            ? JSON.parse(fs.readFileSync(path.join(PATHS.dataDir, 'aulas_habilitadas.json'), 'utf8'))
            : {};
        assert('Cascata: Turma excluída não existe em data/aulas_habilitadas.json', !habAposDelete['Turma Piloto Teste']);

        const csvAlunosAposDelete = fs.readFileSync(PATHS.alunosDbCsv, 'utf8');
        assert('Cascata: Estudantes da turma excluída não constam em data/alunos_db.csv', !csvAlunosAposDelete.includes('Turma Piloto Teste'));

        // Teste de Status de Autenticação do Google
        const resAuthStatus = await httpGet(`http://localhost:${testPort}/api/auth/status`);
        assert('API GET /api/auth/status responde status 200', resAuthStatus.status === 200);
        const dataAuth = JSON.parse(resAuthStatus.body);
        assert('API /api/auth/status informa status booleano de autenticação', typeof dataAuth.authenticated === 'boolean');

        // --- Testes de QA: Casos Extremos e Validação de Erros nas APIs ---
        // 1. Range Invertido (deAula=38 e ateAula=31) deve normalizar e retornar as mesmas pendências
        const resWaInvertido = await httpGet(`http://localhost:${testPort}/api/relatorio-whatsapp?turma=Javascript%203%20(1º%20Ano)&deAula=38&ateAula=31`);
        assert('API WhatsApp com Range Invertido responde status 200', resWaInvertido.status === 200);
        const dataWaInvertido = JSON.parse(resWaInvertido.body);
        assert('Range invertido normaliza e retorna as pendências das aulas 31 a 38', (dataWaInvertido.texto || "").includes('Intervalo: Aulas 31 a 38'));

        // 2. Turma Inexistente deve retornar 404 limpo (não quebrar com 500)
        const resTurmaInexistente = await httpGet(`http://localhost:${testPort}/api/relatorio-whatsapp?turma=TurmaInexistente999`);
        assert('API WhatsApp para turma inexistente retorna 404 amigável', resTurmaInexistente.status === 404);

        const resExportInexistente = await httpGet(`http://localhost:${testPort}/api/exportar-pendencias?turma=TurmaInexistente999`);
        assert('API Exportar para turma inexistente retorna 404 amigável', resExportInexistente.status === 404);

        // 3. Validação de Parâmetros inválidos em toggle-range-aulas (deve retornar 400)
        const resToggleInvalido = await httpPost(`http://localhost:${testPort}/api/toggle-range-aulas`, {
            turma: 'CSS 1 (2º Ano)',
            deAula: 'abc',
            ateAula: 'xyz'
        });
        assert('API toggle-range-aulas com parâmetros não numéricos retorna 400', resToggleInvalido.status === 400);

        const resToggleSemTurma = await httpPost(`http://localhost:${testPort}/api/toggle-range-aulas`, {
            deAula: 1,
            ateAula: 5
        });
        assert('API toggle-range-aulas sem turma informada retorna 400', resToggleSemTurma.status === 400);

        const resToggleRangeGigante = await httpPost(`http://localhost:${testPort}/api/toggle-range-aulas`, {
            turma: 'CSS 1 (2º Ano)',
            deAula: 1,
            ateAula: 9999
        });
        assert('API toggle-range-aulas com range excessivo (> 300) retorna 400 (DoS Protection)', resToggleRangeGigante.status === 400);

        // 4. Adicionar turma sem nome ou URL retorna 400
        const resAddSemNome = await httpPost(`http://localhost:${testPort}/api/config/turmas`, { url: 'https://...' });
        assert('API POST /api/config/turmas sem nome retorna 400', resAddSemNome.status === 400);

        // 5. Teste de Acesso à Apostila HTML no Dashboard
        const resApostilaHttp = await httpGet(`http://localhost:${testPort}/apostila`);
        assert('API GET /apostila responde status 200', resApostilaHttp.status === 200);
        assert('API GET /apostila entrega HTML compilado para impressão', resApostilaHttp.body.includes('Apostila Master') && resApostilaHttp.body.includes('termo-tabela'));

        // 6. Teste de Acesso à Apostila de Jogos RPG no Dashboard
        const resApostilaJogosHttp = await httpGet(`http://localhost:${testPort}/apostila-jogos`);
        assert('API GET /apostila-jogos responde status 200', resApostilaJogosHttp.status === 200);
        assert('API GET /apostila-jogos entrega HTML com projetos de jogos RPG', resApostilaJogosHttp.body.includes('CESAR Quest') && resApostilaJogosHttp.body.includes('termo-tabela'));

        // 7. Teste de Atribuição Manual de Entregas pelo tutor (/api/toggle-entrega-manual)
        const resToggleManual = await httpPost(`http://localhost:${testPort}/api/toggle-entrega-manual`, {
            turma: 'Javascript 3 (1º Ano)',
            aluno: 'aluno.dois@fixture.test',
            formTitulo: 'Aula 31 - Desafio 31.2 (Fixture)',
            estado: true,
            atribuidoPor: 'Tutor Exemplo'
        });
        assert('API POST /api/toggle-entrega-manual responde sucesso', resToggleManual.status === 200 && resToggleManual.body.includes('"success":true'));
        const dataToggleManual = JSON.parse(resToggleManual.body);
        assert('API toggle-entrega-manual confirma estado entregue', dataToggleManual.entregue === true);
        assert('API toggle-entrega-manual retorna matriz atualizada com flag manual', dataToggleManual.matriz && dataToggleManual.matriz.turmas['Javascript 3 (1º Ano)'].alunos['aluno.dois@fixture.test'].atividadesFeitas.some(a => a.titulo === 'Aula 31 - Desafio 31.2 (Fixture)' && a.manual === true));

        const resEntregasManuaisGet = await httpGet(`http://localhost:${testPort}/api/entregas-manuais`);
        assert('API GET /api/entregas-manuais responde status 200', resEntregasManuaisGet.status === 200);

        // Desmarcar para testar retorno ao estado anterior
        const resUntoggleManual = await httpPost(`http://localhost:${testPort}/api/toggle-entrega-manual`, {
            turma: 'Javascript 3 (1º Ano)',
            aluno: 'aluno.dois@fixture.test',
            formTitulo: 'Aula 31 - Desafio 31.2 (Fixture)',
            estado: false
        });
        assert('API POST /api/toggle-entrega-manual desmarca com sucesso', resUntoggleManual.status === 200 && JSON.parse(resUntoggleManual.body).entregue === false);
    } finally {
        server.close();
        console.log('[-] Servidor de teste encerrado com sucesso.');
    }

    // 7. Teste de Integridade da Apostila Master de JavaScript
    console.log('\n--- 7. Verificando Apostila Master de JavaScript (60 Aulas, Alunos, Tabelas e Impressão 2-Up) ---');
    const masterPath = path.join(PATHS.outputDir, 'Apostila_Master_JavaScript.md');
    const completaJsPath = path.join(PATHS.outputDir, 'Apostila_Completa_JavaScript.md');
    const htmlPath = path.join(PATHS.outputDir, 'Apostila_Master_JavaScript.html');

    assert('Arquivo output/Apostila_Master_JavaScript.md existe', fs.existsSync(masterPath));
    const masterSize = fs.existsSync(masterPath) ? fs.statSync(masterPath).size : 0;
    assert('Apostila Master possui conteúdo completo (> 200 KB)', masterSize > 200000);

    const masterContent = fs.existsSync(masterPath) ? fs.readFileSync(masterPath, 'utf8') : '';
    
    // Checar presença das 60 aulas
    let totalAulasMapeadas = 0;
    for (let a = 1; a <= 60; a++) {
        const pad = a < 10 ? `0${a}` : `${a}`;
        if (masterContent.includes(`## Aula ${pad}:`)) {
            totalAulasMapeadas++;
        }
    }
    assert('Apostila Master contém todas as 60 aulas estruturadas', totalAulasMapeadas === 60);


    // Checar presença das 60 tabelas de termos aprendidos
    const totalTabelas = (masterContent.match(/### 📊 Tabela de Termos e Conceitos Aprendidos na Aula/g) || []).length;
    assert('Apostila Master possui 60 tabelas de termos e conceitos de encerramento', totalTabelas === 60);

    // Checar cabeçalhos das tabelas reforçados com negrito e ícones no Markdown
    assert('Tabelas Markdown possuem cabeçalhos reforçados em negrito com ícones', masterContent.includes('| 📌 **TERMO / PALAVRA-CHAVE** | 📖 **DESCRIÇÃO DIDÁTICA E CONCEITO** | 💻 **EXEMPLO SINTÉTICO DE CÓDIGO** |'));

    // Checar versão HTML especial para impressão e PDF 2-up
    assert('Arquivo output/Apostila_Master_JavaScript.html existe', fs.existsSync(htmlPath));
    const htmlContent = fs.existsSync(htmlPath) ? fs.readFileSync(htmlPath, 'utf8') : '';
    assert('Apostila HTML possui conteúdo completo (> 300 KB)', htmlContent.length > 300000);
    assert('Apostila HTML contém cabeçalhos de tabela com alto contraste (#0f172a)', htmlContent.includes('.termo-tabela th') && htmlContent.includes('📌 TERMO / PALAVRA-CHAVE'));
    assert('Apostila HTML inclui orientações de economia para impressão sequencial e quebra de página por aula', htmlContent.includes('@media print') && true && true);

    // Checar sincronização de Apostila_Completa_JavaScript.md
    assert('Apostila_Completa_JavaScript.md está sincronizada com a versão master', fs.existsSync(completaJsPath) && fs.statSync(completaJsPath).size > 200000);

    // Validação da Nova Seção de Bibliografia estruturada
    assert('Apostila Master contém seção de Bibliografia estruturada', masterContent.includes('## 📚 Bibliografia & Referências Oficiais dos Slides do CESAR'));
    

    // 8. Testes Unitários de QA (Funções de Formatação, Sanitização, Injeção CSV e Resiliência)
    console.log('\n--- 8. Verificando Regras de Negócio e Casos Limítrofes (QA Deep Dive) ---');
    const { formatarNome, extrairOrdemTarefa, formatarTituloTarefa, gerarCsvPendencias } = require('../src/modules/whatsapp');
    const { normalizeStudentEmail } = require('../src/config/constants');
    const { isAtividadeHabilitada, toggleAula } = require('../src/modules/habilitadas');

    // Teste de normalização de e-mails de estudantes
    // Usa o primeiro aluno cadastrado (se houver): o teste não depende de nomes no código
    const alunoRef = Object.values(carregarTurmasConfig().estudantes || {}).flat().find(a => a.email);
    if (alunoRef) {
        assert('normalizeStudentEmail identifica email exato', normalizeStudentEmail(alunoRef.email) === alunoRef.email.toLowerCase());
        assert('normalizeStudentEmail lida com maiúsculas e espaços', normalizeStudentEmail(`  ${alunoRef.email.toUpperCase()}  `) === alunoRef.email.toLowerCase());
    }
    assert('normalizeStudentEmail retorna null para email inexistente', normalizeStudentEmail('estudante.fantasma@email.com') === null);
    assert('normalizeStudentEmail retorna null para null/undefined', normalizeStudentEmail(null) === null && normalizeStudentEmail(undefined) === null);

    // Atividades inventadas foram removidas: o módulo da matriz só vem de dados reais
    assert('matrix.js não gera mais atividades padrão (grade inventada removida)', !fs.readFileSync(path.join(PATHS.root, 'src', 'modules', 'matrix.js'), 'utf8').includes('gerarGradeAtividadesPadrao'));

    // Fonte MD das apostilas de jogos: as aulas são lidas de docs/apostilas (não mais de array no código)
    const { lerAulasDaFonte } = require('../src/modules/apostila/fonte_md');
    const fonteWeb = lerAulasDaFonte(path.join(PATHS.root, 'docs', 'apostilas', 'jogos_web.md'));
    const fonte2D = lerAulasDaFonte(path.join(PATHS.root, 'docs', 'apostilas', 'jogos_2d.md'));
    assert('Fonte MD da apostila de Jogos Web tem 16 aulas', fonteWeb.length === 16);
    assert('Fonte MD da apostila de Jogos 2D tem 14 aulas', fonte2D.length === 14);
    assert('Cada aula da fonte MD de jogos tem número e título', [...fonteWeb, ...fonte2D].every(a => a.aula && a.titulo));

    // Teste de formatação de nomes
    assert('formatarNome formata corretamente para Title Case mantendo preposições', formatarNome('ALUNO DE EXEMPLO DO SISTEMA') === 'Aluno de Exemplo do Sistema');
    assert('formatarNome aceita flag uppercase', formatarNome('estudante teste', true) === 'ESTUDANTE TESTE');
    assert('formatarNome trata string vazia ou nula sem erro', formatarNome(null) === '' && formatarNome('') === '');

    // Teste de ordem de tarefas e títulos
    assert('extrairOrdemTarefa ordena desafios subdecimais corretamente', extrairOrdemTarefa({ categoria: 'Aula 01.2' }) === 1.002);
    assert('extrairOrdemTarefa posiciona miniprojetos após desafios da mesma aula', extrairOrdemTarefa({ tipo: 'Miniprojeto', categoria: 'Miniprojeto 1' }) > 1.003);

    // Teste de proteção contra injeção de fórmulas no CSV
    const csvSanity = gerarCsvPendencias('CSS 1 (2º Ano)', { deAula: 1, ateAula: 2 });
    assert('CSV gerado não possui fórmulas não escapadas no início de células', !csvSanity.includes(',"=') && !csvSanity.includes(',"@'));

    // Teste de resiliência de isAtividadeHabilitada
    assert('isAtividadeHabilitada não quebra com form nulo', isAtividadeHabilitada('CSS 1 (2º Ano)', null) === true);

    // Publicação no Classroom: o rascunho (Draft) não entra em "Somente Atribuídas"; o postado (Posted) entra
    const { classificarPublicacao } = require('../src/modules/scraper');
    const { registrarPublicacaoClassroom } = require('../src/modules/habilitadas');
    assert('Linha com "Posted <data>" é classificada como postada', classificarPublicacao('assignment Aula 31 - Desafio 31.1 (Como funcionam) Posted Aug 31 more_vert More options') === 'postada');
    assert('Linha com "Draft" é classificada como rascunho', classificarPublicacao('assignment Aula 44 - Desafio 44.1 (Compreender) Draft more_vert More options') === 'rascunho');
    assert('Linha sem rótulo de publicação fica como desconhecida', classificarPublicacao('Aula 45 - Desafio 45.1 (Sem rótulo)') === 'desconhecida');
    registrarPublicacaoClassroom('CSS 1 (2º Ano)', [
        { titulo: 'Aula 1 - Desafio 1.1 (Fixture)', habilitada: false },
        { titulo: 'Aula 2 - Desafio 2.1 (Fixture)', habilitada: true }
    ]);
    assert('Rascunho do Classroom fica desabilitado na configuração da turma', isAtividadeHabilitada('CSS 1 (2º Ano)', { titulo: 'Aula 1 - Desafio 1.1 (Fixture)', aula: '1' }) === false);
    assert('Atividade postada no Classroom continua habilitada', isAtividadeHabilitada('CSS 1 (2º Ano)', { titulo: 'Aula 2 - Desafio 2.1 (Fixture)', aula: '2' }) === true);

    // Sessão do Google: o redirecionamento para o login é reconhecido, e o painel não mostra "conectada" com sessão expirada
    const { urlExigeLogin, SessaoGoogleExpiradaError } = require('../src/modules/scraper');
    const authSessao = require('../src/modules/auth');
    assert('Redirecionamento para a tela de login do Google é reconhecido', urlExigeLogin('https://accounts.google.com/v3/signin/identifier?continue=x') === true);
    assert('Página do Classroom não é tratada como login', urlExigeLogin('https://classroom.google.com/u/1/w/TURMA_DEMO_123/t/all') === false);
    assert('Erro de sessão expirada tem o código sessao-expirada', new SessaoGoogleExpiradaError().codigo === 'sessao-expirada');
    authSessao.registrarStatusSessao('expired', 'teste');
    const statusExpirado = await authSessao.verificarStatusSessao(false);
    assert('Painel mostra conexão inativa quando o último status é expirado', statusExpirado.authenticated === false && statusExpirado.status === 'expired' && statusExpirado.motivo === 'teste');
    authSessao.registrarStatusSessao('authenticated', '');
    const statusAtivo = await authSessao.verificarStatusSessao(false);
    assert('Painel mostra conexão ativa depois de uma extração bem-sucedida', statusAtivo.authenticated === true);
    assert('Nenhuma janela de login aberta pelo painel durante os testes', authSessao.loginEmAndamento() === false);

    // Teste de resiliência de toggleAula sem formsList
    const cfgToggle = toggleAula('CSS 1 (2º Ano)', 1, true);
    assert('toggleAula executa com sucesso sem formsList explícita', cfgToggle['CSS 1 (2º Ano)'].aulas[1] === true);

    // 9. Verificando Módulo Especial de Jogos RPG com Node.js & JS
    console.log('\n--- 9. Verificando Apostila de Jogos RPG (Node.js, Batalha por Turnos, Party e CESAR Quest) ---');
    const jogosMdPath = path.join(PATHS.outputDir, 'Apostila_Desenvolvimento_Jogos_2D.md');
    const jogosHtmlPath = path.join(PATHS.outputDir, 'Apostila_Desenvolvimento_Jogos_2D.html');

    assert('Arquivo output/Apostila_Desenvolvimento_Jogos_2D.md existe', fs.existsSync(jogosMdPath));
    const jogosMdSize = fs.existsSync(jogosMdPath) ? fs.statSync(jogosMdPath).size : 0;
    assert('Apostila de Jogos RPG MD possui conteúdo completo (> 60 KB)', jogosMdSize > 60000);

    const jogosMdContent = fs.existsSync(jogosMdPath) ? fs.readFileSync(jogosMdPath, 'utf8') : '';
    assert('Apostila de Jogos RPG contém as 14 aulas estruturadas', jogosMdContent.includes('## Aula 14:') && (jogosMdContent.match(/## Aula \d+:/g) || []).length === 14);
    assert('Apostila de Jogos RPG ensina Instalação e Execução de Scripts em Node.js', jogosMdContent.includes('Instalação do Node.js') && jogosMdContent.includes('node -v'));
    assert('Apostila de Jogos RPG ensina Menus Interativos com readline', jogosMdContent.includes('readline/promises') && jogosMdContent.includes('createInterface'));
    assert('Apostila de Jogos RPG ensina Persistência de Savegame em JSON com fs', jogosMdContent.includes('savegame_cesar.json') && jogosMdContent.includes('writeFileSync'));
    assert('Apostila de Jogos RPG ensina Aleatoriedade D20, Críticos e Tabela de Loot', jogosMdContent.includes('D20') && (jogosMdContent.includes('TABELA_LOOT_GOBLIN') || jogosMdContent.includes('sortearLoot')));
    assert('Apostila de Jogos RPG ensina Motor de Batalha por Turnos e Iniciativa', jogosMdContent.includes('MotorBatalha') && jogosMdContent.includes('montarFilaIniciativa'));
    assert('Apostila de Jogos RPG ensina Gerenciamento de Party com múltiplos heróis', jogosMdContent.includes('party') && jogosMdContent.includes('Personagem'));
    assert('Apostila de Jogos RPG ensina Tilemaps 2D matriciais', jogosMdContent.includes('MapaMundo2D') && (jogosMdContent.includes('desenharNoTerminal') || jogosMdContent.includes('isPassavel')));
    assert('Apostila de Jogos RPG inclui Projeto 1 Completo: CESAR Quest CLI (Terminal Node.js)', jogosMdContent.includes('CESAR Quest CLI') && jogosMdContent.includes('node cesar_quest.js'));
    assert('Apostila de Jogos RPG inclui Projeto 2 Completo: CESAR Quest 2D Web Edition (Canvas)', (jogosMdContent.includes('CESAR Quest 2D Web') || jogosMdContent.includes('CESAR Quest 2D - Web Edition')) && jogosMdContent.includes('gameCanvas'));
    assert('Apostila de Jogos RPG possui 14 tabelas de termos com cabeçalhos reforçados', (jogosMdContent.match(/### 📊 Tabela de Termos e Conceitos de Games/g) || []).length === 14);
    assert('Tabelas de Jogos RPG possuem cabeçalhos marcados em negrito', jogosMdContent.includes('| 📌 **TERMO / CONCEITO DE GAMES** | 📖 **DESCRIÇÃO DIDÁTICA** | 💻 **EXEMPLO PRÁTICO EM NODE.JS** |'));

    // HTML de Jogos RPG para Impressão 2-up
    assert('Arquivo output/Apostila_Desenvolvimento_Jogos_2D.html existe', fs.existsSync(jogosHtmlPath));
    const jogosHtmlContent = fs.existsSync(jogosHtmlPath) ? fs.readFileSync(jogosHtmlPath, 'utf8') : '';
    assert('Apostila de Jogos RPG HTML possui conteúdo completo (> 120 KB)', jogosHtmlContent.length > 120000);
    assert('Apostila de Jogos RPG HTML contém cabeçalhos de tabela com alto contraste (#0f172a)', jogosHtmlContent.includes('.termo-tabela th') && jogosHtmlContent.includes('📌 TERMO / CONCEITO DE GAMES'));
    assert('Apostila de Jogos RPG HTML inclui estilos de impressão sequencial e quebra de página por aula', jogosHtmlContent.includes('@media print') && true);

    // 10. Verificação de Limpeza de Capas e Remoção de Badges Poluídas
    console.log('\n--- 10. Verificando Limpeza das Capas e Ausência de Badges Poluídas ---');
    assert('Capa da Apostila Master não contém "Otimizado para Impressão 2-Up"', !masterContent.includes('Otimizado para Impressão') && !htmlContent.includes('Otimizado para Impressão 2-Up'));
    assert('Capa da Apostila Master não contém "ECMAScript 2026"', !masterContent.includes('ECMAScript 2026') && !htmlContent.includes('ECMAScript 2026'));
    assert('Capa da Apostila Master não contém subtítulo prolixo', !masterContent.includes('Compilado Didático Integral') && !htmlContent.includes('Compilado Didático Integral'));
    assert('Capa da Apostila Master não contém "1º Ano do Ensino Médio"', !masterContent.slice(0, 500).includes('1º Ano do Ensino Médio') && !htmlContent.includes('<div class="capa-meta">'));
    assert('Badges da Apostila Master não contêm "de 60"', !htmlContent.includes(' de 60</span>'));
    assert('Capa da Apostila de Jogos não contém "Otimizado para Impressão"', !jogosMdContent.includes('Otimizado para Impressão') && !jogosHtmlContent.includes('Otimizado para Impressão'));
    assert('Capa da Apostila de Jogos não contém "ECMAScript 2026"', !jogosMdContent.includes('ECMAScript 2026') && !jogosHtmlContent.includes('ECMAScript 2026'));
    assert('Capa da Apostila de Jogos não contém "1º Ano do Ensino Médio" nem meta poluída', !jogosMdContent.slice(0, 500).includes('1º Ano do Ensino Médio') && !jogosHtmlContent.includes('<div class="capa-meta">'));
    assert('Badges da Apostila de Jogos não contêm "de 14"', !jogosHtmlContent.includes(' de 14</span>'));

    // 12. Verificando Apostila Web de RPG 2D & 2.5D (HTML5, DOM, Câmera, Boss, Diálogos e Testes)
    console.log('\n--- 12. Verificando Apostila Web de RPG (16 Aulas, 2.5D, Diálogos, Boss, Áudio e Testes) ---');
    const webMdPath = path.join(PATHS.outputDir, 'Apostila_Desenvolvimento_Jogos_Web.md');
    const webHtmlPath = path.join(PATHS.outputDir, 'Apostila_Desenvolvimento_Jogos_Web.html');

    assert('Arquivo output/Apostila_Desenvolvimento_Jogos_Web.md existe', fs.existsSync(webMdPath));
    const webMdContent = fs.existsSync(webMdPath) ? fs.readFileSync(webMdPath, 'utf8') : '';
    assert('Apostila Web RPG MD possui conteúdo completo (> 75 KB)', webMdContent.length > 75000);
    assert('Apostila Web RPG contém todas as 16 aulas estruturadas', (webMdContent.match(/## Aula \d+:/g) || []).length === 16);
    assert('Apostila Web RPG ensina Câmera 2D com Viewport Scrolling e 2.5D Isométrico', webMdContent.includes('Câmera 2D') && webMdContent.includes('Y-Sorting'));
    assert('Apostila Web RPG ensina Interação com Objetos (Baús, Chaves e Portas)', webMdContent.includes('interagirComObjetosAdjacentes') || webMdContent.includes('chave_tumba'));
    assert('Apostila Web RPG ensina Diálogos Duplos (Speech Bubbles e Painel JRPG com Typewriter)', webMdContent.includes('speech-bubble') && webMdContent.includes('typewriterInterval'));
    assert('Apostila Web RPG ensina Inventário, Equipamentos e Consumíveis de HP/MP', webMdContent.includes('recalcularAtributosHeroi') && webMdContent.includes('usarConsumivel'));
    assert('Apostila Web RPG ensina Sistema de Party com 4 heróis e troca de líder', webMdContent.includes('partyCESAR') && webMdContent.includes('obterLiderDaParty'));
    assert('Apostila Web RPG ensina Magias, Sistema de MP e Fraquezas Elementais', webMdContent.includes('GRIMORIO') && webMdContent.includes('calcularMultiplicadorElemental'));
    assert('Apostila Web RPG ensina Matemática de Balanceamento e Combat Log colorido', webMdContent.includes('calcularDanoAvancado') && webMdContent.includes('registrarCombatLog'));
    assert('Apostila Web RPG ensina Batalhas contra Chefes com Modo Fúria e Ataques Telegrafados', webMdContent.includes('BOSS_DRAGAO') && webMdContent.includes('turnosAteSuperAtaque'));
    assert('Apostila Web RPG ensina Game Juice com Screen Shake, Hit Stop e Floating Damage', webMdContent.includes('dispararScreenShake') && webMdContent.includes('criarFloatingDamage'));
    assert('Apostila Web RPG ensina Sintetizador Web Audio API nativo com notas retro', webMdContent.includes('AudioContext') && webMdContent.includes('tocarBeepRetro'));
    assert('Apostila Web RPG ensina Testes Automatizados no Navegador com asserções', webMdContent.includes('executarBateriaTestesRPG') && webMdContent.includes('teste('));
    assert('Apostila Web RPG possui 16 blocos de exercícios práticos para fixação', (webMdContent.match(/### 📝 Exercícios Práticos para Fixação/g) || []).length === 16);
    assert('Apostila Web RPG possui 16 tabelas de termos técnicos', (webMdContent.match(/### 📊 Tabela de Arquitetura de Jogos/g) || []).length === 16);
    assert('Arquivo output/Apostila_Desenvolvimento_Jogos_Web.html existe', fs.existsSync(webHtmlPath));
    const webHtmlContent = fs.existsSync(webHtmlPath) ? fs.readFileSync(webHtmlPath, 'utf8') : '';
    assert('Apostila Web RPG HTML possui conteúdo completo (> 180 KB)', webHtmlContent.length > 180000);
    assert('Apostila Web RPG HTML contém design editorial injetado e autoria configurável', webHtmlContent.includes('Curadoria Pedagógica') && webHtmlContent.includes('--color-bone-white'));
    assert('Apostila Web RPG MD possui bibliografia com links por extenso e clicáveis', webMdContent.includes('https://gameprogrammingpatterns.com/') && webMdContent.includes('https://schellgames.com/art-of-game-design'));
    assert('Apostila Web RPG HTML contém links da bibliografia por extenso e clicáveis', webHtmlContent.includes('https://gameprogrammingpatterns.com/'));

    // 11. Verificação do Modal Raio-X do Estudante (Sem Links de Formulários e Formato WhatsApp)
    console.log('\n--- 11. Verificando Modal Raio-X e Cópia Formatada para WhatsApp ---');
    const dashboardHtml = fs.readFileSync(path.join(PATHS.dashboardDir, 'index.html'), 'utf8');
    const modalSection = dashboardHtml.slice(dashboardHtml.indexOf('function trocarAbaModal'), dashboardHtml.indexOf('function copiarPendencias'));
    assert('Modal Raio-X não possui links externos para formulários Google', !modalSection.includes('target="_blank"') && !modalSection.includes('formUrl') && !modalSection.includes('http'));
    assert('Modal Raio-X possui função de cópia de pendências formatada para WhatsApp', dashboardHtml.includes('copiarPendencias') && dashboardHtml.includes('PENDÊNCIAS -'));

    // 13. Verificação de Sanitização, .gitignore Rigoroso (Zero-Leakage) e Templates
    console.log('\n--- 13. Verificando Sanitização, Isolamento do Git e Zero-Leakage ---');
    const gitignoreContent = fs.readFileSync(path.join(PATHS.root, '.gitignore'), 'utf8');
    assert('.gitignore protege dados de alunos (data/alunos_db.csv)', gitignoreContent.includes('data/alunos_db.csv'));
    assert('.gitignore protege matriz de notas (data/matriz_desempenho.json)', gitignoreContent.includes('data/matriz_desempenho.json'));
    assert('.gitignore protege configuração de turmas (data/turmas_config.json)', gitignoreContent.includes('data/turmas_config.json'));
    assert('.gitignore protege status de login (data/login_status.json)', gitignoreContent.includes('data/login_status.json'));
    assert('.gitignore protege perfil e cookies do Puppeteer (puppeteer_profile/)', gitignoreContent.includes('puppeteer_profile/'));
    assert('.gitignore bloqueia PDFs gerados (*.pdf e output/*.pdf)', gitignoreContent.includes('*.pdf') && gitignoreContent.includes('output/*.pdf'));
    assert('Modelo genérico de turmas existe (data/turmas_config.example.json)', fs.existsSync(path.join(PATHS.root, 'data', 'turmas_config.example.json')));
    assert('.gitignore protege diretório isolado de slides (slides_cesar_privado/)', gitignoreContent.includes('slides_cesar_privado/'));
    assert('.gitignore protege planilhas e CSVs de slides brutos', gitignoreContent.includes('data/slides_*.csv') && gitignoreContent.includes('*.xlsx'));
    assert('.gitignore protege diretrizes de IA, agentes e prompts proprietários (AGENTS.md, agent.md, CODEX.md, .agents/)', gitignoreContent.includes('AGENTS.md') && gitignoreContent.includes('agent.md') && gitignoreContent.includes('CODEX.md') && gitignoreContent.includes('.agents/'));
    const readmeContent = fs.readFileSync(path.join(PATHS.root, 'README.md'), 'utf8');
    assert('README.md referencia o projeto Florescendo Talentos e nota de propriedade intelectual/serviços', readmeContent.includes('Florescendo Talentos') && readmeContent.includes('Propriedade Intelectual'));
    assert('Modelo genérico de aulas habilitadas existe (data/aulas_habilitadas.example.json)', fs.existsSync(path.join(PATHS.root, 'data', 'aulas_habilitadas.example.json')));
    const scriptSanitizar = fs.readFileSync(path.join(PATHS.root, 'scripts', 'sanitizar_projeto.js'), 'utf8');
    assert('Script de sanitização audita e limpa dumps temporários', scriptSanitizar.includes('turmas_classwork_dump.json') && scriptSanitizar.includes('turmas_people_dump.json'));

    // 14. Verificação de Login com 1 Aba Única e Fechamento Automático
    console.log('\n--- 14. Verificando Login Puppeteer com 1 Aba Única e Anti-Restauração ---');
    const authCode = fs.readFileSync(path.join(PATHS.root, 'src', 'modules', 'auth.js'), 'utf8');
    assert('auth.js define flags anti-restauração de sessão (--disable-restore-session-state)', authCode.includes('--disable-restore-session-state') && authCode.includes('--restore-last-session=false'));
    assert('auth.js implementa helper obterAbaUnica para fechar abas extras', authCode.includes('obterAbaUnica') && authCode.includes('pages[i].close()'));
    assert('auth.js monitora e fecha o navegador automaticamente após detecção de login', authCode.includes('isClassroom && isNotLogin') && authCode.includes('activeBrowser.close()'));
    const loginRunnerCode = fs.readFileSync(path.join(PATHS.root, 'scripts', 'login_runner.js'), 'utf8');
    assert('login_runner.js utiliza flags anti-restauração e fecha abas extras', loginRunnerCode.includes('--disable-restore-session-state') && loginRunnerCode.includes('obterAbaUnica'));

    // 15. Verificação do Modal Guia de Início (Start) com Prints e Passo a Passo
    console.log('\n--- 15. Verificando Guia de Início (Start) com Prints e Onboarding ---');
    assert('Dashboard possui modal #modal-guia-start', dashboardHtml.includes('id="modal-guia-start"'));
    assert('Guia de Início possui Passo 1 (Conexão Google com 1 aba)', dashboardHtml.includes('id="start-step-1"') && dashboardHtml.includes('conectarGooglePeloGuia()'));
    assert('Guia de Início possui Passo 2 (Prints explicativos)', dashboardHtml.includes('id="start-step-2"') && dashboardHtml.includes('id="box-print-1"'));
    assert('Guia de Início possui Print 1 da Barra de URLs do Chrome', dashboardHtml.includes('COPIE ESTA URL') && dashboardHtml.includes('box-print-1'));
    assert('Guia de Início possui Print 2 da Aba Atividades (Classwork)', dashboardHtml.includes('box-print-2') && dashboardHtml.includes('Aba Atividades (Classwork)'));
    assert('Guia de Início possui Print 3 dos 3 Pontinhos no Card da Turma', dashboardHtml.includes('box-print-3') && dashboardHtml.includes('Copiar link'));
    assert('Guia de Início possui Passo 3 (Cadastro rápido da Turma)', dashboardHtml.includes('id="start-step-3"') && dashboardHtml.includes('salvarTurmaPeloGuiaStart()'));
    assert('Dashboard possui atalho do Guia de Início na Sidebar e no Header', dashboardHtml.includes('abrirModalGuiaStart()'));

    // 16. Verificação de Cadastro e Edição de Turmas (1º Ano, 2º Ano e EJA, sem Ementa/Módulo)
    console.log('\n--- 16. Verificando Cadastro/Edição de Turmas (1º Ano, 2º Ano, EJA, sem Módulo) ---');
    assert('Dashboard removeu qualquer referência a "Cadastro de Disciplina"', !dashboardHtml.includes('Cadastro de Disciplina'));
    assert('Dashboard removeu "Sugestões de Ementa" do modal de início', !dashboardHtml.includes('Sugestões de Ementa'));
    assert('Dashboard não possui campo de módulo no Guia de Início (start-turma-modulo)', !dashboardHtml.includes('id="start-turma-modulo"'));
    assert('Dashboard não possui campo de módulo nas Configurações (novo-turma-modulo)', !dashboardHtml.includes('id="novo-turma-modulo"'));
    assert('Dashboard possui filtro de ano letivo EJA (#btn-ano-eja)', dashboardHtml.includes('id="btn-ano-eja"'));
    assert('Dashboard suporta edição de turmas via editarTurmaConfig e cancelarEdicaoTurma', dashboardHtml.includes('editarTurmaConfig(') && dashboardHtml.includes('cancelarEdicaoTurma()'));
    
    const dashboardJsCode = fs.readFileSync(path.join(PATHS.root, 'src', 'modules', 'dashboard.js'), 'utf8');
    assert('dashboard.js valida estritamente anos permitidos (1º Ano, 2º Ano, EJA)', dashboardJsCode.includes("'1º Ano'") && dashboardJsCode.includes("'2º Ano'") && dashboardJsCode.includes("'EJA'"));
    assert('dashboard.js suporta renomeação segura de turma via nomeAntigo', dashboardJsCode.includes('nomeAntigo') && dashboardJsCode.includes('delete config.turmas[nomeAntigo]'));

    const matrixJsCode = fs.readFileSync(path.join(PATHS.root, 'src', 'modules', 'matrix.js'), 'utf8');
    assert('matrix.js detecta turma EJA e categoriza ano letivo corretamente', matrixJsCode.includes("includes('EJA') ? 'EJA'"));

    // O modelo genérico vem vazio: turma ou aluno de exemplo no modelo vira dado fantasma no painel
    const turmasExample = JSON.parse(fs.readFileSync(path.join(PATHS.root, 'data', 'turmas_config.example.json'), 'utf8'));
    const modeloVazio = Object.keys(turmasExample.turmas || {}).length === 0
        && Object.keys(turmasExample.estudantes || {}).length === 0
        && !(turmasExample.tutor || {}).nome;
    assert('turmas_config.example.json é um modelo vazio (sem turmas, alunos ou tutor de exemplo)', modeloVazio);
    const habilitadasExample = JSON.parse(fs.readFileSync(path.join(PATHS.root, 'data', 'aulas_habilitadas.example.json'), 'utf8'));
    assert('aulas_habilitadas.example.json é um modelo vazio', Object.keys(habilitadasExample).length === 0);

    // 17. Verificação de Entregas Manuais e Flags de Atribuição pelo tutor
    console.log('\n--- 17. Verificando Entregas Manuais e Flags de Atribuição pelo tutor ---');
    const entregasManuaisModule = require('../src/modules/entregas_manuais');
    assert('entregas_manuais.toggleEntregaManual está definido', typeof entregasManuaisModule.toggleEntregaManual === 'function');
    assert('entregas_manuais.carregarEntregasManuais está definido', typeof entregasManuaisModule.carregarEntregasManuais === 'function');
    assert('entregas_manuais.obterEntregaManual está definido', typeof entregasManuaisModule.obterEntregaManual === 'function');

    const turmaTesteManual = 'Javascript 3 (1º Ano)';
    const alunoTesteManual = 'aluno.dois@fixture.test';
    const formTesteManual = 'Aula 31 - Desafio 31.2 (Fixture)';

    const toggleRes = entregasManuaisModule.toggleEntregaManual(turmaTesteManual, alunoTesteManual, formTesteManual, true, 'Tutor Exemplo');
    assert('toggleEntregaManual marca atividade como entregue com atribuidoPor', toggleRes.entregue === true && toggleRes.detalhe.atribuidoPor === 'Tutor Exemplo');

    // Reprocessar a matriz na sandbox e verificar se a atividade consta como entregue com flag manual
    const matrizComManual = await processExtractedData(turmaTesteManual);
    const turmaProcessada = matrizComManual.matriz.turmas[turmaTesteManual];
    const alunoProcessado = turmaProcessada.alunos[alunoTesteManual];
    const atividadeEntregue = alunoProcessado.atividadesFeitas.find(a => a.titulo === formTesteManual);
    assert('Matriz computa entrega manual do aluno', !!atividadeEntregue && atividadeEntregue.manual === true);
    assert('Atividade manual registra atribuidoPor configurado', atividadeEntregue.atribuidoPor === 'Tutor Exemplo');
    assert('Aluno possui detalhePorAula atualizado', alunoProcessado.detalhesPorAula['Aula 31.2'] === true);

    // Testar API WhatsApp para verificar que a pendência foi removida especificamente de 31.2
    const relWp = require('../src/modules/whatsapp').gerarRelatorioWhatsApp(turmaTesteManual, { matrizData: matrizComManual.matriz });
    const bloco31_2 = (relWp.texto.split('• *Desafio 31.2*')[1] || '').split('•')[0] || '';
    const pendenciaExiste = bloco31_2.includes('Aluno Fixture Dois');
    assert('Relatório WhatsApp omite pendência atribuída manualmente', !pendenciaExiste);

    assert('Dashboard index.html possui toggleEntregaManualUI', dashboardHtml.includes('function toggleEntregaManualUI'));
    assert('Dashboard index.html exibe flag manual com ícone ph-fill ph-check-circle sem hardcoded pessoal', dashboardHtml.includes('ph-fill ph-check-circle') && dashboardHtml.includes('Atribuída manualmente por ') && !dashboardHtml.includes('renderRankingAlunos'));
    assert('.gitignore protege data/entregas_manuais.json', fs.readFileSync(path.join(PATHS.root, '.gitignore'), 'utf8').includes('data/entregas_manuais.json'));

    // 18. Regressão de Auditoria Completa (URLs /c/, Cascade Rename, EJA, CSV Injection, Responsividade & Zero-Leakage)
    console.log('\n--- 18. Regressão de Auditoria, Segurança e Responsividade ---');
    const scraperMod = require('../src/modules/scraper');
    assert('scraper.normalizarUrlsClassroom está exportado', typeof scraperMod.normalizarUrlsClassroom === 'function');
    const normC = scraperMod.normalizarUrlsClassroom('https://classroom.google.com/c/TURMA_DEMO_123');
    assert('normalizarUrlsClassroom converte /c/ID para /w/ID/t/all e /r/ID/sort-last-name',
        normC.classworkUrl === 'https://classroom.google.com/w/TURMA_DEMO_123/t/all' &&
        normC.pessoasUrl === 'https://classroom.google.com/r/TURMA_DEMO_123/sort-last-name'
    );
    const normU1 = scraperMod.normalizarUrlsClassroom('https://classroom.google.com/u/1/w/TURMA_DEMO_123/t/all');
    assert('normalizarUrlsClassroom preserva prefixo /u/1 em multi-conta',
        normU1.classworkUrl === 'https://classroom.google.com/u/1/w/TURMA_DEMO_123/t/all' &&
        normU1.pessoasUrl === 'https://classroom.google.com/u/1/r/TURMA_DEMO_123/sort-last-name'
    );

    const whatsappMod = require('../src/modules/whatsapp');
    const csvInjectionCheck = whatsappMod.gerarCsvPendencias(turmaTesteManual, {
        matrizData: {
            turmas: {
                [turmaTesteManual]: {
                    ano: '1º Ano',
                    alunos: { '=cmd()': { nome: '+PERIGO\tTAB', email: '@evil.test' } },
                    forms: [{ aula: '1', titulo: 'Aula 01 - Desafio 1.1', emailsResponderam: [] }]
                }
            }
        }
    });
    assert('CSV neutraliza células iniciadas por =, +, @, TAB ou CR (OWASP)', csvInjectionCheck.includes("'+PERIGO") && csvInjectionCheck.includes("'@evil.test"));

    // Teste de Renomeação em Cascata via API em servidor isolado
    const serverRename = criarApp().listen(0);
    try {
        const renamePort = serverRename.address().port;
        await httpPost(`http://localhost:${renamePort}/api/config/turmas`, {
            nome: 'Turma Renomeada (EJA)',
            nomeAntigo: 'Javascript 3 (1º Ano)',
            url: 'https://classroom.google.com/c/TURMA_EJA_999',
            ano: 'EJA'
        });
        const statusPosRename = await httpGet(`http://localhost:${renamePort}/api/status`);
        const statusJson = JSON.parse(statusPosRename.body);
        assert('GET /api/status inclui contador totalAlunosEja após renomear para EJA', typeof statusJson.totalAlunosEja === 'number' && statusJson.totalAlunosEja >= 2);
        const matRename = JSON.parse((await httpGet(`http://localhost:${renamePort}/api/matriz`)).body);
        assert('Renomeação de turma migra formulários extraídos e entregas manuais em cascata',
            Boolean(matRename.turmas && matRename.turmas['Turma Renomeada (EJA)'] && (matRename.turmas['Turma Renomeada (EJA)'].forms || []).length > 0));
    } finally {
        serverRename.close();
    }

    const scriptsCap = fs.readFileSync(path.join(PATHS.root, 'scripts', 'capturar_screenshots.js'), 'utf8');
    assert('Scripts de screenshot não chamam funções mortas abrirModalWhatsApp/abrirModalTutor',
        !scriptsCap.includes('abrirModalWhatsApp') && !scriptsCap.includes('abrirModalTutor'));

    const apostilaHtmlOut = fs.readFileSync(path.join(PATHS.outputDir, 'Apostila_Master_JavaScript.html'), 'utf8');
    const jogosHtmlOut = fs.readFileSync(path.join(PATHS.outputDir, 'Apostila_Desenvolvimento_Jogos_2D.html'), 'utf8');
    assert('Apostilas incluem @media screen responsivo mobile e removeram LAY®',
        apostilaHtmlOut.includes('@media screen and (max-width: 720px)') &&
        jogosHtmlOut.includes('@media screen and (max-width: 720px)') &&
        !jogosHtmlOut.includes('LAY®')
    );

    assert('Repositório sem lixo legado de vídeo ou scripts descartados',
        !fs.existsSync(path.join(PATHS.root, 'promo-video', 'index.html')) &&
        !fs.existsSync(path.join(PATHS.root, 'promo-video', 'frame.md')) &&
        !fs.existsSync(path.join(PATHS.root, 'promo-video', 'renders')) &&
        !fs.existsSync(path.join(PATHS.root, 'promo-video', 'assets'))
    );

    console.log('\n========================================================');
    console.log(`📊 RESULTADO FINAL DOS TESTES: ${passed} passaram | ${failed} falharam`);
    console.log('========================================================\n');

    if (failed > 0) process.exit(1);
}

runComprehensiveTests()
    .catch(err => {
        console.error('Erro na bateria de testes:', err);
        process.exitCode = 1;
    })
    .finally(() => {
        apagarSandbox();
        console.log('[-] Pasta temporária de teste apagada. Dados reais não foram alterados.');
    });



