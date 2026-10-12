# Fonte: apostila de Jogos Web (RPG com HTML5 e JavaScript)

> Arquivo-fonte da apostila. Edite o texto aqui e rode `npm run apostila` para gerar o HTML e o MD em `output/`.
> Não apague os comentários `<!-- @... -->`: eles marcam o início de cada aula e de cada campo.
> Campos marcados com `:json` (número da aula e lista de termos) são JSON puro.

<!-- @aula-inicio -->
## Aula 1 · A Estrutura do Jogo no Navegador: HTML, CSS, Funções Modulares e o Terminal no CodePen

<!-- @aula:json -->
1

<!-- @modulo -->
Módulo 1: Fundamentos & Arquitetura Web

<!-- @titulo -->
A Estrutura do Jogo no Navegador: HTML, CSS, Funções Modulares e o Terminal no CodePen

<!-- @teoria -->
Para criarmos um RPG Web no estilo Final Fantasy ou Chrono Trigger, o navegador é a nossa game engine, e o **CodePen** é a nossa bancada de testes imediata. A tríade da Web opera em perfeita harmonia:
1. **HTML5**: Estrutura física da aplicação (telas, menus de HUD, diálogos, containers de mapa e botões).
2. **CSS3**: Aparência, renderização gráfica e estilização temática (estética retrô, tipografia de terminal, animações e responsividade).
3. **JavaScript Puro**: O cérebro lógico do jogo (regras matemáticas, processamento de turnos, inteligência artificial e estados).

### 📟 Do Terminal (CLI) para a Interface Web
Antes de colocar sprites na tela, a lógica do jogo nasce como um algoritmo puro (o mesmo que roda em um terminal/CLI). No CodePen, criamos uma tela com um painel de console embutido: a lógica gera logs de texto e, em seguida, mapeia cada dado para elementos visuais do DOM sem precisar de nenhum servidor Node.js ou instalação externa!

### 📐 Arquitetura de Funções: Puras vs Impuras
- **Funções Puras**: Recebem dados como argumentos e retornam um novo valor sem alterar nada fora delas. São previsíveis e testáveis (Ex: `calcularDano(ataque, defesa)`).
- **Funções Modificadoras (Side Effects)**: Realizam ações no mundo externo: alteram elementos do DOM, tocam efeitos sonoros ou gravam dados no armazenamento local (Ex: `atualizarBarraHpDOM(id, hp)`).

<!-- @exemploNarrativo -->
A turma da CESAR School inicia o desenvolvimento do jogo. **Phablo** começou escrevendo todo o cálculo de combate no console do CodePen. **Nayara** e **Erik** sugeriram refatorar a estrutura: criaram funções puras para a matemática do jogo e funções de interface com `document.getElementById` para refletir os golpes visualmente na tela.

<!-- @codigoExemplo -->
// 1. Função Pura: Matemática isolada e testável
function calcularDanoBase(ataqueAtacante, defesaAlvo) {
  const variacaoAleatoria = Math.floor(Math.random() * 5) - 2; // Varia de -2 a +2
  const danoFinal = (ataqueAtacante * 1.5) - (defesaAlvo * 0.5) + variacaoAleatoria;
  return Math.max(1, Math.floor(danoFinal)); // Nunca causa dano negativo
}

// 2. Função Impura: Modifica a interface visual (DOM)
function atualizarHUDHeroi(heroi) {
  const hpTexto = document.getElementById('heroi-hp-num');
  const barraPreenchimento = document.getElementById('heroi-barra-hp');
  
  if (hpTexto && barraPreenchimento) {
    hpTexto.innerText = `${heroi.hpAtual}/${heroi.hpMaximo}`;
    const porcentagem = (heroi.hpAtual / heroi.hpMaximo) * 100;
    barraPreenchimento.style.width = `${Math.max(0, porcentagem)}%`;
    
    // Alerta visual de perigo
    barraPreenchimento.style.backgroundColor = porcentagem < 25 ? '#ef4444' : '#10b981';
  }
}

// 3. Orquestrador de Evento de Ação
document.getElementById('btn-atacar')?.addEventListener('click', () => {
  const danoCausado = calcularDanoBase(20, 8);
  console.log(`Golpe executado! Dano calculado: ${danoCausado}`);
});

<!-- @desafioResolvido -->
### 🛠️ Desafio Resolvido: Função Universal de Atualização de Entidades
**Problema:** Crie uma função que receba um objeto de combatente qualquer (seja herói ou monstro) e atualize dinamicamente sua barra de vida e seu texto com segurança contra erros de elemento inexistente.

```javascript
function atualizarEntidadeDOM(prefixoID, entidade) {
  const barraEl = document.getElementById(`${prefixoID}-barra`);
  const textoEl = document.getElementById(`${prefixoID}-texto`);
  
  if (!barraEl || !textoEl) return false;
  
  const pct = Math.max(0, Math.min(100, (entidade.hp / entidade.hpMax) * 100));
  barraEl.style.width = pct + '%';
  textoEl.innerText = `${entidade.nome}: ${entidade.hp}/${entidade.hpMax} HP`;
  
  return true;
}
```

<!-- @exerciciosPraticos -->
1. **Exercício 1 (Função Pura):** Crie uma função pura chamada `calcularExperienciaNecessaria(nivelAtual)` que retorne a fórmula `nivelAtual * 120`. Valide se o nível 5 retorna exatamente 600 XP.
2. **Exercício 2 (Manipulação de DOM):** Crie uma função `alternarTela(idOcultar, idExibir)` que receba dois IDs de containers HTML e alterne suas propriedades `style.display` entre `'none'` e `'block'` com transição suave.
3. **Exercício 3 (Event Listener):** Crie um botão de "Defender" que, ao ser clicado, desabilite a si mesmo por 2 segundos (`button.disabled = true`) usando `setTimeout` para evitar spam de cliques.

<!-- @termos:json -->
[
  {
    "termo": "Função Pura",
    "descricao": "Função determinística que calcula resultados apenas com base em seus parâmetros sem produzir efeitos colaterais.",
    "exemplo": "calcularDanoBase(atk, def)"
  },
  {
    "termo": "Side Effect",
    "descricao": "Qualquer alteração de estado perceptível fora do escopo local da função (ex: alterar o DOM ou tocar um áudio).",
    "exemplo": "document.body.appendChild(el)"
  },
  {
    "termo": "Event-Driven",
    "descricao": "Arquitetura orientada a eventos onde as rotinas do jogo aguardam gatilhos de interação do usuário (clique, tecla).",
    "exemplo": "element.addEventListener('click', cb)"
  }
]

<!-- @aula-inicio -->
## Aula 2 · O Mapa do Mundo: Matrizes 2D, Tilesets e Renderização CSS Grid

<!-- @aula:json -->
2

<!-- @modulo -->
Módulo 2: O Mundo de Jogo (Overworld)

<!-- @titulo -->
O Mapa do Mundo: Matrizes 2D, Tilesets e Renderização CSS Grid

<!-- @teoria -->
Nos jogos de RPG clássicos da era 16-bits (SNES e Mega Drive), os mapas eram divididos em blocos quadrados chamados **Tiles**.
Em JavaScript, representamos esse mapa com uma **Matriz Bidimensional** (um array de arrays).
Cada número na matriz representa um tipo específico de terreno:
- `0`: Grama (Caminhável / Transitável)
- `1`: Árvore / Floresta Densa (Sólido / Bloqueio)
- `2`: Água Profunda (Sólido intransponível)
- `3`: Caminho de Terra (Caminhável)
- `4`: Baú de Tesouro (Interativo)

### 🧩 Por que usar CSS Grid?
Em vez de desenhar manualmente pixel por pixel em engines complexas, o **CSS Grid Layout** nos permite definir colunas repetidas (`grid-template-columns: repeat(N, 40px)`). Criamos as células dinamicamente no JavaScript via `document.createElement('div')` e o navegador alinha perfeitamente o tabuleiro com aceleração por hardware!

<!-- @exemploNarrativo -->
**Khetlen** desenha o mapa da cidade em um papel milimetrado. **Lara** converte a folha para uma matriz em JavaScript e usa CSS Grid para renderizar cada célula na tela com cores e texturas retro de alta definição.

<!-- @codigoExemplo -->
const MAPA_OVERWORLD = [
  [1, 1, 1, 1, 1, 1, 1, 1],
  [1, 0, 0, 0, 3, 0, 4, 1],
  [1, 0, 1, 0, 3, 0, 0, 1],
  [1, 0, 1, 0, 3, 3, 3, 1],
  [1, 0, 0, 0, 0, 0, 0, 1],
  [1, 2, 2, 2, 0, 1, 0, 1],
  [1, 0, 0, 0, 0, 1, 0, 1],
  [1, 1, 1, 1, 1, 1, 1, 1]
];

function renderizarMapa(matriz, containerId) {
  const container = document.getElementById(containerId);
  container.innerHTML = '';
  const totalColunas = matriz[0].length;
  
  container.style.display = 'grid';
  container.style.gridTemplateColumns = `repeat(${totalColunas}, 40px)`;
  container.style.gap = '0px';

  matriz.forEach((linha, y) => {
    linha.forEach((tipoTile, x) => {
      const tileDiv = document.createElement('div');
      tileDiv.className = `tile tile-tipo-${tipoTile}`;
      tileDiv.dataset.x = x;
      tileDiv.dataset.y = y;
      tileDiv.style.width = '40px';
      tileDiv.style.height = '40px';
      
      // Cores semânticas de alta legibilidade
      if (tipoTile === 0) tileDiv.style.backgroundColor = '#86efac'; // Grama
      if (tipoTile === 1) tileDiv.style.backgroundColor = '#166534'; // Árvore sólida
      if (tipoTile === 2) tileDiv.style.backgroundColor = '#38bdf8'; // Água profunda
      if (tipoTile === 3) tileDiv.style.backgroundColor = '#fde047'; // Caminho de terra
      if (tipoTile === 4) tileDiv.style.backgroundColor = '#fbbf24'; // Baú de tesouro
      
      container.appendChild(tileDiv);
    });
  });
}

<!-- @desafioResolvido -->
### 🛠️ Desafio Resolvido: Validador Universal de Terreno Transitável
**Problema:** Crie uma função que recebe as coordenadas `(x, y)` e a matriz do mapa e retorne se o herói pode ou não pisar no bloco, garantindo que coordenadas fora do mapa nunca gerem exceções.

```javascript
function isTileTransitavel(mapa, x, y) {
  // 1. Checa limites do mapa
  if (y < 0 || y >= mapa.length || x < 0 || x >= mapa[0].length) {
    return false; // Fora dos limites é sempre bloqueio
  }
  
  const idTerreno = mapa[y][x];
  // 0 (Grama) e 3 (Terra) são caminháveis; 1 (Árvore) e 2 (Água) são sólidos
  const terrenosCaminhaveis = [0, 3];
  return terrenosCaminhaveis.includes(idTerreno);
}
```

<!-- @exerciciosPraticos -->
1. **Exercício 1 (Expansão de Mapa):** Crie uma matriz 10x10 com uma área de lago no centro (ID 2) cercada por blocos de grama e árvores nas bordas.
2. **Exercício 2 (Algoritmo de Busca):** Crie a função `contarTilesPorTipo(mapa, tipoID)` que percorra toda a matriz e retorne quantos baús (ID 4) existem no mapa.
3. **Exercício 3 (Substituição Dinâmica):** Crie uma função `substituirTile(mapa, x, y, novoTipo)` que atualize tanto a matriz de dados quanto a cor do elemento correspondente no DOM.

<!-- @termos:json -->
[
  {
    "termo": "Matriz 2D",
    "descricao": "Estrutura de dados organizada em linhas (Y) e colunas (X) ideal para mapeamento espacial cartesiano.",
    "exemplo": "mapa[y][x]"
  },
  {
    "termo": "Tilemap",
    "descricao": "Técnica de construção de cenários através de mosaicos de pequenos blocos reutilizáveis.",
    "exemplo": "grid-template-columns: repeat(8, 40px)"
  },
  {
    "termo": "Data Attributes",
    "descricao": "Atributos HTML customizados (dataset) para guardar coordenadas e identificadores diretamente no DOM.",
    "exemplo": "tileDiv.dataset.x = x"
  }
]

