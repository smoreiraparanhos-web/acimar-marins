# Acimar: Ponto de fusão

Site do Acimar Marins (refrigeração, hidráulica, elétrica e obras). A página é uma escala de temperatura:
o nome começa em gelo a −18 °C, vira água, cobre e aço a 1.500 °C, e esfria até a placa onde se pede o orçamento.
Projeto completo em `docs/superpowers/specs/`.

## Comandos

| Comando | O que faz |
|---|---|
| `npm install` | instala o Astro |
| `npm run dev` | abre o site em desenvolvimento |
| `npm run build` | gera `dist/`, pronto para hospedar |
| `npm test` | testa a mensagem do WhatsApp e o roteiro das cenas |
| `npm run test:navegador` | testa gestos, teclado, larguras e falhas (depois do build; precisa do Playwright) |

## Onde mexer

| Quero mudar | Arquivo |
|---|---|
| Telefone, cidade, serviços, etapas | `src/dados/empresa.js` |
| Texto da mensagem do WhatsApp | `src/roteiros/mensagem.js` |
| Cores e fonte | `src/estilos/base.css` |
| Composição de cada cena | `src/estilos/cenas.css` |
| Câmera, temperatura e ordem das cenas | `src/cena/cenas.js` |
| Aparência de gelo, água, cobre, aço ou placa | `src/cena/materias/` |
| Um gesto | `src/roteiros/gestos/` |

As letras 3D são geradas da fonte por `ferramentas/letras.py`.

## Antes de publicar

- [ ] WhatsApp real em `empresa.js`, conferido com uma mensagem de teste
- [ ] Área de atendimento, horário e etapas do serviço confirmados pelo Acimar
- [ ] Fotos de trabalhos, com local e tipo de serviço
- [ ] Domínio em `astro.config.mjs`
- [ ] `previa: false` em `empresa.js` e `public/robots.txt` liberado
- [ ] Fluidez conferida em um celular real
