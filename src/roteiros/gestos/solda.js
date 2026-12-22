// Obras: passar pela junta, da esquerda para a direita, deposita o cordão de solda.
import { ponte } from '../../cena/ponte.js';
import { marcar } from '../selecao.js';
import { avanco, protegerClique } from './comum.js';

const ALCANCE = 0.22;   // quanto da junta dá para pular sem interromper o cordão

export function iniciarSolda() {
  document.querySelectorAll('[data-solda]').forEach((peca) => {
    const caixa = peca.querySelector('input'), junta = peca.querySelector('[data-junta]'), proteger = protegerClique(peca);
    let q = 0, espera;
    const refletir = () => { q = caixa.checked ? 1 : 0; avanco(peca, q); };
    peca.addEventListener('pointermove', (e) => {
      if (caixa.checked) return;
      const r = junta.getBoundingClientRect(), p = (e.clientX - r.left) / r.width;
      if (p <= q || p > q + ALCANCE) return;
      q = Math.min(1, p); avanco(peca, q); clearTimeout(espera);
      ponte.fagulhas(r.left + r.width * q, r.top + r.height / 2);
      if (q > 0.95) { proteger(); marcar(caixa); }
    });
    peca.addEventListener('pointerleave', () => { clearTimeout(espera); espera = setTimeout(refletir, 900); });
    caixa.addEventListener('change', refletir);
    refletir();
  });
}
