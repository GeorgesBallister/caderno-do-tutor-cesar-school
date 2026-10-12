// Módulo 9: Recursos Modernos, Controle de Tempo e Paradigmas (Aulas 57 a 60)

module.exports = [
  {
    aula: 57,
    modulo: "Módulo 9: Recursos Modernos e Paradigmas",
    titulo: "Timers e Controle de Execução Avançado: Debounce e Throttle",
    teoria: `Além dos usos básicos de temporização, os métodos **\`setTimeout\`**, **\`clearTimeout\`**, **\`setInterval\`** e **\`clearInterval\`** são as ferramentas fundamentais para construir padrões avançados de otimização de performance na web, como **Debounce** e **Throttle**.

### O Padrão Debounce:
Quando um usuário digita em um campo de busca ou redimensiona a tela, centenas de eventos por segundo são disparados. Executar uma busca ou cálculo pesado a cada tecla digita congestiona o navegador.
- **O Debounce:** Adia a execução da função até que o usuário **pare de interagir** por um período de silêncio (ex: 400ms). Se um novo evento ocorrer antes desse tempo, o timer anterior é cancelado via \`clearTimeout\` e reiniciado.

### O Padrão Throttle:
Garante que a função seja executada no máximo uma única vez a cada intervalo de tempo fixo (ex: a cada 200ms durante o scroll de uma página).`,
    exemploNarrativo: `**Khetlen** e **Hevelyn** estão otimizando o campo de busca de projetos dos estudantes do 1º Ano. **Khetlen** cria uma função de **Debounce** para que o sistema só faça a consulta à API quando o colega terminar de digitar o nome:`,
    codigoExemplo: `// Khetlen cria o mecanismo utilitário de Debounce
function debounce(funcao, atrasoMs = 400) {
  let timerId;

  return function(...argumentos) {
    // Cancela o agendamento anterior se uma nova tecla for pressionada
    clearTimeout(timerId);

    // Reagenda a execução
    timerId = setTimeout(() => {
      funcao.apply(this, argumentos);
    }, atrasoMs);
  };
}

// Hevelyn define a função pesada de consulta
function buscarNoServidor(termo) {
  console.log(\`🔍 Hevelyn disparou consulta ao servidor para: "\${termo}"\`);
}

// Criando a versão otimizada com debounce
const buscaOtimizada = debounce(buscarNoServidor, 500);

// Simulação de digitação rápida do usuário:
buscaOtimizada("N");
buscaOtimizada("Nay");
buscaOtimizada("Nayara"); // Somente esta última chamada será executada após 500ms de silêncio!`,
    desafioResolvido: `### 🛠️ Desafio da Aula: Cronômetro Digital de Apresentação com Pausa e Reset
**Problema:** Crie um objeto \`cronometro\` com métodos \`iniciar()\`, \`pausar()\` e \`resetar()\` que incremente os segundos no console a cada 1000ms usando \`setInterval\` e \`clearInterval\`.

\`\`\`javascript
// Solução desenvolvida por Khetlen e Hevelyn:
const cronometroApresentacao = {
  segundos: 0,
  intervalId: null,

  iniciar: function() {
    if (this.intervalId) return; // Já está rodando
    this.intervalId = setInterval(() => {
      this.segundos++;
      console.log(\`⏱️ Tempo decorrido: \${this.segundos}s\`);
    }, 1000);
    console.log("Cronômetro iniciado por Khetlen!");
  },

  pausar: function() {
    clearInterval(this.intervalId);
    this.intervalId = null;
    console.log(\`⏸️ Cronômetro pausado por Hevelyn em \${this.segundos}s.\`);
  },

  resetar: function() {
    this.pausar();
    this.segundos = 0;
    console.log("🔄 Cronômetro zerado para nova apresentação.");
  }
};

cronometroApresentacao.iniciar();
setTimeout(() => cronometroApresentacao.pausar(), 3100);
\`\`\``,
    termos: [
      { termo: "Debounce", descricao: "Padrão de projeto que posterga a execução de uma função até que um intervalo de inatividade transcorra.", exemplo: "debounce(buscar, 300)" },
      { termo: "Throttle", descricao: "Padrão que limita a taxa máxima de execução de uma função a um intervalo de tempo fixo.", exemplo: "throttle(scrollHandler, 100)" },
      { termo: "clearTimeout()", descricao: "Função que cancela um temporizador programado anteriormente via setTimeout.", exemplo: "clearTimeout(timerId)" },
      { termo: "clearInterval()", descricao: "Função que interrompe permanentemente as repetições de um setInterval.", exemplo: "clearInterval(intervalId)" },
      { termo: "Otimização de Eventos", descricao: "Técnicas para reduzir o consumo de processamento gerado por eventos de alta frequência (input, resize, scroll).", exemplo: "Melhoria de FPS da interface" }
    ]
  },
  {
    aula: 58,
    modulo: "Módulo 9: Recursos Modernos e Paradigmas",
    titulo: "Manipulação de Datas e Horas com a Classe Date e Intl",
    teoria: `Manipular datas no JavaScript nativo é gerenciado pela classe **\`Date\`**. Uma data em JavaScript é representada internamente como o número de milissegundos decorridos desde **1º de janeiro de 1970 às 00:00:00 UTC (a Época UNIX)**.

### Peculiaridades Fundamentais da Classe Date:
1. **Mês Base Zero:** No JavaScript, os meses são contados de **0 a 11** (Janeiro é 0, Dezembro é 11).
2. **Dia do Mês vs Dia da Semana:**
   - \`data.getDate()\`: Retorna o dia do mês (1 a 31).
   - \`data.getDay()\`: Retorna o dia da semana (0 para Domingo até 6 para Sábado).
3. **Outros Métodos Getters:** \`getFullYear()\`, \`getHours()\`, \`getMinutes()\`, \`getSeconds()\`, \`getTime()\` (timestamp UNIX).
4. **Formatação Internacional com \`Intl.DateTimeFormat\`:** A API moderna padrão para formatar datas e horas no padrão monetário e linguístico de qualquer país (ex: \`"pt-BR"\`), com nomes por extenso de meses e dias.`,
    exemploNarrativo: `**Lara** e **Phablo** estão programando o relógio de contagem regressiva para a formatura e entrega do projeto final do 1º Ano. **Lara** calcula a diferença de dias exata entre hoje e a data de entrega, e **Phablo** formata a exibição em português do Brasil:`,
    codigoExemplo: `const agora = new Date();

console.log("Ano corrente:", agora.getFullYear());
console.log("Mês real (+1):", agora.getMonth() + 1); // Compensando a base zero!
console.log("Dia do mês:", agora.getDate());

// Phablo formata a data por extenso usando a API moderna Intl.DateTimeFormat
const formatadorBr = new Intl.DateTimeFormat("pt-BR", {
  dateStyle: "full",
  timeStyle: "short"
});

console.log("Data formatada por Phablo:");
console.log(formatadorBr.format(agora));

// Lara calcula a diferença de dias para o encerramento do módulo
const dataEntregaFinal = new Date(2026, 11, 15); // 15 de Dezembro de 2026 (mês 11 = dez)
const diferencaMs = dataEntregaFinal.getTime() - agora.getTime();
const diasRestantes = Math.ceil(diferencaMs / (1000 * 60 * 60 * 24));

console.log(\`🎓 Lara calculou: Faltam exatamente \${diasRestantes} dias para o encerramento do curso!\`);`,
    desafioResolvido: `### 🛠️ Desafio da Aula: Calculadora de Idade Exata a Partir da Data de Nascimento
**Problema:** Crie uma função que receba a data de nascimento (ano, mês, dia) de um estudante e retorne sua idade exata em anos completos.

\`\`\`javascript
// Solução desenvolvida por Lara e Phablo:
function calcularIdadeExata(anoNasc, mesNasc, diaNasc) {
  const hoje = new Date();
  const nascimento = new Date(anoNasc, mesNasc - 1, diaNasc); // mês base 0

  let idade = hoje.getFullYear() - nascimento.getFullYear();
  const mesAtual = hoje.getMonth();
  const diaAtual = hoje.getDate();

  // Se ainda não fez aniversário no ano corrente
  if (mesAtual < nascimento.getMonth() || 
     (mesAtual === nascimento.getMonth() && diaAtual < nascimento.getDate())) {
    idade--;
  }

  return idade;
}

console.log("Idade de Nayara (nascida em 14/05/2010):", calcularIdadeExata(2010, 5, 14), "anos");
console.log("Idade de Khetlen (nascido em 20/11/2009):", calcularIdadeExata(2009, 11, 20), "anos");
\`\`\``,
    termos: [
      { termo: "Date (Classe)", descricao: "Objeto global para criação, leitura e manipulação de datas e horas em JavaScript.", exemplo: "new Date()" },
      { termo: "Timestamp UNIX", descricao: "Número de milissegundos decorridos desde a meia-noite de 1º de janeiro de 1970 UTC.", exemplo: "Date.now()" },
      { termo: "Mês Base Zero", descricao: "Convenção do JS onde janeiro corresponde a 0 e dezembro corresponde a 11.", exemplo: "new Date(2026, 0, 1) // 1 Jan" },
      { termo: "Intl.DateTimeFormat", descricao: "Construtor que permite formatar datas de acordo com as convenções linguísticas de uma localidade.", exemplo: "new Intl.DateTimeFormat('pt-BR')" },
      { termo: "getTime()", descricao: "Retorna o valor numérico em milissegundos correspondente ao horário da data especificada.", exemplo: "data.getTime()" }
    ]
  },
  {
    aula: 59,
    modulo: "Módulo 9: Recursos Modernos e Paradigmas",
    titulo: "Paradigmas de Programação: Imperativo, Funcional e Orientado a Objetos",
    teoria: `O JavaScript é amplamente reconhecido como uma linguagem **Multiparadigma**, o que significa que ela não força o desenvolvedor a um único modelo mental, permitindo combinar os melhores aspectos de cada paradigma para resolver problemas específicos.

### 1. Paradigma Imperativo / Procedural:
- Foco em **COMO** a tarefa deve ser executada passo a passo (instrução por instrução).
- Uso intensivo de variáveis mutáveis, laços manuais (\`for\`, \`while\`) e comandos de controle de fluxo sequenciais.

### 2. Paradigma Funcional (FP):
- Foco em **O QUE** deve ser resolvido (estilo declarativo).
- Pilares:
  - **Funções Puras:** Sempre produzem a mesma saída para as mesmas entradas e não causam efeitos colaterais (*side effects*).
  - **Imutabilidade:** Os dados nunca são alterados diretamente; novas cópias transformadas são criadas.
  - **Composição de Funções:** Construir comportamentos complexos combinando funções simples e previsíveis (\`map\`, \`filter\`, \`reduce\`).

### 3. Paradigma Orientado a Objetos (POO):
- Modela o sistema através de **entidades do mundo real**, encapsulando dados (atributos) e comportamentos (métodos) dentro de classes e objetos cooperativos.`,
    exemploNarrativo: `**Nayara**, **Phablo** e **João Guilherme** resolvem o mesmo problema (calcular a soma dos quadrados dos números pares de uma lista) utilizando os três paradigmas distintos para comparar a elegância e clareza de cada um:`,
    codigoExemplo: `const numerosEntrada = [1, 2, 3, 4, 5, 6];

// 1. Phablo resolve no Paradigma IMPERATIVO (passo a passo manual)
let somaImperativa = 0;
for (let i = 0; i < numerosEntrada.length; i++) {
  if (numerosEntrada[i] % 2 === 0) {
    const quadrado = numerosEntrada[i] * numerosEntrada[i];
    somaImperativa += quadrado;
  }
}
console.log("1. Phablo (Imperativo) - Resultado:", somaImperativa);

// 2. Nayara resolve no Paradigma FUNCIONAL (Pipeline declarativo e puro)
const somaFuncional = numerosEntrada
  .filter(n => n % 2 === 0)
  .map(n => n ** 2)
  .reduce((acc, curr) => acc + curr, 0);

console.log("2. Nayara (Funcional) - Resultado:", somaFuncional);

// 3. João Guilherme resolve no Paradigma ORIENTADO A OBJETOS
class CalculadorColecao {
  constructor(itens) {
    this.itens = [...itens];
  }
  somarQuadradosPares() {
    return this.itens
      .filter(n => n % 2 === 0)
      .reduce((acc, n) => acc + (n * n), 0);
  }
}
const calc = new CalculadorColecao(numerosEntrada);
console.log("3. João (POO) - Resultado:", calc.somarQuadradosPares());`,
    desafioResolvido: `### 🛠️ Desafio da Aula: Conversor de Função Impura para Função Pura
**Problema:** Refatore uma função impura que modifica uma variável global externa de carrinho de compras para uma função puramente funcional que receba o carrinho e retorne um novo carrinho imutável.

\`\`\`javascript
// Solução criada por Nayara, Phablo e João Guilherme:
// Versão Pura e Imutável:
function adicionarItemPuro(carrinhoAtual, novoItem) {
  // Retorna um NOVO array com os itens anteriores mais o novo, sem mutação!
  return [...carrinhoAtual, Object.freeze({ ...novoItem })];
}

const carrinhoInicial = [{ id: 1, produto: "Livro de JS", preco: 50 }];
const carrinhoAtualizado = adicionarItemPuro(carrinhoInicial, { id: 2, produto: "Curso de CSS", preco: 40 });

console.log("Carrinho original intocado:", carrinhoInicial.length, "item");
console.log("Novo carrinho imutável gerado:", carrinhoAtualizado.length, "itens");
\`\`\``,
    termos: [
      { termo: "Multiparadigma", descricao: "Capacidade da linguagem de suportar múltiplos estilos de programação (imperativo, funcional, POO).", exemplo: "JavaScript moderno" },
      { termo: "Função Pura", descricao: "Função determinística que depende unicamente de seus parâmetros e não gera efeitos colaterais.", exemplo: "(a, b) => a + b" },
      { termo: "Imutabilidade", descricao: "Princípio de não alterar o estado original de dados na memória, gerando novas versões quando modificado.", exemplo: "[...arr, novoItem]" },
      { termo: "Efeito Colateral", descricao: "Qualquer alteração de estado fora do escopo da função corrente (como modificar variáveis globais).", exemplo: "Mutação de variável global" },
      { termo: "Declarativo vs Imperativo", descricao: "Declarativo descreve O QUE deseja alcançar; imperativo detalha COMO alcançar passo a passo.", exemplo: "filter() vs for com if" }
    ]
  },
  {
    aula: 60,
    modulo: "Módulo 9: Recursos Modernos e Paradigmas",
    titulo: "O Ecossistema Moderno do JavaScript, Ferramentas e o Futuro",
    teoria: `Hoje, o JavaScript transcendeu o navegador web para se tornar a **linguagem de programação mais utilizada no planeta**, impulsionando a computação moderna em todas as plataformas.

### O Vasto Ecossistema JavaScript:
1. **Frontend Moderno:** Frameworks reativos baseados em componentes: **React**, **Vue.js**, **Svelte**, **Angular** e meta-frameworks como **Next.js** e **Nuxt**.
2. **Backend e Microsserviços:** **Node.js**, **Deno** e **Bun** permitem executar JavaScript em alta performance do lado do servidor com I/O não bloqueante.
3. **Desenvolvimento Mobile & Desktop:** Frameworks como **React Native** e **Flutter/Web** para aplicativos iOS/Android, e **Electron** e **Tauri** para criar aplicações desktop (como o próprio VS Code, Discord e Slack).
4. **Gerenciamento de Pacotes:** O **NPM (Node Package Manager)** é o maior repositório de software de código aberto do mundo, com mais de 3 milhões de pacotes reutilizáveis.
5. **TypeScript:** O superset tipado estaticamente da Microsoft que adiciona tipagem rigorosa, interfaces e contratos ao JavaScript, tornando-se o padrão da indústria para grandes aplicações corporativas.
6. **Ferramental Moderno de Build:** Empacotadores ultra-rápidos baseados em Rust e Go como **Vite**, **Turbopack** e **ESBuild**.`,
    exemploNarrativo: `A turma do 1º Ano do CESAR (**Nayara**, **Phablo**, **Hevelyn**, **João Guilherme**, **Lara** e **Khetlen**) reúne-se no encerramento da 60ª aula para apresentar o grande projeto integrador de conclusão do curso de JavaScript. Todos os conceitos aprendidos agora formam uma base sólida para suas carreiras em tecnologia:`,
    codigoExemplo: `// Projeto Integrador Final desenvolvido pela Turma do 1º Ano do CESAR:
// Nayara, Phablo, Hevelyn, João Guilherme, Lara e Khetlen

const cursoJavaScriptCESAR = {
  instituicao: "CESAR School",
  turma: "Desenvolvimento de Software",
  aulasConcluidas: 60,
  linguagem: "JavaScript Moderno (ES6+)",
  competenciasAdquiridas: [
    "Fundamentos, Tipos Primitivos e Decisões",
    "Laços de Repetição e Algoritmos Complexos",
    "Funções Modulares, Callbacks e Arrow Functions",
    "Manipulação Completa e Avançada da DOM e Eventos",
    "Tratamento de Exceções com try/catch/finally e Clean Code",
    "JavaScript Assíncrono com Promises e async/await",
    "Consumo de APIs REST com fetch, Request e Response",
    "Programação Orientada a Objetos com Classes e Herança",
    "Manipulação de Coleções com Métodos Funcionais",
    "Arquitetura de Software e Ecossistema Moderno"
  ],
  estudantesDestaque: [
    "Nayara Fernandes",
    "Phablo Henrique",
    "Hevelyn Tavares",
    "João Guilherme Felix",
    "Lara Grazielly",
    "Khetlen"
  ]
};

console.log("=======================================================");
console.log(\`🎓 PARABÉNS À TURMA DO 1º ANO DA \${cursoJavaScriptCESAR.instituicao.toUpperCase()}!\`);
console.log(\`✅ TODAS AS \${cursoJavaScriptCESAR.aulasConcluidas} AULAS CONCLUÍDAS COM SUCESSO!\`);
console.log("=======================================================");
console.log("Estudantes Formados no Módulo:");
cursoJavaScriptCESAR.estudantesDestaque.forEach((aluno, i) => {
  console.log(\`[\${i + 1}] 🌟 \${aluno} - Desenvolvedor(a) JavaScript Certificado(a)\`);
});
console.log("=======================================================");`,
    desafioResolvido: `### 🛠️ Desafio da Aula: Manifesto de Engenharia de Software do Estudante
**Problema:** Crie um objeto congelado com \`Object.freeze()\` contendo as diretrizes de qualidade que todo desenvolvedor formado na CESAR School deve seguir para escrever código seguro, limpo e performático.

\`\`\`javascript
// Solução criada coletivamente pela turma do 1º Ano:
const MANIFESTO_DESENVOLVEDOR_CESAR = Object.freeze({
  qualidade: "Escrever código limpo, autoexplicativo e sem duplicações (DRY)",
  seguranca: "Tratar exceções de rede e entradas com try/catch e sanitização",
  modernidade: "Usar const, let, arrow functions e desestruturação (evitar var)",
  acessibilidade: "Manipular a DOM respeitando a semântica e leitores de tela",
  aprendizadoContinuo: "Explorar o ecossistema com TypeScript, Node.js e React"
});

console.log("📜 Manifesto Oficial dos Desenvolvedores do 1º Ano:", MANIFESTO_DESENVOLVEDOR_CESAR);
\`\`\``,
    termos: [
      { termo: "Node.js", descricao: "Ambiente de execução JavaScript server-side multiplataforma baseado no motor V8 do Chrome.", exemplo: "node server.js" },
      { termo: "NPM", descricao: "Node Package Manager; o maior ecossistema de gerenciamento de dependências e bibliotecas do mundo.", exemplo: "npm install express" },
      { termo: "TypeScript", descricao: "Linguagem superset do JavaScript criada pela Microsoft que introduz tipagem estática e interfaces.", exemplo: "const id: number = 10;" },
      { termo: "Vite", descricao: "Ferramenta moderna de build e servidor de desenvolvimento ultra-rápido baseado em ES Modules.", exemplo: "npm create vite@latest" },
      { termo: "React / Vue", descricao: "Bibliotecas e frameworks declarativos baseados em componentes para construção de interfaces web ricas.", exemplo: "<Componente />" }
    ]
  }
];
