const fs = require('fs');
const path = require('path');

function limparUrl(urlRaw) {
  if (!urlRaw) return '';
  let url = urlRaw.trim()
    .replace(/\s+/g, '') // remove espaços ou quebras de linha no meio da url
    .replace(/[.,;:)\]]+$/, ''); // remove pontuação residual no fim

  try {
    const u = new URL(url);
    if (u.hostname.includes('alura.com.br')) {
      const paramsParaDeletar = [
        'utm_term', 'utm_campaign', 'utm_source', 'utm_medium',
        'hsa_acc', 'hsa_cam', 'hsa_grp', 'hsa_ad', 'hsa_src',
        'hsa_tgt', 'hsa_kw', 'hsa_mt', 'hsa_net', 'hsa_ver',
        'gad_source', 'gclid'
      ];
      paramsParaDeletar.forEach(p => u.searchParams.delete(p));
      url = u.toString();
    }
  } catch (e) {}

  return url;
}

function identificarFonte(url) {
  try {
    const host = new URL(url).hostname.replace(/^www\./, '');
    if (host.includes('developer.mozilla.org')) return 'MDN Web Docs';
    if (host.includes('alura.com.br')) return 'Alura Cursos & Artigos';
    if (host.includes('freecodecamp.org')) return 'freeCodeCamp';
    if (host.includes('javascript.info')) return 'The Modern JavaScript Tutorial';
    if (host.includes('30dayjavascript.js.org')) return '30 Days Of JavaScript';
    if (host.includes('codepen.io')) return 'CodePen (Exemplo Interativo)';
    if (host.includes('hcode.com.br')) return 'HCode Treinamentos';
    if (host.includes('devmedia.com.br')) return 'DevMedia';
    if (host.includes('geeksforgeeks.org')) return 'GeeksforGeeks';
    if (host.includes('w3schools.com')) return 'W3Schools';
    if (host.includes('danieldcs.com')) return 'Daniel Castro Dev';
    if (host.includes('rocketseat.com.br')) return 'Rocketseat Blog';
    if (host.includes('medium.com')) return 'Medium Publication';
    if (host.includes('dev.to')) return 'DEV Community';
    if (host.includes('prettier.io')) return 'Prettier Official Docs';
    if (host.includes('swagger.io')) return 'Swagger OpenAPI Documentation';
    if (host.includes('viacep.com.br')) return 'ViaCEP WebService REST';
    if (host.includes('pokeapi.co')) return 'PokéAPI REST v2';
    if (host.includes('locaweb.com.br')) return 'Locaweb Blog';
    if (host.includes('hashtagtreinamentos.com')) return 'Hashtag Treinamentos';
    if (host.includes('cesar.school')) return 'CESAR School';
    return host;
  } catch (e) {
    return 'Web';
  }
}

function extrairTituloDeUrl(url, contexto) {
  try {
    const u = new URL(url);
    const pathname = u.pathname.replace(/\/$/, '');
    const parts = pathname.split('/').filter(Boolean);
    const lastPart = parts[parts.length - 1] || '';
    
    if (lastPart) {
      let slug = decodeURIComponent(lastPart)
        .replace(/[-_]+/g, ' ')
        .replace(/\b(artigo|artigos|apostila|news|portuguese)\b/gi, '')
        .trim();
      if (slug.length > 3 && !slug.match(/^[a-z0-9]{20,}$/i)) {
        return slug.charAt(0).toUpperCase() + slug.slice(1);
      }
    }
  } catch (e) {}

  if (contexto && contexto.length > 4 && contexto.length < 90) {
    return contexto;
  }
  return 'Referência Técnica dos Slides';
}

