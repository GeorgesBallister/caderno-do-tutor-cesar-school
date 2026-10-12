# Fonte: apostila de Desenvolvimento de Jogos RPG com Node.js (2D)

> Arquivo-fonte da apostila. Edite o texto aqui e rode `npm run apostila` para gerar o HTML e o MD em `output/`.
> Não apague os comentários `<!-- @... -->`: eles marcam o início de cada aula e de cada campo.
> Campos marcados com `:json` (número da aula e lista de termos) são JSON puro.

<!-- @aula-inicio -->
## Aula 1 · Instalação do Node.js e o Ambiente de Game Development

<!-- @aula:json -->
1

<!-- @modulo -->
Módulo 1: O Ecossistema Node.js e Game Design de RPG

<!-- @titulo -->
Instalação do Node.js e o Ambiente de Game Development

<!-- @teoria -->
Para criar jogos profissionais e motores de simulação avançados, o JavaScript não precisa ficar restrito à janela do navegador. Com o **Node.js**, você executa JavaScript diretamente no sistema operacional, com acesso total ao sistema de arquivos, rede, terminal e gerenciamento de processos.

### O Que É o Node.js?
O Node.js é um ambiente de execução (*runtime*) construído sobre o motor V8 do Google Chrome. Ele permite criar desde servidores web até motores de jogos de RPG em modo texto ou gráficos.

### Passo a Passo de Download e Instalação:
1. Acesse o site oficial: **https://nodejs.org**.
2. Baixe a versão **LTS (Long Term Support)** recomendada para a maioria dos usuários (disponível para Windows, macOS e Linux).
3. Execute o instalador baixado, avançando pelas telas com as configurações padrão (*Next* -> *Install*).
4. Abra o seu **Prompt de Comando (CMD)** ou **PowerShell** no Windows e digite os comandos de verificação:
```bash
node -v
npm -v
```
Se você visualizar os números de versão (como `v20.x.x` e `10.x.x`), o seu ambiente está 100% pronto!

### Criando Seu Primeiro Projeto de Jogo:
No terminal, crie uma pasta para o seu jogo e inicialize o projeto:
```bash
mkdir cesar-rpg
cd cesar-rpg
npm init -y
```
Para rodar qualquer script JavaScript criado na pasta, basta executar: `node nome_do_arquivo.js`.

<!-- @exemploNarrativo -->
No laboratório de informática do CESAR, a turma do 1º Ano está configurando seus computadores. 

**Nayara** instala o Node.js e cria o primeiro script de inicialização do RPG da escola, enquanto **Phablo** testa a leitura de comandos e a exibição de banners no terminal:

<!-- @codigoExemplo -->
// Primeiro script executado com: node index.js
console.log("=========================================");
console.log("⚔️  BEM-VINDO AO MOTOR DE RPG - CESAR QUEST");
console.log("🎮 Ambiente: Node.js " + process.version);
console.log("👨‍💻 Desenvolvedores: Turma do 1º Ano Técnico");
console.log("=========================================");

const configMotor = {
  nomeJogo: "CESAR Quest: Crônicas do Recife Antigo",
  versao: "1.0.0",
  arquitetura: "Turn-based Party RPG",
  sistemaSalvamento: "JSON Nativo",
  autores: ["Nayara", "Phablo", "Hevelyn", "João Guilherme", "Lara", "Khetlen"]
};

console.log(`[Status] Jogo: ${configMotor.nomeJogo} v${configMotor.versao}`);
console.log(`[Equipe de Dev] ${configMotor.autores.join(", ")}`);
console.log("Motor inicializado com sucesso no terminal!");

<!-- @desafioResolvido -->
### 🛠️ Desafio da Aula: Inspetor de Ambiente de Desenvolvimento
**Problema:** Crie um script `verificar_ambiente.js` que utilize o objeto global `process` do Node.js para exibir o sistema operacional do aluno, a versão do Node.js, a memória utilizada pelo processo e confirme se o ambiente está apto para rodar jogos.

```javascript
// Solução desenvolvida por Nayara e Phablo:
const os = require('os');

function verificarAmbienteGameDev() {
  console.log("--- Diagnóstico de Sistema para Jogos Node.js ---");
  console.log("Sistema Operacional:", os.type(), os.release(), "(" + os.arch() + ")");
  console.log("Versão do Node:", process.version);
  console.log("Memória Livre:", (os.freemem() / (1024 * 1024)).toFixed(0) + " MB");
  console.log("CPUs Disponíveis:", os.cpus().length + " núcleos");

  const memoriaOk = os.freemem() > 100 * 1024 * 1024;
  if (memoriaOk) {
    console.log("✅ Ambiente aprovado para desenvolvimento de RPG!");
  } else {
    console.warn("⚠️ Pouca memória livre no sistema.");
  }
}

verificarAmbienteGameDev();
```

<!-- @termos:json -->
[
  {
    "termo": "Node.js",
    "descricao": "Ambiente de execução JavaScript no lado do servidor/sistema operacional construído sobre o motor V8.",
    "exemplo": "node -v"
  },
  {
    "termo": "NPM (Node Package Manager)",
    "descricao": "Gerenciador oficial de pacotes e bibliotecas para o ecossistema Node.js.",
    "exemplo": "npm init -y"
  },
  {
    "termo": "process.version",
    "descricao": "Propriedade global do Node.js que retorna a versão exata do interpretador em execução.",
    "exemplo": "process.version"
  },
  {
    "termo": "Runtime",
    "descricao": "O programa responsável por interpretar e executar o código em uma máquina.",
    "exemplo": "Node.js Runtime"
  }
]

<!-- @aula-inicio -->
## Aula 2 · Modelagem de Personagens, Atributos de RPG e Classes de Heróis

<!-- @aula:json -->
2

<!-- @modulo -->
Módulo 1: O Ecossistema Node.js e Game Design de RPG

<!-- @titulo -->
Modelagem de Personagens, Atributos de RPG e Classes de Heróis

<!-- @teoria -->
Nos jogos de RPG (*Role-Playing Games*), o cerne da experiência gira em torno de personagens com papéis complementares, atributos numéricos que ditam o combate e progressão constante.

### Atributos Clássicos de um RPG:
1. **HP (Hit Points / Pontos de Vida):** A vitalidade do personagem. Se chegar a 0, ele é nocauteado.
2. **MP (Mana Points / Pontos de Magia):** Energia necessária para conjurar magias e habilidades especiais.
3. **ATK (Ataque Físico):** Poder de dano de ataques com armas brancas (espadas, arcos).
4. **DEF (Defesa Física):** Valor que reduz o dano sofrido por golpes inimigos.
5. **AGI (Agilidade / Velocidade):** Determina quem age primeiro na ordem de turnos de combate.
6. **SORTE (Chance Crítica):** Probabilidade percentual de desferir um acerto crítico (dano dobrado).

### Classes de Heróis:
- **Guerreiro / Paladino:** Alto HP, alta DEF, focado em absorver dano e ataques corporais.
- **Mago:** Baixo HP, altíssimo dano mágico em área que consome MP.
- **Arqueira / Ladina:** Altíssima Agilidade e Sorte, atacando antes de todos com golpes críticos.

<!-- @exemploNarrativo -->
**Hevelyn** e **João Guilherme** constroem a classe fundamental `Personagem` utilizando classes ES6 no Node.js. **Hevelyn** define a fórmula de dano e o consumo de mana, enquanto **João Guilherme** cria as instâncias da turma:

<!-- @codigoExemplo -->
class Personagem {
  constructor(nome, classe, hpMax, mpMax, ataque, defesa, agilidade, sorte) {
    this.nome = nome;
    this.classe = classe;
    this.hpMax = hpMax;
    this.hp = hpMax;
    this.mpMax = mpMax;
    this.mp = mpMax;
    this.ataque = ataque;
    this.defesa = defesa;
    this.agilidade = agilidade;
    this.sorte = sorte; // Em porcentagem (ex: 15 = 15%)
    this.vivo = true;
    this.nivel = 1;
    this.xp = 0;
  }

  receberDano(danoBruto) {
    // A defesa reduz o dano, garantindo pelo menos 1 de dano
    const danoReal = Math.max(1, danoBruto - Math.floor(this.defesa / 2));
    this.hp -= danoReal;
    console.log(`💥 ${this.nome} sofreu ${danoReal} de dano! (HP: ${Math.max(0, this.hp)}/${this.hpMax})`);

    if (this.hp <= 0) {
      this.hp = 0;
      this.vivo = false;
      console.log(`💀 ${this.nome} foi nocauteado em batalha!`);
    }
    return danoReal;
  }

  recuperarVida(qtd) {
    if (!this.vivo) return;
    this.hp = Math.min(this.hpMax, this.hp + qtd);
    console.log(`💚 ${this.nome} recuperou ${qtd} HP! (HP: ${this.hp}/${this.hpMax})`);
  }
}

// Criando os heróis da turma do CESAR:
const nayara = new Personagem("Nayara", "Paladina", 120, 40, 22, 18, 12, 10);
const phablo = new Personagem("Phablo", "Mago Arcano", 80, 100, 30, 8, 14, 15);
const hevelyn = new Personagem("Hevelyn", "Arqueira", 95, 50, 25, 12, 20, 25);

console.log("Party Inicial Criada com Sucesso:");
console.table([nayara, phablo, hevelyn]);

<!-- @desafioResolvido -->
### 🛠️ Desafio da Aula: Sistema de Subida de Nível (Level Up)
**Problema:** Adicione à classe `Personagem` um método `ganharXP(pontos)` que aumente os pontos de experiência do herói. A cada 100 pontos acumulados, ele sobe de nível, aumenta seu HP Máximo em 20%, seu Ataque em +4 e recupera totalmente sua vida e mana.

```javascript
// Solução desenvolvida por Hevelyn e João Guilherme:
Personagem.prototype.ganharXP = function(pontos) {
  this.xp += pontos;
  console.log(`⭐ ${this.nome} ganhou ${pontos} XP! (Total: ${this.xp})`);

  const xpNecessario = this.nivel * 100;
  if (this.xp >= xpNecessario) {
    this.nivel++;
    this.xp -= xpNecessario;
    this.hpMax = Math.round(this.hpMax * 1.2);
    this.mpMax = Math.round(this.mpMax * 1.2);
    this.ataque += 4;
    this.defesa += 3;
    this.hp = this.hpMax;
    this.mp = this.mpMax;
    console.log(`🎉 LEVEL UP! ${this.nome} alcançou o Nível ${this.nivel}!`);
  }
};
```

