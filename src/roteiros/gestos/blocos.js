// Refrigeração: esfregar o bloco derrete o gelo. Parar antes do fim deixa congelar de novo.
import { marcar } from '../selecao.js';
import { avanco, protegerClique } from './comum.js';

const VOLTAS = 1.9;     // larguras do bloco percorridas até o gelo soltar

export function iniciarBlocos() {
  document.querySelectorAll('[data-bloco]').forEach((bloco) => {
    const caixa = bloco.querySelector('input'), proteger = protegerClique(bloco);
    let q = 0, x = null, espera;
    const refletir = () => { q = caixa.checked ? 1 : 0; avanco(bloco, q); };
    bloco.addEventListener('pointermove', (e) => {
      if (caixa.checked) return;
      if (x !== null) q = Math.min(1, q + Math.abs(e.clientX - x) / (bloco.offsetWidth * VOLTAS));
      x = e.clientX; avanco(bloco, q); clearTimeout(espera);
      if (q === 1) { proteger(); marcar(caixa); }
    });
    bloco.addEventListener('pointerleave', () => { x = null; clearTimeout(espera); espera = setTimeout(refletir, 500); });
    bloco.addEventListener('pointercancel', () => { x = null; espera = setTimeout(refletir, 500); });
    caixa.addEventListener('change', refletir);
    refletir();
  });
}
