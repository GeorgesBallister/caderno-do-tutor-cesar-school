/**
 * Script de Captura Automatizada de Telas (Screenshots em Alta Resolução)
 * Executa headless via Puppeteer para documentação do README
 */
const puppeteer = require('puppeteer');
const path = require('path');
const fs = require('fs');

const { criarApp } = require('../src/modules/dashboard');

const OUTPUT_DIR = path.resolve(__dirname, '..', 'docs', 'screenshots');

async function capturarScreenshots() {
  console.log('======================================================');
  console.log('📸 INICIANDO CAPTURA DE TELAS PARA O README');
  console.log('======================================================\n');

  if (!fs.existsSync(OUTPUT_DIR)) {
    fs.mkdirSync(OUTPUT_DIR, { recursive: true });
  }

  // Iniciar servidor express em porta dinâmica
  const app = criarApp();
  const server = await new Promise(resolve => {
    const s = app.listen(0, () => resolve(s));
  });
  const port = server.address().port;
  const baseUrl = `http://localhost:${port}`;
  console.log(`[+] Servidor temporário para screenshots ativo na porta ${port}`);

  const browser = await puppeteer.launch({
    headless: 'new',
    defaultViewport: { width: 1440, height: 900, deviceScaleFactor: 2 },
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();

  try {
    // 1. Dashboard Principal
    console.log('[+] Capturando 01_dashboard_principal.png...');
    await page.goto(baseUrl, { waitUntil: 'networkidle2', timeout: 20000 });
    await page.waitForSelector('#turma-pills', { timeout: 10000 });
    await new Promise(r => setTimeout(r, 1200));
    await page.evaluate(() => {
      if (typeof fecharModalGuiaStart === 'function') fecharModalGuiaStart();
    });
    await new Promise(r => setTimeout(r, 450));
    await page.screenshot({ path: path.join(OUTPUT_DIR, '01_dashboard_principal.png') });
    console.log('    ✅ Salvo: docs/screenshots/01_dashboard_principal.png');

    // 2. Gerenciador de Aulas (Modal)
    console.log('[+] Capturando 02_gerenciador_aulas.png...');
    await page.evaluate(() => abrirModalGerenciadorAulas());
    await new Promise(r => setTimeout(r, 800));
    await page.screenshot({ path: path.join(OUTPUT_DIR, '02_gerenciador_aulas.png') });
    console.log('    ✅ Salvo: docs/screenshots/02_gerenciador_aulas.png');
    await page.evaluate(() => fecharModalGerenciadorAulas());
    await new Promise(r => setTimeout(r, 400));

    // 3. Raio-X do Estudante (Modal)
    console.log('[+] Capturando 03_raio_x_estudante.png...');
    await page.evaluate(() => {
      if (typeof navigateTo === 'function') navigateTo('page-estudantes');
    });
    await new Promise(r => setTimeout(r, 500));
    await page.evaluate(() => {
      const btn = document.querySelector('#student-cards [onclick*="abrirModalAluno"]');
      if (btn) btn.click();
    });
    await new Promise(r => setTimeout(r, 800));
    await page.screenshot({ path: path.join(OUTPUT_DIR, '03_raio_x_estudante.png') });
    console.log('    ✅ Salvo: docs/screenshots/03_raio_x_estudante.png');
    await page.evaluate(() => fecharModal());
    await new Promise(r => setTimeout(r, 400));

    // 4. Tela Relatório de Pendências WhatsApp
    console.log('[+] Capturando 04_relatorio_whatsapp.png...');
    await page.evaluate(() => navigateTo('page-relatorios'));
    await new Promise(r => setTimeout(r, 800));
    await page.screenshot({ path: path.join(OUTPUT_DIR, '04_relatorio_whatsapp.png') });
    console.log('    ✅ Salvo: docs/screenshots/04_relatorio_whatsapp.png');

    // 5. Área do Tutor & Configurações
    console.log('[+] Capturando 05_area_do_tutor.png...');
    await page.evaluate(() => navigateTo('page-configuracoes'));
    await new Promise(r => setTimeout(r, 800));
    await page.screenshot({ path: path.join(OUTPUT_DIR, '05_area_do_tutor.png') });
    console.log('    ✅ Salvo: docs/screenshots/05_area_do_tutor.png');
    await page.evaluate(() => navigateTo('page-visao-geral'));
    await new Promise(r => setTimeout(r, 400));

    // 6. Apostila Master de JavaScript
    console.log('[+] Capturando 06_apostila_master.png...');
    await page.goto(`${baseUrl}/apostila`, { waitUntil: 'networkidle2', timeout: 20000 });
    await new Promise(r => setTimeout(r, 1000));
    await page.screenshot({ path: path.join(OUTPUT_DIR, '06_apostila_master.png') });
    console.log('    ✅ Salvo: docs/screenshots/06_apostila_master.png');

    // 7. Apostila de Jogos RPG com Node.js
    console.log('[+] Capturando 07_apostila_jogos_rpg.png...');
    await page.goto(`${baseUrl}/apostila-jogos`, { waitUntil: 'networkidle2', timeout: 20000 });
    await new Promise(r => setTimeout(r, 1000));
    await page.screenshot({ path: path.join(OUTPUT_DIR, '07_apostila_jogos_rpg.png') });
    console.log('    ✅ Salvo: docs/screenshots/07_apostila_jogos_rpg.png');

    console.log('\n======================================================');
    console.log('🎉 TODAS AS 7 CAPTURAS FORAM SALVAS COM SUCESSO EM:');
    console.log(OUTPUT_DIR);
    console.log('======================================================\n');
  } catch (err) {
    console.error('Erro durante a captura de screenshots:', err);
  } finally {
    await browser.close();
    if (server) {
      server.close();
      console.log('[-] Servidor temporário encerrado.');
    }
  }
}

if (require.main === module) {
  capturarScreenshots();
}

module.exports = { capturarScreenshots };
