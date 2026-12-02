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
 * Normaliza qualquer link de Google Forms encontrado no Classroom.
 * Converte links diretos (/forms/d/<ID>/viewform ou /edit) para /edit#responses;
 * preserva links curtos (forms.gle) e publicados (/d/e/) para resolução dinâmica no navegador.
 */
function normalizarLinkFormulario(rawHref) {
    const clean = String(rawHref || '').split('?')[0].trim();
    if (!clean) return '';
    if (clean.includes('/forms/d/') && !clean.includes('/forms/d/e/')) {
        return clean.replace(/\/viewform$/, '/edit').replace(/\/edit$/, '') + '/edit#responses';
    }
    return clean;
}

/**
 * Converte um link de detalhe/trabalho de atividade do Classroom para a URL da aba
 * "Trabalhos dos alunos" (Submissions) ordenada por status.
 */
function normalizarUrlSubmissionsClassroom(rawHref) {
    const str = String(rawHref || '').trim();
    if (!str) return null;
    const match = str.match(/classroom\.google\.com(?:\/u\/(\d+))?\/c\/([A-Za-z0-9_-]+)\/a\/([A-Za-z0-9_-]+)/);
    if (!match) return null;
    const userPrefix = match[1] ? `/u/${match[1]}` : '';
    return `https://classroom.google.com${userPrefix}/c/${match[2]}/a/${match[3]}/submissions/by-status/and-sort-last-name/all`;
}

function detectarErroFormulario(texto) {
    return /algo deu errado|something went wrong|unable to load|você precisa de permissão|you need permission|solicitar acesso|request access|file not found|arquivo não encontrado|não existe mais|no longer accepting|não está mais aceitando|erro temporário/i.test(String(texto || ''));
}

/**
 * Extrai nomes de estudantes marcados como entregues na página de Trabalhos dos Alunos
 * do Google Classroom (fallback quando o formulário Google falha ou está inacessível).
 */
