// Fagulhas de solda: só existem na cena do aço, onde o cursor passa.
export class Fagulhas {
  constructor(canvas) { this.c = canvas; this.x = canvas.getContext('2d'); this.p = []; this.limpa = true; }
  dimensionar(l, a) { this.l = l; this.a = a; const e = Math.min(devicePixelRatio || 1, 2); this.c.width = l * e; this.c.height = a * e; this.x.setTransform(e, 0, 0, e, 0, 0); this.limpa = true; }
  soltar(x, y, vx, vy, n) {
    for (let i = 0; i < n && this.p.length < 170; i++) {
      const g = Math.random() * Math.PI * 2, v = 120 + Math.random() ** 2 * 720;
      this.p.push({ x, y, vx: Math.cos(g) * v + vx * 0.25, vy: Math.sin(g) * v * 0.8 - 200 + vy * 0.2, t: 0, fim: 0.35 + Math.random() * 0.8 });
    }
  }
  desenhar(dt) {
    if (!this.p.length) { if (!this.limpa) { this.x.clearRect(0, 0, this.l, this.a); this.limpa = true; } return; }
    const x = this.x; this.limpa = false;
    x.clearRect(0, 0, this.l, this.a); x.globalCompositeOperation = 'lighter'; x.lineCap = 'round';
    this.p = this.p.filter((f) => (f.t += dt) < f.fim && f.y < this.a + 40);
    for (const f of this.p) {
      f.vy += 1150 * dt; f.vx *= 1 - 0.9 * dt; f.x += f.vx * dt; f.y += f.vy * dt;
      const q = 1 - f.t / f.fim;
      x.strokeStyle = `rgb(255 ${90 + 150 * q | 0} ${30 + 150 * q * q | 0} / ${q})`; x.lineWidth = 0.7 + 1.7 * q;
      x.beginPath(); x.moveTo(f.x, f.y); x.lineTo(f.x - f.vx * 0.022, f.y - f.vy * 0.022); x.stroke();
    }
  }
}
