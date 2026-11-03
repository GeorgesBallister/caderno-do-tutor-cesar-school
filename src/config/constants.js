/**
 * Configuração central de Diretórios e Acesso Dinâmico ao Banco de Dados JSON de Turmas e Alunos
 * (Totalmente desacoplado do código: se data/turmas_config.json for apagado, o sistema inicia limpo)
 */
const path = require('path');
const fs = require('fs');

const ROOT_DIR = path.resolve(__dirname, '..', '..');

// Os testes definem CESAR_TEST_SANDBOX com uma cópia temporária de data/ e output/:
// assim nenhuma gravação chega aos dados reais. Sem a variável, vale o caminho normal.
const SANDBOX_DIR = process.env.CESAR_TEST_SANDBOX ? path.resolve(process.env.CESAR_TEST_SANDBOX) : null;
const DATA_DIR = SANDBOX_DIR ? path.join(SANDBOX_DIR, 'data') : path.join(ROOT_DIR, 'data');
const OUTPUT_DIR = SANDBOX_DIR ? path.join(SANDBOX_DIR, 'output') : path.join(ROOT_DIR, 'output');

const PATHS = {
    root: ROOT_DIR,
    userDataDir: path.join(ROOT_DIR, 'puppeteer_profile'),
    dataDir: DATA_DIR,
    outputDir: OUTPUT_DIR,
    dashboardDir: path.join(ROOT_DIR, 'dashboard'),
    slidesPrivadosDir: path.join(ROOT_DIR, 'slides_cesar_privado'),
    turmasConfigJson: path.join(DATA_DIR, 'turmas_config.json'),
    alunosDbCsv: path.join(DATA_DIR, 'alunos_db.csv'),
    desafiosFormsCsv: path.join(DATA_DIR, 'desafios_forms_real.csv'),
    matrizJson: path.join(DATA_DIR, 'matriz_desempenho.json'),
    extracaoRealJson: path.join(DATA_DIR, 'resultado_extracao_real.json'),
    entregasManuaisJson: path.join(DATA_DIR, 'entregas_manuais.json'),
    apostilaMd: path.join(OUTPUT_DIR, 'Apostila_Completa.md')
};

/**
 * Carrega a base de dados de turmas e alunos configurada pelo tutor.
 * Se o arquivo não existir, retorna estrutura limpa sem erros.
 */
function carregarTurmasConfig() {
    try {
        if (fs.existsSync(PATHS.turmasConfigJson)) {
            const raw = fs.readFileSync(PATHS.turmasConfigJson, 'utf8');
            const data = JSON.parse(raw);
            return {
                tutor: data.tutor || { nome: 'Tutor', email: '' },
                turmas: data.turmas || {},
                estudantes: data.estudantes || {}
            };
        }
    } catch (e) {
        console.warn(`[!] Aviso ao ler ${PATHS.turmasConfigJson}:`, e.message);
    }
    return {
        tutor: { nome: 'Tutor', email: '' },
        turmas: {},
        estudantes: {}
    };
}

/**
 * Salva a base de dados de turmas e alunos configurada pelo tutor.
 */
function salvarTurmasConfig(config) {
    if (!fs.existsSync(PATHS.dataDir)) {
        fs.mkdirSync(PATHS.dataDir, { recursive: true });
    }
    fs.writeFileSync(PATHS.turmasConfigJson, JSON.stringify(config, null, 2), 'utf8');
    return config;
}

/**
 * Normaliza e deduplica e-mails, associando aos alunos cadastrados da turma configurada.
 * Variações de digitação de um aluno vão no campo "aliases" do cadastro em data/turmas_config.json:
 * assim o código não guarda nomes nem e-mails de alunos.
 */
function normalizeStudentEmail(rawEmail, turmaNome) {
    if (!rawEmail) return null;
    const clean = rawEmail.trim().toLowerCase();
    
    const config = carregarTurmasConfig();
    const estudantes = config.estudantes || {};
    const alunos = turmaNome && estudantes[turmaNome] ? 
        estudantes[turmaNome] : 
        Object.values(estudantes).flat();

    for (const aluno of alunos) {
        const canonical = (aluno.email || '').toLowerCase();
        if (!canonical) continue;
        const aliases = (aluno.aliases || []).map(a => String(a).trim().toLowerCase()).filter(Boolean);
        
        if (clean === canonical) return canonical;
        
        // Variações de digitação cadastradas pelo tutor (campo "aliases" do aluno)
        if (aliases.includes(clean)) return canonical;
    }
    
    return null;
}

/**
 * Chave única do aluno nas matrizes: o e-mail (minúsculo) quando existe; sem e-mail, o nome.
 * Aluno sem resposta e sem e-mail continua aparecendo como pendência.
 */
function chaveAluno(aluno) {
    const email = (aluno.email || '').trim().toLowerCase();
    return email || `sem-email:${(aluno.nome || '').trim().toLowerCase()}`;
}

module.exports = {
    PATHS,
    chaveAluno,
    carregarTurmasConfig,
    salvarTurmasConfig,
    normalizeStudentEmail
};

// Getters dinâmicos para retrocompatibilidade com código existente
Object.defineProperty(module.exports, 'TURMAS_CONFIG', {
    get: () => carregarTurmasConfig().turmas,
    enumerable: true,
    configurable: true
});

Object.defineProperty(module.exports, 'TURMAS', {
    get: () => {
        const t = carregarTurmasConfig().turmas;
        const res = {};
        Object.keys(t).forEach(k => {
            res[k] = t[k].url;
        });
        return res;
    },
    enumerable: true,
    configurable: true
});

Object.defineProperty(module.exports, 'TURMA_STUDENTS', {
    get: () => carregarTurmasConfig().estudantes,
    enumerable: true,
    configurable: true
});