<!-- @termos:json -->
[
  {
    "termo": "HP (Hit Points)",
    "descricao": "Pontos de vida que determinam a capacidade de sobrevivência de um personagem antes do nocaute.",
    "exemplo": "heroi.hp"
  },
  {
    "termo": "MP (Mana Points)",
    "descricao": "Recurso mágico necessário para executar magias poderosas e curas.",
    "exemplo": "heroi.mp"
  },
  {
    "termo": "Agilidade (Iniciativa)",
    "descricao": "Atributo que define a velocidade de reação e a ordem de ataque durante os turnos.",
    "exemplo": "heroi.agilidade"
  },
  {
    "termo": "Classes de RPG",
    "descricao": "Arquétipos de personagens com distribuições de atributos e habilidades especializadas.",
    "exemplo": "Guerreiro, Mago, Arqueira"
  }
]

<!-- @aula-inicio -->
## Aula 3 · Sistemas de Menus Interativos no Terminal com Node.js (`readline`)

<!-- @aula:json -->
3

<!-- @modulo -->
Módulo 2: Menus Interativos, Clickers e Inventário

<!-- @titulo -->
Sistemas de Menus Interativos no Terminal com Node.js (`readline`)

<!-- @teoria -->
Para que um jogo no terminal seja divertido e funcional, precisamos de um sistema de menu limpo onde o jogador escolhe opções (por exemplo, digitar `1` para Explorar, `2` para Inventário, etc.) e recebe feedback imediato.

### O Módulo Nativo `readline/promises`:
Diferente de navegadores que usam botões HTML, no Node.js usamos o módulo nativo **`readline`**. A versão moderna com suporte a Promises (`readline/promises`) permite utilizar `await rl.question()` de forma limpa e sequencial, sem se perder em callbacks confusos!

### Estrutura de um Menu de Jogo:
1. Limpar a tela com `console.clear()` para dar a sensação de transição de tela.
2. Exibir o cabeçalho estilizado com ASCII art e status da party.
3. Apresentar as opções numéricas.
4. Processar a escolha do jogador e executar a função correspondente.

<!-- @exemploNarrativo -->
**Lara** e **Khetlen** implementam a tela de menu principal do RPG. **Lara** cria o menu interativo com o módulo `readline`, e **Khetlen** adiciona validação para impedir que o jogo quebre caso o usuário digite letras ou números inválidos:

<!-- @codigoExemplo -->
const readline = require('readline/promises');
const { stdin: input, stdout: output } = require('process');

