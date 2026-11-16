/**
 * Módulo de Renderização HTML e Estilização para Impressão da Apostila Master
 * CESAR School — Grupo CESAR
 * 
 * Otimizado especificamente para:
 * 1. Tabelas com cabeçalho forte, escuro e de alto contraste (#1e293b).
 * 2. Blocos de código com realce sintático de alto contraste para impressão em papel (sem gastar tinta preta no fundo).
 * 3. Layout pronto para exportação em PDF e impressão em 2 páginas por folha A4 (2-up / libreto A5).
 */
const fs = require('fs');
const path = require('path');
const { PATHS } = require('./caminhos');
const { carregarTurmasConfig } = require('../../config/constants');
const { gerarSecaoBibliografiaHtml } = require('./slide_links_extractor');

function obterAutorApostila() {
  try {
    const cfg = carregarTurmasConfig();
    const nome = cfg && cfg.tutor && cfg.tutor.nome ? String(cfg.tutor.nome).trim() : '';
    return nome || 'Tutoria CESAR School';
  } catch (_) {
    return 'Tutoria CESAR School';
  }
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

function highlightJavaScript(code) {
  if (!code) return '';

  const tokenRegex = /(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|(`(?:\\`|[\s\S])*?`|"(?:\\"|[^"\n])*"|'(?:\\'|[^'\n])*')|(\b(?:const|let|var|function|return|if|else|for|while|do|switch|case|break|continue|class|extends|new|this|super|async|await|try|catch|finally|throw|typeof|instanceof|import|export|default|yield|debugger)\b)|(\b(?:console|document|window|Math|JSON|Promise|Array|Object|String|Number|Date|Error|Map|Set|URLSearchParams|FormData|URL|process|global|require|module|exports)\b)|((?<=\b(?:const|let|var)\s+)[a-zA-Z_$][a-zA-Z0-9_$]*\b)|([a-zA-Z_$][a-zA-Z0-9_$]*(?=\s*\())|(\b[a-zA-Z_$][a-zA-Z0-9_$]*(?=\s*:))|((?<=\.)[a-zA-Z_$][a-zA-Z0-9_$]*\b)|(\b(?:true|false|null|undefined|NaN|Infinity|\d+(?:\.\d+)?)\b)/g;

  let lastIndex = 0;
  let result = '';
  let match;

  while ((match = tokenRegex.exec(code)) !== null) {
    const textBefore = code.slice(lastIndex, match.index);
    result += escapeHtml(textBefore);

    if (match[1]) {
      // 1. Comentário: limpo, itálico profissional, cinza suave (sem bloco preto pesado)
      result += `<span class="hl-comment">${escapeHtml(match[1])}</span>`;
    } else if (match[2]) {
      // 2. String / Template: texto puro carmim elegante, SEM background pesado
      result += `<span class="hl-string">${escapeHtml(match[2])}</span>`;
    } else if (match[3]) {
      // 3. Palavra-chave / Keyword: background amarelo vibrante
      result += `<span class="hl-keyword">${escapeHtml(match[3])}</span>`;
    } else if (match[4]) {
      // 4. Objeto nativo / Built-in: background azul/ciano vibrante
      result += `<span class="hl-builtin">${escapeHtml(match[4])}</span>`;
    } else if (match[5]) {
      // 5. Variável declarada após const/let/var: background pêssego/laranja vibrante
      result += `<span class="hl-var">${escapeHtml(match[5])}</span>`;
    } else if (match[6]) {
      // 6. Função (declaração ou chamada): background verde menta vibrante
      result += `<span class="hl-function">${escapeHtml(match[6])}</span>`;
    } else if (match[7]) {
      // 7. Chave de Objeto (chave: valor): background lavanda/violeta vibrante
      result += `<span class="hl-key">${escapeHtml(match[7])}</span>`;
    } else if (match[8]) {
      // 8. Propriedade acessada (.propriedade): background lavanda suave
      result += `<span class="hl-prop">${escapeHtml(match[8])}</span>`;
    } else if (match[9]) {
      // 9. Número / Booleano / Primitivo: background magenta / coral pastel
      result += `<span class="hl-number">${escapeHtml(match[9])}</span>`;
    }

    lastIndex = tokenRegex.lastIndex;
  }

  result += escapeHtml(code.slice(lastIndex));
  return result;
}

function formatInlineMd(str) {
  if (!str) return '';

  // 1. Isolar e extrair códigos inline com crases: `...`
  // O conteúdo do código inline é sanitizado com escapeHtml e classificado contextualmente
  const inlineCodes = [];
  let s = str.replace(/`([^`\r\n]+?)`/g, (_, code) => {
    const idx = inlineCodes.length;
    const trimmed = code.trim();
    let cls = 'inline-code';

    if (/^<[a-zA-Z0-9_-]+.*>$/.test(trimmed) || /^<\/?[a-zA-Z0-9_-]+>$/.test(trimmed)) {
      cls += ' inline-code-tag';
    } else if (/^(?:const|let|var|function|return|if|else|for|while|do|switch|case|break|continue|class|extends|new|this|async|await|try|catch|import|export|from|default)$/.test(trimmed)) {
      cls += ' inline-code-kw';
    } else if (/\(.*\)$/.test(trimmed) || /^(?:querySelector|querySelectorAll|getElementById|addEventListener|alert|prompt|push|pop|shift|unshift|map|filter|forEach|reduce|slice|splice|join|find|includes|indexOf|toLowerCase|toUpperCase|trim|split|replace|preventDefault|stopPropagation|appendChild|createElement|removeChild|setInterval|setTimeout|clearInterval|clearTimeout)$/.test(trimmed)) {
      cls += ' inline-code-fn';
    } else if (/^(?:document|window|console|Math|JSON|Promise|Array|Object|String|Number|Date|Error|process|global|require|module|exports|localStorage|sessionStorage)$/.test(trimmed)) {
      cls += ' inline-code-builtin';
    } else if (/^\.[a-zA-Z_$][a-zA-Z0-9_$]*$/.test(trimmed) || /^(?:value|length|style|id|className|classList|dataset|target|key|keyCode|children|parentElement|innerHTML|innerText|textContent)$/.test(trimmed)) {
      cls += ' inline-code-prop';
    } else if (/^(?:node|npm|npx|git|cd|mkdir|ls|dir|cat)\b/.test(trimmed)) {
      cls += ' inline-code-cmd';
    }

    inlineCodes.push(`<code class="${cls}">${escapeHtml(code)}</code>`);
    return `@@@INLINECODE${idx}@@@`;
  });

  // 2. Escapar todo o texto restante para converter tags soltas em texto seguro
  s = escapeHtml(s);

  // 3. Processar estilos de ênfase Markdown (negrito e itálico) sobre o texto seguro
  s = s
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/__(.+?)__/g, '<strong>$1</strong>')
    .replace(/(^|[^\*])\*([^\*]+?)\*([^\*]|$)/g, '$1<em>$2</em>$3')
    .replace(/(^|[^_])_([^_]+?)_([^_]|$)/g, '$1<em>$2</em>$3');

  // 4. Restaurar os inline codes protegidos
  inlineCodes.forEach((codeHtml, idx) => {
    s = s.replace(`@@@INLINECODE${idx}@@@`, codeHtml);
  });

  return s;
}

function parseMarkdownBasic(text) {
  if (!text) return '';

  // 1. Extrair blocos de código com placeholders protegidos
  const codeBlocks = [];
  let processed = text.replace(/```(?:[a-zA-Z0-9_-]+)?\s*([\s\S]*?)```/g, (match, code) => {
    const placeholder = `\n\n___CODE_BLOCK_${codeBlocks.length}___\n\n`;
    const highlighted = highlightJavaScript(code.trim());
    codeBlocks.push(
      `<div class="code-container"><div class="code-header"><span class="code-lang">JavaScript</span><span class="code-badge">Código Executável</span></div><pre><code>${highlighted}</code></pre></div>`
    );
    return placeholder;
  });

  // 2. Processar linha por linha de forma estrita e determinística
  const lines = processed.split(/\r?\n/);
  const out = [];
  let currentList = null; // 'ul' | 'ol'
  let currentParagraph = [];

  function flushParagraph() {
    if (currentParagraph.length > 0) {
      const pText = currentParagraph.join(' ').trim();
      if (pText) {
        out.push(`<p class="paragraph">${formatInlineMd(pText)}</p>`);
      }
      currentParagraph = [];
    }
  }

  function flushList() {
    if (currentList) {
      out.push(`</${currentList}>`);
      currentList = null;
    }
  }

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const trimmed = line.trim();

    // Placeholder de código
    if (/^___CODE_BLOCK_\d+___$/.test(trimmed)) {
      flushParagraph();
      flushList();
      out.push(trimmed);
      continue;
    }

    // Linha vazia fecha parágrafo e listas
    if (!trimmed) {
      flushParagraph();
      flushList();
      continue;
    }

    // Títulos Markdown (sempre isolados em sua própria linha)
    if (trimmed.startsWith('# ')) {
      flushParagraph();
      flushList();
      out.push(`<h1 class="main-title">${formatInlineMd(trimmed.replace(/^#\s+/, ''))}</h1>`);
      continue;
    }
    if (trimmed.startsWith('## ')) {
      flushParagraph();
      flushList();
      out.push(`<h2 class="section-title">${formatInlineMd(trimmed.replace(/^##\s+/, ''))}</h2>`);
      continue;
    }
    if (trimmed.startsWith('### ')) {
      flushParagraph();
      flushList();
      out.push(`<h3 class="section-title">${formatInlineMd(trimmed.replace(/^###\s+/, ''))}</h3>`);
      continue;
    }
    if (trimmed.startsWith('#### ')) {
      flushParagraph();
      flushList();
      out.push(`<h4 class="sub-section-title">${formatInlineMd(trimmed.replace(/^####\s+/, ''))}</h4>`);
      continue;
    }

    // Divisórias horizontais
    if (/^[-*_]{3,}$/.test(trimmed)) {
      flushParagraph();
      flushList();
      out.push('<hr class="section-hr">');
      continue;
    }

    // Citações (> texto)
    if (trimmed.startsWith('> ')) {
      flushParagraph();
      flushList();
      out.push(`<blockquote class="md-quote">${formatInlineMd(trimmed.replace(/^>\s*/, ''))}</blockquote>`);
      continue;
    }

    // Listas com marcadores (-, *)
    if (/^[-*]\s+/.test(trimmed)) {
      flushParagraph();
      if (currentList !== 'ul') {
        flushList();
        out.push('<ul class="bullet-list">');
        currentList = 'ul';
      }
      out.push(`<li>${formatInlineMd(trimmed.replace(/^[-*]\s+/, ''))}</li>`);
      continue;
    }

    // Listas ordenadas (1., 2.)
    if (/^\d+\.\s+/.test(trimmed)) {
      flushParagraph();
      if (currentList !== 'ol') {
        flushList();
        out.push('<ol class="ordered-list">');
        currentList = 'ol';
      }
      out.push(`<li>${formatInlineMd(trimmed.replace(/^\d+\.\s+/, ''))}</li>`);
      continue;
    }

    // Linha de texto comum: acumula no parágrafo
    flushList();
    currentParagraph.push(trimmed);
  }

  flushParagraph();
  flushList();

  // 3. Restaurar placeholders de código
  let finalHtml = out.join('\n');
  codeBlocks.forEach((codeHtml, idx) => {
    finalHtml = finalHtml.replace(`___CODE_BLOCK_${idx}___`, codeHtml);
  });

  return finalHtml;
}

function renderApostilaHtml(todasAulasDados, mapaCsv = {}, dirSlidesJs = null) {
  let modulosHtml = '';
  let navItemsHtml = '';
  let moduloAtual = '';

  const dirPrivado = PATHS && PATHS.slidesPrivadosDir ? path.join(PATHS.slidesPrivadosDir, 'slides', 'javascript', 'markdown') : '';
  const dirPadrao = path.join(__dirname, '../../../downloads/slides/javascript/markdown');
  const caminhoSlides = dirSlidesJs || (dirPrivado && fs.existsSync(dirPrivado) ? dirPrivado : dirPadrao);
  const secaoBibliografiaHtml = gerarSecaoBibliografiaHtml(caminhoSlides, mapaCsv);

  todasAulasDados.forEach((aulaInfo) => {
    const num = aulaInfo.aula;
    const numPadded = num < 10 ? `0${num}` : `${num}`;
    const meta = mapaCsv[num] || {};
    const ementaOficial = meta.ementa || aulaInfo.titulo;

    if (aulaInfo.modulo !== moduloAtual) {
      moduloAtual = aulaInfo.modulo;
      navItemsHtml += `<optgroup label="${escapeHtml(moduloAtual)}">`;
    }
    navItemsHtml += `<option value="aula-${numPadded}">Aula ${numPadded}: ${escapeHtml(aulaInfo.titulo)}</option>`;

    // Renderizar tabela de termos da aula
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

    modulosHtml += `
    <article id="aula-${numPadded}" class="aula-card">
      <header class="aula-card-header">
        <div class="aula-badge-container">
          <span class="modulo-badge">${escapeHtml(aulaInfo.modulo)}</span>
          <span class="aula-num-badge">Aula ${numPadded}</span>
        </div>
        <h2 class="aula-titulo">${escapeHtml(aulaInfo.titulo)}</h2>
        <div class="aula-ementa">
          <strong>Ementa Oficial:</strong> ${escapeHtml(ementaOficial.replace(/\n/g, ' '))}
        </div>
      </header>

      <!-- 1. Teoria -->
      <section class="section-block">
        <h3 class="section-title">
          <span class="icon">🎯</span> Fundamentação Teórica & Conceitos da Aula
        </h3>
        <div class="section-content">
          ${teoriaHtml}
        </div>
      </section>

      <!-- 2. Exemplo Prático de Código -->
      <section class="section-block">
        <h3 class="section-title">
          <span class="icon">💻</span> Exemplo Prático de Código
        </h3>
        <div class="section-content">
          ${narrativaHtml}
          <div class="code-container">
            <div class="code-header">
              <span class="code-lang">JavaScript (ES6+)</span>
              <span class="code-badge">Exemplo Prático</span>
            </div>
            <pre><code>${codigoExemploHighlight}</code></pre>
          </div>
        </div>
      </section>

      <!-- 3. Desafio Resolvido -->
      <section class="section-block">
        ${desafioHtml}
      </section>

      <!-- 4. Tabela Glossário de Fixação -->
      <section class="section-block section-tabela">
        <h3 class="section-title">
          <span class="icon">📊</span> Tabela de Termos e Conceitos Aprendidos na Aula ${numPadded}
        </h3>
        <div class="table-responsive">
          <table class="termo-tabela">
            <thead>
              <tr>
                <th class="th-termo">📌 TERMO / PALAVRA-CHAVE</th>
                <th class="th-desc">📖 DESCRIÇÃO DIDÁTICA E CONCEITO</th>
                <th class="th-exemplo">💻 EXEMPLO SINTÉTICO DE CÓDIGO</th>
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
  <title>Apostila Master: Desenvolvimento JavaScript</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Space+Mono:ital,wght@0,400;0,700;1,400;1,700&family=VT323&family=JetBrains+Mono:wght@400;600;800&display=swap" rel="stylesheet">
  <style>

    /* ==========================================================================
       DESIGN EDITORIAL NEO-BRUTALISTA — CESAR SCHOOL (A4 RETRATO & MOBILE/WEB)
       ========================================================================== */
    *, *::before, *::after {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
    }

    :root {
      --color-bone-white: #f8fafc;
      --color-graphite: #0f172a;
      --color-magenta: #e11d48;
      --color-yellow: #facc15;
      --color-cyan: #06b6d4;
      --color-green: #10b981;
      --font-display: 'Space Mono', 'VT323', monospace;
      --font-mono: 'Space Mono', 'JetBrains Mono', monospace;
    }

    body {
      font-family: var(--font-mono);
      font-size: 10pt;
      line-height: 1.55;
      color: var(--color-graphite);
      background-color: #fafaf9;
      text-transform: none;
      background-image: radial-gradient(#d6d3d1 1px, transparent 1px);
      background-size: 20px 20px;
    }

    .section-content, .paragraph, td, th {
      text-transform: none;
    }

    /* BARRA SUPERIOR DE NAVEGAÇÃO E IMPRESSÃO */
    .no-print-bar {
      position: sticky;
      top: 0;
      z-index: 1000;
      background: var(--color-graphite);
      color: #ffffff;
      padding: 10px 20px;
      border-bottom: 3px solid var(--color-yellow);
      font-family: var(--font-display);
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
      align-items: center;
      gap: 10px;
      box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
    }

    .no-print-bar-brand {
      min-width: 0;
      max-width: 100%;
      font-size: 9.5pt;
      line-height: 1.3;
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
      padding: 7px 16px;
      font-family: var(--font-display);
      font-size: 10pt;
      font-weight: 700;
      cursor: pointer;
      box-shadow: 3px 3px 0 #000;
      transition: all 0.1s ease;
    }

    .btn-print:hover {
      transform: translate(-1px, -1px);
      box-shadow: 4px 4px 0 #000;
    }

    .btn-print:active {
      transform: translate(1px, 1px);
      box-shadow: 1px 1px 0 #000;
    }

    .select-aula {
      padding: 7px 12px;
      border: 2px solid var(--color-graphite);
      background: #ffffff;
      color: var(--color-graphite);
      font-family: var(--font-mono);
      font-size: 9.5pt;
      font-weight: 700;
      outline: none;
      max-width: min(360px, 100%);
      min-width: 0;
      text-overflow: ellipsis;
      box-shadow: 2px 2px 0 var(--color-cyan);
    }

    /* CONTÊINER PRINCIPAL */
    .apostila-container {
      max-width: 900px;
      margin: 32px auto;
      background: #ffffff;
      padding: 36px 44px;
      border: 3px solid var(--color-graphite);
      box-shadow: 8px 8px 0 var(--color-graphite);
    }

    /* CABEÇALHO DA APOSTILA (FLUIDO, SEM ESPAÇO VAZIO GIGANTESCO) */
    .capa-apostila {
      text-align: center;
      padding: 24px 20px;
      margin-bottom: 32px;
      background-color: var(--color-yellow);
      border: 3px solid var(--color-graphite);
      box-shadow: 5px 5px 0 var(--color-graphite);
    }

    .capa-instituicao {
      font-family: var(--font-display);
      font-size: 12pt;
      font-weight: 700;
      color: var(--color-graphite);
      text-transform: uppercase;
      letter-spacing: 2px;
    }

    .capa-titulo {
      font-family: var(--font-display);
      font-size: clamp(1.25rem, 4.6vw, 22pt);
      font-weight: 700;
      color: var(--color-graphite);
      text-transform: uppercase;
      line-height: 1.2;
      margin-top: 8px;
      overflow-wrap: anywhere;
    }

    .capa-autor {
      margin-top: 10px;
      font-size: 10.5pt;
      font-weight: 700;
    }

    /* CARDS DE CADA AULA */
    .aula-card {
      margin-bottom: 36px;
      padding-bottom: 20px;
    }

    .aula-card-header {
      margin-top: 20px;
      margin-bottom: 16px;
      padding: 14px 18px;
      background: var(--color-cyan);
      border: 3px solid var(--color-graphite);
      box-shadow: 4px 4px 0 var(--color-graphite);
    }

    .aula-badge-container {
      display: flex;
      gap: 8px;
      align-items: center;
      margin-bottom: 8px;
    }

    .modulo-badge {
      background: var(--color-graphite);
      color: #ffffff;
      font-size: 8.5pt;
      font-weight: 700;
      padding: 3px 8px;
      text-transform: uppercase;
      border: 1px solid var(--color-graphite);
      display: inline-block;
    }

    .aula-num-badge {
      background: var(--color-magenta);
      color: #ffffff;
      font-size: 8.5pt;
      font-weight: 700;
      padding: 3px 8px;
      border: 1px solid var(--color-graphite);
      display: inline-block;
    }

    .aula-titulo {
      font-family: var(--font-display);
      font-size: 15pt;
      font-weight: 700;
      color: var(--color-graphite);
      text-transform: uppercase;
      margin-top: 4px;
      line-height: 1.25;
    }

    .aula-ementa {
      font-size: 9pt;
      color: var(--color-graphite);
      background: #ffffff;
      padding: 8px 12px;
      border: 2px solid var(--color-graphite);
      margin-top: 10px;
      font-weight: 600;
      line-height: 1.4;
    }

    .section-block {
      margin-bottom: 18px;
    }

    .section-title {
      font-family: var(--font-display);
      font-size: 11pt;
      font-weight: 700;
      color: #ffffff;
      background: var(--color-graphite);
      display: inline-block;
      padding: 4px 10px;
      margin: 16px 0 10px 0;
      text-transform: uppercase;
      border: 2px solid var(--color-graphite);
    }

    .paragraph {
      margin-bottom: 12px;
      font-size: 10pt;
      line-height: 1.55;
    }

    .bullet-list, .ordered-list {
      margin: 8px 0 12px 24px;
      font-size: 10pt;
      line-height: 1.5;
    }

    .bullet-list li, .ordered-list li {
      margin-bottom: 5px;
    }

    .md-quote {
      border-left: 4px solid var(--color-cyan);
      background: #f1f5f9;
      padding: 8px 14px;
      margin: 12px 0;
      font-style: italic;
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

    .inline-code-tag {
      background: #cffafe;
      color: #0e7490;
      border: 1px solid #67e8f9;
      font-weight: 700;
    }

    .inline-code-kw {
      background: #fef08a;
      color: #854d0e;
      border: 1px solid #fde047;
      font-weight: 700;
    }

    .inline-code-fn {
      background: #bbf7d0;
      color: #14532d;
      border: 1px solid #86efac;
      font-weight: 700;
    }

    .inline-code-builtin {
      background: #bae6fd;
      color: #0369a1;
      border: 1px solid #7dd3fc;
      font-weight: 700;
    }

    .inline-code-prop {
      background: #e0e7ff;
      color: #3730a3;
      border: 1px solid #c7d2fe;
      font-weight: 700;
    }

    .inline-code-cmd {
      background: #fed7aa;
      color: #9a3412;
      border: 1px solid #fdba74;
      font-weight: 700;
    }

    /* BLOCOS DE CÓDIGO */
    .code-container {
      margin: 14px 0;
      border: 2px solid var(--color-graphite);
      background-color: #ffffff;
      box-shadow: 4px 4px 0 var(--color-graphite);
    }

    .code-header {
      background-color: var(--color-graphite);
      color: #ffffff;
      padding: 6px 12px;
      font-family: var(--font-display);
      font-size: 9pt;
      font-weight: 700;
      display: flex;
      justify-content: space-between;
      border-bottom: 2px solid var(--color-graphite);
      text-transform: uppercase;
    }

    .code-lang {
      color: var(--color-yellow);
    }

    .code-badge {
      background: var(--color-magenta);
      color: #ffffff;
      padding: 1px 6px;
      font-size: 8pt;
    }

    pre {
      padding: 12px 14px;
      overflow-x: auto;
      font-family: var(--font-mono);
      font-size: 8.5pt;
      line-height: 1.5;
      white-space: pre-wrap;
      overflow-wrap: anywhere;
      word-break: break-word;
      max-width: 100%;
      background-color: #ffffff;
    }

    /* REALCE SINTÁTICO CROMÁTICO DE ALTO CONTRASTE */
    .hl-keyword {
      color: #713f12;
      background: #fef08a;
      font-weight: 800;
      padding: 1px 4px;
      border-radius: 3px;
    }

    .hl-builtin {
      color: #0369a1;
      background: #bae6fd;
      font-weight: 800;
      padding: 1px 4px;
      border-radius: 3px;
    }

    .hl-var {
      color: #9a3412;
      background: #fed7aa;
      font-weight: 800;
      padding: 1px 4px;
      border-radius: 3px;
    }

    .hl-function {
      color: #14532d;
      background: #bbf7d0;
      font-weight: 800;
      padding: 1px 4px;
      border-radius: 3px;
    }

    .hl-key {
      color: #5b21b6;
      background: #ddd6fe;
      font-weight: 800;
      padding: 1px 4px;
      border-radius: 3px;
    }

    .hl-prop {
      color: #3730a3;
      background: #e0e7ff;
      font-weight: 700;
      padding: 1px 3px;
      border-radius: 3px;
    }

    .hl-number {
      color: #9d174d;
      background: #fce7f3;
      font-weight: 800;
      padding: 1px 4px;
      border-radius: 3px;
    }

    .hl-string {
      color: #b91c1c;
      background: transparent;
      font-weight: 600;
    }

    .hl-comment {
      color: #475569;
      background: #f1f5f9;
      font-style: italic;
      font-weight: 500;
      padding: 1px 4px;
      border-radius: 3px;
    }

    /* TABELA DE TERMOS E CONCEITOS */
    .section-tabela {
      margin-top: 20px;
    }

    .table-responsive {
      width: 100%;
      overflow-x: auto;
    }

    .termo-tabela {
      width: 100%;
      border-collapse: collapse;
      border: 2px solid var(--color-graphite);
      background-color: #ffffff;
      box-shadow: 4px 4px 0 var(--color-graphite);
    }

    .termo-tabela th {
      background-color: var(--color-graphite);
      color: var(--color-yellow) !important;
      font-family: var(--font-display);
      font-size: 9pt;
      font-weight: 700;
      padding: 8px 10px;
      border: 1px solid var(--color-graphite);
      text-transform: uppercase;
      letter-spacing: 0.5px;
      text-align: left;
    }

    .termo-tabela td {
      padding: 8px 10px;
      border: 1px solid #cbd5e1;
      color: var(--color-graphite);
      font-size: 8.5pt;
      vertical-align: top;
    }

    .th-termo, .td-termo { width: 25%; }
    .th-desc, .td-desc { width: 45%; }
    .th-exemplo, .td-exemplo { width: 30%; }

    .termo-tag {
      font-weight: 800;
      background: #fef08a;
      color: #713f12;
      padding: 2px 7px;
      border: 1px solid #eab308;
      border-radius: 3px;
      display: inline-block;
      font-size: 8.5pt;
    }

    .exemplo-tag {
      background: #cffafe;
      color: #0e7490;
      padding: 2px 7px;
      border: 1px solid #06b6d4;
      font-weight: 700;
      border-radius: 3px;
      display: inline-block;
      font-size: 8.5pt;
      word-break: break-all;
    }

    /* DIVISÓRIA ENTRE AULAS */
    .aula-footer-divider {
      border: none;
      border-bottom: 2px dashed var(--color-graphite);
      margin: 32px 0 16px 0;
    }


    /* SEÇÃO DE CONSOLIDAÇÃO CURRICULAR & DIREITOS */
    .consolidacao-section {
      background: #ffffff;
      border: 3px solid var(--color-graphite);
      box-shadow: 6px 6px 0 var(--color-graphite);
      padding: 24px 28px;
      margin-bottom: 36px;
    }

    .consolidacao-header {
      display: flex;
      align-items: center;
      gap: 10px;
      margin-bottom: 14px;
      border-bottom: 3px solid var(--color-graphite);
      padding-bottom: 10px;
    }

    .consolidacao-titulo {
      font-family: var(--font-display);
      font-size: 15pt;
      font-weight: 700;
      color: var(--color-graphite);
      text-transform: uppercase;
    }

    .consolidacao-intro {
      font-size: 10pt;
      line-height: 1.5;
      margin-bottom: 16px;
    }

    .modulos-resumo-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(min(100%, 260px), 1fr));
      gap: 12px;
      margin-bottom: 20px;
    }

    .modulo-resumo-card {
      border: 2px solid var(--color-graphite);
      background: var(--color-bone-white);
      padding: 12px 14px;
      box-shadow: 3px 3px 0 var(--color-graphite);
    }

    .modulo-resumo-card h4 {
      font-family: var(--font-display);
      font-size: 9pt;
      text-transform: uppercase;
      margin-bottom: 6px;
      color: var(--color-graphite);
      border-bottom: 2px solid var(--color-magenta);
      padding-bottom: 4px;
    }

    .modulo-resumo-card p {
      font-size: 8.5pt;
      line-height: 1.4;
      margin: 0;
    }

    .direitos-box {
      background: var(--color-yellow);
      border: 2px solid var(--color-graphite);
      padding: 12px 16px;
      font-size: 9pt;
      line-height: 1.45;
      color: var(--color-graphite);
      box-shadow: 3px 3px 0 var(--color-graphite);
    }

    /* SEÇÃO DE BIBLIOGRAFIA */
    .bibliografia-section {
      background: #ffffff;
      border: 3px solid var(--color-graphite);
      box-shadow: 6px 6px 0 var(--color-graphite);
      padding: 24px 28px;
      margin-top: 40px;
      margin-bottom: 30px;
    }

    .bibliografia-header {
      display: flex;
      align-items: center;
      gap: 10px;
      margin-bottom: 16px;
      border-bottom: 3px solid var(--color-graphite);
      padding-bottom: 10px;
    }

    .bibliografia-titulo {
      font-family: var(--font-display);
      font-size: 15pt;
      font-weight: 700;
      color: var(--color-graphite);
      text-transform: uppercase;
    }

    .fontes-canonicas-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(min(100%, 260px), 1fr));
      gap: 12px;
      margin-bottom: 24px;
    }

    .fonte-item {
      border: 2px solid var(--color-graphite);
      background: var(--color-bone-white);
      padding: 12px 14px;
    }

    .fonte-item strong {
      font-size: 9.5pt;
      display: block;
      margin-bottom: 4px;
      color: var(--color-graphite);
    }

    .fonte-item p {
      font-size: 8.5pt;
      line-height: 1.4;
      margin: 0;
    }

    .fonte-item a {
      color: var(--color-graphite);
      font-weight: bold;
      text-decoration: underline;
    }

    .catalogo-slides-titulo {
      font-family: var(--font-display);
      font-size: 12pt;
      text-transform: uppercase;
      background: var(--color-graphite);
      color: var(--color-yellow);
      padding: 6px 12px;
      margin-bottom: 12px;
      display: inline-block;
    }

    .biblio-bloco {
      margin-bottom: 28px;
    }

    .biblio-bloco-titulo {
      font-family: var(--font-display);
      font-size: 11pt;
      font-weight: 700;
      color: var(--color-graphite);
      background: var(--color-yellow);
      display: inline-block;
      padding: 4px 10px;
      border: 2px solid var(--color-graphite);
      margin-bottom: 14px;
      text-transform: uppercase;
    }

    .badge-fonte {
      background: var(--color-graphite);
      color: #ffffff;
      font-family: var(--font-mono);
      font-size: 7.5pt;
      padding: 2px 6px;
      border-radius: 2px;
      font-weight: bold;
      display: inline-block;
    }

    .badge-aula {
      background: var(--color-cyan);
      color: var(--color-graphite);
      font-family: var(--font-display);
      font-size: 7.5pt;
      padding: 2px 6px;
      font-weight: bold;
      display: inline-block;
    }

    .biblio-url {
      font-family: var(--font-mono);
      font-size: 8pt;
      color: #1d4ed8;
      text-decoration: underline;
      word-break: break-all;
      overflow-wrap: break-word;
      display: inline-block;
      line-height: 1.35;
    }

    .fonte-link-box {
      margin-top: 6px;
      padding-top: 6px;
      border-top: 1px dashed #cbd5e1;
    }

    .subsecao-refs-titulo {
      font-family: var(--font-display);
      font-size: 9.5pt;
      font-weight: 700;
      color: var(--color-graphite);
      margin-bottom: 8px;
      padding-left: 6px;
      border-left: 4px solid var(--color-yellow);
    }

    .refs-items-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(min(100%, 260px), 1fr));
      gap: 10px;
    }

    .ref-card {
      border: 1px solid #94a3b8;
      background: #ffffff;
      padding: 8px 10px;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
    }

    .ref-card-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 6px;
    }

    .ref-card-titulo {
      font-size: 8.5pt;
      font-weight: 700;
      color: var(--color-graphite);
      margin-bottom: 4px;
      line-height: 1.3;
    }

    .ref-card-link {
      font-size: 8pt;
      margin-top: auto;
    }

    .link-btn-slide {
      background: var(--color-yellow);
      color: #000;
      font-weight: bold;
      font-size: 8pt;
      padding: 2px 6px;
      border: 1px solid #000;
      text-decoration: none;
      display: inline-block;
    }

    .link-btn-doc {
      background: var(--color-cyan);
      color: #000;
      font-weight: bold;
      font-size: 8pt;
      padding: 2px 6px;
      border: 1px solid #000;
      text-decoration: none;
      display: inline-block;
    }

    .td-aula-num {
      font-family: var(--font-display);
      font-size: 9pt;
      white-space: nowrap;
    }

    /* ==========================================================================
       ESTILOS EXCLUSIVOS PARA IMPRESSÃO EM PDF (A4 RETRATO)
       REGRAS ESTRITAS DE QUEBRA, CONTENÇÃO DE MARGENS E PRESERVAÇÃO DE FORMATO
       ========================================================================== */
    @page {
      size: A4 portrait;
      margin: 12mm 14mm 12mm 14mm;
    }

    @media print {
      *, *::before, *::after {
        box-shadow: none !important;
        text-shadow: none !important;
      }

      body {
        background: #ffffff !important;
        background-image: none !important;
        color: #000000 !important;
        font-size: 9.5pt !important;
        line-height: 1.5 !important;
        -webkit-print-color-adjust: exact !important;
        print-color-adjust: exact !important;
      }

      .no-print-bar {
        display: none !important;
      }

      .apostila-container {
        max-width: 100% !important;
        width: 100% !important;
        margin: 0 !important;
        padding: 0 !important;
        border: none !important;
        box-shadow: none !important;
        background: transparent !important;
      }

      /* Cabeçalho da capa sem empurrar a aula inicial para uma página separada */
      .capa-apostila {
        border: 2px solid #000000 !important;
        box-shadow: none !important;
        padding: 16px 20px !important;
        margin-bottom: 20px !important;
        page-break-after: avoid !important;
        break-after: avoid !important;
        page-break-inside: avoid !important;
        break-inside: avoid !important;
      }

      .capa-titulo {
        font-size: 18pt !important;
      }

      .capa-instituicao {
        font-size: 11pt !important;
      }

      /* Regras de quebra de página por aula e seções */
      .aula-card {
        margin-bottom: 28px !important;
        padding-bottom: 16px !important;
        page-break-inside: auto !important;
        break-inside: auto !important;
      }

      .aula-card-header {
        border: 2px solid #000000 !important;
        box-shadow: none !important;
        margin-top: 18px !important;
        margin-bottom: 14px !important;
        padding: 12px 16px !important;
        page-break-inside: avoid !important;
        break-inside: avoid !important;
        page-break-after: avoid !important;
        break-after: avoid !important;
      }

      .aula-titulo {
        font-size: 13pt !important;
      }

      .section-title {
        border: 1px solid #000000 !important;
        box-shadow: none !important;
        font-size: 10pt !important;
        padding: 3px 8px !important;
        margin: 14px 0 8px 0 !important;
        page-break-after: avoid !important;
        break-after: avoid !important;
        page-break-inside: avoid !important;
        break-inside: avoid !important;
      }

      /* Parágrafos: fluidez inteligente sem linhas órfãs/viúvas */
      p, .paragraph {
        orphans: 3 !important;
        widows: 3 !important;
        margin-bottom: 10px !important;
        page-break-inside: auto !important;
        break-inside: auto !important;
        text-align: justify !important;
      }

      li {
        orphans: 2 !important;
        widows: 2 !important;
        page-break-inside: avoid !important;
        break-inside: avoid !important;
      }

      .inline-code {
        background: #f1f5f9 !important;
        border: 1px solid #cbd5e1 !important;
        color: #0f172a !important;
        font-size: 8pt !important;
        padding: 1px 4px !important;
        page-break-inside: avoid !important;
        break-inside: avoid !important;
      }
      .inline-code-tag { background: #cffafe !important; color: #0e7490 !important; border: 1px solid #a5f3fc !important; }
      .inline-code-kw { background: #fef08a !important; color: #854d0e !important; border: 1px solid #fde047 !important; }
      .inline-code-fn { background: #bbf7d0 !important; color: #14532d !important; border: 1px solid #86efac !important; }
      .inline-code-builtin { background: #bae6fd !important; color: #0369a1 !important; border: 1px solid #7dd3fc !important; }
      .inline-code-prop { background: #e0e7ff !important; color: #3730a3 !important; border: 1px solid #c7d2fe !important; }
      .inline-code-cmd { background: #fed7aa !important; color: #9a3412 !important; border: 1px solid #fdba74 !important; }

      /* Realce sintático em impressão de alto contraste */
      .hl-keyword { background: #fef08a !important; color: #713f12 !important; font-weight: 800 !important; -webkit-print-color-adjust: exact !important; }
      .hl-builtin { background: #bae6fd !important; color: #0369a1 !important; font-weight: 800 !important; -webkit-print-color-adjust: exact !important; }
      .hl-var { background: #fed7aa !important; color: #9a3412 !important; font-weight: 800 !important; -webkit-print-color-adjust: exact !important; }
      .hl-function { background: #bbf7d0 !important; color: #14532d !important; font-weight: 800 !important; -webkit-print-color-adjust: exact !important; }
      .hl-key { background: #ddd6fe !important; color: #5b21b6 !important; font-weight: 800 !important; -webkit-print-color-adjust: exact !important; }
      .hl-prop { background: #e0e7ff !important; color: #3730a3 !important; font-weight: 700 !important; -webkit-print-color-adjust: exact !important; }
      .hl-number { background: #fce7f3 !important; color: #9d174d !important; font-weight: 800 !important; -webkit-print-color-adjust: exact !important; }
      .hl-string { background: transparent !important; color: #b91c1c !important; font-weight: 700 !important; }
      .hl-comment { background: #f1f5f9 !important; color: #475569 !important; font-style: italic !important; }

      .termo-tag { background: #fef08a !important; color: #713f12 !important; border: 1px solid #ca8a04 !important; font-weight: 800 !important; }
      .exemplo-tag { background: #cffafe !important; color: #0e7490 !important; border: 1px solid #06b6d4 !important; font-weight: 700 !important; }

      /* Bloco de Código: preserva integridade sem vazar das margens */
      .code-container {
        border: 2px solid #000000 !important;
        box-shadow: none !important;
        margin: 12px 0 !important;
        page-break-inside: avoid !important;
        break-inside: avoid !important;
      }

      pre {
        padding: 10px 12px !important;
        overflow: visible !important;
        white-space: pre-wrap !important;
        word-break: break-word !important;
        font-size: 8pt !important;
        line-height: 1.35 !important;
      }

      /* Tabela de Termos: thead repete automaticamente caso quebre de folha */
      .termo-tabela {
        border: 2px solid #000000 !important;
        box-shadow: none !important;
        page-break-inside: auto !important;
        break-inside: auto !important;
      }

      .termo-tabela thead {
        display: table-header-group !important;
      }

      .termo-tabela tr {
        page-break-inside: avoid !important;
        break-inside: avoid !important;
      }

      .termo-tabela th, .termo-tabela td {
        border: 1px solid #000000 !important;
        padding: 6px 8px !important;
        font-size: 8pt !important;
      }

      .aula-footer-divider {
        border-bottom: 2px dashed #000000 !important;
        margin: 24px 0 14px 0 !important;
        page-break-after: auto !important;
        break-after: auto !important;
      }

      /* Bibliografia em Impressão: preserva quebra limpa e contraste */
      .bibliografia-section {
        page-break-before: auto !important;
        break-before: auto !important;
      }

      .biblio-url {
        color: #000000 !important;
        text-decoration: underline !important;
        font-size: 7.5pt !important;
        word-break: break-all !important;
        overflow-wrap: break-word !important;
      }

      .ref-card {
        border: 1px solid #000000 !important;
        page-break-inside: avoid !important;
        break-inside: avoid !important;
      }

      .fonte-item {
        border: 1px solid #000000 !important;
        page-break-inside: avoid !important;
        break-inside: avoid !important;
      }
    }

    @media screen and (max-width: 720px) {
      .no-print-bar {
        padding: 10px 12px;
        gap: 8px;
      }

      .no-print-bar-brand {
        font-size: 8.5pt;
      }

      .no-print-bar-actions {
        width: 100%;
        flex-direction: column;
        align-items: stretch;
        gap: 8px;
      }

      .select-aula,
      .btn-print {
        width: 100%;
        max-width: 100%;
        font-size: 9pt;
      }

      .apostila-container {
        width: calc(100% - 16px);
        max-width: calc(100% - 16px);
        margin: 12px auto;
        padding: 16px 12px;
        border-width: 2px;
        box-shadow: 4px 4px 0 var(--color-graphite);
      }

      .capa-apostila {
        padding: 18px 12px;
        margin-bottom: 20px;
        box-shadow: 4px 4px 0 var(--color-graphite);
      }

      .capa-titulo {
        font-size: clamp(1.1rem, 4.7vw, 18pt);
      }

      .aula-card-header {
        padding: 12px;
      }

      .aula-badge-container {
        flex-wrap: wrap;
      }

      .aula-titulo,
      .consolidacao-titulo,
      .bibliografia-titulo {
        font-size: clamp(0.95rem, 4.3vw, 14pt);
        overflow-wrap: anywhere;
      }

      .consolidacao-section,
      .bibliografia-section,
      .section-block {
        padding: 14px 12px !important;
      }

      .code-header {
        flex-wrap: wrap;
        gap: 6px;
      }

      .termo-tabela th,
      .termo-tabela td {
        padding: 6px 8px;
        font-size: 8pt;
        overflow-wrap: anywhere;
        word-break: break-word;
      }

      .termo-tabela {
        table-layout: fixed;
        width: 100%;
      }

      .termo-tag,
      .exemplo-tag,
      .inline-code,
      .section-title,
      .modulo-badge,
      .aula-num-badge {
        max-width: 100%;
        overflow-wrap: anywhere;
        word-break: break-word;
      }

      .apostila-container,
      .aula-card,
      .section-block,
      .section-content,
      .code-container,
      .table-responsive {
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
      <span><strong style="color:var(--color-yellow);">${escapeHtml(obterAutorApostila())}</strong> // Apostila Master: Desenvolvimento JavaScript</span>
    </div>
    <div class="no-print-bar-actions">
      <select class="select-aula" onchange="irParaAula(this.value)">
        <option value="">Ir para uma aula...</option>
        ${navItemsHtml}
        <option value="bibliografia">📚 Bibliografia & Slides Oficiais</option>
      </select>
      <button class="btn-print" onclick="window.print()">
        [ IMPRIMIR / PDF ]
      </button>
    </div>
  </div>

  <main class="apostila-container">
    <header class="capa-apostila">
      <div class="capa-instituicao">CESAR School</div>
      <h1 class="capa-titulo">Apostila Master: Desenvolvimento JavaScript</h1>
      <p class="capa-autor">Curadoria & Desenvolvimento: <strong>${escapeHtml(obterAutorApostila())}</strong></p>
    </header>

    <!-- Consolidação Curricular e Direitos do CESAR -->
    <section class="consolidacao-section">
      <div class="consolidacao-header">
        <span class="icon">📋</span>
        <h2 class="consolidacao-titulo">Consolidação Curricular & Resumo Geral do Curso (60 Aulas)</h2>
      </div>
      <p class="consolidacao-intro">
        O currículo de <strong>Desenvolvimento JavaScript</strong> da <strong>CESAR School</strong> (Grupo CESAR) organiza a formação dos estudantes em uma progressão contínua de 60 aulas estruturadas em 9 módulos de excelência pedagógica:
      </p>
      <div class="modulos-resumo-grid">
        <div class="modulo-resumo-card">
          <h4>Módulo 1: Fundamentos & Decisão (Aulas 01 a 05)</h4>
          <p>Motor V8, variáveis imutáveis (<code>const</code>) e reatribuíveis (<code>let</code>), operadores aritméticos/lógicos, condicionais (<code>if/else</code>, <code>switch</code>) e ternários.</p>
        </div>
        <div class="modulo-resumo-card">
          <h4>Módulo 2: Estruturas de Repetição (Aulas 06 a 10)</h4>
          <p>Laços <code>while</code>, <code>do-while</code> e <code>for</code>, acumuladores, contadores, sentinelas e controle de fluxo com <code>break</code> e <code>continue</code>.</p>
        </div>
        <div class="modulo-resumo-card">
          <h4>Módulo 3: Funções & Modularização (Aulas 11 a 15)</h4>
          <p>Funções com retorno, parâmetros opcionais, expressões de função, Arrow Functions, escopo de bloco e closures léxicos.</p>
        </div>
        <div class="modulo-resumo-card">
          <h4>Módulo 4: Manipulação da DOM (Aulas 16 a 25)</h4>
          <p>Árvore DOM, seletores modernos (<code>querySelector</code>), eventos (<code>addEventListener</code>), delegação e estilização dinâmica via <code>classList</code>.</p>
        </div>
        <div class="modulo-resumo-card">
          <h4>Módulo 5: Arrays & Programação Funcional (Aulas 26 a 35)</h4>
          <p>Coleções, imutabilidade e métodos funcionais de alta ordem: <code>map</code>, <code>filter</code>, <code>reduce</code>, <code>find</code>, <code>some</code>, <code>every</code> e <code>flat</code>.</p>
        </div>
        <div class="modulo-resumo-card">
          <h4>Módulo 6: Objetos, JSON & Desestruturação (Aulas 36 a 45)</h4>
          <p>Estruturas chave-valor, operadores Rest e Spread (<code>...</code>), desestruturação moderna e serialização com a API nativa <code>JSON</code>.</p>
        </div>
        <div class="modulo-resumo-card">
          <h4>Módulo 7: Assincronismo & APIs REST (Aulas 46 a 50)</h4>
          <p>Event Loop, Call Stack, Microtasks, Promises encadeadas, sintaxe <code>async/await</code> e requisições HTTP assíncronas com <code>fetch()</code>.</p>
        </div>
        <div class="modulo-resumo-card">
          <h4>Módulo 8: Programação Orientada a Objetos (Aulas 51 a 55)</h4>
          <p>Classes ES6+, métodos construtores, encapsulamento com campos privados (<code>#</code>), getters/setters, herança com <code>extends</code> e polimorfismo.</p>
        </div>
        <div class="modulo-resumo-card">
          <h4>Módulo 9: Arquitetura & ES Modules (Aulas 56 a 60)</h4>
          <p>Sistemas de módulos nativos (<code>import</code>/<code>export</code>), tratamento de exceções com <code>try/catch/finally</code>, Clean Code e depuração no DevTools.</p>
        </div>
      </div>
      <div class="direitos-box">
        <strong>⚖️ Aviso de Direitos Reservados e Propriedade Pedagógica:</strong>
        Todos os direitos pedagógicos, ementas, formulações de exercícios e desafios curriculares pertencem exclusivamente ao <strong>CESAR School</strong> (Grupo CESAR, Recife/PE). Consolidação didática, desenvolvimentos práticos, suíte de testes e curadoria pedagógica por <strong>${escapeHtml(obterAutorApostila())}</strong>.
      </div>
    </section>

    ${modulosHtml}

    ${secaoBibliografiaHtml}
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

function getCssLay() {
  const fs = require('fs');
  const path = require('path');
  const content = fs.readFileSync(path.join(__dirname, 'html_renderer.js'), 'utf8');
  const match = content.match(/<style>([\s\S]*?)<\/style>/);
  return match ? match[1] : '';
}

module.exports = { parseMarkdownBasic, renderApostilaHtml, escapeHtml, highlightJavaScript, getCssLay, obterAutorApostila };