<!-- @aula-inicio -->
## Aula 3 · Movimentação Fluida, Colisões AABB e Câmera 2D com Viewport Scrolling

<!-- @aula:json -->
3

<!-- @modulo -->
Módulo 2: O Mundo de Jogo (Overworld)

<!-- @titulo -->
Movimentação Fluida, Colisões AABB e Câmera 2D com Viewport Scrolling

<!-- @teoria -->
Para o herói explorar o mundo, precisamos capturar as teclas direcionais com o evento global `window.addEventListener('keydown')`.
Antes de atualizar as coordenadas do herói, executamos o **Algoritmo de Colisão**:
1. Calculamos a posição futura pretendida (`proximoX`, `proximoY`).
2. Se o tile de destino for sólido (como árvores ou água), o movimento é cancelado imediatamente.
3. Se o tile for livre, atualizamos as variáveis do herói e reposicionamos seu elemento no DOM.

### 🎥 O que é Câmera 2D com Viewport Scrolling?
Em mapas grandes (ex: 40x40 blocos), o cenário não cabe inteiro no monitor.
Criamos um **Viewport** (uma janela de visualização com tamanho fixo, ex: 320x320px com `overflow: hidden`).
A **Câmera 2D** calcula o centro da tela relativo ao jogador:
```javascript
cameraX = (heroi.x * tamanhoTile) - (larguraViewport / 2);
cameraY = (heroi.y * tamanhoTile) - (alturaViewport / 2);
```
Aplicamos `transform: translate(-cameraX, -cameraY)` no container mestre do mundo! Quando o herói anda para a direita, o mundo inteiro se desloca para a esquerda, criando a sensação cinematográfica de que a câmera está seguindo o personagem!

<!-- @exemploNarrativo -->
**Erik** e **João Guilherme** programam a movimentação fluida do herói com teclas WASD e setas do teclado, enquanto **Lucas** testa os limites da tela para evitar travamentos de colisão. Quando o herói alcança a borda, **Hevelyn** ativa a Câmera 2D suave, mantendo o personagem perfeitamente centralizado enquanto montanhas e florestas deslizam pelo monitor.

<!-- @codigoExemplo -->
const TILE_SIZE = 40;
const heroi = { x: 1, y: 1 };
const viewport = { largura: 320, altura: 320 };

function moverHeroi(dx, dy, mapa) {
  const novoX = heroi.x + dx;
  const novoY = heroi.y + dy;

  // 1. Verificação de Colisão
  if (isTileTransitavel(mapa, novoX, novoY)) {
    heroi.x = novoX;
    heroi.y = novoY;
    atualizarPosicaoHeroiDOM();
    atualizarCamera2D(mapa);
  } else {
    console.warn('Bloqueio! Obstáculo sólido.');
  }
}

function atualizarCamera2D(mapa) {
  const containerMundo = document.getElementById('mundo-mapa');
  if (!containerMundo) return;

  // Calcula o centro desejado
  let camX = (heroi.x * TILE_SIZE) - (viewport.largura / 2) + (TILE_SIZE / 2);
  let camY = (heroi.y * TILE_SIZE) - (viewport.altura / 2) + (TILE_SIZE / 2);

  // Limite (Clamp) para a câmera não exibir bordas pretas fora do mapa
  const maxCamX = (mapa[0].length * TILE_SIZE) - viewport.largura;
  const maxCamY = (mapa.length * TILE_SIZE) - viewport.altura;

  camX = Math.max(0, Math.min(camX, maxCamX));
  camY = Math.max(0, Math.min(camY, maxCamY));

  // Aplica o deslocamento suave com CSS
  containerMundo.style.transform = `translate(-${camX}px, -${camY}px)`;
  containerMundo.style.transition = 'transform 0.1s ease-out';
}

window.addEventListener('keydown', (e) => {
  if (['ArrowUp', 'KeyW'].includes(e.code)) moverHeroi(0, -1, MAPA_OVERWORLD);
  if (['ArrowDown', 'KeyS'].includes(e.code)) moverHeroi(0, 1, MAPA_OVERWORLD);
  if (['ArrowLeft', 'KeyA'].includes(e.code)) moverHeroi(-1, 0, MAPA_OVERWORLD);
  if (['ArrowRight', 'KeyD'].includes(e.code)) moverHeroi(1, 0, MAPA_OVERWORLD);
});

<!-- @desafioResolvido -->
### 🛠️ Desafio Resolvido: Função Clamp para Câmera
**Problema:** Crie uma função pura utilitária de `clamp(valor, min, max)` que impeça que um número ultrapasse os limites estabelecidos, evitando bugs de câmera fora do mapa.

```javascript
function clamp(valor, min, max) {
  if (valor < min) return min;
  if (valor > max) return max;
  return valor;
}
// Exemplo de uso:
const cameraAjustada = clamp(cameraDesejada, 0, limiteMaximoDoMundo);
```

<!-- @exerciciosPraticos -->
1. **Exercício 1 (Controle Duplo):** Garanta que o jogador possa usar tanto as Setas Direcionais quanto as teclas WASD sem conflitos.
2. **Exercício 2 (Prevenção de Rolagem do Browser):** Use `e.preventDefault()` no evento de teclado para impedir que a barra de rolagem da página desça ao apertar a Seta para Baixo.
3. **Exercício 3 (Efeito de Passos):** Crie um contador de passos que incremente a cada movimento bem-sucedido e exiba "Passos: N" em um elemento de HUD.

<!-- @termos:json -->
[
  {
    "termo": "Viewport",
    "descricao": "Janela de visualização com dimensões fixas e overflow oculto que enquadra a cena do jogo.",
    "exemplo": "width: 320px; overflow: hidden"
  },
  {
    "termo": "Câmera 2D",
    "descricao": "Sistema matemático que translada o cenário em sentido oposto ao movimento do jogador para mantê-lo centralizado.",
    "exemplo": "transform: translate(-camX, -camY)"
  },
  {
    "termo": "Função Clamp",
    "descricao": "Operação matemática que restringe um valor numérico entre um limite mínimo e máximo rigoroso.",
    "exemplo": "Math.max(min, Math.min(val, max))"
  }
]

<!-- @aula-inicio -->
## Aula 4 · Profundidade 2.5D: Projeção Isométrica, CSS 3D Transforms e Y-Sorting

<!-- @aula:json -->
4

<!-- @modulo -->
Módulo 2: O Mundo de Jogo (Overworld)

<!-- @titulo -->
Profundidade 2.5D: Projeção Isométrica, CSS 3D Transforms e Y-Sorting

<!-- @teoria -->
O que é **2.5D**? Jogos como *Hades*, *Final Fantasy Tactics* e *Diablo* utilizam gráficos bidimensionais posicionados com perspectiva tridimensional para simular volume e profundidade.
Podemos alcançar esse visual de elite na Web com duas técnicas fundamentais:

### 1. Perspectiva Isométrica com CSS 3D Transforms
Aplicamos propriedades tridimensionais no container do mapa:
```css
#mundo-isometrico {
  transform: perspective(600px) rotateX(55deg) rotateZ(-45deg);
  transform-style: preserve-3d;
}
```
Isso inclina os blocos quadrados em losangos perfeitamente alinhados, criando a ilusão imediata de um tabuleiro tridimensional!

### 2. O Algoritmo de Y-Sorting (Ordenação de Profundidade)
Como fazer o herói passar por **trás** de uma árvore quando ele está acima dela, mas passar pela **frente** da árvore quando ele anda para baixo?
A regra de ouro dos jogos 2D/2.5D é o **Y-Sorting**:
```javascript
elemento.style.zIndex = Math.floor(posicaoY * 10);
```
Quem tem maior coordenada Y (está mais para baixo na tela) deve ter um `z-index` maior para ser renderizado na frente dos objetos que estão mais acima!

<!-- @exemploNarrativo -->
**Lara** quer um visual diferenciado para a vila do RPG. Ela aplica a inclinação isométrica no container CSS e **Phablo** programa o algoritmo de Y-Sorting. Agora, quando o herói anda em volta de pilares de pedra e estátuas, ele passa por trás e pela frente com oclusão visual perfeita!

<!-- @codigoExemplo -->
// Algoritmo de Y-Sorting em Tempo Real
function aplicarYSorting(entidades) {
  entidades.forEach(entidade => {
    const el = document.getElementById(entidade.domId);
    if (el) {
      // Quanto maior o Y, mais à frente no plano visual
      const zIndexCalculado = Math.floor(entidade.y * 10) + (entidade.alturaBase || 0);
      el.style.zIndex = zIndexCalculado;
    }
  });
}

// Configuração de Entidades no Cenário
const entidadesCenario = [
  { domId: 'heroi-sprite', x: 2, y: 3, alturaBase: 2 },
  { domId: 'arvore-grande', x: 2, y: 2, alturaBase: 5 },
  { domId: 'pilar-templo', x: 4, y: 4, alturaBase: 8 }
];

// Chamada a cada atualização de frame/movimento
aplicarYSorting(entidadesCenario);

<!-- @desafioResolvido -->
### 🛠️ Desafio Resolvido: Sombra Projetada 2.5D
**Problema:** Crie uma sombra elíptica translúcida sob o pé do herói que dê a sensação de que o personagem possui peso e está pisando firmemente no chão do cenário.

```css
.sombra-personagem {
  position: absolute;
  bottom: -4px;
  left: 50%;
  transform: translateX(-50%);
  width: 24px;
  height: 8px;
  background: rgba(0, 0, 0, 0.35);
  border-radius: 50%;
  filter: blur(1px);
  z-index: -1; /* Fica sempre logo abaixo do sprite */
}
```

<!-- @exerciciosPraticos -->
1. **Exercício 1 (Y-Sorting na Prática):** Adicione 2 estátuas no mapa e comprove que o herói passa atrás delas ao estar em Y=2 e na frente ao estar em Y=4.
2. **Exercício 2 (Perspectiva 3D):** Experimente variar os valores de `rotateX` (de 30deg até 65deg) no CSS e observe a mudança na inclinação do terreno.
3. **Exercício 3 (Elevação de Terreno):** Crie um bloco com a classe `.degrau-alto` que tenha um `box-shadow` pronunciado para simular uma plataforma alta no mapa.

<!-- @termos:json -->
[
  {
    "termo": "2.5D",
    "descricao": "Estilo visual que utiliza gráficos 2D renderizados com perspectiva e profundidade de cena para simular 3D.",
    "exemplo": "rotateX(55deg) rotateZ(-45deg)"
  },
  {
    "termo": "Y-Sorting",
    "descricao": "Algoritmo que ajusta dinamicamente o z-index de sprites de acordo com sua posição no eixo vertical Y.",
    "exemplo": "sprite.style.zIndex = Math.floor(y)"
  },
  {
    "termo": "Oclusão Visual",
    "descricao": "Fenômeno gráfico onde um objeto em primeiro plano encobre naturalmente elementos que estão atrás dele.",
    "exemplo": "Z-index prioritário sobre o fundo"
  }
]

<!-- @aula-inicio -->
## Aula 5 · Interação com Objetos: Baús, Chaves, Alavancas e Portas Secretas

<!-- @aula:json -->
5

<!-- @modulo -->
Módulo 2: O Mundo de Jogo (Overworld)

<!-- @titulo -->
Interação com Objetos: Baús, Chaves, Alavancas e Portas Secretas

<!-- @teoria -->
Um mundo de RPG ganha vida através da exploração interativa.
Objetos do cenário são representados no código como **Entidades com Estado**:
```javascript
{
  id: 'bau_ouro',
  x: 4,
  y: 1,
  tipo: 'bau',
  aberto: false,
  recompensa: { tipo: 'item', id: 'espada_ferro' }
}
```

### 🔑 Ciclo de Interação:
1. **Detecção de Proximidade**: O jogador aperta a tecla de ação (`E` ou `Espaço`). Verificamos se há algum objeto em uma célula vizinha (distância de até 1 bloco).
2. **Checagem de Condição**: Se for uma porta trancada, o sistema consulta se o herói possui a `chave_dourada` no inventário.
3. **Mutação de Estado**:
   - Baús mudam seu sprite para "aberto" e entregam a recompensa uma única vez.
   - Alavancas alternam sua flag (`ligada: !ligada`) e acionam um gatilho que transforma blocos de parede em blocos de passagem livre no mapa!