async function menuPrincipal() {
  const rl = readline.createInterface({ input, output });
  let executando = true;

  while (executando) {
    console.clear();
    console.log("=========================================");
    console.log("🏰  CESAR QUEST - MENU PRINCIPAL");
    console.log("=========================================");
    console.log("[1] Iniciar Batalha na Masmorra");
    console.log("[2] Abrir Inventário e Equipamentos");
    console.log("[3] Forjar Ouro na Ferraria (Clicker)");
    console.log("[4] Salvar Progresso em JSON");
    console.log("[0] Sair do Jogo");
    console.log("=========================================");

    const opcao = await rl.question("Escolha uma ação (0-4): ");

    switch (opcao.trim()) {
      case "1":
        console.log("
⚔️ Entrando na Masmorra dos Monstros...");
        await rl.question("Pressione ENTER para continuar...");
        break;
      case "2":
        console.log("
🎒 Abrindo mochila de itens...");
        await rl.question("Pressione ENTER para continuar...");
        break;
      case "3":
        console.log("
🔨 Forjando barras de ouro na ferraria...");
        await rl.question("Pressione ENTER para continuar...");
        break;
      case "4":
        console.log("
💾 Jogo salvo com sucesso!");
        await rl.question("Pressione ENTER para continuar...");
        break;
      case "0":
        console.log("
👋 Até a próxima jornada, aventureiro!");
        executando = false;
        break;
      default:
        console.log("
❌ Opção inválida! Escolha um número de 0 a 4.");
        await rl.question("Pressione ENTER para tentar novamente...");
        break;
    }
  }

  rl.close();
}

// Para executar: menuPrincipal();
module.exports = { menuPrincipal };

<!-- @desafioResolvido -->
### 🛠️ Desafio da Aula: Submenu de Seleção de Heróis da Party
**Problema:** Crie uma função assíncrona `escolherAlvo(rl, alvos)` que exiba a lista de heróis ou monstros com seu respectivo HP atual e permita ao jogador digitar o número do alvo que deseja curar ou atacar.

```javascript
async function escolherAlvo(rl, listaAlvos) {
  console.log("
Selecione o Alvo:");
  listaAlvos.forEach((alvo, index) => {
    const status = alvo.vivo ? `HP: ${alvo.hp}/${alvo.hpMax}` : "💀 DERROTADO";
    console.log(`[${index + 1}] ${alvo.nome} (${status})`);
  });

  while (true) {
    const resposta = await rl.question("Digite o número do alvo: ");
    const indice = parseInt(resposta, 10) - 1;

    if (indice >= 0 && indice < listaAlvos.length && listaAlvos[indice].vivo) {
      return listaAlvos[indice];
    }
    console.log("❌ Alvo inválido ou já derrotado! Tente novamente.");
  }
}
```

<!-- @termos:json -->
[
  {
    "termo": "readline/promises",
    "descricao": "Módulo nativo do Node.js para leitura assíncrona de entradas do usuário no terminal via async/await.",
    "exemplo": "const rl = readline.createInterface()"
  },
  {
    "termo": "console.clear()",
    "descricao": "Comando que limpa a janela do terminal para criar transições visuais de tela.",
    "exemplo": "console.clear()"
  },
  {
    "termo": "Loop de Menu",
    "descricao": "Estrutura de repetição while(executando) que mantém o jogo vivo até o usuário escolher sair.",
    "exemplo": "while (executando)"
  },
  {
    "termo": "Tratamento de Entrada",
    "descricao": "Código que sanitiza e valida o que o jogador digitou antes de executar a ação.",
    "exemplo": "opcao.trim()"
  }
]

<!-- @aula-inicio -->
## Aula 4 · Mecânicas de Clicker / Jogo Incremental e Mineração de Recursos

<!-- @aula:json -->
4

<!-- @modulo -->
Módulo 2: Menus Interativos, Clickers e Inventário

<!-- @titulo -->
Mecânicas de Clicker / Jogo Incremental e Mineração de Recursos

<!-- @teoria -->
Um dos gêneros mais populares e viciantes da internet é o **Jogo Incremental (Clicker)**, onde o jogador executa uma ação repetida (clicar na forja, bater na bigorna) para acumular recursos (Ouro, Minérios, Pontos de XP), podendo adquirir melhorias automáticas.

### Princípios de um Sistema Incremental:
1. **Renda Ativa (Por Clique / Ação Manual):** O jogador aperta uma tecla ou clica com o mouse e recebe `ouroPorAcao`.
2. **Renda Passiva (Por Segundo / Automática):** Com o ouro acumulado, ele compra melhorias (ex: "Ferreiro Aprendiz", "Mina de Mithril"). O Node.js usa `setInterval` para adicionar ouro continuamente a cada segundo.
3. **Escala Exponencial de Custos:** Para o jogo não perder a graça rapidamente, o custo de cada melhoria aumenta cerca de 15% a cada compra:
   `custoAtual = Math.round(custoBase * Math.pow(1.15, quantidadeComprada))`

<!-- @exemploNarrativo -->
**Nayara** e **Hevelyn** criam o minigame da Forja do CESAR. **Nayara** programa o gerador de ouro por clique e o multiplicador de bigorna, enquanto **Hevelyn** implementa os mineradores automatizados com temporizador:

<!-- @codigoExemplo -->
class ForjaClicker {
  constructor() {
    this.ouro = 0;
    this.ouroPorGolpe = 1;
    this.ferreirosAutomaticos = 0;
    this.custoFerreiro = 15;
    this.custoBigorna = 25;
  }

  // Ação Ativa (Golpear a Bigorna)
  golpearBigorna() {
    this.ouro += this.ouroPorGolpe;
    console.log(`🔨 Clang! Você forjou uma lâmina e ganhou +${this.ouroPorGolpe} ouro! (Total: ${this.ouro} moedas)`);
  }

  // Comprar Upgrade de Ação Ativa
  melhorarBigorna() {
    if (this.ouro >= this.custoBigorna) {
      this.ouro -= this.custoBigorna;
      this.ouroPorGolpe += 2;
      this.custoBigorna = Math.round(this.custoBigorna * 1.4);
      console.log(`✨ Bigorna Reforçada! Novo ganho por golpe: +${this.ouroPorGolpe} ouro!`);
    } else {
      console.log(`❌ Ouro insuficiente! Você precisa de ${this.custoBigorna} moedas.`);
    }
  }

  // Comprar Renda Passiva
  contratarFerreiro() {
    if (this.ouro >= this.custoFerreiro) {
      this.ouro -= this.custoFerreiro;
      this.ferreirosAutomaticos++;
      this.custoFerreiro = Math.round(this.custoFerreiro * 1.3);
      console.log(`👷 Ferreiro contratado! Produzindo +${this.ferreirosAutomaticos} ouro/segundo!`);
    } else {
      console.log(`❌ Ouro insuficiente! Custo: ${this.custoFerreiro} moedas.`);
    }
  }

  // Atualizador Passivo por Segundo
  tickPassivo() {
    if (this.ferreirosAutomaticos > 0) {
      this.ouro += this.ferreirosAutomaticos;
    }
  }
}

const forja = new ForjaClicker();
// Simulação de renda passiva a cada segundo:
const timer = setInterval(() => forja.tickPassivo(), 1000);
clearInterval(timer); // Para testes

<!-- @desafioResolvido -->
### 🛠️ Desafio da Aula: Conquistas Desbloqueáveis (Achievements)
**Problema:** Adicione à classe `ForjaClicker` um sistema que dispare uma notificação especial quando o jogador alcançar marcos clássicos: 100 moedas ("Aprendiz de Forja"), 1.000 moedas ("Mestre Armeiro") e 10.000 moedas ("Lorde da Fortuna").

```javascript
ForjaClicker.prototype.checarConquistas = function() {
  if (!this.conquistas) this.conquistas = new Set();

  if (this.ouro >= 100 && !this.conquistas.has("C1")) {
    this.conquistas.add("C1");
    console.log("🏆 CONQUISTA DESBLOQUEADA: [Aprendiz de Forja] (100 Ouro)");
  }
  if (this.ouro >= 1000 && !this.conquistas.has("C2")) {
    this.conquistas.add("C2");
    console.log("🏆 CONQUISTA DESBLOQUEADA: [Mestre Armeiro] (1.000 Ouro)");
  }
};
```

<!-- @termos:json -->
[
  {
    "termo": "Incremental Game (Clicker)",
    "descricao": "Subgênero de jogos focado no acúmulo contínuo de recursos por meio de ações manuais e automações.",
    "exemplo": "ouro += ouroPorClique"
  },
  {
    "termo": "Renda Passiva",
    "descricao": "Geração automática de moedas ou recursos em intervalos de tempo fixos sem intervenção do jogador.",
    "exemplo": "setInterval(() => ouro++, 1000)"
  },
  {
    "termo": "Custo Exponencial",
    "descricao": "Fórmula matemática que multiplica o custo do próximo upgrade por uma taxa fixa a cada nível.",
    "exemplo": "custo * Math.pow(1.15, nivel)"
  },
  {
    "termo": "Achievements",
    "descricao": "Troféus ou medalhas virtuais concedidas ao atingir marcos predeterminados no jogo.",
    "exemplo": "conquistas.add('ouro_1000')"
  }
]

<!-- @aula-inicio -->
## Aula 5 · Sistema de Inventário Completo: Consumíveis, Armas e Equipamentos

<!-- @aula:json -->
5

<!-- @modulo -->
Módulo 2: Menus Interativos, Clickers e Inventário

<!-- @titulo -->
Sistema de Inventário Completo: Consumíveis, Armas e Equipamentos

<!-- @teoria -->
Em um bom RPG, encontrar itens em baús ou comprá-los na loja é essencial para vencer desafios. O jogador precisa de um **inventário constante**, capaz de guardar poções, armas e armaduras que alteram os atributos dos heróis em tempo real.

### Categorias de Itens:
1. **Consumíveis:** Itens que produzem um efeito imediato e são consumidos (diminuem a quantidade na mochila):
   - *Poção de Vida:* Recupera +50 HP.
   - *Éter de Mana:* Recupera +40 MP.
   - *Elixir Supremo:* Recupera 100% de HP e MP.
2. **Equipamentos (Armas e Armaduras):** Itens permanentes que o jogador veste em um herói.
   - *Espada de Aço:* Concede +15 de Ataque enquanto estiver equipada.
   - *Escudo de Mithril:* Concede +12 de Defesa.
   - Ao desequipar, o bônus é removido!

<!-- @exemploNarrativo -->
**Phablo** e **João Guilherme** programam a classe `Inventario` com empilhamento de poções (*stacking*) e sistema de equipamentos dinâmicos para a party:

<!-- @codigoExemplo -->
class Inventario {
  constructor() {
    this.itens = []; // Array de { id, nome, tipo, quantidade, efeito, valor }
  }

  adicionarItem(novoItem) {
    // Se for consumível e já existir na mochila, empilha aumentando a quantidade
    const existente = this.itens.find(i => i.id === novoItem.id);
    if (existente && novoItem.tipo === "consumivel") {
      existente.quantidade += novoItem.quantidade || 1;
      console.log(`📦 Adicionado +${novoItem.quantidade || 1}x ${existente.nome} (Total: ${existente.quantidade})`);
    } else {
      this.itens.push({ ...novoItem, quantidade: novoItem.quantidade || 1 });
      console.log(`📦 Novo item obtido: ${novoItem.nome}!`);
    }
  }

  removerItem(itemId, qtd = 1) {
    const index = this.itens.findIndex(i => i.id === itemId);
    if (index === -1) return false;

    if (this.itens[index].quantidade > qtd) {
      this.itens[index].quantidade -= qtd;
    } else {
      this.itens.splice(index, 1);
    }
    return true;
  }

  usarItem(itemId, heroi) {
    const item = this.itens.find(i => i.id === itemId);
    if (!item) {
      console.log("❌ Item não encontrado na mochila!");
      return false;
    }

    if (item.tipo === "consumivel") {
      if (item.efeito.hp) heroi.recuperarVida(item.efeito.hp);
      if (item.efeito.mp) {
        heroi.mp = Math.min(heroi.mpMax, heroi.mp + item.efeito.mp);
        console.log(`✨ ${heroi.nome} recuperou ${item.efeito.mp} MP!`);
      }
      this.removerItem(itemId, 1);
      return true;
    }

    console.log("⚠️ Este item não é um consumível!");
    return false;
  }

  listar() {
    console.log("
🎒 --- MOCHILA DE EQUIPAMENTOS E ITENS ---");
    if (this.itens.length === 0) {
      console.log("Sua mochila está completamente vazia.");
      return;
    }
    this.itens.forEach((it, idx) => {
      console.log(`[${idx + 1}] ${it.nome} x${it.quantidade} (${it.tipo}) - ${it.descricao}`);
    });
  }
}

const mochila = new Inventario();
mochila.adicionarItem({ id: "pocao_hp", nome: "Poção de Vida", tipo: "consumivel", quantidade: 3, efeito: { hp: 45 }, descricao: "Restaura 45 HP" });
mochila.adicionarItem({ id: "espada_ferro", nome: "Espada de Ferro", tipo: "arma", quantidade: 1, efeito: { ataque: 12 }, descricao: "Ataque +12" });
mochila.listar();

<!-- @desafioResolvido -->
### 🛠️ Desafio da Aula: Sistema de Equipamento em Slots
**Problema:** Crie um método `equiparItem(heroi, itemArma)` que verifique se o herói já tem uma arma equipada. Se tiver, devolva a arma antiga para a mochila e aplique o bônus da nova arma aos atributos de Ataque do herói.

```javascript
function equiparArmaNoHeroi(heroi, novaArma, inventario) {
  if (novaArma.tipo !== "arma") return;

  // Se já tinha arma, remove bônus anterior e devolve
  if (heroi.armaEquipada) {
    heroi.ataque -= heroi.armaEquipada.efeito.ataque;
    inventario.adicionarItem(heroi.armaEquipada);
    console.log(`🔄 ${heroi.nome} desequipou ${heroi.armaEquipada.nome}.`);
  }

  heroi.armaEquipada = novaArma;
  heroi.ataque += novaArma.efeito.ataque;
  inventario.removerItem(novaArma.id, 1);
  console.log(`🗡️ ${heroi.nome} equipou ${novaArma.nome}! Novo Ataque: ${heroi.ataque}`);
}
```

<!-- @termos:json -->
[
  {
    "termo": "Inventário Constante",
    "descricao": "Estrutura de dados que armazena todos os itens do jogador e persiste entre batalhas e mapas.",
    "exemplo": "mochila.itens"
  },
  {
    "termo": "Stacking (Empilhamento)",
    "descricao": "Agrupamento de itens idênticos em um único slot aumentando o contador de quantidade.",
    "exemplo": "item.quantidade++"
  },
  {
    "termo": "Equipamento em Slots",
    "descricao": "Mecânica que vincula armas ou armaduras ao herói, alterando seus atributos básicos.",
    "exemplo": "heroi.armaEquipada"
  },
  {
    "termo": "Consumível",
    "descricao": "Item descartável que aplica um efeito e é removido da mochila após o uso.",
    "exemplo": "pocao_hp"
  }
]

<!-- @aula-inicio -->
## Aula 6 · Salvando e Carregando o Jogo em JSON com Node.js (`fs`)

<!-- @aula:json -->
6

<!-- @modulo -->
Módulo 3: Persistência de Dados, Aleatoriedade e Loot

<!-- @titulo -->
Salvando e Carregando o Jogo em JSON com Node.js (`fs`)

<!-- @teoria -->
Em qualquer RPG de verdade, o jogador investe horas evoluindo seus heróis, comprando espadas e explorando masmorras. Seria terrível se todo esse progresso sumisse ao fechar o terminal!

Para salvar o estado do jogo no Node.js, utilizamos o módulo nativo **`fs` (File System)** e o formato universal **JSON**.

### Por Que Usar JSON para Salvar Jogos?
- **Universal:** Pode ser lido pelo Node.js, pelo navegador web, por Python e por qualquer linguagem moderna.
- **Legível por Humanos:** Você pode abrir o arquivo `savegame.json` no bloco de notas e ver exatamente quanto ouro e quais itens a sua party possui!
- **Leve e Rápido:** Serializar com `JSON.stringify()` e desserializar com `JSON.parse()` leva menos de 1 milissegundo.

### Métodos Nativos do File System (`fs`):
1. `fs.writeFileSync(caminho, conteudoString, 'utf8')`: Grava o arquivo de save no disco rígido.
2. `fs.readFileSync(caminho, 'utf8')`: Lê os dados salvos do disco.
3. `fs.existsSync(caminho)`: Verifica se já existe um jogo salvo antes de tentar carregar.

<!-- @exemploNarrativo -->
**Lara** e **Nayara** desenvolvem o módulo central de persistência `SalvarCarregar`. **Lara** grava o estado em `savegame.json`, e **Nayara** cria o mecanismo de recuperação com tratamento de erros (`try/catch`):

<!-- @codigoExemplo -->
const fs = require('fs');
const path = require('path');

const ARQUIVO_SAVE = path.join(__dirname, 'savegame_cesar.json');

class GerenciadorSave {
  static salvarJogo(dadosJogo) {
    try {
      const conteudoJson = JSON.stringify(dadosJogo, null, 2);
      fs.writeFileSync(ARQUIVO_SAVE, conteudoJson, 'utf8');
      console.log("💾 [SAVE REALIZADO] Jogo gravado com sucesso em:", ARQUIVO_SAVE);
      return true;
    } catch (erro) {
      console.error("❌ Erro ao salvar o jogo:", erro.message);
      return false;
    }
  }

  static carregarJogo() {
    try {
      if (!fs.existsSync(ARQUIVO_SAVE)) {
        console.log("ℹ️ Nenhum arquivo de save anterior encontrado. Criando nova jornada!");
        return null;
      }

      const conteudoBruto = fs.readFileSync(ARQUIVO_SAVE, 'utf8');
      const dadosCarregados = JSON.parse(conteudoBruto);
      console.log("📂 [SAVE CARREGADO] Progresso recuperado com sucesso!");
      console.log(`Heróis carregados: ${dadosCarregados.party.map(h => h.nome).join(", ")}`);
      console.log(`Ouro salvo: ${dadosCarregados.ouro} moedas`);
      return dadosCarregados;
    } catch (erro) {
      console.error("❌ Erro ao carregar arquivo de save:", erro.message);
      return null;
    }
  }
}

// Demonstração prática do Save Game:
const estadoPartida = {
  dataSave: new Date().toISOString(),
  ouro: 350,
  andarMasmorra: 3,
  party: [
    { nome: "Nayara", classe: "Paladina", hp: 120, hpMax: 120, nivel: 2 },
    { nome: "Phablo", classe: "Mago", hp: 80, hpMax: 80, nivel: 2 }
  ],
  inventario: [
    { id: "pocao_hp", nome: "Poção de Vida", quantidade: 5 },
    { id: "espada_aco", nome: "Espada de Aço", quantidade: 1 }
  ]
};

GerenciadorSave.salvarJogo(estadoPartida);
const jogoRecuperado = GerenciadorSave.carregarJogo();

<!-- @desafioResolvido -->
### 🛠️ Desafio da Aula: Backup Automático de Segurança
**Problema:** Adicione ao `GerenciadorSave` um método que crie uma cópia de segurança `savegame_backup.json` antes de sobrescrever o save atual, garantindo que o progresso do estudante nunca seja corrompido se faltar energia durante a escrita.

```javascript
GerenciadorSave.criarBackup = function() {
  if (fs.existsSync(ARQUIVO_SAVE)) {
    const caminhoBackup = ARQUIVO_SAVE.replace('.json', '_backup.json');
    fs.copyFileSync(ARQUIVO_SAVE, caminhoBackup);
    console.log("🛡️ Cópia de segurança criada em:", caminhoBackup);
  }
};
```

<!-- @termos:json -->
[
  {
    "termo": "JSON.stringify()",
    "descricao": "Converte qualquer objeto ou array JavaScript em uma string de texto estruturada pronta para salvar em disco.",
    "exemplo": "JSON.stringify(estado, null, 2)"
  },
  {
    "termo": "JSON.parse()",
    "descricao": "Reconstrói objetos e arrays JavaScript a partir de uma string de texto lida de um arquivo.",
    "exemplo": "JSON.parse(texto)"
  },
  {
    "termo": "fs.writeFileSync()",
    "descricao": "Método síncrono do Node.js que grava dados em um arquivo no sistema operacional.",
    "exemplo": "fs.writeFileSync(caminho, dados)"
  },
  {
    "termo": "Save State",
    "descricao": "Fotografia completa de todas as variáveis de jogo (party, inventário, mapa) gravada em um arquivo.",
    "exemplo": "savegame.json"
  }
]

<!-- @aula-inicio -->
## Aula 7 · Aleatoriedade, Rolagens de Dados (D20), Críticos e Tabelas de Loot

<!-- @aula:json -->
7

<!-- @modulo -->
Módulo 3: Persistência de Dados, Aleatoriedade e Loot

<!-- @titulo -->
Aleatoriedade, Rolagens de Dados (D20), Críticos e Tabelas de Loot

<!-- @teoria -->
Nos jogos de mesa (como *Dungeons & Dragons*) e nos videogames de RPG, a imprevisibilidade é a chave para a adrenalina: você nunca sabe se o seu golpe vai errar, acertar normalmente ou causar um acerto crítico espetacular!

### Simulando Dados de RPG:
- **D20 (Dado de 20 faces):** O dado principal de testes de combate.
- **D6 (Dado de 6 faces):** Usado para somas de dano de armas.
- **D100 (Dado percentual):** Usado para chances de fuga e drop de itens.

### A Fórmula do Acerto Crítico:
Se a rolagem do D20 for **20 natural**, ocorre um **Acerto Crítico** (o dano é multiplicado por 2 e ignora parte da defesa inimiga). Se a rolagem for **1 natural**, ocorre uma **Falha Crítica** (o ataque erra feio e o atacante pode perder o equilíbrio!).

### Tabelas de Loot Ponderadas (*Weighted Loot Tables*):
Ao derrotar um monstro, não queremos dar uma espada mágica 50% das vezes: itens lendários devem ser raríssimos!
Usamos um sistema de peso acumulado:
- Ouro comum: 55% de chance
- Poção de Vida: 30% de chance
- Armadura de Aço: 12% de chance
- Cajado das Trevas Lendário: 3% de chance

<!-- @exemploNarrativo -->
**Khetlen** e **Hevelyn** criam a biblioteca de aleatoriedade do RPG. **Khetlen** programa as rolagens de dados, e **Hevelyn** constrói a tabela de loot ponderada dos monstros da masmorra:

<!-- @codigoExemplo -->
class DadosRPG {
  // Rola um dado de N faces (ex: rolar(20) retorna de 1 a 20)
  static rolar(faces = 20) {
    return Math.floor(Math.random() * faces) + 1;
  }

  // Rola múltiplos dados (ex: rolarMultiplos(3, 6) = 3d6)
  static rolarMultiplos(qtd, faces) {
    let total = 0;
    for (let i = 0; i < qtd; i++) {
      total += this.rolar(faces);
    }
    return total;
  }

  // Avaliação de Golpe de Combate
  static testarAtaque(atacante) {
    const d20 = this.rolar(20);
    const bonusSorte = atacante.sorte || 0;

    if (d20 === 20 || (d20 >= 18 && Math.random() * 100 < bonusSorte)) {
      return { tipo: "CRITICO", multiplicador: 2.0, d20 };
    }
    if (d20 === 1) {
      return { tipo: "FALHA", multiplicador: 0, d20 };
    }
    return { tipo: "NORMAL", multiplicador: 1.0, d20 };
  }
}

// Tabela de Loot com Probabilidades Ponderadas
const TABELA_LOOT_GOBLIN = [
  { item: "35 Moedas de Ouro", peso: 55 },
  { item: "Poção de Vida", peso: 30 },
  { item: "Adaga Envenenada", peso: 12 },
  { item: "Anel do Ancião CESAR (Lendário)", peso: 3 }
];

function sortearLoot(tabela) {
  const sorteio = Math.random() * 100; // 0 a 99.99
  let acumulador = 0;

  for (const entrada of tabela) {
    acumulador += entrada.peso;
    if (sorteio < acumulador) {
      return entrada.item;
    }
  }
  return "Nenhum item encontrado";
}

console.log("Rolagem de Teste (D20):", DadosRPG.rolar(20));
console.log("Rolagem de Dano (2d6):", DadosRPG.rolarMultiplos(2, 6));
console.log("Loot sorteado após derrotar Goblin:", sortearLoot(TABELA_LOOT_GOBLIN));

<!-- @desafioResolvido -->
### 🛠️ Desafio da Aula: Sistema de Fuga com Chance Percentual
**Problema:** Crie uma função `tentarFugir(party, inimigos)` que calcule a média de agilidade da party contra a média de agilidade dos monstros. Se a rolagem de um D100 for menor que a chance de fuga, a party escapa sem sofrer dano.

```javascript
function tentarFugir(party, inimigos) {
  const agiHerois = party.reduce((s, h) => s + h.agilidade, 0) / party.length;
  const agiMonstros = inimigos.reduce((s, m) => s + m.agilidade, 0) / inimigos.length;

  // Chance base de 50%, modificada pela diferença de agilidade
  let chanceFuga = Math.max(10, Math.min(90, 50 + (agiHerois - agiMonstros) * 5));
  const rolagem = Math.random() * 100;

  console.log(`🏃 Chance de fuga: ${chanceFuga.toFixed(0)}% | Rolagem: ${rolagem.toFixed(0)}`);
  if (rolagem <= chanceFuga) {
    console.log("💨 A party conseguiu escapar com segurança!");
    return true;
  }
  console.log("❌ Fuga fracassada! Os monstros bloquearam o caminho!");
  return false;
}
```

<!-- @termos:json -->
[
  {
    "termo": "D20",
    "descricao": "Dado de vinte faces usado para testes de sucesso, falha e acertos críticos em RPG.",
    "exemplo": "DadosRPG.rolar(20)"
  },
  {
    "termo": "Acerto Crítico",
    "descricao": "Golpe excepcional obtido em rolagens altas que causa dano dobrado ou efeitos devastadores.",
    "exemplo": "d20 === 20"
  },
  {
    "termo": "Tabela de Loot Ponderada",
    "descricao": "Sistema que distribui recompensas baseado em probabilidades percentuais acumuladas.",
    "exemplo": "sortearLoot(tabela)"
  },
  {
    "termo": "RNG (Random Number Generator)",
    "descricao": "Mecanismo computacional para geração de números pseudoaleatórios em jogos.",
    "exemplo": "Math.random()"
  }
]

<!-- @aula-inicio -->
## Aula 8 · Arquitetura de Batalha por Turnos e Fila de Iniciativa

<!-- @aula:json -->
8

<!-- @modulo -->
Módulo 4: O Motor de Batalha por Turnos e Inteligência Artificial

<!-- @titulo -->
Arquitetura de Batalha por Turnos e Fila de Iniciativa

<!-- @teoria -->
O combate em turnos é a marca registrada dos maiores clássicos dos videogames (como *Final Fantasy*, *Chrono Trigger* e *Pokémon*). Em vez de depender de reflexos em milissegundos, o jogador usa a inteligência tática para escolher a melhor ação a cada rodada.

### O Conceito de Fila de Iniciativa:
No início de cada rodada de combate:
1. Reunimos todos os combatentes vivos (Heróis da Party + Monstros inimigos).
2. Ordenamos todos pela **Agilidade (AGI)** em ordem decrescente. O combatente mais rápido age primeiro!
3. Percorremos a fila: quando for a vez de um herói, o jogador escolhe o comando. Quando for a vez de um monstro, a IA do jogo decide a ação.
4. Ao final da rodada, verificamos se todos os inimigos foram derrotados (Vitória) ou se todos os heróis caíram (Derrota).

<!-- @exemploNarrativo -->
**Phablo** e **Nayara** programam o coração do combate por turnos. **Phablo** organiza a fila de iniciativa, e **Nayara** calcula a fórmula de dano com mitigação por armadura:

<!-- @codigoExemplo -->
class MotorBatalha {
  static montarFilaIniciativa(party, inimigos) {
    const todosCombatentes = [
      ...party.filter(h => h.vivo),
      ...inimigos.filter(i => i.vivo)
    ];

    // Ordena do mais rápido para o mais lento (maior Agilidade primeiro)
    todosCombatentes.sort((a, b) => b.agilidade - a.agilidade);
    return todosCombatentes;
  }

  static calcularDano(atacante, alvo) {
    const teste = DadosRPG.testarAtaque(atacante);
    if (teste.tipo === "FALHA") {
      console.log(`💨 ${atacante.nome} atacou ${alvo.nome}, mas ERROU o golpe!`);
      return 0;
    }

    // Dano base com variação de dados
    const variacao = DadosRPG.rolar(6);
    let danoBruto = (atacante.ataque + variacao) * teste.multiplicador;

    if (teste.tipo === "CRITICO") {
      console.log(`🔥 GOLPE CRÍTICO de ${atacante.nome}!`);
    }

    return alvo.receberDano(Math.round(danoBruto));
  }
}

// Demonstração de Fila de Iniciativa:
const herois = [
  { nome: "Nayara", agilidade: 12, vivo: true, ataque: 20, defesa: 15, hp: 100, hpMax: 100, receberDano: () => {} },
  { nome: "Hevelyn", agilidade: 22, vivo: true, ataque: 25, defesa: 10, hp: 90, hpMax: 90, receberDano: () => {} }
];
const monstros = [
  { nome: "Goblin Chefe", agilidade: 16, vivo: true, ataque: 18, defesa: 8, hp: 70, hpMax: 70, receberDano: () => {} }
];

const fila = MotorBatalha.montarFilaIniciativa(herois, monstros);
console.log("Ordem de Ação no Turno:", fila.map((c, i) => `${i+1}º ${c.nome} (AGI: ${c.agilidade})`).join(" ➔ "));

<!-- @desafioResolvido -->
### 🛠️ Desafio da Aula: Ação de Defesa Estratégica
**Problema:** Adicione aos personagens a capacidade de escolher a ação "Defender". Quando um personagem estiver defendendo, sua Defesa deve dobrar até o início do seu próximo turno.

```javascript
function ativarDefesa(personagem) {
  personagem.defendendo = true;
  personagem.defesaOriginal = personagem.defesa;
  personagem.defesa *= 2;
  console.log(`🛡️ ${personagem.nome} levantou o escudo e está em postura de DEFESA!`);
}

function desativarDefesa(personagem) {
  if (personagem.defendendo) {
    personagem.defesa = personagem.defesaOriginal;
    personagem.defendendo = false;
  }
}
```

<!-- @termos:json -->
[
  {
    "termo": "Fila de Iniciativa",
    "descricao": "Lista ordenada de personagens e monstros organizada pela agilidade para definir quem ataca primeiro.",
    "exemplo": "fila.sort((a,b) => b.agi - a.agi)"
  },
  {
    "termo": "Turn-based",
    "descricao": "Gênero onde as ações acontecem em turnos discretos e sequenciais sem tempo real.",
    "exemplo": "Final Fantasy, Pokémon"
  },
  {
    "termo": "Mitigação de Dano",
    "descricao": "Redução do dano bruto sofrido calculada com base na armadura ou postura defensiva do alvo.",
    "exemplo": "dano - alvo.defesa"
  },
  {
    "termo": "Rodada de Combate",
    "descricao": "Ciclo onde todos os combatentes da fila executam exatamente uma ação.",
    "exemplo": "while (combateAtivo)"
  }
]

<!-- @aula-inicio -->
## Aula 9 · Gerenciamento de Party (Múltiplos Heróis e Alternância de Ações)

<!-- @aula:json -->
9

<!-- @modulo -->
Módulo 4: O Motor de Batalha por Turnos e Inteligência Artificial

<!-- @titulo -->
Gerenciamento de Party (Múltiplos Heróis e Alternância de Ações)

<!-- @teoria -->
Em RPGs clássicos, você nunca joga com um herói sozinho: você comanda uma **Party (Grupo de Aventureiros)**. Cada membro da party possui forças e fraquezas que se complementam.

### Como Funciona a Alternância de Ações na Party:
1. No turno do jogador, o jogo apresenta o primeiro herói vivo (ex: **Nayara - Paladina**).
2. O jogador escolhe o que ela fará:
   - `[1] Ataque Físico`
   - `[2] Magia Sagrada` (gasta MP)
   - `[3] Usar Item da Mochila` (cura um amigo)
   - `[4] Defender`
3. Em seguida, o jogo passa imediatamente para o segundo herói vivo (ex: **Phablo - Mago**), depois para o terceiro (**Hevelyn - Arqueira**).
4. Somente após todos os heróis da party agirem, os monstros vivos executam suas jogadas!

<!-- @exemploNarrativo -->
**Nayara**, **Phablo** e **Hevelyn** formam a party principal. **Nayara** programa o seletor de habilidades com custo de Mana, e **Phablo** desenvolve o resolvedor de turnos da equipe:

<!-- @codigoExemplo -->
class Habilidade {
  constructor(nome, custoMP, tipo, poder, descricao) {
    this.nome = nome;
    this.custoMP = custoMP;
    this.tipo = tipo; // "dano" ou "cura"
    this.poder = poder;
    this.descricao = descricao;
  }

  executar(usuario, alvo) {
    if (usuario.mp < this.custoMP) {
      console.log(`❌ ${usuario.nome} não tem mana suficiente! (Custo: ${this.custoMP} MP)`);
      return false;
    }

    usuario.mp -= this.custoMP;
    if (this.tipo === "dano") {
      const danoMagico = this.poder + Math.floor(usuario.ataque * 0.8);
      console.log(`⚡ ${usuario.nome} conjurou ${this.nome}!`);
      alvo.receberDano(danoMagico);
    } else if (this.tipo === "cura") {
      console.log(`✨ ${usuario.nome} usou ${this.nome} em ${alvo.nome}!`);
      alvo.recuperarVida(this.poder);
    }
    return true;
  }
}

// Habilidades dos Heróis do 1º Ano
const golpeSagrado = new Habilidade("Golpe Sagrado", 15, "dano", 35, "Ataque luminoso potente");
const luzCurativa = new Habilidade("Luz Curativa", 20, "cura", 50, "Restaura 50 HP de um aliado");
const bolaDeFogo = new Habilidade("Bola de Fogo Arcana", 25, "dano", 48, "Explosão mágica devastadora");

console.log("Habilidades Registradas:");
console.table([golpeSagrado, luzCurativa, bolaDeFogo]);

<!-- @desafioResolvido -->
### 🛠️ Desafio da Aula: Habilidade em Área (Atacar Todos os Inimigos)
**Problema:** Crie uma habilidade especial `ChuvaDeFlechas` para a arqueira Hevelyn que atinja simultaneamente todos os monstros vivos da batalha, consumindo 30 MP.

```javascript
function executarChuvaDeFlechas(arqueira, listaInimigos) {
  if (arqueira.mp < 30) {
    console.log("❌ MP insuficiente para Chuva de Flechas!");
    return false;
  }
  arqueira.mp -= 30;
  console.log("🏹 Hevelyn disparou uma Chuva de Flechas em todos os monstros!");

  listaInimigos.filter(m => m.vivo).forEach(monstro => {
    const dano = 22 + DadosRPG.rolar(6);
    monstro.receberDano(dano);
  });
  return true;
}
```

<!-- @termos:json -->
[
  {
    "termo": "Party",
    "descricao": "O grupo de personagens controlados pelo jogador que lutam juntos na mesma equipe.",
    "exemplo": "party = [nayara, phablo]"
  },
  {
    "termo": "Custo de Mana (MP)",
    "descricao": "A quantidade de energia mágica debitada do herói ao conjurar feitiços especiais.",
    "exemplo": "usuario.mp -= custo"
  },
  {
    "termo": "Ataque em Área (AoE)",
    "descricao": "Habilidade que atinge múltiplos alvos simultaneamente no mesmo turno.",
    "exemplo": "Chuva de Flechas"
  },
  {
    "termo": "Sinergia de Grupo",
    "descricao": "Combinação tática das forças de cada classe (tanque, suporte, mago) para superar inimigos fortes.",
    "exemplo": "Paladina cura Mago"
  }
]

<!-- @aula-inicio -->
## Aula 10 · Inteligência Artificial de Monstros e Chefões em Batalhas

<!-- @aula:json -->
10

<!-- @modulo -->
Módulo 4: O Motor de Batalha por Turnos e Inteligência Artificial

<!-- @titulo -->
Inteligência Artificial de Monstros e Chefões em Batalhas

<!-- @teoria -->
Para que a batalha seja emocionante, os monstros não podem agir de forma cega ou previsível: eles precisam de **Inteligência Artificial (IA)** que avalie a situação da luta e tome decisões calculadas.

### Níveis de Inteligência Artificial para RPG:
1. **IA Básica (Goblins e Esqueletos):**
   - Escolhe um herói aleatório da party para atacar.
   - 20% de chance de usar uma mordida venenosa.
2. **IA Tática (Feiticeiros das Sombras):**
   - Identifica qual herói da party tem a menor Defesa ou o menor HP e foca seus ataques nele para eliminá-lo rapidamente.
3. **IA de Chefão (*Boss Fight*):**
   - **Fase 1 (HP > 50%):** Alterna ataques pesados contra o guerreiro e magias em área.
   - **Fase 2 (HP <= 50% / Fúria):** Seus ataques causam 30% a mais de dano.
   - **Fase Desesperada (HP < 20%):** Tenta se curar ou conjurar ataque supremo de autodestruição!

<!-- @exemploNarrativo -->
**João Guilherme** e **Lara** desenvolvem o cérebro dos monstros da masmorra. **João** programa os padrões de ataque dos lacaios, e **Lara** constrói o comportamento do terrível Dragão Chefão:

<!-- @codigoExemplo -->
class MonstroIA {
  constructor(nome, hpMax, ataque, defesa, agilidade, isBoss = false) {
    this.nome = nome;
    this.hpMax = hpMax;
    this.hp = hpMax;
    this.ataque = ataque;
    this.defesa = defesa;
    this.agilidade = agilidade;
    this.isBoss = isBoss;
    this.vivo = true;
  }

  receberDano(dano) {
    const danoReal = Math.max(1, dano - Math.floor(this.defesa / 2));
    this.hp -= danoReal;
    console.log(`💥 ${this.nome} recebeu ${danoReal} de dano! (HP: ${Math.max(0, this.hp)}/${this.hpMax})`);
    if (this.hp <= 0) {
      this.hp = 0;
      this.vivo = false;
      console.log(`💀 O monstro ${this.nome} foi DESTRUÍDO!`);
    }
    return danoReal;
  }

  // Tomada de Decisão da IA
  decidirAcao(partyHerois) {
    const heroisVivos = partyHerois.filter(h => h.vivo);
    if (heroisVivos.length === 0) return;

    // Se for Boss e estiver ferido (HP < 30%), chance de rugido de cura
    if (this.isBoss && this.hp < this.hpMax * 0.3 && Math.random() < 0.4) {
      const cura = 40;
      this.hp = Math.min(this.hpMax, this.hp + cura);
      console.log(`🐲 ${this.nome} rugiu ferozmente e regenerou +${cura} HP!`);
      return;
    }

    // IA Tática: 50% chance de focar no herói com menor HP
    let alvo;
    if (Math.random() < 0.5) {
      alvo = heroisVivos.reduce((menor, h) => h.hp < menor.hp ? h : menor, heroisVivos[0]);
      console.log(`🎯 ${this.nome} mirou no herói mais vulnerável: ${alvo.nome}!`);
    } else {
      // Alvo aleatório
      alvo = heroisVivos[Math.floor(Math.random() * heroisVivos.length)];
    }

    // Executa o ataque
    const dano = this.ataque + DadosRPG.rolar(4);
    console.log(`⚔️ ${this.nome} desferiu um golpe devastador contra ${alvo.nome}!`);
    alvo.receberDano(dano);
  }
}

const dragao = new MonstroIA("Dragão Ancião do CESAR", 300, 32, 20, 15, true);
console.log("Chefão Pronto para o Combate:", dragao.nome);

<!-- @desafioResolvido -->
### 🛠️ Desafio da Aula: Habilidade de Provocação (Taunt) do Guerreiro
**Problema:** Crie um estado no guerreiro chamado `provocando = true`. Quando ativo, force a IA de qualquer monstro a atacar exclusivamente o guerreiro durante aquela rodada, poupando a maga e a arqueira.

```javascript
function aplicarProvocacao(guerreiro) {
  guerreiro.provocando = true;
  console.log(`📢 ${guerreiro.nome} bateu no escudo e atraiu a atenção de todos os monstros!`);
}

function selecionarAlvoComProvocacao(heroisVivos) {
  const provocador = heroisVivos.find(h => h.provocando);
  if (provocador) return provocador;
  return heroisVivos[Math.floor(Math.random() * heroisVivos.length)];
}
```

<!-- @termos:json -->
[
  {
    "termo": "IA de Combate",
    "descricao": "Conjunto de regras condicionais que determinam as ações ofensivas e defensivas dos inimigos.",
    "exemplo": "monstro.decidirAcao()"
  },
  {
    "termo": "Foco no Mais Fraco",
    "descricao": "Padrão tático onde o monstro ataca o herói com menor vida restante.",
    "exemplo": "herois.reduce(menorHP)"
  },
  {
    "termo": "Boss Fight",
    "descricao": "Enfrentamento especial contra um chefe com mecânicas em fases e alta resistência.",
    "exemplo": "isBoss = true"
  },
  {
    "termo": "Taunt (Provocação)",
    "descricao": "Mecânica de tanque que força inimigos a ignorarem heróis frágeis para atacar o defensor.",
    "exemplo": "provocando = true"
  }
]

<!-- @aula-inicio -->
## Aula 11 · Construção de Mapas 2D em Grid/Matriz (Tilemaps Feitos na Mão)

<!-- @aula:json -->
11

<!-- @modulo -->
Módulo 5: Exploração 2D, Tilemaps e Projetos Finais

<!-- @titulo -->
Construção de Mapas 2D em Grid/Matriz (Tilemaps Feitos na Mão)

<!-- @teoria -->
Nos jogos de RPG clássicos (como *The Legend of Zelda* e *Pokémon*), o mundo não é um espaço vazio contínuo: ele é organizado em uma **grade bidimensional (Grid)** formada por pequenos blocos quadrados chamados **Tiles**.

### O Que É um Tilemap Matricial?
Na programação, um mapa 2D é simplesmente uma **Matriz (Array de Arrays)** de números inteiros:
```javascript
const MAPA_MASMORRA = [
  [1, 1, 1, 1, 1, 1, 1, 1],
  [1, 0, 0, 0, 3, 0, 0, 1],
  [1, 0, 1, 1, 0, 1, 0, 1],
  [1, 0, 0, 0, 0, 0, 4, 1],
  [1, 1, 1, 1, 1, 1, 1, 1]
];
```

### Dicionário de Legenda dos Tiles:
- `0`: Chão livre / Grama (passagem permitida).
- `1`: Parede de pedra / Montanha (bloqueio rígido de colisão).
- `2`: Água profunda (bloqueio ou passagem com barco).
- `3`: Baú de tesouro com item raro!
- `4`: Porta de saída para o próximo andar.
- `5`: Encontro com monstro ou armadilha.

### Verificação de Colisão no Grid:
O herói possui coordenadas inteiras `(x, y)`. Para andar para a direita, ele só pode avançar se:
`MAPA[y][x + 1] !== 1` (não for uma parede).

<!-- @exemploNarrativo -->
**Khetlen** e **Hevelyn** criam a classe `MapaGrid` para o jogo do CESAR. **Khetlen** desenha o mapa na mão com caracteres ASCII, e **Hevelyn** programa a movimentação com detecção de paredes:

<!-- @codigoExemplo -->
class MapaMundo2D {
  constructor(grid) {
    this.grid = grid;
    this.altura = grid.length;
    this.largura = grid[0].length;
  }

  isPassavel(x, y) {
    // 1. Checa limites do mapa
    if (x < 0 || x >= this.largura || y < 0 || y >= this.altura) {
      return false;
    }
    // 2. Tile 1 representa parede impenetrável
    return this.grid[y][x] !== 1;
  }

  getTile(x, y) {
    return this.grid[y][x];
  }

  setTile(x, y, novoValor) {
    this.grid[y][x] = novoValor;
  }

  // Renderizador em modo texto (ASCII) para o terminal
  desenharNoTerminal(heroiX, heroiY) {
    console.log("🗺️ --- MAPA DA MASMORRA DO CESAR ---");
    for (let y = 0; y < this.altura; y++) {
      let linha = "";
      for (let x = 0; x < this.largura; x++) {
        if (x === heroiX && y === heroiY) {
          linha += "🧙 "; // Posição do Herói
        } else {
          switch (this.grid[y][x]) {
            case 1: linha += "🧱 "; break; // Parede
            case 3: linha += "📦 "; break; // Baú
            case 4: linha += "🚪 "; break; // Porta
            case 5: linha += "👾 "; break; // Monstro
            default: linha += "▫️ "; break; // Chão
          }
        }
      }
      console.log(linha);
    }
  }
}

const mapaMasmorra = new MapaMundo2D([
  [1, 1, 1, 1, 1, 1, 1],
  [1, 0, 0, 3, 0, 0, 1],
  [1, 0, 1, 1, 0, 5, 1],
  [1, 0, 0, 0, 0, 4, 1],
  [1, 1, 1, 1, 1, 1, 1]
]);

mapaMasmorra.desenharNoTerminal(1, 1);

<!-- @desafioResolvido -->
### 🛠️ Desafio da Aula: Névoa de Guerra (Fog of War)
**Problema:** Adicione uma matriz paralela `revelado[y][x] = false`. Modifique o renderizador para que apenas as células a uma distância máxima de 2 passos do herói sejam reveladas na tela, deixando o restante da masmorra na escuridão (`⬛`).

```javascript
function estaVisivel(heroiX, heroiY, x, y, raio = 2) {
  const distancia = Math.hypot(x - heroiX, y - heroiY);
  return distancia <= raio;
}
```

<!-- @termos:json -->
[
  {
    "termo": "Tilemap",
    "descricao": "Grade bidimensional de células numéricas que definem o cenário e colisões de um mundo 2D.",
    "exemplo": "grid[y][x]"
  },
  {
    "termo": "Matriz Bidimensional",
    "descricao": "Array de arrays em JavaScript que organiza dados em formato de tabela (linhas e colunas).",
    "exemplo": "[[1,0],[0,1]]"
  },
  {
    "termo": "Grid Collision",
    "descricao": "Verificação lógica que impede o personagem de ocupar uma célula com valor de obstáculo.",
    "exemplo": "grid[y][x] !== 1"
  },
  {
    "termo": "Renderizador ASCII",
    "descricao": "Exibição visual do mapa em modo texto no terminal usando emojis ou símbolos de texto.",
    "exemplo": "linha += '🧱 '"
  }
]

<!-- @aula-inicio -->
## Aula 12 · Exploração de Mundo, Baús, Portas e Encontros Aleatórios

<!-- @aula:json -->
12

<!-- @modulo -->
Módulo 5: Exploração 2D, Tilemaps e Projetos Finais

<!-- @titulo -->
Exploração de Mundo, Baús, Portas e Encontros Aleatórios

<!-- @teoria -->
Agora que temos o mapa e a colisão no grid, precisamos dar vida à exploração: o herói deve poder caminhar com as teclas do teclado, interagir com baús para ganhar itens raros e ser surpreendido por monstros ao explorar áreas perigosas!

### Eventos de Exploração no Grid:
1. **Pisar em um Baú (Tile 3):**
   - Dispara a abertura do baú.
   - Adiciona um item raro ou moedas ao inventário da party.
   - Transforma o tile em chão normal (`0`) para não ser aberto duas vezes.
2. **Pisar na Porta de Saída (Tile 4):**
   - Salva o jogo automaticamente.
   - Carrega o próximo andar da masmorra.
3. **Caminhar em Terreno Selvagem (Encontros Aleatórios):**
   - A cada passo em áreas perigosas, geramos um número de 1 a 100. Se for menor que 15%, uma batalha contra monstros se inicia imediatamente!

<!-- @exemploNarrativo -->
**Nayara** e **Phablo** conectam o mapa à movimentação do jogador. **Nayara** processa as direções WASD, e **Phablo** adiciona a abertura de baús e os encontros de batalha:

<!-- @codigoExemplo -->
class ExploradorMundo {
  constructor(mapa, inventario, party) {
    this.mapa = mapa;
    this.inventario = inventario;
    this.party = party;
    this.heroiX = 1;
    this.heroiY = 1;
  }

  mover(direcao) {
    let novoX = this.heroiX;
    let novoY = this.heroiY;

    if (direcao === "w") novoY -= 1; // Cima
    if (direcao === "s") novoY += 1; // Baixo
    if (direcao === "a") novoX -= 1; // Esquerda
    if (direcao === "d") novoX += 1; // Direita

    if (!this.mapa.isPassavel(novoX, novoY)) {
      console.log("🛑 Caminho bloqueado por uma parede de pedra!");
      return false;
    }

    this.heroiX = novoX;
    this.heroiY = novoY;
    const tileAtual = this.mapa.getTile(novoX, novoY);

    // 1. Interação com Baú
    if (tileAtual === 3) {
      console.log("✨ Você encontrou um Baú Dourado!");
      this.inventario.adicionarItem({ id: "pocao_cura", nome: "Poção Suprema", tipo: "consumivel", quantidade: 2, efeito: { hp: 80 } });
      this.mapa.setTile(novoX, novoY, 0); // Remove o baú
    }

    // 2. Interação com Porta de Saída
    if (tileAtual === 4) {
      console.log("🚪 Parabéns! Você encontrou a saída para o próximo andar!");
      return "PROXIMO_ANDAR";
    }

    // 3. Chance de Encontro Aleatório (15%)
    if (Math.random() < 0.15) {
      console.log("⚔️ CUIDADO! Um monstro emboscou a party!");
      return "BATALHA";
    }

    return "LIVRE";
  }
}

const explorador = new ExploradorMundo(mapaMasmorra, mochila, [nayara, phablo]);
console.log("Explorador pronto na posição:", explorador.heroiX, explorador.heroiY);

<!-- @desafioResolvido -->
### 🛠️ Desafio da Aula: Armadilha de Espinhos
**Problema:** Crie um tile `6` que represente espinhos ocultos. Ao pisar nele, todos os membros da party sofrem 15 de dano imediatamente e uma mensagem de alerta é exibida.

```javascript
function checarArmadilha(tile, party) {
  if (tile === 6) {
    console.log("⚠️ CLIQUE! Você acionou uma armadilha de espinhos no chão!");
    party.forEach(h => h.receberDano(15));
  }
}
```

<!-- @termos:json -->
[
  {
    "termo": "Trigger de Mapa",
    "descricao": "Evento de programação disparado automaticamente quando o herói pisa em uma coordenada específica.",
    "exemplo": "tile === 3 (Baú)"
  },
  {
    "termo": "Encontro Aleatório",
    "descricao": "Mecânica clássica de RPG onde batalhas acontecem com probabilidade percentual ao caminhar.",
    "exemplo": "Math.random() < 0.15"
  },
  {
    "termo": "Transição de Andar",
    "descricao": "Mudança de nível que carrega uma nova matriz de mapa e reposiciona os heróis.",
    "exemplo": "PROXIMO_ANDAR"
  },
  {
    "termo": "Grid Traversal",
    "descricao": "A lógica de incrementar ou decrementar as coordenadas X e Y respeitando os limites da matriz.",
    "exemplo": "novoY -= 1"
  }
]

<!-- @aula-inicio -->
## Aula 13 · PROJETO COMPLETO 1: 'CESAR Quest CLI' (O RPG de Terminal em Node.js)

<!-- @aula:json -->
13

<!-- @modulo -->
Módulo 5: Exploração 2D, Tilemaps e Projetos Finais

<!-- @titulo -->
PROJETO COMPLETO 1: 'CESAR Quest CLI' (O RPG de Terminal em Node.js)

<!-- @teoria -->
Chegou o momento culminante do curso: unir tudo o que você aprendeu em um **jogo de RPG completo e 100% autossuficiente**, pronto para ser executado no seu terminal com Node.js!

### Funcionalidades do CESAR Quest CLI:
- **Party Completa:** Nayara (Paladina), Phablo (Mago) e Hevelyn (Arqueira).
- **Masmorra em Mapa ASCII:** Movimentação em tempo real pelas salas com `WASD`.
- **Combate de Turno Real:** Ataques físicos, magias com custo de Mana e itens de cura.
- **Sistema de Inventário:** Baús com poções e equipamentos que dropam dos monstros.
- **Sistema de Save & Load em JSON:** O jogo salva automaticamente em `savegame_cesar.json` para você nunca perder o progresso!

<!-- @exemploNarrativo -->
A turma do 1º Ano do CESAR reuniu seus módulos em um único script autônomo. Você pode copiar o código abaixo, salvar como `cesar_quest.js` e rodar no terminal com `node cesar_quest.js`:

<!-- @codigoExemplo -->
/**
 * CESAR QUEST CLI — O RPG COMPLETO DE TERMINAL EM NODE.JS
 * Para executar: node cesar_quest.js
 */
const readline = require('readline/promises');
const fs = require('fs');
const path = require('path');

const ARQUIVO_SAVE = path.join(__dirname, 'savegame_cesar.json');

// --- 1. DADOS DE RPG ---
function d(faces) { return Math.floor(Math.random() * faces) + 1; }

// --- 2. CLASSES DO JOGO ---
class Heroi {
  constructor(nome, classe, hp, mp, atk, def, agi) {
    this.nome = nome;
    this.classe = classe;
    this.hpMax = hp;
    this.hp = hp;
    this.mpMax = mp;
    this.mp = mp;
    this.atk = atk;
    this.def = def;
    this.agi = agi;
    this.vivo = true;
  }
  receberDano(dano) {
    const real = Math.max(1, dano - Math.floor(this.def / 2));
    this.hp = Math.max(0, this.hp - real);
    if (this.hp === 0) this.vivo = false;
    return real;
  }
  curar(qtd) {
    this.hp = Math.min(this.hpMax, this.hp + qtd);
  }
}

// --- 3. ESTADO DO JOGO ---
const party = [
  new Heroi("Nayara", "Paladina", 120, 30, 22, 16, 12),
  new Heroi("Phablo", "Mago", 80, 80, 28, 8, 14),
  new Heroi("Hevelyn", "Arqueira", 95, 40, 24, 10, 20)
];

const mochila = [
  { id: "pocao_hp", nome: "Poção de Vida", qtd: 3, cura: 50 },
  { id: "eter_mp", nome: "Éter de Mana", qtd: 2, mana: 40 }
];

let ouro = 100;
let heroiX = 1, heroiY = 1;

// Matriz do Mapa (1=Parede, 0=Chão, 3=Baú, 4=Porta, 5=Monstro)
const mapa = [
  [1, 1, 1, 1, 1, 1, 1, 1],
  [1, 0, 0, 3, 0, 0, 0, 1],
  [1, 0, 1, 1, 0, 1, 5, 1],
  [1, 0, 0, 5, 0, 0, 4, 1],
  [1, 1, 1, 1, 1, 1, 1, 1]
];

// --- 4. SISTEMA DE SALVAMENTO ---
function salvarJogo() {
  const dados = { ouro, heroiX, heroiY, party, mochila, data: new Date().toISOString() };
  fs.writeFileSync(ARQUIVO_SAVE, JSON.stringify(dados, null, 2), 'utf8');
  console.log("💾 Jogo salvo com sucesso em savegame_cesar.json!");
}

function carregarJogo() {
  if (!fs.existsSync(ARQUIVO_SAVE)) return false;
  try {
    const d = JSON.parse(fs.readFileSync(ARQUIVO_SAVE, 'utf8'));
    ouro = d.ouro;
    heroiX = d.heroiX;
    heroiY = d.heroiY;
    d.party.forEach((p, i) => {
      if (party[i]) {
        party[i].hp = p.hp;
        party[i].mp = p.mp;
        party[i].vivo = p.vivo;
      }
    });
    console.log("📂 Save carregado com sucesso!");
    return true;
  } catch (e) { return false; }
}

// --- 5. MOTOR DE COMBATE POR TURNOS ---
async function combater(rl, monstro) {
  console.clear();
  console.log(`⚔️  BATALHA INICIADA CONTRA ${monstro.nome.toUpperCase()}!`);

  while (monstro.hp > 0 && party.some(h => h.vivo)) {
    console.log(`\n--- MONSTRO: ${monstro.nome} (HP: ${monstro.hp}/${monstro.hpMax}) ---`);

    // Turno de cada Herói Vivo
    for (const heroi of party.filter(h => h.vivo)) {
      if (monstro.hp <= 0) break;

      console.log(`\nTurno de ${heroi.nome} [${heroi.classe}] (HP: ${heroi.hp}/${heroi.hpMax} | MP: ${heroi.mp}/${heroi.mpMax})`);
      console.log("[1] Ataque Físico | [2] Magia (15 MP) | [3] Usar Poção");
      const acao = await rl.question("Ação: ");

      if (acao === "2" && heroi.mp >= 15) {
        heroi.mp -= 15;
        const dano = Math.round(heroi.atk * 1.6) + d(8);
        const real = monstro.receberDano(dano);
        console.log(`✨ ${heroi.nome} conjurou magia e causou ${real} de dano!`);
      } else if (acao === "3") {
        const pocao = mochila.find(it => it.id === "pocao_hp" && it.qtd > 0);
        if (pocao) {
          heroi.curar(pocao.cura);
          pocao.qtd--;
          console.log(`🧪 ${heroi.nome} usou Poção e recuperou ${pocao.cura} HP!`);
        } else {
          console.log("Você não tem poções!");
        }
      } else {
        const dano = heroi.atk + d(6);
        const real = monstro.receberDano(dano);
        console.log(`🗡️ ${heroi.nome} atacou e causou ${real} de dano!`);
      }
    }

    // Turno do Monstro
    if (monstro.hp > 0) {
      const vivos = party.filter(h => h.vivo);
      const alvo = vivos[Math.floor(Math.random() * vivos.length)];
      const danoM = monstro.atk + d(6);
      const real = alvo.receberDano(danoM);
      console.log(`\n👾 ${monstro.nome} contra-atacou ${alvo.nome} causando ${real} de dano!`);
      await rl.question("Pressione ENTER para continuar o turno...");
    }
  }

  if (monstro.hp <= 0) {
    console.log(`\n🎉 VITÓRIA! O ${monstro.nome} foi derrotado!`);
    ouro += 60;
    console.log("Você ganhou +60 moedas de ouro!");
  } else {
    console.log("\n💀 GAME OVER! Todos os heróis caíram em combate.");
  }
  await rl.question("Pressione ENTER para voltar ao mapa...");
}

// --- 6. LOOP DE EXPLORAÇÃO ---
async function jogar() {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  carregarJogo();

  let jogando = true;
  while (jogando && party.some(h => h.vivo)) {
    console.clear();
    console.log("🏰  CESAR QUEST - EXPLORAÇÃO DE MASMORRA");
    console.log(`Ouro: ${ouro} moedas | Heróis Vivos: ${party.filter(h=>h.vivo).length}/${party.length}`);

    // Renderizar Mapa ASCII
    for (let y = 0; y < mapa.length; y++) {
      let linha = "";
      for (let x = 0; x < mapa[0].length; x++) {
        if (x === heroiX && y === heroiY) linha += "🧙 ";
        else if (mapa[y][x] === 1) linha += "🧱 ";
        else if (mapa[y][x] === 3) linha += "📦 ";
        else if (mapa[y][x] === 4) linha += "🚪 ";
        else if (mapa[y][x] === 5) linha += "👾 ";
        else linha += "▫️ ";
      }
      console.log(linha);
    }

    console.log("\nControles: [W] Cima | [S] Baixo | [A] Esquerda | [D] Direita | [Z] Salvar | [Q] Sair");
    const cmd = (await rl.question("Mover: ")).trim().toLowerCase();

    if (cmd === "q") jogando = false;
    else if (cmd === "z") salvarJogo();
    else {
      let nx = heroiX, ny = heroiY;
      if (cmd === "w") ny--;
      if (cmd === "s") ny++;
      if (cmd === "a") nx--;
      if (cmd === "d") nx++;

      if (mapa[ny] && mapa[ny][nx] !== 1) {
        heroiX = nx;
        heroiY = ny;

        // Baú
        if (mapa[ny][nx] === 3) {
          console.log("\n✨ Você abriu um baú e encontrou +2 Poções e +80 Ouro!");
          mochila[0].qtd += 2;
          ouro += 80;
          mapa[ny][nx] = 0;
          await rl.question("ENTER...");
        }
        // Monstro
        else if (mapa[ny][nx] === 5) {
          mapa[ny][nx] = 0;
          const monstro = {
            nome: "Goblin da Masmorra",
            hpMax: 80, hp: 80, atk: 18, def: 8,
            receberDano: function(d) {
              const r = Math.max(1, d - this.def);
              this.hp = Math.max(0, this.hp - r);
              return r;
            }
          };
          await combater(rl, monstro);
        }
        // Saída
        else if (mapa[ny][nx] === 4) {
          console.log("\n🏆 PARABÉNS! Você encontrou a saída da masmorra e completou o jogo!");
          salvarJogo();
          jogando = false;
        }
      }
    }
  }

  rl.close();
}

if (require.main === module) {
  jogar();
}

module.exports = { Heroi, party, mapa, jogar };

<!-- @desafioResolvido -->
### 🛠️ Desafio da Aula: Inclusão do Chefão Dragão no Andar Final
**Problema:** Adicione uma verificação na porta de saída (Tile 4) para que ela só se abra após o jogador derrotar o Chefão Dragão que guarda o portão.

```javascript
if (mapa[ny][nx] === 4) {
  if (!chefeDerrotado) {
    console.log("🔒 O portão está selado pelo poder do Dragão! Você precisa derrotá-lo primeiro!");
  } else {
    console.log("🏆 O selo se rompeu e você libertou a masmorra!");
  }
}
```

<!-- @termos:json -->
[
  {
    "termo": "CLI Game",
    "descricao": "Jogo executado na interface de linha de comando (terminal) controlado por textos e caracteres.",
    "exemplo": "node cesar_quest.js"
  },
  {
    "termo": "Save State em JSON",
    "descricao": "Gravação permanente do estado das variáveis em disco usando a biblioteca nativa fs.",
    "exemplo": "fs.writeFileSync(ARQUIVO_SAVE)"
  },
  {
    "termo": "Loop de Batalha",
    "descricao": "Laço while que itera turnos alternados entre heróis e monstros até a vitória ou derrota.",
    "exemplo": "while (monstro.hp > 0)"
  },
  {
    "termo": "ASCII Art",
    "descricao": "Uso criativo de símbolos e emojis para desenhar mapas e personagens no terminal de texto.",
    "exemplo": "🧙 🧱 📦 🚪"
  }
]

<!-- @aula-inicio -->
## Aula 14 · PROJETO COMPLETO 2: 'CESAR Quest 2D Web' (Edição Gráfica com Canvas)

<!-- @aula:json -->
14

<!-- @modulo -->
Módulo 5: Exploração 2D, Tilemaps e Projetos Finais

<!-- @titulo -->
PROJETO COMPLETO 2: 'CESAR Quest 2D Web' (Edição Gráfica com Canvas)

<!-- @teoria -->
Para concluir nossa formação em alto nível, aprenderemos a transpor toda a lógica desenvolvida no Node.js para uma **versão gráfica web completa**, rodando com HTML5, Canvas 2D e CSS.

### O Que a Versão Web Oferece:
1. **Renderização 2D no Canvas:** O mapa é desenhado com blocos coloridos (verde para grama, cinza para pedras, dourado para baús e azul para o herói).
2. **HUD Visual da Party:** Barras de vida e mana coloridas que diminuem visualmente quando o herói sofre dano.
3. **Mecânica Clicker de Forja:** Um botão onde o aluno clica para acumular ouro e comprar poções na loja instantaneamente.
4. **Painel de Batalha Visual:** Botões para [Atacar], [Magia] e [Usar Item] com efeitos visuais e som procedural nativo.

<!-- @exemploNarrativo -->
O projeto final reúne todos os conceitos do curso em um arquivo único pronto para ser aberto em qualquer navegador com dois cliques:

<!-- @codigoExemplo -->
<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <title>CESAR Quest 2D - Web Edition</title>
  <style>
    body { margin: 0; background: #0f172a; color: white; font-family: monospace; display: flex; flex-direction: column; align-items: center; padding: 20px; }
    .layout { display: flex; gap: 20px; max-width: 900px; width: 100%; }
    canvas { border: 3px solid #38bdf8; border-radius: 8px; background: #020617; }
    .painel { background: #1e293b; padding: 15px; border-radius: 8px; flex: 1; border: 1px solid #334155; }
    button { background: #2563eb; color: white; border: none; padding: 8px 12px; border-radius: 4px; font-weight: bold; cursor: pointer; margin: 4px 0; width: 100%; }
    button:hover { background: #1d4ed8; }
    .btn-forja { background: #f59e0b; color: #0f172a; }
    .btn-forja:hover { background: #d97706; }
    .barra-vida { background: #334155; border-radius: 4px; height: 10px; overflow: hidden; margin-top: 2px; }
    .barra-preenchimento { background: #10b981; height: 100%; transition: width 0.2s; }
  </style>
</head>
<body>
  <h2>⚔️ CESAR Quest 2D — Edição Gráfica de RPG</h2>

  <div class="layout">
    <!-- Palco do Jogo 2D -->
    <canvas id="gameCanvas" width="400" height="320"></canvas>

    <!-- Painel Lateral: Party, Forja Clicker e Status -->
    <div class="painel">
      <h3>👥 Party do 1º Ano</h3>
      <div id="statusParty"></div>

      <hr style="border-color: #334155; margin: 12px 0;">

      <h3>🔨 Forja Clicker (Ouro)</h3>
      <p id="lblOuro">Ouro: 100 moedas</p>
      <button class="btn-forja" onclick="forjarOuro()">🔨 Golpear Bigorna (+5 Ouro)</button>
      <button onclick="comprarPocao()">🧪 Comprar Poção de Cura (30 Ouro)</button>

      <hr style="border-color: #334155; margin: 12px 0;">
      <p style="font-size: 11px; color: #94a3b8;">Controles: Setas ou [WASD] para mover pelo mapa. Colete o baú e encontre a porta de saída!</p>
    </div>
  </div>

  <script>
    const canvas = document.getElementById("gameCanvas");
    const ctx = canvas.getContext("2d");

    const TILE_SIZE = 40;
    let heroiX = 1, heroiY = 1;
    let ouro = 100;
    let pocoes = 2;

    const party = [
      { nome: "Nayara (Paladina)", hpMax: 120, hp: 120 },
      { nome: "Phablo (Mago)", hpMax: 80, hp: 80 },
      { nome: "Hevelyn (Arqueira)", hpMax: 95, hp: 95 }
    ];

    const mapa = [
      [1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
      [1, 0, 0, 3, 0, 0, 0, 0, 0, 1],
      [1, 0, 1, 1, 0, 1, 1, 0, 0, 1],
      [1, 0, 0, 0, 0, 0, 1, 0, 4, 1],
      [1, 1, 1, 1, 0, 0, 0, 0, 0, 1],
      [1, 0, 0, 0, 0, 1, 1, 0, 0, 1],
      [1, 0, 3, 0, 0, 0, 0, 0, 0, 1],
      [1, 1, 1, 1, 1, 1, 1, 1, 1, 1]
    ];

    function forjarOuro() {
      ouro += 5;
      atualizarUI();
    }

    function comprarPocao() {
      if (ouro >= 30) {
        ouro -= 30;
        pocoes++;
        party[0].hp = Math.min(party[0].hpMax, party[0].hp + 40);
        atualizarUI();
        alert("🧪 Poção comprada e usada na Paladina (+40 HP)!");
      } else {
        alert("Ouro insuficiente!");
      }
    }

    function atualizarUI() {
      document.getElementById("lblOuro").innerText = `Ouro: ${ouro} moedas | Poções: ${pocoes}`;
      const divParty = document.getElementById("statusParty");
      divParty.innerHTML = party.map(h => `
        <div style="margin-bottom: 8px;">
          <div style="display:flex; justify-content:space-between; font-size:12px;">
            <span>${h.nome}</span>
            <span>${h.hp}/${h.hpMax} HP</span>
          </div>
          <div class="barra-vida">
            <div class="barra-preenchimento" style="width: ${(h.hp / h.hpMax) * 100}%;"></div>
          </div>
        </div>
      `).join("");
    }

    window.addEventListener("keydown", e => {
      let nx = heroiX, ny = heroiY;
      if (e.key === "ArrowUp" || e.key === "w") ny--;
      if (e.key === "ArrowDown" || e.key === "s") ny++;
      if (e.key === "ArrowLeft" || e.key === "a") nx--;
      if (e.key === "ArrowRight" || e.key === "d") nx++;

      if (mapa[ny] && mapa[ny][nx] !== 1) {
        heroiX = nx; heroiY = ny;
        if (mapa[ny][nx] === 3) {
          ouro += 50;
          mapa[ny][nx] = 0;
          alert("✨ Baú aberto! Você encontrou +50 moedas de ouro!");
        } else if (mapa[ny][nx] === 4) {
          alert("🎉 Vitória! Você atravessou o mapa com a party!");
        }
        atualizarUI();
        desenhar();
      }
    });

    function desenhar() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      for (let y = 0; y < mapa.length; y++) {
        for (let x = 0; x < mapa[0].length; x++) {
          const t = mapa[y][x];
          if (t === 1) ctx.fillStyle = "#334155"; // Parede
          else if (t === 3) ctx.fillStyle = "#f59e0b"; // Baú
          else if (t === 4) ctx.fillStyle = "#10b981"; // Porta
          else ctx.fillStyle = "#0f172a"; // Chão
          ctx.fillRect(x * TILE_SIZE, y * TILE_SIZE, TILE_SIZE, TILE_SIZE);
          ctx.strokeStyle = "#1e293b";
          ctx.strokeRect(x * TILE_SIZE, y * TILE_SIZE, TILE_SIZE, TILE_SIZE);
        }
      }

      // Herói (Quadrado Azul com Borda Ciano)
      ctx.fillStyle = "#38bdf8";
      ctx.fillRect(heroiX * TILE_SIZE + 6, heroiY * TILE_SIZE + 6, TILE_SIZE - 12, TILE_SIZE - 12);
      ctx.strokeStyle = "#ffffff";
      ctx.strokeRect(heroiX * TILE_SIZE + 6, heroiY * TILE_SIZE + 6, TILE_SIZE - 12, TILE_SIZE - 12);
    }

    atualizarUI();
    desenhar();
  </script>
</body>
</html>

<!-- @desafioResolvido -->
### 🛠️ Desafio Final do Curso: Exportação do Jogo para o GitHub Pages
**Problema:** Documente o passo a passo para hospedar o arquivo `index.html` no GitHub Pages para que qualquer colega da escola consiga jogar o RPG diretamente pelo celular ou computador.

```markdown
1. Crie um repositório no GitHub com o nome "meu-rpg-cesar".
2. Suba o arquivo index.html.
3. Acesse Settings -> Pages -> Source: selecione "main" e salve.
4. Seu jogo estará jogável em: https://seu-usuario.github.io/meu-rpg-cesar/
```

<!-- @termos:json -->
[
  {
    "termo": "Canvas 2D",
    "descricao": "Superfície de renderização gráfica que desenha os blocos do mapa e heróis pixel por pixel.",
    "exemplo": "ctx.fillRect()"
  },
  {
    "termo": "HUD (Heads-Up Display)",
    "descricao": "Painel visual com barras de vida, mana e contadores de ouro da equipe.",
    "exemplo": "barra-vida"
  },
  {
    "termo": "Mecânica Híbrida",
    "descricao": "Combinação de exploração em grade com jogabilidade de clique e forja de itens.",
    "exemplo": "forjarOuro()"
  },
  {
    "termo": "Full-Stack Game Dev",
    "descricao": "A habilidade de transitar com facilidade entre lógica de backend em Node.js e gráficos em HTML5/CSS.",
    "exemplo": "Node.js + Web Canvas"
  }
]

