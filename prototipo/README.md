# Protótipo da abertura: Ponto de fusão

Protótipo para julgar matéria, movimento e navegação. Não é o site final: faltam o pedido de
orçamento (depende do WhatsApp real), os ambientes de cada especialidade e os projetos.

Para ver, sirva a pasta por HTTP (módulos JS não abrem com dois cliques):

    python3 -m http.server 4173 --directory prototipo

| Arquivo | Responsabilidade |
|---|---|
| `roteiros/cenas.js` | roteiro: matéria, temperatura e enquadramento de cada cena |
| `roteiros/sombreador.js` | volumes, luz e matérias (GLSL) |
| `roteiros/campo.js` | contorno das letras convertido em campo de distância |
| `roteiros/calor.js` | calor deixado pelo cursor: espalha, escorre e esfria |
| `roteiros/palco.js` | WebGL2 e ajuste automático de resolução |
| `roteiros/termometro.js` | menu arrastável |
| `roteiros/fagulhas.js` | fagulhas da cena do aço |
| `roteiros/principal.js` | liga tudo: rolagem, ponteiro, tamanhos |
| `roteiros/letras.js` | gerado por `ferramentas/letras.py` |

Sem dependências de terceiros. A fonte Anybody tem licença OFL (`fontes/`).
