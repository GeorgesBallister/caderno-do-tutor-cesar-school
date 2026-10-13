# 🎓 Automação Acadêmica - Google Classroom, Forms & Slides (Multi-Turmas: 1º e 2º Ano)

Ecossistema automatizado para extração, auditoria de notas/respostas, download de materiais de apoio e transcrição de slides via **Node.js + Puppeteer**, com suporte completo a turmas do **1º Ano** e **2º Ano**.

---

## 📁 Estrutura de Diretórios

```text
CESAR AUTOMATIZADO/
├── src/                          # Código-fonte da aplicação
│   ├── config/
│   │   └── constants.js          # Turmas, metadados de 1º/2º ano e lista oficial de estudantes
│   └── modules/
│       ├── auth.js               # Login, troca de contas, teste de sessão e logout
│       ├── scraper.js            # Extrator de Atividades e Forms do Classroom
│       ├── matrix.js             # Compilador de matrizes de 1º e 2º ano sem duplicatas
│       ├── dashboard.js          # Servidor Express com APIs de turmas e séries
│       └── slides_downloader.js  # Download de apresentações e transcrição para Markdown
├── dashboard/                    # Interface Visual Web
│   └── index.html                # Painel interativo com seletor de turmas, 1º/2º ano e Raio-X
├── data/                         # Bases de Dados e Arquivos CSV/JSON extraídos
│   ├── alunos_db.csv             # Estudantes da turma, gerados a partir do cadastro
│   ├── desafios_forms_real.csv   # 447 atividades mapeadas com links e respostas
│   ├── matriz_desempenho.json    # Matriz compilada das 5 turmas e alunos
│   ├── slides_javascript.csv     # 60 aulas de JS com slides, desafios e projetos
│   ├── slides_html.csv           # 42 materiais de apoio de HTML catalogados
│   ├── slides_css.csv            # 22 materiais de apoio de CSS catalogados
│   ├── slides_logica.csv         # 20 aulas de Lógica com slides e documentos
│   └── resultado_extracao_real.json # Histórico de formulários por turma
├── output/                       # Super Apostilas Geradas
│   ├── Apostila_Completa.md      # Super Apostila Mestre unificada (JS, HTML, CSS, Lógica)
│   ├── Apostila_Completa_JavaScript.md # Apostila de JavaScript (60 aulas)
│   ├── Apostila_Completa_Logica.md     # Apostila de Lógica (20 aulas)
│   ├── Apostila_Completa_HTML.md       # Apostila de HTML 1 e 2 (42 apresentações)
│   └── Apostila_Completa_CSS.md        # Apostila de CSS 1 (22 apresentações)
├── downloads/                    # 144 Apresentações e Transcrições Padronizadas
│   └── slides/                   # Aulas numeradas exatamente como Aula_01 a Aula_60
│       ├── javascript/           # 60 PDFs e 60 Markdowns (.md)
│       ├── html/                 # 42 PDFs e 42 Markdowns (.md)
│       ├── css/                  # 22 PDFs e 22 Markdowns (.md)
│       └── logica/               # 20 PDFs e 20 Markdowns (.md)
├── tests/                        # Baterias de Testes de Integração
│   └── run_tests.js              # Bateria de 210 asserções, em pasta temporária (100% PASS)
├── puppeteer_profile/            # Sessão persistente autenticada do Google Chrome
├── index.js                      # Ponto de entrada CLI interativo
└── package.json                  # Dependências do projeto
```

---

## 🏫 Turmas e Séries

As turmas não ficam no código. Cada uma é cadastrada pelo tutor na Área do Tutor do painel e guardada em `data/turmas_config.json`, com a série (1º Ano, 2º Ano ou EJA). Os alunos vêm da aba **Pessoas** de cada turma no Classroom. Atividades em rascunho (Draft) no Classroom ficam fora do cálculo de "Somente Atribuídas".

---

## 💻 Painel Visual Interativo (`http://localhost:3000`)

O Dashboard conta com:
1. **Filtro de Série / Ano**:
   - `Todas as Séries`
   - `🟢 1º Ano (JavaScript)`
   - `🔵 2º Ano (HTML & CSS)`
2. **Seletor de Módulo / Turma**: Alternância instantânea entre as 5 turmas sem recarregar a página.
3. **Cards Informativos de Estudantes**: Identificação visual de cada aluno com badge de série (`1º Ano` ou `2º Ano`), barra de progresso e contador de entregas.
4. **Modal "Raio-X do Estudante"**: Ao clicar no card, abre a visualização detalhada de atividades entregues e **todas as pendências**, com botão para copiar a lista e cobrar o estudante.
5. **Tabela Dinâmica de Atividades**: Busca textual, filtro por tipo (Desafio vs Miniprojeto), filtro por pendências de um aluno específico e link direto para cada formulário.
6. **Botão "Atualizar"**: Pergunta se a atualização é de todas as turmas ou de uma turma específica (só as cadastradas) e mostra a tela de carregamento com as etapas de cada turma.
