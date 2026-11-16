const fs = require('fs');
const path = require('path');
const { PATHS } = require('../config/constants');

const HABILITADAS_FILE = path.join(PATHS.dataDir, 'aulas_habilitadas.json');

/**
 * Carrega a configuração de aulas e atividades habilitadas/publicadas.
 * Se o arquivo não existir, gera configuração inicial inteligente.
 */
function carregarAulasHabilitadas(matriz = null) {
    if (fs.existsSync(HABILITADAS_FILE)) {
        try {
            return JSON.parse(fs.readFileSync(HABILITADAS_FILE, 'utf8'));
        } catch (e) {
            console.error('[!] Erro ao ler aulas_habilitadas.json, recriando:', e.message);
        }
    }

    const config = {};
    let matrizData = matriz;
    if (!matrizData && fs.existsSync(PATHS.matrizJson)) {
        try { matrizData = JSON.parse(fs.readFileSync(PATHS.matrizJson, 'utf8')); } catch (_) {}
    }

    const turmas = matrizData && matrizData.turmas ? matrizData.turmas : {};

    Object.keys(turmas).forEach(nomeTurma => {
        const forms = turmas[nomeTurma].forms || [];
        config[nomeTurma] = {
            aulas: {},
            forms: {}
        };

        forms.forEach(f => {
            const aulaNum = parseInt(f.aula, 10);
            
            // Sem registro do Classroom ainda, a atividade começa publicada; a cada atualização vale o status Posted/Draft
            const isHab = true;

            if (config[nomeTurma].aulas[aulaNum] === undefined) {
                config[nomeTurma].aulas[aulaNum] = isHab;
            }
            config[nomeTurma].forms[f.titulo] = isHab;
        });
    });

    // Sem turmas com formulários (sistema vazio), não cria o arquivo: ele só existe com dados reais
    if (Object.keys(config).length > 0) salvarAulasHabilitadas(config);
    return config;
}

/**
 * Salva a configuração no arquivo JSON persistente
 */
function salvarAulasHabilitadas(config) {
    try {
        if (!fs.existsSync(PATHS.dataDir)) {
            fs.mkdirSync(PATHS.dataDir, { recursive: true });
        }
        fs.writeFileSync(HABILITADAS_FILE, JSON.stringify(config, null, 2), 'utf8');
        return true;
    } catch (e) {
        console.error('[!] Erro ao salvar aulas_habilitadas.json:', e.message);
        return false;
    }
}

/**
 * Verifica se uma atividade está habilitada/publicada para a turma
 */
function isAtividadeHabilitada(turmaNome, form, config = null) {
    if (!form) return true;
    const cfg = config || carregarAulasHabilitadas();
    const turmaCfg = cfg[turmaNome];
    if (!turmaCfg) return true; // Default habilitada se não configurada

    // Checa se há override específico para o form
    if (turmaCfg.forms && form.titulo && turmaCfg.forms[form.titulo] !== undefined) {
        return turmaCfg.forms[form.titulo] === true;
    }

    // Checa pelo número da aula
    const aulaNum = parseInt(form.aula, 10);
    if (!isNaN(aulaNum) && turmaCfg.aulas && turmaCfg.aulas[aulaNum] !== undefined) {
        return turmaCfg.aulas[aulaNum] === true;
    }

    return true;
}

/**
 * Alterna o status habilitada de uma atividade individual
 */
function toggleAtividade(turmaNome, formTitulo, estado) {
    const cfg = carregarAulasHabilitadas();
    if (!cfg[turmaNome]) {
        cfg[turmaNome] = { aulas: {}, forms: {} };
    }
    if (!cfg[turmaNome].forms) {
        cfg[turmaNome].forms = {};
    }
    cfg[turmaNome].forms[formTitulo] = estado;
    salvarAulasHabilitadas(cfg);
    return cfg;
}

/**
 * Alterna o status habilitada de uma Aula inteira (e todas as suas atividades)
 */
