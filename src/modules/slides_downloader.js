const fs = require('fs');
const path = require('path');
const https = require('https');
const pdfParse = require('pdf-parse');
const csv = require('csv-parser');
const { PATHS } = require('./apostila/caminhos');
const { gerarMasterApostila } = require('./apostila/generator');

function readCSV(filePath) {
    return new Promise((resolve, reject) => {
        const results = [];
        if (!fs.existsSync(filePath)) return resolve(results);
        fs.createReadStream(filePath)
            .pipe(csv())
            .on('data', data => results.push(data))
            .on('end', () => resolve(results))
            .on('error', reject);
    });
}

function downloadFile(url, dest) {
    return new Promise((resolve, reject) => {
        https.get(url, res => {
            if (res.statusCode === 302 || res.statusCode === 307 || res.statusCode === 301) {
                return downloadFile(res.headers.location, dest).then(resolve).catch(reject);
            }
            if (res.statusCode !== 200) {
                return reject(new Error(`Status ${res.statusCode} ao baixar ${url}`));
            }
            const fileStream = fs.createWriteStream(dest);
            res.pipe(fileStream);
            fileStream.on('finish', () => {
                fileStream.close(resolve);
            });
        }).on('error', reject);
    });
}

function extractId(url) {
    if (!url) return null;
    const matchPres = url.match(/\/presentation\/(?:[^\/]+\/)*d\/([a-zA-Z0-9-_]+)/);
    if (matchPres) return { type: 'presentation', id: matchPres[1] };
    const matchDrive = url.match(/\/file\/(?:[^\/]+\/)*d\/([a-zA-Z0-9-_]+)/);
    if (matchDrive) return { type: 'drive', id: matchDrive[1] };
    return null;
}

function formatLessonFileName(aulaNome, indexInLesson, totalInLesson) {
    const match = (aulaNome || '').match(/Aula\s*0*(\d+)/i);
    let base;
    if (match) {
        const num = parseInt(match[1], 10);
        const padded = num < 10 ? `0${num}` : `${num}`;
        base = `Aula_${padded}`;
    } else {
        base = (aulaNome || 'Aula').replace(/[^a-zA-Z0-9_-]/g, '_');
    }

    if (totalInLesson > 1) {
        return `${base}_Parte${indexInLesson}`;
    }
    return base;
}

async function downloadAndTranscribeSlide(slideUrl, outputPdfPath, outputMdPath, aulaInfo = {}) {
    const info = extractId(slideUrl);
    if (!info) {
        throw new Error('Link não possui ID de apresentação ou arquivo Google válido');
    }

    let downloadUrl = `https://docs.google.com/presentation/d/${info.id}/export/pdf`;
    if (info.type === 'drive') {
        downloadUrl = `https://drive.google.com/uc?export=download&id=${info.id}`;
    }
    
    // 1. Download PDF (se já existir com tamanho > 5KB, reaproveita para velocidade)
    if (!fs.existsSync(outputPdfPath) || fs.statSync(outputPdfPath).size < 1000) {
        await downloadFile(downloadUrl, outputPdfPath);
    }
    
    // 2. Extrair texto com pdf-parse
    const buffer = fs.readFileSync(outputPdfPath);
    let pdfData;
    try {
        pdfData = await pdfParse(buffer);
    } catch (e) {
        pdfData = { numpages: 0, text: `[Erro ao ler PDF: ${e.message}]` };
    }
    
    // 3. Formatando em Markdown com divisão de slides
    let md = `# 📄 ${aulaInfo.aula || 'Aula'} - ${aulaInfo.titulo || aulaInfo.objeto || 'Material de Apoio'}\n\n`;
    if (aulaInfo.modulo) md += `**Módulo:** ${aulaInfo.modulo}\n`;
    md += `**Link Original do Slide:** [Acessar Apresentação](${slideUrl})\n`;
    if (aulaInfo.linkDesafio) md += `**Link do Desafio:** [Acessar Documento](${aulaInfo.linkDesafio})\n`;
    if (aulaInfo.linkMiniprojeto) md += `**Link do Miniprojeto:** [Acessar Documento](${aulaInfo.linkMiniprojeto})\n`;
    if (aulaInfo.ementa) md += `**Ementa:** ${aulaInfo.ementa}\n`;
    md += `**Total de Páginas/Slides:** ${pdfData.numpages}\n\n---\n\n`;

    // Limpar e separar por slides
    const pages = pdfData.text.split(/@CESAR\s+\d{4}\s*\|\s*Todos\s+os\s+Direitos\s+Reservados/i);
    let slideIndex = 1;
    pages.forEach(p => {
        const cleanPage = p.trim();
        if (cleanPage.length > 5) {
            md += `### 🔹 Slide ${slideIndex}\n\n${cleanPage}\n\n---\n\n`;
            slideIndex++;
        }
    });

    fs.writeFileSync(outputMdPath, md);
    return {
        numpages: pdfData.numpages,
        sizeBytes: fs.statSync(outputPdfPath).size
    };
}