function extrairEntregasPorSecoesClassroom(texto, nomesConhecidos = []) {
    const linhas = String(texto || '').split(/\r?\n/).map(l => l.trim()).filter(Boolean);
    const conhecidos = new Map(
        (nomesConhecidos || []).map(n => [normalizarTexto(n), n]).filter(([k]) => Boolean(k))
    );
    const entregues = new Set();
    let secaoAtual = null;

    const ehCabecalhoEntregue = l => /^(entregues?|entregue com atraso|turned in|done late|com nota|graded|devolvid[oa]s?|returned)(\s*\(\d+\))?$/i.test(l);
    const ehCabecalhoPendente = l => /^(atribu[ií]d[oa]s?|assigned|pendentes?|missing|n[aã]o entregues?|faltando)(\s*\(\d+\))?$/i.test(l);

    for (let i = 0; i < linhas.length; i++) {
        const linha = linhas[i];
        if (ehCabecalhoEntregue(linha)) {
            secaoAtual = 'entregue';
            continue;
        }
        if (ehCabecalhoPendente(linha)) {
            secaoAtual = 'pendente';
            continue;
        }
        const norm = normalizarTexto(linha);
        if (conhecidos.has(norm)) {
            const proxLinha = linhas[i + 1] || '';
            const proxBadgeEntregue = /^(entregues?|entregue com atraso|turned in|done late|com nota|graded|devolvid[oa]s?|returned)$/i.test(proxLinha);
            const proxBadgePendente = /^(atribu[ií]d[oa]s?|assigned|pendentes?|missing|n[aã]o entregues?|faltando)$/i.test(proxLinha);
            if (proxBadgeEntregue || (secaoAtual === 'entregue' && !proxBadgePendente)) {
                entregues.add(conhecidos.get(norm));
            }
        }
    }
    return [...entregues];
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

        const itemLinks = await page.evaluate(async (t) => {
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

            const coletar = (li) => {
                if (!li) return { formLinks: [], classroomLinks: [] };
                const anchors = Array.from(li.querySelectorAll('a[href]')).map(a => a.href);
                const formLinks = anchors.filter(h =>
                    h.includes('forms.google.com') ||
                    h.includes('docs.google.com/forms') ||
                    h.includes('forms.gle/')
                );
                const classroomLinks = anchors.filter(h => /classroom\.google\.com.*\/c\/[^/]+\/a\//.test(h));
                return { formLinks, classroomLinks };
            };

            let li = span.closest('li');
            let achado = coletar(li);

            // Se ainda não abriu, tenta clicar no botão pai do item
            if (achado.formLinks.length === 0 && li) {
                const btn = li.querySelector('[role="button"], button');
                if (btn) {
                    btn.click();
                    await new Promise(r => setTimeout(r, 700));
                    achado = coletar(li);
                }
            }

            const linkEditOuDireto = achado.formLinks.find(l => l.includes('/edit') || (l.includes('/forms/d/') && !l.includes('/forms/d/e/')));
            const formHref = linkEditOuDireto || achado.formLinks[0] || null;
            const classroomHref = achado.classroomLinks.find(l => l.includes('/submissions/')) || achado.classroomLinks[0] || null;

            if (!formHref && !classroomHref) return null;
            return { formHref, classroomHref };
        }, title);

        if (itemLinks) {
            const editUrl = itemLinks.formHref ? normalizarLinkFormulario(itemLinks.formHref) : '';
            const submissionsUrl = normalizarUrlSubmissionsClassroom(itemLinks.classroomHref);

            if (editUrl || submissionsUrl) {
                formsMapeados.push({
                    turma: turmaNome,
                    titulo: title,
                    aula: catInfo.aulaNum,
                    categoria: catInfo.categoria,
                    tipo: catInfo.tipo,
                    formUrl: editUrl,
                    submissionsUrl,
                    publicacao: publicacaoPorTitulo.get(title),
                    habilitada: publicacaoPorTitulo.get(title) !== 'rascunho'
                });
                process.stdout.write(`.`);
            }
        }
    }
    console.log(`\n[+] Total de formulários/atividades mapeados: ${formsMapeados.length}`);
    await page.close().catch(() => {});
    page = null;

    // Lista de alunos do Classroom (Pessoas) obtida antes para permitir fallback por nome quando algum Form bugar
    progresso('lendo-alunos', 'Lendo lista de alunos do Classroom...');
    nomesClassroom = await lerAlunosDaPessoas(browser, turmaUrl);
    console.log(`[+] Alunos listados no Classroom: ${nomesClassroom.length}`);

    // 2. Respostas: lê Google Forms (#responses), resolve links curtos/viewform, e faz fallback para Planilha/Classroom Submissions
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
            const cacheKey = cleanUrl || item.submissionsUrl || item.titulo;

            if (formCache.has(cacheKey)) {
                const cached = formCache.get(cacheKey);
                item.emailsResponderam = cached.emails;
                item.nomesResponderam = cached.nomes;
                item.fonteLeitura = cached.fonteLeitura;
                item.erroFormulario = cached.erroFormulario;
                item.totalRespostas = Math.max(cached.emails.length, cached.nomes.length);
                cached.emails.forEach(e => emailsRespostas.add(e));
                return;
            }

            let emails = [];
            let nomesFallback = [];
            let fonteLeitura = 'forms';
            let erroFormulario = null;
            let confirmadoZeroRespostas = false;

            try {
                if (cleanUrl) {
                    await pageWorker.goto(cleanUrl, { waitUntil: 'domcontentloaded', timeout: 25000 });
                    if (urlExigeLogin(pageWorker.url())) {
                        formulariosSemAcesso += 1;
                        item.emailsResponderam = [];
                        item.nomesResponderam = [];
                        item.totalRespostas = 0;
                        return;
                    }

                    // Se caiu em /viewform (ou veio de forms.gle), tenta achar o botão "Editar formulário" do proprietário
                    if (pageWorker.url().includes('/viewform') || cleanUrl.includes('forms.gle/')) {
                        const editHref = await pageWorker.evaluate(() => {
                            const el = document.querySelector('a[href*="/forms/d/"][href*="/edit"], a[aria-label*="Editar" i], a[aria-label*="Edit" i], [data-tooltip*="Editar" i] a');
                            return el ? el.href : null;
                        }).catch(() => null);
                        if (editHref && !editHref.includes('/d/e/')) {
                            const resolvedUrl = normalizarLinkFormulario(editHref);
                            item.formUrl = resolvedUrl;
                            await pageWorker.goto(resolvedUrl, { waitUntil: 'domcontentloaded', timeout: 25000 });
                        }
                    }

                    // Polling dinâmico: aguarda respostas serem renderizadas via batchexecute
                    const maxWait = 4000;
                    const startWait = Date.now();
                    while (Date.now() - startWait < maxWait) {
                        const texto = await pageWorker.evaluate(() => document.body.innerText || '');
                        if (detectarErroFormulario(texto)) {
                            erroFormulario = 'Formulário indisponível ou com erro de acesso';
                            break;
                        }
                        emails = emailsDeAluno(texto);
                        if (emails.length > 0) break;
                        if (/\b0\s+(responses|respostas)\b/i.test(texto)) {
                            confirmadoZeroRespostas = true;
                            break;
                        }
                        await new Promise(r => setTimeout(r, 300));
                    }

                    // Fallback 1: Planilha Google vinculada ao formulário (se houver)
                    if (emails.length === 0 && !confirmadoZeroRespostas) {
                        const sheetHref = await pageWorker.evaluate(() => {
                            const a = document.querySelector('a[href*="docs.google.com/spreadsheets"]');
                            return a ? a.href : null;
                        }).catch(() => null);
                        if (sheetHref) {
                            await pageWorker.goto(sheetHref, { waitUntil: 'domcontentloaded', timeout: 20000 }).catch(() => {});
                            await new Promise(r => setTimeout(r, 1500));
                            const sheetTexto = await pageWorker.evaluate(() => document.body.innerText || '').catch(() => '');
                            const emailsSheet = emailsDeAluno(sheetTexto);
                            if (emailsSheet.length > 0) {
                                emails = emailsSheet;
                                fonteLeitura = 'sheets';
                            }
                        }
                    }
                } else {
                    erroFormulario = 'Sem link direto de formulário';
                }

                // Fallback 2: Página de Trabalhos dos Alunos no Google Classroom (quando o form bugou ou não trouxe respostas)
                const precisaFallbackClassroom = item.submissionsUrl && (
                    erroFormulario ||
                    !cleanUrl ||
                    (emails.length === 0 && !confirmadoZeroRespostas)
                );
                if (precisaFallbackClassroom) {
                    await pageWorker.goto(item.submissionsUrl, { waitUntil: 'domcontentloaded', timeout: 25000 }).catch(() => {});
                    await new Promise(r => setTimeout(r, 2000));
                    const subTexto = await pageWorker.evaluate(() => document.body.innerText || '').catch(() => '');
                    const entreguesClassroom = extrairEntregasPorSecoesClassroom(subTexto, nomesClassroom);
                    if (entreguesClassroom.length > 0 || !erroFormulario) {
                        nomesFallback = entreguesClassroom;
                        fonteLeitura = 'classroom-submissions';
                    }
                }
            } catch (err) {
                console.warn(`[!] Aviso ao ler formulário (${cleanUrl || item.titulo}):`, err.message);
                erroFormulario = err.message;
                if (item.submissionsUrl) {
                    try {
                        await pageWorker.goto(item.submissionsUrl, { waitUntil: 'domcontentloaded', timeout: 25000 });
                        await new Promise(r => setTimeout(r, 2000));
                        const subTexto = await pageWorker.evaluate(() => document.body.innerText || '');
                        nomesFallback = extrairEntregasPorSecoesClassroom(subTexto, nomesClassroom);
                        if (nomesFallback.length > 0) fonteLeitura = 'classroom-submissions';
                    } catch (_) {}
                }
            }

            item.emailsResponderam = emails;
            item.nomesResponderam = nomesFallback;
            item.fonteLeitura = fonteLeitura;
            if (erroFormulario) item.erroFormulario = erroFormulario;
            item.totalRespostas = Math.max(emails.length, nomesFallback.length);
            formCache.set(cacheKey, { emails, nomes: nomesFallback, fonteLeitura, erroFormulario });
            emails.forEach(e => emailsRespostas.add(e));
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

module.exports = {
    extractTurmaReal,
    parearAlunosComEmails,
    emailsDeAluno,
    classificarPublicacao,
    urlExigeLogin,
    normalizarUrlsClassroom,
    normalizarLinkFormulario,
    normalizarUrlSubmissionsClassroom,
    detectarErroFormulario,
    extrairEntregasPorSecoesClassroom,
    SessaoGoogleExpiradaError
};
