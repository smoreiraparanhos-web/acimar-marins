// O termômetro é o menu. Por baixo são links comuns; arrastar é um acréscimo.
// A escala começa em −18 °C, que vale para a abertura e para a refrigeração.
export const escalaDe = (pos) => Math.max(0, (pos - 1) / 3);

export function iniciarTermometro(nav, irPara) {
  const trilho = nav.querySelector('[data-trilho]');
  const mover = (e) => {
    const r = trilho.getBoundingClientRect(), deitado = r.width > r.height;
    const t = deitado ? (e.clientX - r.left) / r.width : (r.bottom - e.clientY) / r.height;
    irPara(1 + Math.min(1, Math.max(0, t)) * 3);
  };
  let inicio = null, arrastou = false;
  nav.addEventListener('pointerdown', (e) => { if (e.button) return; inicio = e; arrastou = false; });
  addEventListener('pointermove', (e) => {
    if (!inicio) return;
    if (!arrastou && Math.hypot(e.clientX - inicio.clientX, e.clientY - inicio.clientY) < 6) return;
    if (!arrastou) { arrastou = true; nav.setPointerCapture(inicio.pointerId); nav.classList.add('arrastando'); }
    mover(e);
  });
  const soltar = () => { inicio = null; nav.classList.remove('arrastando'); };
  addEventListener('pointerup', soltar); addEventListener('pointercancel', soltar);
  nav.addEventListener('dragstart', (e) => e.preventDefault());
  // soltar o arrasto em cima de um link não deve acionar o link
  nav.addEventListener('click', (e) => { if (arrastou) { e.preventDefault(); arrastou = false; } }, true);
}
