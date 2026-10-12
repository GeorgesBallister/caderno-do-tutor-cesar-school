// Módulo 5: Tratamento de Erros e Boas Práticas (Aulas 31 a 37)

module.exports = [
  {
    aula: 31,
    modulo: "Módulo 5: Tratamento de Erros e Boas Práticas",
    titulo: "Tratamento de Exceções com try e catch",
    teoria: `Em qualquer aplicação profissional, erros inesperados podem acontecer (falha de rede, formato inválido de dado, JSON malformado). Sem tratamento adequado, um erro não capturado interrompe abruptamente toda a execução do JavaScript, travando a interface para o usuário.

### O Bloco \`try...catch\`:
- **\`try\` (Tente):** O bloco onde inserimos o código que pode potencialmente falhar. Se tudo correr bem, o fluxo segue normalmente e o bloco \`catch\` é ignorado.
- **\`catch (erro)\` (Capture):** Se ocorrer uma exceção dentro do bloco \`try\`, a execução do \`try\` é imediatamente interrompida e o controle salta para o \`catch\`, que recebe o objeto com detalhes da falha, permitindo recuperação graciosa ou exibição de mensagem amigável.`,
    exemploNarrativo: `**João Guilherme** e **Nayara** estão desenvolvendo o leitor de cartões de identificação do laboratório do 1º Ano. **João** usa o bloco \`try...catch\` para processar dados JSON sem permitir que um formato inválido quebre a catraca eletrônica:`,
    codigoExemplo: `function processarCartaoAcesso(dadoBruto) {
  try {
    console.log("João Guilherme iniciando leitura do cartão...");
    // Tenta fazer o parse de um texto JSON
    const dadosEstudante = JSON.parse(dadoBruto);
    
    console.log(\`✅ Acesso Liberado para: \${dadosEstudante.nome} (Turma: \${dadosEstudante.turma})\`);
    return true;
  } catch (erro) {
    // Nayara trata a falha amigavelmente sem travar o sistema
    console.warn("⚠️ Nayara capturou um erro de leitura no cartão!");
    console.log("Mensagem técnica do erro:", erro.message);
    console.log("Ação preventiva: Redirecionando para atendimento manual.");
    return false;
  }
}

// Teste 1: JSON perfeitamente válido
processarCartaoAcesso('{"nome": "Nayara Fernandes", "turma": "1º Ano"}');

// Teste 2: JSON corrompido (falta fechar aspas)
processarCartaoAcesso('{"nome": "Dado Corrompido');
console.log("O programa continuou rodando normalmente após o erro!");`,
    desafioResolvido: `### 🛠️ Desafio da Aula: Divisor Seguro com Tratamento de Erro
**Problema:** Crie uma função que receba dois números e tente realizar a divisão. Se o divisor for zero, gere um erro manual e capture-o no \`catch\`, retornando uma mensagem clara.

\`\`\`javascript
// Solução criada por João Guilherme e Nayara:
function dividirSeguro(numerador, denominador) {
  try {
    if (denominador === 0) {
      throw new Error("Divisão por zero não é permitida matematicamente.");
    }
    return numerador / denominador;
  } catch (err) {
    console.error(\`Falha operacional: \${err.message}\`);
    return null;
  }
}

console.log("50 / 5 =", dividirSeguro(50, 5));
console.log("50 / 0 =", dividirSeguro(50, 0));
\`\`\``,
    termos: [
      { termo: "try", descricao: "Bloco que delimita o código sujeito a falhas ou exceções em tempo de execução.", exemplo: "try { JSON.parse(str); }" },
      { termo: "catch", descricao: "Bloco executado exclusivamente quando ocorre um erro dentro do bloco try correspondente.", exemplo: "catch (erro) { ... }" },
      { termo: "Exceção", descricao: "Evento anômalo que interrompe o fluxo normal de execução de um programa.", exemplo: "Falha de sintaxe ou conexão" },
      { termo: "Tratamento Gracioso", descricao: "Capacidade do software de se recuperar de falhas sem travar ou deixar o usuário sem resposta.", exemplo: "Exibir aviso em vez de tela branca" },
      { termo: "JSON.parse()", descricao: "Método nativo que converte uma string formatada em JSON em um objeto JavaScript.", exemplo: "JSON.parse('{\"ok\":true}')" }
    ]
  },
  {
    aula: 32,
    modulo: "Módulo 5: Tratamento de Erros e Boas Práticas",
    titulo: "Anatomia do Objeto de Erro: name, message e stack",
    teoria: `Quando uma exceção é disparada no JavaScript, um objeto da classe **\`Error\`** (ou uma de suas subclasses) é instanciado automaticamente. Compreender a anatomia desse objeto é fundamental para depuração e registro de logs em sistemas de produção.

### As 3 Propriedades Essenciais do Objeto Error:
1. **\`erro.name\`:** Uma string que define o tipo ou categoria do erro (ex: \`"TypeError"\`, \`"ReferenceError"\`, \`"SyntaxError"\`, \`"Error"\`).
2. **\`erro.message\`:** Uma descrição em texto legível explicando o motivo específico da falha (ex: \`"Cannot read properties of null"\`).
3. **\`erro.stack\`:** O **Stack Trace** (rastreamento de pilha). Uma sequência textual detalhada mostrando a linha exata, a coluna, o arquivo e toda a cadeia de funções que foram chamadas até o ponto onde o erro ocorreu.`,
    exemploNarrativo: `**Phablo** e **Khetlen** estão configurando o módulo de telemetria e logs do servidor da escola. **Phablo** provoca intencionalmente um erro para inspecionar cada propriedade do objeto capturado por **Khetlen**:`,
    codigoExemplo: `function dispararErroDiagnostico() {
  try {
    // Phablo tenta acessar uma propriedade em uma variável indefinida
    const usuarioInexistente = null;
    usuarioInexistente.obterRelatorio();
  } catch (falha) {
    // Khetlen destrincha a anatomia do erro no console
    console.log("=== Raio-X do Objeto Error - Khetlen & Phablo ===");
    console.log("1. Nome do Erro (name):", falha.name);
    console.log("2. Mensagem Explicativa (message):", falha.message);
    console.log("3. Pilha de Execução (stack preview):");
    console.log(falha.stack.split("\\n").slice(0, 3).join("\\n")); // Primeiras 3 linhas
  }
}

dispararErroDiagnostico();`,
    desafioResolvido: `### 🛠️ Desafio da Aula: Logger Estruturado de Erros em Formato JSON
**Problema:** Crie uma função utilitária \`formatarErroParaLog(erro)\` que receba qualquer objeto de erro capturado e retorne um objeto estruturado com data/hora, tipo, mensagem e ambiente.

\`\`\`javascript
// Solução desenvolvida por Phablo e Khetlen:
function formatarErroParaLog(erro) {
  return {
    timestamp: new Date().toISOString(),
    tipo: erro.name || "ErroGeral",
    descricao: erro.message || "Sem mensagem informada",
    ambiente: "Ambiente do 1º Ano - CESAR School",
    detalhes: erro.stack ? erro.stack.split("\\n")[0] : "Sem stack disponível"
  };
}

try {
  throw new RangeError("O índice de alunos informado ultrapassa o limite da sala (máx: 40).");
} catch (e) {
  const logFormatado = formatarErroParaLog(e);
  console.table([logFormatado]);
}
\`\`\``,
    termos: [
      { termo: "error.name", descricao: "Propriedade que informa o tipo do erro que foi disparado pelo sistema.", exemplo: "TypeError, ReferenceError" },
      { termo: "error.message", descricao: "Mensagem descritiva em texto legível detalhando o motivo da exceção.", exemplo: "erro.message" },
      { termo: "error.stack", descricao: "Rastreamento da pilha de chamadas mostrando exatamente em qual arquivo e linha ocorreu a falha.", exemplo: "Rastreamento da pilha" },
      { termo: "TypeError", descricao: "Erro disparado quando uma operação é executada em um tipo inadequado (ex: chamar método em null).", exemplo: "null.f()" },
      { termo: "ReferenceError", descricao: "Erro disparado quando o código tenta acessar uma variável inexistente ou fora de escopo.", exemplo: "console.log(variavelNaoDeclarada)" }
    ]
  },
  {
    aula: 33,
    modulo: "Módulo 5: Tratamento de Erros e Boas Práticas",
    titulo: "Disparo com throw e Identificação de Tipos com instanceof",
    teoria: `Na arquitetura de software, não basta apenas esperar que a linguagem gere erros genéricos: nós podemos e devemos **lançar erros customizados** com a instrução **\`throw\`** para proteger as regras de negócio.

### 1. A Instrução \`throw\`:
Permite lançar uma exceção explicitamente:
\`\`\`javascript
throw new Error("Saldo insuficiente para transferência.");
\`\`\`

### 2. O Operador \`instanceof\`:
Permite verificar no bloco \`catch\` a que classe ou construtor aquele erro pertence, possibilitando tratamentos específicos para cada categoria de problema:
\`\`\`javascript
catch (erro) {
  if (erro instanceof TypeError) {
    // Trata erro de tipagem
  } else if (erro instanceof RangeError) {
    // Trata erro de limite numérico
  } else {
    // Trata erros desconhecidos
  }
}
\`\`\``,
    exemploNarrativo: `**Hevelyn** e **Lara** estão construindo a validação de matrícula para os novos estudantes do 1º Ano. **Hevelyn** usa \`throw\` para barrar entradas vazias e idades fora da faixa do ensino médio, e **Lara** trata cada tipo de erro com \`instanceof\`:`,
    codigoExemplo: `function matricularEstudante(nome, idade) {
  if (typeof nome !== "string" || nome.trim() === "") {
    throw new TypeError("O nome do estudante deve ser um texto válido e não vazio.");
  }
  if (typeof idade !== "number" || idade < 13 || idade > 19) {
    throw new RangeError(\`A idade (\${idade}) está fora da faixa permitida para o 1º Ano (13 a 19 anos).\`);
  }

  return { status: "Matriculado com Sucesso", estudante: nome, idade };
}

// Lara tratando cada tipo de erro com instanceof
function tentarMatricula(nome, idade) {
  try {
    const res = matricularEstudante(nome, idade);
    console.log("🎉 Sucesso:", res);
  } catch (erro) {
    if (erro instanceof TypeError) {
      console.error("🛑 Erro de Validação de Campo:", erro.message);
    } else if (erro instanceof RangeError) {
      console.warn("⚠️ Inconsistência de Idade:", erro.message);
    } else {
      console.error("❌ Erro Desconhecido:", erro);
    }
  }
}

tentarMatricula("", 15);      // TypeError capturado
tentarMatricula("Lara Silva", 11); // RangeError capturado
tentarMatricula("Hevelyn Tavares", 15); // Sucesso!`,
    desafioResolvido: `### 🛠️ Desafio da Aula: Classe Customizada de Erro de Validação
**Problema:** Crie uma classe de erro customizada chamada \`ErroValidacaoEstudante\` que herde de \`Error\`, use \`throw\` para dispará-la quando a nota for menor que 0 ou maior que 10, e verifique com \`instanceof\`.

\`\`\`javascript
// Solução criada por Hevelyn e Lara:
class ErroValidacaoEstudante extends Error {
  constructor(mensagem) {
    super(mensagem);
    this.name = "ErroValidacaoEstudante";
  }
}

function validarNotaProva(nota) {
  if (nota < 0 || nota > 10) {
    throw new ErroValidacaoEstudante(\`Nota \${nota} é inválida! Deve estar entre 0.0 e 10.0.\`);
  }
  return \`Nota \${nota} validada no sistema.\`;
}

try {
  validarNotaProva(12.5);
} catch (e) {
  if (e instanceof ErroValidacaoEstudante) {
    console.log(\`[REGRA DE NEGÓCIO] \${e.name}: \${e.message}\`);
  }
}
\`\`\``,
    termos: [
      { termo: "throw", descricao: "Instrução que interrompe o fluxo normal e lança uma exceção definida pelo programador.", exemplo: "throw new Error('Mensagem')" },
      { termo: "instanceof", descricao: "Operador que testa se um objeto possui em sua cadeia de protótipos a função construtora informada.", exemplo: "erro instanceof TypeError" },
      { termo: "RangeError", descricao: "Subclasse de Error disparada quando um valor numérico não se encontra no intervalo permitido.", exemplo: "Array(100000000000)" },
      { termo: "Erro Customizado", descricao: "Classe criada pelo desenvolvedor que estende Error para modelar exceções específicas do domínio.", exemplo: "class AuthError extends Error" },
      { termo: "super(mensagem)", descricao: "Chamada ao construtor da classe ancestral (Error) para inicializar a propriedade message.", exemplo: "super(msg);" }
    ]
  },
  {
    aula: 34,
    modulo: "Módulo 5: Tratamento de Erros e Boas Práticas",
    titulo: "A Cláusula finally e Limpeza de Recursos",
    teoria: `A cláusula **\`finally\`** é um bloco opcional que complementa a estrutura \`try...catch\`. Sua característica determinante é a **garantia absoluta de execução**:

### Regra do \`finally\`:
- O bloco \`finally\` é executado **sempre**, não importando se o bloco \`try\` terminou com sucesso, se um erro foi capturado no \`catch\`, ou até mesmo se houve um comando \`return\` dentro do \`try\` ou do \`catch\`!

### Principais Casos de Uso:
1. **Fechamento de Loaders / Spinners visuais:** Desativar a animação de carregamento na tela, quer a requisição tenha dado certo ou falhado.
2. **Liberação de Conexões:** Fechar arquivos abertos, conexões de banco de dados ou portas seriais.
3. **Reset de Estados:** Restaurar botões para estado habilitado após o término de um processamento.`,
    exemploNarrativo: `**Nayara** e **Phablo** estão construindo o sistema de download de apostilas do 1º Ano. **Nayara** exibe um indicador de "Carregando..." no início do processo e usa o bloco \`finally\` para garantir que o indicador seja desligado mesmo se o download falhar:`,
    codigoExemplo: `function baixarMaterialAula(numeroAula) {
  let spinnerAtivo = true;
  console.log(\`🔄 Nayara ativou o Spinner de Carregamento para Aula \${numeroAula}...\`);

  try {
    if (numeroAula > 60) {
      throw new Error(\`Aula \${numeroAula} não existe no currículo de JavaScript!\`);
    }
    console.log(\`📥 Download da Aula \${numeroAula} concluído com sucesso por Phablo.\`);
    return "Apostila baixada";
  } catch (erro) {
    console.warn(\`⚠️ Erro durante o download: \${erro.message}\`);
    return "Falha no download";
  } finally {
    // Bloco executado impreterivelmente!
    spinnerAtivo = false;
    console.log("⏹️ Bloco FINALLY executado: Spinner de carregamento desativado com segurança.");
  }
}

baixarMaterialAula(15); // Sucesso -> finally desativa spinner
console.log("-----------------------------------------");
baixarMaterialAula(99); // Erro -> catch trata -> finally desativa spinner`,
    desafioResolvido: `### 🛠️ Desafio da Aula: Gerenciador de Conexão com Banco de Dados com finally
**Problema:** Simule a abertura de uma conexão com um banco de dados estudantil, a execução de uma consulta que pode falhar e garanta que o método \`conexao.fechar()\` seja sempre chamado no \`finally\`.

\`\`\`javascript
// Solução desenvolvida por Nayara e Phablo:
const conexaoSimulada = {
  aberta: false,
  abrir: function() { this.aberta = true; console.log("🔌 Conexão com banco aberta."); },
  fechar: function() { this.aberta = false; console.log("🔒 Conexão com banco encerrada no finally."); }
};

function executarConsulta(sql) {
  conexaoSimulada.abrir();
  try {
    if (!sql) throw new Error("Comando SQL vazio!");
    console.log(\`Executando comando: "\${sql}"\`);
  } catch (e) {
    console.error("Falha na consulta:", e.message);
  } finally {
    conexaoSimulada.fechar();
  }
}

executarConsulta("");
console.log("Estado final da conexão:", conexaoSimulada.aberta ? "Aberta" : "Fechada com Sucesso");
\`\`\``,
    termos: [
      { termo: "finally", descricao: "Bloco que é executado obrigatoriamente após try e catch, independentemente do desfecho.", exemplo: "finally { limparRecursos(); }" },
      { termo: "Limpeza de Recursos", descricao: "Prática de desalocar conexões, timers ou travas visuais para evitar vazamentos.", exemplo: "fecharConexao(), ocultarSpinner()" },
      { termo: "Desacoplamento de Estados", descricao: "Garantir que variáveis de status voltem ao valor neutro após operações críticas.", exemplo: "carregando = false" },
      { termo: "Fluxo Incondicional", descricao: "Comportamento em que o código roda mesmo após declarações return anteriores.", exemplo: "finally executa após return" },
      { termo: "Resiliência de Sistema", descricao: "Habilidade do software em manter-se estável e previsível diante de falhas de hardware ou software.", exemplo: "Tolerância a falhas" }
    ]
  },
  {
    aula: 35,
    modulo: "Módulo 5: Tratamento de Erros e Boas Práticas",
    titulo: "Padrões de Nomenclatura, Clean Code e Como Evitar Nesting",
    teoria: `Código limpo (**Clean Code**) é aquele que é fácil de ler, compreender e manter por qualquer membro da equipe. No JavaScript profissional, adotar convenções consagradas é indispensável.

### 1. Padrões de Nomenclatura:
- **camelCase:** Para variáveis, propriedades e funções (\`totalAulas\`, \`calcularMediaFinal\`).
- **PascalCase:** Para classes e funções construtoras (\`EstudanteCESAR\`, \`ErrorManager\`).
- **UPPER_SNAKE_CASE:** Para constantes globais e de configuração (\`LIMITE_TENTATIVAS\`, \`URL_BASE_API\`).

### 2. Evitando o Efeito Seta (Arrow Anti-Pattern / Deep Nesting):
Aninhar múltiplos níveis de \`if\` dentro de \`if\` dentro de laços gera uma "seta" visual no código que dificulta enormemente a leitura.
- **A Solução:** Use **Early Return (Retorno Antecipado)** com cláusulas de guarda: verifique as condições de erro primeiro e retorne imediatamente, mantendo o fluxo principal sem indentação desnecessária.`,
    exemploNarrativo: `**Khetlen** e **Hevelyn** estão refatorando o módulo de inscrição em projetos do 1º Ano. **Khetlen** substitui um código espaguete com 4 níveis de indentação por um código limpo com cláusulas de guarda e retornos antecipados:`,
    codigoExemplo: `// Refatoração profissional realizada por Khetlen e Hevelyn
// Código Limpo com Early Return (Sem nesting profundo!):
function validarInscricaoEstudante(aluno) {
  if (!aluno) {
    return { valido: false, motivo: "Dados do aluno não fornecidos." };
  }
  if (!aluno.matriculado) {
    return { valido: false, motivo: "Estudante não possui matrícula ativa." };
  }
  if (aluno.idade < 14) {
    return { valido: false, motivo: "Idade insuficiente para o projeto." };
  }
  if (aluno.rendimento < 7.0) {
    return { valido: false, motivo: "Rendimento mínimo exigido é 7.0." };
  }

  // Caminho feliz em linha plana e legível!
  return { valido: true, motivo: "Inscrição aprovada com êxito!" };
}

const estudanteKhetlen = { nome: "Khetlen", matriculado: true, idade: 15, rendimento: 8.5 };
const resultadoInscricao = validarInscricaoEstudante(estudanteKhetlen);
console.log(\`Resultado de Khetlen: \${resultadoInscricao.motivo}\`);`,
    desafioResolvido: `### 🛠️ Desafio da Aula: Refatoração de Código com Nomenclatura Semântica
**Problema:** Refatore um trecho de código obscuro com variáveis de uma letra (\`let x = 10; function p(a, b) { ... }\`) para nomes semânticos e autoexplicativos.

\`\`\`javascript
// Solução refatorada por Khetlen e Hevelyn:
// Versão Legível e Semântica:
const TAXA_MATRICULA_PADRAO = 50.00;

function calcularCustoTotalCurso(numeroMeses, mensalidadeBase, cupomDesconto = 0) {
  const subtotalMensalidades = numeroMeses * mensalidadeBase;
  const valorDesconto = subtotalMensalidades * (cupomDesconto / 100);
  const totalComDesconto = subtotalMensalidades - valorDesconto;
  
  return totalComDesconto + TAXA_MATRICULA_PADRAO;
}

console.log("Custo anual calculado com semântica limpa:", calcularCustoTotalCurso(10, 300.00, 10));
\`\`\``,
    termos: [
      { termo: "Clean Code", descricao: "Filosofia de escrita de código legível, expressivo, simples e de fácil manutenção.", exemplo: "Nomes descritivos e funções curtas" },
      { termo: "camelCase", descricao: "Padrão de escrita onde a primeira palavra é minúscula e as seguintes começam com maiúscula.", exemplo: "calcularMediaFinal" },
      { termo: "PascalCase", descricao: "Padrão onde todas as palavras iniciam com letra maiúscula (usado em classes).", exemplo: "class PerfilUsuario {}" },
      { termo: "Early Return", descricao: "Padrão de projeto que finaliza a função logo no início se as condições mínimas falharem.", exemplo: "if (!valido) return;" },
      { termo: "Arrow Anti-Pattern", descricao: "Má prática de aninhar múltiplos if/else gerando formato visual de seta e difícil leitura.", exemplo: "if { if { if { ... } } }" }
    ]
  },
  {
    aula: 36,
    modulo: "Módulo 5: Tratamento de Erros e Boas Práticas",
    titulo: "Gestão de Complexidade: Ternários, Arrow Functions e Decisões",
    teoria: `Saber escolher a estrutura de controle certa para cada situação é uma das habilidades que diferenciam programadores iniciantes de profissionais.

### Guia Decisório: Quando usar cada estrutura?
1. **Operador Ternário:** Use para atribuições condicionais simples de uma única linha. **Nunca use ternários aninhados** para testar mais de 2 condições.
2. **\`if...else\`:** Use para regras de negócio com limites lógicos contínuos (ex: \`nota >= 7.0 && frequencia >= 75\`), condições compostas ou quando blocos de código executarem ações múltiplas.
3. **\`switch-case\`:** Use quando você estiver avaliando uma **única variável discreta** com mais de 3 ou 4 valores possíveis (ex: dias da semana, estados de máquina, categorias de usuários).
4. **Objetos de Configuração / Dicionários (Map):** Em vez de switches gigantescos, crie um objeto com chaves correspondentes aos casos e valores com as funções a serem executadas.`,
    exemploNarrativo: `**Lara** e **João Guilherme** estão projetando o motor de cálculo de recompensas dos jogos educativos do 1º Ano. **Lara** substitui um \`switch\` longo por um objeto de consulta direto (Lookup Table), reduzindo 30 linhas de código para apenas 4:`,
    codigoExemplo: `// Lara cria uma tabela de consulta (Lookup Table) elegante
const multiplicadoresMissao = {
  facil: 1.0,
  medio: 1.5,
  dificil: 2.0,
  boss: 3.5
};

function calcularRecompensaMissao(nivelDificuldade, moedasBase) {
  // João Guilherme usa fallback com operador nullish coalescing (??)
  const multiplicador = multiplicadoresMissao[nivelDificuldade] ?? 1.0;
  return moedasBase * multiplicador;
}

console.log("Recompensa Missão Fácil:", calcularRecompensaMissao("facil", 100));
console.log("Recompensa Missão Boss Final:", calcularRecompensaMissao("boss", 100));
console.log("Recompensa Nível Desconhecido (usa padrão):", calcularRecompensaMissao("secreto", 100));`,
    desafioResolvido: `### 🛠️ Desafio da Aula: Simplificação de Decisões de Status
**Problema:** Substitua uma série de 4 \`if-else\` que atribuem uma cor de badge a um status por um objeto de mapeamento direto.

\`\`\`javascript
// Solução criada por Lara e João Guilherme:
const CORES_STATUS = {
  pendente: "#f59e0b",
  aprovado: "#10b981",
  rejeitado: "#ef4444",
  em_analise: "#3b82f6"
};

const obterCorStatus = status => CORES_STATUS[status] || "#6b7280";

console.log("Cor para status 'aprovado':", obterCorStatus("aprovado"));
console.log("Cor para status inexistente:", obterCorStatus("desconhecido"));
\`\`\``,
    termos: [
      { termo: "Lookup Table", descricao: "Padrão que substitui estruturas switch/if longas por um objeto literal com chaves e valores.", exemplo: "const mapa = { a: 1, b: 2 };" },
      { termo: "Operador ?? (Nullish)", descricao: "Retorna o lado direito somente se o esquerdo for null ou undefined (mais seguro que ||).", exemplo: "const v = x ?? 'padrao';" },
      { termo: "Complexidade Ciclomática", descricao: "Métrica de software que quantifica o número de caminhos independentes no código-fonte.", exemplo: "Menos ifs = menor complexidade" },
      { termo: "Refatoração de Decisão", descricao: "Estratégia de trocar estruturas condicionais por polimorfismo ou tabelas de busca.", exemplo: "Substituir 10 cases por mapa" },
      { termo: "Legibilidade", descricao: "Facilidade com que um ser humano consegue inspecionar e entender o propósito do código.", exemplo: "Código limpo e intuitivo" }
    ]
  },
  {
    aula: 37,
    modulo: "Módulo 5: Tratamento de Erros e Boas Práticas",
    titulo: "Qualidade e Padronização: ESLint e Prettier",
    teoria: `Em times de engenharia modernos, manter a coerência de estilo e evitar erros comuns é automatizado por meio de duas ferramentas indispensáveis: **ESLint** e **Prettier**.

### 1. ESLint (Linter de Código):
- Analisa estaticamente o código-fonte em busca de problemas **sem precisar executá-lo**.
- Identifica variáveis não utilizadas (\`no-unused-vars\`), uso de variáveis antes de declarar, igualdades fracas (\`==\` ao invés de \`===\`), imports órfãos e falhas de lógica.
- Pode aplicar regras globais consagradas da comunidade (ex: Airbnb, Google, StandardJS).

### 2. Prettier (Formatador de Código Opinioso):
- Foca na **formatação estética e consistência visual**: tamanho máximo da linha (print width), uso de aspas simples vs duplas, vírgula no final (trailing commas), ponto e vírgula obrigatório ou opcional, e tamanho da indentação (2 ou 4 espaços).
- Integra-se diretamente ao VS Code para formatar o arquivo automaticamente ao salvar (**Format on Save**).`,
    exemploNarrativo: `**Nayara** e **Phablo** estão configurando as ferramentas de qualidade no repositório de projetos do 1º Ano. **Nayara** cria o arquivo de regras do Prettier e **Phablo** demonstra como o ESLint identifica e previne erros comuns antes mesmo do código ir para a produção:`,
    codigoExemplo: `// Exemplo de código padronizado segundo as regras de ESLint e Prettier
// configuradas por Nayara e Phablo:

const configuracaoProjeto = {
  projeto: "Plataforma Educacional CESAR",
  turma: "1º Ano",
  anoLetivo: 2026,
  regrasAtivas: ["eqeqeq", "no-unused-vars", "prefer-const"]
};

// Função formatada: indentação de 2 espaços, aspas duplas, ponto e vírgula consistente
function verificarQualidadeCodigo(regras) {
  console.log(\`Auditando projeto: \${configuracaoProjeto.projeto}\`);

  regras.forEach((regra) => {
    console.log(\`✅ Regra ativa no ESLint: \${regra}\`);
  });
}

verificarQualidadeCodigo(configuracaoProjeto.regrasAtivas);`,
    desafioResolvido: `### 🛠️ Desafio da Aula: Simulação de Validador de Regras de Linter
**Problema:** Crie uma função que receba uma linha de código como string e verifique se ela viola a regra "no-var" (uso da palavra-chave var) e a regra "eqeqeq" (uso de == sem o terceiro sinal).

\`\`\`javascript
// Solução criada por Nayara e Phablo:
function simularLinter(codigoLinha) {
  const avisos = [];

  if (/\\bvar\\b/.test(codigoLinha)) {
    avisos.push("🚨 [no-var] Evite o uso de 'var'. Prefira 'let' ou 'const'.");
  }
  if (/[^!=]==[^=]/.test(codigoLinha)) {
    avisos.push("⚠️ [eqeqeq] Use igualdade estrita '===' em vez de '=='.");
  }

  return avisos.length > 0 ? avisos : ["✅ Nenhum problema detectado pelo Linter."];
}

console.log(simularLinter("var total = 10;"));
console.log(simularLinter("if (nota == 10) {}"));
console.log(simularLinter("const media = 8.5;"));
\`\`\``,
    termos: [
      { termo: "ESLint", descricao: "Ferramenta de análise estática de código que detecta erros sintáticos, padrões ruins e vulnerabilidades.", exemplo: "npx eslint ." },
      { termo: "Prettier", descricao: "Formatador de código com suporte a regras consistentes de indentação, aspas e espaçamento.", exemplo: "npx prettier --write ." },
      { termo: "Análise Estática", descricao: "Avaliação do código-fonte sem a necessidade de executá-lo no navegador ou terminal.", exemplo: "Checagem de tipagem/linter" },
      { termo: "Format on Save", descricao: "Recurso da IDE que roda o formatador automaticamente toda vez que o arquivo é salvo.", exemplo: "Configuração do VS Code" },
      { termo: "Regra eqeqeq", descricao: "Regra do ESLint que obriga o uso de operadores de igualdade estrita (=== e !==).", exemplo: "x === y obrigatório" }
    ]
  }
];
