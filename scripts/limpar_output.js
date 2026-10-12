/**
 * Apaga todo o conteúdo de output/ (apostilas, PDFs e relatórios gerados).
 * Mantém a pasta e o arquivo .gitkeep, para que output/ exista num clone novo.
 * Execução: npm run limpar:output
 */
const fs = require('fs');
const path = require('path');

const outputDir = path.resolve(__dirname, '..', 'output');

if (!fs.existsSync(outputDir)) {
  fs.mkdirSync(outputDir, { recursive: true });
  console.log('[+] output/ criada (não existia).');
  process.exit(0);
}

const removidos = [];
for (const nome of fs.readdirSync(outputDir)) {
  if (nome === '.gitkeep') continue;
  fs.rmSync(path.join(outputDir, nome), { recursive: true, force: true });
  removidos.push(nome);
}

console.log(`[-] ${removidos.length} item(ns) removido(s) de output/`);
removidos.forEach(nome => console.log(`    - ${nome}`));
console.log('[+] output/ limpa. Mantidos: .gitkeep');
