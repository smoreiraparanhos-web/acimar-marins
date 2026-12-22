// O que os gestos têm em comum. O clique no nome sempre funciona; o gesto é
// outro caminho até a mesma caixa de seleção.
const CARENCIA = 700;   // ms: soltar o arrasto não pode desfazer o que ele acabou de marcar

export function protegerClique(rotulo) {
  let ate = 0;
  rotulo.addEventListener('click', (e) => { if (performance.now() < ate) e.preventDefault(); }, true);
  return () => { ate = performance.now() + CARENCIA; };
}

// --q vai de 0 a 1 e o CSS desenha o resto.
export const avanco = (el, q) => el.style.setProperty('--q', q.toFixed(3));
