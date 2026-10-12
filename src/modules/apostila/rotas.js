const fs = require('fs');
const path = require('path');
const { PATHS } = require('./caminhos');

/**
 * Rotas de visualização e download das apostilas.
 * O painel só chama registrarRotasApostila(app). Os geradores não dependem do núcleo
 * (matriz, extração, turmas): só leem e escrevem em output/ e nos slides.
 */
function registrarRotasApostila(app) {
    // Rota: Visualizar e Imprimir Apostila Master em HTML (Pronta para PDF / 2-up)
    app.get('/apostila', (req, res) => {
        const caminhoHtml = path.join(PATHS.outputDir, 'Apostila_Master_JavaScript.html');
        if (fs.existsSync(caminhoHtml)) {
            return res.sendFile(caminhoHtml);
        }
        // Se ainda não foi gerada, compila e serve
        const { gerarMasterApostila } = require('./generator');
        gerarMasterApostila().then(() => {
            res.sendFile(caminhoHtml);
        }).catch(err => {
            res.status(500).send('Erro ao compilar apostila: ' + err.message);
        });
    });

    // Rota: Baixar Markdown da Apostila Master
    app.get('/api/apostila/download-md', (req, res) => {
        const caminhoMd = path.join(PATHS.outputDir, 'Apostila_Master_JavaScript.md');
        if (fs.existsSync(caminhoMd)) {
            res.download(caminhoMd, 'Apostila_Master_JavaScript.md');
        } else {
            res.status(404).send('Apostila Markdown não encontrada.');
        }
    });

    // Rota: Visualizar e Imprimir Apostila de Jogos 2D em HTML (Pronta para PDF / 2-up)
    app.get('/apostila-jogos', (req, res) => {
        const caminhoHtml = path.join(PATHS.outputDir, 'Apostila_Desenvolvimento_Jogos_2D.html');
        if (fs.existsSync(caminhoHtml)) {
            return res.sendFile(caminhoHtml);
        }
        const { gerarApostilaJogos } = require('./generator_jogos');
        gerarApostilaJogos().then(() => {
            res.sendFile(caminhoHtml);
        }).catch(err => {
            res.status(500).send('Erro ao compilar apostila de jogos: ' + err.message);
        });
    });

    // Rota: Baixar Markdown da Apostila de Jogos 2D
    app.get('/api/apostila-jogos/download-md', (req, res) => {
        const caminhoMd = path.join(PATHS.outputDir, 'Apostila_Desenvolvimento_Jogos_2D.md');
        if (fs.existsSync(caminhoMd)) {
            res.download(caminhoMd, 'Apostila_Desenvolvimento_Jogos_2D.md');
        } else {
            res.status(404).send('Apostila de Jogos Markdown não encontrada.');
        }
    });

    // Rota: Visualizar e Imprimir Apostila de Jogos RPG Web (HTML5/DOM)
    app.get('/apostila-jogos-web', (req, res) => {
        const caminhoHtml = path.join(PATHS.outputDir, 'Apostila_Desenvolvimento_Jogos_Web.html');
        if (fs.existsSync(caminhoHtml)) {
            return res.sendFile(caminhoHtml);
        }
        const { gerarApostilaJogosWeb } = require('./generator_jogos_web');
        gerarApostilaJogosWeb().then(() => {
            res.sendFile(caminhoHtml);
        }).catch(err => {
            res.status(500).send('Erro ao compilar apostila de jogos web: ' + err.message);
        });
    });

    // Rota: Baixar Markdown da Apostila de Jogos RPG Web
    app.get('/api/apostila-jogos-web/download-md', (req, res) => {
        const caminhoMd = path.join(PATHS.outputDir, 'Apostila_Desenvolvimento_Jogos_Web.md');
        if (fs.existsSync(caminhoMd)) {
            res.download(caminhoMd, 'Apostila_Desenvolvimento_Jogos_Web.md');
        } else {
            res.status(404).send('Apostila de Jogos Web Markdown não encontrada.');
        }
    });
}

module.exports = { registrarRotasApostila };
