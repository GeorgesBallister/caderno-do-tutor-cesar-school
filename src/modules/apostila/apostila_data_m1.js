// Módulo 1: Fundamentos da Linguagem, Variáveis e Operadores (Aulas 01 a 05)

module.exports = [
  {
    aula: 1,
    modulo: "Módulo 1: Fundamentos de JavaScript",
    titulo: "Introdução ao JavaScript, História e Ambiente de Execução",
    teoria: `O JavaScript nasceu em 1995, concebido por Brendan Eich em apenas 10 dias enquanto trabalhava na Netscape Communications. Inicialmente chamado de Mocha e depois LiveScript, foi renomeado para **JavaScript** para surfar na popularidade da linguagem Java, embora suas naturezas sejam completamente diferentes. Enquanto Java é uma linguagem fortemente tipada e compilada em bytecode, o JavaScript foi criado como uma linguagem leve de script para a web.

Com o crescimento da "Guerra dos Navegadores" entre o Netscape Navigator e o Internet Explorer da Microsoft (que criou sua própria versão, o JScript), surgiu a necessidade urgente de padronização. Em 1997, o padrão **ECMAScript (ECMA-262)** foi oficializado pela ECMA International. Desde a publicação do revolucionário **ES6 (ECMAScript 2015)**, a linguagem recebe atualizações anuais contínuas.

### Principais Características Técnicas do JavaScript:
1. **Interpretada / JIT (Just-In-Time):** Os navegadores modernos (como o Google Chrome através da engine V8) utilizam compiladores JIT que traduzem o código JavaScript diretamente para código de máquina em tempo de execução, garantindo altíssimo desempenho.
2. **Tipagem Dinâmica e Fraca:** O tipo de uma variável é inferido em tempo de execução e pode ser reatribuído para tipos distintos.
3. **Multiparadigma:** Suporta Programação Estruturada, Programação Orientada a Objetos (baseada em protótipos e classes) e Programação Funcional (funções de primeira classe e funções puras).
4. **Single-Threaded e Não Bloqueante:** Opera com uma pilha de execução única (Call Stack), gerenciando operações concorrentes por meio do mecanismo de **Event Loop**.
5. **Ambiente de Execução:** Pode ser executado em navegadores web, em servidores (via Node.js/Deno/Bun), em microcontroladores e em ferramentas online como o **CodePen** e o **Console do DevTools**.`,
    exemploNarrativo: `A turma do 1º Ano do CESAR está no laboratório iniciando sua jornada em programação web. 

**Nayara** abre o CodePen para criar seu primeiro script que verifica as características da máquina virtual do navegador. Enquanto isso, **Phablo** deseja inspecionar como a engine V8 processa comandos diretamente no console do DevTools:`,
    codigoExemplo: `// Nayara inicializa suas primeiras mensagens no console e verifica o ambiente
console.log("Olá, mundo! Bem-vindos ao curso de JavaScript do CESAR!");

const estudante = "Nayara";
const turma = "1º Ano - Desenvolvimento de Sistemas";
const anoLetivo = 2026;

console.log(\`Estudante: \${estudante} | Turma: \${turma} | Ano: \${anoLetivo}\`);

// Phablo demonstrando a tipagem dinâmica do JavaScript
let statusMissao = "Configurando ambiente no CodePen";
console.log("Status de Phablo:", statusMissao, "| Tipo:", typeof statusMissao);

// Reatribuindo para outro tipo dinamicamente
statusMissao = 100; // 100% configurado
console.log("Status atualizado:", statusMissao, "% | Novo tipo:", typeof statusMissao);`,
    desafioResolvido: `### 🛠️ Desafio da Aula: Painel de Boas-Vindas do Estudante
**Problema:** Crie um script que receba o nome do aluno do 1º Ano, a disciplina e exiba uma mensagem formatada de boas-vindas no console, informando também a versão padronizada da linguagem (JavaScript Moderno).

\`\`\`javascript
// Solução desenvolvida por Nayara e Phablo:
const escola = "CESAR School";
const aluno1 = "Nayara Fernandes";
const aluno2 = "Phablo Henrique";
const versaoJS = "ECMAScript Moderno (ES6+)";

function exibirBoasVindas(aluno, curso) {
  console.log("=========================================");
  console.log(\`🎓 Bem-vindo(a) à \${escola}!\`);
  console.log(\`Aluno(a): \${aluno}\`);
  console.log(\`Curso: \${curso}\`);
  console.log(\`Padrão Tecnológico: \${versaoJS}\`);
  console.log("=========================================");
}

exibirBoasVindas(aluno1, "Lógica e Algoritmos com JavaScript");
exibirBoasVindas(aluno2, "Lógica e Algoritmos com JavaScript");
\`\`\``,
    termos: [
      { termo: "ECMAScript (ES)", descricao: "Especificação e padrão internacional para a linguagem JavaScript mantida pela ECMA International.", exemplo: "ES6, ES2020, ES2026" },
      { termo: "Engine V8", descricao: "Motor de alta performance desenvolvido pelo Google (usado no Chrome e Node.js) que compila JS em código de máquina.", exemplo: "Execução JIT do Chrome" },
      { termo: "Tipagem Dinâmica", descricao: "Característica em que os tipos de dados são associados aos valores e não às variáveis, sendo verificados em tempo de execução.", exemplo: "let x = 10; x = 'texto';" },
      { termo: "Console", descricao: "Interface do navegador ou terminal utilizada para exibir mensagens, erros e depurar código.", exemplo: "console.log('Mensagem');" },
      { termo: "CodePen", descricao: "Ambiente online de desenvolvimento colaborativo e prototipação rápida para HTML, CSS e JavaScript.", exemplo: "https://codepen.io" }
    ]
  },
  {
    aula: 2,
    modulo: "Módulo 1: Fundamentos de JavaScript",
    titulo: "Tipos de Dados, Declaração de Variáveis (var, let, const), Entradas e Saídas",
    teoria: `Em JavaScript moderno, a manipulação de dados é estruturada a partir de tipos primitivos e estruturas complexas.

### 1. Tipos de Dados Primitivos
- **String:** Cadeia de caracteres alfanuméricos (\`"texto"\`, \`'texto'\`, \`\`template string\`\`).
- **Number:** Valores numéricos inteiros e decimais (ponto flutuante), incluindo \`Infinity\` e \`NaN\` (Not-a-Number).
- **Boolean:** Representa estados de verdade lógica (\`true\` ou \`false\`).
- **Undefined:** Variável que foi declarada, mas ainda não recebeu atribuição de valor.
- **Null:** Ausência intencional de valor ou objeto nulo.
- **BigInt & Symbol:** Números inteiros de precisão arbitrária e identificadores únicos imutáveis.

### 2. Declaração de Variáveis: var vs let vs const
- \`var\` *(Legado)*: Possui escopo global ou escopo de função, sofre **hoisting** (elevação) com inicialização como \`undefined\`, e permite redeclaração no mesmo escopo. **Deve ser evitado** em projetos modernos devido à facilidade de introduzir bugs de escopo.
- \`let\`: Possui **escopo de bloco** (\`{ ... }\`), não pode ser redeclarado no mesmo escopo, e não é acessível antes de sua declaração (Zona Morta Temporal). Permite reatribuição de valor.
- \`const\`: Possui escopo de bloco e cria uma constante cujo identificador não pode ser reatribuído. Essencial para estabilidade e previsibilidade de código.

### 3. Entradas e Saídas no Navegador
- \`prompt(mensagem)\`: Exibe uma janela solicitando entrada do usuário (retorna sempre uma \`String\` ou \`null\` se cancelado).
- \`alert(mensagem)\`: Exibe uma janela modal de notificação com botão "OK".
- \`console.log(...dados)\`: Envia informações detalhadas para a aba Console do DevTools.`,
    exemploNarrativo: `**Hevelyn** e **João Guilherme** estão criando o sistema de cadastro e orçamento para a cantina da escola do 1º Ano. **Hevelyn** quer garantir que as constantes da cantina nunca sejam alteradas acidentalmente, enquanto **João** cria o cálculo de troco para as compras do intervalo:`,
    codigoExemplo: `// Constantes da escola e da cantina (valores imutáveis)
const NOME_ESCOLA = "CESAR School";
const VALOR_SALGADO = 7.50;
const VALOR_SUCO = 4.00;

// Variáveis com let (escopo de bloco e mutáveis)
let nomeEstudante = "Hevelyn Tavares";
let saldoCartao = 30.00;
let quantidadeSalgados = 2;
let quantidadeSucos = 1;

// Cálculo do total
let custoTotal = (quantidadeSalgados * VALOR_SALGADO) + (quantidadeSucos * VALOR_SUCO);
saldoCartao -= custoTotal;

console.log(\`Pedido realizado por \${nomeEstudante}:\`);
console.log(\`Total da compra: R$ \${custoTotal.toFixed(2)}\`);
console.log(\`Saldo restante de Hevelyn: R$ \${saldoCartao.toFixed(2)}\`);

// João Guilherme demonstra o comportamento de escopo com bloco
{
  let itemEspecial = "Pastel de Forno";
  const descontoCupom = 2.00;
  console.log(\`João está conferindo item promocional no bloco interno: \${itemEspecial}\`);
}
// itemEspecial não existe aqui fora! Proteção garantida pelo let/const.`,
    desafioResolvido: `### 🛠️ Desafio da Aula: Calculadora de Média Escolar Interativa
**Problema:** Colete o nome do aluno e 3 notas trimestrais. Converta as entradas de string para número, calcule a média aritmética e mostre um resumo detalhado.

\`\`\`javascript
// Solução elaborada por Hevelyn e João:
const aluno = "João Guilherme";
const nota1 = 8.5;
const nota2 = 9.0;
const nota3 = 7.5;

// Conversão garantida para número e cálculo
const media = (Number(nota1) + Number(nota2) + Number(nota3)) / 3;

console.log(\`Boletim Oficial de: \${aluno}\`);
console.log(\`Notas: [\${nota1}, \${nota2}, \${nota3}]\`);
console.log(\`Média Final: \${media.toFixed(2)}\`);
console.log(\`Aprovado direto? \${media >= 7.0 ? "SIM" : "NÃO"}\`);
\`\`\``,
    termos: [
      { termo: "let", descricao: "Declara variável com escopo de bloco e permite reatribuição de valor.", exemplo: "let pontos = 10;" },
      { termo: "const", descricao: "Declara constante de escopo de bloco que não permite reatribuição de referência.", exemplo: "const PI = 3.14159;" },
      { termo: "Escopo de Bloco", descricao: "Região delimitada por chaves {} onde variáveis let e const ficam isoladas.", exemplo: "{ let privada = true; }" },
      { termo: "Hoisting", descricao: "Comportamento do JS de elevar declarações ao topo do contexto antes da execução.", exemplo: "var x; (declarada antes)" },
      { termo: "prompt() / alert()", descricao: "Funções da janela global (window) para entrada e saída modal no navegador.", exemplo: "prompt('Seu nome:')" }
    ]
  },
  {
    aula: 3,
    modulo: "Módulo 1: Fundamentos de JavaScript",
    titulo: "Operadores Aritméticos, Atribuição, Relacionais e Lógicos",
    teoria: `Os operadores são símbolos que instruem o interpretador a realizar cálculos matemáticos, comparações e avaliações lógicas.

### 1. Operadores Aritméticos
- \`+\` Adição (e concatenação de strings).
- \`-\` Subtração.
- \`*\` Multiplicação.
- \`/\` Divisão (ponto flutuante por padrão).
- \`%\` Resto da divisão inteira (módulo).
- \`**\` Exponenciação (potência).
- \`++\` e \`--\` Incremento e decremento.

### 2. Operadores de Atribuição Composta
- \`=\` Atribuição simples.
- \`+=\`, \`-=\`, \`*=\`, \`/=\`, \`%=\`: Aplica a operação ao valor atual da variável e salva o resultado.

### 3. Operadores Relacionais (Comparações)
- \`==\` Igualdade frouxa (com coerção implícita de tipo: \`5 == "5"\` resulta em \`true\`).
- \`===\` **Igualdade estrita (identidade):** Compara valor E tipo (\`5 === "5"\` resulta em \`false\`). **Padrão recomendado pela indústria.**
- \`!=\` Desigualdade frouxa.
- \`!==\` Desigualdade estrita.
- \`>\`, \`<\`, \`>=\`, \`<=\`: Maior, menor, maior ou igual, menor ou igual.

### 4. Operadores Lógicos e Tabela-Verdade
- \`&&\` (E / AND lógico): Retorna verdadeiro se **todas** as proposições forem verdadeiras.
- \`||\` (OU / OR lógico): Retorna verdadeiro se **ao menos uma** das proposições for verdadeira.
- \`!\` (NÃO / NOT lógico): Inverte o valor lógico da proposição.`,
    exemploNarrativo: `**Lara** e **Khetlen** estão construindo o sistema de validação de acesso ao laboratório de robótica do 1º Ano. Para entrar, o estudante precisa ter idade mínima, autorização dos responsáveis e estar matriculado no módulo:`,
    codigoExemplo: `// Dados cadastrais dos estudantes do 1º Ano
const laraIdade = 15;
const laraTemAutorizacao = true;
const laraMatriculadaRobótica = true;

const georgesIdade = 16;
const georgesTemAutorizacao = false;
const georgesMatriculadoRobótica = true;

// Validação lógica composta para acesso ao laboratório
const podeAcessarLara = (laraIdade >= 14) && laraTemAutorizacao && laraMatriculadaRobótica;
const podeAcessarKhetlen = (georgesIdade >= 14) && georgesTemAutorizacao && georgesMatriculadoRobótica;

console.log(\`Lara tem acesso liberado? \${podeAcessarLara ? "SIM, BEM-VINDA!" : "ACESSO NEGADO"}\`);
console.log(\`Khetlen tem acesso liberado? \${podeAcessarKhetlen ? "SIM, BEM-VINDO!" : "ACESSO NEGADO (Falta Autorização)"}\`);

// Khetlen demonstrando a diferença crítica entre igualdade frouxa (==) e estrita (===)
const codigoBadge = "101";
const numeroBadge = 101;

console.log("Comparação frouxa ('101' == 101):", codigoBadge == numeroBadge);   // true (coerção!)
console.log("Comparação estrita ('101' === 101):", codigoBadge === numeroBadge); // false (tipos diferentes!)`,
    desafioResolvido: `### 🛠️ Desafio da Aula: Verificador de Ano Bissexto e Paridade
**Problema:** Escreva um algoritmo que teste se um número fornecido é par ou ímpar usando o operador módulo (\`%\`), e se um determinado ano é bissexto (divisível por 4 e não por 100, ou divisível por 400).

\`\`\`javascript
// Solução criada por Lara e Khetlen:
const anoAvaliado = 2024;
const numeroChecagem = 42;

// Paridade
const ehPar = (numeroChecagem % 2) === 0;
console.log(\`O número \${numeroChecagem} é: \${ehPar ? "PAR" : "ÍMPAR"}\`);

// Regra do Ano Bissexto
const ehBissexto = (anoAvaliado % 4 === 0 && anoAvaliado % 100 !== 0) || (anoAvaliado % 400 === 0);
console.log(\`O ano \${anoAvaliado} é bissexto? \${ehBissexto ? "SIM, POSSUI 366 DIAS" : "NÃO"}\`);
\`\`\``,
    termos: [
      { termo: "=== (Igualdade Estrita)", descricao: "Compara valor e tipo primitivo sem coerção implícita de tipos.", exemplo: "10 === '10' // false" },
      { termo: "&& (Operador E)", descricao: "Avaliação lógica que exige que todos os operandos sejam verdadeiros (curto-circuito se o primeiro for falso).", exemplo: "true && false // false" },
      { termo: "|| (Operador OU)", descricao: "Avaliação lógica que retorna verdadeiro se pelo menos um operando for verdadeiro.", exemplo: "true || false // true" },
      { termo: "% (Módulo)", descricao: "Operador que retorna o resto da divisão inteira entre dois números.", exemplo: "10 % 3 // 1" },
      { termo: "! (Operador NÃO)", descricao: "Operador unário que inverte o valor booleano do operando.", exemplo: "!true // false" }
    ]
  },
  {
    aula: 4,
    modulo: "Módulo 1: Fundamentos de JavaScript",
    titulo: "Estruturas Condicionais: if, if-else, if-else-if e switch-case",
    teoria: `As estruturas de controle de fluxo condicional permitem que o computador tome decisões e execute caminhos distintos com base na avaliação de expressões booleanas.

### 1. Condicional Simples (\`if\`)
Executa o bloco de instruções apenas se a condição avaliada for verdadeira (\`true\`).

### 2. Condicional Composta (\`if-else\`)
Oferece um caminho alternativo explícito quando a condição for falsa (\`false\`).

### 3. Condicionais Encadeadas / Aninhadas (\`if-else if-else\`)
Permite testar múltiplas condições sequenciais excludentes. A primeira condição que for satisfeita tem seu bloco executado, e o interpretador ignora as demais.

### 4. Estrutura \`switch-case\`
Ideal para testar o valor de uma mesma variável contra múltiplos casos literais discretos. Utiliza comparação estrita (\`===\`). Cada \`case\` deve ser encerrado com a palavra-chave \`break\` para evitar que a execução escorregue para os blocos seguintes (efeito *fall-through*). O bloco \`default\` é executado caso nenhum caso coincida.`,
    exemploNarrativo: `**Phablo** e **Nayara** foram escalados para criar o sistema de classificação de desempenho e atribuição de medalhas para o torneio de programação dos alunos do 1º Ano:`,
    codigoExemplo: `const pontuacaoPhablo = 88;
let medalha = "";

// Decisão encadeada com if - else if - else
if (pontuacaoPhablo >= 90) {
  medalha = "Ouro";
} else if (pontuacaoPhablo >= 80) {
  medalha = "Prata";
} else if (pontuacaoPhablo >= 70) {
  medalha = "Bronze";
} else {
  medalha = "Certificado de Participação";
}

console.log(\`Phablo atingiu \${pontuacaoPhablo} pontos. Medalha conquistada: \${medalha}\`);

// Nayara configurando o menu do robô da recepção com switch-case
const comandoMenu = "status";

switch (comandoMenu) {
  case "iniciar":
    console.log("Nayara: Iniciando rotina dos sensores.");
    break;
  case "status":
    console.log("Nayara: Todos os sistemas operando com 100% de precisão.");
    break;
  case "desligar":
    console.log("Nayara: Colocando o robô em modo repouso.");
    break;
  default:
    console.log("Nayara: Comando não reconhecido. Tente novamente.");
    break;
}`,
    desafioResolvido: `### 🛠️ Desafio da Aula: Calculadora de Tarifação e Descontos
**Problema:** Calcule o valor final de uma inscrição no evento do CESAR. Estudantes do 1º Ano têm 50% de desconto, professores 30%, e convidados 10%. Caso o código de categoria seja inválido, retorne erro.

\`\`\`javascript
// Solução criada por Phablo e Nayara:
const valorBase = 120.00;
const categoria = "ESTUDANTE_1ANO";
let valorComDesconto = 0;

switch (categoria) {
  case "ESTUDANTE_1ANO":
    valorComDesconto = valorBase * 0.50; // 50% desc
    console.log(\`Desconto especial de 50%! Total a pagar: R$ \${valorComDesconto.toFixed(2)}\`);
    break;
  case "PROFESSOR":
    valorComDesconto = valorBase * 0.70; // 30% desc
    console.log(\`Desconto de professor de 30%! Total a pagar: R$ \${valorComDesconto.toFixed(2)}\`);
    break;
  case "CONVIDADO":
    valorComDesconto = valorBase * 0.90; // 10% desc
    console.log(\`Desconto de convidado de 10%! Total a pagar: R$ \${valorComDesconto.toFixed(2)}\`);
    break;
  default:
    console.error("Categoria desconhecida! Cobrança integral sem desconto.");
    break;
}
\`\`\``,
    termos: [
      { termo: "if / else", descricao: "Comando de bifurcação do fluxo de execução com base em condição booleana.", exemplo: "if (x > 0) { ... } else { ... }" },
      { termo: "switch", descricao: "Estrutura de controle que direciona a execução para blocos 'case' de acordo com um valor.", exemplo: "switch (opcao) { case 1: ... }" },
      { termo: "break", descricao: "Palavra-chave que interrompe a execução de um laço ou de um bloco switch.", exemplo: "case 1: fazAlgo(); break;" },
      { termo: "default", descricao: "Cláusula padrão executada no switch se nenhuma das opções coincidir com o valor testado.", exemplo: "default: console.log('Padrão');" },
      { termo: "Fall-through", descricao: "Comportamento no switch onde a ausência de break faz o código fluir para o case subsequente.", exemplo: "case 1: case 2: console.log('1 ou 2');" }
    ]
  },
  {
    aula: 5,
    modulo: "Módulo 1: Fundamentos de JavaScript",
    titulo: "Operador Condicional Ternário e Boas Práticas em Decisões",
    teoria: `O operador condicional ternário é o único operador da linguagem JavaScript que recebe três operandos. É uma alternativa concisa e elegante ao comando \`if...else\` quando o objetivo principal é **atribuir um valor** ou **retornar uma expressão** com base em uma condição.

### Sintaxe:
\`\`\`javascript
condicao ? expressaoSeVerdadeira : expressaoSeFalsa
\`\`\`

### Boas Práticas e Recomendações:
1. **Legibilidade em primeiro lugar:** Use o ternário para atribuições diretas de uma linha. Se a lógica envolver múltiplas instruções, efeitos colaterais ou complexidade, prefira o \`if...else\`.
2. **Evite ternários aninhados profundos:** Encadear ternários como \`cond1 ? a : cond2 ? b : cond3 ? c : d\` torna o código difícil de ler e manter (código espaguete).
3. **Imutabilidade com \`const\`:** O ternário permite declarar variáveis constantes inicializadas com valor condicional diretamente, sem precisar de \`let\` mutável inicializado vazio.`,
    exemploNarrativo: `**Hevelyn** e **Lara** estão revisando o código do portal estudantil do 1º Ano. Elas querem substituir blocos de \`if-else\` longos por ternários concisos para definir o tema visual e a situação acadêmica dos colegas:`,
    codigoExemplo: `const hevelynPrefereTemaEscuro = true;

// Atribuição direta com const usando ternário elegante
const temaInterface = hevelynPrefereTemaEscuro ? "dark-mode" : "light-mode";
console.log(\`Tema escolhido por Hevelyn: \${temaInterface}\`);

// Lara avalia o status de presença nas aulas de JavaScript
const totalAulas = 60;
const presencasLara = 55;
const frequenciaPercentual = (presencasLara / totalAulas) * 100;

const situacaoPresenca = frequenciaPercentual >= 75 ? "Frequência Regular" : "Risco de Reprovação por Falta";

console.log(\`Frequência da aluna Lara: \${frequenciaPercentual.toFixed(1)}% -> \${situacaoPresenca}\`);

// Refatoração de booleano: evite fazer: situacao === true ? true : false
// Faça direto:
const ehAprovada = frequenciaPercentual >= 75;
console.log(\`Lara apta para certificação: \${ehAprovada}\`);`,
    desafioResolvido: `### 🛠️ Desafio da Aula: Validador de Frete e Entrega Expressa
**Problema:** Um e-commerce estudantil cobra frete fixo de R$ 15,00 para compras abaixo de R$ 100,00, e frete grátis (R$ 0,00) para compras a partir de R$ 100,00. Adicionalmente, defina se a entrega terá prazo "Expressa (24h)" ou "Convencional (3 a 5 dias)" dependendo do frete.

\`\`\`javascript
// Solução implementada por Hevelyn e Lara:
const valorCarrinho = 145.00;

// Ternário para definir custo
const custoFrete = valorCarrinho >= 100.00 ? 0.00 : 15.00;

// Ternário para prazo
const modalidadeEntrega = custoFrete === 0.00 ? "Convencional (3 a 5 dias)" : "Expressa (24h)";
const valorFinal = valorCarrinho + custoFrete;

console.log(\`Valor da compra: R$ \${valorCarrinho.toFixed(2)}\`);
console.log(\`Frete: R$ \${custoFrete.toFixed(2)} (\${custoFrete === 0 ? "GRÁTIS" : "PAGO"})\`);
console.log(\`Prazo estimado: \${modalidadeEntrega}\`);
console.log(\`Total a faturar: R$ \${valorFinal.toFixed(2)}\`);
\`\`\``,
    termos: [
      { termo: "Operador Ternário", descricao: "Operador compacto de três termos (condição ? seVerdadeiro : seFalso) para retornos condicionais.", exemplo: "x > 0 ? 'positivo' : 'não positivo'" },
      { termo: "Expressão vs Instrução", descricao: "Expressões produzem um valor que pode ser atribuído; instruções executam ações no fluxo.", exemplo: "const v = (ativo ? 1 : 0);" },
      { termo: "Imutabilidade com const", descricao: "Técnica de declarar variáveis que nunca mudam de valor usando ternários na inicialização.", exemplo: "const status = online ? 'ON' : 'OFF';" },
      { termo: "Refatoração Limpa", descricao: "Processo de simplificar o código preservando seu comportamento funcional original.", exemplo: "Substituir 5 linhas de if por 1 ternário" },
      { termo: "Curto-Circuito", descricao: "Avaliação que para assim que o resultado lógico definitivo é determinado.", exemplo: "const val = usuario || 'Anônimo';" }
    ]
  }
];
