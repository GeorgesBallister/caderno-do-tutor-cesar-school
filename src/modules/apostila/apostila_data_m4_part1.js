// Módulo 4 (Parte 1): Introdução à DOM, Seleção, Atributos, Estilos e Classes (Aulas 16 a 22)

module.exports = [
  {
    aula: 16,
    modulo: "Módulo 4: Manipulação da DOM",
    titulo: "Introdução à DOM (Document Object Model) e a Tríade da Web",
    teoria: `A **DOM (Document Object Model)** é uma interface de programação de aplicações (API) que representa o documento HTML como uma árvore de objetos em memória. Cada tag HTML, texto ou atributo se transforma em um **Nó (Node)** acessível e manipulável dinamicamente por scripts JavaScript.

### A Tríade da Web:
1. **HTML (Estrutura e Conteúdo):** O esqueleto semântico da página (títulos, parágrafos, botões, tabelas).
2. **CSS (Apresentação e Estilo):** As cores, tipografia, espaçamentos, layouts flexíveis e animações visuais.
3. **JavaScript (Comportamento e Interatividade):** O cérebro que reage às interações do usuário, manipula a DOM, faz requisições e altera a página em tempo real sem recarregar.

### A Árvore da DOM:
No topo da hierarquia reside o objeto global \`window\`, que contém o objeto \`document\`. O nó raiz do documento é \`<html>\` (\`document.documentElement\`), que se ramifica em \`<head>\` e \`<body>\`, contendo todos os elementos filhos subsequentes.`,
    exemploNarrativo: `**Nayara** e **Phablo** estão construindo a primeira página interativa do 1º Ano no laboratório. **Nayara** explica a estrutura da árvore DOM enquanto **Phablo** inspeciona as propriedades do objeto global \`document\`:`,
    codigoExemplo: `// Nayara inspecionando o nó raiz da página web
console.log("Título atual da página:", document.title);
console.log("URL da página:", document.URL);

// Phablo alterando o título dinamicamente pelo JavaScript
document.title = "Portal do 1º Ano - CESAR Tech";
console.log("Novo título aplicado por Phablo:", document.title);

// Inspecionando o nó <body>
console.log("Nó body carregado:", document.body !== null);`,
    desafioResolvido: `### 🛠️ Desafio da Aula: Inspecionador de Metadados da Página
**Problema:** Crie um script que leia o título atual, o idioma do documento (\`document.documentElement.lang\`) e atualize o título para conter o nome do autor e a data de acesso.

\`\`\`javascript
// Solução criada por Nayara e Phablo:
const autor = "Nayara Fernandes";
const dataAtual = new Date().toLocaleDateString("pt-BR");

console.log("Idioma configurado no HTML:", document.documentElement.lang || "pt-BR");
document.title = \`Portal CESAR | Aluna: \${autor} | Acesso em: \${dataAtual}\`;
console.log("Título do navegador atualizado com sucesso!");
\`\`\``,
    termos: [
      { termo: "DOM", descricao: "Document Object Model; representação em árvore de objetos do documento HTML carregado no navegador.", exemplo: "document.body" },
      { termo: "Tríade da Web", descricao: "A combinação harmônica de HTML (estrutura), CSS (estilo) e JavaScript (comportamento).", exemplo: "HTML + CSS + JS" },
      { termo: "Nó (Node)", descricao: "Cada ponto individual na árvore da DOM (elementos, nós de texto, comentários).", exemplo: "Nó de elemento <h1>" },
      { termo: "document", descricao: "Objeto global do navegador que serve como ponto de entrada para manipulação da página.", exemplo: "document.title" },
      { termo: "window", descricao: "O objeto global supremo do ambiente do navegador que representa a janela ou aba aberta.", exemplo: "window.innerWidth" }
    ]
  },
  {
    aula: 17,
    modulo: "Módulo 4: Manipulação da DOM",
    titulo: "Ferramentas de Desenvolvimento: DevTools dos Navegadores",
    teoria: `As **DevTools (Developer Tools)** são ferramentas essenciais integradas aos navegadores modernos (Google Chrome, Edge, Firefox) para depurar, inspecionar e otimizar aplicações web.

### Principais Abas das DevTools:
1. **Elements (Elementos):** Permite inspecionar a árvore DOM ao vivo, editar tags, visualizar e alterar regras de CSS e inspecionar o Box Model (margin, border, padding, content).
2. **Console:** Ambiente interativo de execução de comandos JavaScript imediatos e exibição de logs (\`console.log\`), avisos (\`console.warn\`), erros (\`console.error\`) e tabelas (\`console.table\`).
3. **Sources (Fontes):** Depurador com breakpoints visuais, execução passo a passo (Step Over, Step Into) e inspeção do estado das variáveis em tempo de execução.
4. **Network (Rede):** Monitoramento de todas as requisições HTTP, tempo de carregamento de assets (HTML, imagens, scripts, APIs) e códigos de status.`,
    exemploNarrativo: `**Khetlen** e **Hevelyn** estão investigando um problema de layout e testando dados no console do DevTools. **Khetlen** demonstra o uso de \`console.table\` para visualizar a lista de notas com elegância:`,
    codigoExemplo: `// Khetlen organizando a exibição de dados com recursos profissionais do console
const equipeRobótica = [
  { id: 1, nome: "Nayara", papel: "Líder de Software", presenca: "100%" },
  { id: 2, nome: "Phablo", papel: "Programador de Sensores", presenca: "95%" },
  { id: 3, nome: "Hevelyn", papel: "Designer de Interface", presenca: "98%" },
  { id: 4, nome: "João Guilherme", papel: "Engenheiro de Dados", presenca: "92%" }
];

console.warn("Khetlen emitindo aviso: Verificação de telemetria em andamento!");
console.table(equipeRobótica);

// Hevelyn medindo o tempo de execução de um algoritmo
console.time("Tempo de processamento");
let acumulador = 0;
for (let i = 0; i < 100000; i++) { acumulador += i; }
console.timeEnd("Tempo de processamento");`,
    desafioResolvido: `### 🛠️ Desafio da Aula: Depuração com Agrupamento no Console
**Problema:** Crie um script para depuração que agrupe informações de diagnóstico de um estudante usando \`console.group()\` e \`console.groupEnd()\`, diferenciando logs normais de alertas críticos.

\`\`\`javascript
// Solução criada por Khetlen e Hevelyn:
function diagnosticarEstudante(aluno, nota, statusRede) {
  console.group(\`Diagnóstico Acadêmico: \${aluno}\`);
  console.log("Nota registrada:", nota);
  if (nota < 7.0) {
    console.warn("Status acadêmico: Aluno em recuperação!");
  } else {
    console.log("Status acadêmico: Desempenho regular/excelente.");
  }
  
  if (statusRede === "offline") {
    console.error("Falha de conexão: Dispositivo desconectado da rede do CESAR!");
  } else {
    console.log("Conexão: Dispositivo online no servidor local.");
  }
  console.groupEnd();
}

diagnosticarEstudante("Khetlen", 8.5, "online");
\`\`\``,
    termos: [
      { termo: "DevTools", descricao: "Conjunto de ferramentas do navegador para inspeção de DOM, depuração e medição de performance.", exemplo: "F12 ou Ctrl+Shift+I" },
      { termo: "console.table()", descricao: "Exibe dados tabulares (arrays ou objetos) em formato de tabela visual organizada no console.", exemplo: "console.table(listaAlunos);" },
      { termo: "Breakpoint", descricao: "Ponto de interrupção colocado no código para pausar a execução e inspecionar variáveis no DevTools.", exemplo: "Depuração no Sources" },
      { termo: "console.time() / timeEnd()", descricao: "Mede com precisão o tempo gasto entre a abertura e fechamento de um timer de execução.", exemplo: "console.time('filtro')" },
      { termo: "Aba Network", descricao: "Painel do DevTools que rastreia arquivos baixados, requisições fetch/XHR e latências de rede.", exemplo: "Inspecionar status 200/404" }
    ]
  },
  {
    aula: 18,
    modulo: "Módulo 4: Manipulação da DOM",
    titulo: "Métodos de Seleção de Elementos na DOM",
    teoria: `Para interagir com qualquer elemento na página, o primeiro passo é capturar a referência desse nó. O JavaScript oferece métodos clássicos e modernos baseados em seletores CSS.

### 1. Métodos Clássicos:
- \`document.getElementById("id")\`: Seleciona um único elemento pelo seu atributo \`id\`. Altamente veloz.
- \`document.getElementsByClassName("classe")\`: Retorna uma **HTMLCollection** dinâmica com todos os elementos que possuem aquela classe.
- \`document.getElementsByTagName("tag")\`: Retorna uma HTMLCollection de elementos pelo nome da tag (ex: \`"button"\`, \`"p"\`).

### 2. Métodos Modernos (Seletores CSS):
- \`document.querySelector("seletorCSS")\`: Retorna o **primeiro** elemento que atende ao seletor CSS fornecido (ou \`null\` se não encontrar). Ex: \`"#login"\`, \`".card > h2"\`, \`"input[type='text']"\`.
- \`document.querySelectorAll("seletorCSS")\`: Retorna uma **NodeList** com todos os elementos que atendem ao seletor. NodeList possui método \`.forEach\` nativo, facilitando a iteração.`,
    exemploNarrativo: `**Lara** e **João Guilherme** estão desenvolvendo o catálogo de cursos e atividades extracurriculares do 1º Ano. **Lara** usa seletores modernos para capturar botões de inscrição e títulos dos cards:`,
    codigoExemplo: `// Simulando elementos capturados na página pelo seletor CSS moderno
// Lara captura o card principal pelo ID e classe
const cardPrincipal = document.querySelector("#card-destaque");
const botaoInscrever = document.querySelector(".btn-inscrever");

console.log("Card encontrado?", cardPrincipal !== null);
console.log("Botão de inscrição pronto para escuta de eventos.");

// João Guilherme captura todos os itens da lista de oficinas
const itensOficina = document.querySelectorAll(".lista-oficinas li");
console.log(\`Total de oficinas disponíveis no catálogo: \${itensOficina.length}\`);

// Iterando sobre a NodeList moderna com forEach
itensOficina.forEach((item, indice) => {
  console.log(\`Oficina \${indice + 1}: \${item.textContent}\`);
});`,
    desafioResolvido: `### 🛠️ Desafio da Aula: Contador Dinâmico de Badges de Estudantes
**Problema:** Selecione todas as badges com a classe \`.badge-estudante\` na página e exiba no console quantos estudantes do 1º Ano estão listados no mural.

\`\`\`javascript
// Solução desenvolvida por Lara e João Guilherme:
function contarEstudantesNoMural() {
  const badges = document.querySelectorAll(".badge-estudante");
  console.log(\`Mural de Alunos: Foram localizadas \${badges.length} badges ativas.\`);
  
  badges.forEach((badge, idx) => {
    console.log(\`[\${idx + 1}] Aluno(a): \${badge.innerText.trim()}\`);
  });
}
\`\`\``,
    termos: [
      { termo: "querySelector", descricao: "Retorna o primeiro elemento da DOM correspondente ao seletor CSS especificado.", exemplo: "document.querySelector('.destaque')" },
      { termo: "querySelectorAll", descricao: "Retorna uma NodeList estática contendo todos os elementos que coincidem com o seletor CSS.", exemplo: "document.querySelectorAll('p.texto')" },
      { termo: "getElementById", descricao: "Método de alta performance que retorna o elemento com o atributo id correspondente.", exemplo: "document.getElementById('header')" },
      { termo: "NodeList", descricao: "Coleção de nós da DOM que suporta iteração com .forEach() e indexação numérica.", exemplo: "nodos.forEach(el => {})" },
      { termo: "HTMLCollection", descricao: "Coleção dinâmica de elementos HTML que se atualiza automaticamente com mudanças na DOM.", exemplo: "document.getElementsByTagName('div')" }
    ]
  },
  {
    aula: 19,
    modulo: "Módulo 4: Manipulação da DOM",
    titulo: "Alteração de Conteúdo (innerText, innerHTML) e Manipulação de Atributos",
    teoria: `Uma vez selecionado um elemento, podemos alterar seu conteúdo visível, seu código HTML interno e gerenciar seus atributos.

### 1. Manipulação de Conteúdo:
- \`innerText\`: Modifica ou lê o texto visível renderizado para o usuário, respeitando quebras de linha e regras de CSS (como \`display: none\`).
- \`textContent\`: Lê ou define todo o conteúdo textual do nó e de seus descendentes, sem calcular estilos de renderização (mais veloz que \`innerText\`).
- \`innerHTML\`: Lê ou substitui o conteúdo interno como tags HTML parseadas. **Atenção de Segurança:** Deve ser usado com cautela para evitar vulnerabilidades de injeção de script (**XSS - Cross-Site Scripting**).

### 2. Manipulação de Atributos:
- \`elemento.getAttribute("nome")\`: Retorna o valor atual do atributo.
- \`elemento.setAttribute("nome", "valor")\`: Define ou altera o valor do atributo.
- \`elemento.removeAttribute("nome")\`: Remove completamente o atributo do elemento.
- \`elemento.hasAttribute("nome")\`: Retorna um booleano indicando se o atributo existe.`,
    exemploNarrativo: `**Nayara** e **Hevelyn** estão atualizando o painel de boas-vindas do portal da turma. **Nayara** altera o texto dinamicamente e **Hevelyn** atualiza a foto de perfil e a acessibilidade da tag de imagem:`,
    codigoExemplo: `const tituloBoasVindas = document.querySelector("#titulo-portal");
const fotoPerfil = document.querySelector("#foto-estudante");
const linkProjeto = document.querySelector("#link-repositorio");

// Nayara atualiza o texto com segurança usando textContent
tituloBoasVindas.textContent = "Olá, Nayara! Bem-vinda ao laboratório de IA e Web!";

// Hevelyn manipula os atributos da imagem dinamicamente
fotoPerfil.setAttribute("src", "imagens/nayara-perfil.png");
fotoPerfil.setAttribute("alt", "Foto de perfil de Nayara Fernandes");
fotoPerfil.setAttribute("title", "Estudante Destaque do 1º Ano");

// Verificando atributos
if (linkProjeto.hasAttribute("target")) {
  console.log("O link já abre em uma nova guia:", linkProjeto.getAttribute("target"));
} else {
  linkProjeto.setAttribute("target", "_blank");
  linkProjeto.setAttribute("rel", "noopener noreferrer"); // Boa prática de segurança
}`,
    desafioResolvido: `### 🛠️ Desafio da Aula: Alternador de Modo de Leitura com Troca de Atributos
**Problema:** Crie uma função que receba um elemento de artigo, altere seu texto explicativo e atualize o atributo \`data-status\` para "lido".

\`\`\`javascript
// Solução criada por Nayara e Hevelyn:
function marcarArtigoComoLido(artigoId) {
  const artigo = document.getElementById(artigoId);
  if (!artigo) return;

  const statusTexto = artigo.querySelector(".status-leitura");
  statusTexto.textContent = "✅ Concluído por Hevelyn Tavares";
  
  artigo.setAttribute("data-status", "concluido");
  artigo.setAttribute("aria-checked", "true");
  console.log(\`Artigo \${artigoId} marcado como concluído com sucesso.\`);
}
\`\`\``,
    termos: [
      { termo: "innerText", descricao: "Propriedade que lê ou define o texto visível ao usuário, levando em conta o CSS.", exemplo: "el.innerText = 'Texto'" },
      { termo: "textContent", descricao: "Lê ou define todo o conteúdo de texto do nó, com melhor performance que innerText.", exemplo: "el.textContent = 'Puro texto'" },
      { termo: "innerHTML", descricao: "Lê ou renderiza elementos HTML parseados dentro de um nó da DOM.", exemplo: "el.innerHTML = '<b>Aviso</b>'" },
      { termo: "setAttribute()", descricao: "Método que adiciona ou atualiza o valor de um atributo HTML em um elemento.", exemplo: "el.setAttribute('href', url)" },
      { termo: "XSS", descricao: "Cross-Site Scripting; falha de segurança onde scripts maliciosos são injetados via innerHTML.", exemplo: "Evite innerHTML com dados brutos de formulário" }
    ]
  },
  {
    aula: 20,
    modulo: "Módulo 4: Manipulação da DOM",
    titulo: "Propriedades Diretas de Elementos: value, src, href, checked, disabled",
    teoria: `Além de \`getAttribute\` e \`setAttribute\`, elementos HTML possuem propriedades de objeto nativas que refletem diretamente seu estado atual em tempo de execução.

### Principais Propriedades de Elementos:
1. **Campos de Formulário:**
   - \`input.value\`: O valor atual digitado pelo usuário (sempre retornado como \`String\`).
   - \`input.placeholder\`: O texto descritivo de ajuda exibido quando o campo está vazio.
   - \`checkbox.checked\`: Booleano (\`true\` / \`false\`) refletindo se uma caixa de seleção ou botão de rádio está marcado.
   - \`button.disabled\`: Booleano que define se o botão/campo está desabilitado para interação.
2. **Elementos de Mídia e Links:**
   - \`imagem.src\`: A URL absoluta da fonte da imagem.
   - \`link.href\`: A URL de destino do link.`,
    exemploNarrativo: `**Phablo** e **Khetlen** estão construindo o formulário de inscrição para o torneio de e-Sports escolar do 1º Ano. **Phablo** valida se os termos foram aceitos e **Khetlen** desabilita o botão de envio para evitar cliques duplicados:`,
    codigoExemplo: `const campoNick = document.querySelector("#nickname");
const checkTermos = document.querySelector("#aceito-termos");
const btnEnviar = document.querySelector("#btn-confirmar-inscricao");

// Phablo lê os dados digitados diretamente pela propriedade .value
function validarFormulario() {
  const apelido = campoNick.value.trim();
  const termosAceitos = checkTermos.checked;

  console.log(\`Nick informado por Phablo: "\${apelido}"\`);
  console.log(\`Termos aceitos? \${termosAceitos}\`);

  if (apelido.length >= 3 && termosAceitos) {
    // Khetlen habilita o botão de envio
    btnEnviar.disabled = false;
    btnEnviar.textContent = "Confirmar Inscrição 🚀";
  } else {
    btnEnviar.disabled = true;
    btnEnviar.textContent = "Preencha os campos para liberar";
  }
}`,
    desafioResolvido: `### 🛠️ Desafio da Aula: Limpador de Formulário com Reset de Propriedades
**Problema:** Crie uma função que limpe todos os campos de um formulário de cadastro estudantil (input de texto, email, checkbox de autorização) e desabilite o botão de envio.

\`\`\`javascript
// Solução criada por Phablo e Khetlen:
function resetarFormularioEstudantil() {
  const nomeInput = document.querySelector("#nome-aluno");
  const emailInput = document.querySelector("#email-aluno");
  const termosCheck = document.querySelector("#check-regras");
  const botao = document.querySelector("#btn-salvar");

  nomeInput.value = "";
  emailInput.value = "";
  termosCheck.checked = false;
  botao.disabled = true;

  console.log("Campos resetados e botão de envio bloqueado com sucesso por Phablo e Khetlen.");
}
\`\`\``,
    termos: [
      { termo: "element.value", descricao: "Lê ou atribui o valor textual corrente de um campo de formulário (<input>, <textarea>, <select>).", exemplo: "const email = input.value;" },
      { termo: "element.checked", descricao: "Propriedade booleana que indica o estado marcado de checkboxes e radio buttons.", exemplo: "if (checkbox.checked) {}" },
      { termo: "element.disabled", descricao: "Propriedade booleana que desativa ou ativa a interatividade de botões e inputs.", exemplo: "botao.disabled = true;" },
      { termo: "element.src", descricao: "Propriedade que obtém ou altera a URL da fonte de imagens, scripts ou iframes.", exemplo: "img.src = 'avatar.jpg';" },
      { termo: "element.href", descricao: "Propriedade que manipula a URL de destino de hiperlinks <a>.", exemplo: "link.href = 'https://...';" }
    ]
  },
  {
    aula: 21,
    modulo: "Módulo 4: Manipulação da DOM",
    titulo: "Manipulação de Estilos Inline com a Propriedade style",
    teoria: `Em JavaScript, cada elemento da DOM possui uma propriedade \`.style\` que permite consultar e alterar estilos CSS aplicados diretamente ao atributo \`style="..."\` da tag HTML.

### Regra de Ouro da Nomenclatura:
Como no JavaScript o sinal de menos (\`-\`) é reservado para o operador aritmético de subtração, todas as propriedades CSS hifenizadas (kebab-case) são convertidas para **camelCase** no JavaScript:
- \`background-color\` ➔ \`backgroundColor\`
- \`font-size\` ➔ \`fontSize\`
- \`margin-top\` ➔ \`marginTop\`
- \`border-radius\` ➔ \`borderRadius\`
- \`box-shadow\` ➔ \`boxShadow\`

### Boas Práticas:
A modificação direta de \`.style\` é recomendada para valores **dinâmicos e calculados em tempo de execução** (ex: posição X/Y do mouse, largura proporcional de barras de progresso). Para alterações de design geral ou temas, prefira sempre a manipulação de classes CSS (\`classList\`).`,
    exemploNarrativo: `**Hevelyn** e **Lara** estão desenvolvendo uma barra de progresso animada que acompanha a pontuação dos grupos do 1º Ano na feira tecnológica. **Hevelyn** calcula a porcentagem e ajusta a largura da barra diretamente no estilo inline:`,
    codigoExemplo: `const barraProgresso = document.querySelector("#progresso-pontos");
const indicadorTexto = document.querySelector("#texto-porcentagem");

function atualizarProgressoTurma(pontosConcluidos, pontosTotais) {
  const percentual = Math.min((pontosConcluidos / pontosTotais) * 100, 100);

  // Hevelyn altera as regras de CSS em camelCase
  barraProgresso.style.width = \`\${percentual}%\`;
  barraProgresso.style.backgroundColor = percentual >= 70 ? "#22c55e" : "#eab308";
  barraProgresso.style.transition = "width 0.4s ease-in-out";

  // Lara atualiza o feedback visual do texto
  indicadorTexto.textContent = \`Progresso da Turma: \${percentual.toFixed(0)}%\`;
  console.log(\`Lara registrou nova largura no estilo: \${barraProgresso.style.width}\`);
}`,
    desafioResolvido: `### 🛠️ Desafio da Aula: Painel de Alerta Visual com Cores Dinâmicas
**Problema:** Crie uma função que altere o fundo, a borda e o tamanho da fonte de uma caixa de alerta dependendo do nível de gravidade recebido: "sucesso", "alerta" ou "erro".

\`\`\`javascript
// Solução criada por Hevelyn e Lara:
function estilizarAlerta(elemento, tipo) {
  elemento.style.padding = "16px";
  elemento.style.borderRadius = "8px";
  elemento.style.fontWeight = "bold";

  if (tipo === "sucesso") {
    elemento.style.backgroundColor = "#dcfce7";
    elemento.style.color = "#15803d";
    elemento.style.border = "2px solid #22c55e";
  } else if (tipo === "erro") {
    elemento.style.backgroundColor = "#fee2e2";
    elemento.style.color = "#b91c1c";
    elemento.style.border = "2px solid #ef4444";
  }
}
\`\`\``,
    termos: [
      { termo: "element.style", descricao: "Objeto que contém a representação em camelCase de todas as propriedades CSS inline do elemento.", exemplo: "el.style.color = 'red';" },
      { termo: "camelCase no CSS", descricao: "Conversão de nomes kebab-case do CSS (ex: font-size) para o formato semântico do JS (fontSize).", exemplo: "el.style.backgroundColor" },
      { termo: "Estilo Inline", descricao: "Regras aplicadas diretamente na tag HTML, tendo alta especificidade na cascata do CSS.", exemplo: "style='color: blue;'" },
      { termo: "Barras Dinâmicas", descricao: "Caso de uso ideal de style.width/height para componentes como barras de carregamento.", exemplo: "el.style.width = '75%';" },
      { termo: "Especificidade CSS", descricao: "Hierarquia que define quais regras de estilo prevalecem sobre as demais.", exemplo: "Inline sobrepõe classes normais" }
    ]
  },
  {
    aula: 22,
    modulo: "Módulo 4: Manipulação da DOM",
    titulo: "Manipulação de Classes CSS com a API classList",
    teoria: `A manipulação de classes via **\`classList\`** é o padrão recomendado pela indústria para alterar a aparência de elementos, pois mantém a estrita separação entre a camada de apresentação (regras definidas nas folhas de estilo CSS) e a camada de comportamento (JavaScript).

### Métodos da API \`classList\`:
1. **\`classList.add("classe1", "classe2")\`:** Adiciona uma ou mais classes ao elemento (se já existirem, são ignoradas).
2. **\`classList.remove("classe")\`:** Remove a classe especificada da lista.
3. **\`classList.toggle("classe")\`:** Alterna a classe: se ela estiver presente, é removida; se estiver ausente, é adicionada. É extremamente útil para menus hambúrguer, modais e modos escuro/claro.
4. **\`classList.contains("classe")\`:** Retorna um booleano (\`true\` / \`false\`) indicando se a classe já está aplicada.
5. **\`classList.replace("classeAntiga", "classeNova")\`:** Substitui uma classe por outra diretamente.`,
    exemploNarrativo: `**Nayara** e **João Guilherme** estão construindo o seletor de Modo Noturno (Dark Mode) e o menu móvel do portal de projetos do 1º Ano. **João** usa o \`classList.toggle\` para alternar o tema do corpo da página com uma única linha de código:`,
    codigoExemplo: `const corpoPagina = document.body;
const botaoTema = document.querySelector("#btn-tema-toggle");
const cardAviso = document.querySelector("#card-notificacao");

// João Guilherme cria a função de alternância do tema visual
function alternarTemaVisual() {
  corpoPagina.classList.toggle("dark-theme");
  
  const estaEscuro = corpoPagina.classList.contains("dark-theme");
  botaoTema.textContent = estaEscuro ? "☀️ Modo Claro" : "🌙 Modo Escuro";
  console.log(\`João registrou tema atual: \${estaEscuro ? "Escuro" : "Claro"}\`);
}

// Nayara gerencia o card de destaque do mural
function destacarCard() {
  if (!cardAviso.classList.contains("card-destaque")) {
    cardAviso.classList.add("card-destaque", "animacao-pulse");
    console.log("Nayara adicionou classes de destaque ao card!");
  } else {
    cardAviso.classList.remove("card-destaque", "animacao-pulse");
    console.log("Nayara removeu o destaque do card.");
  }
}`,
    desafioResolvido: `### 🛠️ Desafio da Aula: Menu Sanfona (Accordion) com classList
**Problema:** Crie uma função que abra ou feche uma seção de respostas frequentes (FAQ) alternando a classe \`.aberto\` e substituindo o ícone de seta.

\`\`\`javascript
// Solução criada por Nayara e João Guilherme:
function alternarSecaoFaq(elementoPergunta) {
  const painelResposta = elementoPergunta.nextElementSibling;
  
  // Alterna visibilidade
  painelResposta.classList.toggle("visivel");
  elementoPergunta.classList.toggle("ativo");

  const estaAberto = painelResposta.classList.contains("visivel");
  console.log(\`Painel FAQ está visível? \${estaAberto}\`);
}
\`\`\``,
    termos: [
      { termo: "classList", descricao: "Objeto que fornece métodos práticos (add, remove, toggle, contains) para gerenciar a lista de classes CSS.", exemplo: "el.classList.add('ativo')" },
      { termo: "classList.toggle()", descricao: "Adiciona a classe se ausente ou remove se presente; retorna true/false com base no resultado.", exemplo: "el.classList.toggle('dark')" },
      { termo: "classList.contains()", descricao: "Verifica se uma determinada classe está aplicada ao elemento, retornando um booleano.", exemplo: "if (el.classList.contains('erro'))" },
      { termo: "classList.replace()", descricao: "Substitui uma classe CSS existente por uma nova em uma única operação.", exemplo: "el.classList.replace('off', 'on')" },
      { termo: "Separação de Preocupações", descricao: "Princípio de manter estilos no CSS e deixar o JavaScript apenas controlar o estado das classes.", exemplo: "CSS dita o visual, JS comuta classes" }
    ]
  }
];
