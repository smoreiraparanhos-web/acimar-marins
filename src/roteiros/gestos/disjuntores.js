// Elétrica: cada disjuntor fechado deixa passar metade da corrente na cena.
import { ponte } from '../../cena/ponte.js';
import { marcar } from '../selecao.js';
import { protegerClique } from './comum.js';

const PUXADA = 14;      // px na vertical para a alavanca virar

export function iniciarDisjuntores() {
  const todos = [...document.querySelectorAll('[data-disjuntor]')], caixas = todos.map((d) => d.querySelector('input'));
  const contar = () => { ponte.forca.eletrica = caixas.filter((c) => c.checked).length / caixas.length; };
  todos.forEach((disjuntor, i) => {
    const proteger = protegerClique(disjuntor);
    let y = null;
    disjuntor.addEventListener('pointerdown', (e) => { y = e.clientY; });
    disjuntor.addEventListener('pointermove', (e) => {
      if (y === null || Math.abs(e.clientY - y) < PUXADA) return;
      marcar(caixas[i], e.clientY < y); y = null; proteger();     // para cima fecha o circuito
    });
    for (const fim of ['pointerup', 'pointercancel', 'pointerleave']) disjuntor.addEventListener(fim, () => { y = null; });
    caixas[i].addEventListener('change', contar);
  });
  contar();
}