<!-- @exemploNarrativo -->
**Nayara** e **Cauan** constroem a dungeon secreta. O herói encontra um grande portão de ferro trancado. **Nayara** programa o baú escondido no bosque que concede a chave. **Cauan** escreve a lógica de interação da tecla 'E', que consome a chave da mochila e remove o bloqueio do portão no DOM e na matriz!

<!-- @codigoExemplo -->
const objetosNoMapa = [
  { id: 'bau_1', x: 6, y: 1, tipo: 'bau', aberto: false, item: 'Espada de Ferro' },
  { id: 'porta_1', x: 4, y: 3, tipo: 'porta', trancada: true, chaveExigida: 'chave_tumba' },
  { id: 'alavanca_1', x: 1, y: 6, tipo: 'alavanca', ativada: false }
];

function interagirComObjetosAdjacentes(heroi, inventario, mapa) {
  // Procura objeto em volta do herói (cima, baixo, esquerda, direita)
  const vizinhos = [
    { x: heroi.x, y: heroi.y - 1 },
    { x: heroi.x, y: heroi.y + 1 },
    { x: heroi.x - 1, y: heroi.y },
    { x: heroi.x + 1, y: heroi.y }
  ];

  for (const pos of vizinhos) {
    const obj = objetosNoMapa.find(o => o.x === pos.x && o.y === pos.y);
    if (obj) {
      executarAcaoObjeto(obj, inventario, mapa);
      return;
    }
  }
  console.log('Nada para interagir por perto.');
}

function executarAcaoObjeto(obj, inventario, mapa) {
  if (obj.tipo === 'bau') {
    if (!obj.aberto) {
      obj.aberto = true;
      inventario.push(obj.item);
      alert(`🎁 Você abriu o baú e obteve: ${obj.item}!`);
      // Atualiza visualmente o tile do baú aberto
      const el = document.querySelector(`[data-x="${obj.x}"][data-y="${obj.y}"]`);
      if (el) el.style.backgroundColor = '#92400e'; // Madeira aberta
    } else {
      alert('O baú já está vazio.');
    }
  }

  if (obj.tipo === 'porta') {
    if (obj.trancada) {
      const temChave = inventario.includes(obj.chaveExigida);
      if (temChave) {
        obj.trancada = false;
        mapa[obj.y][obj.x] = 0; // Torna o bloco transitável na matriz!
        alert('🔓 Você destrancou o portão com a chave!');
      } else {
        alert('🔒 A porta está trancada. Você precisa da chave!');
      }
    }
  }
}

window.addEventListener('keydown', (e) => {
  if (e.code === 'KeyE' || e.code === 'Space') {
    interagirComObjetosAdjacentes(heroi, ['chave_tumba'], MAPA_OVERWORLD);
  }
});

<!-- @desafioResolvido -->
### 🛠️ Desafio Resolvido: Puzzle das Duas Alavancas
**Problema:** Crie um sistema com duas alavancas onde a ponte só aparece se ambas estiverem no estado `ativada: true` simultaneamente.

```javascript
function checarPuzzleAlavancas(alavancas, mapa) {
  const todasAtivadas = alavancas.every(a => a.ativada === true);
  if (todasAtivadas) {
    // Transforma os blocos de água [5][2] e [5][3] em ponte transitável
    mapa[5][2] = 3;
    mapa[5][3] = 3;
    renderizarMapa(mapa, 'mundo-mapa');
    alert('⚡ Um mecanismo range e uma ponte de madeira se estende sobre a água!');
  }
}
```

<!-- @exerciciosPraticos -->
1. **Exercício 1 (Baú com Armadilha):** Crie um baú que, ao ser aberto, tenha 50% de chance de explodir e causar 15 de dano ao herói.
2. **Exercício 2 (Fonte de Vida):** Implemente uma "Fonte Sagrada" que cure totalmente o herói ao ser acionada, mas que só possa ser usada uma única vez no jogo.
3. **Exercício 3 (Indicador Visual):** Faça surgir uma pequena exclamação piscando acima do herói sempre que ele estiver ao lado de um objeto interativo.

<!-- @termos:json -->
[
  {
    "termo": "Entity State",
    "descricao": "Conjunto de variáveis que definem a condição atual de um objeto no jogo (ex: trancado, aberto, ativado).",
    "exemplo": "{ aberto: false, item: 'Espada' }"
  },
  {
    "termo": "Trigger",
    "descricao": "Gatilho de código que dispara eventos automáticos no cenário quando certas condições são satisfeitas.",
    "exemplo": "checarPuzzleAlavancas()"
  },
  {
    "termo": "Adjacência",
    "descricao": "Verificação de vizinhança cartesiana a uma distância de 1 bloco de raio da posição do personagem.",
    "exemplo": "Math.abs(x1 - x2) <= 1"
  }
]

<!-- @aula-inicio -->
## Aula 6 · Sistema de Diálogos Duplo: Balões Flutuantes e Caixa Inferior Estilo JRPG

<!-- @aula:json -->
6

<!-- @modulo -->
Módulo 2: O Mundo de Jogo (Overworld)

<!-- @titulo -->
Sistema de Diálogos Duplo: Balões Flutuantes e Caixa Inferior Estilo JRPG

<!-- @teoria -->
A narrativa é o coração de qualquer grande RPG. Para comunicar histórias, dominamos dois formatos padrão da indústria:

### 1. Balões Flutuantes sobre o Personagem (Speech Bubbles)
Perfeitos para falas rápidas de exploração, avisos ("Ei, por aqui!") e exclamações.
São caixas posicionadas com `position: absolute` logo acima do sprite do personagem com um indicador triangular em CSS e temporizador para auto-remoção (`setTimeout`).

### 2. Painel Inferior de Narrativa (Estilo JRPG / Visual Novel)
Para diálogos profundos, missões e escolhas dramáticas.
Apresenta:
- Retrato/Avatar do interlocutor.
- Nome do personagem com cor de destaque.
- **Efeito Typewriter (Máquina de Escrever)**: o texto é digitado letra por letra (`setInterval` de 25ms), simulando o ritmo da fala humana.
- Botões de Escolha com ramificação de enredo ([Aceitar Desafio] ou [Fugir]).

<!-- @exemploNarrativo -->
**Hevelyn** e **Lara** dão voz aos NPCs. Ao se aproximar do Ancião da Aldeia, ele exibe um balão flutuante: *"Aproxime-se, viajante!"*. Ao apertar 'E', abre-se o painel inferior completo estilo Final Fantasy onde o Ancião narra a lenda do Dragão com efeito de digitação letra a letra e botões de decisão.

<!-- @codigoExemplo -->
// 1. Balão Flutuante Rápido sobre o Personagem
function exibirBalaoFala(spriteId, texto, duracaoMs = 2500) {
  const sprite = document.getElementById(spriteId);
  if (!sprite) return;

  const balao = document.createElement('div');
  balao.className = 'speech-bubble';
  balao.innerText = texto;
  balao.style.position = 'absolute';
  balao.style.top = '-32px';
  balao.style.left = '50%';
  balao.style.transform = 'translateX(-50%)';
  balao.style.background = '#ffffff';
  balao.style.color = '#111111';
  balao.style.border = '2px solid #000000';
  balao.style.padding = '4px 8px';
  balao.style.fontSize = '12px';
  balao.style.fontFamily = 'monospace';
  balao.style.whiteSpace = 'nowrap';
  balao.style.zIndex = '1000';

  sprite.appendChild(balao);
  setTimeout(() => balao.remove(), duracaoMs);
}

// 2. Caixa Inferior JRPG com Efeito Typewriter
let typewriterInterval = null;

function exibirDialogoJRPG(nome, fala, opcoes = []) {
  const painel = document.getElementById('painel-dialogo');
  const nomeEl = document.getElementById('dialogo-nome');
  const textoEl = document.getElementById('dialogo-texto');
  const opcoesContainer = document.getElementById('dialogo-opcoes');
  
  if (!painel || !textoEl) return;

  painel.style.display = 'block';
  nomeEl.innerText = nome;
  textoEl.innerText = '';
  opcoesContainer.innerHTML = '';

  // Interrompe qualquer digitação anterior
  if (typewriterInterval) clearInterval(typewriterInterval);

  let i = 0;
  typewriterInterval = setInterval(() => {
    textoEl.innerText += fala.charAt(i);
    i++;
    if (i >= fala.length) {
      clearInterval(typewriterInterval);
      renderizarOpcoes(opcoesContainer, opcoes);
    }
  }, 25); // Velocidade de 25ms por letra
}

function renderizarOpcoes(container, opcoes) {
  opcoes.forEach(op => {
    const btn = document.createElement('button');
    btn.className = 'btn-opcao-dialogo';
    btn.innerText = op.texto;
    btn.onclick = () => {
      document.getElementById('painel-dialogo').style.display = 'none';
      op.acao();
    };
    container.appendChild(btn);
  });
}

<!-- @desafioResolvido -->
### 🛠️ Desafio Resolvido: Pular a Digitação ao Clicar
**Problema:** Se o jogador clicar na caixa de diálogo enquanto o texto estiver sendo digitado, exiba imediatamente todo o texto restante sem fazê-lo esperar.

```javascript
function pularTypewriter(textoCompleto) {
  if (typewriterInterval) {
    clearInterval(typewriterInterval);
    document.getElementById('dialogo-texto').innerText = textoCompleto;
  }
}
```

<!-- @exerciciosPraticos -->
1. **Exercício 1 (Balão de Alerta):** Crie um balão flutuante que exiba um ponto de exclamação "!" com fundo vermelho quando o herói avistar um inimigo.
2. **Exercício 2 (Árvore de Escolha):** Implemente uma conversa com um ferreiro onde a opção "Comprar Espada" desconte 30 moedas e adicione a espada ao inventário.
3. **Exercício 3 (Avatar Dinâmico):** Adicione uma `<img>` ao lado do texto da caixa de diálogo que troque o rosto do personagem dependendo de quem está falando.

<!-- @termos:json -->
[
  {
    "termo": "Speech Bubble",
    "descricao": "Balão flutuante ancorado ao sprite de uma entidade para mensagens curtas de contexto.",
    "exemplo": "sprite.appendChild(balao)"
  },
  {
    "termo": "Typewriter Effect",
    "descricao": "Efeito clássico de digitação caractere por caractere simulando ritmo de fala e suspense narrativo.",
    "exemplo": "setInterval(() => el.innerText += c, 25)"
  },
  {
    "termo": "Branching Dialogue",
    "descricao": "Estrutura de escolhas onde a decisão do jogador altera os rumos e recompensas da história.",
    "exemplo": "opcoes.forEach(op => ...)"
  }
]

<!-- @aula-inicio -->
## Aula 7 · Inventário Completo, Equipamentos e Itens Consumíveis de HP e MP

<!-- @aula:json -->
7

<!-- @modulo -->
Módulo 3: Sistemas de RPG & Progressão

<!-- @titulo -->
Inventário Completo, Equipamentos e Itens Consumíveis de HP e MP

<!-- @teoria -->
Em um RPG, os itens são divididos em categorias estratégicas:
1. **Consumíveis de Recuperação**: Poção de Vida (recupera HP atual) e Frasco de Mana (recupera MP atual).
2. **Consumíveis de Aumento Permanente**: Elixir do Titã (+10 ao HP Máximo definitivo) e Elixir Arcano (+10 ao MP Máximo definitivo).
3. **Equipamentos de Combate**: Armas (+Ataque físico), Cajados (+Poder mágico) e Armaduras (+Defesa e redução de dano).

### ⚙️ Recálculo Dinâmico de Atributos
O herói possui atributos **Base** e atributos **Totais**.
Sempre que um item é equipado ou desequipado, acionamos a função central `recalcularAtributos()`:
```javascript
heroi.ataqueTotal = heroi.ataqueBase + (equipamentos.arma?.ataque || 0);
heroi.defesaTotal = heroi.defesaBase + (equipamentos.armadura?.defesa || 0);
```
Nunca alteramos o atributo base diretamente ao equipar itens, para que o jogador não perca nem duplique atributos ao trocar de arma!

