// Liga o 3D à página: rolagem, ponteiro, tamanhos e recorte dos textos.
import { letras } from './letras.js';
import { criarCampo } from './campo.js';
import { Calor } from './calor.js';
import { Palco } from './palco.js';
import { Fagulhas } from './fagulhas.js';
import { ponte } from './ponte.js';
import { cenas, estadoEm, escalaDe, camera, tocar } from './cenas.js';

const ULTIMA = cenas.length - 1;

export function iniciarCena({ iniciarTermometro }) {
  const raiz = document.documentElement;
  const $ = (s) => document.querySelector(s);
  const secoes = cenas.map((c) => document.getElementById(c.id));
  const palcoEl = $('.palco'), tela = $('[data-cena]'), gravura = $('[data-gravura]');
  const nav = $('[data-termometro]'), leitura = nav.querySelector('[data-leitura]'), links = [...nav.querySelectorAll('a')];
  const poucoMovimento = matchMedia('(prefers-reduced-motion: reduce)');
  const numero = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 0 });

  const palco = new Palco(tela), fagulhas = new Fagulhas($('[data-fagulhas]'));
  const campos = {}, inclina = { x: 0, y: 0 };
  const ponteiro = { x: 0, y: 0, ativo: false, quando: -1e9, anterior: null };
  let campo, calor, formato, larg, alt, passo, cam, relogio = 0, ultimo = 0, pedido = 0, abertura = 0, forca = 0, ligado = true;

  raiz.classList.add('vivo');

  const posicao = () => Math.min(ULTIMA, Math.max(0, scrollY / passo));
  const irPara = (pos, behavior = 'instant') => scrollTo({ top: pos * passo, behavior });

  function medir() {
    larg = palcoEl.clientWidth; alt = palcoEl.clientHeight;
    passo = secoes[1].offsetTop - secoes[0].offsetTop;
    const novo = larg / alt > 0.95 ? 'paisagem' : 'retrato';
    if (novo !== formato) {
      formato = novo;
      campo = campos[novo] ??= criarCampo(letras[novo]);
      palco.usarCampo(campo); calor = new Calor(campo.W, campo.H); abertura = 0;
      gravura.style.aspectRatio = `${campo.largura} / ${campo.altura}`;
      if (poucoMovimento.matches) calor.riscar(-campo.largura * 0.42, -0.6, campo.largura * 0.1, 0.55, 0.5, 0.26);
    }
    palco.dimensionar(larg, alt); fagulhas.dimensionar(larg, alt);
  }

  // Textos e termômetro acompanham a frente de calor que sobe pela tela.
  // A placa fica fora: ela rola normalmente, porque pode ser mais alta que a tela.
  function pagina(e, pos) {
    const base = Math.min(1, Math.max(0, -0.22 + 1.44 * e.passagem));
    secoes.slice(0, ULTIMA).forEach((s, k) => {
      const corte = k === e.i ? `inset(0 0 ${base * 100}% 0)` : k === e.i + 1 ? `inset(${(1 - base) * 100}% 0 0 0)` : 'inset(100% 0 0 0)';
      if (s.corte !== corte) s.firstElementChild.style.clipPath = s.corte = corte;
    });
    const t = escalaDe(e.temp);
    nav.style.setProperty('--t', t); nav.style.setProperty('--dilata', `${50 + 100 * t}%`);
    const texto = numero.format(e.temp).replace('-', '−');
    if (leitura.textContent !== texto) leitura.textContent = texto;
    const atual = Math.round(pos) - 1;
    nav.toggleAttribute('data-fim', pos > ULTIMA - 0.5);
    links.forEach((a, k) => (k === Math.max(0, atual) && atual < links.length ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')));
  }

  function aquecer(dt, e) {
    const agora = performance.now(), m = e.passagem > 0.5 ? e.b.materia : e.a.materia, k = dt * 60;
    if (ponteiro.ativo && agora - ponteiro.quando < 2600) {
      const [x, y] = tocar(cam, ponteiro.x, ponteiro.y, larg, alt), p = ponteiro.anterior ?? [x, y];
      const v = Math.hypot(x - p[0], y - p[1]);
      if (v > 1e-3) calor.riscar(...p, x, y, 0.15 * k, 0.23); else calor.depositar(x, y, 0.03 * k, 0.23);
      if (m === 3 && e.frio < 0.3 && v > 0.008) fagulhas.soltar(ponteiro.x, ponteiro.y, (x - p[0]) * 300, (p[1] - y) * 300, Math.min(9, 2 + v * 40));
      ponteiro.anterior = [x, y]; return;
    }
    ponteiro.anterior = null;
    if (m === 0 && e.i === 0 && abertura < 1) {          // primeiro sopro quente, ao abrir
      const antes = abertura; abertura = Math.min(1, abertura + dt / 2.6);
      const em = (t) => [(-0.52 + 1.02 * t) * campo.largura, 0.35 * Math.sin(t * 7.5) - 0.05];
      calor.riscar(...em(antes), ...em(abertura), 0.16 * k, 0.27); return;
    }
    if (m === 4 || e.frio > 0.2) return;                  // o aço que esfria não recebe calor sozinho
    const t = relogio * 0.42;                             // ninguém mexe: o calor passeia
    calor.depositar(Math.sin(t) * campo.largura * 0.42, Math.sin(t * 1.63 + 1) * campo.altura * 0.36, 0.055 * k, 0.24);
  }

  function quadro(agora) {
    pedido = 0;
    if (!ligado) return;
    const parado = poucoMovimento.matches, bruto = (agora - ultimo) / 1000 || 0.016, dt = Math.min(0.05, bruto);
    ultimo = agora;
    const pos = posicao(), e = estadoEm(pos);
    if (parado) {
      e.passagem = e.passagem < 0.5 ? 0 : 1;
      if (e.i < 4) e.temp = e.passagem ? e.b.temp : e.a.temp;
    } else {
      relogio += dt;
      const alvo = ponteiro.ativo ? { x: ponteiro.x / larg * 2 - 1, y: ponteiro.y / alt * 2 - 1 } : { x: Math.sin(relogio * 0.3) * 0.6, y: Math.cos(relogio * 0.23) * 0.5 };
      const s = 1 - Math.exp(-dt * 3.2);
      inclina.x += (alvo.x - inclina.x) * s; inclina.y += (alvo.y - inclina.y) * s;
    }
    const alvoForca = ponte.forca[(e.passagem > 0.5 ? e.b : e.a).id] ?? 0;
    forca = parado ? alvoForca : forca + (alvoForca - forca) * (1 - Math.exp(-dt * 5));

    const r = gravura.getBoundingClientRect();
    cam = camera(e, formato, campo, larg, alt, inclina, { x: r.left, y: r.top, largura: r.width });
    if (!parado) { aquecer(dt, e); calor.avancar(dt); }
    // enquanto o programa desta passagem compila, a página segue respondendo
    if (palco.pronto(e.a.materia, e.b.materia)) {
      palco.desenhar({ tempo: relogio + 20, a: e.a.materia, b: e.b.materia, frente: e.passagem, frio: e.frio, forca, calor, ...cam });
      if (!parado) palco.regular(bruto);
      const seguinte = cenas[e.i + 2];
      if (seguinte) palco.preparar(e.b.materia, seguinte.materia);
    } else if (parado) setTimeout(pedir, 60);
    fagulhas.desenhar(dt);
    pagina(e, pos);
    if (!parado) pedir();
  }
  // Se a placa de vídeo falhar no meio do caminho, a página volta a ser a versão estática.
  function desligar(motivo) { ligado = false; raiz.classList.remove('vivo'); console.warn('Cena 3D desligada:', motivo); }
  function tentar(agora) { try { quadro(agora); } catch (erro) { desligar(erro.message); } }
  function pedir() { if (!pedido && !document.hidden && ligado) pedido = requestAnimationFrame(tentar); }

  const apontar = (e) => { ponteiro.x = e.clientX; ponteiro.y = e.clientY; ponteiro.ativo = e.clientX < larg && e.clientY < alt; ponteiro.quando = performance.now(); };
  addEventListener('resize', () => { medir(); pedir(); });
  addEventListener('scroll', pedir, { passive: true });
  addEventListener('pointermove', apontar, { passive: true });
  addEventListener('pointerdown', (e) => { ponteiro.anterior = null; apontar(e); }, { passive: true });
  document.addEventListener('pointerleave', () => { ponteiro.ativo = false; });
  addEventListener('touchmove', (e) => apontar(e.touches[0]), { passive: true });   // o toque aquece mesmo rolando a página
  addEventListener('touchend', () => { ponteiro.ativo = false; }, { passive: true });
  document.addEventListener('visibilitychange', () => { ultimo = performance.now(); pedir(); });
  document.addEventListener('change', pedir);
  poucoMovimento.addEventListener('change', pedir);
  tela.addEventListener('webglcontextlost', () => desligar('contexto perdido'));

  // Os ambientes são camadas fixas: ao chegar por Tab em um serviço, a página vai até ele.
  secoes.slice(0, ULTIMA).forEach((s, k) => s.addEventListener('focusin', () => { if (Math.abs(posicao() - k) > 0.3) irPara(k); }));

  ponte.fagulhas = (x, y) => { if (!poucoMovimento.matches) fagulhas.soltar(x, y, 0, 0, 5); };
  medir();
  iniciarTermometro(nav, irPara);
  pedir();
}
