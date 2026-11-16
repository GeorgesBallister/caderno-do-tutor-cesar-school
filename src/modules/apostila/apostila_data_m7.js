// Módulo 7: Programação Orientada a Objetos (Aulas 46 e 47)

module.exports = [
  {
    aula: 46,
    modulo: "Módulo 7: Programação Orientada a Objetos (POO)",
    titulo: "Fundamentos de POO: Classes, Construtores, Atributos e Métodos",
    teoria: `A **Programação Orientada a Objetos (POO)** é um paradigma de desenvolvimento que organiza o software em torno de entidades do mundo real representadas como **Objetos**. No ES6, o JavaScript ganhou a sintaxe formal de **\`class\`**, tornando a criação de moldes e instâncias muito mais intuitiva.

### Pilares Fundamentais:
1. **Classe (\`class\`):** O molde ou planta arquitetônica que define as características e ações comuns que os objetos daquele tipo possuirão.
2. **Objeto / Instância:** Um exemplar concreto criado na memória a partir da classe utilizando a palavra-chave **\`new\`**.
3. **Atributos:** As variáveis internas que guardam o estado ou dados do objeto (ex: \`nome\`, \`matricula\`, \`notas\`).
4. **Método Construtor (\`constructor\`):** A função especial invocada automaticamente no instante em que o objeto é criado com \`new\`, responsável por inicializar seus atributos.
5. **Métodos:** As funções pertencentes à classe que definem os comportamentos e ações que aquele objeto é capaz de executar.
6. **A Palavra-chave \`this\`:** Faz referência à **instância específica** do objeto que está executando o método naquele momento.`,
    exemploNarrativo: `**Nayara** e **Phablo** estão modelando o sistema de gestão de estudantes e turmas do 1º Ano da escola CESAR. **Nayara** cria a classe \`Estudante\` com métodos de cálculo de média e status acadêmico, e **Phablo** instancia os objetos dos colegas de classe:`,
    codigoExemplo: `// Nayara projeta a classe Estudante do 1º Ano
class Estudante {
  constructor(nome, matricula, turma) {
    this.nome = nome;
    this.matricula = matricula;
    this.turma = turma;
    this.notas = [];
    this.ativo = true;
  }

  // Método para adicionar nota
  adicionarNota(nota) {
    if (nota >= 0 && nota <= 10) {
      this.notas.push(nota);
      console.log(\`Nota \${nota} atribuída a \${this.nome}.\`);
    } else {
      console.warn("Nota inválida! Deve estar entre 0 e 10.");
    }
  }

  // Método para calcular a média
  calcularMedia() {
    if (this.notas.length === 0) return 0;
    const soma = this.notas.reduce((acc, curr) => acc + curr, 0);
    return soma / this.notas.length;
  }

  // Método para emitir relatório formatado
  emitirRelatorio() {
    const media = this.calcularMedia();
    const status = media >= 7.0 ? "Aprovado(a) ⭐" : "Em Recuperação";
    console.log("-----------------------------------------");
    console.log(\`🎓 Estudante: \${this.nome} | Matrícula: \${this.matricula}\`);
    console.log(\`Turma: \${this.turma} | Média: \${media.toFixed(2)} (\${status})\`);
    console.log("-----------------------------------------");
  }
}

// Phablo instancia os estudantes na memória com new
const alunaNayara = new Estudante("Nayara Fernandes", "2026-001", "1º Ano DS");
alunaNayara.adicionarNota(9.5);
alunaNayara.adicionarNota(10.0);
alunaNayara.emitirRelatorio();

const alunoPhablo = new Estudante("Phablo Henrique", "2026-002", "1º Ano DS");
alunoPhablo.adicionarNota(8.0);
alunoPhablo.adicionarNota(8.5);
alunoPhablo.emitirRelatorio();`,
    desafioResolvido: `### 🛠️ Desafio da Aula: Classe ContaBancariaEstudantil com Encapsulamento
**Problema:** Crie uma classe \`ContaEstudantil\` com titular, saldo inicial, e métodos para depositar, sacar (verificando saldo suficiente) e consultar o extrato.

\`\`\`javascript
// Solução desenvolvida por Nayara e Phablo:
class ContaEstudantil {
  constructor(titular, saldoInicial = 0) {
    this.titular = titular;
    this.saldo = saldoInicial;
  }

  depositar(valor) {
    if (valor <= 0) return "Depósito deve ser positivo";
    this.saldo += valor;
    return \`Depositado R$ \${valor.toFixed(2)}. Novo saldo: R$ \${this.saldo.toFixed(2)}\`;
  }

  sacar(valor) {
    if (valor > this.saldo) {
      return \`Saldo insuficiente para sacar R$ \${valor.toFixed(2)}. Disponível: R$ \${this.saldo.toFixed(2)}\`;
    }
    this.saldo -= valor;
    return \`Saque de R$ \${valor.toFixed(2)} efetuado com sucesso!\`;
  }
}

const contaNayara = new ContaEstudantil("Nayara Fernandes", 150.00);
console.log(contaNayara.depositar(50));
console.log(contaNayara.sacar(70));
console.log(contaNayara.sacar(300));
\`\`\``,
    termos: [
      { termo: "class", descricao: "Palavra-chave do ES6 para declarar uma classe que serve de modelo para criação de objetos.", exemplo: "class Carro {}" },
      { termo: "constructor", descricao: "Método especial de inicialização chamado no instante em que o objeto é instanciado com new.", exemplo: "constructor(nome) { this.nome = nome; }" },
      { termo: "this", descricao: "Palavra-chave que referencia o objeto corrente em execução dentro do contexto da classe.", exemplo: "this.saldo = 0;" },
      { termo: "new", descricao: "Operador que aloca um novo bloco de memória e instancia um objeto a partir de uma classe.", exemplo: "const aluno = new Estudante();" },
      { termo: "Método", descricao: "Função que pertence a uma classe e define as ações operáveis pelo objeto.", exemplo: "aluno.calcularMedia()" }
    ]
  },
  {
    aula: 47,
    modulo: "Módulo 7: Programação Orientada a Objetos (POO)",
    titulo: "Herança, Polimorfismo e a Palavra-chave super",
    teoria: `**Herança** é o mecanismo de POO que permite que uma classe filha (**subclasse**) herde todos os atributos e métodos de uma classe pai (**superclasse**), promovendo máxima reutilização e especialização de código.

### Recursos Fundamentais:
1. **\`extends\`:** Palavra-chave usada para estabelecer o vínculo de herança entre classes: \`class Monitor extends Estudante {}\`.
2. **\`super()\` no Construtor:** Em classes derivadas, o construtor filho **deve chamar \`super(...)\`** antes de tentar acessar qualquer propriedade via \`this\`. O \`super\` invoca o construtor da classe ancestral.
3. **Polimorfismo e Sobrescrita de Métodos (Override):** A subclasse pode redefinir um método herdado da classe pai para fornecer um comportamento especializado mantendo a mesma assinatura.
4. **Chamada a Métodos Pai com \`super.metodo()\`:** Permite executar a lógica original da classe pai e complementá-la com novas regras na subclasse.`,
    exemploNarrativo: `**Hevelyn** e **João Guilherme** estão expandindo o ecossistema acadêmico do 1º Ano criando classes especializadas para **Monitores** de Laboratório e **Professores**, herdando de uma classe base \`PessoaCESAR\`:`,
    codigoExemplo: `// Classe Base (Pai) desenvolvida por Hevelyn
class PessoaCESAR {
  constructor(nome, email) {
    this.nome = nome;
    this.email = email;
  }

  apresentar() {
    return \`Olá! Sou \${this.nome}, membro da comunidade CESAR (\${this.email}).\`;
  }
}

// Subclasse (Filha) criada por João Guilherme com Herança e Especialização
class MonitorEstudantil extends PessoaCESAR {
  constructor(nome, email, disciplinaMonitorada, bolsaMensal) {
    // super() invoca o construtor da classe PessoaCESAR
    super(nome, email);
    this.disciplinaMonitorada = disciplinaMonitorada;
    this.bolsaMensal = bolsaMensal;
  }

  // Sobrescrita Polimórfica: redefine apresentar() com detalhes da monitoria
  apresentar() {
    const saudacaoBase = super.apresentar(); // Reaproveita a classe pai!
    return \`\${saudacaoBase} Atuo como Monitor(a) de \${this.disciplinaMonitorada}.\`;
  }

  agendarPlantaoDuvidas(horario) {
    console.log(\`📅 \${this.nome} agendou plantão de dúvidas para: \${horario}.\`);
  }
}

// Instanciando a monitora Hevelyn Tavares
const monitoraHevelyn = new MonitorEstudantil(
  "Hevelyn Tavares",
  "hevelyn@aluno.exemplo.edu.br",
  "JavaScript e Algoritmos",
  400.00
);

console.log(monitoraHevelyn.apresentar());
monitoraHevelyn.agendarPlantaoDuvidas("Quinta-feira às 14h30");`,
    desafioResolvido: `### 🛠️ Desafio da Aula: Sistema Polimórfico de Funcionários da Escola
**Problema:** Crie uma classe \`Colaborador\` com método \`calcularSalario()\` e crie as subclasses \`Instrutor\` (salário base + bônus de hora-aula) e \`Estagiario\` (bolsa fixa), demonstrando o polimorfismo.

\`\`\`javascript
// Solução criada por Hevelyn e João Guilherme:
class Colaborador {
  constructor(nome, salarioBase) {
    this.nome = nome;
    this.salarioBase = salarioBase;
  }
  calcularRendimentoMensal() {
    return this.salarioBase;
  }
}

class Instrutor extends Colaborador {
  constructor(nome, salarioBase, horasExtras, valorHora) {
    super(nome, salarioBase);
    this.horasExtras = horasExtras;
    this.valorHora = valorHora;
  }
  calcularRendimentoMensal() {
    return this.salarioBase + (this.horasExtras * this.valorHora);
  }
}

class Estagiario extends Colaborador {
  // Mantém rendimento fixo herdado
}

const professor = new Instrutor("Professor Carlos", 4500, 10, 60);
const estagiario = new Estagiario("Khetlen", 1200);

console.log(\`Rendimento Professor: R$ \${professor.calcularRendimentoMensal().toFixed(2)}\`);
console.log(\`Rendimento Estagiário: R$ \${estagiario.calcularRendimentoMensal().toFixed(2)}\`);
\`\`\``,
    termos: [
      { termo: "extends", descricao: "Palavra-chave usada na declaração de classes para criar uma relação de herança com uma superclasse.", exemplo: "class Monitor extends Aluno {}" },
      { termo: "super()", descricao: "Função que invoca o construtor da classe pai; obrigatório antes de usar this na classe filha.", exemplo: "super(nome, idade);" },
      { termo: "Herança", descricao: "Princípio da POO onde classes filhas herdam campos e métodos de uma classe ancestral.", exemplo: "Reúso de atributos comuns" },
      { termo: "Polimorfismo", descricao: "Habilidade de classes filhas tratarem o mesmo método com comportamentos distintos e especializados.", exemplo: "sobrescrita de método" },
      { termo: "Override (Sobrescrita)", descricao: "Substituição da implementação de um método herdado pelo método implementado na subclasse.", exemplo: "apresentar() reescrito" }
    ]
  }
];
