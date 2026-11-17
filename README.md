<div align="center">

# 📓 Caderno do Tutor — CESAR School

**Menos trabalho manual. Mais tempo para ensinar.**  
Plataforma inteligente que automatiza a sincronização com o **Google Classroom**, calcula matrizes de desempenho em tempo real (**1º Ano, 2º Ano e EJA**), gera relatórios prontos para **WhatsApp** e compila apostilas técnicas de **JavaScript** e **Jogos RPG com Node.js**.

[![Node.js](https://img.shields.io/badge/Node.js-v18%2B-339933?style=for-the-badge&logo=node.js&logoColor=white)](https://nodejs.org)
[![Express](https://img.shields.io/badge/Express-v5.2-000000?style=for-the-badge&logo=express&logoColor=white)](https://expressjs.com)
[![Puppeteer](https://img.shields.io/badge/Puppeteer-v25-40B5A4?style=for-the-badge&logo=puppeteer&logoColor=white)](https://pptr.dev)
[![Tests](https://img.shields.io/badge/Testes-220%20Passaram%20(100%25)-10b981?style=for-the-badge&logo=checkmarx&logoColor=white)](tests/run_tests.js)
[![License: MIT](https://img.shields.io/badge/Código-MIT-blue?style=for-the-badge)](LICENSE)

> 🎬 **Vídeo de Lançamento:** *Em breve!*

[Funcionalidades](#-o-que-o-caderno-do-tutor-faz) • [Demonstração](#-tour-visual-pelo-sistema) • [Como Usar](#-como-rodar-na-sua-máquina) • [Testes](#-testes-automatizados) • [Autor & Redes](#-autor--contato) • [Licença](#-licença)

</div>

---

## ⚡ Por que usar o Caderno do Tutor?

Quem dá aula ou faz tutoria sabe: abrir turma por turma no Google Classroom, conferir quem entregou cada Google Forms e montar avisos no WhatsApp consome horas toda semana.

O **Caderno do Tutor** resolve isso em um único painel local:

1. **Conecta** ao seu Google Classroom com segurança (sessão Chrome isolada localmente).
2. **Extrai** entregas de atividades e formulários automaticamente.
3. **Calcula** matrizes de progresso por turma (**1º Ano**, **2º Ano** e **EJA**), considerando apenas aulas já publicadas ou o curso completo.
4. **Formata** mensagens de pendências prontas para colar no WhatsApp (da turma inteira ou de um aluno específico) e exporta planilhas seguras (`CSV` / `TXT`).
5. **Compila** apostilas completas de **JavaScript (60 aulas)** e **Jogos RPG com Node.js (14 aulas)** otimizadas para leitura e impressão em PDF.

---

## 🧩 O que o Caderno do Tutor faz

| Recurso | Como funciona na prática |
|---|---|
| **Painel Multi-Turmas** | Alterne entre turmas de **1º Ano**, **2º Ano** e **EJA** com layout responsivo para desktop, tablet e celular. |
| **Sincronização Inteligente** | Suporte nativo a URLs `/c/`, `/u/n/c/`, `/w/.../t/all` e `/r/`, baixando apenas as entregas da turma ativa. |
| **Controle de Aulas (Range)** | Ative ou desative aulas individualmente ou em lote (ex: *Aula 01 até Aula 12*) para médias fiéis ao ritmo da sala. |
| **Entregas Manuais** | Marque entregas validadas presencialmente pelo tutor com registro de atribuição e reflexo imediato nos relatórios. |
| **Relatórios WhatsApp & CSV** | Copie pendências filtradas por intervalo de aulas em 1 clique ou baixe CSV UTF-8 protegido contra injeção de fórmulas. |
| **Apostilas Didáticas** | Gere em `.md`, `.html` e `.pdf` a *Apostila Master de JavaScript* (60 aulas) e o curso de *Jogos RPG com Node.js* (14 aulas). |
| **Privacidade & Reset** | Sessões do Chrome e dados de estudantes ficam fora do Git (`.gitignore`). Reset completo em 1 comando antes de compartilhar. |

---

## 📸 Tour Visual pelo Sistema

### 1. Visão Geral & Painel Multi-Turmas
![Dashboard Principal](docs/screenshots/01_dashboard_principal.png)

<details>
<summary><strong>Ver guia rápido dos controles do painel</strong></summary>

| Elemento | Função |
|---|---|
| **Guia de Início (`START`)** | Passo a passo visual para cadastrar novas turmas e conectar sua conta Google. |
| **Atualizar** | Sincroniza entregas do Google Classroom da turma selecionada. |
| **Seletor de Turma & Série** | Filtra rapidamente entre *Todas as Séries*, *1º Ano*, *2º Ano* e *EJA*. |
| **Gerenciar Aulas** | Define quais aulas já foram publicadas para cálculo preciso da média. |
| **Estudantes & Matriz** | Visualização por cards individuais ou grade completa de entregas por aula. |

</details>

### 2. Gerenciador de Aulas Publicadas (Individual e em Lote)
![Gerenciador de Aulas](docs/screenshots/02_gerenciador_aulas.png)

### 3. Central de Relatórios para WhatsApp & Exportações
![Relatório de Pendências WhatsApp](docs/screenshots/04_relatorio_whatsapp.png)

### 4. Configurações, Autenticação Google & Cadastro de Turmas
![Área do Tutor](docs/screenshots/05_area_do_tutor.png)

### 5. Apostila Master de JavaScript (60 Aulas) & Jogos RPG (14 Aulas)
| Apostila Master JavaScript (60 Aulas) | Curso de Jogos RPG com Node.js (14 Aulas) |
|---|---|
| ![Apostila Master JavaScript](docs/screenshots/06_apostila_master.png) | ![Apostila de Jogos RPG](docs/screenshots/07_apostila_jogos_rpg.png) |

---

## 🚀 Como Rodar na sua Máquina

### Pré-requisitos
- **[Node.js](https://nodejs.org/)** `v18+`
- **Google Chrome** instalado (usado pelo Puppeteer para automação do Classroom)

### 1. Clone e instale as dependências
```bash
git clone https://github.com/GeorgesBallister/caderno-do-tutor-cesar-school.git
cd caderno-do-tutor-cesar-school
npm install
```

### 2. Inicie o Dashboard Web
```bash
npm run dashboard
```
Acesse **`http://localhost:3000`** no navegador.

### 3. Configure sua primeira turma
1. Clique em **Guia de Início** ou **Configurações**.
2. Cadastre sua turma informando o **nome**, a **série** (`1º Ano`, `2º Ano` ou `EJA`) e o **link da aba Atividades** do Google Classroom.
3. Na seção **Autenticação Google Classroom**, clique em **Fazer Login** e entre com sua conta de tutor no Chrome que será aberto.
4. Volte ao painel e clique em **Atualizar**.

---

## 📜 Comandos Disponíveis

| Comando | O que faz |
|---|---|
| `npm run dashboard` | Inicia o servidor web do Dashboard na porta `3000`. |
| `npm start` | Abre o assistente interativo no terminal (CLI). |
| `npm test` | Executa toda a suíte de testes automatizados (**220 asserções**). |
| `npm run apostila` | Gera as apostilas de JavaScript e Jogos RPG em `.md` e `.html` na pasta `output/`. |
| `npm run pdf` | Converte as apostilas geradas para PDF. |
| `npm run screenshots` | Atualiza as capturas de tela em `docs/screenshots/`. |
| `npm run reset` | Remove sessões do Chrome e tokens locais de autenticação. |
| `npm run reset:completo` | Sanitiza sessões e restaura o projeto para o estado limpo inicial. |
| `npm run limpar:output` | Limpa relatórios, HTMLs e PDFs gerados em `output/`. |

---

## 🧪 Testes Automatizados

Antes de qualquer alteração ou deploy, valide a integridade completa do sistema:

```bash
npm test
```

```text
========================================================
📊 RESULTADO FINAL DOS TESTES: 220 passaram | 0 falharam
========================================================
```

Os testes cobrem estrutura de diretórios, processamento de matrizes (`1º Ano`, `2º Ano` e `EJA`), APIs do Express, geração de relatórios WhatsApp, proteção contra injeção em CSV (OWASP), entregas manuais, normalização de URLs do Classroom e integridade das apostilas.

---

## 🛡️ Segurança e Privacidade (LGPD)

O repositório foi estruturado para que **nenhum dado real de estudante ou sessão Google** vá para o GitHub:
- `puppeteer_profile/` e `data/login_status.json` ficam apenas na sua máquina.
- `data/alunos_db.csv`, `data/matriz_desempenho.json`, `data/turmas_config.json`, `data/entregas_manuais.json` e `slides_cesar_privado/` são ignorados pelo `.gitignore`.
- Sempre rode `npm run reset` (ou `npm run reset:completo`) antes de compartilhar sua pasta local.

---

## 👨‍💻 Autor & Contato

Idealizado, desenvolvido e mantido por **Georges Ballister**.

[![LinkedIn](https://img.shields.io/badge/LinkedIn-Georges%20Ballister-0A66C2?style=for-the-badge&logo=linkedin&logoColor=white)](https://www.linkedin.com/in/georges-ballister-de-oliveira/)
[![GitHub](https://img.shields.io/badge/GitHub-GeorgesBallister-181717?style=for-the-badge&logo=github&logoColor=white)](https://github.com/GeorgesBallister)
[![Email](https://img.shields.io/badge/Email-Contato%20Profissional-EA4335?style=for-the-badge&logo=gmail&logoColor=white)](mailto:georgesballister.profissional@gmail.com)

---

## 📄 Licença, Responsabilidade Local & Propriedade Intelectual

- **Código-fonte da ferramenta (Caderno do Tutor):** distribuído sob a licença **[MIT](LICENSE)** (`Copyright (c) 2026 Georges Ballister`).
- **Execução 100% Local & Isenção de Responsabilidade sobre Dados:** esta ferramenta **não é uma plataforma online** e não envia, armazena ou coleta nenhum dado em servidores externos. Todo o processamento ocorre exclusivamente na máquina local do usuário. Nos termos da licença **MIT** (*"AS IS"*, sem garantias), a responsabilidade pelo uso, guarda, privacidade e tratamento dos dados extraídos ou gerados localmente é **integral e exclusivamente do usuário** que executa o sistema.
- **Conteúdo instrucional e pedagógico:** todas as ementas, slides originais, trilhas formativas e desafios curriculares do projeto **Florescendo Talentos** pertencem exclusivamente à **CESAR School (Grupo CESAR)**.
- **Propriedade Intelectual & Arquitetura de IA:** os prompts, fluxos internos e engenharia de automação privados do autor não fazem parte deste repositório público.
