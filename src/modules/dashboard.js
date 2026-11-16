const express = require('express');
const fs = require('fs');
const { exec } = require('child_process');
const { PATHS, carregarTurmasConfig, salvarTurmasConfig } = require('../config/constants');
const { processExtractedData, excluirTurmaCascata, renomearTurmaCascata } = require('./matrix');
const { extractTurmaReal } = require('./scraper');
const { carregarAulasHabilitadas, toggleAtividade, toggleAula } = require('./habilitadas');
const { carregarEntregasManuais, toggleEntregaManual } = require('./entregas_manuais');
const { gerarRelatorioWhatsApp, salvarRelatorioWhatsApp, gerarCsvPendencias } = require('./whatsapp');
const { iniciarLoginNavegador, verificarStatusSessao, encerrarSessaoGoogle, loginEmAndamento } = require('./auth');
const { registrarRotasApostila } = require('./apostila/rotas');
const { iniciarAtualizacao, obterAtualizacaoAtual } = require('./atualizacao');

// Turmas que o tutor cadastrou: só elas podem ter atividades ligadas/desligadas (nada é presumido)
function turmaCadastrada(nome) {
    return Boolean(nome && (carregarTurmasConfig().turmas || {})[nome]);
}

// Lê a matriz gerada; devolve null quando ainda não existe ou não pode ser lida
function lerMatriz() {
    if (!fs.existsSync(PATHS.matrizJson)) return null;
    try {
        return JSON.parse(fs.readFileSync(PATHS.matrizJson, 'utf8'));
    } catch (_) {
        return null;
    }
}

