// Conversa com a placa de vídeo: compila os programas, envia as texturas e
// desenha um quadro. A resolução interna se ajusta para manter a fluidez.
import { VERTICE, RUIDO, CENA } from './sombreador.js';

const LADO_RUIDO = 512;

function programa(gl, fonte) {
  const p = gl.createProgram();
  for (const [tipo, texto] of [[gl.VERTEX_SHADER, VERTICE], [gl.FRAGMENT_SHADER, fonte]]) {
    const s = gl.createShader(tipo);
    gl.shaderSource(s, texto); gl.compileShader(s); gl.attachShader(p, s);
  }
  gl.bindAttribLocation(p, 0, 'a');
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
    throw new Error(gl.getAttachedShaders(p).map((s) => gl.getShaderInfoLog(s)).join('\n') || gl.getProgramInfoLog(p));
  }
  const u = {};
  for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) {
    const { name } = gl.getActiveUniform(p, i); u[name] = gl.getUniformLocation(p, name);
  }
  return { p, u };
}

// Meia precisão: é filtrável em todo aparelho com WebGL2, sem extensão.
const f32 = new Float32Array(1), u32 = new Uint32Array(f32.buffer);
function meia(v) {
  f32[0] = v; const x = u32[0], s = (x >> 16) & 0x8000, e = ((x >> 23) & 255) - 112;
  return e <= 0 ? s : e >= 31 ? s | 0x7bff : s | (e << 10) | ((x >> 13) & 1023);
}
const emMeia = (v) => Uint16Array.from(v, meia);

export class Palco {
  constructor(canvas) {
    const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' });
    if (!gl) throw new Error('WebGL2 indisponível');
    this.gl = gl; this.canvas = canvas; this.escala = 1; this.medias = [];
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    this.ruido = this.#ruido();
    this.cena = programa(gl, CENA);
    this.sdf = this.#textura(gl.CLAMP_TO_EDGE); this.mapa = this.#textura(gl.CLAMP_TO_EDGE);
  }
  #textura(borda) {
    const gl = this.gl, t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, borda], [gl.TEXTURE_WRAP_T, borda]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    return t;
  }
  #ruido() {
    const gl = this.gl, { p, u } = programa(gl, RUIDO), t = this.#textura(gl.REPEAT), q = gl.createFramebuffer();
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, LADO_RUIDO, LADO_RUIDO, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.bindFramebuffer(gl.FRAMEBUFFER, q);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
    gl.viewport(0, 0, LADO_RUIDO, LADO_RUIDO);
    gl.useProgram(p); gl.uniform1f(u.uLado, LADO_RUIDO); gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.deleteFramebuffer(q);
    return t;
  }
  usarCampo(c) {
    const gl = this.gl; this.campo = c;
    gl.bindTexture(gl.TEXTURE_2D, this.sdf);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RG16F, c.w, c.h, 0, gl.RG, gl.HALF_FLOAT, emMeia(c.dados));
  }
  dimensionar(larg, alt) {
    this.larg = larg; this.alt = alt;
    // em tela comum, desenha um pouco maior para alisar as bordas; em tela densa, limita
    const denso = Math.min(Math.max(devicePixelRatio || 1, 1.4), 1.6), teto = Math.sqrt(2.1e6 / (larg * alt));
    const e = Math.min(denso, teto) * this.escala;
    this.canvas.width = Math.max(1, Math.round(larg * e)); this.canvas.height = Math.max(1, Math.round(alt * e));
  }
  // Mede os quadros e troca nitidez por fluidez quando o aparelho não acompanha.
  regular(dt) {
    if (dt > 0.25) return;
    this.medias.push(dt); if (this.medias.length < 24) return;
    const m = this.medias.sort((a, b) => a - b)[12]; this.medias = [];
    if (m > 0.024 && this.escala > 0.4) { this.escala = Math.max(0.4, this.escala * 0.8); this.dimensionar(this.larg, this.alt); }
  }
  desenhar({ tempo, a, b, frente, olho, matriz, foco, calor }) {
    const gl = this.gl, { p, u } = this.cena;
    gl.useProgram(p); gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    [this.sdf, this.mapa, this.ruido].forEach((t, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); });
    gl.activeTexture(gl.TEXTURE1);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 2);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.R16F, calor.w, calor.h, 0, gl.RED, gl.HALF_FLOAT, emMeia(calor.a));
    gl.uniform1i(u.uSdf, 0); gl.uniform1i(u.uCalor, 1); gl.uniform1i(u.uRuido, 2);
    gl.uniform2f(u.uRes, this.canvas.width, this.canvas.height);
    gl.uniform2f(u.uCampo, this.campo.W, this.campo.H);
    gl.uniform1f(u.uTempo, tempo); gl.uniform1f(u.uFrente, frente); gl.uniform1f(u.uFoco, foco);
    gl.uniform1i(u.uA, a); gl.uniform1i(u.uB, b);
    gl.uniform3fv(u.uOlho, olho); gl.uniformMatrix3fv(u.uCam, false, matriz);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
}
