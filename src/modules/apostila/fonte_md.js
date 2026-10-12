const fs = require('fs');

/**
 * Formato da fonte em Markdown das apostilas de jogos.
 *
 * Cada aula começa em <!-- @aula-inicio --> e cada campo começa em <!-- @campo -->
 * (texto puro) ou <!-- @campo:json --> (JSON, para números e listas).
 * Os comentários são invisíveis no Markdown renderizado e permitem reconstruir
 * exatamente o objeto da aula. O texto entre um marcador e o próximo é o valor do campo.
 */
const MARCADOR_AULA = '<!-- @aula-inicio -->';
const SEPARADOR_CAMPO = '\n\n';

function escreverFonte(aulas, cabecalho) {
  const partes = [cabecalho.trimEnd() + '\n\n'];
  for (const aula of aulas) {
    partes.push(`${MARCADOR_AULA}\n`);
    partes.push(`## Aula ${aula.aula} · ${aula.titulo}\n\n`);
    for (const [campo, valor] of Object.entries(aula)) {
      if (typeof valor === 'string') {
        partes.push(`<!-- @${campo} -->\n${valor}${SEPARADOR_CAMPO}`);
      } else {
        partes.push(`<!-- @${campo}:json -->\n${JSON.stringify(valor, null, 2)}${SEPARADOR_CAMPO}`);
      }
    }
  }
  return partes.join('');
}

function lerAulasDaFonte(caminho) {
  const texto = fs.readFileSync(caminho, 'utf8');
  const blocos = texto.split(MARCADOR_AULA + '\n').slice(1);
  return blocos.map(bloco => {
    const aula = {};
    // Com grupos de captura, split devolve: [antes, campo, json?, corpo, campo, json?, corpo, ...]
    const partes = bloco.split(/^<!-- @([A-Za-z0-9_]+)(:json)? -->\n/m);
    for (let i = 1; i < partes.length; i += 3) {
      const campo = partes[i];
      const ehJson = Boolean(partes[i + 1]);
      const valor = partes[i + 2].slice(0, -SEPARADOR_CAMPO.length);
      aula[campo] = ehJson ? JSON.parse(valor) : valor;
    }
    return aula;
  });
}

module.exports = { escreverFonte, lerAulasDaFonte };