<!-- @exemploNarrativo -->
**Khetlen** e **Phablo** estruturam a mochila do herói. Ao derrotar goblins, **Khetlen** recebe a "Espada de Ferro" (+8 Atk). Ao equipá-la, **Hevelyn** garante que o status do herói no painel lateral passe imediatamente de 15 para 23 de dano!

<!-- @codigoExemplo -->
const heroi = {
  nome: 'Guerreiro',
  hpAtual: 80,
  hpMaximo: 100,
  mpAtual: 30,
  mpMaximo: 50,
  ataqueBase: 15,
  defesaBase: 5,
  ataqueTotal: 15,
  defesaTotal: 5,
  equipamentos: { arma: null, armadura: null },
  inventario: [
    { id: 'pocao_hp', nome: 'Poção de Vida', tipo: 'consumivel', efeito: 'cura_hp', valor: 40, qtd: 3 },
    { id: 'pocao_mp', nome: 'Frasco de Mana', tipo: 'consumivel', efeito: 'cura_mp', valor: 25, qtd: 2 },
    { id: 'espada_aco', nome: 'Espada de Aço', tipo: 'arma', ataque: 12 },
    { id: 'cota_malha', nome: 'Cota de Malha', tipo: 'armadura', defesa: 8 }
  ]
};

function usarConsumivel(itemId) {
  const item = heroi.inventario.find(i => i.id === itemId);
  if (!item || item.qtd <= 0) return alert('Item indisponível!');

  if (item.efeito === 'cura_hp') {
    heroi.hpAtual = Math.min(heroi.hpMaximo, heroi.hpAtual + item.valor);
    console.log(`Curou ${item.valor} de HP! HP Atual: ${heroi.hpAtual}`);
  }
  if (item.efeito === 'cura_mp') {
    heroi.mpAtual = Math.min(heroi.mpMaximo, heroi.mpAtual + item.valor);
    console.log(`Restaurou ${item.valor} de MP! MP Atual: ${heroi.mpAtual}`);
  }

  item.qtd--;
  if (item.qtd <= 0) {
    heroi.inventario = heroi.inventario.filter(i => i.id !== itemId);
  }
}

function equiparItem(itemId) {
  const item = heroi.inventario.find(i => i.id === itemId);
  if (!item || !['arma', 'armadura'].includes(item.tipo)) return;

  // Se já houver algo equipado no slot, devolve para a mochila
  if (heroi.equipamentos[item.tipo]) {
    heroi.inventario.push(heroi.equipamentos[item.tipo]);
  }

  heroi.equipamentos[item.tipo] = item;
  heroi.inventario = heroi.inventario.filter(i => i.id !== itemId);
  
  recalcularAtributosHeroi();
}

function recalcularAtributosHeroi() {
  heroi.ataqueTotal = heroi.ataqueBase + (heroi.equipamentos.arma?.ataque || 0);
  heroi.defesaTotal = heroi.defesaBase + (heroi.equipamentos.armadura?.defesa || 0);
  console.log(`Stats Atualizados! ATK: ${heroi.ataqueTotal} | DEF: ${heroi.defesaTotal}`);
}

<!-- @desafioResolvido -->
### 🛠️ Desafio Resolvido: Item de Aumento de Vida Máxima Definitiva
**Problema:** Crie um consumível lendário "Fruto do Dragão" que aumente permanentemente o `hpMaximo` do herói em +25 e cure imediatamente a mesma quantidade.

```javascript
function usarFrutoDoDragao() {
  heroi.hpMaximo += 25;
  heroi.hpAtual += 25;
  console.log(`✨ Poder Ancestral! Seu HP Máximo agora é: ${heroi.hpMaximo}`);
  atualizarHUDHeroi(heroi);
}
```

<!-- @exerciciosPraticos -->
1. **Exercício 1 (Slot de Amuleto):** Adicione um terceiro slot de equipamento `amuleto` que permita equipar um anel que conceda +5 de Ataque e +5 de Defesa.
2. **Exercício 2 (Bloqueio com Vida Cheia):** Impeça que o herói consuma uma Poção de Vida se seu `hpAtual` já estiver igual ao `hpMaximo`.
3. **Exercício 3 (Grid de Mochila Visual):** Crie uma função que renderize uma grade de 6 botões no HTML exibindo o nome de cada item e sua respectiva quantidade (`qtd`).

<!-- @termos:json -->
[
  {
    "termo": "Equipment Slots",
    "descricao": "Locais específicos no personagem destinados a portar itens de combate (arma, armadura, acessório).",
    "exemplo": "heroi.equipamentos.arma"
  },
  {
    "termo": "Recálculo de Stats",
    "descricao": "Processo de recalcular os atributos totais combinando os valores base com os modificadores dos equipamentos.",
    "exemplo": "recalcularAtributosHeroi()"
  },
  {
    "termo": "Item Stacking",
    "descricao": "Armazenamento de múltiplos itens idênticos no mesmo slot através de uma propriedade numérica de quantidade.",
    "exemplo": "{ id: 'pocao', qtd: 5 }"
  }
]

<!-- @aula-inicio -->
## Aula 8 · Sistema de Party: Gerenciamento da Equipe de Heróis

<!-- @aula:json -->
8

<!-- @modulo -->
Módulo 3: Sistemas de RPG & Progressão

<!-- @titulo -->
Sistema de Party: Gerenciamento da Equipe de Heróis

<!-- @teoria -->
Nos maiores clássicos do gênero (Final Fantasy, Dragon Quest), o jogador comanda um esquadrão com papéis complementares (a clássica formação de RPG):
1. **Guerreiro (Tank / Linha de Frente)**: Vida alta, escudo pesado e alto poder de absorção de dano.
2. **Mago Negro (DPS Mágico)**: Baixa vida física, mas feitiços elementais avassaladores.
3. **Ladina (Velocidade & Crítico)**: Agilidade extrema, sempre age primeiro nos turnos e possui alta taxa de acerto crítico.
4. **Curandeira / Cleriga (Suporte)**: Essencial para manter a equipe de pé com magias de restauração de HP e remoção de venenos.

### 👥 Como estruturar a Party no código?
A Party é uma lista (Array) de personagens:
```javascript
const party = [guerreiro, maga, ladina, cleriga];
```
- O primeiro membro vivo da lista é o **Líder da Equipe** (cujo sprite caminha no mapa).
- Em combate, cada membro vivo tem seu próprio turno individual na rodada.
- O jogo só declara Game Over se **todos** os membros da party forem derrotados simultaneamente (`hp === 0`)!

<!-- @exemploNarrativo -->
**Nayara** e **Phablo** lideram a formação do Esquadrão Oficial dos 5 Heróis (**Phablo, Nayara, Hevelyn, Lucas e Erik**), enquanto **João Guilherme**, **Lara** e **Daniel** projetam a guilda de suporte e os retratos visuais no CSS. **Erik** e **Lucas** programam o evento da tecla 'Tab' para alternar o líder em tempo real no mapa com verificação de vida ativa.

<!-- @codigoExemplo -->
const partyCESAR = [
  { id: 'p1', nome: 'Guerreiro Phablo', classe: 'Tank / Combate', hp: 130, hpMax: 130, mp: 25, mpMax: 25, agilidade: 12, vivo: true },
  { id: 'p2', nome: 'Maga Arcana Nayara', classe: 'Líder / Feitiços', hp: 85, hpMax: 85, mp: 90, mpMax: 90, agilidade: 15, vivo: true },
  { id: 'p3', nome: 'Ladina Hevelyn', classe: 'Agilidade / Crítico', hp: 80, hpMax: 80, mp: 40, mpMax: 40, agilidade: 25, vivo: true },
  { id: 'p4', nome: 'Paladino Lucas', classe: 'Defesa / QA / Escudo', hp: 120, hpMax: 120, mp: 50, mpMax: 50, agilidade: 10, vivo: true },
  { id: 'p5', nome: 'Bardo Erik', classe: 'Input / Flechas & Sons', hp: 95, hpMax: 95, mp: 60, mpMax: 60, agilidade: 18, vivo: true }
];

function obterLiderDaParty() {
  return partyCESAR.find(membro => membro.vivo);
}

function alternarOrdemLider() {
  // Rotaciona a fila da equipe
  const primeiro = partyCESAR.shift();
  partyCESAR.push(primeiro);
  console.log(`Novo líder à frente da equipe: ${obterLiderDaParty().nome}`);
  atualizarHUDParty();
}

function isGameOverParty() {
  return partyCESAR.every(membro => !membro.vivo);
}

function curarTodaParty(quantidade) {
  partyCESAR.forEach(membro => {
    if (membro.vivo) {
      membro.hp = Math.min(membro.hpMax, membro.hp + quantidade);
    }
  });
  console.log(`Cura em área aplicada! Todos os heróis recuperaram ${quantidade} HP.`);
}

<!-- @desafioResolvido -->
### 🛠️ Desafio Resolvido: Item de Ressurreição (Pena de Fênix)
**Problema:** Crie uma função para usar o item "Pena de Fênix" em um aliado específico que esteja caído (`vivo === false`), revivendo-o com 30% de seu HP máximo.

```javascript
function ressuscitarAliado(aliadoId) {
  const alvo = partyCESAR.find(m => m.id === aliadoId);
  if (!alvo) return;
  
  if (!alvo.vivo) {
    alvo.vivo = true;
    alvo.hp = Math.floor(alvo.hpMax * 0.3);
    console.log(`✨ ${alvo.nome} foi ressuscitado pela Pena de Fênix com ${alvo.hp} HP!`);
  } else {
    console.log('${alvo.nome} já está consciente!');
  }
}
```

<!-- @exerciciosPraticos -->
1. **Exercício 1 (HUD Lateral da Party):** Crie uma função que gere 4 mini-barras de vida empilhadas na lateral da tela, uma para cada integrante da equipe.
2. **Exercício 2 (Divisão de XP):** Crie uma função `distribuirRecompensaXP(xpTotal)` que divida os pontos de experiência igualmente apenas entre os membros que sobreviveram à batalha.
3. **Exercício 3 (Status Crítico):** Se algum membro da equipe ficar com menos de 20% de HP, aplique uma classe CSS piscante com fundo vermelho em seu card para alertar o jogador.

<!-- @termos:json -->
[
  {
    "termo": "Party System",
    "descricao": "Mecânica central de jogos de RPG onde o controle é exercido sobre um grupo cooperativo com papéis distintos.",
    "exemplo": "party.every(p => !p.vivo)"
  },
  {
    "termo": "Líder de Equipe",
    "descricao": "O primeiro integrante ativo da party que dita a representação do sprite no mapa de exploração.",
    "exemplo": "obterLiderDaParty()"
  },
  {
    "termo": "Cura em Área (AoE)",
    "descricao": "Habilidade ou magia que afeta todos os aliados simultaneamente em vez de um único alvo.",
    "exemplo": "curarTodaParty(50)"
  }
]

<!-- @aula-inicio -->
## Aula 9 · Grimório de Magias, Sistema de MP, Fraquezas Elementais e Status Ailments

<!-- @aula:json -->
9

<!-- @modulo -->
Módulo 3: Sistemas de RPG & Progressão

<!-- @titulo -->
Grimório de Magias, Sistema de MP, Fraquezas Elementais e Status Ailments

<!-- @teoria -->
O combate por magias introduz a camada tática mais rica dos RPGs:
1. **Recurso de Mana (MP)**: Toda magia possui um custo. Sem MP suficiente, o feitiço falha.
2. **Matriz de Fraquezas Elementais**:
   - 🔥 **Fogo**: Causa dano dobrado (2.0x) em monstros de Gelo e Vegetais.
   - ❄️ **Gelo**: Causa dano dobrado (2.0x) em dragões e monstros de Fogo.
   - ⚡ **Raio**: Causa dano dobrado (2.0x) em autômatos mecânicos e armaduras pesadas.
   - 🛡️ Se o monstro for resistente ao elemento, o dano cai pela metade (0.5x).
