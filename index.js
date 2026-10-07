const inquirer = require('inquirer');
const constants = require('./src/config/constants');
const { extractTurmaReal } = require('./src/modules/scraper');
const { processExtractedData } = require('./src/modules/matrix');
const { abrirDashboard } = require('./src/modules/dashboard');
const { menuAutenticacao } = require('./src/modules/auth');
const { downloadAllModules, processModuleSlides, generateAllApostilas } = require('./src/modules/slides_downloader');
const { gerarRelatorioWhatsApp, salvarRelatorioWhatsApp } = require('./src/modules/whatsapp');

async function mainMenu() {
    console.clear();
    console.log('========================================================');
    console.log('🚀 ORQUESTRADOR ACADÊMICO - GOOGLE CLASSROOM & FORMS');
    console.log('========================================================\n');

    const { option } = await inquirer.prompt([
        {
            type: 'list',
            name: 'option',
            message: 'Selecione uma ação:',
            choices: [
                { name: '[1] Extrair dados de uma Turma Específica (Classroom + Forms)', value: '1' },
                { name: '[2] Extrair dados de TODAS as Turmas', value: '2' },
                { name: '[3] Reprocessar Matriz de Desempenho & CSVs Locais', value: '3' },
                { name: '[4] Abrir Dashboard Visual (http://localhost:3000)', value: '4' },
                { name: '[5] Gerar/Visualizar Super Apostilas (Com todos os Slides e Materiais)', value: '5' },
                { name: '[6] Gerenciar Login / Trocar de Conta Google (Chrome)', value: '6' },
                { name: '[7] Baixar Slides e Transcrever para Markdown (JS, HTML, CSS, Lógica)', value: '7' },
                { name: '[8] Gerar Relatório de Pendências para WhatsApp (Formato Pronto)', value: '8' },
                { name: '[0] Sair', value: '0' }
            ]
        }
    ]);

    switch (option) {
        case '1':
            await submenuTurma();
            break;
        case '2':
            console.log('\n[*] Executando extração completa para todas as turmas...');
            await extractAllTurmas();
            await waitEnter();
            await mainMenu();
            break;
        case '3':
            console.log('\n[*] Processando dados e gerando matrizes/CSVs...');
            await processExtractedData();
            await waitEnter();
            await mainMenu();
            break;
        case '4':
            console.log('\n[*] Inicializando servidor do Dashboard...');
            await abrirDashboard();
            await waitEnter();
            await mainMenu();
            break;
        case '5':
            console.log('\n[*] Atualizando e gerando as Super Apostilas com todos os links...');
            await generateAllApostilas();
            console.log('[+] Apostila Mestre disponível em: output/Apostila_Completa.md');
            console.log('[+] Apostila JavaScript disponível em: output/Apostila_Completa_JavaScript.md');
            console.log('[+] Apostila HTML disponível em: output/Apostila_Completa_HTML.md');
            console.log('[+] Apostila CSS disponível em: output/Apostila_Completa_CSS.md');
            await waitEnter();
            await mainMenu();
            break;
        case '6':
            await menuAutenticacao();
            await mainMenu();
            break;
        case '7':
            await submenuSlides();
            break;
        case '8':
            await submenuWhatsApp();
            break;
        case '0':
            console.log('\nEncerrando orquestrador. Até logo!\n');
            process.exit(0);
            break;
    }
}

async function submenuTurma() {
    const turmas = constants.TURMAS || {};
    const turmasKeys = Object.keys(turmas);
    if (turmasKeys.length === 0) {
        console.log('\n[!] Nenhuma turma cadastrada no momento!');
        console.log('[-] Abra o dashboard (Opção [4]) para cadastrar suas turmas na Área do Tutor.\n');
        await waitEnter();
        await mainMenu();
        return;
    }

    const choices = turmasKeys.map(turma => ({ name: turma, value: turma }));
    choices.push({ name: '⬅️ Voltar', value: 'voltar' });

    const { turmaSelecionada } = await inquirer.prompt([
        {
            type: 'list',
            name: 'turmaSelecionada',
            message: 'Selecione a turma para raspar formulários e notas:',
            choices: choices
        }
    ]);

    if (turmaSelecionada === 'voltar') {
        await mainMenu();
    } else {
        console.log(`\n[*] Iniciando extração completa para: ${turmaSelecionada}`);
        await extractTurma(turmaSelecionada, turmas[turmaSelecionada]);
        await waitEnter();
        await mainMenu();
    }
}

