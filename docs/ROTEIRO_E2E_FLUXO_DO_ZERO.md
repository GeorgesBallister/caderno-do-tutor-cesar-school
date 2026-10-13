# Roteiro E2E: validação do fluxo do zero

Use este roteiro para validar o sistema vazio. Antes de começar, rode `npm run limpar:output` e `npm run reset:completo`. Marque cada item conforme o resultado. Quando o resultado esperado não acontecer, anote o que apareceu.

## Estado inicial esperado

- [ ] `data/turmas_config.json` está zerado: sem turmas, sem alunos e sem nome de tutor.
- [ ] Não existem `data/matriz_desempenho.json`, `data/resultado_extracao_real.json`, `data/alunos_db.csv`, `data/desafios_forms_real.csv`, `data/aulas_habilitadas.json` nem `data/login_status.json`.
- [ ] `output/` contém só `.gitkeep`.
- [ ] `puppeteer_profile/` está vazio (sem sessão Google).
- [ ] Ao abrir o painel, ele mostra "Nenhuma turma cadastrada", sem nenhum alerta de erro e sem filtros de ano.

Para subir o painel: `npm run dashboard` e abra http://localhost:3000.

## 1. Login do tutor no Google

- [ ] Abra a CLI com `npm start`, escolha **[6] Gerenciar Login** e depois **[1] Fazer Login**. (Alternativa: `FAZER_LOGIN.bat`, ou o botão de conexão no painel.)
- [ ] Uma janela do Chrome abre. Faça o login de uma conta de teste do tutor.
- [ ] Quando o Classroom carregar, a janela fecha sozinha.
- [ ] `data/login_status.json` foi criado com `"status": "authenticated"`.
- [ ] O status de sessão no painel aparece como conectado.

Se o Chrome não abrir por bloqueio do Windows, use o Chrome instalado no sistema só para este teste, definindo `PUPPETEER_EXECUTABLE_PATH` com o caminho do `chrome.exe`.

## 2. Cadastro de turma e primeira atualização

- [ ] No painel, abra **Área do Tutor** e cadastre uma turma:
  - Nome: `Turma Teste A (1º Ano)`
  - URL: a aba **Atividades** de uma turma real sua (para o teste com dados reais) ou uma URL fictícia (para o teste sem formulários).
  - Ano: `1º Ano`
- [ ] Logo após salvar, a **tela de carregamento** aparece sozinha, sem a visão geral vazia por trás. Ela mostra as etapas reais: "Buscando dados do Classroom", "Lendo atividades" e "Descobrindo alunos", com o nome da turma.
- [ ] Ao terminar, o botão **Fechar** aparece. Com URL fictícia, o resultado é "Não foi possível atualizar", com a turma marcada como **Sem desafios**.
- [ ] A turma aparece no seletor. O filtro **1º Ano** aparece, e os filtros **2º Ano** e **EJA** não aparecem.
- [ ] Após a primeira atualização, `data/turmas_config.json` tem em `estudantes` os alunos listados na aba **Pessoas** do Classroom (seção Students). Quem não tem e-mail identificado fica sem e-mail.
- [ ] Os e-mails vêm só das respostas com o domínio `@aluno.educacao.pe.gov.br`. Um e-mail vincula ao aluno quando o primeiro e o último nome dele aparecem na parte antes do `@`, e só se o vínculo for único. Outros domínios são ignorados.
- [ ] Na tela de carregamento, "Alunos encontrados: Z" mostra a lista do Classroom, com aviso dos alunos sem e-mail e dos e-mails que não casaram com nenhum aluno.
- [ ] Clique em **Atualizar**, escolha **Todas as turmas** e confirme. A tela de carregamento aparece de novo. Ao terminar, a turma passa a mostrar 2 alunos.

## 3. Atualizar: escolha e tela de carregamento

- [ ] O botão **Atualizar** do cabeçalho abre a pergunta "Deseja atualizar todas as turmas ou uma turma específica?".
- [ ] Em **Uma turma específica**, o seletor lista só as turmas cadastradas.
- [ ] Não existe mais o botão **Sincronizar**.
- [ ] Com URL fictícia, a turma fica com **0 atividades**. Não aparecem atividades inventadas: o sistema só mostra desafios que vieram do Classroom.

## 4. Painel vazio e com dados

- [ ] Com a turma sem formulários: KPIs zerados, nenhuma atividade na matriz e nenhum alerta de erro ao navegar entre as telas.
- [ ] Com alunos cadastrados: os dois alunos aparecem, com 0 atividades e 0% de progresso.
- [ ] Nenhum alerta "Erro ao carregar dados da API" aparece ao carregar ou navegar. (Esse alerta vinha de um erro de código, `activePageId is not defined`, corrigido nesta rodada.)

## 5. Relatório de WhatsApp

**Caso A: turma sem alunos**

- [ ] Gere o relatório com **Copiar Pendências (WhatsApp)** no painel ou com CLI **[8]**.
- [ ] Resultado esperado: `🎉 PARABÉNS! NENHUMA PENDÊNCIA ENCONTRADA NA TURMA TESTE A (1º ANO)!`.

**Caso B: turma com alunos e sem atividades**