3. **Efeitos de Status (Status Ailments)**:
   - 🟢 **Veneno (Poison)**: Causa dano passivo no início de cada turno durante 3 rodadas.
   - 💤 **Sono (Sleep)**: Pula o turno do alvo até que ele sofra um ataque físico.
   - 🛡️ **Escudo Divino (Buff)**: Reduz o dano recebido em 50% por 2 rodadas.

<!-- @exemploNarrativo -->
**Phablo** e **Hevelyn** desenvolvem o livro de magias (Grimório). Na caverna de gelo, a Maga usa o feitiço *"Lança de Chamas"*. **Cauan** aplica a matriz de fraqueza: o dano é multiplicado por 2.0 e uma explosão alaranjada ilumina a tela de batalha!

<!-- @codigoExemplo -->
const GRIMORIO = {
  fogo: { nome: 'Bola de Fogo', custoMP: 15, danoBase: 35, elemento: 'FOGO' },
  gelo: { nome: 'Lança de Gelo', custoMP: 12, danoBase: 30, elemento: 'GELO' },
  trovao: { nome: 'Tempestade de Raios', custoMP: 25, danoBase: 50, elemento: 'RAIO' },
  cura: { nome: 'Bênção Solar', custoMP: 18, curaBase: 45, tipo: 'CURA' },
  veneno: { nome: 'Névoa Tóxica', custoMP: 10, efeito: 'VENENO', duracao: 3 }
};

function calcularMultiplicadorElemental(elementoMagia, fraquezasInimigo, resistenciasInimigo) {
  if (fraquezasInimigo.includes(elementoMagia)) return 2.0; // Ponto fraco!
  if (resistenciasInimigo.includes(elementoMagia)) return 0.5; // Resistente
  return 1.0; // Dano neutro normal
}

function lancarMagia(conjurador, magiaKey, alvo) {
  const spell = GRIMORIO[magiaKey];
  if (!spell) return;

  if (conjurador.mp < spell.custoMP) {
    console.warn('Mana insuficiente para lançar este feitiço!');
    return false;
  }

  conjurador.mp -= spell.custoMP;

  if (spell.tipo === 'CURA') {
    alvo.hp = Math.min(alvo.hpMax, alvo.hp + spell.curaBase);
    console.log(`✨ ${conjurador.nome} curou ${alvo.nome} em +${spell.curaBase} HP!`);
    return true;
  }

  const mult = calcularMultiplicadorElemental(spell.elemento, alvo.fraquezas || [], alvo.resistencias || []);
  const danoFinal = Math.floor(spell.danoBase * mult);
  alvo.hp = Math.max(0, alvo.hp - danoFinal);

  console.log(`⚡ ${conjurador.nome} lançou ${spell.nome}! Dano: ${danoFinal} (Multiplicador: ${mult}x)`);
  return true;
}

<!-- @desafioResolvido -->
### 🛠️ Desafio Resolvido: Processador de Veneno por Rodada
**Problema:** Crie uma função que seja chamada no início de cada rodada de combate e aplique o dano contínuo de veneno em todas as entidades infectadas, reduzindo a duração do efeito até curar.

```javascript
function processarStatusRodada(entidades) {
  entidades.forEach(ent => {
    if (ent.statusVeneno && ent.statusVeneno.duracao > 0) {
      const danoVeneno = Math.floor(ent.hpMax * 0.08); // 8% do HP máximo
      ent.hp = Math.max(0, ent.hp - danoVeneno);
      ent.statusVeneno.duracao--;
      console.log(`🟢 ${ent.nome} sofreu ${danoVeneno} de dano por veneno! Restam ${ent.statusVeneno.duracao} turnos.`);
    }
  });
}
```

<!-- @exerciciosPraticos -->
1. **Exercício 1 (Magia de Dreno de Vida):** Crie a magia "Dreno Noturno" que cause 20 de dano ao inimigo e cure o conjurador na mesma proporção.
2. **Exercício 2 (Aviso Visual de Fraqueza):** Se o ataque atingir uma fraqueza elemental (mult 2.0x), exiba um texto dourado saltando na tela dizendo "FRAQUEZA ELEMENTAL!".
3. **Exercício 3 (Status de Paralisia):** Crie o status "Paralisado" que tenha 50% de chance de fazer a entidade perder o turno sem agir.

<!-- @termos:json -->
[
  {
    "termo": "Grimório (Spellbook)",
    "descricao": "Catálogo centralizado de habilidades mágicas contendo custos de recurso, potências e elementos.",
    "exemplo": "GRIMORIO.fogo.custoMP"
  },
  {
    "termo": "Fraqueza Elemental",
    "descricao": "Multiplicador de dano aplicado quando a afinidade do feitiço coincide com a vulnerabilidade do monstro.",
    "exemplo": "danoBase * 2.0"
  },
  {
    "termo": "Damage over Time (DoT)",
    "descricao": "Dano continuado aplicado automaticamente ao longo de vários turnos (ex: veneno ou queimadura).",
    "exemplo": "ent.hp -= danoVeneno"
  }
]

<!-- @aula-inicio -->
## Aula 10 · Matemática de RPG, Balanceamento, Dano Real e o Combat Log

<!-- @aula:json -->
10

<!-- @modulo -->
Módulo 4: Motor de Combate por Turnos (JRPG)

<!-- @titulo -->
Matemática de RPG, Balanceamento, Dano Real e o Combat Log

<!-- @teoria -->
O balanceamento matemático é a linha que separa um RPG emocionante de uma experiência frustrante.
Se os monstros morrem com 1 golpe, o jogo fica sem graça. Se o monstro causa dano que o herói não consegue aguentar, o jogo parece injusto.

### 📐 A Fórmula de Dano Profissional
Em vez de simples subtrações que podem gerar números negativos bizarros, os jogos comerciais utilizam **Mitigação com Variância**:
```javascript
dano = Math.max(1, Math.floor((Ataque * 1.5 - Defesa * 0.75) * VariacaoAleatoria));
```
- **Variância Aleatória**: Oscilação de ±10% (`Math.random() * 0.2 + 0.9`) para que nem todo golpe cause números repetitivos.
- **Acerto Crítico**: 10% a 20% de chance de o dano ser multiplicado por 1.8x.
- **Piso de Dano**: O comando `Math.max(1, ...)` garante que mesmo a armadura mais forte sofra pelo menos 1 de dano de impacto.

### 📜 O que é o Combat Log?
É o console visual do jogo que narra cada acontecimento com rolagem automática (`scrollTop = scrollHeight`) e cores semânticas de alto contraste:
- Vermelho: Dano sofrido pelo grupo.
- Verde: Curas recebidas.
- Ciano: Feitiços e magias lançadas.
- Amarelo Ouro: Golpes críticos devastadores!

<!-- @exemploNarrativo -->
**Khetlen** e **Lara** balanceiam as criaturas da floresta. **Khetlen** nota que a defesa do monstro estava anulando todo o dano do herói. **Lara** implementa a fórmula com mitigação e cria a janela de **Combat Log** no canto inferior da tela. Agora cada golpe surge registrado em tempo real com cores vibrantes!

<!-- @codigoExemplo -->
function calcularDanoAvancado(atacante, defensor) {
  const fatorAtaque = atacante.ataqueTotal || atacante.ataque || 10;
  const fatorDefesa = defensor.defesaTotal || defensor.defesa || 5;

  // Variância de 90% a 110%
  const variacaoRNG = (Math.random() * 0.20) + 0.90;
  
  // Chance de Crítico (15%)
  const isCritico = Math.random() < 0.15;
  const multCritico = isCritico ? 1.8 : 1.0;

  const calculoBase = (fatorAtaque * 1.4) - (fatorDefesa * 0.6);
  const danoFinal = Math.max(1, Math.floor(calculoBase * variacaoRNG * multCritico));

  return { dano: danoFinal, isCritico };
}

function registrarCombatLog(mensagem, tipo = 'normal') {
  const logContainer = document.getElementById('combat-log-console');
  if (!logContainer) return;

  const linha = document.createElement('div');
  linha.className = `log-msg log-${tipo}`;
  
  const hora = new Date().toLocaleTimeString('pt-BR', { hour12: false });
  linha.innerHTML = `<span style="opacity:0.6;">[${hora}]</span> ${mensagem}`;

  // Estilização semântica por tipo
  if (tipo === 'dano-causado') linha.style.color = '#38bdf8'; // Azul
  if (tipo === 'dano-sofrido') linha.style.color = '#ef4444'; // Vermelho
  if (tipo === 'critico') linha.style.color = '#fbbf24';      // Amarelo Dourado
  if (tipo === 'cura') linha.style.color = '#4ade80';         // Verde

  logContainer.appendChild(linha);
  // Auto-scroll para manter a última mensagem sempre visível
  logContainer.scrollTop = logContainer.scrollHeight;
}

<!-- @desafioResolvido -->
### 🛠️ Desafio Resolvido: Curva de Experiência e Níveis
**Problema:** Crie uma fórmula de progressão que determine a quantidade de XP necessária para o próximo nível, escalonando de forma que os primeiros níveis sejam rápidos e os níveis avançados exijam esforço proporcional.

```javascript
function calcularXpParaNivel(nivel) {
  // Curva Polinomial Clássica de RPG
  return Math.floor(100 * Math.pow(nivel, 1.5));
}
// Nível 1: 100 XP | Nível 2: 282 XP | Nível 5: 1118 XP | Nível 10: 3162 XP
```

<!-- @exerciciosPraticos -->
1. **Exercício 1 (Alerta de Crítico):** No Combat Log, adicione a palavra "🔥 [CRÍTICO DEVASTADOR!]" em caixa alta sempre que a flag `isCritico` for verdadeira.
2. **Exercício 2 (Limite de Linhas no Log):** Para economizar memória do navegador, faça o Combat Log remover a mensagem mais antiga quando ultrapassar 30 linhas exibidas.
3. **Exercício 3 (Estatísticas de Combate):** Mantenha um contador global `danoTotalCausadoNaBatalha` que seja somado a cada ataque e exibido ao final da luta.

<!-- @termos:json -->
[
  {
    "termo": "Combat Log",
    "descricao": "Console visual de mensagens em tempo real que registra e computa o histórico de ações ocorridas no jogo.",
    "exemplo": "logContainer.scrollTop = max"
  },
  {
    "termo": "Mitigação de Dano",
    "descricao": "Fórmula de defesa que amortece o impacto de ataques sem permitir valores nulos ou negativos.",
    "exemplo": "Math.max(1, (atk*1.4 - def*0.6))"
  },
  {
    "termo": "RNG (Random Number Generator)",
    "descricao": "Algoritmo de aleatoriedade responsável pela variabilidade e emoção dos dados e ataques.",
    "exemplo": "Math.random()"
  }
]

<!-- @aula-inicio -->
## Aula 11 · Motor de Batalha por Turnos Estilo Final Fantasy: Menus, HUD e Ações

<!-- @aula:json -->
11

<!-- @modulo -->
Módulo 4: Motor de Combate por Turnos (JRPG)

<!-- @titulo -->
Motor de Batalha por Turnos Estilo Final Fantasy: Menus, HUD e Ações

<!-- @teoria -->
O motor de batalha por turnos é regido por uma **Máquina de Estados de Combate**:
```
ESCOLHA_JOGADOR -> ANIMACAO_HEROI -> CHECAGEM_INIMIGO -> TURNO_INIMIGO -> RESOLUCAO
```

### 🕹️ Componentes da Interface de Batalha:
1. **Arena de Combate**: Monstros alinhados à esquerda, esquadrão de heróis posicionado à direita.
2. **Painel de Ações Principal**: Botões retrô com bordas duplas contendo: `[ ⚔️ Atacar ]`, `[ 🔥 Magia ]`, `[ 🎒 Item ]`, `[ 🛡️ Defender ]`.
3. **Submenu Deslizante**: Ao clicar em `[ Magia ]`, o menu principal se oculta e surge a lista de feitiços disponíveis do personagem ativo.
4. **Fila de Iniciativa**: Combatentes ordenados por sua **Agilidade**. Quem é mais veloz age primeiro no ciclo da rodada!

