// Módulo 3: Funções e Modularização (Aulas 11 a 15)

module.exports = [
  {
    aula: 11,
    modulo: "Módulo 3: Funções e Modularização",
    titulo: "Funções: Conceito, Parâmetros e Reutilização de Código",
    teoria: `Funções são blocos autônomos de código nomeados que agrupam um conjunto de instruções para desempenhar uma tarefa específica. São a principal ferramenta para aplicar o princípio **DRY (Don't Repeat Yourself)** na engenharia de software.

### Benefícios das Funções:
1. **Reutilização:** O código é escrito uma única vez e pode ser executado centenas de vezes.
2. **Abstração:** O usuário da função só precisa saber o que ela faz (seus parâmetros e retorno), não como ela funciona internamente.
3. **Manutenibilidade:** Qualquer correção ou evolução é centralizada em um só ponto do código.

### Parâmetros e Argumentos:
- **Parâmetros:** Variáveis declaradas na assinatura da função que recebem os dados de entrada.
- **Argumentos:** Os valores concretos passados para a função no momento de sua chamada (invocação).
- **Parâmetros Padrão (Default Parameters):** Valores predefinidos atribuídos caso nenhum argumento seja informado.`,
    exemploNarrativo: `**Nayara** e **João Guilherme** estão criando o sistema de emissão de crachás e certificados digitais para os workshops de tecnologia do 1º Ano. **Nayara** escreve funções modulares que recebem os dados de cada participante:`,
    codigoExemplo: `// Nayara declara uma função com parâmetros padrão
function gerarCrachaEstudante(nome, turma = "1º Ano DS", cargo = "Estudante") {
  console.log("-----------------------------------------");
  console.log(\`🎫 CRACHÁ OFICIAL - CESAR SCHOOL\`);
  console.log(\`Nome: \${nome.toUpperCase()}\`);
  console.log(\`Turma: \${turma}\`);
  console.log(\`Função no Evento: \${cargo}\`);
  console.log("-----------------------------------------");
}

// Invocando a função passando argumentos concretos
gerarCrachaEstudante("Nayara Fernandes", "1º Ano DS", "Líder de Equipe");
gerarCrachaEstudante("João Guilherme", "1º Ano DS", "Desenvolvedor Backend");
gerarCrachaEstudante("Phablo Henrique"); // Usa os parâmetros padrão!`,
    desafioResolvido: `### 🛠️ Desafio da Aula: Calculadora de Conversão de Temperatura
**Problema:** Desenvolva uma função modular que receba uma temperatura em graus Celsius e a converta para Fahrenheit e Kelvin, exibindo as três grandezas formatadas.

\`\`\`javascript
// Solução criada por Nayara e João Guilherme:
function converterCelsius(tempC) {
  const fahrenheit = (tempC * 9/5) + 32;
  const kelvin = tempC + 273.15;
  
  console.log(\`🌡️ \${tempC}°C equivalem a:\`);
  console.log(\`   -> \${fahrenheit.toFixed(1)}°F\`);
  console.log(\`   -> \${kelvin.toFixed(2)} K\`);
}

converterCelsius(25); // Temperatura ambiente agradável
converterCelsius(0);  // Ponto de congelamento da água
\`\`\``,
    termos: [
      { termo: "Função", descricao: "Sub-rotina que agrupa instruções executáveis sob um nome para reaproveitamento.", exemplo: "function saudar() {}" },
      { termo: "Parâmetro", descricao: "Variável listada na definição da função para receber dados externos.", exemplo: "function soma(a, b)" },
      { termo: "Argumento", descricao: "Valor real transmitido para a função quando ela é chamada.", exemplo: "soma(10, 20)" },
      { termo: "DRY", descricao: "Princípio 'Don't Repeat Yourself' que orienta a não duplicar lógica de código.", exemplo: "Modularizar em funções" },
      { termo: "Parâmetro Padrão", descricao: "Recurso do ES6 que permite definir valores default para parâmetros ausentes.", exemplo: "function(role = 'Aluno')" }
    ]
  },
  {
    aula: 12,
    modulo: "Módulo 3: Funções e Modularização",
    titulo: "Funções com Retorno (return) e Escopo de Variáveis",
    teoria: `Por padrão, em JavaScript, toda função que termina sem uma instrução explícita retorna \`undefined\`. A palavra-chave \`return\` é usada para **enviar de volta um valor** para quem chamou a função, além de **interromper imediatamente** a sua execução.

### Escopo e Ciclo de Vida:
- **Escopo Global:** Variáveis declaradas fora de qualquer função/bloco são acessíveis em qualquer ponto da aplicação.
- **Escopo Local de Função:** Variáveis declaradas dentro do corpo de uma função só existem durante a execução daquela função.
- **Cláusulas de Guarda (Guard Clauses):** Prática recomendada de Clean Code em que verificações e validações de erro são feitas logo no início da função com \`return\` antecipado, eliminando aninhamentos excessivos de \`if-else\`.`,
    exemploNarrativo: `**Phablo** e **Lara** estão desenvolvendo o mecanismo de pontuação e cálculo de bônus do minigame do 1º Ano. **Phablo** cria funções puras com \`return\` para que o placar possa ser aproveitado em outras partes da interface:`,
    codigoExemplo: `// Phablo cria uma função com retorno e cláusulas de guarda
function calcularPontuacaoFinal(pontosBase, tempoSegundos, penalidades) {
  // Cláusula de guarda: validação de dados
  if (pontosBase < 0 || tempoSegundos <= 0) {
    return 0; // Encerra imediatamente com retorno seguro
  }

  const bonusVelocidade = tempoSegundos < 60 ? 500 : 100;
  const deducaoPenalidade = penalidades * 50;
  
  const score = pontosBase + bonusVelocidade - deducaoPenalidade;
  return score > 0 ? score : 0;
}

// Lara utiliza os retornos das funções para atualizar o ranking
const scorePhablo = calcularPontuacaoFinal(1200, 45, 1);
const scoreLara = calcularPontuacaoFinal(1500, 75, 2);

console.log(\`Placar Final de Phablo: \${scorePhablo} pts\`);
console.log(\`Placar Final de Lara: \${scoreLara} pts\`);
console.log(\`Campeão da rodada: \${scorePhablo > scoreLara ? "Phablo" : "Lara"}\`);`,
    desafioResolvido: `### 🛠️ Desafio da Aula: Calculadora de Índice de Massa Corporal (IMC)
**Problema:** Crie uma função que receba peso (kg) e altura (m), calcule o IMC e retorne uma string com o valor numérico e a faixa correspondente (Abaixo do peso, Peso normal, Sobrepeso, Obesidade).

\`\`\`javascript
// Solução implementada por Phablo e Lara:
function classificarIMC(peso, altura) {
  if (peso <= 0 || altura <= 0) return "Valores inválidos";
  
  const imc = peso / (altura * altura);
  let classificacao = "";

  if (imc < 18.5) classificacao = "Abaixo do peso";
  else if (imc < 25.0) classificacao = "Peso normal";
  else if (imc < 30.0) classificacao = "Sobrepeso";
  else classificacao = "Obesidade";

  return \`IMC: \${imc.toFixed(2)} (\${classificacao})\`;
}

console.log(classificarIMC(65, 1.70));
console.log(classificarIMC(85, 1.75));
\`\`\``,
    termos: [
      { termo: "return", descricao: "Palavra-chave que encerra a função e envia um valor resultante para quem a invocou.", exemplo: "return resultado;" },
      { termo: "Guard Clause", descricao: "Retorno antecipado logo no início da função para validar argumentos e evitar if/else aninhados.", exemplo: "if (!id) return null;" },
      { termo: "Escopo Local", descricao: "Região interna de uma função onde as variáveis locais nascem e morrem a cada execução.", exemplo: "let interno = 5;" },
      { termo: "Função Pura", descricao: "Função que sempre retorna o mesmo resultado para os mesmos argumentos e não produz efeitos colaterais.", exemplo: "const soma = (a,b) => a+b;" },
      { termo: "undefined", descricao: "Valor primitivo retornado automaticamente quando uma função não possui instrução return.", exemplo: "const x = console.log();" }
    ]
  },
  {
    aula: 13,
    modulo: "Módulo 3: Funções e Modularização",
    titulo: "Expressões de Função (Function Expressions) e Cidadãos de Primeira Classe",
    teoria: `Em JavaScript, as funções são **Cidadãos de Primeira Classe (First-Class Citizens)**. Isso significa que funções podem ser:
1. Atribuídas a variáveis ou propriedades de objetos.
2. Passadas como argumentos para outras funções.
3. Retornadas por outras funções (Higher-Order Functions).

### Diferença Fundamental: Declaração vs Expressão
- **Function Declaration (\`function nome() {}\`):** Sofre hoisting completo. Pode ser chamada no código **antes** da linha onde foi declarada.
- **Function Expression (\`const nome = function() {}\`):** A variável que armazena a função sofre hoisting como \`undefined\` (se com var) ou fica na Zona Morta Temporal (com \`const\`/\`let\`). **Não pode** ser chamada antes de sua definição, promovendo um fluxo de código mais estrito e previsível.`,
    exemploNarrativo: `**Khetlen** e **Hevelyn** estão criando a biblioteca de utilitários matemáticos e de formatação financeira para o 1º Ano. **Khetlen** demonstra a flexibilidade de armazenar funções em constantes e passá-las dinamicamente:`,
    codigoExemplo: `// Khetlen define funções anônimas atribuídas a constantes (Function Expressions)
const formatarMoeda = function(valor) {
  return \`R$ \${valor.toFixed(2).replace(".", ",")}\`;
};

const aplicarDescontoEstudante = function(preco, percentual = 10) {
  const desconto = preco * (percentual / 100);
  return preco - desconto;
};

// Hevelyn utiliza as expressões de função para processar um pedido
const livroLogica = 79.90;
const valorFinal = aplicarDescontoEstudante(livroLogica, 15);

console.log(\`Livro selecionado por Hevelyn: \${formatarMoeda(livroLogica)}\`);
console.log(\`Valor com desconto de 15%: \${formatarMoeda(valorFinal)}\`);

// Demonstração de função como cidadão de primeira classe
const operacoes = [formatarMoeda, aplicarDescontoEstudante];
console.log("Khetlen confirma tipo do item no array:", typeof operacoes[0]); // function`,
    desafioResolvido: `### 🛠️ Desafio da Aula: Calculadora de Operações Dinâmicas (Dispatcher)
**Problema:** Crie um objeto ou mapa contendo expressões de função para as 4 operações básicas (+, -, *, /) e uma função executora que receba a operação desejada por string e dois operandos.

\`\`\`javascript
// Solução criada por Khetlen e Hevelyn:
const operacoesMatematicas = {
  somar: function(a, b) { return a + b; },
  subtrair: function(a, b) { return a - b; },
  multiplicar: function(a, b) { return a * b; },
  dividir: function(a, b) { return b !== 0 ? a / b : "Erro: divisão por zero"; }
};

function calcular(operacao, x, y) {
  const fn = operacoesMatematicas[operacao];
  if (typeof fn === "function") {
    return fn(x, y);
  }
  return "Operação não suportada";
}

console.log("10 + 5 =", calcular("somar", 10, 5));
console.log("10 * 5 =", calcular("multiplicar", 10, 5));
console.log("10 / 0 =", calcular("dividir", 10, 0));
\`\`\``,
    termos: [
      { termo: "Function Expression", descricao: "Criação de uma função atribuída diretamente a uma variável ou constante.", exemplo: "const fn = function() {};" },
      { termo: "First-Class Citizens", descricao: "Capacidade de tratar funções como qualquer outro valor (passar por parâmetro, retornar).", exemplo: "const lista = [fn1, fn2];" },
      { termo: "Função Anônima", descricao: "Função declarada sem um identificador de nome próprio após a palavra-chave function.", exemplo: "function(x) { return x; }" },
      { termo: "Hoisting de Expressão", descricao: "Expressões de função não podem ser executadas antes de sua linha de inicialização.", exemplo: "ReferenceError se chamada antes" },
      { termo: "Higher-Order Function", descricao: "Função que recebe outra função como parâmetro ou retorna uma função.", exemplo: "executar(fn, 10)" }
    ]
  },
  {
    aula: 14,
    modulo: "Módulo 3: Funções e Modularização",
    titulo: "Callbacks e Temporizadores: setTimeout e setInterval",
    teoria: `Em JavaScript, uma **Callback** é uma função passada como argumento para outra função, para ser executada ("chamada de volta") após a conclusão de uma rotina ou evento.

### Temporizadores Nativos:
1. **\`setTimeout(callback, delayMs, ...args)\`:**
   - Agenda a execução única da callback após o intervalo de tempo informado em milissegundos (\`delayMs\`).
   - Retorna um identificador numérico (\`timeoutId\`) que pode ser cancelado via \`clearTimeout(timeoutId)\`.
2. **\`setInterval(callback, intervaloMs, ...args)\`:**
   - Executa a callback repetidamente a cada intervalo especificado de tempo.
   - Retorna um \`intervalId\` que deve ser cancelado via \`clearInterval(intervalId)\` para evitar vazamentos de memória e processos zumbis.`,
    exemploNarrativo: `**Nayara** e **Phablo** estão programando um simulador de corrida de carrinhos autônomos na pista da escola. **Nayara** usa o \`setTimeout\` para a contagem de largada e **Phablo** usa o \`setInterval\` para atualizar a posição dos carrinhos a cada segundo:`,
    codigoExemplo: `console.log("🏁 Nayara aciona o semáforo de largada...");

// setTimeout: Executa após 1000ms (1 segundo)
setTimeout(() => {
  console.log("🟡 Atenção: Pilotos prontos!");
}, 1000);

// Phablo: Cronômetro de voltas com setInterval e cancelamento
let volta = 1;
const cronometroId = setInterval(() => {
  console.log(\`🏎️ Phablo na volta \${volta}/3...\`);
  volta++;

  if (volta > 3) {
    clearInterval(cronometroId); // Encerra o intervalo!
    console.log("🏁 Corrida finalizada com sucesso por Phablo!");
  }
}, 500); // a cada meio segundo para demonstração rápida`,
    desafioResolvido: `### 🛠️ Desafio da Aula: Função de Notificação Temporizada com Cancelador
**Problema:** Crie uma função que exiba uma mensagem de boas-vindas após 3 segundos, mas forneça um mecanismo para cancelar a notificação caso uma condição de interrupção seja atendida.

\`\`\`javascript
// Solução criada por Nayara e Phablo:
function agendarNotificacao(mensagem, atrasoMs) {
  console.log(\`Agendando notificação para daqui a \${atrasoMs / 1000}s...\`);
  
  const timerId = setTimeout(() => {
    console.log(\`🔔 NOTIFICAÇÃO: \${mensagem}\`);
  }, atrasoMs);

  return {
    cancelar: () => {
      clearTimeout(timerId);
      console.log("🛑 Notificação cancelada antes do disparo!");
    }
  };
}

const alertaNayara = agendarNotificacao("Hora da aula prática de robótica!", 3000);
// Se necessário, basta invocar: alertaNayara.cancelar();
\`\`\``,
    termos: [
      { termo: "Callback", descricao: "Função fornecida como argumento para outra função para execução posterior.", exemplo: "btn.addEventListener('click', callback)" },
      { termo: "setTimeout", descricao: "Executa uma função uma única vez após decorrido o tempo estipulado em milissegundos.", exemplo: "setTimeout(() => {}, 1000)" },
      { termo: "setInterval", descricao: "Executa uma função repetidamente em intervalos contínuos de tempo.", exemplo: "setInterval(() => {}, 2000)" },
      { termo: "clearTimeout", descricao: "Cancela a execução de um temporizador agendado com setTimeout.", exemplo: "clearTimeout(timerId)" },
      { termo: "clearInterval", descricao: "Interrompe as repetições periódicas de um intervalo criado com setInterval.", exemplo: "clearInterval(intervalId)" }
    ]
  },
  {
    aula: 15,
    modulo: "Módulo 3: Funções e Modularização",
    titulo: "Arrow Functions: Sintaxe Moderna, Retorno Implícito e this Léxico",
    teoria: `Introduzidas no ES6 (2015), as **Arrow Functions** (funções de seta) trouxeram uma sintaxe muito mais limpa e concisa para declaração de funções em JavaScript.

### Sintaxe e Recursos:
1. **Sintaxe Completa:** \`(a, b) => { return a + b; }\`
2. **Retorno Implícito de Uma Linha:** Quando a função possui apenas uma expressão, as chaves \`{}\` e a palavra \`return\` podem ser omitidas: \`(a, b) => a + b\`
3. **Parâmetro Único:** Quando há exatamente um parâmetro, os parênteses são opcionais: \`x => x * 2\`
4. **Sem Parâmetros:** Parênteses vazios são obrigatórios: \`() => "Olá"\`
5. **\`this\` Léxico:** Ao contrário das funções tradicionais com \`function\`, arrow functions **não criam seu próprio contexto de \`this\`**; elas herdam o \`this\` do escopo onde foram definidas.`,
    exemploNarrativo: `**Hevelyn**, **Lara** e **João Guilherme** estão refatorando um conjunto de filtros de dados dos estudantes do 1º Ano. Elas querem substituir funções verbosas por arrow functions ultra-limpas de uma linha:`,
    codigoExemplo: `// Refatoração de funções tradicionais para Arrow Functions por Hevelyn
// Antes: const dobrar = function(n) { return n * 2; };
// Moderno com Arrow Function:
const dobrar = n => n * 2;
const somar = (a, b) => a + b;
const saudar = nome => \`Olá, \${nome}! Bem-vindo(a) ao 1º Ano.\`;

console.log(saudar("Hevelyn"));
console.log("Dobro de 21:", dobrar(21));
console.log("Soma de 30 + 12:", somar(30, 12));

// Lara aplicando arrow functions com arrays
const notas = [7.0, 8.5, 9.0, 10.0];
const notasComBonus = notas.map(nota => nota + 0.5);

console.log("Notas originais:", notas);
console.log("Notas de Lara com bônus de participação:", notasComBonus);`,
    desafioResolvido: `### 🛠️ Desafio da Aula: Coleção de Utilitários de String e Matemática com Arrow Functions
**Problema:** Crie um conjunto de 3 arrow functions em linha única: uma para calcular área de retângulo, uma para verificar se número é par e uma para formatar um nome em maiúsculas com exclamação.

\`\`\`javascript
// Solução criada por Hevelyn, Lara e João Guilherme:
const calcularAreaRetangulo = (largura, altura) => largura * altura;
const ehNumeroPar = n => n % 2 === 0;
const gritarNome = nome => \`\${nome.trim().toUpperCase()}!\`;

console.log("Área de 5m x 8m:", calcularAreaRetangulo(5, 8), "m²");
console.log("14 é par?", ehNumeroPar(14));
console.log("15 é par?", ehNumeroPar(15));
console.log("Nome em destaque:", gritarNome("  joão guilherme  "));
\`\`\``,
    termos: [
      { termo: "Arrow Function", descricao: "Sintaxe concisa para funções usando o operador '=>', introduzida no ES6.", exemplo: "const f = (x) => x * x;" },
      { termo: "Retorno Implícito", descricao: "Omissão de chaves e de 'return' em arrow functions de expressão única.", exemplo: "(a, b) => a + b" },
      { termo: "this Léxico", descricao: "Característica das arrow functions de herdar o valor de 'this' do escopo circundante.", exemplo: "Herda do escopo pai" },
      { termo: "Função Anônima Curta", descricao: "Uso frequente de arrow functions como argumentos diretos em métodos de array.", exemplo: "arr.map(x => x * 2)" },
      { termo: "ES6 (ECMAScript 2015)", descricao: "A edição que revolucionou o JavaScript com classes, arrow functions, let e const.", exemplo: "Padrão moderno" }
    ]
  }
];
