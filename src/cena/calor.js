// Mapa de calor sobre a palavra. O cursor (ou o dedo) deposita calor; ele se
// espalha, escorre um pouco para baixo, como água de degelo, e se dissipa.

const COLUNAS = 144;

export class Calor {
  constructor(W, H) {
    this.W = W; this.H = H;
    this.w = COLUNAS; this.h = Math.round(COLUNAS * H / W);
    this.a = new Float32Array(this.w * this.h);
    this.b = new Float32Array(this.w * this.h);
    this.escorre = Float32Array.from({ length: this.w }, (_, x) => 0.05 + 0.09 * Math.abs(Math.sin(x * 1.7) * Math.sin(x * 0.61 + 1)));
    this.resto = 0;
  }
  // x e y em unidades da palavra, com origem no centro
  depositar(x, y, forca, raio = 0.24) {
    const e = this.w / this.W, cx = (x + this.W / 2) * e, cy = (y + this.H / 2) * e, r = raio * e, r2 = Math.ceil(r * 2.2);
    for (let j = Math.max(1, Math.floor(cy - r2)); j <= Math.min(this.h - 2, cy + r2); j++)
      for (let i = Math.max(1, Math.floor(cx - r2)); i <= Math.min(this.w - 2, cx + r2); i++) {
        const q = ((i - cx) ** 2 + (j - cy) ** 2) / (r * r);
        const k = j * this.w + i;
        this.a[k] = Math.min(1.15, this.a[k] + forca * Math.exp(-q * 1.6));
      }
  }
  riscar(x0, y0, x1, y1, forca, raio) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 0.08));
    for (let i = 1; i <= n; i++) this.depositar(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, forca, raio);
  }
  avancar(dt) {
    this.resto = Math.min(this.resto + dt, 0.1);
    for (; this.resto >= 1 / 60; this.resto -= 1 / 60) this.passo();
  }
  passo() {
    const { a, b, w, h, escorre } = this;
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
      const k = y * w + x, c = a[k];
      const media = (a[k - 1] + a[k + 1] + a[k - w] + a[k + w]) * 0.25;
      b[k] = (c + (media - c) * 0.10 + (a[k + w] - c) * escorre[x] * Math.min(1, a[k + w] * 1.5)) * 0.9945;
    }
    this.a = b; this.b = a;
  }
}
