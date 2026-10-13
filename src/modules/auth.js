const puppeteer = require('puppeteer');
const inquirer = require('inquirer');
const fs = require('fs');
const path = require('path');
const { PATHS } = require('../config/constants');

const CHROME_LAUNCH_ARGS = [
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

/**
 * Garante que o navegador mantenha rigorosamente UMA ÚNICA ABA ativa,
 * fechando qualquer aba restaurada de sessões anteriores.
 */
async function obterAbaUnica(browser) {
    const pages = await browser.pages();
    for (let i = 1; i < pages.length; i++) {
        try { await pages[i].close(); } catch (_) {}
    }
    return pages.length > 0 ? pages[0] : await browser.newPage();
}

/**
 * Abre o Chrome com o perfil persistido para login ou para adicionar conta (1 aba única)
 */
async function loginOuAdicionarConta(urlAlvo = 'https://accounts.google.com/ServiceLogin?service=classroom&continue=https://classroom.google.com') {
    console.log('\n[+] Abrindo navegador Chrome com seu perfil salvo...');
    console.log(`[*] Destino: ${urlAlvo}`);
    
    const browser = await puppeteer.launch({
        headless: false,
        userDataDir: PATHS.userDataDir,
        args: CHROME_LAUNCH_ARGS,
        defaultViewport: null
    });
    
    const page = await obterAbaUnica(browser);
    await page.goto(urlAlvo, { waitUntil: 'domcontentloaded' }).catch(() => {});
    
    console.log('\n======================================================');
    console.log('⚠️  ATENÇÃO: Janela do Chrome aberta!');
    console.log('1. Faça o seu login ou adicione sua conta no Google.');
    console.log('2. Quando concluir ou ver a lista de turmas, volte AQUI.');
    console.log('======================================================\n');
    
    await inquirer.prompt([
        {
            type: 'input',
            name: 'confirmacao',
            message: 'Pressione [ENTER] quando tiver concluído para salvar e fechar...'
        }
    ]);

    console.log('[-] Fechando navegador e salvando perfil...');
    await browser.close();
    console.log('[+] Perfil atualizado e salvo com sucesso!\n');
}

/**
 * Abre a tela de escolha/adição de conta do Google
 */
async function trocarContaGoogle() {
    console.log('\n[*] Abrindo tela de troca e adição de contas Google...');
    await loginOuAdicionarConta('https://accounts.google.com/AddSession?hl=pt-BR');
}

/**
 * Verifica rapidamente de forma invisível (headless) se a sessão atual continua ativa
 */
async function verificarSessaoAtiva() {
    console.log('\n[*] Verificando status da sessão atual no Google Classroom...');
    let browser;
    try {
        browser = await puppeteer.launch({
            headless: 'new',
            userDataDir: PATHS.userDataDir,
            args: ['--no-sandbox', '--disable-setuid-sandbox']
        });

        const page = await browser.newPage();
        await page.goto('https://classroom.google.com/u/0/h', { waitUntil: 'networkidle2', timeout: 30000 });
        
        const finalUrl = page.url();
        const isLoggedIn = !finalUrl.includes('accounts.google.com/signin') && !finalUrl.includes('ServiceLogin');

        if (isLoggedIn) {
            console.log('✅ SESSÃO ATIVA! Você já está autenticado no Google Classroom.');
            console.log(`[*] URL Atual: ${finalUrl}`);
            return { active: true, url: finalUrl };
        } else {
            console.log('⚠️ SESSÃO EXPIRADA OU NÃO ENCONTRADA. É necessário realizar login.');
            return { active: false, url: finalUrl };
        }
    } catch (e) {
        console.log(`⚠️ Não foi possível verificar automaticamente: ${e.message}`);
        return { active: false, error: e.message };
    } finally {
        if (browser) await browser.close();
    }
}

/**
 * Limpa todos os cookies e dados salvos no perfil para reset completo
 */
async function resetarPerfilLogin() {
    const { confirmacao } = await inquirer.prompt([
        {
            type: 'confirm',
            name: 'confirmacao',
            message: '⚠️ Deseja realmente APAGAR a sessão salva e deslogar de todas as contas?',
            default: false
        }
    ]);

    if (!confirmacao) {
        console.log('[-] Operação cancelada. Sessão mantida.');
        return;
    }

    try {
        if (fs.existsSync(PATHS.userDataDir)) {
            console.log('[-] Removendo arquivos de perfil...');
            fs.rmSync(PATHS.userDataDir, { recursive: true, force: true });
            fs.mkdirSync(PATHS.userDataDir, { recursive: true });
            console.log('✅ Sessão limpa com sucesso! Agora você pode realizar um novo login do zero.');
        } else {
            console.log('[-] Nenhum perfil existente para limpar.');
        }
    } catch (e) {
        console.error(`[!] Erro ao limpar perfil: ${e.message}`);
        console.log('Dica: Certifique-se de fechar qualquer janela aberta do Chrome antes de limpar.');
    }
}

/**
 * Submenu interativo de Autenticação e Gerenciamento de Contas
 */
async function menuAutenticacao() {
    let sair = false;
    while (!sair) {
        console.log('\n======================================================');
        console.log('🔐 GERENCIAMENTO DE CONTA & LOGIN GOOGLE');
        console.log('======================================================');

        const { acao } = await inquirer.prompt([
            {
                type: 'list',
                name: 'acao',
                message: 'Selecione uma opção de autenticação:',
                choices: [
                    { name: '1. Fazer Login / Abrir Chrome (Manter perfil atual)', value: 'login' },
                    { name: '2. Trocar de Conta Google (Adicionar outro e-mail / alternar)', value: 'trocar' },
                    { name: '3. Testar se Sessão Atual está Ativa (Diagnóstico rápido)', value: 'testar' },
                    { name: '4. Resetar / Desconectar Conta (Limpar perfil salvo)', value: 'reset' },
                    { name: '0. ⬅️ Voltar ao Menu Principal', value: 'voltar' }
                ]
            }
        ]);

        switch (acao) {
            case 'login':
                await loginOuAdicionarConta();
                break;
            case 'trocar':
                await trocarContaGoogle();
                break;
            case 'testar':
                await verificarSessaoAtiva();
                break;
            case 'reset':
                await resetarPerfilLogin();
                break;
            case 'voltar':
                sair = true;
                break;
        }
    }
}

let activeBrowser = null;
let activeLoginInterval = null;

/**
 * Abre o Chrome em modo visual para o tutor fazer login sem bloquear o terminal.
 * Garante rigorosamente 1 ÚNICA ABA ativa e fecha o navegador sozinho assim que o login for concluído.
 */
async function iniciarLoginNavegador(urlAlvo = 'https://accounts.google.com/ServiceLogin?service=classroom&continue=https://classroom.google.com') {
    try {
        const destino = (!urlAlvo || urlAlvo === 'https://classroom.google.com')
            ? 'https://accounts.google.com/ServiceLogin?service=classroom&continue=https://classroom.google.com'
            : urlAlvo;

        if (activeLoginInterval) {
            clearInterval(activeLoginInterval);
            activeLoginInterval = null;
        }

        if (activeBrowser) {
            try {
                const page = await obterAbaUnica(activeBrowser);
                await page.bringToFront();
                await page.goto(destino, { waitUntil: 'domcontentloaded' }).catch(() => {});
                return { success: true, message: 'Navegador já aberto com 1 aba única. Redirecionando para a autenticação do Classroom...' };
            } catch (_) {
                activeBrowser = null;
            }
        }

        activeBrowser = await puppeteer.launch({
            headless: false,
            userDataDir: PATHS.userDataDir,
            args: CHROME_LAUNCH_ARGS,
            defaultViewport: null
        });

        const page = await obterAbaUnica(activeBrowser);
        await page.goto(destino, { waitUntil: 'domcontentloaded' }).catch(() => {});

        activeBrowser.on('disconnected', () => {
            if (activeLoginInterval) {
                clearInterval(activeLoginInterval);
                activeLoginInterval = null;
            }
            activeBrowser = null;
        });

        // Monitor automático: detecta se alguma aba aberta concluiu o login no Classroom
        activeLoginInterval = setInterval(async () => {
            try {
                if (!activeBrowser) {
                    if (activeLoginInterval) clearInterval(activeLoginInterval);
                    activeLoginInterval = null;
                    return;
                }
                const currentPages = await activeBrowser.pages();
                let pageLogadaUrl = null;

                for (const p of currentPages) {
                    try {
                        const currentUrl = p.url();
                        const isClassroom = currentUrl.includes('classroom.google.com') || currentUrl.includes('myaccount.google.com');
                        const isNotLogin = !currentUrl.includes('signin') && 
                                           !currentUrl.includes('ServiceLogin') && 
                                           !currentUrl.includes('accountchooser') && 
                                           !currentUrl.includes('confirmidentifier');

                        if (isClassroom && isNotLogin) {
                            pageLogadaUrl = currentUrl;
                            break;
                        }
                    } catch (_) {}
                }

                if (pageLogadaUrl) {
                    console.log('\n[✅] Login no Google Classroom detectado com sucesso!');
                    if (activeLoginInterval) clearInterval(activeLoginInterval);
                    activeLoginInterval = null;

                    const statusFile = path.join(PATHS.dataDir, 'login_status.json');
                    fs.writeFileSync(statusFile, JSON.stringify({ 
                        status: 'authenticated', 
                        url: pageLogadaUrl,
                        timestamp: new Date().toISOString() 
                    }));

                    // Aguarda 2 segundos para o usuário ver que logou e fecha sozinho
                    setTimeout(async () => {
                        try {
                            if (activeBrowser) {
                                await activeBrowser.close();
                                activeBrowser = null;
                                console.log('[*] Navegador fechado automaticamente após login.');
                            }
                        } catch (_) {}
                    }, 2000);
                }
            } catch (err) {
                // Erros de contexto durante navegação/redirecionamento são esperados
            }
        }, 1500);

        return {
            success: true,
            message: 'Navegador Chrome aberto com 1 aba única! Faça o login no Google; assim que o Classroom carregar, ele fechará sozinho.'
        };
    } catch (e) {
        console.error('[!] Erro ao abrir navegador para login:', e.message);
        return { success: false, error: e.message };
    }
}

/**
 * Verifica programaticamente se a sessão do tutor no Google Classroom está ativa
 */
async function verificarStatusSessao(deepCheck = false) {
    const statusFile = path.join(PATHS.dataDir, 'login_status.json');

    // 1. Se houver navegador ativo do Puppeteer, checar suas páginas imediatamente
    if (activeBrowser) {
        try {
            const pages = await activeBrowser.pages();
            for (const p of pages) {
                const u = p.url();
                if (u.includes('classroom.google.com') && !u.includes('accounts.google.com')) {
                    fs.writeFileSync(statusFile, JSON.stringify({ status: 'authenticated', timestamp: new Date().toISOString() }));
                    return { authenticated: true, url: u, timestamp: new Date().toISOString() };
                }
            }
        } catch (_) {}
    }

    // 2. Se não for checagem profunda explícita, responder instantaneamente pelo status persistido
    if (!deepCheck && fs.existsSync(statusFile)) {
        try {
            const saved = JSON.parse(fs.readFileSync(statusFile, 'utf8'));
            if (saved && saved.status) {
                return {
                    authenticated: saved.status === 'authenticated',
                    saved: true,
                    status: saved.status,
                    motivo: saved.motivo || '',
                    timestamp: saved.timestamp
                };
            }
        } catch (_) {}
    }

    // 3. Checagem headless com timeout seguro
    let browser = null;
    try {
        browser = await puppeteer.launch({
            headless: 'new',
            userDataDir: PATHS.userDataDir,
            args: CHROME_LAUNCH_ARGS
        });

        const page = await obterAbaUnica(browser);
        await page.goto('https://classroom.google.com/u/0/h', { waitUntil: 'domcontentloaded', timeout: 5000 });
        const finalUrl = page.url();
        const isLoggedIn = !finalUrl.includes('accounts.google.com/signin') && !finalUrl.includes('ServiceLogin');

        const motivo = isLoggedIn ? '' : 'O Classroom pediu login: a conexão expirou ou nunca foi feita';
        registrarStatusSessao(isLoggedIn ? 'authenticated' : 'expired', motivo);

        return {
            authenticated: isLoggedIn,
            status: isLoggedIn ? 'authenticated' : 'expired',
            motivo,
            url: finalUrl,
            timestamp: new Date().toISOString()
        };
    } catch (e) {
        if (fs.existsSync(statusFile)) {
            try {
                const saved = JSON.parse(fs.readFileSync(statusFile, 'utf8'));
                if (saved.status === 'authenticated') {
                    return { authenticated: true, saved: true, timestamp: saved.timestamp };
                }
            } catch (_) {}
        }
        return { authenticated: false, error: e.message };
    } finally {
        if (browser) {
            try { await browser.close(); } catch (_) {}
        }
    }
}

/**
 * Desconecta a conta e reseta o perfil do navegador
 */
async function encerrarSessaoGoogle() {
    if (activeLoginInterval) {
        clearInterval(activeLoginInterval);
        activeLoginInterval = null;
    }
    if (activeBrowser) {
        try {
            await activeBrowser.close();
        } catch (_) {}
        activeBrowser = null;
        // Espera breve para liberação de handles no Windows
        await new Promise(r => setTimeout(r, 400));
    }

    let limpo = false;
    for (let attempt = 1; attempt <= 3; attempt++) {
        try {
            if (fs.existsSync(PATHS.userDataDir)) {
                fs.rmSync(PATHS.userDataDir, { recursive: true, force: true });
                fs.mkdirSync(PATHS.userDataDir, { recursive: true });
            }
            limpo = true;
            break;
        } catch (err) {
            if (attempt < 3) {
                await new Promise(r => setTimeout(r, 400));
            }
        }
    }

    // Atualiza status independente de arquivos residuais travados pelo sistema
    const statusFile = path.join(PATHS.dataDir, 'login_status.json');
    try {
        fs.writeFileSync(statusFile, JSON.stringify({ status: 'unauthenticated', timestamp: new Date().toISOString() }));
    } catch (_) {}

    return { 
        success: true, 
        message: limpo ? 'Perfil deslogado e limpo com sucesso!' : 'Sessão deslogada com sucesso (arquivos temporários serão limpos na reinicialização).' 
    };
}

/**
 * Grava o estado da conexão com o Google em data/login_status.json (lido pelo painel e pela atualização).
 * status: 'authenticated' | 'expired' (já esteve conectada, o login pediu de novo) | 'unauthenticated' (desconectada)
 */
function registrarStatusSessao(status, motivo = '') {
    const statusFile = path.join(PATHS.dataDir, 'login_status.json');
    try {
        if (!fs.existsSync(PATHS.dataDir)) fs.mkdirSync(PATHS.dataDir, { recursive: true });
        fs.writeFileSync(statusFile, JSON.stringify({ status, motivo, timestamp: new Date().toISOString() }));
    } catch (_) {}
}

// True enquanto a janela de login aberta pelo painel está em uso (ela usa o mesmo perfil da extração)
function loginEmAndamento() {
    return Boolean(activeBrowser);
}

module.exports = {
    registrarStatusSessao,
    loginEmAndamento,
    runLogin: loginOuAdicionarConta,
    loginOuAdicionarConta,
    trocarContaGoogle,
    verificarSessaoAtiva,
    resetarPerfilLogin,
    menuAutenticacao,
    iniciarLoginNavegador,
    verificarStatusSessao,
    encerrarSessaoGoogle
};
