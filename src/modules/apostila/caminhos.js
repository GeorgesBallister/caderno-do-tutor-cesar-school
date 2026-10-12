/**
 * Caminhos usados só pelo gerador de apostilas.
 * Não importa src/config/constants.js: a apostila não depende do núcleo (matriz, extração, turmas).
 */
const path = require('path');

const ROOT_DIR = path.resolve(__dirname, '..', '..', '..');

// Mesma regra de src/config/constants.js: CESAR_TEST_SANDBOX redireciona data/ e output/ para a cópia de teste
const SANDBOX_DIR = process.env.CESAR_TEST_SANDBOX ? path.resolve(process.env.CESAR_TEST_SANDBOX) : null;
const OUTPUT_DIR = SANDBOX_DIR ? path.join(SANDBOX_DIR, 'output') : path.join(ROOT_DIR, 'output');

const PATHS = {
    root: ROOT_DIR,
    dataDir: SANDBOX_DIR ? path.join(SANDBOX_DIR, 'data') : path.join(ROOT_DIR, 'data'),
    outputDir: OUTPUT_DIR,
    slidesPrivadosDir: path.join(ROOT_DIR, 'slides_cesar_privado'),
    apostilaMd: path.join(OUTPUT_DIR, 'Apostila_Completa.md')
};

module.exports = { PATHS };
