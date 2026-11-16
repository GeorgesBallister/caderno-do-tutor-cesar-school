/**
 * Gerador da Apostila Especial de Desenvolvimento de Jogos RPG com Node.js & JavaScript
 * CESAR School — Grupo CESAR
 * 
 * Este módulo traz um curso completo de RPG cobrindo:
 * 1. Instalação e uso do Node.js para Game Dev (Terminal e Execução de Scripts)
 * 2. Game Design de RPG e GDD (Atributos, Classes, Fichas de Heróis)
 * 3. Sistemas de Menus Interativos (CLI e Web)
 * 4. Mecânicas de Clicker / Jogos Incrementais e Mineração de Recursos
 * 5. Sistema de Inventário Completo e Constante (Equipamentos, Armas e Consumíveis)
 * 6. Salvamento e Carregamento de Estado em JSON com Node.js (fs / savegame.json)
 * 7. Aleatoriedade, Rolagens de Dados (D20), Críticos e Tabelas de Loot Ponderadas
 * 8. Motor de Batalha por Turnos com Fila de Iniciativa
 * 9. Gerenciamento de Party (Múltiplos Heróis e Alternância de Ações dos Estudantes)
 * 10. Inteligência Artificial de Monstros e Chefões
 * 11. Construção de Mapas 2D em Grid/Matriz (Tilemaps Feitos na Mão)
 * 12. Exploração de Mundo, Baús e Encontros Aleatórios
 * 13. PROJETO COMPLETO 1: CESAR Quest CLI (RPG de Terminal em Node.js com Party e Save JSON)
 * 14. PROJETO COMPLETO 2: CESAR Quest 2D Web Edition (RPG Gráfico em Canvas com Menus e Party)
 */

const fs = require('fs');
const path = require('path');
const { PATHS } = require('./caminhos');
const { lerAulasDaFonte } = require('./fonte_md');
const { highlightJavaScript, parseMarkdownBasic } = require('./html_renderer');

const aulasJogosDados = lerAulasDaFonte(path.join(PATHS.root, 'docs', 'apostilas', 'jogos_2d.md'));