/**
 * Remove arquivos legados com sufixo _item dos diretórios de slides
 */
function cleanLegacyFiles(dir) {
    if (!fs.existsSync(dir)) return;
    const files = fs.readdirSync(dir);
    files.forEach(f => {
        if (f.includes('_item')) {
            try { fs.unlinkSync(path.join(dir, f)); } catch (_) {}
        }
    });
}

/**
 * Baixa e transcreve TODOS os slides do módulo informado com numeração real de aula
 */
async function processModuleSlides(moduloName, csvFileName, subfolderName, maxDownloads = null) {
    const privCsv = path.join(PATHS.slidesPrivadosDir, csvFileName);
    const csvPath = fs.existsSync(privCsv) ? privCsv : path.join(PATHS.dataDir, csvFileName);
    console.log(`\n======================================================`);
    console.log(`[*] Baixando TODOS os slides de: ${moduloName}`);
    console.log(`[*] Origem: ${csvPath}`);
    console.log(`======================================================`);

    const rawRecords = await readCSV(csvPath);
    if (rawRecords.length === 0) {
        console.log(`[!] Nenhum registro encontrado em ${csvPath}`);
        return { records: [], downloadedSlides: [] };
    }

    // Filtrar apenas registros válidos com link de slide
    const records = rawRecords.filter(row => {
        const url = row['LINK DO SLIDE'] || row['linkSlide'];
        const aula = row['AULA'] || row['aula'];
        return url && (url.includes('presentation') || url.includes('drive.google.com')) && aula && aula !== 'AULAS';
    });

    const baseDir = path.join(PATHS.slidesPrivadosDir, 'slides', subfolderName);
    const pdfDir = path.join(baseDir, 'pdf');
    const mdDir = path.join(baseDir, 'markdown');

    if (!fs.existsSync(pdfDir)) fs.mkdirSync(pdfDir, { recursive: true });
    if (!fs.existsSync(mdDir)) fs.mkdirSync(mdDir, { recursive: true });

    // Limpar arquivos legados com _item
    cleanLegacyFiles(pdfDir);
    cleanLegacyFiles(mdDir);

    // Contar total de slides por aula no módulo para nomear partes se necessário
    const aulaCounts = {};
    records.forEach(r => {
        const aulaNome = r['AULA'] || r['aula'] || 'Aula';
        aulaCounts[aulaNome] = (aulaCounts[aulaNome] || 0) + 1;
    });

    const aulaCurrentIndex = {};

    const totalToProcess = maxDownloads ? Math.min(records.length, maxDownloads) : records.length;
    console.log(`[-] Total de slides a processar: ${totalToProcess} (100% da grade de ${moduloName})`);

    const downloadedSlides = [];
    const concurrency = 4; // Baixar de 4 em 4 em paralelo

    for (let i = 0; i < totalToProcess; i += concurrency) {
        const chunk = records.slice(i, Math.min(i + concurrency, totalToProcess));
        
        await Promise.all(chunk.map(async (row, idx) => {
            const indexGlobal = i + idx + 1;
            const slideUrl = row['LINK DO SLIDE'] || row['linkSlide'];
            const aulaNome = row['AULA'] || row['aula'] || `Aula_${indexGlobal}`;
            
            aulaCurrentIndex[aulaNome] = (aulaCurrentIndex[aulaNome] || 0) + 1;
            const currentPart = aulaCurrentIndex[aulaNome];
            const totalParts = aulaCounts[aulaNome] || 1;

            // Nome padrão exato baseado no número real da aula (ex: Aula_01, Aula_02, Aula_60)
            const fileBaseName = formatLessonFileName(aulaNome, currentPart, totalParts);

            const pdfFile = path.join(pdfDir, `${fileBaseName}.pdf`);
            const mdFile = path.join(mdDir, `${fileBaseName}.md`);

            try {
                const res = await downloadAndTranscribeSlide(slideUrl, pdfFile, mdFile, {
                    aula: aulaNome,
                    titulo: row['TITULO DO MATERIAL'] || row['TITULO'] || '',
                    modulo: moduloName,
                    objeto: row['OBJETO DO CONHECIMENTO'] || '',
                    ementa: row['EMENTA'] || '',
                    linkDesafio: row['LINK DO DESAFIO'] || '',
                    linkMiniprojeto: row['LINK DO MINIPROJETO'] || ''
                });

                downloadedSlides.push({
                    aula: aulaNome,
                    fileBaseName,
                    pdfFile,
                    mdFile,
                    numpages: res.numpages,
                    slideUrl
                });

                console.log(`[${indexGlobal}/${totalToProcess}] ✅ ${aulaNome} -> ${fileBaseName}.md (${res.numpages} slides)`);
            } catch (e) {
                console.log(`[${indexGlobal}/${totalToProcess}] ⚠️ Erro em ${aulaNome}: ${e.message}`);
            }
        }));
    }

    console.log(`\n[+] Módulo ${moduloName} finalizado! Total de slides baixados e transcritos: ${downloadedSlides.length}/${totalToProcess}`);
    return { records, downloadedSlides };
}

