# Contrato de Design — CESAR Automatizado

## 1. Propósito e Público
- **Público:** Tutores, coordenadores pedagógicos e docentes da CESAR School (Grupo CESAR).
- **Propósito:** Oferecer uma visão imediata, sem ruído cognitivo, do progresso real dos estudantes em desafios de programação (JavaScript, HTML, CSS e Lógica), facilitando intervenções pedagógicas e o envio de relatórios objetivos aos responsáveis.

---

## 2. Ação Principal
- **Visibilidade Instantânea:** Identificar rapidamente estudantes com entregas pendentes ou em risco por turma e intervalo de aulas.
- **Despacho Objetivo:** Copiar listas de pendências formatadas em um clique para envio direto via WhatsApp.
- **Estudo Impresso & Digital:** Disponibilizar apostilas didáticas completas com diagramação 2-up sem poluição visual nas capas e com quebras de página controladas por aula.

---

## 3. Preservar
- **Paleta Editorial Aprovada:** Tons de papel aquecido, contraste rigoroso, sem estética genérica de dashboards "dark tech" ou gradientes vazios.
- **Privacidade de Links:** No Modal Raio-X, os links externos diretos para formulários foram propositalmente suprimidos para evitar vazamento acidental em prints pedagógicos.
- **Tipografia Consistente:** Paridade tipográfica entre *Plus Jakarta Sans* (leitura humana e rótulos) e *JetBrains Mono* (números, códigos, métricas).

---

## 4. Hierarquia e Conteúdo Visual
1. **Header de Navegação:**
   - Identidade da CESAR School (Grupo CESAR), status da sessão com o Google Classroom e botões de ação global (WhatsApp, Apostilas, Sanitização).
2. **KPIs de Desempenho:**
   - 4 cartões de estatísticas com números grandes em destaque: Total de Estudantes, Taxa Global de Entregas, Total de Pendências e Turmas Ativas.
3. **Barra de Controle de Turmas & Filtros:**
   - Tabs limpas de seleção de turma, range de aulas (De / Até) e chave seletora "Somente Aulas Habilitadas".
4. **Matriz de Alunos x Desafios:**
   - Tabela densa e legível, com células indicadoras de status (Verde para Entregue, Âmbar/Vermelho para Pendente) e barra de progresso individual.
5. **Modal Raio-X:**
   - Visão aprofundada de um estudante específico com botão de cópia de pendências formatada em Markdown com emojis pedagógicos.

---

## 5. Tokens de Design Oficiais

| Token | Valor Hex / CSS | Uso |
| :--- | :--- | :--- |
| `--bg-cream` | `#FDFBF7` | Fundo principal da aplicação (textura editorial) |
| `--bg-paper` | `#F5F0E8` | Fundo de containers secundários e cabeçalhos |
| `--bg-card` | `#FFFFFF` | Superfície de cartões e modais |
| `--border-subtle` | `#E2D9CC` | Bordas e divisores discretos |
| `--text-navy` | `#1A1A2E` | Tipografia primária (alto contraste, tom grafite/navy) |
| `--text-muted` | `#64748B` | Textos secundários, legendas e metadados |
| `--accent-indigo` | `#4F46E5` | Acentos interativos, botões primários e abas ativas |
| `--status-emerald` | `#059669` | Sucesso, 100% entregue, badges positivas |
| `--status-amber` | `#F59E0B` | Atenção, pendências moderadas (60-79%) |
| `--status-rose` | `#E11D48` | Crítico, pendências severas (<60%) |

---

## 6. Responsividade, Impressão e Acessibilidade
- **Acessibilidade (WCAG AA):** Todas as combinações de cores entre texto e fundo cumprem a razão de contraste mínima de 4.5:1.
- **Redução de Movimento:** Respeito à flag `@media (prefers-reduced-motion: reduce)` para transições instantâneas quando requisitado pelo usuário.
- **Estilos de Impressão (`@media print`):**
  - Ocultação de barras de navegação, botões de ação e menus interativos.
  - Quebra forçada de página (`page-break-after: always`) entre módulos e aulas nas apostilas.
  - Otimização para impressão econômica sequencial em folha A4 (2 páginas por folha / 2-Up).

---

## 7. Registro de Decisões de Design

| Componente | Decisão | Racional Pedagógico |
| :--- | :--- | :--- |
| **Capas de Apostila** | Removidos badges como "Otimizado para Impressão 2-Up" e "ECMAScript 2026" | Evitar poluição visual desnecessária para estudantes iniciantes |
| **Modal Raio-X** | Substituição de URLs de formulários por lista pura de nomes de aulas | O tutor necessita apenas do resumo descritivo para copiar e colar no WhatsApp |
| **Badges de Aulas** | Troca de "Aula 01 de 60" por numeração limpa "Aula 01" | Foco na aula atual sem gerar ansiedade cognitiva sobre o total de tópicos |

## 7. Identidade Humaaans (painel)
- **Escopo:** somente o painel (`dashboard/`). As apostilas mantêm o design editorial próprio e não seguem esta seção.
- **Ilustrações:** kit Humaaans (CC0) em `dashboard/assets/humaaans/`. Avatares de estudantes são gerados por nome (`dashboard/js/humaaans.js`; sprite em `humaaans-sprite.js`, regenerado por `node scripts/gerar_sprite_avatares.js`).
- **Tokens:** definidos em `dashboard/css/humaaans.css` e na paleta do Tailwind (cores trocadas em `index.html`): tinta ameixa `#27112D`, azul `#2B44FF`, lavanda `#EEF0FF`, pêssego `#FFF1DF`, menta `#E3F4F1`, sucesso verde-azulado `#0F7B6C`, atenção laranja, crítico `#DB2721`.
- **Tipografia:** Fraunces (títulos), Plus Jakarta Sans (interface), JetBrains Mono (códigos).
- **Componentes:** botões em pílula (primário azul sólido, secundário branco com contorno azul), cartões planos de cantos grandes, KPIs em blocos de cor, personagens em estados vazios e modais.
- **Os tokens da seção 5 acima são a paleta anterior; vale esta seção.**
