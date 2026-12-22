// O roteiro: para cada cena, a matéria, a temperatura e o enquadramento.
// x e y: ponto da palavra no centro da tela (−1 a 1, da borda esquerda à direita).
// vista: quanto da largura da palavra cabe na tela (1 = inteira, 0.4 = bem de perto).
// giro e tombo: rotação da câmera, em radianos.
export const FOCO = 1.55;

export const cenas = [
  { id: 'inicio',       materia: 0, temp: -18,
    paisagem: { x: 0.03, y: -0.30, vista: 0.95, giro: 0, tombo: 0.07 },
    retrato:  { x: 0, y: -0.36, vista: 0.94, giro: 0, tombo: 0.05 } },
  { id: 'refrigeracao', materia: 0, temp: -18,
    paisagem: { x: -0.74, y: 0.34, vista: 0.66, giro: 0.5, tombo: -0.24 },
    retrato:  { x: 0.06, y: -0.62, vista: 0.86, giro: 0.36, tombo: -0.16 } },
  { id: 'hidraulica',   materia: 1, temp: 20,
    paisagem: { x: 0.10, y: 0.86, vista: 0.86, giro: -0.34, tombo: 0.2 },
    retrato:  { x: 0, y: 0.5, vista: 0.92, giro: -0.3, tombo: 0.2 } },
  { id: 'eletrica',     materia: 2, temp: 70,
    paisagem: { x: 0.16, y: -0.86, vista: 0.62, giro: 0.56, tombo: 0.12 },
    retrato:  { x: 0.02, y: -0.62, vista: 0.92, giro: 0.42, tombo: 0.12 } },
  { id: 'obras',        materia: 3, temp: 1500,
    paisagem: { x: 0, y: -0.24, vista: 1.24, giro: -0.10, tombo: -0.10 },
    retrato:  { x: 0, y: -0.36, vista: 1.24, giro: -0.08, tombo: -0.08 } },
];

const suave = (t) => t * t * (3 - 2 * t);
const misto = (a, b, t) => a + (b - a) * t;

// Posição da rolagem (0 a 4) para o estado da cena. Cada parada segura a
// imagem na primeira metade e faz a passagem na segunda.
export function estadoEm(pos) {
  const i = Math.min(Math.floor(pos), cenas.length - 2), f = pos - i;
  const passagem = suave(Math.min(1, Math.max(0, (f - 0.38) / 0.62)));
  const a = cenas[i], b = cenas[i + 1];
  return { i, passagem, a, b, temp: misto(a.temp, b.temp, passagem) };
}

export function camera({ a, b, passagem }, formato, campo, aspecto, inclinacao) {
  const p = a[formato], q = b[formato], v = {};
  for (const k in p) v[k] = misto(p[k], q[k], passagem);
  const giro = v.giro + inclinacao.x * 0.16, tombo = v.tombo + inclinacao.y * 0.10;
  // em telas muito largas a altura manda; nas demais, a largura
  const visivel = Math.max(campo.largura * v.vista, campo.altura * v.vista * 0.98 * aspecto);
  const dist = visivel / aspecto * FOCO + 0.2;
  const alvo = [v.x * campo.largura / 2, v.y * campo.altura / 2, 0];
  const cg = Math.cos(giro), sg = Math.sin(giro), ct = Math.cos(tombo), st = Math.sin(tombo);
  const frente = [-sg * ct, -st, -cg * ct], direita = [cg, 0, -sg];
  const cima = [direita[1] * frente[2] - direita[2] * frente[1], direita[2] * frente[0] - direita[0] * frente[2], direita[0] * frente[1] - direita[1] * frente[0]];
  return { olho: alvo.map((c, k) => c - frente[k] * dist), matriz: [...direita, ...cima, ...frente], foco: FOCO };
}

// Onde o raio que sai de um pixel toca a face das letras.
export function tocar({ olho, matriz: m, foco }, x, y, larg, alt) {
  const u = (x - larg / 2) / alt, v = (alt / 2 - y) / alt;
  const r = [0, 1, 2].map((k) => m[k] * u + m[3 + k] * v + m[6 + k] * foco);
  const t = (0.2 - olho[2]) / r[2];
  return [olho[0] + r[0] * t, olho[1] + r[1] * t];
}
