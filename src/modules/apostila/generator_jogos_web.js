const fs = require('fs');
const path = require('path');
const { PATHS } = require('./caminhos');
const { lerAulasDaFonte } = require('./fonte_md');
const { getCssLay, parseMarkdownBasic, highlightJavaScript, escapeHtml, obterAutorApostila } = require('./html_renderer');

const aulasJogosWebDados = lerAulasDaFonte(path.join(PATHS.root, 'docs', 'apostilas', 'jogos_web.md'));

function gerarSlug(texto) {
  return texto
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

async function gerarApostilaJogosWeb() {
  console.log('======================================================');
  console.log('🎮 INICIANDO COMPILAÇÃO DO CURSO WEB DE RPG (HTML5/JS)');

  let md = `# Apostila Web Master: Desenvolvimento de Jogos RPG em JavaScript (HTML5/CSS3)
*CESAR School — Grupo CESAR*

## 📍 O que você vai aprender?
Neste currículo de alto padrão (100% voltado para a Web), você aprenderá a construir seu próprio RPG 2D e 2.5D completo estilo Final Fantasy rodando diretamente no navegador usando **JavaScript Puro, CSS Grid, 3D Transforms e Manipulação de DOM**. 
Desde a arquitetura de funções limpas, mapas matriciais, câmera 2D e 2.5D com Y-sorting, até interação com baús e alavancas, diálogos em balões flutuantes e caixas com efeito máquina de escrever, inventário, equipamentos, sistema de party, grimório de magias, balanceamento matemático com Combat Log, batalhas contra Chefes em múltiplas fases, efeitos visuais com Game Juice, sintetizador de som nativo por Web Audio e testes automatizados de QA!

---

## 📚 Índice Remissivo
`;

  let moduloAtual = '';
  aulasJogosWebDados.forEach((aulaInfo) => {
    if (aulaInfo.modulo !== moduloAtual) {
      moduloAtual = aulaInfo.modulo;
      md += `\n### 📂 ${moduloAtual}\n`;
    }
    const numPadded = aulaInfo.aula < 10 ? `0${aulaInfo.aula}` : `${aulaInfo.aula}`;
    const anchor = gerarSlug(`aula-${numPadded}-${aulaInfo.titulo}`);
    md += `- [Aula ${numPadded}: ${aulaInfo.titulo}](#${anchor})\n`;
  });

  md += `\n---\n\n`;

  aulasJogosWebDados.forEach((aulaInfo) => {
    const num = aulaInfo.aula;
    const numPadded = num < 10 ? `0${num}` : `${num}`;

    md += `## Aula ${numPadded}: ${aulaInfo.titulo}\n\n`;
    md += `**Módulo:** ${aulaInfo.modulo}  \n\n`;

    md += `### 🎯 Fundamentação Teórica & Design Web\n\n`;
    md += `${aulaInfo.teoria.trim()}\n\n`;

    md += `### 💻 Exemplo Prático de Código HTML/JS\n\n`;
    md += `${aulaInfo.exemploNarrativo.trim()}\n\n`;
    md += `\`\`\`javascript\n${aulaInfo.codigoExemplo.trim()}\n\`\`\`\n\n`;

    md += `${aulaInfo.desafioResolvido.trim()}\n\n`;

    md += `### 📝 Exercícios Práticos para Fixação\n\n`;
    md += `${aulaInfo.exerciciosPraticos.trim()}\n\n`;

    md += `### 📊 Tabela de Arquitetura de Jogos (Web) - Aula ${numPadded}\n\n`;
    md += `| 📌 **DOM / WEBSKILL** | 📖 **DESCRIÇÃO DIDÁTICA** | 💻 **APLICAÇÃO JS** |\n`;
    md += `| :--- | :--- | :--- |\n`;
    aulaInfo.termos.forEach((t) => {
      md += `| \`${t.termo}\` | ${t.descricao} | \`${t.exemplo}\` |\n`;
    });
    md += `\n---\n\n`;
  });

  // Bibliografia Especializada de Game Design e Desenvolvimento Web de Jogos
  md += `## 📚 Bibliografia & Literatura Especializada de Desenvolvimento de Jogos\n\n`;
  md += `> ℹ️ **Nota de Diagramação e Acessibilidade:** Todos os links a seguir foram organizados com URLs completas escritas por extenso (para permitir a leitura no material impresso em papel A4) e simultaneamente estruturados como links hipertextuais clicáveis (para navegação direta no PDF digital).\n\n`;
  md += `### 🌐 Fontes Canônicas, Game Design & Engenharia de Jogos\n\n`;
  md += `- **NYSTROM, Robert** — *Game Programming Patterns*. Genever Benning, 2014. Padrões arquiteturais clássicos: Game Loop determinístico, State Machine para turnos e IA, Component Pattern, Command Pattern e Object Pool.\n`;
  md += `  - Link Clicável e Escrito: [https://gameprogrammingpatterns.com/](https://gameprogrammingpatterns.com/)\n\n`;
  md += `- **SCHELL, Jesse** — *The Art of Game Design: A Book of Lenses (3ª Edição)*. CRC Press, 2019. Framework MDA, psicologia da escolha do jogador em JRPGs, matemática de balanceamento de HP/MP, curvas de dano e economia de recompensas.\n`;
  md += `  - Link Clicável e Escrito: [https://schellgames.com/art-of-game-design](https://schellgames.com/art-of-game-design)\n\n`;
  md += `- **MDN Web Docs (Mozilla Developer Network)** — *2D Game Development with JavaScript & Canvas API*. Guias canônicos de renderização bidimensional em Canvas, loop de animação e eventos de teclado.\n`;
  md += `  - Link Clicável e Escrito: [https://developer.mozilla.org/en-US/docs/Games/Tutorials/2D_Breakout_game_pure_JavaScript](https://developer.mozilla.org/en-US/docs/Games/Tutorials/2D_Breakout_game_pure_JavaScript)\n\n`;
  md += `- **SHIFFMAN, Daniel** — *The Nature of Code: Simulating Natural Systems with JavaScript*. Simulação de física, vetores euclidianos, sistemas de partículas e comportamentos autônomos para jogos.\n`;
  md += `  - Link Clicável e Escrito: [https://natureofcode.com/](https://natureofcode.com/)\n\n`;
  md += `- **W3C Web Audio Working Group** — *Web Audio API Specification*. Síntese de áudio procedural em tempo real, geradores osciladores de ondas sonoras retrô e nós de ganho no navegador.\n`;
  md += `  - Link Clicável e Escrito: [https://webaudio.github.io/web-audio-api/](https://webaudio.github.io/web-audio-api/)\n\n`;
  md += `- **PATEL, Amit (Red Blob Games)** — *Tile-based Pathfinding, 2D Grids, Hexagons and Field of View*. Referência matemática e geométrica para algoritmos de grid, movimentação matricial e visibilidade.\n`;
  md += `  - Link Clicável e Escrito: [https://www.redblobgames.com/](https://www.redblobgames.com/)\n\n`;
  md += `- **ROGUEBASIN** — *The Roguelike Development Community & Algorithms*. Tratado da comunidade sobre estruturas de masmorras procedurais, mecânicas de combate em turnos e IA com linha de visão.\n`;
  md += `  - Link Clicável e Escrito: [http://www.roguebasin.com/](http://www.roguebasin.com/)\n\n`;
  md += `---\n\n`;

  const caminhoMasterMd = path.join(PATHS.outputDir, 'Apostila_Desenvolvimento_Jogos_Web.md');

  fs.writeFileSync(caminhoMasterMd, md, 'utf8');

  const htmlContent = renderApostilaJogosWebHtml(aulasJogosWebDados);
  const caminhoMasterHtml = path.join(PATHS.outputDir, 'Apostila_Desenvolvimento_Jogos_Web.html');

  fs.writeFileSync(caminhoMasterHtml, htmlContent, 'utf8');

  console.log('[+] ✅ Apostila de Jogos RPG WEB salva em:', caminhoMasterMd);
  console.log('[+] ✅ Apostila HTML RPG WEB salva em:', caminhoMasterHtml);
  console.log('======================================================\n');

  return { caminhoMasterMd, caminhoMasterHtml, totalAulas: aulasJogosWebDados.length };
}

function renderApostilaJogosWebHtml(aulas) {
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
    navItemsHtml += `<option value="aula-${numPadded}">Aula ${numPadded}: ${escapeHtml(aulaInfo.titulo)}</option>`;

    let termosRows = aulaInfo.termos.map(t => `
      <tr>
        <td class="td-termo"><code class="termo-tag">${escapeHtml(t.termo)}</code></td>
        <td class="td-desc">${escapeHtml(t.descricao)}</td>
        <td class="td-exemplo"><code class="exemplo-tag">${escapeHtml(t.exemplo)}</code></td>
      </tr>
    `).join('');

    const teoriaHtml = parseMarkdownBasic(aulaInfo.teoria);
    const narrativaHtml = parseMarkdownBasic(aulaInfo.exemploNarrativo);
    const codigoExemploHighlight = highlightJavaScript(aulaInfo.codigoExemplo.trim());
    const desafioHtml = parseMarkdownBasic(aulaInfo.desafioResolvido);
    const exerciciosHtml = parseMarkdownBasic(aulaInfo.exerciciosPraticos);

    modulosHtml += `
    <article id="aula-${numPadded}" class="aula-card">
      <header class="aula-card-header">
        <div class="aula-badge-container" style="display:flex;gap:8px;margin-bottom:8px;">
          <span class="modulo-badge" style="background:#111;color:#fff;padding:2px 6px;font-weight:bold;text-transform:uppercase;font-size:11px;border:2px solid #fff;">${escapeHtml(aulaInfo.modulo)}</span>
          <span class="aula-num-badge" style="background:#FF00FF;color:#fff;padding:2px 6px;font-weight:bold;font-size:11px;border:2px solid #111;">Aula ${numPadded}</span>
        </div>
        <h2 class="aula-titulo" style="font-size:24px;color:#111;text-transform:uppercase;font-family:'Space Mono',monospace;margin:5px 0;">${escapeHtml(aulaInfo.titulo)}</h2>
      </header>

      <section class="section-block">
        <h3 class="section-title">🎯 Fundamentação HTML5/JS</h3>
        <div class="section-content">
          ${teoriaHtml}
        </div>
      </section>

      <section class="section-block">
        <h3 class="section-title">💻 Exemplo Front-End</h3>
        <div class="section-content">
          ${narrativaHtml}
          <div class="code-container">
            <div class="code-header">
              <span class="code-lang">JavaScript (DOM) / CSS</span>
              <span class="code-badge">Game Dev Prático</span>
            </div>
            <pre><code>${codigoExemploHighlight}</code></pre>
          </div>
        </div>
      </section>

      <section class="section-block">
        ${desafioHtml}
      </section>

      <section class="section-block section-exercicios" style="background:#f8fafc;border:2px dashed #0f172a;padding:16px;margin:20px 0;">
        <h3 class="section-title" style="background:#FFFF00 !important;color:#000 !important;border:2px solid #000 !important;display:inline-block;padding:4px 8px;margin-bottom:12px;font-size:14px;font-weight:bold;">📝 Exercícios Práticos para o Estudante</h3>
        <div class="section-content">
          ${exerciciosHtml}
        </div>
      </section>

      <section class="section-block section-tabela">
        <h3 class="section-title">🎮 DOM e Web Game Architecture</h3>
        <div class="table-responsive">
          <table class="termo-tabela">
            <thead>
              <tr>
                <th class="th-termo">📌 WEBSKILL</th>
                <th class="th-desc">📖 DESCRIÇÃO</th>
                <th class="th-exemplo">💻 APLICAÇÃO JS</th>
              </tr>
            </thead>
            <tbody>
              ${termosRows}
            </tbody>
          </table>
        </div>
      </section>
    </article>
    `;
  });

  const injectedCss = getCssLay();

  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Apostila Web: Desenvolvimento de Jogos RPG em JS</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Space+Mono:ital,wght@0,400;0,700;1,400;1,700&family=VT323&display=swap" rel="stylesheet">
  
  <style>
