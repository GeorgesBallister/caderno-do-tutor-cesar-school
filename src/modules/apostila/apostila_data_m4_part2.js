// Módulo 4 (Parte 2): Criação de Elementos, Eventos Avançados e Navegação na Árvore DOM (Aulas 23 a 30)

module.exports = [
  {
    aula: 23,
    modulo: "Módulo 4: Manipulação da DOM",
    titulo: "Criação Dinâmica de Elementos e Inserção com appendChild",
    teoria: `Em aplicações web interativas (como feeds de redes sociais, carrinhos de compras ou listas de tarefas), novos elementos precisam ser criados e anexados à página dinamicamente sem recarregar o navegador.

### Fluxo de Criação em 3 Passos:
1. **Criação do Nó:** \`const novoCard = document.createElement("div");\` (o elemento nasce na memória, mas ainda não pertence ao documento visível).
2. **Configuração do Nó:** Definir classes (\`classList.add\`), textos (\`textContent\`), atributos (\`setAttribute\`) e filhos.
3. **Anexação ao Documento:** Inserir o elemento dentro de um container pai existente na página usando \`containerPai.appendChild(novoElemento);\`.

### \`appendChild()\`:
Insere o novo nó sempre como o **último filho** daquele elemento pai.`,
    exemploNarrativo: `**Phablo** e **Lara** estão desenvolvendo o feed de postagens e conquistas dos estudantes do 1º Ano. **Phablo** cria nós de tags \`<li>\` dinamicamente para cada conquista registrada pela turma:`,
    codigoExemplo: `const listaConquistas = document.querySelector("#lista-conquistas-turma");

function adicionarConquista(aluno, conquistaTexto) {
  // 1. Cria o elemento <li> na memória
  const itemLista = document.createElement("li");
  itemLista.classList.add("item-conquista", "badge-animada");

  // 2. Cria e anexa elementos internos
  const autorSpan = document.createElement("strong");
  autorSpan.textContent = \`\${aluno}: \`;

  const textoConquista = document.createElement("span");
  textoConquista.textContent = conquistaTexto;

  itemLista.appendChild(autorSpan);
  itemLista.appendChild(textoConquista);

  // 3. Anexa ao elemento pai da página
  listaConquistas.appendChild(itemLista);
  console.log(\`Lara registrou nova conquista de \${aluno} na DOM!\`);
}

adicionarConquista("Phablo Henrique", "Criou o algoritmo de inteligência dos sensores.");
adicionarConquista("Lara Grazielly", "Desenvolveu o design interativo da página inicial.");`,
    desafioResolvido: `### 🛠️ Desafio da Aula: Gerador de Cards de Produtos com createElement
**Problema:** Crie uma função que receba nome, preço e URL de imagem e monte um card de produto completo contendo \`<div>\`, \`<img>\`, \`<h3>\`, \`<p>\` e \`<button>\`, anexando-o a uma vitrine.

\`\`\`javascript
// Solução criada por Phablo e Lara:
function criarCardProduto(nome, preco, fotoUrl, container) {
  const card = document.createElement("div");
  card.className = "card-produto";

  const img = document.createElement("img");
  img.src = fotoUrl;
  img.alt = nome;

  const titulo = document.createElement("h3");
  titulo.textContent = nome;

  const precoTxt = document.createElement("p");
  precoTxt.textContent = \`R$ \${preco.toFixed(2)}\`;

  const botao = document.createElement("button");
  botao.textContent = "Comprar";

  card.appendChild(img);
  card.appendChild(titulo);
  card.appendChild(precoTxt);
  card.appendChild(botao);

  container.appendChild(card);
}
\`\`\``,
    termos: [
      { termo: "document.createElement()", descricao: "Cria um novo nó de elemento HTML na memória especificado pelo nome da tag.", exemplo: "document.createElement('div')" },
      { termo: "appendChild()", descricao: "Insere um nó filho no final da lista de filhos de um nó pai especificado.", exemplo: "pai.appendChild(filho)" },
      { termo: "Nó Órfão", descricao: "Elemento criado na memória via createElement que ainda não foi anexado à árvore da DOM.", exemplo: "const el = createElement('p')" },
      { termo: "Renderização Dinâmica", descricao: "Capacidade de gerar componentes de interface em tempo de execução via script.", exemplo: "Criar lista de produtos" },
      { termo: "Reflow / Repaint", descricao: "Processo do navegador de recalcular posições geométricas e pintar elementos na tela.", exemplo: "Evitar loops excessivos de append" }
    ]
  },
  {
    aula: 24,
    modulo: "Módulo 4: Manipulação da DOM",
    titulo: "Inserção Estruturada: insertBefore, replaceChild e removeChild",
    teoria: `Antes da introdução de métodos modernos, a API tradicional do W3C para manipulação de nós dependia de métodos clássicos executados sempre a partir do elemento pai.

### Métodos Tradicionais de Manipulação:
1. **\`pai.insertBefore(novoNo, noReferencia)\`:** Insere o \`novoNo\` exatamente antes do \`noReferencia\` especificado como filho daquele pai.
2. **\`pai.replaceChild(novoNo, noAntigo)\`:** Substitui um filho existente (\`noAntigo\`) por outro nó (\`novoNo\`).
3. **\`pai.removeChild(noFilho)\`:** Remove o nó filho do documento e o retorna, permitindo que ele seja reaproveitado em outro ponto da página.`,
    exemploNarrativo: `**Khetlen** e **Hevelyn** estão gerenciando a fila de apresentações de projetos do 1º Ano. **Khetlen** precisa inserir um projeto urgente no início da fila antes dos demais e **Hevelyn** substitui o apresentador titular por um suplente:`,
    codigoExemplo: `const filaApresentacao = document.querySelector("#fila-apresentacoes");
const primeiroItem = filaApresentacao.firstElementChild;

// Khetlen insere o projeto de robótica prioritário no topo da fila
const itemUrgente = document.createElement("li");
itemUrgente.textContent = "🚨 URGENTE: Apresentação da Equipe de Nayara e Phablo";
itemUrgente.classList.add("prioridade-alta");

filaApresentacao.insertBefore(itemUrgente, primeiroItem);
console.log("Khetlen inseriu a equipe no topo da lista antes do primeiro colocado!");

// Hevelyn substitui um projeto cancelado
const projetoCancelado = filaApresentacao.children[2];
const projetoSuplente = document.createElement("li");
projetoSuplente.textContent = "Apresentação Suplente: Inteligência Artificial com Hevelyn";

filaApresentacao.replaceChild(projetoSuplente, projetoCancelado);
console.log("Hevelyn substituiu o projeto na lista com replaceChild.");`,
    desafioResolvido: `### 🛠️ Desafio da Aula: Gerenciador de Lista de Tarefas com Remoção
**Problema:** Crie uma função que receba o ID de uma tarefa a ser concluída, localize seu nó pai e o remova da árvore DOM usando \`removeChild()\`, retornando a confirmação.

\`\`\`javascript
// Solução criada por Khetlen e Hevelyn:
function concluirERemoverTarefa(idTarefa) {
  const itemTarefa = document.getElementById(idTarefa);
  if (!itemTarefa) return "Tarefa não encontrada";

  const listaPai = itemTarefa.parentNode;
  const itemRemovido = listaPai.removeChild(itemTarefa);

  console.log(\`Tarefa "\${itemRemovido.textContent.trim()}" removida com sucesso por Khetlen!\`);
  return itemRemovido;
}
\`\`\``,
    termos: [
      { termo: "insertBefore()", descricao: "Insere um nó antes do nó de referência especificado, como filho do elemento pai.", exemplo: "pai.insertBefore(novo, ref)" },
      { termo: "replaceChild()", descricao: "Substitui um filho existente por um novo nó filho dentro do elemento pai.", exemplo: "pai.replaceChild(novo, antigo)" },
      { termo: "removeChild()", descricao: "Remove um nó filho específico do elemento pai e o retorna na memória.", exemplo: "pai.removeChild(filho)" },
      { termo: "parentNode", descricao: "Propriedade que retorna o nó pai do elemento na árvore da DOM.", exemplo: "el.parentNode" },
      { termo: "noReferencia", descricao: "O nó irmão antes do qual o novo elemento será posicionado no insertBefore.", exemplo: "primeiroItem" }
    ]
  },
  {
    aula: 25,
    modulo: "Módulo 4: Manipulação da DOM",
    titulo: "Métodos Modernos de Manipulação: append, prepend, before, after, remove",
    teoria: `O padrão DOM Living Standard introduziu uma nova geração de métodos muito mais flexíveis, diretos e expressivos, que dispensam a necessidade de chamar o elemento pai ou criar nós de texto manuais.

### Comparativo dos Métodos Modernos:
1. **\`elemento.append(...itens)\`:** Insere múltiplos nós ou strings de texto no final do elemento.
2. **\`elemento.prepend(...itens)\`:** Insere múltiplos nós ou strings no início do elemento.
3. **\`elemento.before(...itens)\`:** Insere nós/strings como irmãos posicionados logo **antes** do elemento.
4. **\`elemento.after(...itens)\`:** Insere nós/strings como irmãos posicionados logo **depois** do elemento.
5. **\`elemento.replaceWith(...itens)\`:** Substitui o elemento por novos nós ou textos diretamente.
6. **\`elemento.remove()\`:** O elemento se auto-remove da DOM diretamente, sem precisar de \`parentNode.removeChild(elemento)\`!`,
    exemploNarrativo: `**Nayara** e **João Guilherme** estão reformulando o mural interativo do 1º Ano usando exclusivamente os novos métodos modernos da DOM. **Nayara** remove elementos com \`.remove()\` direto e **João** insere banners antes e depois das seções:`,
    codigoExemplo: `const mural = document.querySelector("#mural-projetos");
const secaoCentral = document.querySelector("#secao-destaques");

// João Guilherme insere avisos antes e depois com before/after
const avisoTopo = document.createElement("div");
avisoTopo.className = "aviso-topo";
avisoTopo.textContent = "📢 Atenção: Inscrições abertas até amanhã!";

secaoCentral.before(avisoTopo); // Inserido exatamente antes!

// Nayara insere múltiplos nós e textos no final do mural com append()
mural.append(
  "Texto adicionado diretamente sem nó de texto!",
  document.createElement("hr")
);

// Demonstração da simplicidade do .remove() moderno
const cardObsoleto = document.querySelector(".card-antigo");
if (cardObsoleto) {
  cardObsoleto.remove(); // Uma única linha limpa!
  console.log("Nayara removeu o card antigo diretamente com .remove()");
}`,
    desafioResolvido: `### 🛠️ Desafio da Aula: Inserção de Badge com prepend e remoção instantânea
**Problema:** Adicione uma badge "NOVO" no topo de um anúncio usando \`prepend()\` e configure uma função para que, ao ser clicada, ela se auto-destrua com \`remove()\`.

\`\`\`javascript
// Solução criada por Nayara e João Guilherme:
function anexarBadgeAutoRemovivel(cardElemento) {
  const badge = document.createElement("span");
  badge.className = "badge-novo";
  badge.textContent = "🔥 NOVO ";
  badge.style.cursor = "pointer";

  // Auto-remoção ao clicar
  badge.addEventListener("click", () => {
    badge.remove();
    console.log("Badge removida pelo usuário!");
  });

  cardElemento.prepend(badge);
}
\`\`\``,
    termos: [
      { termo: "elemento.remove()", descricao: "Remove o próprio elemento da árvore da DOM diretamente sem referenciar o nó pai.", exemplo: "card.remove()" },
      { termo: "append()", descricao: "Insere nós ou strings ao final do elemento (aceita múltiplos argumentos).", exemplo: "pai.append(n1, 'texto')" },
      { termo: "prepend()", descricao: "Insere nós ou strings no início do elemento como seus primeiros filhos.", exemplo: "pai.prepend(badge)" },
      { termo: "before() / after()", descricao: "Insere nós irmãos exatamente antes ou depois do elemento de referência.", exemplo: "el.after(divisor)" },
      { termo: "replaceWith()", descricao: "Substitui o próprio elemento por um ou mais nós alternativos diretamente.", exemplo: "el.replaceWith(novoCard)" }
    ]
  },
  {
    aula: 26,
    modulo: "Módulo 4: Manipulação da DOM",
    titulo: "Eventos na DOM: addEventListener e Separação de Comportamento",
    teoria: `Eventos são sinais emitidos pelo navegador para notificar que algo aconteceu na página (um clique do mouse, pressionamento de tecla, envio de formulário, carregamento de imagem ou movimento da tela).

### \`addEventListener(tipo, ouvinte, opcoes)\`:
É a forma padrão e recomendada de registrar escutadores de eventos.
- Permite múltiplos ouvintes para o mesmo evento no mesmo elemento.
- Não sobrescreve ouvintes existentes.
- Recebe automaticamente o objeto de evento (\`event\`) com dados detalhados da interação.

### Por que NÃO usar atributos inline (como \`onclick="..."\` no HTML)?
Misturar JavaScript dentro de atributos HTML viola a separação de responsabilidades, dificulta o reaproveitamento de código, quebra políticas de segurança de conteúdo (**CSP - Content Security Policy**) e impede múltiplos ouvintes.`,
    exemploNarrativo: `**Lara** e **Phablo** estão programando o placar interativo da gincana de matemática do 1º Ano. **Lara** adiciona escutadores para detectar cliques e teclas digitadas pelo teclado:`,
    codigoExemplo: `const btnAcertou = document.querySelector("#btn-pontuar-acerto");
const btnErrou = document.querySelector("#btn-pontuar-erro");
const displayPlacar = document.querySelector("#placar-pontos");

let pontosTotais = 0;

// Lara registra múltiplos ouvintes usando addEventListener moderno
btnAcertou.addEventListener("click", (evento) => {
  pontosTotais += 10;
  displayPlacar.textContent = pontosTotais;
  console.log("Lara registrou acerto! Coordenadas do clique:", evento.clientX, evento.clientY);
});

// Phablo adiciona ouvinte de tecla para atalhos
window.addEventListener("keydown", (evento) => {
  if (evento.key === "a" || evento.key === "A") {
    btnAcertou.click(); // Dispara o clique via atalho
    console.log("Phablo acionou pontuação via atalho de teclado [A]!");
  }
});`,
    desafioResolvido: `### 🛠️ Desafio da Aula: Prevenção de Envio Padrão com event.preventDefault()
**Problema:** Adicione um ouvinte ao evento \`submit\` de um formulário de login para impedir que a página recarregue e valide se a senha tem no mínimo 6 caracteres antes de autorizar.

\`\`\`javascript
// Solução desenvolvida por Lara e Phablo:
const formLogin = document.querySelector("#form-login-estudante");

formLogin.addEventListener("submit", (e) => {
  e.preventDefault(); // Impede o recarregamento da página!

  const senha = document.querySelector("#campo-senha").value;
  if (senha.length < 6) {
    console.error("Erro: A senha precisa ter pelo menos 6 caracteres!");
  } else {
    console.log("Login validado com sucesso! Redirecionando...");
  }
});
\`\`\``,
    termos: [
      { termo: "addEventListener", descricao: "Método que associa uma função de escuta a um tipo de evento específico disparado no nó.", exemplo: "btn.addEventListener('click', fn)" },
      { termo: "event (Objeto de Evento)", descricao: "Objeto gerado pelo navegador contendo detalhes do evento (alvo, posição, tecla, etc.).", exemplo: "e.target, e.clientX" },
      { termo: "preventDefault()", descricao: "Método do evento que cancela a ação padrão do navegador (como recarregar form ou seguir link).", exemplo: "event.preventDefault()" },
      { termo: "Separação de Preocupações", descricao: "Manter HTML limpo de scripts, delegando toda interatividade a arquivos .js externos.", exemplo: "Evitar onclick no HTML" },
      { termo: "keydown", descricao: "Evento disparado no momento em que uma tecla do teclado é pressionada para baixo.", exemplo: "window.addEventListener('keydown', fn)" }
    ]
  },
  {
    aula: 27,
    modulo: "Módulo 4: Manipulação da DOM",
    titulo: "Propagação (Bubbling & Capturing) e Delegação de Eventos",
    teoria: `Quando um evento acontece em um elemento na página, ele não ocorre isolado: ele percorre uma jornada em fases através da árvore DOM.

### As 3 Fases do Evento:
1. **Fase de Captura (Capturing):** O evento viaja do nó raiz (\`window\`, \`document\`, \`<html>\`) descendo até o elemento alvo.
2. **Fase de Alvo (Target):** O evento atinge o elemento específico onde a ação se originou.
3. **Fase de Borbulhamento (Bubbling):** O evento sobe de volta pela hierarquia de pais até o nó raiz. Por padrão, a grande maioria dos ouvintes opera nesta fase.
- \`event.stopPropagation()\`: Bloqueia o borbulhamento para os elementos ancestrais.

### O Poder da Delegação de Eventos (Event Delegation):
Em vez de anexar 100 escutadores individuais para 100 itens de uma lista (desperdiçando memória), anexamos **um único ouvinte no elemento pai**. Quando qualquer filho é clicado, o evento borbulha até o pai, que identifica o alvo exato através de \`event.target\`.`,
    exemploNarrativo: `**Khetlen** e **Hevelyn** estão criando uma lista dinâmica onde novos estudantes podem ser adicionados o tempo todo. **Khetlen** implementa a **delegação de eventos** no elemento \`<ul>\` para que novos botões de exclusão funcionem instantaneamente sem precisar adicionar novos ouvintes:`,
    codigoExemplo: `const listaEstudantes = document.querySelector("#lista-alunos-1ano");

// Khetlen anexa um ÚNICO ouvinte no elemento pai da lista
listaEstudantes.addEventListener("click", (evento) => {
  // Hevelyn verifica se o clique veio de um botão de exclusão
  const elementoClicado = evento.target;

  if (elementoClicado.classList.contains("btn-remover-aluno")) {
    const itemLinha = elementoClicado.closest("li");
    console.log(\`Khetlen removeu o aluno: \${itemLinha.dataset.nomeAluno}\`);
    itemLinha.remove();
  }
});

// Adicionando um novo estudante dinamicamente:
// Ele já nasce pronto para ser excluído, graças à delegação!
const novoLi = document.createElement("li");
novoLi.dataset.nomeAluno = "Estudante Convidado";
novoLi.innerHTML = 'Estudante Convidado <button class="btn-remover-aluno">Excluir</button>';
listaEstudantes.appendChild(novoLi);`,
    desafioResolvido: `### 🛠️ Desafio da Aula: Interrupção de Borbulhamento com stopPropagation
**Problema:** Crie um card com um botão interno. Ao clicar no card, abra os detalhes; mas ao clicar no botão interno de curtir, incremente o contador e impeça que o clique borbulhe para abrir o card.

\`\`\`javascript
// Solução criada por Khetlen e Hevelyn:
const card = document.querySelector(".card-projeto");
const btnCurtir = document.querySelector(".btn-curtir");

card.addEventListener("click", () => {
  console.log("Card clicado: Abrindo modal de detalhes do projeto...");
});

btnCurtir.addEventListener("click", (e) => {
  e.stopPropagation(); // Impede o clique de subir até o card pai!
  console.log("Botão de curtir acionado! Feedback enviado sem abrir modal.");
});
\`\`\``,
    termos: [
      { termo: "Event Bubbling", descricao: "Comportamento padrão onde o evento sobe do elemento alvo até o topo da árvore DOM.", exemplo: "Filho -> Pai -> Avô -> Document" },
      { termo: "Event Delegation", descricao: "Técnica de colocar um único escutador no pai para tratar eventos de todos os seus filhos.", exemplo: "ul.addEventListener('click', ...)" },
      { termo: "event.target", descricao: "A referência ao elemento exato e específico que originou o disparo do evento.", exemplo: "e.target.tagName" },
      { termo: "stopPropagation()", descricao: "Método que interrompe a propagação do evento nas fases de captura e borbulhamento.", exemplo: "e.stopPropagation()" },
      { termo: "element.closest()", descricao: "Percorre a árvore subindo para encontrar o ancestral mais próximo que atende a um seletor CSS.", exemplo: "e.target.closest('li')" }
    ]
  },
  {
    aula: 28,
    modulo: "Módulo 4: Manipulação da DOM",
    titulo: "Eventos Avançados: Mouse, Teclado, Formulário, Drag & Drop e Clipboard",
    teoria: `O navegador disponibiliza dezenas de categorias de eventos para cobrir as interações mais sofisticadas de desktops e laptops.

### Categorias Principais:
1. **Eventos de Mouse:** \`dblclick\` (duplo clique), \`contextmenu\` (botão direito), \`mouseenter\` / \`mouseleave\` (hover sem borbulhamento).
2. **Eventos de Teclado:** \`keydown\` (tecla pressionada), \`keyup\` (tecla solta), propriedades \`event.key\` (nome da tecla, ex: "Enter") e \`event.code\` (código físico).
3. **Eventos de Formulário:** \`input\` (dispara a cada caractere digitado), \`change\` (dispara ao perder o foco após alteração), \`focus\` e \`blur\` (entrada e saída de foco).
4. **Drag & Drop:** \`dragstart\`, \`dragover\`, \`drop\` para arrastar e soltar cartões ou arquivos.
5. **Clipboard:** \`copy\`, \`cut\`, \`paste\` para interceptar ou formatar cópias e colagens.`,
    exemploNarrativo: `**Nayara** e **Phablo** estão construindo um editor de texto interativo para o blog escolar do 1º Ano. **Nayara** cria um contador de caracteres em tempo real com o evento \`input\` e **Phablo** intercepta o evento \`paste\` para limpar textos colados:`,
    codigoExemplo: `const areaTexto = document.querySelector("#editor-post");
const contadorVisual = document.querySelector("#contador-caracteres");

// Nayara atualiza o contador a cada letra digitada com 'input'
areaTexto.addEventListener("input", (e) => {
  const tamanho = e.target.value.length;
  contadorVisual.textContent = \`\${tamanho} caracteres digitados\`;
});

// Phablo escuta o evento de colar para notificar
areaTexto.addEventListener("paste", () => {
  console.log("Phablo detectou colagem de texto. Formatando para padrão semântico...");
});

// Bloqueando menu de contexto (botão direito) no painel de provas
areaTexto.addEventListener("contextmenu", (e) => {
  e.preventDefault();
  console.warn("Nayara: Menu de contexto bloqueado para preservar integridade da prova!");
});`,
    desafioResolvido: `### 🛠️ Desafio da Aula: Campo com Auto-Submit ao Pressionar Enter
**Problema:** Em um campo de pesquisa de livros do acervo, dispare a busca automaticamente quando o usuário pressionar a tecla "Enter", exibindo uma mensagem de busca no console.

\`\`\`javascript
// Solução desenvolvida por Nayara e Phablo:
const campoBusca = document.querySelector("#input-pesquisa-acervo");

campoBusca.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    e.preventDefault();
    const termo = campoBusca.value.trim();
    if (termo) {
      console.log(\`Buscando no acervo pelo termo: "\${termo}"...\`);
    }
  }
});
\`\`\``,
    termos: [
      { termo: "input (Evento)", descricao: "Disparado imediatamente sempre que o valor de um input ou textarea é modificado.", exemplo: "input.addEventListener('input', fn)" },
      { termo: "change (Evento)", descricao: "Disparado quando a alteração do valor é consolidada (ex: ao deselecionar o campo).", exemplo: "select.addEventListener('change', fn)" },
      { termo: "event.key", descricao: "String que informa o valor textual da tecla pressionada ('Enter', 'Escape', 'a').", exemplo: "if (e.key === 'Escape')" },
      { termo: "focus / blur", descricao: "Eventos disparados quando o elemento recebe ou perde o foco do cursor.", exemplo: "input.addEventListener('blur', fn)" },
      { termo: "contextmenu", descricao: "Evento acionado pelo clique com o botão direito do mouse no elemento.", exemplo: "e.preventDefault() bloqueia menu" }
    ]
  },
  {
    aula: 29,
    modulo: "Módulo 4: Manipulação da DOM",
    titulo: "Eventos Modernos de Ambiente: Touch, Storage, Animações e Rede",
    teoria: `Com a prevalência de dispositivos móveis e aplicações web ricas (PWAs), o navegador expõe eventos para monitorar o estado do dispositivo e do ambiente do sistema operacional.

### Categorias Modernas:
1. **Eventos Touch (Telas de Toque):** \`touchstart\`, \`touchmove\`, \`touchend\` para suportar gestos em smartphones e tablets.
2. **Eventos de Sessão e Armazenamento (\`storage\`):** Disparado na janela global quando o \`localStorage\` é alterado por outra aba da mesma origem.
3. **Eventos de Conexão de Rede:** \`online\` e \`offline\` no objeto \`window\` para informar se o dispositivo perdeu ou restabeleceu internet.
4. **Eventos de Transição e Animação CSS:** \`transitionend\` e \`animationend\` permitem que o JavaScript aguarde uma animação CSS terminar antes de disparar o próximo passo.
5. **Eventos de Impressão:** \`beforeprint\` e \`afterprint\` para adaptar layouts antes da impressão.`,
    exemploNarrativo: `**Lara** e **Khetlen** estão criando o aplicativo móvel do 1º Ano. **Lara** adiciona escutas para saber quando o aluno fica offline na escola e **Khetlen** escuta o fim de uma animação CSS para exibir uma mensagem comemorativa:`,
    codigoExemplo: `// Lara monitora o status da rede em tempo real
window.addEventListener("offline", () => {
  console.warn("⚠️ Lara: O dispositivo perdeu o acesso à internet. Modo offline ativado!");
});

window.addEventListener("online", () => {
  console.log("🌐 Lara: Conexão restabelecida! Sincronizando dados pendentes...");
});

// Khetlen aguarda a transição CSS de abertura do modal terminar
const modal = document.querySelector("#modal-boas-vindas");

modal.addEventListener("transitionend", () => {
  console.log("Khetlen: Animação suave concluída com sucesso. Focando no campo de entrada!");
  const primeiroInput = modal.querySelector("input");
  if (primeiroInput) primeiroInput.focus();
});`,
    desafioResolvido: `### 🛠️ Desafio da Aula: Indicador de Conexão de Rede com Feedback Visual
**Problema:** Crie um banner fixo no topo da tela que alterne entre vermelho ("Sem Conexão") e verde ("Conectado") reagindo aos eventos globais \`online\` e \`offline\`.

\`\`\`javascript
// Solução criada por Lara e Khetlen:
function configurarMonitorDeConexao() {
  const banner = document.createElement("div");
  banner.id = "banner-status-rede";
  banner.style.position = "fixed";
  banner.style.top = "0";
  banner.style.width = "100%";
  banner.style.textAlign = "center";
  banner.style.padding = "8px";
  banner.style.fontWeight = "bold";
  document.body.prepend(banner);

  function atualizar(statusOnline) {
    if (statusOnline) {
      banner.textContent = "🟢 Conectado à internet";
      banner.style.backgroundColor = "#86efac";
      banner.style.color = "#14532d";
      setTimeout(() => banner.style.display = "none", 3000);
    } else {
      banner.textContent = "🔴 Você está offline. Verifique sua rede!";
      banner.style.backgroundColor = "#fca5a5";
      banner.style.color = "#7f1d1d";
      banner.style.display = "block";
    }
  }

  window.addEventListener("online", () => atualizar(true));
  window.addEventListener("offline", () => atualizar(false));
}
\`\`\``,
    termos: [
      { termo: "online / offline (Eventos)", descricao: "Eventos disparados em window quando o navegador ganha ou perde conectividade de rede.", exemplo: "window.addEventListener('offline', ...)" },
      { termo: "transitionend", descricao: "Evento acionado quando uma transição CSS completa sua execução no elemento.", exemplo: "el.addEventListener('transitionend', fn)" },
      { termo: "storage (Evento)", descricao: "Notifica uma página quando o localStorage é alterado por outra janela da mesma aplicação.", exemplo: "window.addEventListener('storage', ...)" },
      { termo: "touchstart / touchend", descricao: "Eventos de toque disparados quando um dedo toca ou se retira de uma superfície sensível.", exemplo: "el.addEventListener('touchstart', fn)" },
      { termo: "beforeprint", descricao: "Evento acionado antes que o documento seja renderizado para a fila de impressão.", exemplo: "window.addEventListener('beforeprint', fn)" }
    ]
  },
  {
    aula: 30,
    modulo: "Módulo 4: Manipulação da DOM",
    titulo: "Navegação na Árvore DOM: Pais, Filhos e Irmãos",
    teoria: `A árvore da DOM permite navegar de um elemento para qualquer outro através de suas relações genealógicas (parentesco), sem precisar de seletores adicionais.

### 1. Navegação de Filhos:
- \`elemento.children\`: Retorna uma coleção contendo apenas os elementos filhos HTML (ignora nós de texto e quebras de linha).
- \`elemento.firstElementChild\`: O primeiro filho que é um elemento HTML.
- \`elemento.lastElementChild\`: O último filho que é um elemento HTML.

### 2. Navegação de Pai:
- \`elemento.parentElement\` (ou \`parentNode\`): O elemento pai direto na hierarquia.

### 3. Navegação de Irmãos (Siblings):
- \`elemento.nextElementSibling\`: O elemento irmão imediatamente posterior no mesmo nível.
- \`elemento.previousElementSibling\`: O elemento irmão imediatamente anterior no mesmo nível.

*Nota:* Prefira sempre as propriedades com sufixo \`Element\` (ex: \`nextElementSibling\`) em vez de \`nextSibling\`, pois as tradicionais incluem espaços em branco e nós de texto invisíveis gerados pela indentação do HTML.`,
    exemploNarrativo: `**Nayara** e **Hevelyn** estão criando a navegação por abas (Tabs) do painel de controle do 1º Ano. **Nayara** navega entre os botões irmãos para desativar a aba anterior e ativar a próxima:`,
    codigoExemplo: `const abaAtual = document.querySelector(".aba.ativa");

// Nayara localiza a próxima aba usando nextElementSibling
const proximaAba = abaAtual.nextElementSibling;

if (proximaAba) {
  abaAtual.classList.remove("ativa");
  proximaAba.classList.add("ativa");
  console.log("Nayara avançou a navegação para a próxima aba.");
} else {
  // Hevelyn retorna para a primeira aba da lista pelo elemento pai
  const primeiraAba = abaAtual.parentElement.firstElementChild;
  abaAtual.classList.remove("ativa");
  primeiraAba.classList.add("ativa");
  console.log("Hevelyn voltou para a primeira aba do menu.");
}`,
    desafioResolvido: `### 🛠️ Desafio da Aula: Destacador de Linha e Seus Vizinhos
**Problema:** Crie uma função que receba uma linha selecionada de uma tabela de notas (\`<tr>\`), aplique a classe \`.selecionada\` nela e aplique \`.vizinha\` na linha anterior e posterior usando relações genealógicas.

\`\`\`javascript
// Solução criada por Nayara e Hevelyn:
function destacarLinhaEVizinhos(linhaTr) {
  // Limpa estados anteriores
  const todas = linhaTr.parentElement.children;
  for (let linha of todas) {
    linha.classList.remove("selecionada", "vizinha");
  }

  linhaTr.classList.add("selecionada");

  if (linhaTr.previousElementSibling) {
    linhaTr.previousElementSibling.classList.add("vizinha");
  }
  if (linhaTr.nextElementSibling) {
    linhaTr.nextElementSibling.classList.add("vizinha");
  }
}
\`\`\``,
    termos: [
      { termo: "parentElement", descricao: "Propriedade que retorna o elemento pai do nó atual na hierarquia da DOM.", exemplo: "el.parentElement" },
      { termo: "children", descricao: "Coleção contendo exclusivamente os filhos que são elementos HTML (ignora nós de texto).", exemplo: "pai.children[0]" },
      { termo: "firstElementChild", descricao: "Retorna o primeiro nó filho que é uma tag HTML válida do elemento pai.", exemplo: "ul.firstElementChild" },
      { termo: "nextElementSibling", descricao: "Retorna o próximo irmão elemento HTML adjacente no mesmo nível hierárquico.", exemplo: "btn.nextElementSibling" },
      { termo: "previousElementSibling", descricao: "Retorna o irmão anterior elemento HTML adjacente no mesmo nível hierárquico.", exemplo: "btn.previousElementSibling" }
    ]
  }
];
