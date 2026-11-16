const puppeteer = require('puppeteer');
const fs = require('fs');
const { PATHS, carregarTurmasConfig, salvarTurmasConfig } = require('../config/constants');
const { registrarStatusSessao } = require('./auth');
const { registrarPublicacaoClassroom } = require('./habilitadas');

// Sessão do Google expirada: o Classroom ou o Forms redirecionam para a tela de login.
class SessaoGoogleExpiradaError extends Error {
    constructor() {
        super('A sessão do Google expirou ou não está conectada.');
        this.codigo = 'sessao-expirada';
    }
}

function urlExigeLogin(url) {
    return /accounts\.google\.com|ServiceLogin/i.test(String(url));
}

// Único domínio aceito para e-mail de aluno. Não pode ser extendido (ex.: ".com") nem truncado.
const RE_EMAIL_ALUNO = /[a-z0-9._%+-]+@aluno\.educacao\.pe\.gov\.br(?![a-z0-9-]|\.[a-z0-9-])/gi;
const PARTICULAS_NOME = new Set(['da', 'de', 'do', 'das', 'dos', 'e']);

function categorizeTitle(title) {
    const desafioMatch = title.match(/Desafio\s*(\d+[\.\-_]\d+|\d+)/i);
    const miniMatch = title.match(/Miniprojeto|Mini-projeto|Mini Projeto/i);
    const aulaMatch = title.match(/Aula\s*(\d+)/i);

    let aulaNum = aulaMatch ? aulaMatch[1] : '';
    let categoria = 'Outro';
    let tipo = 'Outro';

    if (desafioMatch) {
        tipo = 'Desafio';
        categoria = `Aula ${desafioMatch[1]}`;
    } else if (miniMatch) {
        tipo = 'Miniprojeto';
        categoria = aulaNum ? `Miniprojeto ${parseInt(aulaNum, 10)}` : 'Miniprojeto';
    }
    return { aulaNum, tipo, categoria };
}

// Publicação de um item da aba Atividades, pelo texto da linha: "Posted <data>" ou "Draft".
// Sem rótulo reconhecido, o item fica como 'desconhecida' (entra como publicado e é contado no aviso).
function classificarPublicacao(textoLinha) {
    if (/\b(Draft|Rascunho|Scheduled|Agendad[oa])\b/i.test(textoLinha)) return 'rascunho';
    if (/\b(Posted|Publicad[oa])\b/i.test(textoLinha)) return 'postada';
    return 'desconhecida';
}

// E-mails de aluno (domínio exato) de um texto, sem repetição e em minúsculas
function emailsDeAluno(texto) {
    return [...new Set((texto.match(RE_EMAIL_ALUNO) || []).map(e => e.toLowerCase()))];
}

// Nome sem acento e em minúsculas, para comparar com a parte do e-mail antes do @
function normalizarTexto(s) {
    return String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
}

// Primeiro e último sobrenome/nome útil (sem preposições) do aluno
function tokensDoNome(nome) {
    return normalizarTexto(nome).split(/\s+/).filter(t => t.length > 2 && !PARTICULAS_NOME.has(t));
}

/**
 * Vincula cada aluno da lista do Classroom a um e-mail de resposta pelo nome.
 * Só casa quando o primeiro e o último nome aparecem na parte do e-mail antes do @,
 * e quando o casamento é único nos dois sentidos. O que não casa não recebe e-mail.
 */
function parearAlunosComEmails(nomes, emails) {
    const candidatos = nomes.map(nome => {
        const tokens = tokensDoNome(nome);
        if (tokens.length < 2) return [];
        const primeiro = tokens[0];
        const ultimo = tokens[tokens.length - 1];
        return emails.filter(email => {
            const local = normalizarTexto(email.split('@')[0]).replace(/[^a-z]/g, '');
            return local.includes(primeiro) && local.includes(ultimo);
        });
    });

    const pares = [];
    nomes.forEach((nome, i) => {
        if (candidatos[i].length !== 1) return;
        const email = candidatos[i][0];
        const alunosDoEmail = nomes.filter((_, j) => candidatos[j].includes(email));
        if (alunosDoEmail.length === 1) pares.push({ nome, email });
    });

    const usados = new Set(pares.map(p => p.email));
    return {
        pares,
        semEmail: nomes.filter(nome => !pares.some(p => p.nome === nome)),
        emailsSemAluno: emails.filter(email => !usados.has(email))
    };
}

/**
 * Normaliza qualquer link do Google Classroom (/c/ID, /u/0/c/ID, /w/ID/t/all, /r/ID/...)
 * devolvendo os endpoints diretos da aba Atividades (Classwork) e Pessoas (People).
 */
