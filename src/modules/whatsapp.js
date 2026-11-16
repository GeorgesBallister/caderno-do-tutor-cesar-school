const fs = require('fs');
const path = require('path');
const { PATHS } = require('../config/constants');

/**
 * Formata nome para Title Case mantendo preposições minúsculas ou UPPERCASE se solicitado.
 */
function formatarNome(nome, uppercase = false) {
    if (!nome) return '';
    if (uppercase) return nome.trim().toUpperCase();
    const preps = new Set(['de', 'da', 'do', 'dos', 'das', 'e']);
    return nome.trim().toLowerCase().split(/\s+/).map((p, i) => {
        if (i > 0 && preps.has(p)) return p;
        return p.charAt(0).toUpperCase() + p.slice(1);
    }).join(' ');
}

/**
 * Extrai ordem numérica para garantir que Desafio .1, .2, .3 e Miniprojeto venham na sequência correta.
 */
function extrairOrdemTarefa(form) {
    const text = (form.categoria || '') + ' ' + (form.titulo || '');
    const match = text.match(/(\d+)\.(\d+)/);
    if (match) {
        return parseFloat(match[1] + '.' + match[2].padStart(3, '0'));
    }
    const isMini = (form.tipo || '').toLowerCase().includes('mini') || text.toLowerCase().includes('mini');
    if (isMini) {
        const numAula = text.match(/\d+/);
        const aulaVal = numAula ? parseInt(numAula[0], 10) : parseInt(form.aula, 10) || 0;
        return aulaVal + 0.999;
    }
    return 999;
}

/**
 * Formata o título legível do desafio ou miniprojeto com tema opcional.
 */
function formatarTituloTarefa(form, aulaNum, incluirTema = true) {
    const text = (form.categoria || '') + ' ' + (form.titulo || '');
    const matchSub = text.match(/(\d+\.\d+)/);
    const isMini = (form.tipo || '').toLowerCase().includes('mini') || text.toLowerCase().includes('mini');
    
    let baseLabel = '';
    if (isMini) {
        const numMatch = text.match(/miniprojeto\s*(\d+)/i) || text.match(/\d+/);
        const n = numMatch ? numMatch[1] : (aulaNum < 10 ? '0' + aulaNum : aulaNum);
        baseLabel = `Miniprojeto ${n}`;
    } else if (matchSub) {
        baseLabel = `Desafio ${matchSub[1]}`;
    } else {
        baseLabel = form.categoria || form.titulo;
    }

    if (incluirTema) {
        const temaMatch = (form.titulo || '').match(/\((.*?)\)/);
        if (temaMatch && temaMatch[1].trim()) {
            return `*${baseLabel}* (${temaMatch[1].trim()})`;
        }
    }

    return `*${baseLabel}*`;
}

/**
 * Gera o relatório formatado para WhatsApp das pendências de uma turma.
 * Regras:
 * - Agrupado sequencialmente por Aula (Aula 01, Aula 02, etc.).
 * - Oculta desafios com 0 pendências.
 * - Oculta aulas inteiras se todas as atividades foram entregues.
 * - Lista apenas estudantes com pendências.
 */