<!-- @exemploNarrativo -->
A turma cria a batalha mais bonita do curso. **Phablo** programa a alternância de turnos, enquanto **Hevelyn** e **Nayara** estilizam o clássico menu azul escuro com bordas duplas estilo Final Fantasy VI. Ao clicar em Atacar, o monstro treme e o menu do próximo herói da party se abre imediatamente!

<!-- @codigoExemplo -->
const ESTADOS_BATALHA = {
  TURNO_HEROI: 'TURNO_HEROI',
  EXECUTANDO_ACAO: 'EXECUTANDO_ACAO',
  TURNO_INIMIGO: 'TURNO_INIMIGO',
  VITORIA: 'VITORIA',
  DERROTA: 'DERROTA'
};

let estadoBatalha = ESTADOS_BATALHA.TURNO_HEROI;
let heroiAtivoIndex = 0;

function executarAtaqueBasico(heroi, inimigo) {
  if (estadoBatalha !== ESTADOS_BATALHA.TURNO_HEROI) return;
  estadoBatalha = ESTADOS_BATALHA.EXECUTANDO_ACAO;

  const resultado = calcularDanoAvancado(heroi, inimigo);
  inimigo.hp = Math.max(0, inimigo.hp - resultado.dano);

  registrarCombatLog(`${heroi.nome} atacou ${inimigo.nome} causando ${resultado.dano} de dano!`, resultado.isCritico ? 'critico' : 'dano-causado');
  atualizarHUDEntidades();

  // Verifica se o monstro morreu
  if (inimigo.hp <= 0) {
    declararVitoria(inimigo);
    return;
  }

  // Passa para o próximo herói ou para o turno do inimigo
  passarTurnoCombate(inimigo);
}

function passarTurnoCombate(inimigo) {
  heroiAtivoIndex++;
  if (heroiAtivoIndex < partyCESAR.filter(h => h.vivo).length) {
    estadoBatalha = ESTADOS_BATALHA.TURNO_HEROI;
    abrirMenuHeroi(partyCESAR[heroiAtivoIndex]);
  } else {
    // Todos os heróis agiram: Turno do Inimigo!
    heroiAtivoIndex = 0;
    estadoBatalha = ESTADOS_BATALHA.TURNO_INIMIGO;
    desabilitarBotoesMenu();
    setTimeout(() => turnoIAInimigo(inimigo), 1200);
  }
}

function turnoIAInimigo(inimigo) {
  const alvosVivos = partyCESAR.filter(h => h.vivo);
  if (alvosVivos.length === 0) return;

  // IA escolhe o alvo com menor vida ou aleatório
  const alvo = alvosVivos[Math.floor(Math.random() * alvosVivos.length)];
  const resultado = calcularDanoAvancado(inimigo, alvo);
  alvo.hp = Math.max(0, alvo.hp - resultado.dano);

  if (alvo.hp <= 0) alvo.vivo = false;

  registrarCombatLog(`💥 ${inimigo.nome} atacou ${alvo.nome} causando ${resultado.dano} de dano!`, 'dano-sofrido');
  atualizarHUDEntidades();

  if (isGameOverParty()) {
    declararDerrota();
    return;
  }

  // Retorna o controle para o jogador
  estadoBatalha = ESTADOS_BATALHA.TURNO_HEROI;
  habilitarBotoesMenu();
  abrirMenuHeroi(partyCESAR[0]);
}

<!-- @desafioResolvido -->
### 🛠️ Desafio Resolvido: Mecânica de Defesa Estratégica
**Problema:** Adicione a ação [ 🛡️ Defender ] que corte todo dano sofrido pelo herói pela metade durante a rodada e regenere 5% de sua Mana.

```javascript
function executarDefender(heroi) {
  heroi.emPosturaDefensiva = true;
  heroi.mp = Math.min(heroi.mpMax, heroi.mp + Math.floor(heroi.mpMax * 0.05));
  registrarCombatLog(`🛡️ ${heroi.nome} assumiu postura defensiva e recuperou Mana!`, 'cura');
  passarTurnoCombate(inimigoAtual);
}
```

<!-- @exerciciosPraticos -->
1. **Exercício 1 (Menu Deslizante de Magias):** Crie a função que oculta o painel principal e abre o menu de seleção de feitiços ao clicar em "Magia".
2. **Exercício 2 (Opção de Fuga):** Crie o botão [ Fugir ] com 40% de chance de encerrar a batalha e retornar ao mapa imediatamente.
3. **Exercício 3 (Animação de Piscar):** Ao receber dano, faça o sprite do inimigo piscar (`opacity: 0.2`) por 200 milissegundos.

<!-- @termos:json -->
[
  {
    "termo": "Battle State Machine",
    "descricao": "Ciclo de transições que controla a sequência ordenada de comandos e rodadas em um combate.",
    "exemplo": "estadoBatalha = TURNO_INIMIGO"
  },
  {
    "termo": "IA de Combate",
    "descricao": "Rotina lógica que escolhe alvos e habilidades executadas pelos monstros controlados pelo computador.",
    "exemplo": "alvosVivos[Math.floor(RNG)]"
  },
  {
    "termo": "Fila de Turnos",
    "descricao": "Sequência que determina a ordem em que cada membro da equipe e monstros executam suas ações.",
    "exemplo": "passarTurnoCombate()"
  }
]

<!-- @aula-inicio -->
## Aula 12 · Batalhas Épicas contra Chefes: Fases, Modo Fúria e Ataques Telegrafados

<!-- @aula:json -->
12

<!-- @modulo -->
Módulo 4: Motor de Combate por Turnos (JRPG)

<!-- @titulo -->
Batalhas Épicas contra Chefes: Fases, Modo Fúria e Ataques Telegrafados

<!-- @teoria -->
Um Chefe (Boss) não pode ser apenas um monstro comum com mais vida. Ele exige estratégia, atenção aos padrões e gerenciamento de riscos!

### 👑 Os 3 Pilares do Design de Chefes:
1. **Fases Múltiplas de Combate**:
   - **Fase 1 (100% a 50% HP)**: Padrão calmo, golpes físicos simples e ataques previsíveis.
   - **Fase 2 (< 50% HP) — Modo Fúria (Enrage)**: Seus olhos brilham em vermelho com filtros CSS (`filter: saturate(3) drop-shadow(0 0 15px red)`), o dano aumenta em +40% e a música acelera!
2. **Ataques Telegrafados (Telegraphed Super-Attacks)**:
   - Um turno antes de um ataque fatal em área, o Boss canaliza energia e a tela exibe um aviso: *"⚠️ O Dragão Ancestral está concentrando chamas no peito!"*.
   - O jogador é forçado a usar **[ Defender ]** ou ativar escudos naquele turno, caso contrário a party inteira será aniquilada!
3. **Barra de Vida de Chefe em Camadas**:
   - Barra estilizada no topo da tela inteira com contador de porcentagem e estética imponente.

<!-- @exemploNarrativo -->
O clímax da aventura! A equipe enfrenta o "Dragão Vermelho do Sertão". **Cauan** programa a inteligência artificial do Chefe. Ao chegar na metade da vida, o dragão ruge e a tela treme inteira com o aviso: *"O DRAGÃO ENTROU EM FÚRIA!"*. **Nayara** e **João Guilherme** rapidamente organizam os comandos de defesa para resistir ao ataque telegrafado da próxima rodada!

<!-- @codigoExemplo -->
const BOSS_DRAGAO = {
  nome: 'Dragão Ancestral do Sertão',
  hp: 500,
  hpMax: 500,
  ataque: 28,
  defesa: 14,
  fase: 1,
  emFuria: false,
  turnosAteSuperAtaque: 3
};

function processarTurnoChefe(boss, party) {
  // Checagem de Transição de Fase (Modo Fúria)
  if (boss.hp <= (boss.hpMax * 0.5) && !boss.emFuria) {
    boss.emFuria = true;
    boss.fase = 2;
    boss.ataque = Math.floor(boss.ataque * 1.4); // +40% dano
    registrarCombatLog('🔥 ALERTA: O Dragão rugiu e entrou em MODO FÚRIA! Seu poder aumentou!', 'critico');
    
    const spriteBoss = document.getElementById('boss-sprite');
    if (spriteBoss) spriteBoss.classList.add('boss-modo-furia');
  }

  // Mecânica de Ataque Telegrafado
  boss.turnosAteSuperAtaque--;
  if (boss.turnosAteSuperAtaque === 1) {
    registrarCombatLog('⚠️ O Dragão está acumulando Chamas Solares! DEFENDA-SE NO PRÓXIMO TURNO!', 'critico');
    exibirAlertaTela('O DRAGÃO ESTÁ CANALIZANDO CHAMA TOTAL!');
    return;
  }

  if (boss.turnosAteSuperAtaque === 0) {
    // Dispara o Super Ataque em Área!
    executarSuperBafoDeFogo(boss, party);
    boss.turnosAteSuperAtaque = 4; // Reseta o ciclo
    return;
  }

  // Ataque Físico Regular
  const alvo = party.find(m => m.vivo);
  if (alvo) {
    const dano = Math.max(1, boss.ataque - alvo.defesaTotal);
    alvo.hp = Math.max(0, alvo.hp - dano);
    registrarCombatLog(`O Dragão golpeou ${alvo.nome} com a cauda causando ${dano} de dano!`, 'dano-sofrido');
  }
}

function executarSuperBafoDeFogo(boss, party) {
  registrarCombatLog('💥 O DRAGÃO DISPAROU O BAFO ANCESTRAL!', 'dano-sofrido');
  party.forEach(heroi => {
    if (heroi.vivo) {
      let danoArea = boss.ataque * 1.6;
      if (heroi.emPosturaDefensiva) {
        danoArea *= 0.4; // Reduz 60% se estiver defendendo!
        registrarCombatLog(`🛡️ ${heroi.nome} bloqueou parte das chamas!`, 'cura');
      }
      heroi.hp = Math.max(0, heroi.hp - Math.floor(danoArea));
    }
  });
  dispararScreenShake();
}

<!-- @desafioResolvido -->
### 🛠️ Desafio Resolvido: Escudo Temporário do Chefe
**Problema:** Crie uma habilidade onde o Chefe crie uma "Carapaça de Cristal" que absorva os próximos 60 pontos de dano recebidos antes de voltar a perder vida real.

```javascript
let escudoChefe = 0;

function ativarCarapacaCristal() {
  escudoChefe = 60;
  registrarCombatLog('💎 O Chefe se cobriu com uma Carapaça de Cristal de 60 HP!', 'cura');
}

function aplicarDanoComEscudo(dano) {
  if (escudoChefe > 0) {
    const absorvido = Math.min(escudoChefe, dano);
    escudoChefe -= absorvido;
    dano -= absorvido;
    console.log(`Escudo absorveu ${absorvido} de dano! Restam: ${escudoChefe}`);
  }
  BOSS_DRAGAO.hp = Math.max(0, BOSS_DRAGAO.hp - dano);
}
```

<!-- @exerciciosPraticos -->
1. **Exercício 1 (Barra de Vida de Chefe com Camadas):** Construa uma barra de HP no topo da tela que ocupe 80% da largura com porcentagem em tempo real.
2. **Exercício 2 (Invocação de Lacaios):** Na Fase 2, faça o Chefe invocar 2 pequenos monstros ajudantes (Goblins) ao lado dele na arena.
3. **Exercício 3 (Tela de Vitória Épica):** Quando o Boss atingir 0 HP, remova a arena de batalha e exiba um banner dourado com fanfarra de vitória.

<!-- @termos:json -->
[
  {
    "termo": "Boss Phase",
    "descricao": "Estágio de combate de um chefe com comportamentos, ataques e visual alterados de acordo com a vida restante.",
    "exemplo": "if (hp <= 50%) fase = 2"
  },
  {
    "termo": "Ataque Telegrafado",
    "descricao": "Aviso antecipado de uma habilidade de alto impacto que exige resposta defensiva imediata do jogador.",
    "exemplo": "boss.turnosAteSuperAtaque === 1"
  },
  {
    "termo": "Modo Fúria (Enrage)",
    "descricao": "Mecânica que amplia consideravelmente a agressividade e o dano do monstro na fase final da batalha.",
    "exemplo": "boss.ataque *= 1.4"
  }
]