function normalizarUrlsClassroom(rawUrl) {
    const str = String(rawUrl || '').trim();
    if (!str) return { courseId: null, classworkUrl: str, pessoasUrl: null };
    const match = str.match(/classroom\.google\.com(?:\/u\/(\d+))?\/(?:c|w|r|h)\/([A-Za-z0-9_-]+)/);
    if (!match) {
        return { courseId: null, classworkUrl: str, pessoasUrl: null };
    }
    const userPrefix = match[1] ? `/u/${match[1]}` : '';
    const courseId = match[2];
    return {
        courseId,
        classworkUrl: `https://classroom.google.com${userPrefix}/w/${courseId}/t/all`,
        pessoasUrl: `https://classroom.google.com${userPrefix}/r/${courseId}/sort-last-name`
    };
}

/**
 * Lê os nomes da seção "Students" (Pessoas) da turma. Não lê e-mails: o Classroom não os mostra.
 * Retorna [] se a página não abrir (ex.: sessão do Google vencida).
 */
async function lerAlunosDaPessoas(browser, turmaUrl) {
    const { pessoasUrl } = normalizarUrlsClassroom(turmaUrl);
    if (!pessoasUrl) return [];

    const pagina = await browser.newPage();
    try {
        await pagina.goto(pessoasUrl, { waitUntil: 'networkidle2', timeout: 60000 });
        await new Promise(r => setTimeout(r, 2000));
        return await pagina.evaluate(() => {
            const cabecalho = [...document.querySelectorAll('h2, h3, div, span')]
                .find(e => e.children.length === 0 && /^(Students|Alunos)$/.test((e.textContent || '').trim()));
            if (!cabecalho) return [];
            const nomes = [];
            document.querySelectorAll('input[type="checkbox"][aria-label]').forEach(cb => {
                const nome = (cb.getAttribute('aria-label') || '').trim();
                const aposCabecalho = cabecalho.compareDocumentPosition(cb) & Node.DOCUMENT_POSITION_FOLLOWING;
                if (!aposCabecalho || !nome || /^(select|deselect|selecionar|desmarcar)/i.test(nome)) return;
                nomes.push(nome);
            });
            return [...new Set(nomes)];
        });
    } finally {
        await pagina.close().catch(() => {});
    }
}

/**
 * Extrai desafios, respostas e a lista de alunos de uma turma do Classroom.
 * onProgresso recebe a etapa atual (buscando-dados, detectando-desafios, lendo-formularios,
 * lendo-alunos, alunos-encontrados, salvando-resultados) e os números da tela de carregamento.
 * A lista de alunos vem do Classroom (Pessoas) e é gravada no cadastro da turma.
 */