function toggleAula(turmaNome, aulaNum, estado, formsList = []) {
    const cfg = carregarAulasHabilitadas();
    if (!cfg[turmaNome]) {
        cfg[turmaNome] = { aulas: {}, forms: {} };
    }
    if (!cfg[turmaNome].aulas) cfg[turmaNome].aulas = {};
    if (!cfg[turmaNome].forms) cfg[turmaNome].forms = {};

    const num = parseInt(aulaNum, 10);
    cfg[turmaNome].aulas[num] = estado;

    let forms = formsList;
    if ((!forms || forms.length === 0) && fs.existsSync(PATHS.matrizJson)) {
        try {
            const m = JSON.parse(fs.readFileSync(PATHS.matrizJson, 'utf8'));
            forms = (m.turmas && m.turmas[turmaNome] && m.turmas[turmaNome].forms) || [];
        } catch (_) {}
    }

    // Atualiza também os formulários vinculados àquela aula
    if (forms && Array.isArray(forms)) {
        forms.forEach(f => {
            if (parseInt(f.aula, 10) === num && f.titulo) {
                cfg[turmaNome].forms[f.titulo] = estado;
            }
        });
    }

    salvarAulasHabilitadas(cfg);
    return cfg;
}

/**
 * Grava o status de publicação lido do Classroom (Posted / Draft) em cada atividade da turma.
 * Vale a cada atualização: o que está em rascunho sai do cálculo "Somente Atribuídas".
 */
function registrarPublicacaoClassroom(nomeTurma, formularios) {
    const cfg = carregarAulasHabilitadas();
    if (!cfg[nomeTurma]) cfg[nomeTurma] = { aulas: {}, forms: {} };
    if (!cfg[nomeTurma].forms) cfg[nomeTurma].forms = {};
    formularios.forEach(f => {
        if (f.titulo) cfg[nomeTurma].forms[f.titulo] = f.habilitada !== false;
    });
    salvarAulasHabilitadas(cfg);
    return cfg;
}

/**
 * Migra o estado de publicação das aulas/atividades quando uma turma é renomeada
 */
function renomearTurmaHabilitadas(nomeAntigo, nomeNovo) {
    if (!nomeAntigo || !nomeNovo || nomeAntigo === nomeNovo) return;
    try {
        if (fs.existsSync(HABILITADAS_FILE)) {
            const cfg = JSON.parse(fs.readFileSync(HABILITADAS_FILE, 'utf8'));
            if (cfg[nomeAntigo]) {
                const anterior = cfg[nomeAntigo] || {};
                const destino = cfg[nomeNovo] || {};
                cfg[nomeNovo] = {
                    aulas: { ...(destino.aulas || {}), ...(anterior.aulas || {}) },
                    forms: { ...(destino.forms || {}), ...(anterior.forms || {}) }
                };
                delete cfg[nomeAntigo];
                salvarAulasHabilitadas(cfg);
            }
        }
    } catch (e) {
        console.warn(`[!] Erro ao migrar turma em aulas_habilitadas.json:`, e.message);
    }
}

/**
 * Remove uma turma de aulas_habilitadas.json
 */
function removerTurmaHabilitadas(nomeTurma) {
    if (!nomeTurma) return;
    try {
        if (fs.existsSync(HABILITADAS_FILE)) {
            const cfg = JSON.parse(fs.readFileSync(HABILITADAS_FILE, 'utf8'));
            if (cfg[nomeTurma]) {
                delete cfg[nomeTurma];
                salvarAulasHabilitadas(cfg);
            }
        }
    } catch (e) {
        console.warn(`[!] Erro ao remover turma de aulas_habilitadas.json:`, e.message);
    }
}

module.exports = {
    HABILITADAS_FILE,
    carregarAulasHabilitadas,
    salvarAulasHabilitadas,
    isAtividadeHabilitada,
    toggleAtividade,
    toggleAula,
    registrarPublicacaoClassroom,
    renomearTurmaHabilitadas,
    removerTurmaHabilitadas
};