function carregarMetadadosSlides(dirSlides) {
  const resultado = {
    catalogoSlides: [],
    referenciasSlides: [],
    referenciasPorCategoria: {
      mdn: [],
      alura: [],
      freecodecamp: [],
      tutoriais_livros: [],
      comunidade_br: [],
      ferramentas_apis: []
    }
  };

  if (!fs.existsSync(dirSlides)) return resultado;

  const files = fs.readdirSync(dirSlides).filter(f => f.endsWith('.md')).sort();
  const urlsVistas = new Set();

  files.forEach(file => {
    const filePath = path.join(dirSlides, file);
    const content = fs.readFileSync(filePath, 'utf8');

    const mAula = file.match(/Aula_0*(\d+)/i);
    const numAula = mAula ? parseInt(mAula[1], 10) : 0;

    let linkSlide = '';
    let linkDesafio = '';
    let linkMini = '';
    let ementa = '';

    const mSlide = content.match(/\*\*Link Original do Slide:\*\*\s*\[[^\]]+\]\((https?:\/\/[^\s\)]+)\)/);
    if (mSlide) linkSlide = mSlide[1];

    const mDesafio = content.match(/\*\*Link do Desafio:\*\*\s*\[[^\]]+\]\((https?:\/\/[^\s\)]+)\)/);
    if (mDesafio) linkDesafio = mDesafio[1];

    const mMini = content.match(/\*\*Link do Miniprojeto:\*\*\s*\[[^\]]+\]\((https?:\/\/[^\s\)]+)\)/);
    if (mMini) linkMini = mMini[1];

    const mEmenta = content.match(/\*\*Ementa:\*\*\s*([^\n\r]+)/);
    if (mEmenta) ementa = mEmenta[1].trim();

    resultado.catalogoSlides.push({
      aula: numAula,
      arquivo: file,
      ementa,
      linkSlide: limparUrl(linkSlide),
      linkDesafio: limparUrl(linkDesafio),
      linkMiniprojeto: limparUrl(linkMini)
    });

    const lines = content.split('\n');
    for (let i = 0; i < lines.length; i++) {
      const l = lines[i].trim();
      if (l.startsWith('http://') || l.startsWith('https://')) {
        let fullUrl = l;
        let j = i + 1;
        while (
          j < lines.length &&
          lines[j].trim() !== '' &&
          !lines[j].trim().startsWith('http') &&
          !lines[j].trim().startsWith('#') &&
          !lines[j].trim().startsWith('---') &&
          !lines[j].trim().startsWith('●') &&
          !lines[j].trim().startsWith('###') &&
          !lines[j].trim().includes('Referências') &&
          !lines[j].trim().includes('Alguma pergunta')
        ) {
          fullUrl += lines[j].trim();
          j++;
        }

        const urlLimpa = limparUrl(fullUrl);
        if (
          urlLimpa &&
          !urlsVistas.has(urlLimpa) &&
          !urlLimpa.includes('docs.google.com/presentation') &&
          !urlLimpa.includes('docs.google.com/document')
        ) {
          urlsVistas.add(urlLimpa);

          let contexto = '';
          for (let k = Math.max(0, i - 4); k < i; k++) {
            const linhaAnterior = lines[k].trim();
            if (
              linhaAnterior &&
              !linhaAnterior.startsWith('#') &&
              !linhaAnterior.startsWith('---') &&
              !linhaAnterior.startsWith('http') &&
              !linhaAnterior.includes('Referências')
            ) {
              contexto = linhaAnterior;
            }
          }

          const fonte = identificarFonte(urlLimpa);
          const titulo = extrairTituloDeUrl(urlLimpa, contexto);

          const item = {
            aula: numAula,
            url: urlLimpa,
            fonte,
            titulo
          };

          resultado.referenciasSlides.push(item);

          const host = (new URL(urlLimpa)).hostname.toLowerCase();
          if (host.includes('developer.mozilla.org')) {
            resultado.referenciasPorCategoria.mdn.push(item);
          } else if (host.includes('alura.com.br')) {
            resultado.referenciasPorCategoria.alura.push(item);
          } else if (host.includes('freecodecamp.org')) {
            resultado.referenciasPorCategoria.freecodecamp.push(item);
          } else if (host.includes('javascript.info') || host.includes('30dayjavascript.js.org')) {
            resultado.referenciasPorCategoria.tutoriais_livros.push(item);
          } else if (
            host.includes('codepen.io') ||
            host.includes('swagger.io') ||
            host.includes('viacep.com.br') ||
            host.includes('pokeapi.co') ||
            host.includes('prettier.io')
          ) {
            resultado.referenciasPorCategoria.ferramentas_apis.push(item);
          } else {
            resultado.referenciasPorCategoria.comunidade_br.push(item);
          }
        }
      }
    }
  });

  return resultado;
}

