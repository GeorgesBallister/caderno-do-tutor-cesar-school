// Módulo 8: Manipulação Avançada de Dados (Aulas 48 a 56)

module.exports = [
  {
    aula: 48,
    modulo: "Módulo 8: Manipulação Avançada de Dados",
    titulo: "Strings: Busca, Verificação e Substituição",
    teoria: `Em JavaScript, as strings são sequências indexadas de caracteres imutáveis. Para localizar trechos, inspecionar prefixos/sufixos ou substituir termos, o ecossistema oferece métodos especializados:

### 1. Métodos de Verificação Booleana:
- \`str.includes(termo)\`: Retorna \`true\` se o termo estiver contido na string (case-sensitive).
- \`str.startsWith(prefixo)\`: Verifica se a string inicia com o prefixo informado.
- \`str.endsWith(sufixo)\`: Verifica se a string termina com o sufixo (ótimo para extensões de arquivo como \`".pdf"\`).

### 2. Métodos de Posicionamento e Corte:
- \`str.indexOf(termo)\`: Retorna o primeiro índice numérico onde o termo começa (ou \`-1\` se ausente).
- \`str.lastIndexOf(termo)\`: Retorna a última ocorrência do termo.
- \`str.slice(inicio, fim)\`: Extrai e retorna uma fatia da string (suporta índices negativos para contar do final).

### 3. Métodos de Substituição:
- \`str.replace(antigo, novo)\`: Substitui apenas a primeira ocorrência encontrada.
- \`str.replaceAll(antigo, novo)\`: Introduzido no ES2021, substitui **todas** as ocorrências do termo de uma só vez, sem precisar de expressões regulares complexas.`,
    exemploNarrativo: `**Nayara** e **Phablo** estão criando o sistema de validação de documentos e arquivos entregues pelos colegas do 1º Ano. **Nayara** valida extensões com \`endsWith\` e **Phablo** limpa e sanitiza textos com \`replaceAll\`:`,
    codigoExemplo: `const nomeArquivo = "relatorio_projeto_nayara.pdf";
const textoObservacao = "O aluno Phablo tirou nota 10. Parabens Phablo pelo empenho!";

// Nayara valida se o arquivo enviado é um PDF legítimo
const ehPdf = nomeArquivo.toLowerCase().endsWith(".pdf");
console.log(\`Arquivo de Nayara é PDF válido? \${ehPdf}\`);

// Verificando presença de palavra-chave
console.log("Contém 'projeto'?", nomeArquivo.includes("projeto"));

// Phablo substitui menções usando replaceAll
const textoAtualizado = textoObservacao.replaceAll("Phablo", "Phablo Henrique");
console.log("Texto higienizado por Phablo:");
console.log(textoAtualizado);

// Extraindo partes do nome do arquivo com slice
const prefixo = nomeArquivo.slice(0, 9); // "relatorio"
console.log("Prefixo do arquivo extraído:", prefixo);`,
    desafioResolvido: `### 🛠️ Desafio da Aula: Ocultador de Dados Pessoais (Máscara de E-mail)
**Problema:** Crie uma função que receba um e-mail como \`nayara.exemplo@aluno.exemplo.edu.br\` e retorne o e-mail mascarado preservando as 2 primeiras letras do nome e o domínio completo (ex: \`na*****@aluno.exemplo.edu.br\`).

\`\`\`javascript
// Solução desenvolvida por Nayara e Phablo:
function mascararEmail(email) {
  const arrobaIndex = email.indexOf("@");
  if (arrobaIndex === -1) return "E-mail inválido";

  const usuario = email.slice(0, arrobaIndex);
  const dominio = email.slice(arrobaIndex);

  const visivel = usuario.slice(0, 2);
  const mascara = "*".repeat(usuario.length - 2);

  return \`\${visivel}\${mascara}\${dominio}\`;
}

console.log(mascararEmail("nayara.exemplo@aluno.exemplo.edu.br"));
console.log(mascararEmail("phablo.exemplo@aluno.exemplo.edu.br"));
\`\`\``,
    termos: [
      { termo: "includes()", descricao: "Verifica se uma substring existe dentro de outra string, retornando um booleano.", exemplo: "str.includes('CESAR')" },
      { termo: "startsWith() / endsWith()", descricao: "Checa se uma string começa ou termina com os caracteres especificados.", exemplo: "url.startsWith('https://')" },
      { termo: "replaceAll()", descricao: "Substitui todas as ocorrências de um padrão por uma nova string de substituição.", exemplo: "str.replaceAll('a', 'b')" },
      { termo: "slice() (String)", descricao: "Extrai uma seção de uma string e a retorna como uma nova string sem alterar a original.", exemplo: "str.slice(0, 5)" },
      { termo: "indexOf()", descricao: "Retorna o índice da primeira ocorrência do valor especificado, ou -1 se não for encontrado.", exemplo: "email.indexOf('@')" }
    ]
  },
  {
    aula: 49,
    modulo: "Módulo 8: Manipulação Avançada de Dados",
    titulo: "Strings: Divisão (split), Concatenação e Template Literals",
    teoria: `Manipular e reformatar blocos de texto entre formatos estruturados (como CSV) e strings legíveis é parte essencial do dia a dia da engenharia de software.

### 1. Divisão com \`split(separador, limite)\`:
- Divide uma string em um **Array** de substrings com base em um caractere delimitador (ex: \`","\`, \`" "\`, \`";"\`, quebras de linha \`"\\n"\`).
- Se o separador for uma string vazia (\`""\`), divide a string caractere por caractere.

### 2. Junção com \`join(separador)\`:
- Método de Array que faz o caminho inverso do \`split\`: reúne todos os itens de um array em uma única string unida pelo separador escolhido.

### 3. Concatenação e Template Literals (\`\${...}\`):
- O operador clássico \`+\` concatena strings, mas pode induzir a erros de coerção com números (\`"10" + 5 = "105"\`).
- As **Template Literals** (delimitadas pelo símbolo de crase e interpolação com \`\${expressao}\`) oferecem suporte nativo a múltiplas linhas, quebras reais de parágrafo e injeção de expressões complexas.`,
    exemploNarrativo: `**Khetlen** e **Hevelyn** estão criando o analisador de dados que lê uma linha de arquivo CSV exportada pelo sistema do 1º Ano e a transforma em um cartão de visualização:`,
    codigoExemplo: `const linhaCsvEstudante = "Khetlen;1º Ano;Robótica;Nota: 9.8;Aprovado";

// Khetlen quebra a string no array usando split com o ponto-e-vírgula
const campos = linhaCsvEstudante.split(";");
console.log("Campos extraídos por Khetlen:", campos);

// Hevelyn reconstrói os dados formatados usando Template Literal moderna
const [nome, serie, projeto, nota, status] = campos;

const cartaoFormatado = \`
=========================================
📋 FICHA CADASTRAL: \${nome.toUpperCase()}
Série: \${serie} | Projeto: \${projeto}
Desempenho: \${nota} | Situação: \${status}
=========================================
\`;

console.log(cartaoFormatado);

// Unindo palavras com join
const tags = ["javascript", "educacao", "cesar", "frontend"];
const hashtagString = tags.map(t => \`#\${t}\`).join(" ");
console.log("Hashtags geradas por Hevelyn:", hashtagString);`,
    desafioResolvido: `### 🛠️ Desafio da Aula: Inversor de Palavras de uma Frase
**Problema:** Crie uma função que receba uma frase e inverta a ordem das palavras (não das letras), utilizando os métodos \`split\`, \`reverse\` e \`join\`.

\`\`\`javascript
// Solução desenvolvida por Khetlen e Hevelyn:
function inverterOrdemFrase(frase) {
  return frase
    .trim()
    .split(" ")
    .reverse()
    .join(" ");
}

const fraseOriginal = "JavaScript é a melhor linguagem para web";
console.log("Original:", fraseOriginal);
console.log("Invertida:", inverterOrdemFrase(fraseOriginal));
\`\`\``,
    termos: [
      { termo: "split()", descricao: "Divide um objeto String em uma lista ordenada de substrings colocadas em um array.", exemplo: "csv.split(';')" },
      { termo: "join()", descricao: "Método de Array que une todos os elementos em uma única string usando o separador indicado.", exemplo: "arr.join(', ')" },
      { termo: "Template Literal", descricao: "Strings delimitadas por crases que permitem interpolação de variáveis e textos multilinha.", exemplo: "\`Total: \${valor}\`" },
      { termo: "Delimitador", descricao: "Caractere ou sequência usada para separar campos individuais em um texto estruturado.", exemplo: "Vírgula ou ponto-e-vírgula" },
      { termo: "Interpolação", descricao: "Inserção dinâmica do resultado de expressões ou variáveis dentro de uma cadeia de texto.", exemplo: "\${2 + 2}" }
    ]
  },
  {
    aula: 50,
    modulo: "Módulo 8: Manipulação Avançada de Dados",
    titulo: "Strings: Normalização, Limpeza (trim) e Caixa Alta/Baixa",
    teoria: `Erros de comparação em sistemas ocorrem frequentemente devido a espaços invisíveis no início/fim ou diferenças de capitalização ("Nayara" vs "nayara"). A normalização de strings resolve esses problemas antes que os dados sejam validados ou gravados no banco.

### Métodos de Limpeza e Normalização:
1. **\`str.trim()\`:** Remove todos os espaços em branco, tabulações e quebras de linha tanto do **início quanto do final** da string (sem alterar os espaços entre as palavras).
2. **\`str.trimStart()\` / \`str.trimEnd()\`:** Remove espaços exclusivamente do início ou exclusivamente do fim.
3. **\`str.toLowerCase()\`:** Converte todos os caracteres para letras minúsculas.
4. **\`str.toUpperCase()\`:** Converte todos os caracteres para letras maiúsculas.
5. **\`str.length\`:** Propriedade que retorna o número total de caracteres da string.`,
    exemploNarrativo: `**Lara** e **João Guilherme** estão construindo o sistema de busca inteligente de alunos do 1º Ano. **Lara** normaliza as buscas para que um usuário que digite espaços extras ou letras maiúsculas ainda encontre os colegas:`,
    codigoExemplo: `const listaEstudantes1Ano = [
  "Nayara Fernandes",
  "Phablo Henrique",
  "Hevelyn Tavares",
  "João Guilherme Felix",
  "Lara Grazielly",
  "Khetlen"
];

function buscarEstudanteSemErro(termoBusca) {
  // João Guilherme limpa espaços e passa para minúsculas
  const termoLimpo = termoBusca.trim().toLowerCase();

  console.log(\`Buscando pelo termo normalizado: "\${termoLimpo}"\`);
  
  return listaEstudantes1Ano.filter(nome => 
    nome.toLowerCase().includes(termoLimpo)
  );
}

// Lara testa a busca com espaços acidentais e maiúsculas misturadas
const resultado1 = buscarEstudanteSemErro("   LARA   ");
console.log("Resultado da busca de Lara:", resultado1);

const resultado2 = buscarEstudanteSemErro("  joão  ");
console.log("Resultado da busca de João:", resultado2);`,
    desafioResolvido: `### 🛠️ Desafio da Aula: Sanitizador de Nomes Próprios
**Problema:** Crie uma função que receba um nome com espaços desorganizados e formate para o padrão capitalizado (primeira letra maiúscula e restante minúscula em cada palavra).

\`\`\`javascript
// Solução desenvolvida por Lara e João Guilherme:
function capitalizarNome(nomeBruto) {
  return nomeBruto
    .trim()
    .toLowerCase()
    .split(/\s+/) // Divide mesmo se houver múltiplos espaços
    .map(palavra => palavra.charAt(0).toUpperCase() + palavra.slice(1))
    .join(" ");
}

console.log(capitalizarNome("   nAyArA    fErNaNdEs   "));
console.log(capitalizarNome("phablo   henrique   "));
\`\`\``,
    termos: [
      { termo: "trim()", descricao: "Remove espaços em branco do início e do fim da string sem modificar o meio.", exemplo: "input.value.trim()" },
      { termo: "toLowerCase()", descricao: "Converte todos os caracteres alfabéticos da string para minúsculas.", exemplo: "str.toLowerCase()" },
      { termo: "toUpperCase()", descricao: "Converte todos os caracteres alfabéticos da string para maiúsculas.", exemplo: "str.toUpperCase()" },
      { termo: "str.length", descricao: "Propriedade numérica indicando o total de caracteres presentes na string.", exemplo: "'cesar'.length // 5" },
      { termo: "Sanitização", descricao: "Processo de higienização de entradas de usuários para remover caracteres indesejados.", exemplo: "Remover espaços antes de salvar" }
    ]
  },
  {
    aula: 51,
    modulo: "Módulo 8: Manipulação Avançada de Dados",
    titulo: "Arrays: Métodos Fundamentais de Adição e Remoção (push, pop, shift, unshift)",
    teoria: `Arrays em JavaScript são dinâmicos e redimensionáveis automaticamente. Para gerenciar elementos nas extremidades do array, existem 4 métodos fundamentais que alteram o array original (*métodos de mutação*):

### As 4 Operações de Extremidade:
1. **\`push(...elementos)\` (Adicionar ao Fim):** Insere um ou mais elementos no final do array. Retorna o novo comprimento (\`length\`) do array.
2. **\`pop()\` (Remover do Fim):** Remove o último elemento do array e o retorna. Reduz o \`length\` em 1.
3. **\`unshift(...elementos)\` (Adicionar ao Início):** Insere um ou mais elementos na primeira posição (índice 0), deslocando os demais para a direita. Retorna o novo \`length\`.
4. **\`shift()\` (Remover do Início):** Remove o primeiro elemento (índice 0), deslocando todos os outros elementos para a esquerda. Retorna o elemento removido.

*Estruturas de Dados Clássicas:*
- **Pilha (Stack - LIFO):** Usando \`push\` e \`pop\`.
- **Fila (Queue - FIFO):** Usando \`push\` e \`shift\`.`,
    exemploNarrativo: `**Hevelyn** e **Phablo** estão programando a fila de atendimento da tutoria de programação do 1º Ano. **Hevelyn** insere estudantes na fila e **Phablo** chama o próximo aluno a ser atendido:`,
    codigoExemplo: `const filaTutoria = [];

// Hevelyn adiciona estudantes ao final da fila com push
filaTutoria.push("Nayara");
filaTutoria.push("Khetlen");
filaTutoria.push("João Guilherme");
console.log("Fila atual de Hevelyn:", filaTutoria);

// Phablo atende o primeiro da fila usando shift (FIFO: First In, First Out)
const alunoAtendido = filaTutoria.shift();
console.log(\`👨‍🏫 Phablo chamou para tutoria: \${alunoAtendido}\`);
console.log("Restantes na fila:", filaTutoria);

// Entrada de urgência no início da fila com unshift
filaTutoria.unshift("Lara (Atendimento Prioritário)");
console.log("Fila após inserção prioritária:", filaTutoria);

// Removendo último da fila que desistiu de esperar com pop
const desistente = filaTutoria.pop();
console.log(\`Estudante \${desistente} desistiu da fila.\`);
console.log("Estado final da fila:", filaTutoria);`,
    desafioResolvido: `### 🛠️ Desafio da Aula: Implementação de Histórico de Ações (Ctrl+Z com Pilha)
**Problema:** Crie um gerenciador de histórico que armazene até 5 ações do usuário com \`push\`. Ao disparar \`desfazer()\`, remova a última ação com \`pop\` e retorne o estado anterior.

\`\`\`javascript
// Solução desenvolvida por Hevelyn e Phablo:
const historicoAcoes = [];

function registrarAcao(acao) {
  if (historicoAcoes.length >= 5) {
    historicoAcoes.shift(); // Remove a ação mais antiga
  }
  historicoAcoes.push(acao);
  console.log(\`Ação registrada: "\${acao}"\`);
}

function desfazer() {
  if (historicoAcoes.length === 0) return "Nada a desfazer";
  const acaoDesfeita = historicoAcoes.pop();
  console.log(\`⏪ Desfeita a ação: "\${acaoDesfeita}"\`);
  return acaoDesfeita;
}

registrarAcao("Digitou 'function'");
registrarAcao("Criou variável 'total'");
desfazer();
\`\`\``,
    termos: [
      { termo: "push()", descricao: "Adiciona um ou mais elementos ao final de um array e retorna o novo comprimento.", exemplo: "arr.push('novo')" },
      { termo: "pop()", descricao: "Remove e retorna o último elemento de um array, reduzindo o seu tamanho.", exemplo: "const item = arr.pop()" },
      { termo: "unshift()", descricao: "Insere elementos no início do array (índice 0) deslocando os índices existentes.", exemplo: "arr.unshift('primeiro')" },
      { termo: "shift()", descricao: "Remove e retorna o primeiro elemento do array, reindexando os elementos subsequentes.", exemplo: "const prim = arr.shift()" },
      { termo: "Fila (FIFO)", descricao: "First In, First Out; padrão onde o primeiro elemento a entrar é o primeiro a ser atendido.", exemplo: "push() + shift()" }
    ]
  },
  {
    aula: 52,
    modulo: "Módulo 8: Manipulação Avançada de Dados",
    titulo: "Arrays: concat, slice, splice, Desestruturação e Spread Operator",
    teoria: `Manipular fatias de arrays e combinar conjuntos sem corromper a lista original é fundamental para a programação funcional e reativa.

### 1. \`slice(inicio, fim)\`:
- Retorna uma cópia rasa (*shallow copy*) de uma fração do array. **Não modifica** o array original.

### 2. \`splice(inicio, quantidadeRemover, ...novosItens)\`:
- O "canivete suíço" dos arrays: **modifica** o array original. Permite remover itens de qualquer posição e, opcionalmente, inserir novos elementos no lugar.

### 3. Spread Operator (\`...arr\`) e Concat:
- O operador de espalhamento (\`...\`) "desempacota" os itens do array, permitindo mesclar arrays ou criar clones imutáveis com facilidade extrema: \`const uniao = [...turmaA, ...turmaB];\`.

### 4. Desestruturação de Arrays:
- Permite extrair posições para variáveis nomeadas: \`const [primeiro, segundo, ...resto] = lista;\`.`,
    exemploNarrativo: `**Nayara** e **Khetlen** estão organizando a escala de equipes da competição de programação do 1º Ano. **Nayara** usa o Spread Operator para clonar e mesclar grupos sem alterar os dados originais, e **Khetlen** usa o \`splice\` para substituir um participante:`,
    codigoExemplo: `const grupoRobótica = ["Nayara", "Phablo"];
const grupoWeb = ["Hevelyn", "João Guilherme", "Lara", "Khetlen"];

// Nayara combina as equipes usando Spread Operator (...)
const todosOsCompetidores = [...grupoRobótica, ...grupoWeb];
console.log("Equipe Unificada de Nayara:", todosOsCompetidores);

// Fatiando os 3 primeiros colocados com slice (imutável)
const podio = todosOsCompetidores.slice(0, 3);
console.log("Pódio parcial (slice):", podio);

// Khetlen substitui o competidor da posição 2 usando splice (mutável)
// Remove 1 item na posição 2 e insere um substituto
todosOsCompetidores.splice(2, 1, "Competidor Substituto");
console.log("Lista após substituição por Khetlen:", todosOsCompetidores);

// Desestruturação elegante com operador Rest
const [campeao, vice, ...outrosParticipantes] = todosOsCompetidores;
console.log(\`🏆 Campeão: \${campeao} | Vice: \${vice}\`);
console.log("Demais competidores:", outrosParticipantes);`,
    desafioResolvido: `### 🛠️ Desafio da Aula: Remoção Segura de Item por Valor
**Problema:** Crie uma função \`removerItemPorNome(array, nome)\` que localize o índice do nome no array e o remova usando \`splice()\`, retornando um booleano de sucesso.

\`\`\`javascript
// Solução criada por Nayara e Khetlen:
function removerItemPorNome(lista, nomeItem) {
  const index = lista.indexOf(nomeItem);
  if (index !== -1) {
    lista.splice(index, 1);
    console.log(\`Item "\${nomeItem}" removido com sucesso da posição \${index}.\`);
    return true;
  }
  console.warn(\`Item "\${nomeItem}" não localizado na lista.\`);
  return false;
}

const estudantes = ["Nayara", "Phablo", "Khetlen", "Hevelyn"];
removerItemPorNome(estudantes, "Khetlen");
console.log("Lista final:", estudantes);
\`\`\``,
    termos: [
      { termo: "Spread Operator (...)", descricao: "Expande elementos de um array ou propriedades de um objeto em uma nova estrutura.", exemplo: "[...arr1, ...arr2]" },
      { termo: "slice() (Array)", descricao: "Retorna uma cópia rasa de uma parte do array sem modificar a estrutura original.", exemplo: "arr.slice(1, 3)" },
      { termo: "splice()", descricao: "Altera o conteúdo de um array removendo, substituindo ou adicionando novos elementos no índice.", exemplo: "arr.splice(0, 1)" },
      { termo: "Desestruturação de Array", descricao: "Sintaxe que permite desempacotar valores de arrays diretamente em variáveis distintas.", exemplo: "const [a, b] = arr;" },
      { termo: "Rest Parameter (...resto)", descricao: "Agrupa o restante dos elementos em um array durante uma desestruturação.", exemplo: "const [x, ...resto] = arr" }
    ]
  },
  {
    aula: 53,
    modulo: "Módulo 8: Manipulação Avançada de Dados",
    titulo: "Métodos de Iteração e Transformação: map, filter, reduce e forEach",
    teoria: `Os métodos de ordem superior (*Higher-Order Array Methods*) são a base do desenvolvimento moderno em JavaScript funcional. Eles eliminam a necessidade de laços manuais e variáveis contadoras temporárias.

### 1. \`map(callback)\` (Transformação 1 para 1):
- Cria um **novo array** com o mesmo número de elementos, onde cada item é o resultado da transformação aplicada pela função de callback.

### 2. \`filter(callback)\` (Filtragem por Condição):
- Cria um **novo array** contendo apenas os elementos que retornaram \`true\` na função de teste.

### 3. \`reduce(callback, valorInicial)\` (Redução Acumulada):
- Processa cada elemento da coleção e condensa todos os valores em um **único resultado final** (um número, uma string, um objeto ou até um novo array).

### 4. \`forEach(callback)\`:
- Apenas executa a função de callback para cada elemento (focado em efeitos colaterais como exibir no console ou renderizar na DOM). **Não retorna nada** (\`undefined\`).`,
    exemploNarrativo: `**Lara**, **João Guilherme** e **Nayara** estão analisando o relatório de notas e bolsas dos estudantes do 1º Ano. **Lara** usa \`filter\` para selecionar os aprovados, **João** usa \`map\` para aplicar um bônus e **Nayara** usa \`reduce\` para somar as bolsas:`,
    codigoExemplo: `const alunos1Ano = [
  { nome: "Nayara", nota: 9.5, bolsa: 300 },
  { nome: "Phablo", nota: 8.0, bolsa: 250 },
  { nome: "Hevelyn", nota: 9.8, bolsa: 300 },
  { nome: "João Guilherme", nota: 7.0, bolsa: 200 },
  { nome: "Lara", nota: 9.0, bolsa: 250 },
  { nome: "Khetlen", nota: 6.5, bolsa: 0 }
];

// 1. Lara filtra os alunos aprovados com nota >= 7.0
const aprovados = alunos1Ano.filter(aluno => aluno.nota >= 7.0);
console.log(\`Lara identificou \${aprovados.length} aprovados(as)!\`);

// 2. João Guilherme extrai apenas os nomes dos estudantes aprovados em letras maiúsculas com map
const nomesAprovados = aprovados.map(a => a.nome.toUpperCase());
console.log("Nomes para certificação:", nomesAprovados);

// 3. Nayara calcula o investimento total em bolsas acadêmicas com reduce
const totalBolsas = alunos1Ano.reduce((acumulador, aluno) => {
  return acumulador + aluno.bolsa;
}, 0); // 0 é o valor inicial do acumulador!

console.log(\`Investimento total em bolsas (Nayara): R$ \${totalBolsas.toFixed(2)}\`);`,
    desafioResolvido: `### 🛠️ Desafio da Aula: Pipeline de Dados Encadeado (Filter + Map + Reduce)
**Problema:** Em uma única linha encadeada (*pipeline*), filtre os alunos que possuem bolsa maior que zero, aumente o valor de cada bolsa em 10% com \`map\` e calcule a soma total final com \`reduce\`.

\`\`\`javascript
// Solução criada por Lara, João Guilherme e Nayara:
const alunos = [
  { nome: "Nayara", bolsa: 300 },
  { nome: "Phablo", bolsa: 250 },
  { nome: "Khetlen", bolsa: 0 },
  { nome: "Hevelyn", bolsa: 300 }
];

const totalComReajuste = alunos
  .filter(a => a.bolsa > 0)
  .map(a => a.bolsa * 1.10) // +10%
  .reduce((acc, curr) => acc + curr, 0);

console.log(\`Total com reajuste de 10%: R$ \${totalComReajuste.toFixed(2)}\`);
\`\`\``,
    termos: [
      { termo: "map()", descricao: "Gera um novo array com os resultados da chamada de uma função para cada elemento.", exemplo: "nums.map(x => x * 2)" },
      { termo: "filter()", descricao: "Gera um novo array com todos os elementos que passaram no teste implementado pela função.", exemplo: "arr.filter(x => x > 5)" },
      { termo: "reduce()", descricao: "Aplica uma função contra um acumulador e cada elemento para reduzi-los a um único valor.", exemplo: "arr.reduce((acc, n) => acc + n, 0)" },
      { termo: "forEach()", descricao: "Executa uma função para cada elemento do array; não cria novo array nem retorna valor.", exemplo: "arr.forEach(x => console.log(x))" },
      { termo: "Pipeline de Dados", descricao: "Encadeamento de métodos funcionais (filter -> map -> reduce) para processar coleções.", exemplo: "arr.filter().map()" }
    ]
  },
  {
    aula: 54,
    modulo: "Módulo 8: Manipulação Avançada de Dados",
    titulo: "Métodos de Busca e Validação: find, findIndex, includes, every e some",
    teoria: `Quando precisamos localizar elementos específicos ou checar propriedades lógicas sobre coleções de dados, o JavaScript oferece métodos declarativos baseados em predicados:

### 1. \`find(callback)\`:
- Retorna o **primeiro elemento** que satisfizer a condição de teste. Se ninguém atender, retorna \`undefined\`.

### 2. \`findIndex(callback)\`:
- Retorna o **índice numérico** do primeiro elemento encontrado (ou \`-1\` se ausente).

### 3. \`includes(valor)\`:
- Checa se um valor primitivo específico está contido no array (retorna \`true\` ou \`false\`).

### 4. \`every(callback)\` (Todos):
- Retorna \`true\` se **absolutamente todos** os elementos da coleção atenderem ao critério de validação.

### 5. \`some(callback)\` (Pelo Menos Um):
- Retorna \`true\` se **ao menos um** elemento satisfizer a condição.`,
    exemploNarrativo: `**Khetlen** e **Hevelyn** estão auditando a turma do 1º Ano para uma viagem técnica. **Khetlen** valida se todos os estudantes possuem autorização assinada e **Hevelyn** busca o cadastro completo de um aluno pelo ID:`,
    codigoExemplo: `const cadastroTurma = [
  { id: 101, nome: "Nayara Fernandes", autorizacaoViagem: true, idade: 15 },
  { id: 102, nome: "Phablo Henrique", autorizacaoViagem: true, idade: 16 },
  { id: 103, nome: "Hevelyn Tavares", autorizacaoViagem: true, idade: 15 },
  { id: 104, nome: "Khetlen", autorizacaoViagem: false, idade: 16 }
];

// Hevelyn encontra o primeiro aluno que precisa assinar autorização
const alunoPendente = cadastroTurma.find(a => !a.autorizacaoViagem);
console.log("Hevelyn localizou aluno pendente:", alunoPendente.nome);

// Khetlen checa com every se a turma inteira está autorizada
const todosAutorizados = cadastroTurma.every(a => a.autorizacaoViagem);
console.log(\`Khetlen checa se todos podem viajar: \${todosAutorizados ? "SIM" : "NÃO (Há pendências)"}\`);

// Checando se alguém na turma tem mais de 15 anos com some
const temMaioresDe15 = cadastroTurma.some(a => a.idade > 15);
console.log(\`Existe estudante com mais de 15 anos? \${temMaioresDe15}\`);`,
    desafioResolvido: `### 🛠️ Desafio da Aula: Localizador de Índice com findIndex e Atualização
**Problema:** Encontre o índice do estudante com ID 104 e altere sua propriedade \`autorizacaoViagem\` para \`true\` de forma segura.

\`\`\`javascript
// Solução criada por Khetlen e Hevelyn:
const indiceEstudante = cadastroTurma.findIndex(a => a.id === 104);

if (indiceEstudante !== -1) {
  cadastroTurma[indiceEstudante].autorizacaoViagem = true;
  console.log(\`Autorização do aluno \${cadastroTurma[indiceEstudante].nome} atualizada com sucesso!\`);
}

console.log("Todos agora autorizados?", cadastroTurma.every(a => a.autorizacaoViagem)); // true!
\`\`\``,
    termos: [
      { termo: "find()", descricao: "Retorna o primeiro elemento que satisfaz a função de teste fornecida ou undefined.", exemplo: "arr.find(x => x.id === 1)" },
      { termo: "findIndex()", descricao: "Retorna o índice do primeiro elemento no array que satisfaz a condição de teste ou -1.", exemplo: "arr.findIndex(x => x.id === 1)" },
      { termo: "every()", descricao: "Testa se todos os elementos do array passam no teste implementado pela função.", exemplo: "notas.every(n => n >= 7)" },
      { termo: "some()", descricao: "Testa se ao menos um dos elementos no array passa no teste fornecido.", exemplo: "faltas.some(f => f > 10)" },
      { termo: "Predicado", descricao: "Função que recebe um item e retorna um valor booleano (true ou false).", exemplo: "x => x.ativo === true" }
    ]
  },
  {
    aula: 55,
    modulo: "Módulo 8: Manipulação Avançada de Dados",
    titulo: "Ordenação de Arrays com sort e Comparação por Referência",
    teoria: `Ordenar dados de forma confiável em JavaScript requer atenção especial ao funcionamento do método **\`sort()\`**:

### A Pegadinha do \`sort()\` Padrão:
Por padrão, \`sort()\` converte todos os elementos em **strings** e os compara com base na ordem lexicográfica de pontos de código Unicode.
- Isso faz com que \`[10, 5, 20, 100].sort()\` resulte no absurdo: \`[10, 100, 20, 5]\` (pois "1" vem antes de "2", que vem antes de "5")!

### A Solução: A Função de Comparação \`(a, b)\`:
Para ordenar números de forma correta, devemos sempre fornecer uma função comparadora:
- **Crescente:** \`(a, b) => a - b\` (se negativo, 'a' vem antes; se positivo, 'b' vem antes).
- **Decrescente:** \`(a, b) => b - a\`.
- **Alfabética de Strings:** \`(a, b) => a.localeCompare(b)\` (respeita acentos do português).

### Comparação por Valor vs por Referência:
Em JavaScript, comparar arrays diretamente com \`==\` ou \`===\` testa apenas se eles ocupam o **mesmo endereço de memória**:
- \`[1, 2] === [1, 2]\` resulta em **\`false\`**! Para comparar os valores internos, devemos comparar elemento por elemento.`,
    exemploNarrativo: `**Phablo** e **Lara** estão montando o placar da olimpíada científica do 1º Ano. **Phablo** organiza as pontuações em ordem decrescente e **Lara** ordena os nomes dos alunos em ordem alfabética estrita:`,
    codigoExemplo: `const pontuacoes = [450, 1200, 890, 1500, 320, 990];

// Phablo ordena os números em ordem decrescente (do maior para o menor)
pontuacoes.sort((a, b) => b - a);
console.log("Placar das maiores pontuações ordenado por Phablo:");
console.log(pontuacoes);

// Lara ordena a lista de nomes respeitando acentuação com localeCompare
const nomes1Ano = ["João Guilherme", "Nayara", "Phablo", "Hevelyn", "Khetlen", "Lara"];
nomes1Ano.sort((a, b) => a.localeCompare(b, "pt-BR"));
console.log("Lista de chamada alfabética organizada por Lara:");
console.log(nomes1Ano);

// Phablo e Lara demonstrando igualdade por referência
const listaA = [1, 2, 3];
const listaB = [1, 2, 3];
console.log("listaA === listaB:", listaA === listaB); // false (endereços distintos!)`,
    desafioResolvido: `### 🛠️ Desafio da Aula: Função de Comparação Profunda de Dois Arrays
**Problema:** Crie uma função utilitária \`saoArraysIguais(arr1, arr2)\` que verifique se dois arrays contêm exatamente os mesmos valores nos mesmos índices.

\`\`\`javascript
// Solução desenvolvida por Phablo e Lara:
function saoArraysIguais(arr1, arr2) {
  if (arr1.length !== arr2.length) return false;
  return arr1.every((valor, indice) => valor === arr2[indice]);
}

console.log("Comparação por valor [1,2] e [1,2]:", saoArraysIguais([1, 2], [1, 2])); // true
console.log("Comparação por valor [1,2] e [1,3]:", saoArraysIguais([1, 2], [1, 3])); // false
\`\`\``,
    termos: [
      { termo: "sort()", descricao: "Ordena os elementos de um array in-place e retorna o próprio array ordenado.", exemplo: "nums.sort((a, b) => a - b)" },
      { termo: "Função de Comparação", descricao: "Callback (a, b) que define a regra de ordenação retornando valor negativo, zero ou positivo.", exemplo: "(a, b) => a - b" },
      { termo: "localeCompare()", descricao: "Método de string para comparar textos considerando acentos e particularidades do idioma.", exemplo: "a.localeCompare(b, 'pt-BR')" },
      { termo: "reverse()", descricao: "Inverte a ordem dos elementos de um array in-place (o primeiro passa a ser o último).", exemplo: "arr.reverse()" },
      { termo: "Igualdade por Referência", descricao: "Fato de que dois objetos/arrays só são iguais se apontarem para a mesma instância na memória.", exemplo: "[] !== []" }
    ]
  },
  {
    aula: 56,
    modulo: "Módulo 8: Manipulação Avançada de Dados",
    titulo: "Manipulação Avançada de Objetos: keys, values, entries e assign",
    teoria: `Em aplicações web complexas, os objetos são a estrutura primordial para representar entidades ricas. O ecossistema nativo do construtor global **\`Object\`** oferece métodos estáticos para inspecionar, transformar e clonar objetos:

### 1. Métodos Estáticos de Inspeção:
- \`Object.keys(obj)\`: Retorna um array com todas as chaves (nomes das propriedades) do objeto.
- \`Object.values(obj)\`: Retorna um array com todos os valores armazenados no objeto.
- \`Object.entries(obj)\`: Retorna um array de pares bidimensionais \`[chave, valor]\`, perfeito para ser percorrido com loops ou transformado com \`map\`.

### 2. Clonagem e Mesclagem:
- \`Object.assign(alvo, ...fontes)\`: Copia as propriedades de um ou mais objetos fontes para um objeto de destino.
- Alternativa moderna: O Spread Operator de objetos (\`{ ...obj1, ...obj2 }\`).

### 3. Verificação de Propriedades:
- \`"propriedade" in objeto\`: Retorna \`true\` se a propriedade existir no objeto ou em seu protótipo.
- \`objeto.hasOwnProperty("propriedade")\` ou \`Object.hasOwn(objeto, "propriedade")\`: Verifica se a propriedade pertence diretamente àquele objeto sem vir da cadeia de protótipos.
- \`delete objeto.propriedade\`: Remove uma chave do objeto.`,
    exemploNarrativo: `**Nayara** e **João Guilherme** estão manipulando o catálogo de notas e presenças dos alunos do 1º Ano. **Nayara** usa \`Object.entries\` para calcular estatísticas e **João** usa o Spread Operator para clonar dados com segurança:`,
    codigoExemplo: `const perfilEstudante = {
  nome: "Nayara Fernandes",
  turma: "1º Ano DS",
  frequencia: 96,
  mediaGeral: 9.4
};

// Nayara inspeciona as chaves e valores
console.log("Propriedades cadastradas:", Object.keys(perfilEstudante));
console.log("Valores registrados:", Object.values(perfilEstudante));

// Percorrendo pares de [chave, valor] com Object.entries
console.log("=== Nayara detalhando ficha cadastral ===");
for (let [campo, valor] of Object.entries(perfilEstudante)) {
  console.log(\`\${campo.toUpperCase()}: \${valor}\`);
}

// João Guilherme clona e expande o objeto usando Spread Operator
const perfilExpandido = {
  ...perfilEstudante,
  monitora: true,
  projetosConcluidos: 5
};

console.log("Perfil ampliado com novos dados por João:", perfilExpandido);

// Verificação de propriedade segura
console.log("Possui 'monitora'?", Object.hasOwn(perfilExpandido, "monitora"));`,
    desafioResolvido: `### 🛠️ Desafio da Aula: Conversor de Objeto para Query String com Object.entries
**Problema:** Crie uma função que receba qualquer objeto literal de filtros e gere uma query string formatada (ex: \`"?turma=1ano&modulo=js"\`) usando \`Object.entries\` e \`join\`.

\`\`\`javascript
// Solução desenvolvida por Nayara e João Guilherme:
function converterObjetoParaQuery(paramsObj) {
  const pares = Object.entries(paramsObj)
    .map(([chave, val]) => \`\${encodeURIComponent(chave)}=\${encodeURIComponent(val)}\`)
    .join("&");
  return pares ? \`?\${pares}\` : "";
}

const filtros = { turma: "1º Ano", modulo: "JavaScript", ano: 2026 };
console.log("Query String gerada:", converterObjetoParaQuery(filtros));
\`\`\``,
    termos: [
      { termo: "Object.keys()", descricao: "Retorna um array com os nomes de todas as propriedades enumeráveis próprias de um objeto.", exemplo: "Object.keys(aluno)" },
      { termo: "Object.values()", descricao: "Retorna um array com os valores de todas as propriedades enumeráveis do objeto.", exemplo: "Object.values(aluno)" },
      { termo: "Object.entries()", descricao: "Retorna uma matriz de pares [chave, valor] enumeráveis do objeto fornecido.", exemplo: "Object.entries(aluno)" },
      { termo: "Object.hasOwn()", descricao: "Método moderno seguro que verifica se uma propriedade é própria e direta do objeto.", exemplo: "Object.hasOwn(obj, 'id')" },
      { termo: "delete (Operador)", descricao: "Remove uma propriedade de um objeto, liberando a chave correspondente.", exemplo: "delete aluno.senha" }
    ]
  }
];