function gerarRelatorioWhatsApp(turmaNome, options = {}) {
    const {
        incluirTema = true,
        incluirLink = false,
        uppercaseNomes = false,
        somenteHabilitadas = false,
        deAula = null,
        ateAula = null,
        matrizData = null
    } = options;

    let matriz = matrizData;
    if (!matriz) {
        if (!fs.existsSync(PATHS.matrizJson)) {
            throw new Error(`Arquivo de matriz não encontrado em ${PATHS.matrizJson}`);
        }
        matriz = JSON.parse(fs.readFileSync(PATHS.matrizJson, 'utf8'));
    }

    const turma = (matriz.turmas || {})[turmaNome];
    if (!turma) {
        throw new Error(`Turma "${turmaNome}" não encontrada na matriz.`);
    }

    const alunosMap = turma.alunos || {};
    const alunosEmails = Object.keys(alunosMap);
    let forms = turma.forms || [];

    // Se solicitado filtrar apenas atividades habilitadas/publicadas
    if (somenteHabilitadas) {
        forms = forms.filter(f => f.habilitada !== false);
    }

    // Normalizar e validar intervalo de aulas se especificado
    let minAula = (deAula !== null && deAula !== undefined && deAula !== '') ? parseInt(deAula, 10) : null;
    let maxAula = (ateAula !== null && ateAula !== undefined && ateAula !== '') ? parseInt(ateAula, 10) : null;

    if (minAula !== null && isNaN(minAula)) minAula = null;
    if (maxAula !== null && isNaN(maxAula)) maxAula = null;

    // Se o usuário passou min > max (invertido), normalizar automaticamente
    if (minAula !== null && maxAula !== null && minAula > maxAula) {
        const temp = minAula;
        minAula = maxAula;
        maxAula = temp;
    }

    if (minAula !== null || maxAula !== null) {
        forms = forms.filter(f => {
            const a = parseInt(f.aula, 10);
            if (isNaN(a)) return false;
            if (minAula !== null && a < minAula) return false;
            if (maxAula !== null && a > maxAula) return false;
            return true;
        });
    }

    // Agrupar formulários por aula numérica
    const aulasMap = {};
    forms.forEach(f => {
        const aulaNum = parseInt(f.aula, 10);
        if (isNaN(aulaNum)) return;
        if (!aulasMap[aulaNum]) aulasMap[aulaNum] = [];
        aulasMap[aulaNum].push(f);
    });

    const aulasOrdenadas = Object.keys(aulasMap).map(Number).sort((a, b) => a - b);

    let texto = `📢 *PENDÊNCIAS - ${turmaNome.toUpperCase()}*\n`;
    if (minAula !== null || maxAula !== null) {
        const infoRange = (minAula !== null && maxAula !== null)
            ? `Aulas ${minAula < 10 ? '0' + minAula : minAula} a ${maxAula < 10 ? '0' + maxAula : maxAula}`
            : (minAula !== null ? `A partir da Aula ${minAula}` : `Até a Aula ${maxAula}`);
        texto += `_Intervalo: ${infoRange}_\n`;
    }
    texto += `_Relatório de atividades pendentes para regularização_\n\n`;

    let totalDesafiosComPendencia = 0;
    let totalEntregasFaltando = 0;
    const aulasComPendenciaList = [];

    aulasOrdenadas.forEach(aulaNum => {
        const formsAula = aulasMap[aulaNum].slice().sort((a, b) => extrairOrdemTarefa(a) - extrairOrdemTarefa(b));
        const tarefasPendentes = [];

        formsAula.forEach(f => {
            const respondidos = new Set((f.emailsResponderam || []).map(e => e.toLowerCase().trim()));
            const pendentes = alunosEmails
                .filter(e => !respondidos.has(e.toLowerCase().trim()))
                .map(e => {
                    const aluno = alunosMap[e];
                    return {
                        email: e,
                        nome: aluno ? formatarNome(aluno.nome, uppercaseNomes) : e
                    };
                })
                .sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'));

            // Se ninguém deve nada neste desafio, ignora completamente
            if (pendentes.length > 0) {
                tarefasPendentes.push({
                    form: f,
                    pendentes
                });
                totalDesafiosComPendencia++;
                totalEntregasFaltando += pendentes.length;
            }
        });

        // Se ninguém deve nada na aula inteira, ignora a aula inteira
        if (tarefasPendentes.length === 0) return;

        const aulaStr = aulaNum < 10 ? '0' + aulaNum : '' + aulaNum;
        texto += `📌 *AULA ${aulaStr}*\n`;

        tarefasPendentes.forEach(({ form, pendentes }) => {
            const label = formatarTituloTarefa(form, aulaNum, incluirTema);
            texto += `• ${label}\n`;

            if (incluirLink) {
                const cleanLink = (form.formUrl || form.link || '').replace('#responses', '');
                if (cleanLink) {
                    texto += `  🔗 ${cleanLink}\n`;
                }
            }

            pendentes.forEach(p => {
                texto += `  ❌ ${p.nome}\n`;
            });
        });

        texto += `\n`;

        aulasComPendenciaList.push({
            aula: aulaNum,
            aulaStr,
            totalTarefas: tarefasPendentes.length
        });
    });

    if (totalDesafiosComPendencia === 0) {
        texto = `🎉 *PARABÉNS! NENHUMA PENDÊNCIA ENCONTRADA NA TURMA ${turmaNome.toUpperCase()}!*\nTodos os estudantes estão 100% em dia com os desafios e miniprojetos.`;
    } else {
        texto += `──────────────────────────\n`;
        texto += `⚠️ *Total de tarefas com pendência:* ${totalDesafiosComPendencia}\n`;
        texto += `👥 *Total de entregas em falta:* ${totalEntregasFaltando}\n`;
        texto += `💡 _Favor enviar as atividades pendentes o mais breve possível!_`;
    }

    return {
        success: true,
        turma: turmaNome,
        totalAulasComPendencia: aulasComPendenciaList.length,
        totalDesafiosComPendencia,
        totalEntregasFaltando,
        texto,
        aulasComPendencia: aulasComPendenciaList
    };
}