async function extractTurmaReal(turmaNome, turmaUrl, sharedBrowser = null, onProgresso = () => {}) {
    // Avisa a etapa atual (usado pela tela de carregamento). Falha no aviso não pode parar a extração.
    const progresso = (etapa, detalhe = '', extra = {}) => {
        try { onProgresso({ etapa, detalhe, ...extra }); } catch (_) {}
    };

    const { classworkUrl } = normalizarUrlsClassroom(turmaUrl);

    console.log(`\n======================================================`);
    console.log(`[*] INICIANDO EXTRAÇÃO REAL DA TURMA: ${turmaNome}`);
    console.log(`[*] URL: ${classworkUrl}`);
    console.log(`======================================================`);

    const ownBrowser = !sharedBrowser;
    const browser = sharedBrowser || await puppeteer.launch({
        headless: 'new',
        userDataDir: PATHS.userDataDir,
        args: ['--no-sandbox', '--disable-setuid-sandbox']
    });

    let page = null;
    let workerPages = [];
    let formsMapeados = [];
    let itemsTitles = [];
    let emailsRespostas = new Set();
    let nomesClassroom = [];

    try {
        page = await browser.newPage();
        await page.setViewport({ width: 1400, height: 900 });

        // 1. Aba Classwork
        progresso('buscando-dados', 'Buscando dados do Classroom');
        console.log(`[-] Acessando Classwork: ${classworkUrl}`);
        await page.goto(classworkUrl, { waitUntil: 'networkidle2', timeout: 60000 });
        await new Promise(r => setTimeout(r, 2000));

    if (urlExigeLogin(page.url())) {
        registrarStatusSessao('expired', 'O Classroom pediu login ao abrir a turma');
        throw new SessaoGoogleExpiradaError();
    }
    registrarStatusSessao('authenticated', '');

    console.log('[-] Rolando a página para carregar todos os tópicos...');
    await page.evaluate(async () => {
        await new Promise((resolve) => {
            let totalHeight = 0;
            const distance = 600;
            const timer = setInterval(() => {
                const scrollHeight = document.body.scrollHeight;
                window.scrollBy(0, distance);
                totalHeight += distance;
                if (totalHeight >= scrollHeight) {
                    clearInterval(timer);
                    resolve();
                }
            }, 80);
        });
    });
    await new Promise(r => setTimeout(r, 2000));

    progresso('detectando-desafios', 'Detectando desafios...');
    const itemsDetectados = await page.evaluate(() => {
        const spans = Array.from(document.querySelectorAll('span, h2')).filter(s => {
            const t = s.innerText || '';
            const hasKeyword = (
                t.includes('Desafio') ||
                t.includes('Miniprojeto') ||
                t.includes('Mini-projeto') ||
                t.includes('Mini Projeto')
            );
            return hasKeyword && t.length < 150 && s.children.length <= 1;
        });
        // Texto da linha do item: traz o status "Posted <data>" ou "Draft" da aba Atividades
        const porTitulo = new Map();
        spans.forEach(s => {
            const titulo = s.innerText.trim();
            if (!porTitulo.has(titulo)) {
                const li = s.closest('li');
                porTitulo.set(titulo, li ? li.innerText : '');
            }
        });
        return Array.from(porTitulo, ([titulo, textoLinha]) => ({ titulo, textoLinha }));
    });
    itemsTitles = itemsDetectados.map(d => d.titulo);
    const publicacaoPorTitulo = new Map(itemsDetectados.map(d => [d.titulo, classificarPublicacao(d.textoLinha)]));
    const postadas = itemsTitles.filter(t => publicacaoPorTitulo.get(t) === 'postada').length;
    const rascunhos = itemsTitles.filter(t => publicacaoPorTitulo.get(t) === 'rascunho').length;

    console.log(`[+] Total de Desafios/Miniprojetos detectados: ${itemsTitles.length} (postados: ${postadas}, rascunhos: ${rascunhos})`);
    progresso('detectando-desafios', `${itemsTitles.length} desafios/miniprojetos detectados`, { desafios: itemsTitles.length, postadas, rascunhos });

    for (let i = 0; i < itemsTitles.length; i++) {
        const title = itemsTitles[i];
        const catInfo = categorizeTitle(title);

        const formHref = await page.evaluate(async (t) => {
            const spans = Array.from(document.querySelectorAll('span, h2'));
            const span = spans.find(s => s.innerText && s.innerText.trim() === t && s.children.length <= 1);
            if (!span) return null;

            let cur = span;
            let clicked = false;
            while (cur && cur.tagName !== 'LI') {
                if (cur.getAttribute('role') === 'button' || cur.tagName === 'BUTTON') {
                    cur.click();
                    clicked = true;
                    break;
                }
                cur = cur.parentElement;
            }
            if (!clicked) {
                span.click();
            }

            await new Promise(r => setTimeout(r, 600));

            let li = span.closest('li');
            let links = li ? Array.from(li.querySelectorAll('a[href*="forms.google.com"], a[href*="docs.google.com/forms"]')).map(a => a.href) : [];

            // Se ainda não abriu, tenta clicar no botão pai do item
            if (links.length === 0 && li) {
                const btn = li.querySelector('[role="button"], button');
                if (btn) {
                    btn.click();
                    await new Promise(r => setTimeout(r, 700));
                    links = Array.from(li.querySelectorAll('a[href*="forms.google.com"], a[href*="docs.google.com/forms"]')).map(a => a.href);
                }
            }

            if (links.length === 0) return null;

            // Priorização inteligente de links (evita pegar link /d/e/ viewform quando há formulário de edição):
            // 1. Link com /edit ou ID direto sem /d/e/ (onde residem as respostas)
            const linkEditOuDireto = links.find(l => l.includes('/edit') || (l.includes('/forms/d/') && !l.includes('/forms/d/e/')));
            if (linkEditOuDireto) return linkEditOuDireto;

            // 2. Se só houver links públicos /d/e/, retorna o primeiro
            return links[0];
        }, title);

        if (formHref) {
            // Se for link de ID direto, transforma para edição com #responses
            // Se for link público /d/e/, preserva o link limpo sem corromper
            const editUrl = formHref.includes('/d/e/')
                ? formHref.split('?')[0]
                : (formHref.split('?')[0].replace(/\/viewform$/, '/edit').replace(/\/edit$/, '') + '/edit#responses');

            formsMapeados.push({
                turma: turmaNome,
                titulo: title,
                aula: catInfo.aulaNum,
                categoria: catInfo.categoria,
                tipo: catInfo.tipo,
                formUrl: editUrl,
                publicacao: publicacaoPorTitulo.get(title),
                habilitada: publicacaoPorTitulo.get(title) !== 'rascunho'
            });
            process.stdout.write(`.`);
        }
    }
    console.log(`\n[+] Total de formulários com links mapeados: ${formsMapeados.length}`);
    await page.close().catch(() => {});
    page = null;

    // 2. Respostas: só os e-mails do domínio de aluno são guardados
    console.log(`[-] Acessando respostas dos formulários com pool paralelo (concorrência 4)...`);
    const CONCURRENCY = 4;
    workerPages = await Promise.all(
        Array.from({ length: CONCURRENCY }).map(async () => {
            const p = await browser.newPage();
            await p.setRequestInterception(true);
            p.on('request', (req) => {
                const rt = req.resourceType();
                if (['image', 'media', 'font', 'stylesheet'].includes(rt)) {
                    req.abort();
                } else {
                    req.continue();
                }
            });
            return p;
        })
    );

    const formCache = new Map();
    let lidos = 0;
    let formulariosSemAcesso = 0;

    for (let i = 0; i < formsMapeados.length; i += CONCURRENCY) {
        progresso('lendo-formularios', `Lendo formulários (${i} de ${formsMapeados.length})`, { lidos: i, totalFormularios: formsMapeados.length });
        const chunk = formsMapeados.slice(i, i + CONCURRENCY);
        await Promise.all(chunk.map(async (item, idx) => {
            const pageWorker = workerPages[idx];
            const cleanUrl = item.formUrl;

            if (formCache.has(cleanUrl)) {
                const cached = formCache.get(cleanUrl);
                item.emailsResponderam = cached;
                item.totalRespostas = cached.length;
                cached.forEach(e => emailsRespostas.add(e));
                return;
            }

            try {
                await pageWorker.goto(cleanUrl, { waitUntil: 'domcontentloaded', timeout: 25000 });
                if (urlExigeLogin(pageWorker.url())) {
                    formulariosSemAcesso += 1;
                    item.emailsResponderam = [];
                    item.totalRespostas = 0;
                    return;
                }

                // Polling dinâmico: aguarda respostas serem renderizadas via batchexecute
                let emails = [];
                const maxWait = 4000;
                const startWait = Date.now();
                while (Date.now() - startWait < maxWait) {
                    const texto = await pageWorker.evaluate(() => document.body.innerText || '');
                    emails = emailsDeAluno(texto);
                    if (emails.length > 0) break;
                    if (/\b0\s+(responses|respostas)\b/i.test(texto)) break;
                    await new Promise(r => setTimeout(r, 300));
                }

                item.emailsResponderam = emails;
                item.totalRespostas = emails.length;
                formCache.set(cleanUrl, emails);
                emails.forEach(e => emailsRespostas.add(e));
            } catch (err) {
                console.warn(`[!] Aviso ao ler formulário (${cleanUrl}):`, err.message);
                item.emailsResponderam = [];
                item.totalRespostas = 0;
            }
        }));

        lidos = Math.min(i + CONCURRENCY, formsMapeados.length);
        process.stdout.write(`[${lidos}/${formsMapeados.length}] `);
    }

    for (const p of workerPages) {
        await p.close().catch(() => {});
    }
    workerPages = [];

    if (formsMapeados.length > 0 && formulariosSemAcesso === formsMapeados.length) {
        registrarStatusSessao('expired', 'Os formulários pediram login durante a atualização');
        throw new SessaoGoogleExpiradaError();
    }

    // 3. Lista de alunos do Classroom (Pessoas) e vínculo com os e-mails das respostas
    progresso('lendo-alunos', 'Lendo lista de alunos do Classroom...');
    nomesClassroom = await lerAlunosDaPessoas(browser, turmaUrl);
    console.log(`[+] Alunos listados no Classroom: ${nomesClassroom.length}`);
    } finally {
        if (page) await page.close().catch(() => {});
        for (const p of workerPages) {
            await p.close().catch(() => {});
        }
        if (ownBrowser) {
            await browser.close().catch(() => {});
        }
    }
    const vinculo = parearAlunosComEmails(nomesClassroom, [...emailsRespostas]);

    // 4. Cadastro da turma: a lista do Classroom é a fonte. Sem lista lida, o cadastro atual é mantido.
    const alunosCadastrados = nomesClassroom.length > 0
        ? atualizarCadastroAlunos(turmaNome, nomesClassroom, vinculo)
        : ((carregarTurmasConfig().estudantes || {})[turmaNome] || []);
    if (nomesClassroom.length === 0) {
        console.warn(`[!] Não foi possível ler a lista de alunos de "${turmaNome}". O cadastro atual foi mantido (verifique o login do Google).`);
    }

    const resumo = {
        desafios: itemsTitles.length,
        formularios: formsMapeados.length,
        lidos: formsMapeados.length,
        alunosCadastrados: alunosCadastrados.length,
        alunosSemEmail: vinculo.semEmail.length,
        postadas: formsMapeados.filter(f => f.publicacao === 'postada').length,
        rascunhos: formsMapeados.filter(f => f.publicacao === 'rascunho').length,
        semStatus: formsMapeados.filter(f => f.publicacao === 'desconhecida').length,
        emailsNaoCadastrados: vinculo.emailsSemAluno.length,
        respostas: formsMapeados.reduce((total, f) => total + (f.totalRespostas || 0), 0)
    };
    progresso('alunos-encontrados', `Alunos encontrados: ${resumo.alunosCadastrados}`, {
        alunos: resumo.alunosCadastrados,
        semEmail: resumo.alunosSemEmail,
        emailsNaoCadastrados: resumo.emailsNaoCadastrados
    });

    // Nenhum formulário encontrado (ex.: sessão do Google expirada): não sobrescreve os dados anteriores da turma
    if (formsMapeados.length === 0) {
        console.warn(`[!] Nenhum desafio encontrado em "${turmaNome}". Dados anteriores mantidos. Verifique o login do Google e se a URL é a aba Atividades.`);
        return { semFormularios: true, turmaNome, formsMapeados: [], resumo };
    }

    progresso('salvando-resultados', `${formsMapeados.length} formulários`, { formularios: formsMapeados.length, totalFormularios: formsMapeados.length });

    // Status Posted/Draft lido agora vale para a turma inteira: sai do cálculo "Somente Atribuídas" o que está em rascunho
    registrarPublicacaoClassroom(turmaNome, formsMapeados);

    // 5. Salvar no resultado_extracao_real.json preservando todas as turmas
    let currentData = {};
    if (fs.existsSync(PATHS.extracaoRealJson)) {
        try { currentData = JSON.parse(fs.readFileSync(PATHS.extracaoRealJson, 'utf8')); } catch (_) {}
    }
    if (!currentData.turmas) currentData.turmas = {};
    currentData.turmas[turmaNome] = formsMapeados;
    currentData.turmaNome = turmaNome;
    currentData.studentEmails = [...emailsRespostas];
    currentData.formsMapeados = formsMapeados;

    fs.writeFileSync(PATHS.extracaoRealJson, JSON.stringify(currentData, null, 2));
    console.log(`\n[+] Turma ${turmaNome} salva com sucesso em data/resultado_extracao_real.json (${formsMapeados.length} formulários)!`);

    return { ...currentData, resumo };
}

