import test from 'node:test';
import assert from 'node:assert/strict';
import { cenas, estadoEm, escalaDe, camera, tocar } from '../src/cena/cenas.js';

test('cada parada mostra a temperatura certa', () => {
  assert.deepEqual([0, 1, 2, 3, 4].map((p) => Math.round(estadoEm(p).temp)), [-18, -18, 20, 70, 1500]);
  assert.equal(Math.round(estadoEm(cenas.length - 1).temp), 25);
});
test('depois do aço a temperatura só desce', () => {
  let antes = Infinity;
  for (let p = 4; p <= 6; p += 0.02) { const { temp } = estadoEm(p); assert.ok(temp <= antes + 1e-9, `subiu em ${p}`); antes = temp; }
});
test('a escala do termômetro tem as quatro paradas a distâncias iguais', () => {
  assert.deepEqual([-18, 20, 70, 1500].map((t) => +escalaDe(t).toFixed(3)), [0, 0.333, 0.667, 1]);
});
test('o centro da tela toca o ponto para onde a câmera olha', () => {
  const campo = { largura: 3.6, altura: 2.07 };
  const e = estadoEm(0), cam = camera(e, 'paisagem', campo, 1200, 800, { x: 0, y: 0 });
  const [x] = tocar(cam, 600, 400, 1200, 800);
  assert.ok(Math.abs(x - cenas[0].paisagem.x * campo.largura / 2) < 0.02);
});
test('a gravura da placa ocupa exatamente o espaço reservado na página', () => {
  const campo = { largura: 3.6, altura: 2.07 }, moldura = { x: 40, y: 90, largura: 540 };
  const cam = camera(estadoEm(6), 'paisagem', campo, 1200, 800, { x: 0, y: 0 }, moldura);
  const [x0] = tocar(cam, 40, 90, 1200, 800), [x1] = tocar(cam, 580, 90, 1200, 800), [, y0] = tocar(cam, 40, 90, 1200, 800);
  assert.ok(Math.abs(x0 + 1.8) < 0.02 && Math.abs(x1 - 1.8) < 0.02 && Math.abs(y0 - 1.035) < 0.02, `${x0} ${x1} ${y0}`);
});
