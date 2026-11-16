const fs = require('fs');
const path = require('path');
const csv = require('csv-parser');
const { PATHS } = require('./caminhos');
const { renderApostilaHtml, obterAutorApostila } = require('./html_renderer');
const { gerarSecaoBibliografiaMarkdown } = require('./slide_links_extractor');

// Importando todos os módulos curriculares das 60 aulas
const m1 = require('./apostila_data_m1');
const m2 = require('./apostila_data_m2');
const m3 = require('./apostila_data_m3');
const m4_p1 = require('./apostila_data_m4_part1');
const m4_p2 = require('./apostila_data_m4_part2');
const m5 = require('./apostila_data_m5');
const m6 = require('./apostila_data_m6');
const m7 = require('./apostila_data_m7');
const m8 = require('./apostila_data_m8');
const m9 = require('./apostila_data_m9');

const todasAulasDados = [
  ...m1,
  ...m2,
  ...m3,
  ...m4_p1,
  ...m4_p2,
  ...m5,
  ...m6,
  ...m7,
  ...m8,
  ...m9
];

function lerCsvLinks(caminhoCsv) {
  return new Promise((resolve, reject) => {
    const mapa = {};
    if (!fs.existsSync(caminhoCsv)) return resolve(mapa);

    fs.createReadStream(caminhoCsv)
      .pipe(csv())
      .on('data', (row) => {
        const aulaNome = row.AULA || row.AULAS || '';
        const match = aulaNome.match(/Aula\s*0*(\d+)/i);
        if (match) {
          const num = parseInt(match[1], 10);
          mapa[num] = {
            objeto: row['OBJETO DO CONHECIMENTO'] || row['OBJETO DE CONHECIMENTO'] || '',
            ementa: row['EMENTA'] || row['CONTEÚDOS'] || '',
            linkSlide: row['LINK DO SLIDE'] || '',
            linkDesafio: row['LINK DO DESAFIO'] || '',
            linkMiniprojeto: row['LINK DO MINIPROJETO'] || ''
          };
        }
      })
      .on('end', () => resolve(mapa))
      .on('error', reject);
  });
}