function gerarSlug(texto) {
  return texto
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

async function gerarApostilaJogos() {
  console.log('======================================================');
  console.log('🎮 INICIANDO COMPILAÇÃO DO CURSO DE RPG COM NODE.JS & JS');
  console.log('======================================================');

  let md = '';

  // 1. Capa Limpa
  md += `# 🎮 APOSTILA: DESENVOLVIMENTO DE JOGOS RPG COM NODE.JS\n`;
  md += `## CESAR School\n\n`;
  md += `---\n\n`;
  md += `## 🗺️ Sumário do Curso de Jogos RPG\n\n`;

  // 2. Sumário
  let moduloAtual = '';
  aulasJogosDados.forEach((aulaInfo) => {
    if (aulaInfo.modulo !== moduloAtual) {
      moduloAtual = aulaInfo.modulo;
      md += `\n### 📂 ${moduloAtual}\n`;
    }
    const numPadded = aulaInfo.aula < 10 ? `0${aulaInfo.aula}` : `${aulaInfo.aula}`;
    const anchor = gerarSlug(`aula-${numPadded}-${aulaInfo.titulo}`);
    md += `- [Aula ${numPadded}: ${aulaInfo.titulo}](#${anchor})\n`;
  });

  md += `\n---\n\n`;

  // 3. Conteúdo das Aulas
  aulasJogosDados.forEach((aulaInfo) => {
    const num = aulaInfo.aula;
    const numPadded = num < 10 ? `0${num}` : `${num}`;

    md += `## Aula ${numPadded}: ${aulaInfo.titulo}\n\n`;
    md += `**Módulo:** ${aulaInfo.modulo}  \n\n`;

    // Teoria
    md += `### 🎯 Fundamentação Teórica & Conceitos de RPG\n\n`;
    md += `${aulaInfo.teoria.trim()}\n\n`;

    // Exemplo Prático de Código
    md += `### 💻 Exemplo Prático de Código\n\n`;
    md += `${aulaInfo.exemploNarrativo.trim()}\n\n`;
    md += `\`\`\`javascript\n${aulaInfo.codigoExemplo.trim()}\n\`\`\`\n\n`;

    // Desafio Resolvido
    md += `${aulaInfo.desafioResolvido.trim()}\n\n`;

    // Tabela Glossário de Games
    md += `### 📊 Tabela de Termos e Conceitos de Games da Aula ${numPadded}\n\n`;
    md += `| 📌 **TERMO / CONCEITO DE GAMES** | 📖 **DESCRIÇÃO DIDÁTICA** | 💻 **EXEMPLO PRÁTICO EM NODE.JS** |\n`;
    md += `| :--- | :--- | :--- |\n`;
    aulaInfo.termos.forEach((t) => {
      md += `| \`${t.termo}\` | ${t.descricao} | \`${t.exemplo}\` |\n`;
    });
    md += `\n---\n\n`;
  });

  // Bibliografia Especializada de Jogos
  md += `## 📚 Bibliografia & Literatura Especializada de Desenvolvimento de Jogos\n\n`;
  md += `> ℹ️ **Nota de Diagramação e Acessibilidade:** Todos os links a seguir foram organizados com URLs completas escritas por extenso (para permitir a leitura no material impresso em papel A4) e simultaneamente estruturados como links hipertextuais clicáveis (para navegação direta no PDF digital).\n\n`;
  md += `1. **NYSTROM, Robert** — *Game Programming Patterns*. Genever Benning, 2014. (Padrões arquiteturais: Game Loop determinístico, State Machine para turnos e IA, Component Pattern, Command Pattern e Object Pool).\n`;
  md += `   - Link Clicável e Escrito: [https://gameprogrammingpatterns.com/](https://gameprogrammingpatterns.com/)\n\n`;
  md += `2. **SCHELL, Jesse** — *The Art of Game Design: A Book of Lenses (3ª Edição)*. CRC Press, 2019. (Framework MDA, psicologia da escolha do jogador em JRPGs, matemática de balanceamento de HP/MP, curvas de dano e economia de recompensas).\n`;
  md += `   - Link Clicável e Escrito: [https://schellgames.com/art-of-game-design](https://schellgames.com/art-of-game-design)\n\n`;
  md += `3. **SALEN, Katie; ZIMMERMAN, Eric** — *Rules of Play: Game Design Fundamentals*. The MIT Press, 2003. (Estrutura de regras, loops de feedback positivo e negativo, espaço de possibilidades e teoria de sistemas interativos).\n`;
  md += `   - Link Clicável e Escrito: [https://mitpress.mit.edu/9780262240451/rules-of-play/](https://mitpress.mit.edu/9780262240451/rules-of-play/)\n\n`;
  md += `4. **SWINK, Steve** — *Game Feel: A Game Designer's Guide to Virtual Sensation*. Morgan Kaufmann, 2008. (Game Juice: Hit Stop micro-pausas, Screen Shake procedimental e feedback háptico/visual).\n`;
  md += `   - Link Clicável e Escrito: [https://www.game-feel.com/](https://www.game-feel.com/)\n\n`;
  md += `5. **SYLVESTER, Tynan** — *Designing Games: A Guide to Engineering Experiences*. O'Reilly Media, 2013. (Sistemas emergentes, IA reativa com Modo Fúria e tabelas ponderadas de loot aleatório).\n`;
  md += `   - Link Clicável e Escrito: [https://www.oreilly.com/library/view/designing-games/9781449338015/](https://www.oreilly.com/library/view/designing-games/9781449338015/)\n\n`;
  md += `6. **KOSTER, Raph** — *A Theory of Fun for Game Design*. O'Reilly Media, 2013. (Cognição e reconhecimento de padrões, legibilidade de interfaces e progressão de curva de aprendizado).\n`;
  md += `   - Link Clicável e Escrito: [https://www.theoryoffun.com/](https://www.theoryoffun.com/)\n\n`;
  md += `7. **Node.js Official Documentation & Readline/FS Guides** — OpenJS Foundation. (Manipulação de streams, interfaces interativas de terminal CLI e persistência síncrona/assíncrona com fs).\n`;
  md += `   - Link Clicável e Escrito: [https://nodejs.org/docs/](https://nodejs.org/docs/)\n\n`;
  md += `---\n\n`;

  // 4. Salvar Arquivos Markdown (.md)
  const caminhoMasterMd = path.join(PATHS.outputDir, 'Apostila_Desenvolvimento_Jogos_2D.md');

  fs.writeFileSync(caminhoMasterMd, md, 'utf8');

  // 5. Gerar Versão HTML com Impressão Limpa
  const htmlContent = renderApostilaJogosHtml(aulasJogosDados);
  const caminhoMasterHtml = path.join(PATHS.outputDir, 'Apostila_Desenvolvimento_Jogos_2D.html');

  fs.writeFileSync(caminhoMasterHtml, htmlContent, 'utf8');

  console.log(`[+] ✅ Apostila de Jogos RPG MD salva em: ${caminhoMasterMd}`);
  console.log(`[+] ✅ Apostila de Jogos RPG HTML salva em: ${caminhoMasterHtml}`);
  console.log(`[+] Tamanho total gerado (MD): ${(Buffer.byteLength(md, 'utf8') / 1024).toFixed(1)} KB`);
  console.log(`[+] Tamanho total gerado (HTML): ${(Buffer.byteLength(htmlContent, 'utf8') / 1024).toFixed(1)} KB`);
  console.log('======================================================\n');

  return { caminhoMasterMd, caminhoMasterHtml, totalAulas: aulasJogosDados.length };
}

function renderApostilaJogosHtml(aulas) {
  let modulosHtml = '';
  let navItemsHtml = '';
  let moduloAtual = '';

  aulas.forEach((aulaInfo) => {
    const num = aulaInfo.aula;
    const numPadded = num < 10 ? `0${num}` : `${num}`;

    if (aulaInfo.modulo !== moduloAtual) {
      moduloAtual = aulaInfo.modulo;
      navItemsHtml += `<optgroup label="${escapeHtml(moduloAtual)}">`;
    }
    navItemsHtml += `<option value="aula-jogos-${numPadded}">Aula ${numPadded}: ${escapeHtml(aulaInfo.titulo)}</option>`;

    let termosRows = aulaInfo.termos.map(t => `
      <tr>
        <td class="td-termo"><code class="termo-tag">${escapeHtml(t.termo)}</code></td>
        <td class="td-desc">${escapeHtml(t.descricao)}</td>
        <td class="td-exemplo"><code class="exemplo-tag">${escapeHtml(t.exemplo)}</code></td>
      </tr>
    `).join('');

    const teoriaHtml = parseMarkdownBasic(aulaInfo.teoria);
    const narrativaHtml = parseMarkdownBasic(aulaInfo.exemploNarrativo);
    const codigoHighlight = highlightJavaScript(aulaInfo.codigoExemplo.trim());
    const desafioHtml = parseMarkdownBasic(aulaInfo.desafioResolvido);

    modulosHtml += `
    <article id="aula-jogos-${numPadded}" class="aula-card">
      <header class="aula-card-header">
        <div class="aula-badge-container">
          <span class="modulo-badge">${escapeHtml(aulaInfo.modulo)}</span>
          <span class="aula-num-badge">Aula ${numPadded}</span>
        </div>
        <h2 class="aula-titulo">${escapeHtml(aulaInfo.titulo)}</h2>
      </header>

      <section class="section-block">
        <h3 class="section-title"><span class="icon">🎯</span> Fundamentação Teórica & Conceitos de RPG</h3>
        <div class="section-content">${teoriaHtml}</div>
      </section>

      <section class="section-block">
        <h3 class="section-title"><span class="icon">💻</span> Exemplo Prático de Código</h3>
        <div class="section-content">
          ${narrativaHtml}
          <div class="code-container">
            <div class="code-header">
              <span class="code-lang">JavaScript & Node.js (Game Dev)</span>
              <span class="code-badge">Código Executável</span>
            </div>
            <pre><code>${codigoHighlight}</code></pre>
          </div>
        </div>
      </section>

      <section class="section-block">
        ${desafioHtml}
      </section>

      <section class="section-block section-tabela">
        <h3 class="section-title"><span class="icon">📊</span> Tabela de Termos e Conceitos de Games da Aula ${numPadded}</h3>
        <div class="table-responsive">
          <table class="termo-tabela">
            <thead>
              <tr>
                <th class="th-termo">📌 TERMO / CONCEITO DE GAMES</th>
                <th class="th-desc">📖 DESCRIÇÃO DIDÁTICA</th>
                <th class="th-exemplo">💻 EXEMPLO PRÁTICO EM NODE.JS</th>
              </tr>
            </thead>
            <tbody>
              ${termosRows}
            </tbody>
          </table>
        </div>
      </section>
      
      <div class="aula-footer-divider"></div>
    </article>
    `;
  });

  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Apostila: Desenvolvimento de Jogos RPG</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Space+Mono:ital,wght@0,400;0,700;1,400;1,700&family=VT323&display=swap" rel="stylesheet">
  <style>

    /* ==========================================================================
       DESIGN EDITORIAL NEO-BRUTALISTA — CESAR SCHOOL (JOGOS RPG)
       ========================================================================== */
    *, *::before, *::after {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
    }

    :root {
      --color-bone-white: #f3f4f6;
      --color-graphite: #111111;
      --color-magenta: #FF00FF;
      --color-yellow: #FFFF00;
      --color-cyan: #00FFFF;
      --font-display: 'Kiwisoda', 'VT323', 'Silkscreen', monospace;
      --font-mono: 'Space Mono', 'Fira Code', monospace;
    }

    body {
      font-family: var(--font-mono);
      font-size: 10.5pt;
      line-height: 1.45;
      color: var(--color-graphite);
      background-color: #fafaf9;
      text-transform: none;
      background-image: radial-gradient(#d6d3d1 1px, transparent 1px);
      background-size: 20px 20px;
    }

    .section-content, .paragraph, td, th {
      text-transform: none;
    }

    .no-print-bar {
      position: sticky;
      top: 0;
      z-index: 1000;
      background: var(--color-graphite);
      color: var(--color-bone-white);
      padding: 10px 16px;
      border-bottom: 4px solid var(--color-magenta);
      font-family: var(--font-display);
      text-transform: uppercase;
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
      align-items: center;
      gap: 10px;
    }

    .no-print-bar-brand {
      min-width: 0;
      max-width: 100%;
      word-break: break-word;
    }

    .no-print-bar-actions {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 10px;
      max-width: 100%;
    }

    .btn-print {
      background: var(--color-yellow);
      color: var(--color-graphite);
      border: 2px solid var(--color-graphite);
      padding: 6px 16px;
      font-family: var(--font-display);
      font-size: 14pt;
      cursor: pointer;
      box-shadow: 4px 4px 0 var(--color-magenta);
      transition: transform 0.1s;
    }

    .btn-print:hover {
      transform: translate(-2px, -2px);
      box-shadow: 6px 6px 0 var(--color-magenta);
    }

    .btn-print:active {
      transform: translate(2px, 2px);
      box-shadow: 2px 2px 0 var(--color-magenta);
    }

    .select-aula {
      padding: 6px 12px;
      border: 2px solid var(--color-graphite);
      background: var(--color-bone-white);
      color: var(--color-graphite);
      font-family: var(--font-mono);
      font-size: 10pt;
      font-weight: 700;
      outline: none;
      max-width: min(360px, 100%);
      min-width: 0;
      text-overflow: ellipsis;
      box-shadow: 3px 3px 0 var(--color-cyan);
    }

    .apostila-container {
      max-width: 960px;
      margin: 40px auto;
      background: var(--color-bone-white);
      padding: 40px 48px;
      border: 4px solid var(--color-graphite);
      box-shadow: 12px 12px 0 var(--color-graphite);
    }

    .capa-apostila {
      text-align: center;
      padding: 30px 16px;
      border-bottom: 6px solid var(--color-graphite);
      margin-bottom: 40px;
      background-color: var(--color-yellow);
      border: 4px solid var(--color-graphite);
      box-shadow: 8px 8px 0 var(--color-magenta);
    }

    .capa-instituicao {
      font-family: var(--font-display);
      font-size: 16pt;
      color: var(--color-graphite);
      text-transform: uppercase;
    }

    .capa-titulo {
      font-family: var(--font-display);
      font-size: clamp(1.35rem, 5vw, 28pt);
      color: var(--color-graphite);
      text-transform: uppercase;
      line-height: 1.1;
      margin-top: 10px;
      overflow-wrap: anywhere;
    }

    .aula-card {
      margin-bottom: 50px;
      padding-bottom: 24px;
      border-bottom: 4px dashed var(--color-graphite);
      page-break-inside: auto;
    }

    .aula-card-header {
      margin-bottom: 20px;
      padding: 16px;
      background: var(--color-cyan);
      border: 3px solid var(--color-graphite);
      box-shadow: 6px 6px 0 var(--color-graphite);
    }

    .modulo-badge {
      background: var(--color-graphite);
      color: var(--color-bone-white);
      font-size: 9pt;
      font-weight: 700;
      padding: 4px 8px;
      text-transform: uppercase;
      border: 2px solid var(--color-graphite);
    }

    .aula-num-badge {
      background: var(--color-magenta);
      color: var(--color-bone-white);
      font-size: 9pt;
      font-weight: 700;
      padding: 4px 8px;
      border: 2px solid var(--color-graphite);
    }

    .aula-titulo {
      font-family: var(--font-display);
      font-size: 18pt;
      color: var(--color-graphite);
      text-transform: uppercase;
      margin-top: 10px;
    }

    .aula-ementa {
      font-size: 10pt;
      color: var(--color-graphite);
      background: var(--color-bone-white);
      padding: 8px 12px;
      border: 2px solid var(--color-graphite);
      margin-top: 12px;
      font-weight: 700;
    }

    .section-title {
      font-family: var(--font-display);
      font-size: 16pt;
      color: var(--color-bone-white);
      background: var(--color-graphite);
      display: inline-block;
      padding: 4px 12px;
      margin: 20px 0 10px 0;
      text-transform: uppercase;
      border: 2px solid var(--color-graphite);
      box-shadow: 4px 4px 0 var(--color-yellow);
      page-break-after: avoid;
    }

    .paragraph {
      margin-bottom: 14px;
      font-size: 10.5pt;
    }

    .section-tabela {
      page-break-inside: avoid;
      margin-top: 24px;
    }

    .table-responsive {
      width: 100%;
      max-width: 100%;
      overflow-x: auto;
      -webkit-overflow-scrolling: touch;
    }

    .termo-tabela {
      width: 100%;
      border-collapse: collapse;
      border: 3px solid var(--color-graphite);
      background-color: var(--color-bone-white);
      box-shadow: 6px 6px 0 var(--color-graphite);
    }

    .termo-tabela th {
      background-color: var(--color-graphite);
      color: var(--color-yellow) !important;
      font-family: var(--font-display);
      font-size: 12pt;
      padding: 10px;
      border: 2px solid var(--color-graphite);
      text-transform: uppercase;
      letter-spacing: 1px;
    }

    .termo-tabela td {
      padding: 10px;
      border: 2px solid var(--color-graphite);
      color: var(--color-graphite);
      overflow-wrap: anywhere;
    }

    .termo-tag {
      font-weight: 800;
      background: #fef08a;
      color: #713f12;
      padding: 2px 7px;
      border: 2px solid var(--color-graphite);
      border-radius: 3px;
      display: inline-block;
      max-width: 100%;
      overflow-wrap: anywhere;
    }

    .exemplo-tag {
      background: #cffafe;
      color: #0e7490;
      padding: 3px 7px;
      border: 2px solid var(--color-graphite);
      font-weight: 700;
      border-radius: 3px;
      display: inline-block;
      max-width: 100%;
      overflow-wrap: anywhere;
      word-break: break-word;
    }

    .inline-code {
      font-family: var(--font-mono);
      background: #f1f5f9;
      color: #0f172a;
      padding: 1.5px 5.5px;
      border: 1px solid #cbd5e1;
      font-size: 8.5pt;
      font-weight: 600;
      border-radius: 3px;
      word-break: break-word;
      display: inline;
      vertical-align: baseline;
    }

    .inline-code-tag { background: #cffafe; color: #0e7490; border: 1px solid #67e8f9; font-weight: 700; }
    .inline-code-kw { background: #fef08a; color: #854d0e; border: 1px solid #fde047; font-weight: 700; }
    .inline-code-fn { background: #bbf7d0; color: #14532d; border: 1px solid #86efac; font-weight: 700; }
    .inline-code-builtin { background: #bae6fd; color: #0369a1; border: 1px solid #7dd3fc; font-weight: 700; }
    .inline-code-prop { background: #e0e7ff; color: #3730a3; border: 1px solid #c7d2fe; font-weight: 700; }
    .inline-code-cmd { background: #fed7aa; color: #9a3412; border: 1px solid #fdba74; font-weight: 700; }

    .code-container {
      margin: 16px 0;
      border: 3px solid var(--color-graphite);
      background-color: #ffffff;
      box-shadow: 6px 6px 0 var(--color-graphite);
      page-break-inside: avoid;
    }

    .code-header {
      background-color: var(--color-graphite);
      color: var(--color-bone-white);
      padding: 6px 12px;
      font-family: var(--font-display);
      font-size: 12pt;
      display: flex;
      justify-content: space-between;
      border-bottom: 3px solid var(--color-graphite);
      text-transform: uppercase;
    }

    pre {
      padding: 12px;
      overflow-x: auto;
      font-size: 9.5pt;
      line-height: 1.45;
      white-space: pre-wrap;
      background-color: #ffffff;
    }

    .hl-keyword { color: #713f12; background: #fef08a; font-weight: 800; padding: 1px 4px; border-radius: 3px; }
    .hl-builtin { color: #0369a1; background: #bae6fd; font-weight: 800; padding: 1px 4px; border-radius: 3px; }
    .hl-var { color: #9a3412; background: #fed7aa; font-weight: 800; padding: 1px 4px; border-radius: 3px; }
    .hl-function { color: #14532d; background: #bbf7d0; font-weight: 800; padding: 1px 4px; border-radius: 3px; }
    .hl-key { color: #5b21b6; background: #ddd6fe; font-weight: 800; padding: 1px 4px; border-radius: 3px; }
    .hl-prop { color: #3730a3; background: #e0e7ff; font-weight: 700; padding: 1px 3px; border-radius: 3px; }
    .hl-number { color: #9d174d; background: #fce7f3; font-weight: 800; padding: 1px 4px; border-radius: 3px; }
    .hl-string { color: #b91c1c; background: transparent; font-weight: 600; }
    .hl-comment { color: #475569; background: #f1f5f9; font-style: italic; font-weight: 500; padding: 1px 4px; border-radius: 3px; }

    @media print {
      @page { size: A4 portrait; margin: 10mm; }
      body {
        background-color: #ffffff !important;
        background-image: none !important;
        color: #000000 !important;
      }
      .no-print-bar { display: none !important; }
      .apostila-container {
        border: none !important;
        box-shadow: none !important;
        padding: 0 !important;
        margin: 0 !important;
      }
      .capa-apostila {
        border: 4px solid #000 !important;
        box-shadow: none !important;
        background-color: #fff !important;
      }
      .aula-card {
        page-break-after: auto;
        page-break-inside: auto;
        border-bottom: 4px solid #000 !important;
      }
      .code-container, .termo-tabela {
        page-break-inside: avoid !important;
        box-shadow: none !important;
      }
      .section-title {
        color: #000 !important;
        background: #fff !important;
        border: 2px solid #000 !important;
        box-shadow: none !important;
      }
      .aula-card-header {
        background: #fff !important;
        box-shadow: none !important;
      }

      .inline-code { background: #f1f5f9 !important; border: 1px solid #cbd5e1 !important; color: #0f172a !important; }
      .inline-code-tag { background: #cffafe !important; color: #0e7490 !important; border: 1px solid #a5f3fc !important; }
      .inline-code-kw { background: #fef08a !important; color: #854d0e !important; border: 1px solid #fde047 !important; }
      .inline-code-fn { background: #bbf7d0 !important; color: #14532d !important; border: 1px solid #86efac !important; }
      .inline-code-builtin { background: #bae6fd !important; color: #0369a1 !important; border: 1px solid #7dd3fc !important; }
      .inline-code-prop { background: #e0e7ff !important; color: #3730a3 !important; border: 1px solid #c7d2fe !important; }
      .inline-code-cmd { background: #fed7aa !important; color: #9a3412 !important; border: 1px solid #fdba74 !important; }

      .hl-keyword { background: #fef08a !important; color: #713f12 !important; font-weight: 800 !important; }
      .hl-builtin { background: #bae6fd !important; color: #0369a1 !important; font-weight: 800 !important; }
      .hl-var { background: #fed7aa !important; color: #9a3412 !important; font-weight: 800 !important; }
      .hl-function { background: #bbf7d0 !important; color: #14532d !important; font-weight: 800 !important; }
      .hl-key { background: #ddd6fe !important; color: #5b21b6 !important; font-weight: 800 !important; }
      .hl-prop { background: #e0e7ff !important; color: #3730a3 !important; font-weight: 700 !important; }
      .hl-number { background: #fce7f3 !important; color: #9d174d !important; font-weight: 800 !important; }
      .hl-string { background: transparent !important; color: #b91c1c !important; font-weight: 700 !important; }
      .hl-comment { background: #f1f5f9 !important; color: #475569 !important; font-style: italic !important; }

      .termo-tag { background: #fef08a !important; color: #713f12 !important; border: 1px solid #ca8a04 !important; font-weight: 800 !important; }
      .exemplo-tag { background: #cffafe !important; color: #0e7490 !important; border: 1px solid #06b6d4 !important; font-weight: 700 !important; }

      * { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
    }

    @media screen and (max-width: 720px) {
      .no-print-bar {
        padding: 10px 12px;
        gap: 8px;
      }
      .no-print-bar-actions {
        width: 100%;
        flex-direction: column;
        align-items: stretch;
        gap: 8px;
      }
      .select-aula, .btn-print {
        width: 100%;
        max-width: 100%;
        font-size: 10pt;
      }
      .apostila-container {
        width: calc(100% - 16px);
        max-width: calc(100% - 16px);
        margin: 12px auto;
        padding: 16px 12px;
        border-width: 3px;
        box-shadow: 6px 6px 0 var(--color-graphite);
      }
      .capa-apostila {
        padding: 18px 12px;
        margin-bottom: 24px;
        box-shadow: 5px 5px 0 var(--color-magenta);
      }
      .capa-titulo {
        font-size: clamp(1.2rem, 5vw, 20pt);
      }
      .aula-card-header {
        padding: 12px;
      }
      .modulo-badge, .aula-num-badge {
        display: inline-block;
        margin-bottom: 4px;
      }
      .aula-titulo {
        font-size: clamp(1.05rem, 4.5vw, 15pt);
        overflow-wrap: anywhere;
      }
      .code-header {
        flex-wrap: wrap;
        gap: 6px;
      }
      .termo-tabela th, .termo-tabela td {
        padding: 6px 8px;
        font-size: 8.5pt;
        overflow-wrap: anywhere;
        word-break: break-word;
      }
      .termo-tabela {
        table-layout: fixed;
        width: 100%;
      }
      pre {
        overflow-wrap: anywhere;
        word-break: break-word;
        max-width: 100%;
      }
      .apostila-container, .aula-card, .section-block, .section-content, .code-container, .section-title {
        max-width: 100%;
        min-width: 0;
        overflow-wrap: anywhere;
      }
    }

  </style>
</head>
<body>
  <div class="no-print-bar">
    <div class="no-print-bar-brand">
      <span>CESAR School // Apostila: Desenvolvimento de Jogos RPG</span>
    </div>
    <div class="no-print-bar-actions">
      <select class="select-aula" onchange="irParaAula(this.value)">
        <option value="">Ir para uma aula...</option>
        ${navItemsHtml}
      </select>
      <button class="btn-print" onclick="window.print()">
        [ IMPRIMIR / PDF ]
      </button>
    </div>
  </div>

  <main class="apostila-container">
    <header class="capa-apostila">
      <div class="capa-instituicao">CESAR School</div>
      <h1 class="capa-titulo">Apostila: Desenvolvimento de Jogos RPG</h1>
    </header>

    ${modulosHtml}

    <!-- Bibliografia Especializada de Jogos -->
    <section class="section-block" style="background:#ffffff;border:3px solid #111;padding:24px 28px;margin-top:36px;box-shadow:6px 6px 0 #111;">
      <h2 style="font-family:'Space Mono',monospace;font-size:16pt;text-transform:uppercase;border-bottom:3px solid #111;padding-bottom:8px;margin-bottom:16px;">
        📚 Bibliografia & Literatura Especializada de Desenvolvimento de Jogos
      </h2>
      <p style="font-size:10pt;line-height:1.5;margin-bottom:16px;">
        As mecânicas, arquiteturas e sistemas deste curso foram fundamentados na literatura canônica internacional de Game Design e Engenharia de Software:
      </p>
      <div style="display:grid;grid-template-columns:repeat(auto-fit, minmax(min(100%, 260px), 1fr));gap:14px;">
        <div style="border:2px solid #111;background:#f8fafc;padding:14px;display:flex;flex-direction:column;justify-content:space-between;">
          <div>
            <div style="display:flex;justify-content:space-between;margin-bottom:6px;">
              <span style="background:#111;color:#fff;font-family:'Space Mono',monospace;font-size:7.5pt;padding:2px 6px;font-weight:bold;">Livro / Padrões</span>
            </div>
            <strong>Robert Nystrom — Game Programming Patterns</strong>
            <p style="font-size:8.5pt;margin-top:6px;line-height:1.4;">Game Loop determinístico, State Machine para batalha em turnos, Command Pattern e Object Pool.</p>
          </div>
          <div style="margin-top:10px;padding-top:6px;border-top:1px dashed #cbd5e1;">
            <a href="https://gameprogrammingpatterns.com/" target="_blank" style="font-family:'Space Mono',monospace;font-size:8pt;color:#1d4ed8;word-break:break-all;">https://gameprogrammingpatterns.com/</a>
          </div>
        </div>

        <div style="border:2px solid #111;background:#f8fafc;padding:14px;display:flex;flex-direction:column;justify-content:space-between;">
          <div>
            <div style="display:flex;justify-content:space-between;margin-bottom:6px;">
              <span style="background:#111;color:#fff;font-family:'Space Mono',monospace;font-size:7.5pt;padding:2px 6px;font-weight:bold;">Game Design</span>
            </div>
            <strong>Jesse Schell — The Art of Game Design: A Book of Lenses</strong>
            <p style="font-size:8.5pt;margin-top:6px;line-height:1.4;">Framework MDA, balanceamento matemático de dano, economia de mana e psicologia de recompensas em JRPGs.</p>
          </div>
          <div style="margin-top:10px;padding-top:6px;border-top:1px dashed #cbd5e1;">
            <a href="https://schellgames.com/art-of-game-design" target="_blank" style="font-family:'Space Mono',monospace;font-size:8pt;color:#1d4ed8;word-break:break-all;">https://schellgames.com/art-of-game-design</a>
          </div>
        </div>

        <div style="border:2px solid #111;background:#f8fafc;padding:14px;display:flex;flex-direction:column;justify-content:space-between;">
          <div>
            <div style="display:flex;justify-content:space-between;margin-bottom:6px;">
              <span style="background:#111;color:#fff;font-family:'Space Mono',monospace;font-size:7.5pt;padding:2px 6px;font-weight:bold;">Teoria / MIT</span>
            </div>
            <strong>Katie Salen & Eric Zimmerman — Rules of Play</strong>
            <p style="font-size:8.5pt;margin-top:6px;line-height:1.4;">Espaço de possibilidades, sistemas cibernéticos e loops de feedback em combates táticos.</p>
          </div>
          <div style="margin-top:10px;padding-top:6px;border-top:1px dashed #cbd5e1;">
            <a href="https://mitpress.mit.edu/9780262240451/rules-of-play/" target="_blank" style="font-family:'Space Mono',monospace;font-size:8pt;color:#1d4ed8;word-break:break-all;">https://mitpress.mit.edu/9780262240451/rules-of-play/</a>
          </div>
        </div>

        <div style="border:2px solid #111;background:#f8fafc;padding:14px;display:flex;flex-direction:column;justify-content:space-between;">
          <div>
            <div style="display:flex;justify-content:space-between;margin-bottom:6px;">
              <span style="background:#111;color:#fff;font-family:'Space Mono',monospace;font-size:7.5pt;padding:2px 6px;font-weight:bold;">Cinestésica</span>
            </div>
            <strong>Steve Swink — Game Feel</strong>
            <p style="font-size:8.5pt;margin-top:6px;line-height:1.4;">Game Juice: Hit Stop (micro-pausas), Screen Shake e interpolação de feedback.</p>
          </div>
          <div style="margin-top:10px;padding-top:6px;border-top:1px dashed #cbd5e1;">
            <a href="https://www.game-feel.com/" target="_blank" style="font-family:'Space Mono',monospace;font-size:8pt;color:#1d4ed8;word-break:break-all;">https://www.game-feel.com/</a>
          </div>
        </div>

        <div style="border:2px solid #111;background:#f8fafc;padding:14px;display:flex;flex-direction:column;justify-content:space-between;">
          <div>
            <div style="display:flex;justify-content:space-between;margin-bottom:6px;">
              <span style="background:#111;color:#fff;font-family:'Space Mono',monospace;font-size:7.5pt;padding:2px 6px;font-weight:bold;">Runtime / Node.js</span>
            </div>
            <strong>Node.js Documentation — FS & Readline APIs</strong>
            <p style="font-size:8.5pt;margin-top:6px;line-height:1.4;">Streams de entrada e saída no terminal, eventos de teclado e serialização em JSON.</p>
          </div>
          <div style="margin-top:10px;padding-top:6px;border-top:1px dashed #cbd5e1;">
            <a href="https://nodejs.org/docs/" target="_blank" style="font-family:'Space Mono',monospace;font-size:8pt;color:#1d4ed8;word-break:break-all;">https://nodejs.org/docs/</a>
          </div>
        </div>
      </div>
    </section>
  </main>

  <script>
    function irParaAula(id) {
      if (!id) return;
      const el = document.getElementById(id);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  </script>
</body>
</html>`;
}

function escapeHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

if (require.main === module) {
  gerarApostilaJogos().catch(console.error);
}

module.exports = {
  gerarApostilaJogos,
  aulasJogosDados
};