- [ ] Gere o relatório.
- [ ] Resultado esperado: o mesmo "PARABÉNS". Sem atividades reais do Classroom, não há o que cobrar. Antes desta correção, o sistema cobrava 120 atividades inventadas.

**Caso C: sem nenhuma turma**

- [ ] Abra a tela de Relatórios sem turmas. Resultado esperado: a mensagem "Cadastre uma turma para gerar o relatório de pendências.", sem alerta de erro.

**Exportação**

- [ ] **Exportar CSV** baixa um arquivo com BOM UTF-8 e as colunas `TURMA, ANO, AULA, ATIVIDADE, TIPO, LINK, ALUNO_PENDENTE, EMAIL_ALUNO`.
- [ ] **Exportar TXT** baixa o mesmo texto do WhatsApp, com links.
- [ ] `GET /api/relatorio-whatsapp?turma=...` antes de existir matriz responde 404 com a mensagem "Ainda não há dados para esta turma. Atualize a turma primeiro.", não 500.

## 6. Encerramento

- [ ] Rode `npm run limpar:output` para apagar as apostilas e relatórios gerados.
- [ ] Rode `npm run reset:completo` para voltar ao sistema vazio.
- [ ] Confirme que `git status` não lista nenhum arquivo de `data/` ou `output/` além de `output/.gitkeep` e `data/turmas_config.example.json`.

## Testes automatizados

- **`npm test`** roda numa pasta temporária com um cadastro fictício (turmas e alunos de teste). Ao final, passe ou falhe, essa pasta é apagada. `data/` e `output/` do projeto não são lidos para gravação nem alterados, então ela pode rodar a qualquer momento, inclusive no estado vazio deste roteiro.

## Estado dos problemas

**Corrigidos**

| Problema | Onde | O que mudou |
|---|---|---|
| "Buscar Atualizações" falhava com `TURMAS_CONFIG is not defined` | `src/modules/dashboard.js` | Usa o cadastro. Turma inexistente responde 404. |
| Alerta "Erro ao carregar dados da API: activePageId is not defined" | `dashboard/index.html` | A página ativa é registrada em `navigateTo`. |
| Extração sem formulários gravava lista vazia por cima dos dados da turma e respondia "sucesso" | `src/modules/scraper.js`, `src/modules/dashboard.js` | Não grava nada quando não há formulários. Responde 422 com a causa. |
| Atividades inventadas (grade padrão) apareciam para turmas sem formulários | `src/modules/matrix.js` | Função removida. Sem formulário, a turma fica com 0 atividades. |
| Turma sem campo `modulo` quebrava o processamento de todas as turmas | `src/modules/matrix.js` | Não usa mais o campo fixo. |
| `reset:completo` copiava turmas e alunos de exemplo para o cadastro | `scripts/sanitizar_projeto.js` | Zera o cadastro e apaga os dados derivados. |
| Turmas e nomes fixos no código (Javascript 2, Javascript 3, CSS 1) | `src/modules/matrix.js`, `src/modules/habilitadas.js`, `src/modules/dashboard.js` | Removidos. A regra de publicação começa igual para todas as turmas. |
| Seletor e filtros de ano fixos | `dashboard/index.html` | Mostram só as turmas e os anos cadastrados. |
| Botão **Sincronizar** | `dashboard/index.html` | Removido. |
| Tela de Relatórios com erro quando não há turma ou matriz | `dashboard/index.html`, `src/modules/dashboard.js` | Mostra mensagem e responde 404 com explicação. |
| Atividades em rascunho (Draft) no Classroom contavam como publicadas | `src/modules/scraper.js`, `src/modules/habilitadas.js` | Cada atualização lê Posted/Draft de cada item e grava em `aulas_habilitadas.json`. Rascunho sai do "Somente Atribuídas". |
| Lista de alunos vazia: o scraper descartava todo e-mail de resposta | `src/modules/scraper.js`, `src/config/constants.js` | Alunos vêm da aba Pessoas. E-mail só do domínio `@aluno.educacao.pe.gov.br`, vínculo por nome único. |
| Testes gravavam em `data/` e falhavam com dados reais | `tests/run_tests.js` | Pasta temporária com cadastro fictício, apagada ao final. 210 asserções. |
| Sessão do Google expirada aparecia como "Sem desafios" e o painel dizia "conectada" | `src/modules/scraper.js`, `src/modules/auth.js`, `src/modules/atualizacao.js`, `dashboard/index.html` | Login pedido pelo Classroom é detectado: a atualização para, o status vira "expirada" e o painel mostra os passos para reconectar (aviso no topo, tela de carregamento e configurações). "Verificar" faz checagem real. 216 asserções. |

**Ainda abertos**

| # | Problema | Onde | Efeito neste roteiro |
|---|---|---|---|
| 1 | Renomear turma não migra extração nem publicações | `src/modules/dashboard.js` (POST `/api/config/turmas`) | Fora deste roteiro |
| 2 | A contagem de formulários com link varia entre execuções (108, 109 e 110 na mesma turma) | `src/modules/scraper.js` | Afeta totais, não o status |
| 3 | Ajuste manual de publicação no painel é sobrescrito pelo status do Classroom na próxima atualização da mesma atividade | `src/modules/scraper.js`, `dashboard/index.html` | Decisão pendente do tutor |