async function generateAllApostilas() {
    console.log(`\n[*] Compilando Super Apostilas com materiais de apoio e slides...`);

    const resolveCsv = (nome) => {
        const priv = path.join(PATHS.slidesPrivadosDir, nome);
        return fs.existsSync(priv) ? priv : path.join(PATHS.dataDir, nome);
    };
    const jsCsv = await readCSV(resolveCsv('slides_javascript.csv'));
    const htmlCsv = await readCSV(resolveCsv('slides_html.csv'));
    const cssCsv = await readCSV(resolveCsv('slides_css.csv'));
    const logicaCsv = await readCSV(resolveCsv('slides_logica.csv'));

    // 1. Apostila Master de JavaScript (60 Aulas com Pedagogia, Estudantes 1º Ano e Glossários)
    await gerarMasterApostila();

    // 2. Apostila de HTML
    let mdHTML = `# 📚 Super Apostila - HTML 1 & 2 (Completa)\n\n`;
    mdHTML += `Todos os slides e materiais de apoio catalogados das turmas de HTML.\n\n---\n\n`;
    htmlCsv.forEach(row => {
        mdHTML += `## 📌 ${row.AULA} - ${row['TITULO DO MATERIAL']}\n\n`;
        mdHTML += `**Turma:** ${row.TURMA}\n`;
        mdHTML += `- 📊 **Slide / Material de Apoio:** [Acessar Apresentação](${row['LINK DO SLIDE']})\n\n---\n\n`;
    });
    fs.writeFileSync(path.join(PATHS.outputDir, 'Apostila_Completa_HTML.md'), mdHTML);
    console.log(`[+] output/Apostila_Completa_HTML.md gerada!`);

    // 3. Apostila de CSS
    let mdCSS = `# 📚 Super Apostila - CSS 1 (Completa)\n\n`;
    mdCSS += `Todos os slides e materiais de apoio catalogados da turma de CSS.\n\n---\n\n`;
    cssCsv.forEach(row => {
        mdCSS += `## 📌 ${row.AULA} - ${row['TITULO DO MATERIAL']}\n\n`;
        mdCSS += `**Turma:** ${row.TURMA}\n`;
        mdCSS += `- 📊 **Slide / Material de Apoio:** [Acessar Apresentação](${row['LINK DO SLIDE']})\n\n---\n\n`;
    });
    fs.writeFileSync(path.join(PATHS.outputDir, 'Apostila_Completa_CSS.md'), mdCSS);
    console.log(`[+] output/Apostila_Completa_CSS.md gerada!`);

    // 4. Apostila de Lógica de Programação
    let mdLogica = `# 📚 Super Apostila - Lógica de Programação (Completa: 20 Aulas)\n\n`;
    mdLogica += `Todos os slides e materiais da disciplina de Lógica matemática e programação.\n\n---\n\n`;
    logicaCsv.forEach(row => {
        if (!row.AULA || row.AULA === 'AULAS') return;
        mdLogica += `## 📌 ${row.AULA} - ${row['OBJETO DO CONHECIMENTO'] || 'Lógica'}\n\n`;
        if (row.EMENTA) mdLogica += `**Ementa:**\n${row.EMENTA}\n\n`;
        if (row['LINK DO SLIDE']) mdLogica += `- 📊 **Slide da Aula:** [Acessar Apresentação](${row['LINK DO SLIDE']})\n`;
        if (row['LINK DO DESAFIO']) mdLogica += `- 📝 **Desafio:** [Acessar Documento](${row['LINK DO DESAFIO']})\n`;
        if (row['LINK DO MINIPROJETO']) mdLogica += `- 💻 **Miniprojeto:** [Acessar Documento](${row['LINK DO MINIPROJETO']})\n`;
        mdLogica += `\n---\n\n`;
    });
    fs.writeFileSync(path.join(PATHS.outputDir, 'Apostila_Completa_Logica.md'), mdLogica);
    console.log(`[+] output/Apostila_Completa_Logica.md gerada!`);

    // 5. Apostila Mestre Unificada
    let mdMaster = `# 📚 SUPER APOSTILA COMPLETA - DESENVOLVIMENTO WEB & LÓGICA\n\n`;
    mdMaster += `Guia completo unificado com todos os materiais de apoio e slides organizados por módulo.\n\n`;
    mdMaster += `> 🌟 **EDIÇÃO ESPECIAL JAVASCRIPT:** Para acessar a apostila didática aprofundada com 60 aulas estruturadas, exemplos contextualizados com a turma do 1º Ano (Nayara, Phablo, Hevelyn, João Guilherme, Lara e Khetlen) e tabelas de glossário completas, acesse: [Apostila Master de JavaScript (60 Aulas)](Apostila_Master_JavaScript.md).\n\n`;
    mdMaster += `### Índice de Módulos:\n`;
    mdMaster += `1. [Módulo JavaScript (60 Aulas Master)](Apostila_Master_JavaScript.md)\n`;
    mdMaster += `2. [Módulo HTML (42 Apresentações)](#-módulo-html)\n`;
    mdMaster += `3. [Módulo CSS (22 Apresentações)](#-módulo-css)\n`;
    mdMaster += `4. [Módulo Lógica de Programação (20 Aulas)](#-módulo-lógica-de-programação)\n\n---\n\n`;

    mdMaster += `## 🚀 Módulo JavaScript (60 Aulas)\n\n`;
    mdMaster += `Consulte a versão integral com teoria, códigos e glossários em: [Apostila Master JavaScript](Apostila_Master_JavaScript.md)\n\n---\n\n`;
    mdMaster += `## 🎨 Módulo HTML\n\n` + mdHTML.split('---\n\n').slice(1).join('---\n\n') + `\n\n`;
    mdMaster += `## 🎯 Módulo CSS\n\n` + mdCSS.split('---\n\n').slice(1).join('---\n\n') + `\n\n`;
    mdMaster += `## 🧠 Módulo Lógica de Programação\n\n` + mdLogica.split('---\n\n').slice(1).join('---\n\n') + `\n\n`;

    fs.writeFileSync(PATHS.apostilaMd, mdMaster);
    console.log(`[+] output/Apostila_Completa.md gerada com sucesso!`);
}

