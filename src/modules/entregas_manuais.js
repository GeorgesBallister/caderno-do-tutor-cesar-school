const fs = require('fs');
const path = require('path');
const { PATHS, carregarTurmasConfig } = require('../config/constants');

function obterNomeTutorPadrao() {
    try {
        const cfg = carregarTurmasConfig();
        return (cfg && cfg.tutor && cfg.tutor.nome && cfg.tutor.nome.trim()) || 'Tutor';
    } catch (_) {
        return 'Tutor';
    }
}

function getEntregasManuaisPath() {
    return (PATHS && PATHS.entregasManuaisJson) || path.join(PATHS ? PATHS.dataDir : __dirname, 'entregas_manuais.json');
}

/**
 * Carrega o registro de entregas manuais (atribuídas pelo professor/tutor)
 */
function carregarEntregasManuais() {
    const file = getEntregasManuaisPath();
    if (fs.existsSync(file)) {
        try {
            return JSON.parse(fs.readFileSync(file, 'utf8'));
        } catch (e) {
            console.error('[!] Erro ao ler entregas_manuais.json:', e.message);
        }
    }
    return {};
}

/**
 * Salva o registro de entregas manuais de forma segura
 */
function salvarEntregasManuais(dados) {
    try {
        if (!fs.existsSync(PATHS.dataDir)) {
            fs.mkdirSync(PATHS.dataDir, { recursive: true });
        }
        const file = getEntregasManuaisPath();
        fs.writeFileSync(file, JSON.stringify(dados, null, 2), 'utf8');
        return true;
    } catch (e) {
        console.error('[!] Erro ao salvar entregas_manuais.json:', e.message);
        return false;
    }
}

/**
 * Normaliza a chave do aluno para busca uniforme (e-mail ou sem-email:nome)
 */
function normalizarChaveAluno(identificador) {
    return String(identificador || '').trim().toLowerCase();
}

/**
 * Retorna status da entrega manual de um aluno em um formulário
 */
function obterEntregaManual(turma, alunoIdentificador, formTitulo) {
    const dados = carregarEntregasManuais();
    const chave = normalizarChaveAluno(alunoIdentificador);
    if (dados[turma] && dados[turma][chave] && dados[turma][chave][formTitulo]) {
        return dados[turma][chave][formTitulo];
    }
    return null;
}

/**
 * Alterna ou define entrega manual para um estudante em um desafio/miniprojeto específico
 */
function toggleEntregaManual(turma, alunoIdentificador, formTitulo, estado = null, atribuidoPor = null, motivo = null) {
    const dados = carregarEntregasManuais();
    if (!dados[turma]) dados[turma] = {};
    const chave = normalizarChaveAluno(alunoIdentificador);
    if (!dados[turma][chave]) dados[turma][chave] = {};

    const atual = dados[turma][chave][formTitulo];
    const novoEstado = (estado !== null && estado !== undefined) ? !!estado : !(atual && atual.entregue);
    const autorPadrao = obterNomeTutorPadrao();
    const autor = (atribuidoPor && String(atribuidoPor).trim()) || autorPadrao;
    const textoMotivo = (motivo && String(motivo).trim()) || `Atribuída de forma manual por ${autor}`;

    if (novoEstado) {
        dados[turma][chave][formTitulo] = {
            entregue: true,
            atribuidoPor: autor,
            motivo: textoMotivo,
            data: new Date().toISOString()
        };
    } else {
        delete dados[turma][chave][formTitulo];
        if (Object.keys(dados[turma][chave]).length === 0) {
            delete dados[turma][chave];
        }
    }

    salvarEntregasManuais(dados);
    return {
        entregue: novoEstado,
        detalhe: dados[turma] && dados[turma][chave] ? dados[turma][chave][formTitulo] || null : null
    };
}

/**
 * Migra registros de entregas manuais quando uma turma é renomeada
 */
function renomearTurmaEntregasManuais(nomeAntigo, nomeNovo) {
    if (!nomeAntigo || !nomeNovo || nomeAntigo === nomeNovo) return;
    const dados = carregarEntregasManuais();
    if (dados[nomeAntigo]) {
        dados[nomeNovo] = { ...(dados[nomeNovo] || {}), ...dados[nomeAntigo] };
        delete dados[nomeAntigo];
        salvarEntregasManuais(dados);
    }
}

/**
 * Remove registros de entregas manuais de uma turma excluída
 */
function removerTurmaEntregasManuais(turma) {
    const dados = carregarEntregasManuais();
    if (dados[turma]) {
        delete dados[turma];
        salvarEntregasManuais(dados);
    }
}

module.exports = {
    carregarEntregasManuais,
    salvarEntregasManuais,
    obterEntregaManual,
    toggleEntregaManual,
    renomearTurmaEntregasManuais,
    removerTurmaEntregasManuais,
    normalizarChaveAluno
};
