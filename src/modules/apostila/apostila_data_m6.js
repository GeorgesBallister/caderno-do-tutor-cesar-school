// Módulo 6: JavaScript Assíncrono, Promises e Requisições HTTP (Aulas 38 a 45)

module.exports = [
  {
    aula: 38,
    modulo: "Módulo 6: JavaScript Assíncrono e Requisições HTTP",
    titulo: "Síncrono vs Assíncrono, o Event Loop e Callbacks",
    teoria: `O JavaScript é uma linguagem de thread única (**single-threaded**), o que significa que ele possui apenas uma pilha de execução principal (**Call Stack**) para processar tarefas.

### Código Síncrono (Bloqueante):
As instruções são executadas uma linha após a outra. Se uma operação demorar (como um loop pesado ou cálculo complexo), a interface inteira congela até que aquela linha termine.

### Código Assíncrono (Não Bloqueante):
Operações demoradas (como requisições de rede, leitura de disco ou temporizadores) são delegadas para as **Web APIs** do navegador em segundo plano. Quando a operação conclui, sua função de retorno (**Callback**) é enfileirada na **Task Queue** (fila de tarefas).

### O Event Loop:
O **Event Loop** monitora continuamente a Call Stack. Assim que a pilha principal fica vazia, ele retira a primeira callback da fila e a envia para ser executada na Call Stack.

### O Problema do Callback Hell:
Quando precisamos executar várias tarefas assíncronas em sequência usando callbacks tradicionais, o aninhamento excessivo cria a famosa "pirâmide da destruição" (*Callback Hell*), tornando o código ilegível e propenso a falhas graves.`,
    exemploNarrativo: `**João Guilherme** e **Phablo** estão simulando o carregamento dos dados acadêmicos do 1º Ano. **João** demonstra como operações assíncronas não travam o navegador enquanto o sistema aguarda a resposta do servidor:`,
    codigoExemplo: `console.log("1. João Guilherme inicia a solicitação dos boletins.");

// Tarefa assíncrona delegada ao navegador via setTimeout
setTimeout(() => {
  console.log("3. [Assíncrono] Dados dos alunos do 1º Ano chegaram do servidor!");
}, 1500);

console.log("2. Phablo continua navegando e interagindo com a interface normalmente.");
// Saída no console:
// 1. João Guilherme inicia...
// 2. Phablo continua navegando...
// (após 1.5s) 3. [Assíncrono] Dados dos alunos...`,
    desafioResolvido: `### 🛠️ Desafio da Aula: Simulação de Processamento em Cadeia com Callback
**Problema:** Crie uma função que busque um aluno por ID e passe os dados para uma segunda callback que calcule sua média, demonstrando o fluxo assíncrono.

\`\`\`javascript
// Solução desenvolvida por João Guilherme e Phablo:
function buscarAlunoBanco(id, callbackSucesso) {
  console.log(\`Buscando aluno ID \${id} no banco...\`);
  setTimeout(() => {
    const aluno = { id: id, nome: "João Guilherme Felix", notas: [8.5, 9.0, 9.5] };
    callbackSucesso(aluno);
  }, 1000);
}

function processarBoletim(aluno) {
  const soma = aluno.notas.reduce((acc, n) => acc + n, 0);
  const media = soma / aluno.notas.length;
  console.log(\`Boletim Processado: \${aluno.nome} - Média Final: \${media.toFixed(2)}\`);
}

buscarAlunoBanco(101, processarBoletim);
\`\`\``,
    termos: [
      { termo: "Single-Threaded", descricao: "Característica de possuir apenas um fluxo de execução de instruções simultâneo.", exemplo: "Uma única Call Stack" },
      { termo: "Event Loop", descricao: "Mecanismo que coordena a execução de código, eventos e callbacks entre a fila e a pilha.", exemplo: "Motor assíncrono do JS" },
      { termo: "Call Stack", descricao: "Pilha de chamadas LIFO (Last In, First Out) onde as funções em execução são rastreadas.", exemplo: "Pilha de execução atual" },
      { termo: "Task Queue", descricao: "Fila FIFO onde callbacks aguardam até que a Call Stack esteja totalmente vazia.", exemplo: "Fila de tarefas assíncronas" },
      { termo: "Callback Hell", descricao: "Anti-padrão de aninhamento excessivo de callbacks assíncronas em formato de pirâmide.", exemplo: "fn1(fn2(fn3(...)))" }
    ]
  },
  {
    aula: 39,
    modulo: "Módulo 6: JavaScript Assíncrono e Requisições HTTP",
    titulo: "Introdução a Promises: Estados e Criação",
    teoria: `Para resolver de forma definitiva as dores do *Callback Hell*, o ES6 introduziu o objeto **Promise** (Promessa). Uma Promise representa um valor que pode estar disponível agora, no futuro ou nunca.

### Os 3 Estados de uma Promise:
1. **Pending (Pendente):** O estado inicial logo após a criação da Promise. A operação assíncrona ainda está em andamento.
2. **Fulfilled / Resolved (Realizada / Resolvida):** A operação assíncrona foi concluída com sucesso e retornou um valor resultante.
3. **Rejected (Rejeitada):** A operação falhou ou gerou um erro, retornando um motivo de rejeição.

### Criação com \`new Promise\`:
O construtor recebe uma função executora com dois parâmetros callback fornecidos pela engine: \`resolve\` e \`reject\`.
\`\`\`javascript
const minhaPromessa = new Promise((resolve, reject) => {
  if (sucesso) {
    resolve(dados);
  } else {
    reject(new Error("Falha"));
  }
});
\`\`\``,
    exemploNarrativo: `**Nayara** e **Hevelyn** estão criando o sistema de verificação de autenticação de usuários do 1º Ano. **Nayara** encapsula a rotina em uma Promise que resolve quando a senha confere ou rejeita caso contrário:`,
    codigoExemplo: `// Nayara cria uma Promise personalizada
function autenticarEstudante(email, senha) {
  return new Promise((resolve, reject) => {
    console.log("Nayara conectando ao servidor de credenciais...");

    setTimeout(() => {
      if (email === "nayara@aluno.exemplo.edu.br" && senha === "exemplo2026") {
        resolve({ id: 1, nome: "Nayara Fernandes", papel: "Líder de Turma" });
      } else {
        reject(new Error("Credenciais inválidas! Verifique seu e-mail e senha."));
      }
    }, 1200);
  });
}

// Hevelyn testa a Promise
const promessaLogin = autenticarEstudante("nayara@aluno.exemplo.edu.br", "exemplo2026");
console.log("Status imediato da promessa de Hevelyn:", promessaLogin); // Promise { <pending> }`,
    desafioResolvido: `### 🛠️ Desafio da Aula: Temporizador com Promise
**Problema:** Crie uma função utilitária \`esperar(segundos)\` que retorne uma Promise que resolva após a quantidade de segundos especificada, eliminando a sintaxe de callback do setTimeout.

\`\`\`javascript
// Solução criada por Nayara e Hevelyn:
function esperar(segundos) {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve(\`Tempo concluído: \${segundos} segundo(s) se passaram.\`);
    }, segundos * 1000);
  });
}

esperar(2).then((msg) => console.log("Nayara recebeu:", msg));
\`\`\``,
    termos: [
      { termo: "Promise", descricao: "Objeto que representa a eventual conclusão ou falha de uma operação assíncrona.", exemplo: "new Promise((res, rej) => {})" },
      { termo: "Pending", descricao: "Estado transitório de uma Promise enquanto a tarefa assíncrona não foi finalizada.", exemplo: "Promise { <pending> }" },
      { termo: "Fulfilled", descricao: "Estado definitivo da Promise quando foi resolvida com sucesso através de resolve().", exemplo: "Promise resolvida com dados" },
      { termo: "Rejected", descricao: "Estado definitivo da Promise quando falhou ou foi rejeitada com reject().", exemplo: "Promise rejeitada com erro" },
      { termo: "resolve / reject", descricao: "Funções invocadas dentro da Promise para determinar sucesso ou falha da operação.", exemplo: "resolve(valor) / reject(erro)" }
    ]
  },
  {
    aula: 40,
    modulo: "Módulo 6: JavaScript Assíncrono e Requisições HTTP",
    titulo: "Consumo de Promises com then, catch e finally",
    teoria: `Uma vez criada uma Promise, consumimos seus resultados encadeando métodos padronizados:

### 1. \`.then(onFulfilled)\`:
- Executado quando a Promise atinge o estado *Fulfilled*.
- Recebe o valor transmitido pelo \`resolve()\`.
- Retorna uma nova Promise, possibilitando o **Encadeamento de Promises (Promise Chaining)** linear, sem aninhamento!

### 2. \`.catch(onRejected)\`:
- Captura qualquer rejeição ou exceção ocorrida em qualquer ponto da cadeia de \`.then()\`.
- Centraliza o tratamento de erros em um só lugar.

### 3. \`.finally(onFinally)\`:
- Executado ao final da cadeia, quer tenha ocorrido sucesso ou erro (ideal para ocultar loaders).`,
    exemploNarrativo: `**Lara** e **Khetlen** estão conectando o catálogo de notas do 1º Ano. **Lara** encadeia múltiplos métodos \`.then()\` para transformar os dados brutos e **Khetlen** captura eventuais falhas com \`.catch()\`:`,
    codigoExemplo: `function simularCargaNotas() {
  return new Promise((resolve, reject) => {
    const conexaoOk = true;
    setTimeout(() => {
      if (conexaoOk) {
        resolve([7.0, 8.5, 9.0, 10.0]);
      } else {
        reject(new Error("Servidor escolar indisponível no momento."));
      }
    }, 1000);
  });
}

// Lara e Khetlen consomem a Promise de forma encadeada e limpa
simularCargaNotas()
  .then((notas) => {
    console.log("Passo 1 (Lara): Notas recebidas:", notas);
    // Transforma para o próximo .then
    return notas.map((n) => n + 0.5);
  })
  .then((notasComBonus) => {
    console.log("Passo 2 (Khetlen): Notas com bônus aplicadas:", notasComBonus);
    const media = notasComBonus.reduce((a, b) => a + b) / notasComBonus.length;
    return media;
  })
  .then((mediaFinal) => {
    console.log(\`Passo 3: Média geral da turma: \${mediaFinal.toFixed(2)}\`);
  })
  .catch((erro) => {
    console.error("Tratamento de erro unificado:", erro.message);
  })
  .finally(() => {
    console.log("Finalizado: Spinner de carregamento das notas desligado.");
  });`,
    desafioResolvido: `### 🛠️ Desafio da Aula: Encadeamento de Conversão de Moeda
**Problema:** Crie uma Promise que retorne um valor em dólares ($ 50), encadeie um \`.then()\` para converter para Reais (cotação: 5.50) e um segundo \`.then()\` para formatar a string final em "R$ XXX,XX".

\`\`\`javascript
// Solução criada por Lara e Khetlen:
function obterValorDolar() {
  return Promise.resolve(50.0);
}

obterValorDolar()
  .then(dolar => dolar * 5.50)
  .then(reais => \`R$ \${reais.toFixed(2).replace(".", ",")}\`)
  .then(formatado => console.log("Resultado formatado por Lara e Khetlen:", formatado))
  .catch(err => console.error("Falha na conversão:", err));
\`\`\``,
    termos: [
      { termo: "then()", descricao: "Método que agenda callbacks para serem executadas quando a Promise for cumprida com sucesso.", exemplo: "promessa.then(dados => {})" },
      { termo: "catch()", descricao: "Método que agenda um callback para tratar qualquer rejeição ou erro na cadeia de Promises.", exemplo: "promessa.catch(erro => {})" },
      { termo: "finally() (Promise)", descricao: "Método executado incondicionalmente ao término de uma Promise resolvida ou rejeitada.", exemplo: "promessa.finally(() => {})" },
      { termo: "Promise Chaining", descricao: "Padrão de encadear múltiplos .then() onde o retorno de um alimenta o próximo da fila.", exemplo: "p.then().then().catch()" },
      { termo: "Promise.resolve()", descricao: "Cria e retorna uma Promise que já nasce no estado resolvida com o valor fornecido.", exemplo: "Promise.resolve(dados)" }
    ]
  },
  {
    aula: 41,
    modulo: "Módulo 6: JavaScript Assíncrono e Requisições HTTP",
    titulo: "Sintaxe Moderna com async e await",
    teoria: `Introduzidos no ES2017 (ES8), as palavras-chave **\`async\`** e **\`await\`** são um "açúcar sintático" (*syntactic sugar*) construído sobre Promises. Elas permitem escrever código assíncrono com a mesma simplicidade visual, clareza e estrutura do código síncrono tradicional.

### Regras Fundamentais:
1. **\`async\` na Função:** Toda função marcada com \`async\` passa a retornar automaticamente uma Promise (mesmo que você retorne um valor primitivo diretamente).
2. **\`await\`:** Só pode ser usado dentro de funções declaradas como \`async\`. Ele **pausa a execução daquela função** até que a Promise seja resolvida, retornando diretamente o valor desembrulhado. Se a Promise for rejeitada, o \`await\` lança uma exceção.
3. **Tratamento de Erros:** Eliminamos o \`.catch()\` encadeado e utilizamos o bloco clássico e poderoso **\`try...catch\`**.`,
    exemploNarrativo: `**João Guilherme** e **Nayara** estão migrando o código legado da escola para a sintaxe moderna com \`async/await\`. **João** demonstra como o código fica limpo, eliminando completamente múltiplos callbacks e encadeamentos:`,
    codigoExemplo: `// Função simulando busca assíncrona de perfil
function obterPerfilAluno(id) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (id === 1) {
        resolve({ id: 1, nome: "Nayara Fernandes", curso: "Desenvolvimento Web" });
      } else {
        reject(new Error("Estudante não encontrado na base de dados!"));
      }
    }, 1000);
  });
}

// João Guilherme e Nayara consomem a função com async/await elegante
async function exibirBoletimCompleto(alunoId) {
  try {
    console.log("João Guilherme buscando dados do perfil...");
    // await pausa a função até a Promise resolver
    const perfil = await obterPerfilAluno(alunoId);
    console.log(\`✅ Perfil Carregado com Êxito: \${perfil.nome} (\${perfil.curso})\`);
    return perfil;
  } catch (erro) {
    // Captura qualquer falha assíncrona diretamente no try/catch!
    console.error("⚠️ Nayara capturou erro na operação:", erro.message);
  } finally {
    console.log("Rotina de consulta finalizada.");
  }
}

exibirBoletimCompleto(1); // Sucesso
exibirBoletimCompleto(99); // Cai no catch graciosamente`,
    desafioResolvido: `### 🛠️ Desafio da Aula: Execução Concorrente com Promise.all e await
**Problema:** Carregue os dados de dois estudantes do 1º Ano em paralelo utilizando \`Promise.all()\` com \`await\` para reduzir o tempo total de espera pela metade.

\`\`\`javascript
// Solução criada por João Guilherme e Nayara:
const buscarAlunoA = () => new Promise(res => setTimeout(() => res("Nayara (1º Ano)"), 1000));
const buscarAlunoB = () => new Promise(res => setTimeout(() => res("Phablo (1º Ano)"), 1000));

async function carregarTurmaEmParalelo() {
  console.time("Tempo de busca paralela");
  // Executa ambas em paralelo em vez de esperar uma depois da outra!
  const [aluno1, aluno2] = await Promise.all([buscarAlunoA(), buscarAlunoB()]);
  console.timeEnd("Tempo de busca paralela");

  console.log("Alunos carregados juntos:", aluno1, "e", aluno2);
}

carregarTurmaEmParalelo(); // Demora ~1 segundo ao invés de 2!
\`\`\``,
    termos: [
      { termo: "async", descricao: "Palavra-chave que define que uma função opera assincronamente e retorna uma Promise.", exemplo: "async function carregar() {}" },
      { termo: "await", descricao: "Operador que aguarda a resolução de uma Promise, desempacotando seu resultado.", exemplo: "const dados = await fetch();" },
      { termo: "Syntactic Sugar", descricao: "Sintaxe criada dentro da linguagem para tornar o código mais doce e agradável de ler.", exemplo: "async/await sobre Promises" },
      { termo: "Promise.all()", descricao: "Recebe um array de Promises e resolve quando todas cumprirem, ou rejeita na primeira falha.", exemplo: "await Promise.all([p1, p2])" },
      { termo: "Desestruturação com Await", descricao: "Extrair os valores de um array ou objeto retornado diretamente pelo await.", exemplo: "const [a, b] = await ..." }
    ]
  },
  {
    aula: 42,
    modulo: "Módulo 6: JavaScript Assíncrono e Requisições HTTP",
    titulo: "Protocolo HTTP e Métodos de Requisição: GET, POST, PUT e DELETE",
    teoria: `O protocolo **HTTP (Hypertext Transfer Protocol)** é a espinha dorsal da comunicação cliente-servidor na web. Quando o frontend se comunica com uma API REST, ele utiliza verbos semânticos.

### Os 4 Principais Métodos HTTP (CRUD):
1. **GET (Leitura / Read):** Solicita a recuperação de recursos do servidor. Não deve possuir corpo (*body*) e não deve causar alterações de estado no servidor (operação idempotente e segura).
2. **POST (Criação / Create):** Envia dados no corpo da requisição para criar um novo recurso no servidor.
3. **PUT (Atualização Total / Update):** Envia uma nova representação completa para substituir ou atualizar um recurso existente.
4. **DELETE (Remoção / Delete):** Solicita a exclusão do recurso identificado pela URL.

### Principais Códigos de Status HTTP:
- **200 OK:** Requisição bem-sucedida.
- **201 Created:** Novo recurso criado com êxito (comum após POST).
- **400 Bad Request:** Dados enviados pelo cliente possuem formato inválido.
- **401 Unauthorized / 403 Forbidden:** Falha de autenticação ou falta de permissão.
- **404 Not Found:** O recurso solicitado não existe na URL informada.
- **500 Internal Server Error:** Falha inesperada no servidor.`,
    exemploNarrativo: `**Phablo** e **Hevelyn** estão modelando a API REST do sistema de empréstimo de livros do 1º Ano. **Phablo** mapeia as rotas e verbos HTTP e **Hevelyn** documenta as respostas esperadas:`,
    codigoExemplo: `// Documentação semântica das rotas HTTP modelada por Phablo e Hevelyn
const rotasApiLivros = {
  listarLivros: { metodo: "GET", url: "/api/livros", descricao: "Retorna todos os livros" },
  cadastrarLivro: { metodo: "POST", url: "/api/livros", descricao: "Recebe { titulo, autor } e cria novo livro" },
  atualizarLivro: { metodo: "PUT", url: "/api/livros/10", descricao: "Substitui os dados do livro de ID 10" },
  removerLivro: { metodo: "DELETE", url: "/api/livros/10", descricao: "Exclui o livro de ID 10" }
};

console.table(rotasApiLivros);
console.log("Hevelyn confirma: Métodos REST mapeados com conformidade semântica.");`,
    desafioResolvido: `### 🛠️ Desafio da Aula: Classificador de Códigos de Status HTTP
**Problema:** Crie uma função que receba um código de status HTTP numérico e retorne se a resposta pertence à família 2xx (Sucesso), 4xx (Erro do Cliente) ou 5xx (Erro do Servidor).

\`\`\`javascript
// Solução criada por Phablo e Hevelyn:
function classificarStatusHttp(codigo) {
  if (codigo >= 200 && codigo < 300) {
    return \`Status \${codigo}: Sucesso / Operação Concluída.\`;
  } else if (codigo >= 400 && codigo < 500) {
    return \`Status \${codigo}: Erro do Cliente (Parâmetro inválido ou recurso inexistente).\`;
  } else if (codigo >= 500 && codigo < 600) {
    return \`Status \${codigo}: Erro Interno do Servidor.\`;
  }
  return \`Status \${codigo}: Outra categoria.\`;
}

console.log(classificarStatusHttp(200));
console.log(classificarStatusHttp(404));
console.log(classificarStatusHttp(500));
\`\`\``,
    termos: [
      { termo: "HTTP", descricao: "Hypertext Transfer Protocol; protocolo de comunicação padrão entre clientes web e servidores.", exemplo: "http://api.cesar.school" },
      { termo: "GET", descricao: "Método HTTP utilizado para solicitar e recuperar dados de um servidor sem efeitos colaterais.", exemplo: "GET /api/alunos" },
      { termo: "POST", descricao: "Método HTTP para enviar dados no corpo da mensagem e criar novos recursos no servidor.", exemplo: "POST /api/alunos" },
      { termo: "PUT", descricao: "Método HTTP para atualizar ou substituir integralmente um recurso já existente.", exemplo: "PUT /api/alunos/1" },
      { termo: "DELETE", descricao: "Método HTTP destinado a excluir um recurso existente no servidor.", exemplo: "DELETE /api/alunos/1" }
    ]
  },
  {
    aula: 43,
    modulo: "Módulo 6: JavaScript Assíncrono e Requisições HTTP",
    titulo: "A API fetch() e Tratamento de Dados JSON",
    teoria: `A função nativa **\`fetch(url, opcoes)\`** é a forma moderna e padronizada de realizar requisições HTTP assíncronas no JavaScript moderno, substituindo o antigo e prolixo \`XMLHttpRequest\`.

### Como Funciona o \`fetch()\`:
1. **Retorna uma Promise:** Ao ser chamado, \`fetch\` inicia a requisição e retorna uma Promise que resolve em um objeto **\`Response\`**.
2. **Conversão de Dados:** Para ler o corpo da resposta em formato JSON, devemos invocar o método assíncrono **\`response.json()\`**, que também retorna uma Promise!
3. **Comportamento Peculiar com Erros:** O \`fetch()\` **NÃO rejeita a Promise** em erros HTTP comuns como 404 (Not Found) ou 500 (Server Error). Ele só rejeita em falhas catastróficas de conexão de rede ou bloqueio de CORS. Portanto, devemos sempre verificar a propriedade booleana **\`response.ok\`**!`,
    exemploNarrativo: `**Khetlen** e **Nayara** estão integrando a API pública do GitHub para listar os repositórios dos projetos do 1º Ano. **Khetlen** utiliza \`fetch\` com \`async/await\` e **Nayara** implementa a validação da propriedade \`response.ok\`:`,
    codigoExemplo: `// Khetlen e Nayara consumindo dados de API com fetch e tratamento robusto
async function buscarProjetosGitHub(usuario) {
  const url = \`https://api.github.com/users/\${usuario}/repos\`;
  
  try {
    console.log(\`Khetlen disparando fetch para: \${url}\`);
    const resposta = await fetch(url);

    // Nayara verifica se o status HTTP está na faixa de sucesso (200-299)
    if (!resposta.ok) {
      throw new Error(\`Falha na requisição: Status HTTP \${resposta.status} (\${resposta.statusText})\`);
    }

    // Desempacota o stream JSON
    const repositorios = await resposta.json();
    console.log(\`✅ Sucesso! \${repositorios.length} repositórios encontrados para \${usuario}.\`);
    return repositorios;
  } catch (erro) {
    console.error("⚠️ Falha capturada na requisição:", erro.message);
    return [];
  }
}

// Invocação de exemplo
buscarProjetosGitHub("octocat");`,
    desafioResolvido: `### 🛠️ Desafio da Aula: Envio de Dados com fetch e Método POST
**Problema:** Crie uma função que envie um novo estudante via \`fetch()\` usando o método \`POST\`, incluindo cabeçalhos (\`headers\`) com \`Content-Type: application/json\` e corpo serializado com \`JSON.stringify\`.

\`\`\`javascript
// Solução desenvolvida por Khetlen e Nayara:
async function cadastrarNovoEstudante(dadosEstudante) {
  const endpoint = "https://jsonplaceholder.typicode.com/posts"; // Endpoint simulado

  try {
    const res = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json; charset=UTF-8"
      },
      body: JSON.stringify(dadosEstudante)
    });

    if (!res.ok) throw new Error(\`Erro ao cadastrar: \${res.status}\`);
    const dadosSalvos = await res.json();
    console.log("🎉 Aluno cadastrado com ID gerado pelo servidor:", dadosSalvos);
  } catch (e) {
    console.error("Falha no POST:", e.message);
  }
}

cadastrarNovoEstudante({ nome: "Khetlen", turma: "1º Ano CESAR" });
\`\`\``,
    termos: [
      { termo: "fetch()", descricao: "Função global assíncrona para efetuar requisições HTTP modernas que retorna uma Promise.", exemplo: "fetch(url)" },
      { termo: "response.json()", descricao: "Método assíncrono do objeto Response que lê o corpo do stream e o analisa como JSON.", exemplo: "const d = await res.json()" },
      { termo: "response.ok", descricao: "Propriedade booleana que indica se a resposta teve código de status entre 200 e 299.", exemplo: "if (!res.ok) throw ..." },
      { termo: "JSON.stringify()", descricao: "Converte um objeto JavaScript em uma string formatada em JSON para envio via rede.", exemplo: "JSON.stringify(objeto)" },
      { termo: "Headers HTTP", descricao: "Metadados enviados junto à requisição informando tipo de conteúdo, tokens de autenticação, etc.", exemplo: "{ 'Content-Type': 'application/json' }" }
    ]
  },
  {
    aula: 44,
    modulo: "Módulo 6: JavaScript Assíncrono e Requisições HTTP",
    titulo: "Anatomia dos Objetos Request e Response",
    teoria: `A Fetch API não se resume apenas a uma função: ela define uma especificação completa de interfaces orientadas a objetos para lidar com o ciclo de vida HTTP.

### 1. O Objeto \`Response\`:
Representa a resposta retornada pelo servidor.
- \`response.status\`: O código numérico HTTP (ex: 200, 404).
- \`response.statusText\`: A mensagem textual associada (ex: "OK", "Not Found").
- \`response.headers\`: Objeto que permite ler cabeçalhos enviados pelo servidor (ex: \`response.headers.get("content-type")\`).
- \`response.text()\`, \`response.blob()\`, \`response.arrayBuffer()\`: Formas alternativas de consumir o corpo da resposta dependendo do tipo de dado (texto plano, arquivo binário ou imagem).

### 2. O Objeto \`Request\`:
Permite encapsular a requisição antes mesmo de passá-la para o \`fetch()\`, facilitando testes unitários e reutilização de configurações de autenticação.`,
    exemploNarrativo: `**Lara** e **João Guilherme** estão criando o cliente de download de relatórios PDF do 1º Ano. **Lara** inspeciona os cabeçalhos de resposta para conferir o tipo MIME e o tamanho do arquivo antes de renderizá-lo:`,
    codigoExemplo: `async function analisarRespostaServidor(url) {
  // Lara cria um objeto Request customizado
  const requisicao = new Request(url, {
    method: "GET",
    headers: { "Accept": "application/json" }
  });

  try {
    const resposta = await fetch(requisicao);
    
    // João Guilherme inspeciona as propriedades do objeto Response
    console.log("=== Auditoria HTTP - Lara & João ===");
    console.log("Status Code:", resposta.status);
    console.log("Status Text:", resposta.statusText);
    console.log("Content-Type:", resposta.headers.get("content-type"));
    console.log("Resposta é considerada OK?", resposta.ok);

    return resposta.ok;
  } catch (erro) {
    console.error("Falha ao comunicar com o servidor:", erro.message);
  }
}

analisarRespostaServidor("https://jsonplaceholder.typicode.com/todos/1");`,
    desafioResolvido: `### 🛠️ Desafio da Aula: Clone de Resposta com response.clone()
**Problema:** Como o corpo de um objeto \`Response\` é um stream que só pode ser lido uma única vez, use \`response.clone()\` para permitir a leitura do conteúdo tanto como texto bruto quanto como JSON.

\`\`\`javascript
// Solução desenvolvida por Lara e João Guilherme:
async function lerRespostaDuasVezes(url) {
  const res = await fetch(url);
  const resClonada = res.clone(); // Cria cópia idêntica do stream

  const jsonDados = await res.json();
  const textoBruto = await resClonada.text();

  console.log("Leitura 1 (Objeto JSON):", jsonDados);
  console.log("Leitura 2 (Tamanho do Texto Bruto):", textoBruto.length, "caracteres");
}

lerRespostaDuasVezes("https://jsonplaceholder.typicode.com/todos/1");
\`\`\``,
    termos: [
      { termo: "Response", descricao: "Interface da Fetch API que encapsula a resposta HTTP retornada pelo servidor.", exemplo: "const res = await fetch()" },
      { termo: "Request", descricao: "Interface que permite configurar e reutilizar uma requisição HTTP completa.", exemplo: "new Request(url, opcoes)" },
      { termo: "response.headers", descricao: "Objeto Headers que permite inspecionar ou iterar sobre os cabeçalhos recebidos.", exemplo: "res.headers.get('content-type')" },
      { termo: "Stream", descricao: "Fluxo contínuo de dados que só pode ser consumido uma vez na leitura do corpo da resposta.", exemplo: "Consumido por .json() ou .text()" },
      { termo: "response.clone()", descricao: "Método que duplica um objeto Response para permitir múltiplas leituras do corpo.", exemplo: "const copia = res.clone()" }
    ]
  },
  {
    aula: 45,
    modulo: "Módulo 6: JavaScript Assíncrono e Requisições HTTP",
    titulo: "Manipulação de URLs com URLSearchParams e Envio de Formulários com FormData",
    teoria: `Montar URLs com parâmetros de busca (query strings) concatenando strings manualmente é propenso a falhas de codificação (como espaços ou caracteres especiais). O JavaScript moderno oferece a classe **\`URL\`** e **\`URLSearchParams\`** para gerenciar parâmetros com segurança e conveniência.

### 1. \`URL\` e \`URLSearchParams\`:
Permitem adicionar, modificar, deletar e codificar parâmetros de busca automaticamente:
\`\`\`javascript
const url = new URL("https://escola.cesar.school/alunos");
url.searchParams.set("turma", "1º Ano");
url.searchParams.set("modulo", "JavaScript");
console.log(url.toString());
// https://escola.cesar.school/alunos?turma=1%C2%BA+Ano&modulo=JavaScript
\`\`\`

### 2. A API \`FormData\`:
Permite capturar facilmente todos os campos de um formulário HTML (\`<form>\`), incluindo arquivos anexados (\`<input type="file">\`), formatando os dados como \`multipart/form-data\` para envio imediato via \`fetch()\`.`,
    exemploNarrativo: `**Nayara** e **Hevelyn** estão criando a barra de filtros avançados e o envio do projeto de feira de ciências do 1º Ano. **Nayara** usa \`URLSearchParams\` para montar a busca e **Hevelyn** usa \`FormData\` para capturar os dados do formulário:`,
    codigoExemplo: `// Nayara montando uma URL com parâmetros dinâmicos protegidos
const urlPesquisa = new URL("https://api.cesar.school/v1/estudantes");
urlPesquisa.searchParams.append("serie", "1ano");
urlPesquisa.searchParams.append("disciplina", "Desenvolvimento Web");
urlPesquisa.searchParams.append("destaque", "true");

console.log("URL montada com segurança por Nayara:");
console.log(urlPesquisa.href);

// Hevelyn simulando a captura de campos com FormData
const formDados = new FormData();
formDados.append("estudante", "Hevelyn Tavares");
formDados.append("projeto", "Robô Seguidor de Linha com IA");
formDados.append("ano", "2026");

console.log("=== Hevelyn inspecionando o FormData ===");
for (let [campo, valor] of formDados.entries()) {
  console.log(\`Campo: \${campo} -> Valor: \${valor}\`);
}`,
    desafioResolvido: `### 🛠️ Desafio da Aula: Leitor de Query String da URL Atual
**Problema:** Crie uma função que leia os parâmetros da URL de uma página e extraia o parâmetro \`turma\` e \`tema\`, retornando um objeto com valores padrão caso não existam.

\`\`\`javascript
// Solução criada por Nayara e Hevelyn:
function lerParametrosUrl(urlCompleta) {
  const urlObj = new URL(urlCompleta);
  const params = urlObj.searchParams;

  return {
    turma: params.get("turma") || "1º Ano Padrão",
    tema: params.get("tema") || "claro",
    pagina: Number(params.get("pag")) || 1
  };
}

const urlExemplo = "https://portal.cesar.school/dashboard?turma=1ano_ds&tema=escuro&pag=3";
console.log("Parâmetros extraídos por Nayara e Hevelyn:", lerParametrosUrl(urlExemplo));
\`\`\``,
    termos: [
      { termo: "URL (Classe)", descricao: "Classe nativa que parseia, valida e formata componentes de URLs de forma segura.", exemplo: "new URL('https://...')" },
      { termo: "URLSearchParams", descricao: "Interface para construir e manipular facilmente query strings de parâmetros de URL.", exemplo: "params.set('q', 'js')" },
      { termo: "FormData", descricao: "Objeto que compila pares de chave/valor representando campos de formulário para envio HTTP.", exemplo: "new FormData(formEl)" },
      { termo: "Query String", descricao: "A porção da URL que vem após o '?' contendo parâmetros de pesquisa codificados.", exemplo: "?busca=aluno&ordenar=asc" },
      { termo: "Multipart Form Data", descricao: "Formato de codificação HTTP ideal para envio de formulários que contêm arquivos e imagens.", exemplo: "multipart/form-data" }
    ]
  }
];