/**
 * Salva o relatório gerado em arquivo texto na pasta output/
 */
function salvarRelatorioWhatsApp(turmaNome, options = {}) {
    const rel = gerarRelatorioWhatsApp(turmaNome, options);
    if (!fs.existsSync(PATHS.outputDir)) {
        fs.mkdirSync(PATHS.outputDir, { recursive: true });
    }
    const safeName = String(turmaNome || 'turma')
        .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-zA-Z0-9_-]/g, '_');
    const filePath = path.join(PATHS.outputDir, `pendencias_whatsapp_${safeName}.txt`);
    fs.writeFileSync(filePath, rel.texto, 'utf8');
    rel.arquivoSalvo = filePath;
    return rel;
}

/**
 * Gera conteúdo CSV estruturado com as pendências do intervalo selecionado
 */
function gerarCsvPendencias(turmaNome, options = {}) {
    const {
        somenteHabilitadas = false,
        deAula = null,
        ateAula = null,
        matrizData = null
    } = options;

    let matriz = matrizData;
    if (!matriz) {
        if (!fs.existsSync(PATHS.matrizJson)) {
            throw new Error(`Arquivo de matriz não encontrado em ${PATHS.matrizJson}`);
        }
        matriz = JSON.parse(fs.readFileSync(PATHS.matrizJson, 'utf8'));
    }

    const turma = (matriz.turmas || {})[turmaNome];
    if (!turma) {
        throw new Error(`Turma "${turmaNome}" não encontrada na matriz.`);
    }

    const alunosMap = turma.alunos || {};
    const alunosEmails = Object.keys(alunosMap);
    let forms = turma.forms || [];

    if (somenteHabilitadas) {
        forms = forms.filter(f => f.habilitada !== false);
    }

    // Normalizar e validar intervalo de aulas se especificado
    let minAula = (deAula !== null && deAula !== undefined && deAula !== '') ? parseInt(deAula, 10) : null;
    let maxAula = (ateAula !== null && ateAula !== undefined && ateAula !== '') ? parseInt(ateAula, 10) : null;

    if (minAula !== null && isNaN(minAula)) minAula = null;
    if (maxAula !== null && isNaN(maxAula)) maxAula = null;

    if (minAula !== null && maxAula !== null && minAula > maxAula) {
        const temp = minAula;
        minAula = maxAula;
        maxAula = temp;
    }

    if (minAula !== null || maxAula !== null) {
        forms = forms.filter(f => {
            const a = parseInt(f.aula, 10);
            if (isNaN(a)) return false;
            if (minAula !== null && a < minAula) return false;
            if (maxAula !== null && a > maxAula) return false;
            return true;
        });
    }

    function escapeCsvCell(val) {
        if (val === null || val === undefined) return '""';
        let str = String(val).replace(/"/g, '""');
        if (/^[=+\-@\t\r]/.test(str)) {
            str = "'" + str;
        }
        return `"${str}"`;
    }

    const rows = [
        ['TURMA', 'ANO', 'AULA', 'ATIVIDADE', 'TIPO', 'LINK', 'ALUNO_PENDENTE', 'EMAIL_ALUNO']
    ];

    const sortedForms = forms.slice().sort((a, b) => (parseInt(a.aula, 10) || 0) - (parseInt(b.aula, 10) || 0) || extrairOrdemTarefa(a) - extrairOrdemTarefa(b));

    sortedForms.forEach(f => {
        const respondidos = new Set((f.emailsResponderam || []).map(e => e.toLowerCase().trim()));
        const pendentes = alunosEmails.filter(e => !respondidos.has(e.toLowerCase().trim()));

        pendentes.forEach(e => {
            const aluno = alunosMap[e];
            const nomeAluno = aluno ? aluno.nome : e;
            const link = (f.formUrl || f.link || '').replace('#responses', '');
            rows.push([
                escapeCsvCell(turmaNome),
                escapeCsvCell(turma.ano || ''),
                escapeCsvCell(`Aula ${f.aula}`),
                escapeCsvCell(f.titulo || ''),
                escapeCsvCell(f.tipo || f.categoria || 'Desafio'),
                escapeCsvCell(link),
                escapeCsvCell(nomeAluno),
                escapeCsvCell(aluno && aluno.email ? aluno.email : '')
            ]);
        });
    });

    return rows.map(r => r.join(',')).join('\n');
}

module.exports = {
    formatarNome,
    extrairOrdemTarefa,
    formatarTituloTarefa,
    gerarRelatorioWhatsApp,
    salvarRelatorioWhatsApp,
    gerarCsvPendencias
};
