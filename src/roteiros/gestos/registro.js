// Hidráulica: girar o volante abre a água na cena.
import { ponte } from '../../cena/ponte.js';
import { marcar } from '../selecao.js';
import { avanco, protegerClique } from './comum.js';

const CURSO = 270;      // graus, do fechado ao aberto

export function iniciarRegistro() {
  document.querySelectorAll('[data-registro]').forEach((registro) => {
    const caixa = registro.querySelector('input'), volante = registro.querySelector('[data-volante]'), proteger = protegerClique(registro);
    let q = 0, angulo = null;
    const aplicar = (v) => { q = v; avanco(registro, q); ponte.forca.hidraulica = q; };
    const medir = (e) => { const r = volante.getBoundingClientRect(); return Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2) * 180 / Math.PI; };
    volante.addEventListener('pointerdown', (e) => { angulo = medir(e); volante.setPointerCapture(e.pointerId); registro.classList.add('girando'); });
    volante.addEventListener('pointermove', (e) => {
      if (angulo === null) return;
      const agora = medir(e), d = ((agora - angulo + 540) % 360) - 180; angulo = agora;
      if (Math.abs(d) > 0.4) proteger();
      aplicar(Math.min(1, Math.max(0, q + d / CURSO)));
      if (q === 1) marcar(caixa, true); else if (q < 0.5) marcar(caixa, false);
    });
    const soltar = () => { if (angulo === null) return; angulo = null; registro.classList.remove('girando'); aplicar(caixa.checked ? 1 : 0); };
    volante.addEventListener('pointerup', soltar); volante.addEventListener('pointercancel', soltar);
    caixa.addEventListener('change', () => { if (angulo === null) aplicar(caixa.checked ? 1 : 0); });
    aplicar(caixa.checked ? 1 : 0);
  });
}
