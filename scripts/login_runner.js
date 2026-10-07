const puppeteer = require('puppeteer');
const path = require('path');
const fs = require('fs');

const USER_DATA_DIR = path.join(__dirname, '..', 'puppeteer_profile');
const STATUS_FILE = path.join(__dirname, '..', 'data', 'login_status.json');


const CHROME_ARGS = [
    '--no-sandbox',
    '--disable-setuid-sandbox',
    '--start-maximized',
    '--no-first-run',
    '--no-default-browser-check',
    '--disable-session-crashed-bubble',
    '--disable-restore-session-state',
    '--restore-last-session=false',
    '--disable-features=TabSearchSearch,CertificateTransparencyComponentUpdater'
];

async function obterAbaUnica(browser) {
    const pages = await browser.pages();
    for (let i = 1; i < pages.length; i++) {
        try { await pages[i].close(); } catch (_) {}
    }
    return pages.length > 0 ? pages[0] : await browser.newPage();
}

async function runInteractiveLogin() {
    console.log('============================================================');
    console.log('🔑 ABRINDO O CHROME PARA AUTENTICAÇÃO DO GOOGLE CLASSROOM');
    console.log('============================================================');
    console.log('[*] Perfil: ' + USER_DATA_DIR);
    console.log('[*] Aguarde a janela do navegador abrir...');

    fs.writeFileSync(STATUS_FILE, JSON.stringify({ status: 'waiting_login', timestamp: new Date().toISOString() }));

    const browser = await puppeteer.launch({
        headless: false,
        userDataDir: USER_DATA_DIR,
        defaultViewport: null,
        args: CHROME_ARGS
    });

    const page = await obterAbaUnica(browser);

    const targetUrl = 'https://accounts.google.com/ServiceLogin?service=classroom&continue=https://classroom.google.com';
    console.log('[*] Redirecionando para autenticação do Google Classroom...');
    await page.goto(targetUrl, { waitUntil: 'domcontentloaded' }).catch(() => {});

    console.log('\n============================================================');
    console.log('👉 A JANELA DO CHROME ESTÁ ABERTA NA SUA TELA');
    console.log('👉 Confirme o login na sua conta Google (senha / 2FA).');
    console.log('👉 Assim que o Classroom abrir, a autenticação é concluída automaticamente.');
    console.log('============================================================\n');

    let resolved = false;

    // Monitora a cada 1.5s se já entrou no Classroom
    const monitorInterval = setInterval(async () => {
        try {
            const currentPages = await browser.pages();
            let authenticated = false;

            for (const p of currentPages) {
                try {
                    const url = p.url();
                    if (url.includes('classroom.google.com') && 
                        !url.includes('signin') && 
                        !url.includes('ServiceLogin') && 
                        !url.includes('accountchooser') && 
                        !url.includes('confirmidentifier')) {
                        authenticated = true;
                        break;
                    }
                } catch (_) {}
            }

            if (authenticated) {
                resolved = true;
                clearInterval(monitorInterval);
                console.log('\n[✅] SUCESSO! Login no Google Classroom detectado com sucesso!');
                console.log('[*] Gravando status de autenticação...');
                fs.writeFileSync(STATUS_FILE, JSON.stringify({ status: 'authenticated', timestamp: new Date().toISOString() }));
                
                await new Promise(r => setTimeout(r, 2000));
                console.log('[*] Fechando navegador com segurança...');
                await browser.close();
                process.exit(0);
            }
        } catch (err) {
            // Se o usuário fechar o browser manualmente
            if (!resolved) {
                console.log('[-] Navegador fechado.');
                clearInterval(monitorInterval);
                process.exit(0);
            }
        }
    }, 1500);

    browser.on('disconnected', () => {
        if (!resolved) {
            console.log('[-] Navegador encerrado.');
            process.exit(0);
        }
    });
}

runInteractiveLogin().catch((err) => {
    console.error('Erro:', err);
    process.exit(1);
});
