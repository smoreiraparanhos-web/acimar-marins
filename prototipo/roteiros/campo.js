// Transforma o contorno das letras em um campo de distância: cada ponto da
// textura diz a que distância está da borda (negativo dentro, positivo fora).
// É isso que permite engrossar o gelo ou arredondar a água sem refazer o desenho.

const PIXELS = 150;          // por altura de maiúscula
export const MARGEM = 0.85;  // folga em volta da palavra, para brilho e pingentes

// Distância exata em uma linha (Felzenszwalb e Huttenlocher).
function linha(f, d, v, z, n) {
  let k = 0; v[0] = 0; z[0] = -1e20; z[1] = 1e20;
  for (let q = 1; q < n; q++) {
    let s;
    do { const r = v[k]; s = (f[q] - f[r] + q * q - r * r) / (2 * (q - r)); } while (s <= z[k] && --k > -1);
    k++; v[k] = q; z[k] = s; z[k + 1] = 1e20;
  }
  for (let q = 0, i = 0; q < n; q++) { while (z[i + 1] < q) i++; const r = v[i]; d[q] = f[r] + (q - r) * (q - r); }
}
function edt(g, w, h) {
  const m = Math.max(w, h), f = new Float64Array(m), d = new Float64Array(m), v = new Int32Array(m), z = new Float64Array(m + 1);
  for (let x = 0; x < w; x++) { for (let y = 0; y < h; y++) f[y] = g[y * w + x]; linha(f, d, v, z, h); for (let y = 0; y < h; y++) g[y * w + x] = d[y]; }
  for (let y = 0; y < h; y++) { for (let x = 0; x < w; x++) f[x] = g[y * w + x]; linha(f, d, v, z, w); for (let x = 0; x < w; x++) g[y * w + x] = d[x]; }
}
// Tira os degraus que a borda em diagonal deixa no campo (apareceriam nos reflexos).
function suavizar(r, w, h) {
  const s = r.slice();
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
    const k = y * w + x;
    s[k] = (r[k] * 4 + (r[k - 1] + r[k + 1] + r[k - w] + r[k + w]) * 2 + r[k - w - 1] + r[k - w + 1] + r[k + w - 1] + r[k + w + 1]) / 16;
  }
  return s;
}
function distancia(alfa, w, h) {
  const fora = new Float64Array(w * h), dentro = new Float64Array(w * h), r = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) {
    const a = alfa[i * 4 + 3] / 255;
    fora[i] = a >= 1 ? 0 : a <= 0 ? 1e20 : Math.max(0, 0.5 - a) ** 2;
    dentro[i] = a >= 1 ? 1e20 : a <= 0 ? 0 : Math.max(0, a - 0.5) ** 2;
  }
  edt(fora, w, h); edt(dentro, w, h);
  for (let i = 0; i < w * h; i++) r[i] = (Math.sqrt(fora[i]) - Math.sqrt(dentro[i])) / PIXELS;
  return suavizar(suavizar(r, w, h), w, h);
}

// Sorteio repetível: os pingentes nascem sempre nos mesmos lugares.
function sorteio(s) { return () => ((s = Math.imul(s ^ (s >>> 15), 2246822519) + 0x9e3779b9 | 0) >>> 0) / 4294967296; }

function pingentes(ctx, alfa, w, h) {
  const s = sorteio(7);
  ctx.beginPath();
  for (let x = 4; x < w - 4; x += Math.round((0.035 + s() * 0.075) * PIXELS)) {
    for (let y = 1; y < h - 1; y++) {
      if (alfa[(y * w + x) * 4 + 3] < 128 || alfa[((y + 1) * w + x) * 4 + 3] >= 128 || s() < 0.22) continue;
      const c = (0.05 + s() ** 3 * 0.36) * PIXELS, l = (0.022 + c / PIXELS * 0.09) * PIXELS;
      ctx.moveTo(x - l * 1.7, y - 4);
      ctx.quadraticCurveTo(x - l * 0.55, y + c * 0.18, x, y + c);
      ctx.quadraticCurveTo(x + l * 0.55, y + c * 0.18, x + l * 1.7, y - 4);
      ctx.closePath();
    }
  }
  ctx.fill();
}

export function criarCampo({ largura, altura, d }) {
  const W = largura + MARGEM * 2, H = altura + MARGEM * 2;
  const w = Math.round(W * PIXELS), h = Math.round(H * PIXELS);
  const tela = Object.assign(document.createElement('canvas'), { width: w, height: h });
  const ctx = tela.getContext('2d', { willReadFrequently: true });
  ctx.setTransform(PIXELS, 0, 0, PIXELS, MARGEM * PIXELS, MARGEM * PIXELS);
  ctx.fill(new Path2D(d));
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const letra = ctx.getImageData(0, 0, w, h).data;
  const a = distancia(letra, w, h);
  pingentes(ctx, letra, w, h);
  const b = distancia(ctx.getImageData(0, 0, w, h).data, w, h);

  const dados = new Float32Array(w * h * 2);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const de = y * w + x, para = ((h - 1 - y) * w + x) * 2;   // WebGL conta de baixo para cima
    dados[para] = a[de]; dados[para + 1] = b[de];
  }
  return { dados, w, h, W, H, largura, altura };
}