/**
 * Grava no cadastro os alunos da lista do Classroom, com o e-mail vinculado quando houver.
 * Alunos já cadastrados com e-mail que o Classroom não listou são mantidos (cadastro manual).
 * Os aliases de digitação de cada aluno são preservados.
 */
function atualizarCadastroAlunos(turmaNome, nomesClassroom, vinculo) {
    const config = carregarTurmasConfig();
    const existentes = (config.estudantes || {})[turmaNome] || [];
    const porEmail = new Map(existentes.filter(a => a.email).map(a => [a.email.toLowerCase(), a]));
    const porNome = new Map(existentes.map(a => [normalizarTexto(a.nome), a]));

    const doClassroom = nomesClassroom.map(nome => {
        const par = vinculo.pares.find(p => p.nome === nome);
        const antigo = porNome.get(normalizarTexto(nome)) || {};
        const email = par ? par.email : ((antigo.email || '').toLowerCase());
        const anterior = (email && porEmail.get(email)) || antigo;
        return { nome, email, aliases: anterior.aliases || [] };
    });
    const mantidos = existentes.filter(a => a.email && !doClassroom.some(n => n.email === a.email.toLowerCase()));

    config.estudantes = { ...(config.estudantes || {}), [turmaNome]: [...doClassroom, ...mantidos] };
    salvarTurmasConfig(config);
    return config.estudantes[turmaNome];
}

module.exports = { extractTurmaReal, parearAlunosComEmails, emailsDeAluno, classificarPublicacao, urlExigeLogin, normalizarUrlsClassroom, SessaoGoogleExpiradaError };
