const puppeteer = require('puppeteer');
const { PATHS, TURMAS_CONFIG } = require('../src/config/constants');
const { extractTurmaReal } = require('../src/modules/scraper');
const { processExtractedData } = require('../src/modules/matrix');

async function runFullExtraction() {
    console.log('========================================================');
    console.log('🚀 INICIANDO EXTRAÇÃO COMPLETA DAS TURMAS DO CLASSROOM');
    console.log('========================================================\n');

    const browser = await puppeteer.launch({
        headless: 'new',
        userDataDir: PATHS.userDataDir,
        args: ['--no-sandbox', '--disable-setuid-sandbox']
    });

    // Turmas vêm do cadastro (turmas_config.json), na ordem em que foram cadastradas
    const turmasOrder = Object.keys(TURMAS_CONFIG);

    for (const turmaNome of turmasOrder) {
        const config = TURMAS_CONFIG[turmaNome];
        if (!config) continue;
        console.log(`\n>>> PROCESSANDO: ${turmaNome} (${config.url})`);
        try {
            await extractTurmaReal(turmaNome, config.url, browser);
        } catch (err) {
            console.error(`[!] Erro ao extrair ${turmaNome}:`, err.message);
        }
    }

    await browser.close().catch(() => {});

    console.log('\n========================================================');
    console.log('📊 REPROCESSANDO MATRIZ DE DESEMPENHO E BANCO DE DADOS');
    console.log('========================================================\n');
    await processExtractedData();

    console.log('\n[🎉] EXTRAÇÃO COMPLETA CONCLUÍDA COM SUCESSO!');
}

if (require.main === module) {
    runFullExtraction().catch(console.error);
}

module.exports = { runFullExtraction };
