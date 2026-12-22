# Ponto de fusão: projeto do site da ACIMAR

Estado: conceito e direção visual aprovados em 22/12/2026, a partir do protótipo
(histórico do git, `prototipo/`). As seções "Narrativa" em diante descrevem o site completo, também aprovado.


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

A temperatura sobe até o aço fundir e depois desce sozinha. O visitante aquece a matéria;
o trabalho do Acimar a deixa pronta.

| Cena | Leitura | O que acontece |
|---|---|---|
| 1. Abertura | −18 °C | como no protótipo aprovado |
| 2. Refrigeração | −18 °C | ambiente interativo |
| 3. Hidráulica | 20 °C | ambiente interativo |
| 4. Elétrica | 70 °C | ambiente interativo |
| 5. Obras | 1.500 °C | ambiente interativo |
| 6. Resfriamento | 1.500 → 25 °C | como o serviço é feito, enquanto o aço endurece |
| 7. Placa | 25 °C | pedido de orçamento, sobre o nome em aço frio e gravado |

### Os gestos montam o orçamento

Cada especialidade tem um gesto. Fazer o gesto marca aquela especialidade, e a placa final
já chega preenchida. Assim a interação nunca é só enfeite.

| Ambiente | Gesto | Especialidades marcadas |
|---|---|---|
| Refrigeração | aquecer a peça até o gelo soltar | comercial; industrial; montagem de câmaras |
| Hidráulica | girar o registro até a água correr | instalação e manutenção |
| Elétrica | fechar o disjuntor; a corrente corre pelos fios | instalações; manutenção |
| Obras | puxar um cordão de solda sobre o nome do serviço | reformas; construção; serralheria |

Por baixo de cada gesto há uma caixa de seleção comum, com o nome do serviço sempre
visível. Um toque, a barra de espaço ou um leitor de tela fazem o mesmo que o gesto.
Desmarcar desfaz: o gelo volta, o registro fecha.

### Resfriamento

As etapas do atendimento aparecem gravadas no aço conforme ele escurece, uma por vez.
O texto depende de o Acimar confirmar as etapas. Sem confirmação, a cena mostra só a
transformação e a frase de passagem, sem prometer procedimento.

### Projetos reais

Não há galeria. Cada trabalho aparece no ambiente da sua matéria: a câmara frigorífica
entre o gelo, o quadro elétrico entre os fios. A foto ocupa a tela inteira por trás das
letras e é revelada pela frente de calor. Dados: foto, serviço, local e ano. Ambiente sem
trabalho cadastrado simplesmente não tem essa passagem.

### Orçamento

- Campos: especialidades (já marcadas), tipo de local (indústria, comércio, residência),
  cidade e bairro, e o que está acontecendo (opcional).
- A placa mostra a mensagem se formando, e o botão abre o WhatsApp com ela pronta:

      Olá! 👋 Vim pelo site e quero um orçamento.

      🔧 Serviços: Refrigeração industrial, Manutenção elétrica
      🏭 Local: Indústria
      📍 Onde: (cidade e bairro)
      📝 Situação: (texto)

      Qual o valor e quando pode vir?

- Linha sem resposta não entra. Nada é guardado nem enviado a outro serviço.
- "Orçamento" fica fixo na faixa do termômetro, com a quantidade de serviços marcados,
  e leva à placa de qualquer ponto do site.
- Sem JavaScript, o botão abre a conversa sem mensagem pronta.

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

Base do site completo: Astro, saída estática. O motor do protótipo é aproveitado, dividido em
módulos menores e coberto por testes; o restante é escrito de novo.

## Organização do código

    src/
      dados/        empresa.js (contato, áreas, etapas) e trabalhos.js
      componentes/  uma cena por arquivo, mais Termometro, Placa e Assinatura
      cena/         motor WebGL: palco, campo, calor, câmera e um sombreador por matéria
      roteiros/     seleção de serviços, mensagem do WhatsApp, rolagem
      estilos/      variáveis, base e fontes
    ferramentas/    geração das letras
    testes/         regras (mensagem, seleção, roteiro) e navegador

- Conteúdo só em `dados/`: trocar telefone, etapa ou trabalho não exige mexer em código.
- Um sombreador por matéria, compilado sob demanda, para a abertura carregar mais rápido.
- A seleção de serviços vive nas caixas de seleção da página. Cena e placa leem dali, então
  não existem duas versões do mesmo estado.

## Metas

- Texto da abertura visível antes do 3D. Página inicial abaixo de 250 KB, sem fotos.
- Pelo menos 30 quadros por segundo num celular intermediário, medido em aparelho real.
- Nenhuma dependência de terceiros em execução; política de segurança (CSP) sem exceções.

## Etapas de construção

1. Base em Astro com o motor do protótipo e a abertura.
2. Quatro ambientes com gestos e seleção.
3. Resfriamento, placa e mensagem do WhatsApp.
4. Projetos reais (quando houver material).
5. SEO, acessibilidade, desempenho e publicação.

Cada etapa termina com uma prévia para conferência. Enquanto o WhatsApp for de teste, o site
fica marcado como prévia e fora dos buscadores.

## Exigências

- Funciona sem WebGL e sem JavaScript: conteúdo legível, com o nome em SVG.
- `prefers-reduced-motion`: imagem parada por estado, sem cortes de movimento.
- Resolução do 3D se ajusta ao aparelho. A cena para quando a aba não está visível.
- Contraste AA nos textos, em todos os estados.

## Pendências do cliente

WhatsApp real, fotos de trabalhos (com local e serviço), área de atendimento, horário,
etapas de atendimento e nome definitivo (ACIMAR como marca, Acimar Marins como assinatura).
