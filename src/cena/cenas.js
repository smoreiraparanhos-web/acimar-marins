// O roteiro: para cada cena, a matéria, a temperatura e o enquadramento.
// x e y: ponto da palavra no centro da tela (−1 a 1, da borda esquerda à direita).
// vista: quanto da largura da palavra cabe na tela (1 = inteira, 0.4 = bem de perto).
// giro e tombo: rotação da câmera, em radianos.
export const FOCO = 1.55;
const ALTURA_BASE = 740;        // altura de cena para a qual os enquadramentos de celular foram desenhados

export const cenas = [
  { id: 'inicio',       materia: 0, temp: -18,
    paisagem: { x: 0.03, y: -0.30, vista: 0.95, giro: 0, tombo: 0.07 },
    retrato:  { x: 0, y: -0.44, vista: 0.92, giro: 0, tombo: 0.05 } },
  { id: 'refrigeracao', materia: 0, temp: -18,
    paisagem: { x: -0.74, y: 0.34, vista: 0.66, giro: 0.5, tombo: -0.24 },
    retrato:  { x: 0.02, y: -0.98, vista: 0.90, giro: 0.36, tombo: -0.16 } },
  { id: 'hidraulica',   materia: 1, temp: 20,
    paisagem: { x: 0.10, y: 0.86, vista: 0.86, giro: -0.34, tombo: 0.2 },
    retrato:  { x: 0, y: 0.52, vista: 0.96, giro: -0.3, tombo: 0.2 } },
  { id: 'eletrica',     materia: 2, temp: 70,
    paisagem: { x: 0.16, y: -0.86, vista: 0.62, giro: 0.56, tombo: 0.12 },
    retrato:  { x: 0.02, y: -0.84, vista: 0.92, giro: 0.42, tombo: 0.12 } },
  { id: 'obras',        materia: 3, temp: 1500,
    paisagem: { x: 0.10, y: -0.40, vista: 1.42, giro: 0.12, tombo: -0.10 },
    retrato:  { x: 0, y: -0.66, vista: 1.14, giro: -0.08, tombo: -0.08 } },
  // o mesmo aço, esfriando
  { id: 'resfriamento', materia: 3,
    paisagem: { x: 0.12, y: -0.86, vista: 0.84, giro: -0.46, tombo: 0.14 },
    retrato:  { x: 0.05, y: -0.7, vista: 0.9, giro: -0.4, tombo: 0.14 } },
  // placa gravada: o enquadramento vem do espaço reservado na página (ver "moldura")
  { id: 'orcamento', materia: 4,
    paisagem: { x: 0, y: 0, vista: 1.9, giro: 0, tombo: 0 },
    retrato:  { x: 0, y: 0, vista: 1.9, giro: 0, tombo: 0 } },
];

const ACO = 4, FINAL = 25;      // índice da cena do aço e temperatura da peça pronta
const suave = (t) => t * t * (3 - 2 * t);
const limitar = (v) => Math.min(1, Math.max(0, v));
const misto = (a, b, t) => a + (b - a) * t;

// Posição da rolagem (0 a 6) para o estado da cena. Cada parada segura a imagem
// no começo e faz a passagem depois. Passado o aço, a temperatura só desce.
export function estadoEm(pos) {
  const i = Math.min(Math.floor(pos), cenas.length - 2), f = pos - i;
  const espera = i === cenas.length - 2 ? 0.2 : 0.38;
  const passagem = suave(limitar((f - espera) / (1 - espera)));
  const a = cenas[i], b = cenas[i + 1];
  const frio = suave(limitar((pos - ACO - 0.3) / 1.25));
  const temp = i >= ACO ? misto(cenas[ACO].temp, FINAL, frio) : misto(a.temp, b.temp, passagem);
  return { i, passagem, a, b, temp, frio };
}

// Lugar de cada temperatura no termômetro: as quatro paradas ficam a distâncias iguais.
const PARADAS = [-18, 20, 70, 1500];
export function escalaDe(temp) {
  const k = Math.min(PARADAS.length - 2, Math.max(0, PARADAS.findLastIndex((t) => temp >= t)));
  return limitar((k + (temp - PARADAS[k]) / (PARADAS[k + 1] - PARADAS[k])) / (PARADAS.length - 1));
}

// moldura: { x, y, largura } em pixels, o lugar da página onde a gravura deve cair.
function enquadrar(cena, formato, campo, larg, alt, moldura) {
  if (cena.materia === 4 && moldura) {
    const visivel = larg / moldura.largura * campo.largura, k = visivel / larg;
    return { visivel, giro: 0, tombo: 0,
      ax: -campo.largura / 2 + (larg / 2 - moldura.x) * k,
      ay: campo.altura / 2 - (alt / 2 - moldura.y) * k };
  }
  const p = cena[formato];
  // em telas muito largas a altura manda; nas demais, a largura
  const visivel = Math.max(campo.largura * p.vista, campo.altura * p.vista * 0.98 * larg / alt);
  // celular baixo: o texto ocupa os mesmos pixels, então a palavra se afasta dele o que faltou de altura
  const falta = formato === 'retrato' ? Math.max(0, ALTURA_BASE - alt) / 2 * visivel / larg : 0;
  return { visivel, giro: p.giro, tombo: p.tombo, ax: p.x * campo.largura / 2, ay: p.y * campo.altura / 2 + Math.sign(p.y) * falta };
}

export function camera({ a, b, passagem }, formato, campo, larg, alt, inclinacao, moldura) {
  const p = enquadrar(a, formato, campo, larg, alt, moldura), q = enquadrar(b, formato, campo, larg, alt, moldura), v = {};
  // a gravura encaixa no seu lugar antes de o formulário entrar na tela
  const t = b.materia === 4 ? suave(limitar(passagem * 2.6)) : passagem;
  for (const k in p) v[k] = misto(p[k], q[k], t);
  // sobre a placa a câmera fica imóvel: o texto da página precisa coincidir com a gravura
  const solto = b.materia === 4 ? 1 - t : 1;
  const giro = v.giro + inclinacao.x * 0.16 * solto, tombo = v.tombo + inclinacao.y * 0.10 * solto;
  const dist = v.visivel / larg * alt * FOCO + 0.2;
  const alvo = [v.ax, v.ay, 0];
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