function gerarSecaoBibliografiaMarkdown(dirSlides, mapaCsv = {}) {
  const meta = carregarMetadadosSlides(dirSlides);
  let md = '';

  md += `## 📚 Bibliografia & Referências Oficiais dos Slides do CESAR\n\n`;
  md += `> ℹ️ **Nota de Diagramação e Acessibilidade:** Todos os links a seguir foram organizados com URLs completas escritas por extenso (para permitir a leitura no material impresso em papel A4) e simultaneamente estruturados como links hipertextuais clicáveis (para navegação direta no PDF digital).\n\n`;

  // 1. Fontes Canônicas
  md += `### 🌐 1. Fontes Canônicas e Padrões Oficiais da Linguagem\n\n`;
  md += `- **MDN Web Docs (Mozilla Developer Network)** — *JavaScript Reference & Web Technology Guides*. Documentação canônica oficial para desenvolvedores web mantida pela Fundação Mozilla.\n`;
  md += `  - Link Clicável e Escrito: [https://developer.mozilla.org/pt-BR/docs/Web/JavaScript](https://developer.mozilla.org/pt-BR/docs/Web/JavaScript)\n\n`;

  md += `- **ECMA International (TC39)** — *ECMAScript Language Specification (Standard ECMA-262)*. O padrão técnico internacional mantido pelo comitê TC39 que define a sintaxe e semântica de JavaScript.\n`;
  md += `  - Link Clicável e Escrito: [https://tc39.es/ecma262/](https://tc39.es/ecma262/)\n\n`;

  md += `- **Google V8 Team** — *V8 JavaScript Engine Architecture & JIT Optimization*. Documentação do compilador e máquina virtual V8 que executa o código no Google Chrome e Node.js.\n`;
  md += `  - Link Clicável e Escrito: [https://v8.dev/](https://v8.dev/)\n\n`;

  md += `- **WHATWG & W3C** — *DOM Standard & Living Specification*. Especificação técnica formal da árvore de objetos do documento (Document Object Model) e eventos web.\n`;
  md += `  - Link Clicável e Escrito: [https://dom.spec.whatwg.org/](https://dom.spec.whatwg.org/)\n\n`;

  md += `- **Chrome DevTools Guides (Google Developers)** — *Debug JavaScript, Performance & Memory Profiling Guides*. Guias oficiais de depuração, breakpoints e profiling de memória.\n`;
  md += `  - Link Clicável e Escrito: [https://developer.chrome.com/docs/devtools/](https://developer.chrome.com/docs/devtools/)\n\n`;

  // 2. Literatura e Tutoriais Fundamentais
  md += `### 📖 2. Literatura Fundamental e Tutoriais Canônicos\n\n`;
  md += `- **HAVERBEKE, Marijn** — *Eloquent JavaScript: A Modern Introduction to Programming (3ª Edição)*. No Starch Press, 2018. Clássico mundial sobre programação funcional e procedural.\n`;
  md += `  - Link Clicável e Escrito: [https://eloquentjavascript.net/](https://eloquentjavascript.net/)\n\n`;

  md += `- **SIMPSON, Kyle** — *You Don't Know JS Yet: Get Started, Scope & Closures, Objects & Classes*. O'Reilly Media / Leanpub. Tratado aprofundado sobre mecanismos internos da linguagem.\n`;
  md += `  - Link Clicável e Escrito: [https://github.com/getify/You-Dont-Know-JS](https://github.com/getify/You-Dont-Know-JS)\n\n`;

  md += `- **KANTOR, Ilya** — *The Modern JavaScript Tutorial*. Curso completo e aprofundado cobrindo do básico às Web APIs e assincronismo.\n`;
  md += `  - Link Clicável e Escrito: [https://javascript.info/](https://javascript.info/)\n\n`;

  md += `- **ASABENEH, Yetayeh** — *30 Days Of JavaScript*. Desafio e currículo prático de aprendizagem de JavaScript moderno passo a passo.\n`;
  md += `  - Link Clicável e Escrito: [https://30dayjavascript.js.org/](https://30dayjavascript.js.org/)\n\n`;

  // 3. Catálogo Oficial dos Slides das 60 Aulas da CESAR School
  md += `### 📂 3. Catálogo Oficial dos Slides & Atividades da CESAR School (Aulas 01 a 60)\n\n`;
  md += `Abaixo constam as apresentações oficiais em Google Slides, desafios práticos e miniprojetos associados a cada uma das 60 aulas:\n\n`;

  meta.catalogoSlides.forEach(c => {
    const numPadded = c.aula < 10 ? `0${c.aula}` : `${c.aula}`;
    const csvItem = mapaCsv[c.aula] || {};
    const ementa = c.ementa || csvItem.ementa || '';
    const linkSlide = c.linkSlide || csvItem.linkSlide || '';
    const linkDesafio = c.linkDesafio || csvItem.linkDesafio || '';
    const linkMini = c.linkMiniprojeto || csvItem.linkMiniprojeto || '';

    md += `#### 🎓 Aula ${numPadded}${ementa ? ` — *${ementa}*` : ''}\n`;
    if (linkSlide) {
      md += `- **Slide da Apresentação Oficial (CESAR):** [${linkSlide}](${linkSlide})\n`;
    }
    if (linkDesafio) {
      md += `- **Desafio Prático (Documento):** [${linkDesafio}](${linkDesafio})\n`;
    }
    if (linkMini) {
      md += `- **Miniprojeto Aplicado (Documento):** [${linkMini}](${linkMini})\n`;
    }
    md += `\n`;
  });

  // 4. Referências Extraídas dos Slides por Categoria
  md += `### 📑 4. Referências & Artigos Técnicos Extraídos dos Slides das 60 Aulas\n\n`;
  md += `A equipe pedagógica e os docentes da CESAR School fundamentaram os slides nas seguintes referências técnicas, artigos e tutoriais da indústria:\n\n`;

  // 4.1 MDN Web Docs nas Aulas
  if (meta.referenciasPorCategoria.mdn.length > 0) {
    md += `#### 🔹 A. Documentações Oficiais MDN Web Docs Citadas nos Slides\n\n`;
    meta.referenciasPorCategoria.mdn.forEach(r => {
      const numP = r.aula < 10 ? `0${r.aula}` : `${r.aula}`;
      md += `- **[Aula ${numP}] ${r.titulo}:** [${r.url}](${r.url})\n`;
    });
    md += `\n`;
  }

  // 4.2 Alura
  if (meta.referenciasPorCategoria.alura.length > 0) {
    md += `#### 🔹 B. Artigos e Apostilas da Alura Citados nos Slides\n\n`;
    meta.referenciasPorCategoria.alura.forEach(r => {
      const numP = r.aula < 10 ? `0${r.aula}` : `${r.aula}`;
      md += `- **[Aula ${numP}] ${r.titulo}:** [${r.url}](${r.url})\n`;
    });
    md += `\n`;
  }

  // 4.3 freeCodeCamp
  if (meta.referenciasPorCategoria.freecodecamp.length > 0) {
    md += `#### 🔹 C. Tutoriais e Manuais freeCodeCamp Citados nos Slides\n\n`;
    meta.referenciasPorCategoria.freecodecamp.forEach(r => {
      const numP = r.aula < 10 ? `0${r.aula}` : `${r.aula}`;
      md += `- **[Aula ${numP}] ${r.titulo}:** [${r.url}](${r.url})\n`;
    });
    md += `\n`;
  }

  // 4.4 Tutoriais e Livros Especializados (JavaScript.info e 30 Days of JS)
  if (meta.referenciasPorCategoria.tutoriais_livros.length > 0) {
    md += `#### 🔹 D. Guias do The Modern JavaScript Tutorial & 30 Days of JS Citados nos Slides\n\n`;
    meta.referenciasPorCategoria.tutoriais_livros.forEach(r => {
      const numP = r.aula < 10 ? `0${r.aula}` : `${r.aula}`;
      md += `- **[Aula ${numP}] ${r.titulo} (${r.fonte}):** [${r.url}](${r.url})\n`;
    });
    md += `\n`;
  }

  // 4.5 Comunidade Brasileira (Rocketseat, DevMedia, HCode, etc.)
  if (meta.referenciasPorCategoria.comunidade_br.length > 0) {
    md += `#### 🔹 E. Artigos e Tutoriais da Comunidade Técnica (DevMedia, Rocketseat, HCode, etc.)\n\n`;
    meta.referenciasPorCategoria.comunidade_br.forEach(r => {
      const numP = r.aula < 10 ? `0${r.aula}` : `${r.aula}`;
      md += `- **[Aula ${numP}] ${r.titulo} (${r.fonte}):** [${r.url}](${r.url})\n`;
    });
    md += `\n`;
  }

  // 4.6 Ferramentas, Playgrounds & APIs REST
  if (meta.referenciasPorCategoria.ferramentas_apis.length > 0) {
    md += `#### 🔹 F. Playgrounds Interativos, Ferramentas & APIs Públicas de Treinamento Citadas nos Slides\n\n`;
    meta.referenciasPorCategoria.ferramentas_apis.forEach(r => {
      const numP = r.aula < 10 ? `0${r.aula}` : `${r.aula}`;
      md += `- **[Aula ${numP}] ${r.titulo} (${r.fonte}):** [${r.url}](${r.url})\n`;
    });
    md += `\n`;
  }

  return md;
}