function gerarSlug(texto) {
  return texto
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

async function gerarMasterApostila() {
  console.log('======================================================');
  console.log('📖 INICIANDO COMPILAÇÃO DA APOSTILA MASTER JAVASCRIPT');
  console.log('======================================================');

  const caminhoCsvPrivado = path.join(PATHS.slidesPrivadosDir, 'slides_javascript.csv');
  const caminhoCsvJs = fs.existsSync(caminhoCsvPrivado)
    ? caminhoCsvPrivado
    : path.join(PATHS.dataDir, 'slides_javascript.csv');
  const mapaCsv = await lerCsvLinks(caminhoCsvJs);
  console.log(`[+] Metadados carregados do CSV: ${Object.keys(mapaCsv).length} aulas vinculadas.`);
  console.log(`[+] Total de aulas com conteúdo pedagógico completo: ${todasAulasDados.length} aulas.`);

  let md = '';

  // 1. Capa
  md += `# 📘 APOSTILA: DESENVOLVIMENTO JAVASCRIPT\n`;
  md += `## CESAR School\n\n`;
  md += `---\n\n`;

  // 1.1 Consolidação Curricular & Direitos Reservados ao CESAR
  md += `## 📋 Consolidação Curricular & Resumo Geral do Curso (60 Aulas)\n\n`;
  md += `O curso de **Desenvolvimento JavaScript** da **CESAR School** (Grupo CESAR) estrutura a formação dos estudantes através de uma trilha formativa prática e sólida de 60 aulas articuladas em 9 módulos estruturais:\n\n`;
  md += `1. **Módulo 1: Fundamentos de JavaScript, Representação de Dados e Estruturas de Decisão (Aulas 01 a 05)** — Ecossistema web, motor V8, tipagem de dados, variáveis \`const\` e \`let\`, operadores aritméticos, relacionais e lógicos, estruturas condicionais (\`if/else\`, \`switch-case\`) e operador ternário.\n`;
  md += `2. **Módulo 2: Estruturas de Repetição e Algoritmos de Iteração (Aulas 06 a 10)** — Laços de repetição (\`while\`, \`do-while\`, \`for\`), acumuladores, contadores, sentinelas, controle de fluxo com \`break\`/\`continue\` e lógica algorítmica iterativa.\n`;
  md += `3. **Módulo 3: Funções, Modularização e Escopo de Execução (Aulas 11 a 15)** — Modularização funcional, parâmetros, valores padrão, retorno (\`return\`), expressões de função anônimas, Arrow Functions modernas, escopo léxico e closures.\n`;
  md += `4. **Módulo 4: Manipulação da DOM e Interfaces Web Dinâmicas (Aulas 16 a 25)** — Arquitetura da árvore DOM, seletores (\`querySelector\`, \`querySelectorAll\`), manipulação de elementos e estilos (\`classList\`), propagação de eventos (\`addEventListener\`), delegação e renderização dinâmica.\n`;
  md += `5. **Módulo 5: Estruturas de Dados Avançadas — Arrays e Programação Funcional (Aulas 26 a 35)** — Manipulação de coleções, imutabilidade, métodos funcionais de alta ordem (\`map\`, \`filter\`, \`reduce\`, \`find\`, \`some\`, \`every\`, \`flat\`), matrizes multidimensionais e encadeamento funcional.\n`;
  md += `6. **Módulo 6: Objetos em JavaScript, JSON e Desestruturação (Aulas 36 a 45)** — Objetos literais chave-valor, operadores Spread e Rest (\`...\`), desestruturação (\`destructuring\`), serialização de dados com a API nativa \`JSON\` (\`stringify\`/\`parse\`) e cópia profunda.\n`;
  md += `7. **Módulo 7: Assincronismo, Ciclo de Eventos e Integração com APIs REST (Aulas 46 a 50)** — Pilha de execução (Call Stack), arquitetura do Event Loop, Microtask Queue, temporizadores, Promises (\`resolve\`/\`reject\`), sintaxe \`async/await\` e consumo de APIs com \`fetch()\` nativo.\n`;
  md += `8. **Módulo 8: Programação Orientada a Objetos (POO) em JavaScript Moderno (Aulas 51 a 55)** — Paradigma de classes ES6+, método construtor (\`constructor\`), encapsulamento e campos privados com \`#\`, métodos de acesso (\`get\`/\`set\`), herança com \`extends\` e polimorfismo.\n`;
  md += `9. **Módulo 9: Engenharia de Software, ES Modules e Qualidade de Código (Aulas 56 a 60)** — Módulos nativos (\`import\`/\`export\`), boas práticas de Clean Code, tratamento de exceções com \`try/catch/finally\`, erros customizados e depuração profissional no DevTools.\n\n`;
  md += `> ⚖️ **Aviso de Direitos Autorais e Propriedade Pedagógica:**\n`;
  md += `> Todos os direitos pedagógicos, ementas, formulações de exercícios originais e desafios de código pertencem exclusivamente à **CESAR School** (Grupo CESAR, Recife/PE). A presente obra pedagógica mestra foi consolidada e estruturada sob curadoria pedagógica de **${obterAutorApostila()}**, integrando fundamentação teórica minuciosa, contextualização discente, baterias completas de testes automatizados e tabelas didáticas de fixação.\n\n`;
  md += `---\n\n`;
  md += `## 🗺️ Sumário Geral do Curso\n\n`;

  // 2. Montagem do Sumário
  let moduloAtual = '';
  todasAulasDados.forEach((aulaInfo) => {
    if (aulaInfo.modulo !== moduloAtual) {
      moduloAtual = aulaInfo.modulo;
      md += `\n### 📂 ${moduloAtual}\n`;
    }
    const numPadded = aulaInfo.aula < 10 ? `0${aulaInfo.aula}` : `${aulaInfo.aula}`;
    const anchor = gerarSlug(`aula-${numPadded}-${aulaInfo.titulo}`);
    md += `- [Aula ${numPadded}: ${aulaInfo.titulo}](#${anchor})\n`;
  });

  md += `\n---\n\n`;

  // 3. Montagem do Conteúdo das 60 Aulas
  todasAulasDados.forEach((aulaInfo) => {
    const num = aulaInfo.aula;
    const numPadded = num < 10 ? `0${num}` : `${num}`;
    const meta = mapaCsv[num] || {};
    const ementaOficial = meta.ementa || aulaInfo.titulo;

    md += `## Aula ${numPadded}: ${aulaInfo.titulo}\n\n`;
    md += `**Módulo:** ${aulaInfo.modulo}  \n`;
    md += `**Ementa:** ${ementaOficial.replace(/\n/g, ' ')}  \n\n`;

    // Teoria
    md += `### 🎯 Fundamentação Teórica & Conceitos da Aula\n\n`;
    md += `${aulaInfo.teoria.trim()}\n\n`;

    // Exemplo Prático de Código
    md += `### 💻 Exemplo Prático de Código\n\n`;
    md += `${aulaInfo.exemploNarrativo.trim()}\n\n`;
    md += `\`\`\`javascript\n${aulaInfo.codigoExemplo.trim()}\n\`\`\`\n\n`;

    // Desafio Resolvido
    md += `${aulaInfo.desafioResolvido.trim()}\n\n`;

    // Tabela Glossário de Termos (com cabeçalho reforçado em negrito e ícones)
    md += `### 📊 Tabela de Termos e Conceitos Aprendidos na Aula ${numPadded}\n\n`;
    md += `| 📌 **TERMO / PALAVRA-CHAVE** | 📖 **DESCRIÇÃO DIDÁTICA E CONCEITO** | 💻 **EXEMPLO SINTÉTICO DE CÓDIGO** |\n`;
    md += `| :--- | :--- | :--- |\n`;
    aulaInfo.termos.forEach((t) => {
      md += `| \`${t.termo}\` | ${t.descricao} | \`${t.exemplo}\` |\n`;
    });
    md += `\n---\n\n`;
  });

  // 3.1 Montagem da Bibliografia e Catálogo de Slides do CESAR (Links Escritos e Clicáveis)
  const dirPrivado = path.join(PATHS.slidesPrivadosDir, 'slides', 'javascript', 'markdown');
  const dirDownloads = path.join(PATHS.root, 'downloads', 'slides', 'javascript', 'markdown');
  const dirSlidesJs = fs.existsSync(dirPrivado) ? dirPrivado : dirDownloads;
  const secaoBiblioMd = gerarSecaoBibliografiaMarkdown(dirSlidesJs, mapaCsv);
  md += secaoBiblioMd;
  md += `\n---\n\n`;

  // 4. Salvar Arquivos Markdown (.md)
  const caminhoMaster = path.join(PATHS.outputDir, 'Apostila_Master_JavaScript.md');
  const caminhoCompleta = path.join(PATHS.outputDir, 'Apostila_Completa_JavaScript.md');

  fs.writeFileSync(caminhoMaster, md, 'utf8');
  fs.writeFileSync(caminhoCompleta, md, 'utf8');
  fs.writeFileSync(PATHS.apostilaMd, md, 'utf8');

  // 5. Gerar e Salvar Versão HTML Especial para Impressão em PDF (2 Páginas por Folha / 2-Up)
  const htmlContent = renderApostilaHtml(todasAulasDados, mapaCsv);
  const caminhoHtml = path.join(PATHS.outputDir, 'Apostila_Master_JavaScript.html');

  fs.writeFileSync(caminhoHtml, htmlContent, 'utf8');

  console.log(`[+] ✅ Apostila Master salva em: ${caminhoMaster}`);
  console.log(`[+] ✅ Apostila Completa atualizada em: ${caminhoCompleta}`);
  console.log(`[+] ✅ Apostila HTML para Impressão 2-up salva em: ${caminhoHtml}`);
  console.log(`[+] Tamanho total gerado (MD): ${(Buffer.byteLength(md, 'utf8') / 1024).toFixed(1)} KB`);
  console.log(`[+] Tamanho total gerado (HTML): ${(Buffer.byteLength(htmlContent, 'utf8') / 1024).toFixed(1)} KB`);
  console.log('======================================================\n');

  return { caminhoMaster, caminhoCompleta, caminhoHtml, totalAulas: todasAulasDados.length };
}

if (require.main === module) {
  gerarMasterApostila().catch(console.error);
}

module.exports = { gerarMasterApostila };