async function downloadAllModules() {
    console.log('\n🚀 INICIANDO DOWNLOAD COMPLETO DE TODOS OS SLIDES (JS, HTML, CSS, LÓGICA)...');
    
    // 1. JavaScript (60 aulas)
    await processModuleSlides('JavaScript', 'slides_javascript.csv', 'javascript', null);

    // 2. HTML (42 apresentações)
    await processModuleSlides('HTML', 'slides_html.csv', 'html', null);

    // 3. CSS (22 apresentações)
    await processModuleSlides('CSS', 'slides_css.csv', 'css', null);

    // 4. Lógica de Programação (20 aulas)
    await processModuleSlides('Lógica de Programação', 'slides_logica.csv', 'logica', null);

    // Atualizar Super Apostilas
    await generateAllApostilas();

    console.log('\n======================================================');
    console.log('🎉 TODOS OS SLIDES FORAM BAIXADOS E TRANSCRITOS COM SUCESSO!');
    console.log('Pasta isolada: slides_cesar_privado/slides (javascript | html | css | logica)');
    console.log('======================================================\n');
}

module.exports = {
    downloadAndTranscribeSlide,
    processModuleSlides,
    downloadAllModules,
    generateAllApostilas,
    formatLessonFileName
};

if (require.main === module) {
    downloadAllModules().catch(console.error);
}