module.exports = {
  limparUrl,
  identificarFonte,
  extrairTituloDeUrl,
  carregarMetadadosSlides,
  gerarSecaoBibliografiaMarkdown
};


function gerarSecaoBibliografiaHtml(dirSlides, mapaCsv = {}) {
  const meta = carregarMetadadosSlides(dirSlides);
  let html = '';

  html += `
  <section class="bibliografia-section" id="bibliografia">
    <div class="bibliografia-header">
      <span class="icon">📚</span>
      <div>
        <h2 class="bibliografia-titulo">Bibliografia, Fontes Canônicas & Catálogo dos Slides Oficiais</h2>
        <p class="bibliografia-subtitulo" style="font-size: 8.5pt; color: #475569; margin-top: 4px;">
          Todos os links contêm URLs completas por extenso para leitura em papel A4 e são hiperlinks ativos para navegação digital.
        </p>
      </div>
    </div>

    <!-- 1. FONTES CANÔNICAS & ESPECIFICAÇÕES -->
    <div class="biblio-bloco">
      <h3 class="biblio-bloco-titulo">🌐 1. Fontes Canônicas & Padrões Oficiais da Linguagem</h3>
      <div class="fontes-canonicas-grid">
        <div class="fonte-item">
          <div class="fonte-item-topo">
            <span class="badge-fonte">Mozilla</span>
            <strong>MDN Web Docs (Mozilla Developer Network)</strong>
          </div>
          <p class="fonte-desc">Referência canônica oficial de JavaScript, Web APIs e manipulação da DOM.</p>
          <div class="fonte-link-box">
            <a href="https://developer.mozilla.org/pt-BR/docs/Web/JavaScript" target="_blank" class="biblio-url">https://developer.mozilla.org/pt-BR/docs/Web/JavaScript</a>
          </div>
        </div>

        <div class="fonte-item">
          <div class="fonte-item-topo">
            <span class="badge-fonte">TC39</span>
            <strong>ECMA International — Standard ECMA-262</strong>
          </div>
          <p class="fonte-desc">Especificação formal da linguagem ECMAScript mantida pelo comitê técnico TC39.</p>
          <div class="fonte-link-box">
            <a href="https://tc39.es/ecma262/" target="_blank" class="biblio-url">https://tc39.es/ecma262/</a>
          </div>
        </div>

        <div class="fonte-item">
          <div class="fonte-item-topo">
            <span class="badge-fonte">Google</span>
            <strong>Google V8 Engine Documentation</strong>
          </div>
          <p class="fonte-desc">Arquitetura de compilação JIT, Hidden Classes e otimizações de memória do runtime.</p>
          <div class="fonte-link-box">
            <a href="https://v8.dev/" target="_blank" class="biblio-url">https://v8.dev/</a>
          </div>
        </div>

        <div class="fonte-item">
          <div class="fonte-item-topo">
            <span class="badge-fonte">W3C / WHATWG</span>
            <strong>WHATWG DOM Standard</strong>
          </div>
          <p class="fonte-desc">Especificação técnica da árvore de objetos do documento (DOM) e eventos de interface.</p>
          <div class="fonte-link-box">
            <a href="https://dom.spec.whatwg.org/" target="_blank" class="biblio-url">https://dom.spec.whatwg.org/</a>
          </div>
        </div>

        <div class="fonte-item">
          <div class="fonte-item-topo">
            <span class="badge-fonte">DevTools</span>
            <strong>Chrome DevTools Guides</strong>
          </div>
          <p class="fonte-desc">Manuais de inspeção, depuração interativa de scripts e profiling de performance.</p>
          <div class="fonte-link-box">
            <a href="https://developer.chrome.com/docs/devtools/" target="_blank" class="biblio-url">https://developer.chrome.com/docs/devtools/</a>
          </div>
        </div>
      </div>
    </div>

    <!-- 2. LITERATURA TÉCNICA E TUTORIAIS CANÔNICOS -->
    <div class="biblio-bloco" style="margin-top: 24px;">
      <h3 class="biblio-bloco-titulo">📖 2. Literatura Fundamental & Manuais Técnicos</h3>
      <div class="fontes-canonicas-grid">
        <div class="fonte-item">
          <div class="fonte-item-topo">
            <span class="badge-fonte">Livro</span>
            <strong>Eloquent JavaScript (3ª Edição) — Marijn Haverbeke</strong>
          </div>
          <p class="fonte-desc">Introdução moderna à programação funcional, procedural e assíncrona.</p>
          <div class="fonte-link-box">
            <a href="https://eloquentjavascript.net/" target="_blank" class="biblio-url">https://eloquentjavascript.net/</a>
          </div>
        </div>

        <div class="fonte-item">
          <div class="fonte-item-topo">
            <span class="badge-fonte">Livro</span>
            <strong>You Don't Know JS Yet (YDKJS) — Kyle Simpson</strong>
          </div>
          <p class="fonte-desc">Tratado profundo sobre closures, escopo léxico, objetos, prototypes e tipos.</p>
          <div class="fonte-link-box">
            <a href="https://github.com/getify/You-Dont-Know-JS" target="_blank" class="biblio-url">https://github.com/getify/You-Dont-Know-JS</a>
          </div>
        </div>

        <div class="fonte-item">
          <div class="fonte-item-topo">
            <span class="badge-fonte">Tutorial</span>
            <strong>The Modern JavaScript Tutorial — Ilya Kantor</strong>
          </div>
          <p class="fonte-desc">Referência exaustiva de JavaScript do zero aos conceitos avançados.</p>
          <div class="fonte-link-box">
            <a href="https://javascript.info/" target="_blank" class="biblio-url">https://javascript.info/</a>
          </div>
        </div>

        <div class="fonte-item">
          <div class="fonte-item-topo">
            <span class="badge-fonte">Currículo</span>
            <strong>30 Days Of JavaScript — Yetayeh Asabeneh</strong>
          </div>
          <p class="fonte-desc">Desafio curricular progressivo para consolidação de programação moderna.</p>
          <div class="fonte-link-box">
            <a href="https://30dayjavascript.js.org/" target="_blank" class="biblio-url">https://30dayjavascript.js.org/</a>
          </div>
        </div>
      </div>
    </div>

    <!-- 3. CATÁLOGO OFICIAL DOS SLIDES & ATIVIDADES DO CESAR -->
    <div class="biblio-bloco" style="margin-top: 28px;">
      <h3 class="biblio-bloco-titulo">📂 3. Catálogo Oficial dos Slides & Atividades da CESAR School (Aulas 01 a 60)</h3>
      <p style="font-size: 8.5pt; color: #64748b; margin-bottom: 12px;">
        Apresentações oficiais no Google Slides, enunciados práticos de desafios e miniprojetos aplicados:
      </p>

      <div class="table-responsive">
        <table class="termo-tabela links-slides-tabela">
          <thead>
            <tr>
              <th style="width: 10%;">🎓 AULA</th>
              <th style="width: 32%;">📖 EMENTA / CONTEÚDO</th>
              <th style="width: 58%;">🔗 LINKS DIRETOS (ESCRITOS & CLICÁVEIS)</th>
            </tr>
          </thead>
          <tbody>
  `;

  meta.catalogoSlides.forEach(c => {
    const numP = c.aula < 10 ? `0${c.aula}` : `${c.aula}`;
    const csvItem = mapaCsv[c.aula] || {};
    const ementa = c.ementa || csvItem.ementa || 'Conteúdo oficial do currículo CESAR';
    const linkSlide = c.linkSlide || csvItem.linkSlide || '';
    const linkDesafio = c.linkDesafio || csvItem.linkDesafio || '';
    const linkMini = c.linkMiniprojeto || csvItem.linkMiniprojeto || '';

    html += `
      <tr>
        <td class="td-aula-num" style="vertical-align: top;"><strong>Aula ${numP}</strong></td>
        <td style="vertical-align: top; font-size: 8.5pt;">${ementa}</td>
        <td style="vertical-align: top; font-size: 8pt; line-height: 1.45;">
          ${linkSlide ? `<div><strong>🖥️ Slide CESAR:</strong> <a href="${linkSlide}" target="_blank" class="biblio-url">${linkSlide}</a></div>` : ''}
          ${linkDesafio ? `<div style="margin-top: 3px;"><strong>📝 Desafio:</strong> <a href="${linkDesafio}" target="_blank" class="biblio-url">${linkDesafio}</a></div>` : ''}
          ${linkMini ? `<div style="margin-top: 3px;"><strong>🚀 Miniprojeto:</strong> <a href="${linkMini}" target="_blank" class="biblio-url">${linkMini}</a></div>` : ''}
        </td>
      </tr>
    `;
  });

  html += `
          </tbody>
        </table>
      </div>
    </div>

    <!-- 4. REFERÊNCIAS TÉCNICAS EXTRAÍDAS DOS SLIDES -->
    <div class="biblio-bloco" style="margin-top: 28px;">
      <h3 class="biblio-bloco-titulo">📑 4. Referências & Artigos Técnicos Extraídos Diretamente dos Slides das 60 Aulas</h3>
      <p style="font-size: 8.5pt; color: #64748b; margin-bottom: 16px;">
        Compilação das leituras complementares, documentações e tutoriais citados pelos professores nos slides originais:
      </p>

      <!-- 4.1 MDN nos Slides -->
      ${meta.referenciasPorCategoria.mdn.length > 0 ? `
        <div class="subsecao-refs">
          <h4 class="subsecao-refs-titulo">🔹 Documentações MDN Web Docs Citadas nos Slides</h4>
          <div class="refs-items-grid">
            ${meta.referenciasPorCategoria.mdn.map(r => `
              <div class="ref-card">
                <div class="ref-card-header">
                  <span class="badge-aula">Aula ${r.aula < 10 ? '0' + r.aula : r.aula}</span>
                  <span class="badge-fonte">MDN</span>
                </div>
                <div class="ref-card-titulo">${r.titulo}</div>
                <div class="ref-card-link"><a href="${r.url}" target="_blank" class="biblio-url">${r.url}</a></div>
              </div>
            `).join('')}
          </div>
        </div>
      ` : ''}

      <!-- 4.2 Alura nos Slides -->
      ${meta.referenciasPorCategoria.alura.length > 0 ? `
        <div class="subsecao-refs" style="margin-top: 20px;">
          <h4 class="subsecao-refs-titulo">🔹 Artigos e Apostilas da Alura Citados nos Slides</h4>
          <div class="refs-items-grid">
            ${meta.referenciasPorCategoria.alura.map(r => `
              <div class="ref-card">
                <div class="ref-card-header">
                  <span class="badge-aula">Aula ${r.aula < 10 ? '0' + r.aula : r.aula}</span>
                  <span class="badge-fonte">Alura</span>
                </div>
                <div class="ref-card-titulo">${r.titulo}</div>
                <div class="ref-card-link"><a href="${r.url}" target="_blank" class="biblio-url">${r.url}</a></div>
              </div>
            `).join('')}
          </div>
        </div>
      ` : ''}

      <!-- 4.3 freeCodeCamp nos Slides -->
      ${meta.referenciasPorCategoria.freecodecamp.length > 0 ? `
        <div class="subsecao-refs" style="margin-top: 20px;">
          <h4 class="subsecao-refs-titulo">🔹 Manuais freeCodeCamp Citados nos Slides</h4>
          <div class="refs-items-grid">
            ${meta.referenciasPorCategoria.freecodecamp.map(r => `
              <div class="ref-card">
                <div class="ref-card-header">
                  <span class="badge-aula">Aula ${r.aula < 10 ? '0' + r.aula : r.aula}</span>
                  <span class="badge-fonte">freeCodeCamp</span>
                </div>
                <div class="ref-card-titulo">${r.titulo}</div>
                <div class="ref-card-link"><a href="${r.url}" target="_blank" class="biblio-url">${r.url}</a></div>
              </div>
            `).join('')}
          </div>
        </div>
      ` : ''}

      <!-- 4.4 Livros e Tutoriais Especializados nos Slides -->
      ${meta.referenciasPorCategoria.tutoriais_livros.length > 0 ? `
        <div class="subsecao-refs" style="margin-top: 20px;">
          <h4 class="subsecao-refs-titulo">🔹 Tutoriais Especializados (JavaScript.info & 30 Days of JS) Citados nos Slides</h4>
          <div class="refs-items-grid">
            ${meta.referenciasPorCategoria.tutoriais_livros.map(r => `
              <div class="ref-card">
                <div class="ref-card-header">
                  <span class="badge-aula">Aula ${r.aula < 10 ? '0' + r.aula : r.aula}</span>
                  <span class="badge-fonte">${r.fonte}</span>
                </div>
                <div class="ref-card-titulo">${r.titulo}</div>
                <div class="ref-card-link"><a href="${r.url}" target="_blank" class="biblio-url">${r.url}</a></div>
              </div>
            `).join('')}
          </div>
        </div>
      ` : ''}

      <!-- 4.5 Comunidade Brasileira nos Slides -->
      ${meta.referenciasPorCategoria.comunidade_br.length > 0 ? `
        <div class="subsecao-refs" style="margin-top: 20px;">
          <h4 class="subsecao-refs-titulo">🔹 Artigos da Comunidade Técnica (DevMedia, Rocketseat, HCode, W3Schools, etc.)</h4>
          <div class="refs-items-grid">
            ${meta.referenciasPorCategoria.comunidade_br.map(r => `
              <div class="ref-card">
                <div class="ref-card-header">
                  <span class="badge-aula">Aula ${r.aula < 10 ? '0' + r.aula : r.aula}</span>
                  <span class="badge-fonte">${r.fonte}</span>
                </div>
                <div class="ref-card-titulo">${r.titulo}</div>
                <div class="ref-card-link"><a href="${r.url}" target="_blank" class="biblio-url">${r.url}</a></div>
              </div>
            `).join('')}
          </div>
        </div>
      ` : ''}

      <!-- 4.6 Ferramentas, Playgrounds & APIs REST -->
      ${meta.referenciasPorCategoria.ferramentas_apis.length > 0 ? `
        <div class="subsecao-refs" style="margin-top: 20px;">
          <h4 class="subsecao-refs-titulo">🔹 Ferramentas, Playgrounds & APIs REST de Treinamento Citadas nos Slides</h4>
          <div class="refs-items-grid">
            ${meta.referenciasPorCategoria.ferramentas_apis.map(r => `
              <div class="ref-card">
                <div class="ref-card-header">
                  <span class="badge-aula">Aula ${r.aula < 10 ? '0' + r.aula : r.aula}</span>
                  <span class="badge-fonte">${r.fonte}</span>
                </div>
                <div class="ref-card-titulo">${r.titulo}</div>
                <div class="ref-card-link"><a href="${r.url}" target="_blank" class="biblio-url">${r.url}</a></div>
              </div>
            `).join('')}
          </div>
        </div>
      ` : ''}

    </div>
  </section>
  `;

  return html;
}

module.exports = {
  limparUrl,
  identificarFonte,
  extrairTituloDeUrl,
  carregarMetadadosSlides,
  gerarSecaoBibliografiaMarkdown,
  gerarSecaoBibliografiaHtml
};
