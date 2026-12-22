# Ponto de fusão: projeto do site da ACIMAR

Estado: conceito aprovado em 22/12/2026. O protótipo da abertura (`prototipo/`) testa a
parte mais arriscada antes de o site ser construído.

## Intenção

O site é uma escala de temperatura, de −18 °C a 1.500 °C. Acimar trabalha a matéria em
quatro estados, e a página muda de estado conforme o visitante a aquece. O efeito não
decora o conteúdo: ele explica o que a empresa faz.

Sucesso é o visitante lembrar "do site em que o nome derrete" e conseguir pedir orçamento
em um toque, a qualquer momento.

## O que fica de fora

- Dados inventados: tempo de mercado, clientes, certificações, números.
- Aparência de grande corporação. Acimar é um profissional, cadastrado como MEI.
- A linguagem da versão anterior (quase preto, azul elétrico, 3D em linhas).
- Fotos de banco de imagens apresentadas como trabalho da empresa.

## Escala

| Temperatura | Matéria | Área | Por que essa temperatura |
|---|---|---|---|
| −18 °C | gelo | Refrigeração | conservação de congelados |
| 20 °C | água | Hidráulica | temperatura ambiente |
| 70 °C | cobre | Elétrica | limite de serviço contínuo da isolação de PVC |
| 1.500 °C | aço | Obras e serralheria | faixa de fusão do aço |

## Narrativa

1. **Abertura:** ACIMAR em gelo, maior que a tela. O calor do cursor revela o metal.
2. **Marca:** o gelo cede e o nome muda de matéria com a rolagem.
3. **Especialidades:** quatro ambientes, cada um com composição e gesto próprios
   (descongelar, abrir o registro, fechar o circuito, puxar o cordão de solda).
4. **Trabalho:** do chamado à entrega, contado pelo resfriamento do aço. Depende de o
   Acimar confirmar as etapas.
5. **Projetos reais:** só entra com fotos, local e tipo de serviço fornecidos.
6. **Orçamento:** o aço vira placa gravada, com o pedido pelo WhatsApp.

## Sistema

- **Tipografia:** uma família, Anybody (OFL). O eixo de largura acompanha a temperatura:
  comprimida no frio, dilatada no calor.
- **Cor:** quatro campos chapados: geada, verde-água profundo, cobre e preto incandescente.
- **Navegação:** termômetro arrastável na borda, com quatro links reais por baixo (teclado
  e leitor de tela). No celular ele fica na base, ao alcance do polegar.
- **Movimento:** nada surge por transparência. A mudança é sempre uma frente de calor que
  sobe pela tela.

## Caminhos técnicos considerados

| Caminho | Ganha | Perde |
|---|---|---|
| Three.js com geometria e material pronto | rapidez para montar | gelo com cara de plástico; não derrete de verdade; centenas de KB |
| Vídeo ou sequência de imagens pré-renderizada | realismo garantido | não responde ao cursor; arquivos grandes |
| **WebGL2 direto, com campo de distância** (escolhido) | espessura real que diminui com o calor; código pequeno | shader próprio para manter |

O conceito apresentado previa Three.js. A troca acontece porque a cena é uma única forma
que muda de volume, e malhas 3D prontas não derretem. GSAP e Lenis só entram no site
completo se algum capítulo precisar; a abertura não precisa.

Base do site completo: Astro, saída estática.

## Exigências

- Funciona sem WebGL e sem JavaScript: conteúdo legível, com o nome em SVG.
- `prefers-reduced-motion`: imagem parada por estado, sem cortes de movimento.
- Resolução do 3D se ajusta ao aparelho. A cena para quando a aba não está visível.
- Contraste AA nos textos, em todos os estados.

## Pendências do cliente

WhatsApp real, fotos de trabalhos (com local e serviço), área de atendimento, horário,
etapas de atendimento e nome definitivo (ACIMAR como marca, Acimar Marins como assinatura).
