// Módulo 2: Estruturas de Repetição (Aulas 06 a 10)

module.exports = [
  {
    aula: 6,
    modulo: "Módulo 2: Estruturas de Repetição",
    titulo: "Estruturas de Repetição: while e do-while",
    teoria: `As estruturas de repetição (loops ou laços) permitem que um bloco de instruções seja executado repetidas vezes enquanto uma determinada condição booleana permanecer verdadeira.

### 1. Laço \`while\` (Enquanto)
- Avalia a condição **antes** de executar o bloco interno.
- Se a condição for inicialmente falsa, o bloco não será executado nenhuma vez.
- Fundamental quando não sabemos de antemão quantas iterações serão necessárias (ex: aguardar entrada válida ou conexão de rede).

### 2. Laço \`do...while\` (Faça... Enquanto)
- Executa o bloco de instruções **ao menos uma vez** antes de testar a condição pela primeira vez.
- Ideal para menus interativos onde a exibição da tela inicial deve ocorrer antes de checar a escolha do usuário.

### 3. Cuidados Fundamentais:
- **Atualização da variável de controle:** Se a condição nunca for alterada para \`false\`, o programa entra em **loop infinito**, travando o consumo de CPU e memória da aba do navegador.`,
    exemploNarrativo: `**Khetlen** e **Hevelyn** estão desenvolvendo um sistema de contagem regressiva para o lançamento de um foguete experimental na feira de ciências do 1º Ano. **Khetlen** usa o \`while\` para o cronômetro e **Hevelyn** usa o \`do-while\` para simular a confirmação dos sensores de telemetria:`,
    codigoExemplo: `// Khetlen: Cronômetro regressivo com while
let contagemRegressiva = 5;

console.log("Khetlen: Iniciando protocolo de contagem para lançamento!");
while (contagemRegressiva > 0) {
  console.log(\`T-menos \${contagemRegressiva} segundos...\`);
  contagemRegressiva--; // Decremento vital para evitar loop infinito
}
console.log("🚀 Lançamento efetuado com sucesso!");

// Hevelyn: Validação de sensores com do-while (executa ao menos 1 vez)
let tentativasCalibracao = 0;
let sensorPronto = false;

do {
  tentativasCalibracao++;
  console.log(\`Hevelyn testando sensor de telemetria (Tentativa \${tentativasCalibracao})...\`);
  
  if (tentativasCalibracao >= 3) {
    sensorPronto = true; // Sensor calibrado na 3ª tentativa
  }
} while (!sensorPronto);

console.log(\`Hevelyn: Sensores 100% calibrados após \${tentativasCalibracao} verificações!\`);`,
    desafioResolvido: `### 🛠️ Desafio da Aula: Gerador de Sorteio com Limite de Tentativas
**Problema:** Simule um sorteio onde um número aleatório entre 1 e 10 é gerado repetidamente com \`while\` até que o número da sorte (7) seja sorteado, contando quantas rodadas foram necessárias.

\`\`\`javascript
// Solução desenvolvida por Khetlen e Hevelyn:
const numeroAlvo = 7;
let rodadas = 0;
let numeroSorteado = 0;

while (numeroSorteado !== numeroAlvo) {
  rodadas++;
  // Gera número aleatório entre 1 e 10
  numeroSorteado = Math.floor(Math.random() * 10) + 1;
  console.log(\`Rodada \${rodadas}: Sorteou número \${numeroSorteado}\`);
}

console.log(\`🎯 Sucesso! O número \${numeroAlvo} foi encontrado após \${rodadas} tentativas.\`);
\`\`\``,
    termos: [
      { termo: "while", descricao: "Estrutura de repetição pré-testada que repete instruções enquanto a condição for verdadeira.", exemplo: "while (i < 5) { i++; }" },
      { termo: "do...while", descricao: "Estrutura pós-testada que garante pelo menos uma execução antes de avaliar a condição.", exemplo: "do { x++; } while (x < 3);" },
      { termo: "Loop Infinito", descricao: "Erro de lógica em que a condição de parada nunca se torna falsa, travando a execução.", exemplo: "while (true) {} // sem break" },
      { termo: "Variável de Controle", descricao: "Variável modificada a cada iteração para garantir a eventual parada do laço.", exemplo: "contador++ ou passo += 2" },
      { termo: "Math.random()", descricao: "Método que gera um número pseudoaleatório de ponto flutuante entre 0 (inclusive) e 1 (exclusive).", exemplo: "Math.floor(Math.random() * 10)" }
    ]
  },
  {
    aula: 7,
    modulo: "Módulo 2: Estruturas de Repetição",
    titulo: "Estrutura de Repetição: for",
    teoria: `O laço \`for\` é a estrutura de repetição mais utilizada na programação quando se conhece previamente o número de repetições ou quando se deseja iterar através de uma faixa numérica delimitada.

### Anatomia do Laço \`for\`:
\`\`\`javascript
for (inicializacao; condicao; incremento/decremento) {
  // Bloco de instruções a ser repetido
}
\`\`\`
1. **Inicialização:** Executada apenas uma vez antes do início da primeira iteração (geralmente declara uma variável com \`let i = 0\`).
2. **Condição:** Expressão booleana avaliada antes de cada repetição. Se for verdadeira, o bloco é executado; se falsa, o laço é encerrado.
3. **Incremento / Decremento:** Executado ao término de cada repetição, atualizando a variável de controle (ex: \`i++\`).`,
    exemploNarrativo: `**João Guilherme** e **Lara** estão montando um gerador de tabuadas interativo e um gerador de relatórios de presença para as aulas de programação do 1º Ano:`,
    codigoExemplo: `// João Guilherme gerando a tabuada completa de multiplicação
const numeroTabuada = 8;
console.log(\`=== Tabuada do \${numeroTabuada} calculada por João Guilherme ===\`);

for (let i = 1; i <= 10; i++) {
  const resultado = numeroTabuada * i;
  console.log(\`\${numeroTabuada} x \${i} = \${resultado}\`);
}

// Lara gerando a contagem de módulos e passos concluídos
console.log("=== Lara monitorando as etapas da aula ===");
for (let passo = 1; passo <= 5; passo++) {
  console.log(\`Passo \${passo}/5 concluído com sucesso por Lara.\`);
}`,
    desafioResolvido: `### 🛠️ Desafio da Aula: Somatório dos Números Pares de 1 a N
**Problema:** Crie um laço \`for\` que percorra os números de 1 até 50 e calcule a soma exclusiva de todos os números pares encontrados no intervalo.

\`\`\`javascript
// Solução criada por João Guilherme e Lara:
const limite = 50;
let somaPares = 0;
let quantidadePares = 0;

for (let n = 1; n <= limite; n++) {
  if (n % 2 === 0) {
    somaPares += n;
    quantidadePares++;
  }
}

console.log(\`Intervalo avaliado: 1 até \${limite}\`);
console.log(\`Total de números pares: \${quantidadePares}\`);
console.log(\`Soma acumulada de todos os pares: \${somaPares}\`);
\`\`\``,
    termos: [
      { termo: "for", descricao: "Estrutura de controle para laços com controle explícito de inicialização, condição e passo.", exemplo: "for (let i = 0; i < 10; i++)" },
      { termo: "Iteração", descricao: "Cada ciclo individual de execução do bloco interno de um laço de repetição.", exemplo: "1ª iteração, 2ª iteração..." },
      { termo: "Variável Contadora", descricao: "Geralmente nomeada i, j, k ou count, armazena o índice do ciclo atual.", exemplo: "let i = 0" },
      { termo: "Passo (Step)", descricao: "A taxa de variação da variável de controle a cada iteração (i++, i += 2, i--).", exemplo: "i += 5" },
      { termo: "Escopo de for", descricao: "Variáveis declaradas com let no cabeçalho do for existem apenas durante o laço.", exemplo: "for (let i = 0; ...)" }
    ]
  },
  {
    aula: 8,
    modulo: "Módulo 2: Estruturas de Repetição",
    titulo: "Tipos de Dados Complexos e Iterações com Laços",
    teoria: `Tipos de dados complexos (estruturados) como **Arrays** (vetores) e **Objetos literais** permitem armazenar múltiplos valores sob uma mesma referência na memória.

### 1. Arrays e Índices
- Um array é uma lista ordenada de valores indexada a partir do zero (\`0\`).
- A propriedade \`.length\` informa em tempo real o número total de elementos presentes no array.
- O último elemento sempre está na posição \`array.length - 1\`.

### 2. Iterando em Arrays com \`for\` Clássico
Ao combinar o laço \`for\` com a propriedade \`.length\`, podemos percorrer e processar cada elemento da coleção de forma sequencial.`,
    exemploNarrativo: `**Nayara** e **Phablo** criaram uma lista com as notas dos projetos práticos dos estudantes do 1º Ano. Eles utilizam um laço \`for\` para inspecionar cada trabalho entregue e identificar quais tiraram nota máxima:`,
    codigoExemplo: `// Lista de estudantes e notas gerenciada por Nayara e Phablo
const alunos = ["Nayara", "Phablo", "Hevelyn", "João Guilherme", "Lara", "Khetlen"];
const notasProjetos = [9.5, 8.0, 10.0, 8.5, 9.0, 7.5];

console.log(\`Total de estudantes na turma: \${alunos.length}\`);

// Percorrendo a lista com for clássico baseado em índice
for (let i = 0; i < alunos.length; i++) {
  const nome = alunos[i];
  const nota = notasProjetos[i];
  const status = nota >= 9.0 ? "⭐ Destaque Acadêmico" : "Aprovado";
  
  console.log(\`[\${i + 1}] Estudante: \${nome} - Nota: \${nota} (\${status})\`);
}`,
    desafioResolvido: `### 🛠️ Desafio da Aula: Localizador do Maior Valor em um Array
**Problema:** Sem utilizar métodos prontos como \`Math.max\`, utilize um laço \`for\` para encontrar o maior número dentro de uma lista arbitrária de pontuações de jogos.

\`\`\`javascript
// Solução desenvolvida por Nayara e Phablo:
const pontuacoes = [1420, 3890, 2150, 4800, 3100, 4750];
let maiorPontuacao = pontuacoes[0];
let indiceCampeao = 0;

for (let i = 1; i < pontuacoes.length; i++) {
  if (pontuacoes[i] > maiorPontuacao) {
    maiorPontuacao = pontuacoes[i];
    indiceCampeao = i;
  }
}

console.log(\`Placar geral: [\${pontuacoes.join(", ")}]\`);
console.log(\`Maior pontuação registrada: \${maiorPontuacao} pontos (Posição \${indiceCampeao})\`);
\`\`\``,
    termos: [
      { termo: "Array", descricao: "Estrutura de dados ordenada que armazena uma sequência de elementos indexados a partir de 0.", exemplo: "const lista = [1, 2, 3];" },
      { termo: "array.length", descricao: "Propriedade numérica que retorna a quantidade total de elementos presentes no array.", exemplo: "lista.length // 3" },
      { termo: "Índice (Index)", descricao: "Posição numérica de um item dentro de uma estrutura ordenada (começa em 0).", exemplo: "lista[0]" },
      { termo: "Tipo por Referência", descricao: "Objetos e arrays guardam o endereço de memória onde os dados residem, não o valor direto.", exemplo: "const b = a;" },
      { termo: "Iteração Sequencial", descricao: "Ato de percorrer cada elemento de uma lista do primeiro até o último.", exemplo: "for (let i = 0; i < arr.length; i++)" }
    ]
  },
  {
    aula: 9,
    modulo: "Módulo 2: Estruturas de Repetição",
    titulo: "Estruturas de Repetição com Acumuladores e Contadores",
    teoria: `Na construção de algoritmos robustos, o uso coordenado de **contadores** e **acumuladores** é essencial para extrair estatísticas de conjuntos de dados.

### 1. Contadores
Variáveis incrementadas em valor fixo (usualmente \`+1\`) toda vez que um determinado evento de interesse ocorre.
- Exemplo: Quantidade de alunos aprovados, quantidade de números ímpares encontrados.

### 2. Acumuladores (Somadores)
Variáveis que recebem somas de grandezas variáveis ao longo das iterações do laço.
- Exemplo: Soma dos salários de uma empresa, soma de todas as notas para cálculo de média aritmética.

### 3. Padrão Algorítmico:
\`\`\`javascript
let contador = 0;
let acumulador = 0;

for (let item of colecao) {
  if (condicao(item)) {
    contador++;
    acumulador += item.valor;
  }
}
const media = contador > 0 ? acumulador / contador : 0;
\`\`\``,
    exemploNarrativo: `**Hevelyn** e **Lara** estão organizando a campanha de arrecadação de alimentos para a gincana solidária do 1º Ano. Elas precisam calcular o total de quilos arrecadados, quantos lotes ultrapassaram a meta e a média de quilos por doação:`,
    codigoExemplo: `const doacoesKg = [12.5, 8.0, 25.0, 15.5, 30.0, 6.5, 18.0];

let totalKg = 0;         // Acumulador
let doacoesDestaque = 0; // Contador (doações acima de 15kg)

for (let i = 0; i < doacoesKg.length; i++) {
  const kg = doacoesKg[i];
  totalKg += kg; // acumulando
  
  if (kg >= 15.0) {
    doacoesDestaque++; // contando
  }
}

const mediaPorDoacao = totalKg / doacoesKg.length;

console.log(\`=== Balanço da Gincana - Hevelyn & Lara ===\`);
console.log(\`Total arrecadado: \${totalKg.toFixed(1)} kg\`);
console.log(\`Doações de destaque (>= 15kg): \${doacoesDestaque} de \${doacoesKg.length}\`);
console.log(\`Média de quilos por doação: \${mediaPorDoacao.toFixed(2)} kg\`);`,
    desafioResolvido: `### 🛠️ Desafio da Aula: Análise de Notas da Turma com Status
**Problema:** Dado um array com as notas da turma do 1º Ano, calcule: a média geral da sala, a quantidade de alunos acima da média e o percentual de aprovação (nota >= 7.0).

\`\`\`javascript
// Solução criada por Hevelyn e Lara:
const notasTurma = [7.5, 6.0, 8.5, 9.0, 5.5, 10.0, 7.0, 8.0];
let somaNotas = 0;
let aprovados = 0;

for (let i = 0; i < notasTurma.length; i++) {
  somaNotas += notasTurma[i];
  if (notasTurma[i] >= 7.0) {
    aprovados++;
  }
}

const mediaTurma = somaNotas / notasTurma.length;
const percentualAprovacao = (aprovados / notasTurma.length) * 100;

console.log(\`Média Geral da Sala: \${mediaTurma.toFixed(2)}\`);
console.log(\`Total de Aprovados: \${aprovados}/\${notasTurma.length}\`);
console.log(\`Índice de Sucesso: \${percentualAprovacao.toFixed(1)}%\`);
\`\`\``,
    termos: [
      { termo: "Contador", descricao: "Variável que rastreia a quantidade de vezes que uma condição foi atendida no laço.", exemplo: "totalAprovados++" },
      { termo: "Acumulador", descricao: "Variável que acumula a soma de valores variáveis a cada ciclo do laço.", exemplo: "somaTotal += preco" },
      { termo: "Média Aritmética", descricao: "Quociente entre o valor acumulado e o número de itens válidos contados.", exemplo: "media = acumulador / contador" },
      { termo: "Flag / Sentinela", descricao: "Variável booleana usada para sinalizar que um estado especial foi encontrado no laço.", exemplo: "let achou = false;" },
      { termo: "+= (Atribuição com Soma)", descricao: "Abreviação para x = x + y; muito comum em acumuladores numéricos.", exemplo: "total += valor;" }
    ]
  },
  {
    aula: 10,
    modulo: "Módulo 2: Estruturas de Repetição",
    titulo: "Aprendizagem Baseada em Problemas (ABP): Algoritmos e Repetições",
    teoria: `A metodologia ABP (Aprendizagem Baseada em Problemas) desafia os estudantes a estruturar soluções computacionais completas para resolver problemas do mundo real, combinando decisões, laços e estruturas de dados.

### Etapas da Resolução Algorítmica:
1. **Compreensão do Problema:** Identificar entradas necessárias, regras de negócio e saídas desejadas.
2. **Decomposição:** Quebrar o problema maior em subproblemas tratáveis (ex: validação, processamento, sumarização).
3. **Padrões de Laços:** Escolher o laço adequado (\`for\` para intervalos fixos, \`while\` para validações e condições dinâmicas).
4. **Verificação de Limites:** Testar casos de borda (coleção vazia, valores negativos, entradas extremas).`,
    exemploNarrativo: `**Khetlen** e **Phablo** são contratados para criar o sistema de controle de acesso e monitoramento térmico dos servidores da CESAR School. O sistema deve receber leituras periódicas de sensores de temperatura, descartar ruídos e alertar caso haja superaquecimento consecutivo:`,
    codigoExemplo: `// Leituras térmicas em graus Celsius capturadas pelos sensores
const leiturasSensores = [38.5, 41.0, 42.5, 45.0, 46.2, 48.0, 39.0];
const TEMPERATURA_CRITICA = 45.0;

let alertasEmitidos = 0;
let superaquecimentoConsecutivo = 0;
let sistemaEstavel = true;

console.log("=== Monitoramento do Servidor - Khetlen & Phablo ===");

for (let i = 0; i < leiturasSensores.length; i++) {
  const tempAtual = leiturasSensores[i];
  
  if (tempAtual >= TEMPERATURA_CRITICA) {
    alertasEmitidos++;
    superaquecimentoConsecutivo++;
    console.warn(\`⚠️ ALERTA: Leitura \${i + 1} em \${tempAtual}°C excede o limite crítico!\`);
    
    if (superaquecimentoConsecutivo >= 3) {
      console.error("🚨 PERIGO: 3 leituras críticas consecutivas! Acionando resfriamento de emergência.");
      sistemaEstavel = false;
      break; // Interrupção de emergência
    }
  } else {
    superaquecimentoConsecutivo = 0; // Restaura estado seguro
  }
}

console.log(\`Relatório Final: Alertas totais: \${alertasEmitidos} | Sistema Estável: \${sistemaEstavel}\`);`,
    desafioResolvido: `### 🛠️ Desafio da Aula: Simulação de Caixa Eletrônico (Distribuição de Cédulas)
**Problema:** Dado um valor de saque inteiro (ex: R$ 380,00), determine a quantidade mínima de cédulas de R$ 100, R$ 50, R$ 20 e R$ 10 necessárias para compor o valor, utilizando estruturas de repetição e decremento.

\`\`\`javascript
// Solução criada por Khetlen e Phablo:
let valorSaque = 380;
const cedulasDisponiveis = [100, 50, 20, 10];
const resultadoCedulas = {};

console.log(\`Solicitação de saque: R$ \${valorSaque},00\`);

for (let i = 0; i < cedulasDisponiveis.length; i++) {
  const cedula = cedulasDisponiveis[i];
  let quantidade = 0;
  
  while (valorSaque >= cedula) {
    quantidade++;
    valorSaque -= cedula;
  }
  
  if (quantidade > 0) {
    resultadoCedulas[\`R$ \${cedula}\`] = quantidade;
  }
}

console.log("Distribuição otimizada de cédulas:", resultadoCedulas);
\`\`\``,
    termos: [
      { termo: "ABP (PBL)", descricao: "Aprendizagem Baseada em Problemas; metodologia centrada na resolução prática de cenários reais.", exemplo: "Projetos práticos do CESAR" },
      { termo: "break", descricao: "Instrução que interrompe imediatamente o laço de repetição corrente.", exemplo: "if (achou) break;" },
      { termo: "continue", descricao: "Instrução que salta o restante da iteração atual e avança direto para a próxima.", exemplo: "if (ignorar) continue;" },
      { termo: "Caso de Borda (Edge Case)", descricao: "Situações extremas de teste como listas vazias, valores nulos ou limites numéricos.", exemplo: "Array com tamanho 0" },
      { termo: "Algoritmo Guloso (Greedy)", descricao: "Estratégia algorítmica que faz a escolha localmente ótima a cada passo (ex: caixa eletrônico).", exemplo: "Usar cédulas maiores primeiro" }
    ]
  }
];