${injectedCss}
  </style>
</head>
<body >
  <div class="no-print-bar">
    <div class="no-print-bar-brand">
      <span><strong style="color:var(--color-yellow);">${escapeHtml(obterAutorApostila())}</strong> // Apostila Web: Desenvolvimento de Jogos RPG em JS</span>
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
    <header class="capa-apostila" style="background:#00FFFF !important;">
      <div class="capa-instituicao">CESAR School</div>
      <h1 class="capa-titulo">Apostila Web: RPG 2D & 2.5D (HTML5 + CSS3 + JS)</h1>
      <p style="font-family:'Space Mono',monospace;font-weight:bold;font-size:16px;margin-top:10px;">DOM, Câmera 2D/2.5D, Diálogos, Party, Magias, Inventário, Boss Fights, Áudio e Testes Automatizados</p>
      <p style="font-family:'Space Mono',monospace;font-weight:bold;font-size:14px;margin-top:8px;">Curadoria Pedagógica & Desenvolvimento: <strong>${escapeHtml(obterAutorApostila())}</strong></p>
    </header>

    ${modulosHtml}

    <!-- Bibliografia Especializada de Jogos -->
    <section class="section-block" style="background:#ffffff;border:3px solid #111;padding:24px 28px;margin-top:36px;box-shadow:6px 6px 0 #111;">
      <h2 style="font-family:'Space Mono',monospace;font-size:16pt;text-transform:uppercase;border-bottom:3px solid #111;padding-bottom:8px;margin-bottom:16px;">
        📚 Bibliografia & Literatura Especializada de Desenvolvimento de Jogos
      </h2>
      <p style="font-size:10pt;line-height:1.5;margin-bottom:16px;">
        As mecânicas, arquiteturas e sistemas de combate deste curso foram fundamentados na literatura canônica internacional de Game Design e Engenharia de Software:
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
              <span style="background:#111;color:#fff;font-family:'Space Mono',monospace;font-size:7.5pt;padding:2px 6px;font-weight:bold;">Web APIs / Mozilla</span>
            </div>
            <strong>MDN Web Docs — 2D Game Development & Canvas API</strong>
            <p style="font-size:8.5pt;margin-top:6px;line-height:1.4;">Renderização gráfica 2D em tempo real, manipulação de pixels, requestAnimationFrame e teclado.</p>
          </div>
          <div style="margin-top:10px;padding-top:6px;border-top:1px dashed #cbd5e1;">
            <a href="https://developer.mozilla.org/en-US/docs/Games/Tutorials/2D_Breakout_game_pure_JavaScript" target="_blank" style="font-family:'Space Mono',monospace;font-size:8pt;color:#1d4ed8;word-break:break-all;">https://developer.mozilla.org/en-US/docs/Games/Tutorials/2D_Breakout_game_pure_JavaScript</a>
          </div>
        </div>

        <div style="border:2px solid #111;background:#f8fafc;padding:14px;display:flex;flex-direction:column;justify-content:space-between;">
          <div>
            <div style="display:flex;justify-content:space-between;margin-bottom:6px;">
              <span style="background:#111;color:#fff;font-family:'Space Mono',monospace;font-size:7.5pt;padding:2px 6px;font-weight:bold;">Física & Matemática</span>
            </div>
            <strong>Daniel Shiffman — The Nature of Code</strong>
            <p style="font-size:8.5pt;margin-top:6px;line-height:1.4;">Vetores, gravidade, aceleração, simulação física e sistemas de partículas para jogos.</p>
          </div>
          <div style="margin-top:10px;padding-top:6px;border-top:1px dashed #cbd5e1;">
            <a href="https://natureofcode.com/" target="_blank" style="font-family:'Space Mono',monospace;font-size:8pt;color:#1d4ed8;word-break:break-all;">https://natureofcode.com/</a>
          </div>
        </div>

        <div style="border:2px solid #111;background:#f8fafc;padding:14px;display:flex;flex-direction:column;justify-content:space-between;">
          <div>
            <div style="display:flex;justify-content:space-between;margin-bottom:6px;">
              <span style="background:#111;color:#fff;font-family:'Space Mono',monospace;font-size:7.5pt;padding:2px 6px;font-weight:bold;">Áudio / W3C</span>
            </div>
            <strong>W3C Web Audio API Specification</strong>
            <p style="font-size:8.5pt;margin-top:6px;line-height:1.4;">Síntese de áudio procedural sem arquivos externos, osciladores de onda quadrada e envelopes sonoros retro.</p>
          </div>
          <div style="margin-top:10px;padding-top:6px;border-top:1px dashed #cbd5e1;">
            <a href="https://webaudio.github.io/web-audio-api/" target="_blank" style="font-family:'Space Mono',monospace;font-size:8pt;color:#1d4ed8;word-break:break-all;">https://webaudio.github.io/web-audio-api/</a>
          </div>
        </div>

        <div style="border:2px solid #111;background:#f8fafc;padding:14px;display:flex;flex-direction:column;justify-content:space-between;">
          <div>
            <div style="display:flex;justify-content:space-between;margin-bottom:6px;">
              <span style="background:#111;color:#fff;font-family:'Space Mono',monospace;font-size:7.5pt;padding:2px 6px;font-weight:bold;">Tilemaps & Algoritmos</span>
            </div>
            <strong>Amit Patel — Red Blob Games</strong>
            <p style="font-size:8.5pt;margin-top:6px;line-height:1.4;">Cálculo de grids bidimensionais, pathfinding A* em matrizes e algoritmos de visibilidade.</p>
          </div>
          <div style="margin-top:10px;padding-top:6px;border-top:1px dashed #cbd5e1;">
            <a href="https://www.redblobgames.com/" target="_blank" style="font-family:'Space Mono',monospace;font-size:8pt;color:#1d4ed8;word-break:break-all;">https://www.redblobgames.com/</a>
          </div>
        </div>

        <div style="border:2px solid #111;background:#f8fafc;padding:14px;display:flex;flex-direction:column;justify-content:space-between;">
          <div>
            <div style="display:flex;justify-content:space-between;margin-bottom:6px;">
              <span style="background:#111;color:#fff;font-family:'Space Mono',monospace;font-size:7.5pt;padding:2px 6px;font-weight:bold;">Comunidade Roguelike</span>
            </div>
            <strong>RogueBasin Development Community</strong>
            <p style="font-size:8.5pt;margin-top:6px;line-height:1.4;">Repositório canônico de algoritmos de geração de masmorras, turnos e combate tático.</p>
          </div>
          <div style="margin-top:10px;padding-top:6px;border-top:1px dashed #cbd5e1;">
            <a href="http://www.roguebasin.com/" target="_blank" style="font-family:'Space Mono',monospace;font-size:8pt;color:#1d4ed8;word-break:break-all;">http://www.roguebasin.com/</a>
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

if (require.main === module) {
  gerarApostilaJogosWeb().catch(console.error);
}

module.exports = {
  gerarApostilaJogosWeb,
  aulasJogosWebDados
};
