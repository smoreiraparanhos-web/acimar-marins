# Ponto de fusão: plano de construção

**Objetivo:** site completo em Astro, do gelo ao orçamento pelo WhatsApp.
**Projeto:** `docs/superpowers/specs/2026-12-22-ponto-de-fusao-design.md`
**Execução:** direta, nesta sequência. Cada tarefa termina com testes passando e um commit.

## Regras gerais
- Nenhuma dependência em execução; CSP sem `unsafe-inline`; nada inventado sobre a empresa.
- As caixas de seleção (`input[data-servico]`) são a única fonte do que foi marcado.
- WhatsApp de teste (`5500000000000`) enquanto `previa: true`, com `noindex`.

## Tarefas
- [x] **1. Regras** — `src/dados/empresa.js`, `src/roteiros/mensagem.js`
  (`montarMensagem({servicos, local, onde, situacao}) → string`, `linkWhatsApp(numero, texto) → string`),
  `src/cena/cenas.js` (`estadoEm(pos) → {i, passagem, a, b, temp, frio}`, `escalaDe(temp) → 0..1`).
  Testes: `testes/*.test.mjs`, com `npm test`.
- [x] **2. Motor** — protótipo movido para `src/cena/`, um arquivo por matéria em `materias/`,
  `montarCena(a, b)` compila só as duas matérias da passagem. Novas: aço que esfria e placa gravada.
- [x] **3. Ambientes** — um componente e um gesto por área; gesto e clique marcam a mesma caixa.
- [x] **4. Resfriamento e placa** — orçamento com mensagem ao vivo e contador fixo.
- [x] **5. Verificação** — navegador em 320 a 1920 px, teclado, sem JS, sem WebGL, movimento reduzido, CSP.

## Pontos de atenção (cada um com teste na tarefa indicada)
- Tab até um serviço fora da tela: a página rola até a cena dele (3).
- Terminar um arraste em cima do nome não pode desmarcar o que o gesto marcou (3).
- Texto com `&`, `#` e quebra de linha chega inteiro ao WhatsApp (1).
- Formulário mais alto que a tela no celular rola sem perder o nome gravado (4).
- Sem WebGL, a seleção e o orçamento continuam funcionando (5).