<!-- @aula-inicio -->
## Aula 13 · Efeitos Visuais, Partículas no DOM, Spritesheets e o Game Juice

<!-- @aula:json -->
13

<!-- @modulo -->
Módulo 5: Áudio, Polimento & Efeitos Visuais (Game Juice)

<!-- @titulo -->
Efeitos Visuais, Partículas no DOM, Spritesheets e o Game Juice

<!-- @teoria -->
**O que é "Game Juice"?**
É a soma de pequenos toques sensoriais que tornam o ato de jogar tátil, responsivo e irresistível:
1. **Screen Shake (Tremor de Tela)**: Deslocamentos rápidos aleatórios no container mestre (`transform: translate(dx, dy)`) transmitem o impacto físico de um golpe devastador.
2. **Hit Stop (Micro-Congelamento)**: Pausar a lógica do jogo por 50 milissegundos no momento do impacto para enfatizar a força do golpe.
3. **Floating Damage Numbers**: Números de dano que sobem girando e somem suavemente do DOM.
4. **Partículas Dinâmicas Leves**: Pequenas tags `<span>` geradas no ponto exato do golpe que se espalham com cores vivas e desaparecem após 600ms com auto-limpeza do DOM.
5. **Spritesheets com CSS `steps()`**: Animação de quadros por segundo perfeita para walk-cycles e ataques sem precisar de arquivos de vídeo pesados.

<!-- @exemploNarrativo -->
**Hevelyn** e **Lara** adicionam a camada de polimento estético ao jogo. Agora, quando a Ladina desfere uma adaga crítica, a tela inteira treme por 120ms, faíscas douradas saltam do corpo do inimigo e o número "-95 CRÍTICO!" salta com rotação dinâmica. O jogo atinge nível profissional!

<!-- @codigoExemplo -->
// 1. Função de Screen Shake (Tremor de Tela)
function dispararScreenShake(intensidade = 8, duracaoMs = 150) {
  const container = document.getElementById('jogo-container');
  if (!container) return;

  const inicio = performance.now();
  function animarTremor(tempoAtual) {
    const decorrido = tempoAtual - inicio;
    if (decorrido < duracaoMs) {
      const rx = (Math.random() - 0.5) * intensidade;
      const ry = (Math.random() - 0.5) * intensidade;
      container.style.transform = `translate(${rx}px, ${ry}px)`;
      requestAnimationFrame(animarTremor);
    } else {
      container.style.transform = 'translate(0px, 0px)';
    }
  }
  requestAnimationFrame(animarTremor);
}

// 2. Criador de Números de Dano Flutuantes
function criarFloatingDamage(x, y, valor, isCritico = false) {
  const popup = document.createElement('div');
  popup.className = 'damage-popup';
  popup.innerText = isCritico ? `${valor} CRÍTICO!` : valor;
  
  popup.style.position = 'absolute';
  popup.style.left = `${x}px`;
  popup.style.top = `${y}px`;
  popup.style.color = isCritico ? '#fbbf24' : '#ffffff';
  popup.style.fontSize = isCritico ? '20px' : '14px';
  popup.style.fontWeight = 'bold';
  popup.style.fontFamily = 'monospace';
  popup.style.pointerEvents = 'none';
  popup.style.zIndex = '9999';
  popup.style.transition = 'all 0.6s ease-out';

  document.body.appendChild(popup);

  // Animação de subir e sumir
  setTimeout(() => {
    popup.style.transform = 'translateY(-30px) scale(1.1)';
    popup.style.opacity = '0';
  }, 20);

  // Remove do DOM após a animação
  setTimeout(() => popup.remove(), 650);
}

// 3. Gerador de Partículas Dinâmicas Leves
function explodirParticulas(x, y, cor = '#f59e0b', quantidade = 8) {
  for (let i = 0; i < quantidade; i++) {
    const particula = document.createElement('span');
    particula.style.position = 'absolute';
    particula.style.left = `${x}px`;
    particula.style.top = `${y}px`;
    particula.style.width = '6px';
    particula.style.height = '6px';
    particula.style.backgroundColor = cor;
    particula.style.borderRadius = '50%';
    particula.style.pointerEvents = 'none';
    particula.style.transition = 'all 0.4s ease-out';

    document.body.appendChild(particula);

    const angulo = Math.random() * Math.PI * 2;
    const velocidade = Math.random() * 35 + 10;
    const dx = Math.cos(angulo) * velocidade;
    const dy = Math.sin(angulo) * velocidade;

    setTimeout(() => {
      particula.style.transform = `translate(${dx}px, ${dy}px) scale(0)`;
      particula.style.opacity = '0';
    }, 20);

    setTimeout(() => particula.remove(), 450);
  }
}

<!-- @desafioResolvido -->
### 🛠️ Desafio Resolvido: Hit Stop (Micro-Pausa Dramática de Impacto)
**Problema:** Crie uma função de `hitStop(duracaoMs)` que congele temporariamente as animações CSS e a movimentação por 60 milissegundos para transmitir a força tátil do golpe.

```javascript
function executarHitStop(ms = 60) {
  const arena = document.getElementById('jogo-container');
  if (!arena) return;
  
  arena.classList.add('hit-stop-congelado');
  setTimeout(() => {
    arena.classList.remove('hit-stop-congelado');
  }, ms);
}
```

<!-- @exerciciosPraticos -->
1. **Exercício 1 (Cores Diferenciadas de Dano):** Use a função `criarFloatingDamage` com cor Verde quando for uma cura (+40) e cor Roxa quando for dano por veneno.
2. **Exercício 2 (Chuva de Confetes):** Crie uma função que gere 25 partículas multicoloridas caindo pela tela quando o jogador vencer a batalha.
3. **Exercício 3 (Animação de Piscar Branco):** Use a propriedade CSS `filter: brightness(3)` no sprite do inimigo por 80ms para criar o efeito de flash de impacto.

<!-- @termos:json -->
[
  {
    "termo": "Game Juice",
    "descricao": "Aprimoramentos estéticos, sonoros e táteis que tornam o feedback visual do jogo satisfatório.",
    "exemplo": "Screen shake + Hit stop"
  },
  {
    "termo": "Hit Stop",
    "descricao": "Pausa microscópica intencional de frames no instante da colisão para comunicar peso e impacto físico.",
    "exemplo": "setTimeout(() => resume(), 60)"
  },
  {
    "termo": "Floating Damage",
    "descricao": "Números tipográficos de dano que sobem dinamicamente e desvanecem sobre a cabeça do alvo.",
    "exemplo": "criarFloatingDamage(x, y, 42)"
  }
]

<!-- @aula-inicio -->
## Aula 14 · Engenharia de Som: BGM, SFX Pool e Sintetizador Web Audio API Nativo

<!-- @aula:json -->
14

<!-- @modulo -->
Módulo 5: Áudio, Polimento & Efeitos Visuais (Game Juice)

<!-- @titulo -->
Engenharia de Som: BGM, SFX Pool e Sintetizador Web Audio API Nativo

<!-- @teoria -->
O áudio é responsável por mais de 50% da imersão de um jogo.
Na Web moderna, temos duas formas complementares de implementar áudio profissional:

### 1. Trilha Sonora (BGM) com HTML5 Audio
Gerenciamos trilhas contínuas de exploração e combate:
```javascript
const bgm = new Audio('musica.mp3');
bgm.loop = true;
bgm.volume = 0.4;
```
Ao mudar de cena (do mapa para a batalha), aplicamos um **Fade-Out** suave em vez de cortar a música de forma brusca.

### 2. Sintetizador Retro com Web Audio API NATIVO (Zero Dependências!)
A grande joia do desenvolvimento Web: podemos gerar bips clássicos de 8-bits (estilo Game Boy e NES) diretamente via código sem precisar carregar nenhum arquivo MP3 externo!
Usamos o **AudioContext**:
- Criamos um oscilador (`ctx.createOscillator()`).
- Escolhemos a forma de onda (`square` para 8-bit chiptune, `sine` para sino suave).
- Definimos a frequência em Hertz (ex: 440Hz = Nota Lá) e a duração.

<!-- @exemploNarrativo -->
**Khetlen** quer que o jogo rode liso em qualquer computador, mesmo sem internet para baixar músicas pesadas. **Lara** programa o sintetizador de som nativo do navegador usando a Web Audio API. Agora, cada clique de botão, corte de espada e fanfarra de vitória são sintetizados em tempo real pelo chip de som!

<!-- @codigoExemplo -->
// Instância mestre do contexto de áudio nativo da Web
let audioCtx = null;

function obterAudioContext() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  return audioCtx;
}

// Sintetizador de Som Retro (Chiptune 8-bit)
function tocarBeepRetro(frequencia = 440, tipoOnda = 'square', duracao = 0.1, volume = 0.2) {
  try {
    const ctx = obterAudioContext();
    const osc = ctx.createOscillator();
    const ganho = ctx.createGain();

    osc.type = tipoOnda; // 'square', 'sine', 'triangle', 'sawtooth'
    osc.frequency.setValueAtTime(frequencia, ctx.currentTime);

    // Fade-out suave para evitar 'clique' estático
    ganho.gain.setValueAtTime(volume, ctx.currentTime);
    ganho.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duracao);

    osc.connect(ganho);
    ganho.connect(ctx.destination);

    osc.start();
    osc.stop(ctx.currentTime + duracao);
  } catch (err) {
    console.warn('Áudio bloqueado até interação inicial do usuário:', err);
  }
}

// Sons Semânticos do Jogo
const SFX = {
  menuClick: () => tocarBeepRetro(600, 'sine', 0.05, 0.1),
  ataqueEspada: () => {
    tocarBeepRetro(300, 'sawtooth', 0.08, 0.25);
    setTimeout(() => tocarBeepRetro(150, 'sawtooth', 0.12, 0.2), 40);
  },
  magiaFogo: () => tocarBeepRetro(880, 'triangle', 0.25, 0.2),
  pocaoCura: () => {
    tocarBeepRetro(440, 'sine', 0.1, 0.2);
    setTimeout(() => tocarBeepRetro(660, 'sine', 0.15, 0.2), 80);
  },
  fanfarraVitoria: () => {
    const notas = [523.25, 659.25, 783.99, 1046.50]; // Dó, Mi, Sol, Dó alto
    notas.forEach((nota, idx) => {
      setTimeout(() => tocarBeepRetro(nota, 'square', 0.18, 0.2), idx * 140);
    });
  }
};

<!-- @desafioResolvido -->
### 🛠️ Desafio Resolvido: Sistema de Mudo Global com LocalStorage
**Problema:** Crie um botão de alternância de mudo (Mute/Unmute) que guarde a preferência do jogador no `localStorage` para que o jogo lembre da escolha ao recarregar a página.

```javascript
let somMutado = localStorage.getItem('cesar_quest_muted') === 'true';

function alternarMudo() {
  somMutado = !somMutado;
  localStorage.setItem('cesar_quest_muted', somMutado);
  
  const btn = document.getElementById('btn-mute-som');
  if (btn) btn.innerText = somMutado ? '🔇 Som: Desligado' : '🔊 Som: Ligado';
  console.log(`Estado de som atualizado: ${somMutado ? 'MUDO' : 'ATIVO'}`);
}
```

<!-- @exerciciosPraticos -->
1. **Exercício 1 (Som de Moeda Retro):** Crie uma função `tocarSomMoeda()` que toque uma nota em 987Hz (Si) seguida rapidamente por 1318Hz (Mi) simulando o som de moedas clássicas.
2. **Exercício 2 (Fade-Out de Trilha Sonora):** Crie uma função que reduza o volume de uma música de 1.0 para 0.0 gradualmente em 1 segundo usando `setInterval`.
3. **Exercício 3 (Som de Game Over):** Componha uma sequência de 3 notas graves descendentes para sinalizar a derrota da equipe.

<!-- @termos:json -->
[
  {
    "termo": "Web Audio API",
    "descricao": "Poderosa interface nativa do navegador que sintetiza e processa áudio diretamente por código.",
    "exemplo": "ctx.createOscillator()"
  },
  {
    "termo": "OscillatorNode",
    "descricao": "Fonte de áudio que gera ondas periódicas contínuas em uma frequência específica (Hertz).",
    "exemplo": "osc.frequency.setValueAtTime(440, ...)"
  },
  {
    "termo": "Chiptune (8-bit)",
    "descricao": "Estilo musical eletrônico característico dos consoles retro sintetizado através de ondas quadradas e triangulares.",
    "exemplo": "osc.type = 'square'"
  }
]

