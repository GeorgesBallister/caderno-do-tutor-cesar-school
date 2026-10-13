// Gera dashboard/js/humaaans-sprite.js: um sprite SVG com as 18 cabeças do kit Humaaans, embutido em JS.
// Pele e cabelo viram variáveis CSS (--hm-skin, --hm-hair), então um só sprite serve todos os avatares.
// Fica em JS (e não em .svg externo) porque variáveis CSS não atravessam <use> de arquivo externo
// e o sprite precisa existir antes de o primeiro avatar ser desenhado.
const fs = require('fs');
const path = require('path');

const raiz = path.join(__dirname, '..', 'dashboard');
const origem = path.join(raiz, 'assets', 'humaaans', 'cabelo');

const symbols = fs.readdirSync(origem).filter(f => f.endsWith('.svg')).sort().map(arquivo => {
    const svg = fs.readFileSync(path.join(origem, arquivo), 'utf8');
    const miolo = svg.match(/<g id="Head\/Front[^>]*>([\s\S]*)<\/g>\s*<\/svg>/);
    if (!miolo) throw new Error(`Formato inesperado em ${arquivo}`);
    const nome = arquivo.replace('.svg', '');
    const defs = (svg.match(/<defs>([\s\S]*?)<\/defs>/) || [null, ''])[1];

    const corpo = (defs ? `<defs>${defs}</defs>` : '') + miolo[1]
        .replace(/fill="#B28B67"/gi, 'style="fill:var(--hm-skin,#B28B67)"')
        .replace(/fill="#191847"/gi, 'style="fill:var(--hm-hair,#191847)"');

    // Hijabs e turbantes usam <defs>, <mask> e <use>: os ids ganham o nome da cabeça para não colidirem no sprite
    const prefixado = corpo
        .replace(/\sid="([^"]*)"/g, (_, id) => ` id="${nome}-${id.replace(/[^\w-]/g, '')}"`)
        .replace(/(?:xlink:)?href="#([^"]*)"/g, (_, id) => `href="#${nome}-${id.replace(/[^\w-]/g, '')}"`)
        .replace(/\s+/g, ' ');

    return `<symbol id="h-${nome}" viewBox="26 8 88 84"><g fill="none" fill-rule="evenodd">${prefixado}</g></symbol>`;
});

const svg = `<svg xmlns="http://www.w3.org/2000/svg">${symbols.join('')}</svg>`;
const saida = `// Arquivo gerado por scripts/gerar_sprite_avatares.js: não edite à mão.\nwindow.HM_SPRITE = ${JSON.stringify(svg)};\n`;
fs.writeFileSync(path.join(raiz, 'js', 'humaaans-sprite.js'), saida);
console.log(`humaaans-sprite.js gerado com ${symbols.length} cabeças (${(saida.length / 1024).toFixed(1)} KB)`);