async function submenuSlides() {
    const { escolha } = await inquirer.prompt([
        {
            type: 'list',
            name: 'escolha',
            message: 'Qual lote de slides você deseja baixar e transcrever?',
            choices: [
                { name: '1. Baixar TODOS os slides de TODOS os módulos (JS, HTML, CSS, Lógica)', value: 'todos' },
                { name: '2. Baixar apenas slides de JavaScript (60 aulas)', value: 'js' },
                { name: '3. Baixar apenas slides de HTML (42 materiais/aulas)', value: 'html' },
                { name: '4. Baixar apenas slides de CSS (22 materiais/aulas)', value: 'css' },
                { name: '5. Baixar apenas slides de Lógica de Programação (20 aulas)', value: 'logica' },
                { name: '0. ⬅️ Voltar ao Menu Principal', value: 'voltar' }
            ]
        }
    ]);

    if (escolha === 'voltar') {
        await mainMenu();
        return;
    }

    switch (escolha) {
        case 'todos':
            await downloadAllModules();
            break;
        case 'js':
            await processModuleSlides('JavaScript', 'slides_javascript.csv', 'javascript', null);
            await generateAllApostilas();
            break;
        case 'html':
            await processModuleSlides('HTML', 'slides_html.csv', 'html', null);
            await generateAllApostilas();
            break;
        case 'css':
            await processModuleSlides('CSS', 'slides_css.csv', 'css', null);
            await generateAllApostilas();
            break;
        case 'logica':
            await processModuleSlides('Lógica de Programação', 'slides_logica.csv', 'logica', null);
            await generateAllApostilas();
            break;
    }

    console.log('\n[+] Operação concluída com sucesso!');
    await waitEnter();
    await mainMenu();
}

async function extractTurma(nomeTurma, urlTurma) {
    await extractTurmaReal(nomeTurma, urlTurma);
    await processExtractedData();
}

async function extractAllTurmas() {
    const turmas = constants.TURMAS || {};
    const entries = Object.entries(turmas);
    if (entries.length === 0) {
        console.log('\n[!] Nenhuma turma cadastrada no momento!');
        console.log('[-] Cadastre suas turmas no Dashboard na Área do Tutor.\n');
        return;
    }
    for (const [nome, url] of entries) {
        await extractTurma(nome, url);
    }
}

async function submenuWhatsApp() {
    const turmas = constants.TURMAS || {};
    const turmasKeys = Object.keys(turmas);
    if (turmasKeys.length === 0) {
        console.log('\n[!] Nenhuma turma cadastrada no momento!');
        console.log('[-] Abra o dashboard (Opção [4]) para cadastrar suas turmas na Área do Tutor.\n');
        await waitEnter();
        await mainMenu();
        return;
    }

    const choices = turmasKeys.map(turma => ({ name: turma, value: turma }));
    choices.push({ name: '⬅️ Voltar', value: 'voltar' });

    const { turmaSelecionada } = await inquirer.prompt([
        {
            type: 'list',
            name: 'turmaSelecionada',
            message: 'Selecione a turma para gerar o relatório de pendências do WhatsApp:',
            choices: choices
        }
    ]);

    if (turmaSelecionada === 'voltar') {
        await mainMenu();
        return;
    }

    const { incluirTema, incluirLink } = await inquirer.prompt([
        {
            type: 'confirm',
            name: 'incluirTema',
            message: 'Deseja incluir o tema das aulas entre parênteses?',
            default: true
        },
        {
            type: 'confirm',
            name: 'incluirLink',
            message: 'Deseja incluir links diretos do Google Forms?',
            default: false
        }
    ]);

    console.log(`\n[*] Gerando relatório formatado para ${turmaSelecionada}...`);
    const rel = salvarRelatorioWhatsApp(turmaSelecionada, { incluirTema, incluirLink });
    console.log('\n========================================================');
    console.log(rel.texto);
    console.log('========================================================\n');
    console.log(`[+] Relatório exportado com sucesso em: ${rel.arquivoSalvo}`);
    console.log(`[+] Total de Desafios com Pendência: ${rel.totalDesafiosComPendencia}`);
    console.log(`[+] Total de Entregas em Falta: ${rel.totalEntregasFaltando}`);
    await waitEnter();
    await mainMenu();
}

async function waitEnter() {
    await inquirer.prompt([
        {
            type: 'input',
            name: 'enter',
            message: '\nPressione [ENTER] para retornar ao menu...'
        }
    ]);
}

if (require.main === module) {
    // Inicializa o servidor do Dashboard e abre o navegador automaticamente no npm start
    abrirDashboard(3000).catch(() => {});
    mainMenu().catch(console.error);
}

module.exports = { mainMenu, extractTurma, extractAllTurmas };
