const path = require('path');
const fs = require('fs');
const puppeteer = require('puppeteer');

async function gerarPdfsApostilas() {
  console.log('======================================================');
  console.log('?? EXPORTAÇÃO EDITORIAL DE PDFs EM FORMATO A4 RETRATO');
  console.log('======================================================');

  const outputDir = path.resolve(__dirname, '..', 'output');
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }

  // Apagar todos os PDFs antigos gerados
  const oldPdfs = fs.readdirSync(outputDir).filter(f => f.endsWith('.pdf'));
  for (const file of oldPdfs) {
    fs.unlinkSync(path.join(outputDir, file));
    console.log(`[x] Removido PDF antigo: ${file}`);
  }

  const jsHtmlPath = path.join(outputDir, 'Apostila_Master_JavaScript.html');
  const webHtmlPath = path.join(outputDir, 'Apostila_Desenvolvimento_Jogos_Web.html');

  if (!fs.existsSync(jsHtmlPath) || !fs.existsSync(webHtmlPath)) {
    console.error('[-] Erro: Arquivos HTML de apostila não encontrados em output/. Execute npm run apostila primeiro.');
    process.exit(1);
  }

  const browser = await puppeteer.launch({
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage']
  });

  try {
    const page = await browser.newPage();
    await page.setViewport({ width: 1200, height: 1600 });
    page.setDefaultNavigationTimeout(60000);

    // 1. Apostila Master JavaScript (A4 Retrato)
    console.log('[+] Renderizando PDF: Apostila Master JavaScript (A4 Retrato)...');
    await page.goto('file:///' + jsHtmlPath.replace(/\\/g, '/'), { waitUntil: 'networkidle0' });
    await page.emulateMediaType('print');

    const pdfJsPath = path.join(outputDir, 'Apostila_Master_JavaScript.pdf');
    await page.pdf({
      path: pdfJsPath,
      format: 'A4',
      landscape: false,
      printBackground: true,
      preferCSSPageSize: true,
      margin: {
        top: '12mm',
        bottom: '12mm',
        left: '14mm',
        right: '14mm'
      }
    });
    const sizeJs = (fs.statSync(pdfJsPath).size / (1024 * 1024)).toFixed(2);
    console.log(`[+] ?? Salvo com sucesso: ${pdfJsPath} (${sizeJs} MB)`);

    // 2. Apostila de Desenvolvimento de Jogos Web (A4 Retrato)
    console.log('[+] Renderizando PDF: Apostila de Jogos Web (A4 Retrato)...');
    await page.goto('file:///' + webHtmlPath.replace(/\\/g, '/'), { waitUntil: 'networkidle0' });
    await page.emulateMediaType('print');

    const pdfWebPath = path.join(outputDir, 'Apostila_Desenvolvimento_Jogos_Web.pdf');
    await page.pdf({
      path: pdfWebPath,
      format: 'A4',
      landscape: false,
      printBackground: true,
      preferCSSPageSize: true,
      margin: {
        top: '12mm',
        bottom: '12mm',
        left: '14mm',
        right: '14mm'
      }
    });
    const sizeWeb = (fs.statSync(pdfWebPath).size / (1024 * 1024)).toFixed(2);
    console.log(`[+] ?? Salvo com sucesso: ${pdfWebPath} (${sizeWeb} MB)`);

    console.log('======================================================');
    console.log('? TODOS OS PDFs FORAM GERADOS COM SUCESSO EM FORMATO RETRATO!');
    console.log('======================================================');
  } finally {
    await browser.close();
  }
}

if (require.main === module) {
  gerarPdfsApostilas().catch(err => {
    console.error('[-] Erro ao gerar PDFs:', err);
    process.exit(1);
  });
}

module.exports = { gerarPdfsApostilas };