function criarApp() {
    const app = express();
    app.use(express.json());
    app.use((err, req, res, next) => {
        if (err && err.type === 'entity.parse.failed') {
            return res.status(400).json({ success: false, error: 'Corpo JSON inválido.' });
        }
        next(err);
    });
    app.use(express.static(PATHS.dashboardDir));
    
    // API: Turmas cadastradas (fonte: turmas_config.json), com os números da matriz quando já existirem
    app.get('/api/turmas', (req, res) => {
        res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
        const turmasConfig = carregarTurmasConfig().turmas || {};
        const matriz = lerMatriz();
        const lista = Object.keys(turmasConfig).map(nome => {
            const conf = turmasConfig[nome];
            const t = (matriz && matriz.turmas && matriz.turmas[nome]) || {};
            return {
                nome,
                ano: conf.ano || t.ano || '',
                modulo: conf.modulo || t.modulo || '',
                cor: conf.cor || t.cor || '',
                badge: conf.badge || conf.ano || '',
                totalAtividades: t.totalAtividadesMapeadas || 0,
                totalAlunos: t.totalAlunos || 0,
                mediaProgresso: t.mediaProgresso || '0.0'
            };
        });
        const turmaAtiva = matriz && turmasConfig[matriz.turmaAtiva] ? matriz.turmaAtiva : (lista[0] ? lista[0].nome : '');
        res.json({ turmas: lista, turmaAtiva });
    });

    // API: Dados da Matriz (suporta filtro ?turma=...)
    app.get('/api/matriz', (req, res) => {
        res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
        if (!fs.existsSync(PATHS.matrizJson)) {
            const config = carregarTurmasConfig();
            const turmasNomes = Object.keys(config.turmas || {});
            return res.json({
                atualizadoEm: new Date().toISOString(),
                turmaAtiva: turmasNomes[0] || "",
                turmas: {},
                alunosGlobal: []
            });
        }
        try {
            const matriz = JSON.parse(fs.readFileSync(PATHS.matrizJson, 'utf8'));
            const queryTurma = req.query.turma;
            if (queryTurma && matriz.turmas && matriz.turmas[queryTurma]) {
                const turmaObj = matriz.turmas[queryTurma];
                return res.json({
                    atualizadoEm: matriz.atualizadoEm,
                    turma: queryTurma,
                    ano: turmaObj.ano,
                    modulo: turmaObj.modulo,
                    cor: turmaObj.cor,
                    totalAtividadesMapeadas: turmaObj.totalAtividadesMapeadas,
                    totalAlunos: turmaObj.totalAlunos,
                    mediaProgresso: turmaObj.mediaProgresso,
                    alunos: turmaObj.alunos,
                    forms: turmaObj.forms,
                    turmas: matriz.turmas,
                    alunosGlobal: matriz.alunosGlobal
                });
            }
            res.json(matriz);
        } catch (e) {
            res.status(500).json({ error: e.message });
        }
    });

    // API: Dados brutos extraídos
    app.get('/api/extracao-real', (req, res) => {
        if (fs.existsSync(PATHS.extracaoRealJson)) {
            res.sendFile(PATHS.extracaoRealJson);
        } else {
            res.status(404).json({ error: 'Dados brutos não encontrados' });
        }
    });

    // API: Status geral do sistema e contadores por série (zerados enquanto não houver dados)
    app.get('/api/status', (req, res) => {
        res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
        const matriz = lerMatriz();
        if (!matriz) {
            return res.json({ turmaAtiva: '', atualizadoEm: null, totalTurmas: 0, totalAlunosGlobal: 0, totalAlunos1Ano: 0, totalAlunos2Ano: 0, totalAlunosEja: 0 });
        }
        const alunosGlobal = matriz.alunosGlobal || [];
        res.json({
            turmaAtiva: matriz.turmaAtiva || '',
            atualizadoEm: matriz.atualizadoEm || null,
            totalTurmas: Object.keys(matriz.turmas || {}).length,
            totalAlunosGlobal: alunosGlobal.length,
            totalAlunos1Ano: alunosGlobal.filter(a => a.ano === '1º Ano').length,
            totalAlunos2Ano: alunosGlobal.filter(a => a.ano === '2º Ano').length,
            totalAlunosEja: alunosGlobal.filter(a => a.ano === 'EJA').length
        });
    });

    // API: Reprocessar dados locais
    app.post('/api/reprocessar', async (req, res) => {
        try {
            const turmaTarget = req.body && req.body.turma ? req.body.turma : null;
            console.log(`[*] Reprocessamento solicitado via API (Turma: ${turmaTarget || 'Todas'})...`);
            const resultado = await processExtractedData(turmaTarget);
            res.json({
                success: true,
                message: 'Dados locais sincronizados e matriz atualizada!',
                matriz: resultado ? resultado.matriz : null
            });
        } catch (e) {
            console.error('[!] Erro ao reprocessar via API:', e.message);
            res.status(500).json({ success: false, error: e.message });
        }
    });

    // API: Atualização de turmas em segundo plano (uma por vez), com o progresso para a tela de carregamento
    app.post('/api/atualizacoes', (req, res) => {
        const configuradas = Object.keys(carregarTurmasConfig().turmas || {});
        const pedidas = req.body && Array.isArray(req.body.turmas) && req.body.turmas.length > 0
            ? req.body.turmas
            : configuradas;
        if (pedidas.length === 0) {
            return res.status(400).json({ success: false, error: 'Nenhuma turma cadastrada para atualizar.' });
        }
        const inexistente = pedidas.find(nome => !configuradas.includes(nome));
        if (inexistente) {
            return res.status(404).json({ success: false, error: `Turma "${inexistente}" não está cadastrada.` });
        }
        // A janela de login usa o mesmo perfil do Chrome: enquanto estiver aberta, a extração não consegue abrir o navegador
        if (loginEmAndamento()) {
            return res.status(409).json({ success: false, codigo: 'login-aberto', error: 'A janela de login do Chrome ainda está aberta. Conclua o login (ela fecha sozinha) ou feche a janela e clique em Atualizar de novo.' });
        }
        const escopo = req.body && req.body.escopo === 'todas' ? 'todas' : 'uma';
        const { emAndamento, atualizacao } = iniciarAtualizacao(pedidas, escopo);
        if (emAndamento) {
            return res.status(409).json({ success: false, error: 'Já existe uma atualização em andamento.', atualizacao });
        }
        res.status(202).json({ success: true, atualizacao });
    });

    app.get('/api/atualizacoes/atual', (req, res) => {
        res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
        res.json({ success: true, atualizacao: obterAtualizacaoAtual() });
    });

    // API: Atualização Real do Google Classroom e Formulários para uma Turma Específica
    app.post('/api/atualizar-turma', async (req, res) => {
        try {
            const turmaNome = req.body && req.body.turma ? req.body.turma : null;
            if (!turmaNome) {
                return res.status(400).json({ success: false, error: 'Turma não especificada.' });
            }
            const config = carregarTurmasConfig().turmas[turmaNome];
            if (!config || !config.url) {
                return res.status(404).json({ success: false, error: `Configuração da turma "${turmaNome}" não encontrada.` });
            }

            console.log(`\n[*] ATUALIZAÇÃO SOLICITADA VIA DASHBOARD PARA: ${turmaNome}`);
            console.log(`[-] Acessando Google Classroom: ${config.url}`);
            
            const extracao = await extractTurmaReal(turmaNome, config.url);
            if (extracao && extracao.semFormularios) {
                return res.status(422).json({
                    success: false,
                    error: `Nenhum desafio encontrado em "${turmaNome}". Verifique se a conta do Google está conectada e se a URL é a aba Atividades (Classwork). Os dados anteriores foram mantidos.`
                });
            }
            const resultado = await processExtractedData(turmaNome);

            res.json({
                success: true,
                message: `Turma ${turmaNome} atualizada com sucesso no Classroom e Forms!`,
                matriz: resultado ? resultado.matriz : null
            });
        } catch (e) {
            console.error(`[!] Erro ao atualizar turma via API:`, e.message);
            res.status(500).json({ success: false, error: e.message });
        }
    });

    // API: Alternar status de habilitada/publicada de uma atividade
    app.post('/api/toggle-habilitada', async (req, res) => {
        try {
            const { turma, formTitulo, estado } = req.body;
            if (!turma || !formTitulo) {
                return res.status(400).json({ success: false, error: 'Parâmetros turma e formTitulo são obrigatórios.' });
            }
            if (!turmaCadastrada(turma)) {
                return res.status(404).json({ success: false, error: `Turma "${turma}" não está cadastrada.` });
            }
            toggleAtividade(turma, formTitulo, !!estado);
            await processExtractedData(turma);
            res.json({ success: true, turma, formTitulo, estado: !!estado });
        } catch (e) {
            res.status(500).json({ success: false, error: e.message });
        }
    });

    // API: Alternar status de habilitada/publicada de uma Aula inteira
    app.post('/api/toggle-aula', async (req, res) => {
        try {
            const { turma, aula, estado } = req.body;
            if (!turma || aula === undefined) {
                return res.status(400).json({ success: false, error: 'Parâmetros turma e aula são obrigatórios.' });
            }
            let formsList = [];
            if (fs.existsSync(PATHS.matrizJson)) {
                try {
                    const m = JSON.parse(fs.readFileSync(PATHS.matrizJson, 'utf8'));
                    formsList = (m.turmas[turma] || {}).forms || [];
                } catch (_) {}
            }
            if (!turmaCadastrada(turma)) {
                return res.status(404).json({ success: false, error: `Turma "${turma}" não está cadastrada.` });
            }
            toggleAula(turma, aula, !!estado, formsList);
            await processExtractedData(turma);
            res.json({ success: true, turma, aula, estado: !!estado });
        } catch (e) {
            res.status(500).json({ success: false, error: e.message });
        }
    });

    // API: Consultar configuração de aulas habilitadas
    app.get('/api/aulas-habilitadas', (req, res) => {
        try {
            res.json(carregarAulasHabilitadas());
        } catch (e) {
            res.status(500).json({ error: e.message });
        }
    });

    // API: Alternar entrega manual (atribuída pelo tutor)
    app.post('/api/toggle-entrega-manual', async (req, res) => {
        try {
            const { turma, aluno, formTitulo, estado, atribuidoPor } = req.body;
            if (!turma || !aluno || !formTitulo) {
                return res.status(400).json({ success: false, error: 'Parâmetros turma, aluno e formTitulo são obrigatórios.' });
            }
            if (!turmaCadastrada(turma)) {
                return res.status(404).json({ success: false, error: `Turma "${turma}" não está cadastrada.` });
            }
            const resultadoToggle = toggleEntregaManual(turma, aluno, formTitulo, estado, atribuidoPor);
            const resultadoMatriz = await processExtractedData(turma);
            res.json({
                success: true,
                turma,
                aluno,
                formTitulo,
                entregue: resultadoToggle.entregue,
                detalhe: resultadoToggle.detalhe,
                matriz: resultadoMatriz ? resultadoMatriz.matriz : null
            });
        } catch (e) {
            console.error('[!] Erro ao alternar entrega manual:', e.message);
            res.status(500).json({ success: false, error: e.message });
        }
    });

    // API: Consultar entregas manuais atribuídas
    app.get('/api/entregas-manuais', (req, res) => {
        try {
            res.json(carregarEntregasManuais());
        } catch (e) {
            res.status(500).json({ error: e.message });
        }
    });

    // API: Relatório de pendências formatado para WhatsApp (com suporte a intervalo de aulas)
    // API: Relatório de pendências formatado para WhatsApp (com suporte a intervalo de aulas)
    app.get('/api/relatorio-whatsapp', (req, res) => {
        try {
            const turma = req.query.turma;
            if (!turma) {
                return res.status(400).json({ success: false, error: 'Parâmetro turma é obrigatório.' });
            }
            if (!lerMatriz()) {
                return res.status(404).json({ success: false, error: 'Ainda não há dados para esta turma. Atualize a turma primeiro.' });
            }
            const incluirTema = req.query.incluirTema !== 'false';
            const incluirLink = req.query.incluirLink === 'true';
            const uppercase = req.query.uppercase === 'true';
            const somenteHabilitadas = req.query.somenteHabilitadas === 'true';
            const deAula = req.query.deAula;
            const ateAula = req.query.ateAula;
            const salvar = req.query.salvar === 'true';

            const opts = { 
                incluirTema, 
                incluirLink, 
                uppercaseNomes: uppercase, 
                somenteHabilitadas,
                deAula,
                ateAula
            };

            let rel;
            try {
                rel = salvar 
                    ? salvarRelatorioWhatsApp(turma, opts)
                    : gerarRelatorioWhatsApp(turma, opts);
            } catch (err) {
                if (err.message && err.message.includes('não encontrada')) {
                    return res.status(404).json({ success: false, error: err.message });
                }
                throw err;
            }

            res.json(rel);
        } catch (e) {
            console.error('[!] Erro ao gerar relatório WhatsApp via API:', e.message);
            res.status(500).json({ success: false, error: e.message });
        }
    });

    // API: Exportar pendências em CSV ou TXT para download
    app.get('/api/exportar-pendencias', (req, res) => {
        try {
            const turma = req.query.turma;
            if (!turma) {
                return res.status(400).json({ success: false, error: 'Parâmetro turma é obrigatório.' });
            }
            if (!lerMatriz()) {
                return res.status(404).json({ success: false, error: 'Ainda não há dados para esta turma. Atualize a turma primeiro.' });
            }
            const formato = req.query.formato || 'csv';
            const deAula = req.query.deAula;
            const ateAula = req.query.ateAula;
            const somenteHabilitadas = req.query.somenteHabilitadas === 'true';

            const safeTurma = String(turma)
                .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
                .replace(/[^a-zA-Z0-9_-]/g, '_');
            const rangeStr = (deAula || ateAula) ? `_aulas_${String(deAula || 'ini').replace(/[^0-9a-zA-Z]/g, '')}-${String(ateAula || 'fim').replace(/[^0-9a-zA-Z]/g, '')}` : '';

            if (formato === 'txt') {
                const rel = gerarRelatorioWhatsApp(turma, { 
                    somenteHabilitadas, 
                    deAula, 
                    ateAula, 
                    incluirTema: true, 
                    incluirLink: true 
                });
                res.setHeader('Content-Type', 'text/plain; charset=utf-8');
                res.setHeader('Content-Disposition', `attachment; filename="pendencias_${safeTurma}${rangeStr}.txt"`);
                return res.send(rel.texto);
            }

            // CSV
            const csv = gerarCsvPendencias(turma, { somenteHabilitadas, deAula, ateAula });
            res.setHeader('Content-Type', 'text/csv; charset=utf-8');
            res.setHeader('Content-Disposition', `attachment; filename="pendencias_${safeTurma}${rangeStr}.csv"`);
            res.send('\uFEFF' + csv);
        } catch (e) {
            console.error('[!] Erro ao exportar pendências:', e.message);
            if (e.message && e.message.includes('não encontrada')) {
                return res.status(404).json({ success: false, error: e.message });
            }
            res.status(500).json({ success: false, error: e.message });
        }
    });

    // API: Alternar status de um Intervalo (Range) de Aulas
    app.post('/api/toggle-range-aulas', async (req, res) => {
        try {
            const { turma, deAula, ateAula, estado } = req.body || {};
            if (!turma || deAula === undefined || ateAula === undefined) {
                return res.status(400).json({ success: false, error: 'Parâmetros turma, deAula e ateAula são obrigatórios.' });
            }
            let formsList = [];
            if (fs.existsSync(PATHS.matrizJson)) {
                try {
                    const m = JSON.parse(fs.readFileSync(PATHS.matrizJson, 'utf8'));
                    formsList = (m.turmas[turma] || {}).forms || [];
                } catch (_) {}
            }

            if (!turmaCadastrada(turma)) {
                return res.status(404).json({ success: false, error: `Turma "${turma}" não está cadastrada.` });
            }

            const min = parseInt(deAula, 10);
            const max = parseInt(ateAula, 10);
            if (isNaN(min) || isNaN(max)) {
                return res.status(400).json({ success: false, error: 'Intervalo inválido. deAula e ateAula devem ser números.' });
            }

            const inicio = Math.max(0, Math.min(min, max));
            const fim = Math.max(0, Math.max(min, max));

            if (fim - inicio > 300) {
                return res.status(400).json({ success: false, error: 'Intervalo máximo permitido é de 300 aulas por operação.' });
            }

            for (let a = inicio; a <= fim; a++) {
                toggleAula(turma, a, !!estado, formsList);
            }
            await processExtractedData(turma);
            res.json({ 
                success: true, 
                turma, 
                deAula: inicio, 
                ateAula: fim, 
                estado: !!estado,
                totalAulasAfetadas: (fim - inicio + 1)
            });
        } catch (e) {
            res.status(500).json({ success: false, error: e.message });
        }
    });

    // ==========================================
    // ⚙️ APIS DE CONFIGURAÇÃO DO TUTOR & TURMAS
    // ==========================================

    // Obter todas as turmas e dados do tutor configurados
    app.get('/api/config/turmas', (req, res) => {
        try {
            res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
            const config = carregarTurmasConfig();
            const existeArquivo = fs.existsSync(PATHS.turmasConfigJson);
            const turmasList = Object.values(config.turmas || {});
            res.json({
                success: true,
                tutor: config.tutor || { nome: 'Tutor', email: '' },
                turmas: turmasList,
                turmasObj: config.turmas || {},
                estudantes: config.estudantes || {},
                totalTurmas: turmasList.length,
                existeArquivo
            });
        } catch (e) {
            res.status(500).json({ success: false, error: e.message });
        }
    });

    // Salvar ou atualizar turma no banco JSON
    app.post('/api/config/turmas', async (req, res) => {
        try {
            const { nome, nomeAntigo, url, ano, cor } = req.body || {};
            if (!nome || !String(nome).trim() || !url || !String(url).trim()) {
                return res.status(400).json({ success: false, error: 'Nome da turma e URL do Classroom são obrigatórios.' });
            }
            const urlLimpa = String(url).trim();
            if (!/^https?:\/\//i.test(urlLimpa)) {
                return res.status(400).json({ success: false, error: 'Informe uma URL válida iniciada por https://.' });
            }
            const config = carregarTurmasConfig();
            if (!config.turmas) config.turmas = {};
            if (!config.estudantes) config.estudantes = {};

            const nomeLimpo = String(nome).trim();

            // Normalização estrita para os anos letivos curriculares permitidos: 1º Ano, 2º Ano ou EJA
            let anoNormalizado = '1º Ano';
            const anoInput = String(ano || nomeLimpo).toUpperCase();
            if (anoInput.includes('EJA')) {
                anoNormalizado = 'EJA';
            } else if (anoInput.includes('2º') || anoInput.includes('2')) {
                anoNormalizado = '2º Ano';
            } else {
                anoNormalizado = '1º Ano';
            }

            const corNormalizada = cor || (anoNormalizado === '1º Ano' ? 'emerald' : (anoNormalizado === '2º Ano' ? 'indigo' : 'amber'));

            // Se for renomeação de uma turma já existente, migra em cascata todas as bases
            if (nomeAntigo && nomeAntigo !== nomeLimpo && config.turmas[nomeAntigo]) {
                delete config.turmas[nomeAntigo];
                if (config.estudantes[nomeAntigo]) {
                    config.estudantes[nomeLimpo] = config.estudantes[nomeAntigo];
                    delete config.estudantes[nomeAntigo];
                }
                renomearTurmaCascata(nomeAntigo, nomeLimpo);
            }

            config.turmas[nomeLimpo] = {
                nome: nomeLimpo,
                url: urlLimpa,
                ano: anoNormalizado,
                modulo: '',
                cor: corNormalizada,
                badge: anoNormalizado
            };

            if (!config.estudantes[nomeLimpo]) {
                config.estudantes[nomeLimpo] = [];
            }

            salvarTurmasConfig(config);

            // Sincronizar matriz acadêmica com as novas turmas
            try {
                await processExtractedData(nomeLimpo);
            } catch (err) {
                console.warn('[!] Aviso ao reprocessar matriz após salvar turma:', err.message);
            }

            res.json({
                success: true,
                message: `Turma "${nomeLimpo}" salva com sucesso no banco JSON!`,
                turma: config.turmas[nomeLimpo],
                totalTurmas: Object.keys(config.turmas).length
            });
        } catch (e) {
            console.error('[!] Erro ao salvar turma:', e.message);
            res.status(500).json({ success: false, error: e.message });
        }
    });

    // Excluir turma do banco JSON (Cascata Completa em Todas as Bases de Dados)
    app.delete('/api/config/turmas', async (req, res) => {
        try {
            const { nome } = req.body;
            if (!nome) {
                return res.status(400).json({ success: false, error: 'Nome da turma é obrigatório.' });
            }
            res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
            const resultado = await excluirTurmaCascata(nome);
            res.json(resultado);
        } catch (e) {
            console.error('[!] Erro ao excluir turma em cascata:', e.message);
            res.status(500).json({ success: false, error: e.message });
        }
    });

    // Atualizar perfil do tutor
    app.post('/api/config/tutor', (req, res) => {
        try {
            const { nome, email } = req.body || {};
            const config = carregarTurmasConfig();
            const nomeLimpo = typeof nome === 'string' && nome.trim() ? nome.trim() : (config.tutor ? config.tutor.nome : 'Tutor');
            const emailLimpo = typeof email === 'string' ? email.trim() : (config.tutor ? config.tutor.email : '');
            config.tutor = {
                nome: nomeLimpo,
                email: emailLimpo
            };
            salvarTurmasConfig(config);
            res.json({ success: true, tutor: config.tutor });
        } catch (e) {
            res.status(500).json({ success: false, error: e.message });
        }
    });

    // ==========================================
    // 🔐 APIS DE AUTENTICAÇÃO DO GOOGLE
    // ==========================================

    // Verificar se a sessão do Google está ativa
    app.get('/api/auth/status', async (req, res) => {
        try {
            const deep = req.query.deep === 'true';
            const status = await verificarStatusSessao(deep);
            res.json(status);
        } catch (e) {
            res.json({ authenticated: false, error: e.message });
        }
    });

    // Abrir navegador visual para login do Google
    app.post('/api/auth/login', async (req, res) => {
        try {
            const urlAlvo = req.body && req.body.url ? req.body.url : 'https://accounts.google.com/ServiceLogin?service=classroom&continue=https://classroom.google.com';
            const result = await iniciarLoginNavegador(urlAlvo);
            res.json(result);
        } catch (e) {
            res.status(500).json({ success: false, error: e.message });
        }
    });

    // Desconectar sessão e limpar perfil do navegador
    app.post('/api/auth/logout', async (req, res) => {
        try {
            const result = await encerrarSessaoGoogle();
            res.json(result);
        } catch (e) {
            res.status(500).json({ success: false, error: e.message });
        }
    });

    // Rotas das apostilas (módulo isolado em src/modules/apostila/rotas.js)
    registrarRotasApostila(app);

    return app;
}

function abrirNavegadorLocal(port) {
    const targetUrl = `http://localhost:${port}`;
    const cmd = process.platform === 'win32'
        ? `start "" "${targetUrl}"`
        : (process.platform === 'darwin' ? `open "${targetUrl}"` : `xdg-open "${targetUrl}"`);
    exec(cmd, () => {});
}

async function abrirDashboard(port = 3000) {
    console.log('[+] Iniciando Servidor Dashboard com Suporte a Multi-Turmas (1º, 2º Ano & EJA)...');
    const app = criarApp();

    return new Promise((resolve, reject) => {
        const server = app.listen(port, () => {
            console.log(`[+] Dashboard rodando em http://localhost:${port}`);
            console.log(`[-] Acesse http://localhost:${port} no seu navegador para selecionar turmas e estudantes.`);
            abrirNavegadorLocal(port);
            resolve(server);
        }).on('error', (err) => {
            if (err.code === 'EADDRINUSE') {
                console.log(`[!] Porta ${port} já em uso. Tentando reaproveitar conexão.`);
                abrirNavegadorLocal(port);
                resolve(null);
            } else {
                reject(err);
            }
        });
    });
}

module.exports = { abrirDashboard, criarApp };

