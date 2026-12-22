import { letras } from './letras.js';
import { criarCampo } from './campo.js';
import { Calor } from './calor.js';
import { Palco } from './palco.js';
import { Fagulhas } from './fagulhas.js';
import { cenas, estadoEm, camera, tocar } from './cenas.js';
import { iniciarTermometro, escalaDe } from './termometro.js';

const raiz = document.documentElement;
const $ = (s) => document.querySelector(s);
const secoes = cenas.map((c) => document.getElementById(c.id));
const leitura = $('[data-leitura]'), nav = $('[data-termometro]'), links = [...nav.querySelectorAll('a')];
const poucoMovimento = matchMedia('(prefers-reduced-motion: reduce)');
const numero = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 0 });

let palco, campos = {}, campo, calor, formato, larg, alt, passo;
const fagulhas = new Fagulhas($('[data-fagulhas]'));
const ponteiro = { x: 0, y: 0, ativo: false, quando: -1e9, anterior: null };
const inclina = { x: 0, y: 0 };
let relogio = 0, ultimo = 0, pedido = 0, abertura = 0, cam;

function posicao() { return Math.min(cenas.length - 1, Math.max(0, scrollY / passo)); }

function medir() {
  larg = $('.palco').clientWidth; alt = $('.palco').clientHeight;
  passo = secoes[1].offsetTop - secoes[0].offsetTop;
  const novo = larg / alt > 0.95 ? 'paisagem' : 'retrato';
  if (novo !== formato) {
    formato = novo;
    campo = campos[novo] ??= criarCampo(letras[novo]);
    palco.usarCampo(campo); calor = new Calor(campo.W, campo.H); abertura = 0;
    if (poucoMovimento.matches) calor.riscar(-campo.largura * 0.42, -0.6, campo.largura * 0.1, 0.55, 0.5, 0.26);
  }
  palco.dimensionar(larg, alt); fagulhas.dimensionar(larg, alt);
}

// Textos e termômetro acompanham a frente de calor que sobe pela tela.
function interface_(e, pos) {
  const linha = -0.22 + 1.44 * e.passagem, base = Math.min(1, Math.max(0, linha));
  secoes.forEach((s, k) => {
    const corte = k === e.i ? `inset(0 0 ${base * 100}% 0)` : k === e.i + 1 ? `inset(${(1 - base) * 100}% 0 0 0)` : 'inset(100% 0 0 0)';
    if (s.corte !== corte) s.firstElementChild.style.clipPath = s.corte = corte;
  });
  nav.style.setProperty('--t', escalaDe(e.i + e.passagem));
  leitura.style.setProperty('--dilata', `${50 + 100 * escalaDe(e.i + e.passagem)}%`);
  const texto = numero.format(e.temp).replace('-', '−');
  if (leitura.textContent !== texto) leitura.textContent = texto;
  const atual = Math.max(0, Math.round(pos) - 1);
  links.forEach((a, k) => (k === atual ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')));
}

function aquecer(dt, e) {
  const agora = performance.now(), m = e.passagem > 0.5 ? e.b.materia : e.a.materia, k = dt * 60;
  if (ponteiro.ativo && agora - ponteiro.quando < 2600) {
    const [x, y] = tocar(cam, ponteiro.x, ponteiro.y, larg, alt), p = ponteiro.anterior ?? [x, y];
    const v = Math.hypot(x - p[0], y - p[1]);
    if (v > 1e-3) calor.riscar(...p, x, y, 0.15 * k, 0.23); else calor.depositar(x, y, 0.03 * k, 0.23);
    if (m === 3 && v > 0.008) fagulhas.soltar(ponteiro.x, ponteiro.y, (x - p[0]) * 300, (p[1] - y) * 300, Math.min(9, 2 + v * 40));
    ponteiro.anterior = [x, y]; return;
  }
  ponteiro.anterior = null;
  if (m === 0 && e.i === 0 && abertura < 1) {          // primeiro sopro quente, ao abrir
    const antes = abertura; abertura = Math.min(1, abertura + dt / 2.6);
    const em = (t) => [(-0.52 + 1.02 * t) * campo.largura, 0.35 * Math.sin(t * 7.5) - 0.05];
    calor.riscar(...em(antes), ...em(abertura), 0.16 * k, 0.27); return;
  }
  const t = relogio * 0.42;                             // ninguém mexe: o calor passeia
  calor.depositar(Math.sin(t) * campo.largura * 0.42, Math.sin(t * 1.63 + 1) * campo.altura * 0.36, 0.055 * k, 0.24);
}

function quadro(agora) {
  pedido = 0;
  const parado = poucoMovimento.matches, dt = Math.min(0.05, (agora - ultimo) / 1000 || 0.016), bruto = (agora - ultimo) / 1000;
  ultimo = agora;
  const pos = posicao(), e = estadoEm(pos);
  if (parado) e.passagem = e.passagem < 0.5 ? 0 : 1, e.temp = e.passagem ? e.b.temp : e.a.temp;
  else {
    relogio += dt;
    const alvo = ponteiro.ativo ? { x: ponteiro.x / larg * 2 - 1, y: ponteiro.y / alt * 2 - 1 } : { x: Math.sin(relogio * 0.3) * 0.6, y: Math.cos(relogio * 0.23) * 0.5 };
    const s = 1 - Math.exp(-dt * 3.2);
    inclina.x += (alvo.x - inclina.x) * s; inclina.y += (alvo.y - inclina.y) * s;
  }
  cam = camera(e, formato, campo, larg / alt, inclina);
  if (!parado) { aquecer(dt, e); calor.avancar(dt); palco.regular(bruto); }
  palco.desenhar({ tempo: relogio + 20, a: e.a.materia, b: e.b.materia, frente: e.passagem, calor, ...cam });
  fagulhas.desenhar(dt);
  interface_(e, pos);
  if (!parado) pedir();
}
function pedir() { if (!pedido && !document.hidden) pedido = requestAnimationFrame(quadro); }

function apontar(e) { ponteiro.x = e.clientX; ponteiro.y = e.clientY; ponteiro.ativo = true; ponteiro.quando = performance.now(); pedir(); }

try {
  palco = new Palco($('[data-cena]'));
  raiz.classList.add('vivo');
  medir();
  addEventListener('resize', () => { medir(); pedir(); });
  addEventListener('scroll', pedir, { passive: true });
  addEventListener('pointermove', apontar, { passive: true });
  addEventListener('pointerdown', (e) => { ponteiro.anterior = null; apontar(e); }, { passive: true });
  document.addEventListener('pointerleave', () => { ponteiro.ativo = false; });
  addEventListener('touchmove', (e) => apontar(e.touches[0]), { passive: true });   // o toque aquece mesmo rolando a página
  addEventListener('touchend', () => { ponteiro.ativo = false; }, { passive: true });
  document.addEventListener('visibilitychange', () => { ultimo = performance.now(); pedir(); });
  poucoMovimento.addEventListener('change', pedir);
  $('[data-cena]').addEventListener('webglcontextlost', () => raiz.classList.remove('vivo'));
  iniciarTermometro(nav, (pos) => scrollTo({ top: pos * passo, behavior: 'instant' }));
  pedir();
} catch (erro) {
  raiz.classList.remove('vivo');       // sem WebGL2: fica a página estática, completa
  console.warn('Cena 3D desligada:', erro.message);
}
