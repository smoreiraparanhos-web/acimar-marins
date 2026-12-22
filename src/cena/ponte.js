// Único ponto de contato entre os gestos da página e a cena 3D. Sem WebGL,
// os gestos continuam escrevendo aqui e nada quebra.
export const ponte = {
  forca: { hidraulica: 0, eletrica: 0 },   // 0 a 1, o quanto o gesto avançou
  fagulhas: () => {},                       // a cena troca pela função de verdade
};