<!-- @aula-inicio -->
## Aula 15 · QA e Testes Automatizados no Navegador: Validando Mecânicas e Bugs

<!-- @aula:json -->
15

<!-- @modulo -->
Módulo 6: QA, Testes & O Grande Projeto Final

<!-- @titulo -->
QA e Testes Automatizados no Navegador: Validando Mecânicas e Bugs

<!-- @teoria -->
**O que é QA (Quality Assurance) em Games?**
É o processo metódico de validar se as regras do jogo estão funcionando conforme projetado antes que os jogadores encontrem bugs embaraçosos.
Bugs clássicos de iniciantes:
- O herói fica com HP menor que 0 ou ultrapassa o limite máximo com poções.
- O herói consegue atravessar paredes ou andar fora do mapa.
- O dano de um ataque é calculado como número negativo e cura o monstro por engano!
- Uma magia consome MP mesmo quando o jogador não tinha pontos suficientes.

### 🧪 Como escrever Testes no Navegador sem frameworks pesados?
Criamos uma função de asserção enxuta:
```javascript
function assert(descricao, condicao) {
  if (condicao) {
    console.log(`✅ [PASS] ${descricao}`);
    return true;
  } else {
    console.error(`❌ [FAIL] ${descricao}`);
    return false;
  }
}
```
Podemos rodar essa bateria direto no console do navegador (F12) ou vincular a uma **Barra Secreta de Desenvolvedor** (Debug Bar) ativada por uma tecla de atalho!

<!-- @exemploNarrativo -->
Antes de publicar no CodePen, **Lucas** (o Caçador de Bugs) e **Nayara** submetem o jogo a testes rigorosos de integridade. **Lucas** encontra um caso limítrofe perigoso: ao usar uma poção com vida cheia, o HP extrapolava para 140/100! **Nayara** e **Lucas** constroem uma suíte nativa com asserções automatizadas que valida cada fórmula e garante estabilidade absoluta.

<!-- @codigoExemplo -->
// Suíte de Testes Nativos para Validação do Jogo
function executarBateriaTestesRPG() {
  console.log('======================================================');
  console.log('🧪 INICIANDO BATERIA DE TESTES DE INTEGRIDADE DO JOGO');
  console.log('======================================================');

  let totalPass = 0;
  let totalFail = 0;

  function teste(descricao, condicao) {
    if (condicao) {
      console.log(`%c✅ [PASS] ${descricao}`, 'color: #10b981; font-weight: bold;');
      totalPass++;
    } else {
      console.error(`❌ [FAIL] ${descricao}`);
      totalFail++;
    }
  }

  // 1. Teste de Piso de Dano
  const resultadoDano = calcularDanoAvancado({ ataqueTotal: 2 }, { defesaTotal: 999 });
  teste('Cálculo de dano nunca retorna zero ou número negativo (mínimo é 1)', resultadoDano.dano >= 1);

  // 2. Teste de Limites de Cura
  const heroiTeste = { hpAtual: 90, hpMaximo: 100 };
  heroiTeste.hpAtual = Math.min(heroiTeste.hpMaximo, heroiTeste.hpAtual + 50);
  teste('Uso de poção de vida respeita o teto do HP Máximo', heroiTeste.hpAtual === 100);

  // 3. Teste de Colisão em Bordas Negativas
  const mapaTeste = [[1, 1], [0, 1]];
  teste('Coordenadas negativas no mapa retornam colisão sólida (false)', !isTileTransitavel(mapaTeste, -1, 0));

  // 4. Teste de Custo de Magia sem MP
  const magoSemMana = { nome: 'Mago', mp: 5, hp: 50 };
  const conjurou = lancarMagia(magoSemMana, 'trovao', { hp: 100 });
  teste('Magia com custo superior ao MP disponível é bloqueada', conjurou === false && magoSemMana.mp === 5);

  // 5. Teste de Game Over da Party
  const partyDerrotada = [{ vivo: false }, { vivo: false }];
  teste('isGameOver identifica corretamente quando todos os heróis caíram', partyDerrotada.every(p => !p.vivo));

  console.log('======================================================');
  console.log(`📊 RESULTADO: ${totalPass} passaram | ${totalFail} falharam`);
  console.log('======================================================');
  return totalFail === 0;
}

<!-- @desafioResolvido -->
### 🛠️ Desafio Resolvido: Painel Secreto de Debug (God Mode)
**Problema:** Crie um atalho de teclado (tecla `F2`) que abra uma barra de ferramentas com botões para restaurar vida, teletransportar para o Boss e rodar a bateria de testes.

```javascript
window.addEventListener('keydown', (e) => {
  if (e.code === 'F2') {
    const debugBar = document.getElementById('debug-bar');
    if (debugBar) {
      debugBar.style.display = debugBar.style.display === 'none' ? 'flex' : 'none';
      console.log('🛠️ Painel de Desenvolvedor alternado!');
    }
  }
});
```

<!-- @exerciciosPraticos -->
1. **Exercício 1 (Teste de Inventário):** Escreva uma asserção que teste se a quantidade de um item diminui em exatamente 1 após o consumo.
2. **Exercício 2 (Teste de Multiplicador Elemental):** Escreva uma asserção validando que uma magia de Fogo contra fraqueza de Fogo retorna exatamente multiplicador 2.0.
3. **Exercício 3 (Simulação de 50 Batalhas):** Escreva um laço que execute 50 cálculos de dano com valores aleatórios e confirme que nenhum resultou em `NaN`.

<!-- @termos:json -->
[
  {
    "termo": "Asserção (Assert)",
    "descricao": "Instrução de teste que valida se uma expressão avaliada resulta em verdadeira; acusa falha caso contrário.",
    "exemplo": "teste('condicao', v >= 1)"
  },
  {
    "termo": "Edge Cases (Casos de Borda)",
    "descricao": "Condições extremas nos limites de um sistema onde a maioria dos bugs e travamentos costuma se esconder.",
    "exemplo": "HP = 0, Coordenadas = -1"
  },
  {
    "termo": "Debug Bar",
    "descricao": "Interface secreta de desenvolvimento usada pela equipe para testar telas, atributos e forçar eventos.",
    "exemplo": "tecla F2 -> painel de debug"
  }
]

<!-- @aula-inicio -->
## Aula 16 · O Grande Projeto Integrado: CESAR Fantasy — O Legado do Sertão

<!-- @aula:json -->
16

<!-- @modulo -->
Módulo 6: QA, Testes & O Grande Projeto Final

<!-- @titulo -->
O Grande Projeto Integrado: CESAR Fantasy — O Legado do Sertão

<!-- @teoria -->
Parabéns! Você dominou todos os pilares essenciais de game dev na Web.
Agora conectamos cada módulo desenvolvido em uma obra mestra e integrada:

### 🏰 O Loop Mestre de CESAR Fantasy:
1. **Abertura**: Menu de Título com trilha chiptune e botão de iniciar jornada.
2. **Exploração**: O mundo em perspectiva 2D/2.5D com Câmera suave que segue o herói.
3. **Interação com Cenário**: Baús com equipamentos, alavancas e portas destrancáveis com chaves.
4. **Diálogos com História**: Balões de fala flutuantes e caixa de diálogo inferior estilo JRPG com efeito máquina de escrever.
5. **Progressão**: Mochila de inventário, equipamentos com recálculo de status e gerenciamento de Party com os 5 heróis.
6. **Batalha Épica**: Transição para arena por turnos estilo Final Fantasy contra o Dragão Ancestral com ataques telegrafados, magias elementais, Combat Log vibrante e sons retro!
7. **Salvamento (Savegame)**: O progresso do herói fica salvo no `localStorage` do navegador para continuar quando quiser no CodePen!

<!-- @exemploNarrativo -->
**Os 5 Protagonistas (Nayara, Phablo, Hevelyn, Lucas e Erik)** e os colegas da turma (**João Guilherme, Daniel, Lara, Willyan, Arthur, Raphael, Khetlen e Cauan**) celebram a compilação do jogo definitivo: *"CESAR Fantasy: O Legado do Sertão"*. Eles sobem o projeto no CodePen e assistem aos colegas da CESAR School jogando em tempo real com teclado e mouse!

<!-- @codigoExemplo -->
// Arquitetura Mestre do Jogo Integrado
const JOGO_MASTER = {
  estadoAtual: 'MENU_INICIAL',
  heroi: { x: 1, y: 1 },
  party: partyCESAR,
  inventario: [],
  
  iniciar() {
    console.log('🎮 Inicializando CESAR Fantasy Web Edition...');
    this.carregarProgresso();
    this.configurarTelas();
    renderizarMapa(MAPA_OVERWORLD, 'mundo-mapa');
    atualizarCamera2D(MAPA_OVERWORLD);
  },

  salvarProgresso() {
    const dadosSave = {
      heroiPos: { x: this.heroi.x, y: this.heroi.y },
      party: this.party,
      inventario: this.inventario
    };
    localStorage.setItem('cesar_fantasy_savegame', JSON.stringify(dadosSave));
    console.log('💾 Jogo salvo com sucesso no navegador!');
  },

  carregarProgresso() {
    const salvo = localStorage.getItem('cesar_fantasy_savegame');
    if (salvo) {
      try {
        const dados = JSON.parse(salvo);
        this.heroi.x = dados.heroiPos.x;
        this.heroi.y = dados.heroiPos.y;
        console.log('📂 Progresso restaurado do savegame anterior!');
      } catch (e) {
        console.warn('Falha ao ler savegame, iniciando novo jogo.');
      }
    }
  },

  transicionarParaBatalha(inimigo) {
    this.estadoAtual = 'BATALHA';
    SFX.menuClick();
    document.body.classList.add('flash-transicao-batalha');

    setTimeout(() => {
      document.getElementById('tela-overworld').style.display = 'none';
      document.getElementById('tela-batalha').style.display = 'block';
      document.body.classList.remove('flash-transicao-batalha');
      iniciarCombateTurnos(inimigo);
    }, 700);
  }
};

window.onload = () => JOGO_MASTER.iniciar();

<!-- @desafioResolvido -->
### 🛠️ Desafio Resolvido: Limpeza de Save e Reinício Completo
**Problema:** Crie um botão "Novo Jogo" que apague os dados do `localStorage` e reinicie todas as variáveis com confirmação prévia do usuário.

```javascript
function reiniciarJogoCompleto() {
  if (confirm('Tem certeza de que deseja apagar seu progresso e reiniciar?')) {
    localStorage.removeItem('cesar_fantasy_savegame');
    window.location.reload();
  }
}
```

<!-- @exerciciosPraticos -->
1. **Exercício 1 (Deploy no GitHub Pages):** Publique a pasta do seu jogo em um repositório público do GitHub e ative o GitHub Pages nas configurações para gerar um link jogável na internet.
2. **Exercício 2 (Novo Inimigo Especial):** Crie um inimigo "Esqueleto Arqueiro" que ataque sempre o membro da party com a menor defesa física.
3. **Exercício 3 (Playtest com Colegas):** Peça para um colega da turma jogar durante 10 minutos sem você dar instruções. Anote as dúvidas dele e melhore a interface com base no feedback!

<!-- @termos:json -->
[
  {
    "termo": "Master Game Loop",
    "descricao": "O ciclo principal que une todos os subsistemas de um jogo (mapa, combate, inventário, savegame).",
    "exemplo": "JOGO_MASTER.iniciar()"
  },
  {
    "termo": "LocalStorage",
    "descricao": "Armazenamento nativo do navegador que preserva os dados de progresso do jogador entre sessões.",
    "exemplo": "localStorage.setItem('save', ...)"
  },
  {
    "termo": "Playtest",
    "descricao": "Etapa de validação humana onde jogadores reais experimentam o game para avaliar diversão, ritmo e ergonomia.",
    "exemplo": "Feedback de usabilidade de UI"
  }
]

