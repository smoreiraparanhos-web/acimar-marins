// Testes no navegador sobre dist/ (rode o build antes): gestos, pedido, teclado, falhas e larguras.
// Uso: npm run test:navegador [-- nome-do-teste]        Precisa do Playwright com Chromium.
const { chromium } = require('playwright');
const { servir } = require('./servidor.cjs');
const GL = ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'];
const PORTA = 4200 + process.pid % 500, URL_ = `http://localhost:${PORTA}/`;
let falhas = 0;
const conferir = (nome, ok, extra = '') => { if (!ok) falhas++; console.log(ok ? 'ok   ' : 'FALHA', nome, ok ? '' : extra); };

(async () => {
  const servidor = await servir(PORTA), nav = await chromium.launch({ args: GL }), semGL = await chromium.launch({ args: ['--disable-gpu', '--disable-3d-apis'] });
  async function abrir(b, opcoes = {}) {
    const p = await (await b.newContext({ viewport: { width: 1280, height: 720 }, ...opcoes })).newPage();
    p.erros = []; p.on('pageerror', (e) => p.erros.push(e.message));
    p.on('console', (m) => { if (m.type() === 'error') p.erros.push(m.text()); });
    // no processador (sem placa de vídeo) a cena é lenta: menos pixels bastam para testar
    await p.route('**/cena.*.js', async (r) => { const x = await r.fetch(); r.fulfill({ response: x, body: (await x.text()).replace(/Math\.max\(devicePixelRatio\|\|1,1\.4\)/, '0.15') }); });
    await p.goto(URL_); return p;
  }
  const vivo = (p) => p.waitForSelector('html.vivo', { timeout: 15000 });
  const ir = async (p, id) => { await p.evaluate((i) => document.getElementById(i).scrollIntoView({ behavior: 'instant' }), id); await p.waitForTimeout(700); };
  const marcado = (p, id) => p.locator('#' + id).isChecked();

  const testes = {
    async gestos() {
      const p = await abrir(nav); await vivo(p);
      await ir(p, 'refrigeracao');
      let c = await p.locator('[data-bloco]').first().boundingBox();
      await p.mouse.move(c.x + 4, c.y + c.height / 2);
      for (let k = 0; k < 6; k++) await p.mouse.move(c.x + (k % 2 ? 6 : c.width - 6), c.y + c.height / 2, { steps: 8 });
      await p.waitForTimeout(300);
      conferir('esfregar derrete e marca', await marcado(p, 'refrigeracao-comercial'));
      await p.locator('#camaras-frigorificas').click();
      conferir('clique simples marca', await marcado(p, 'camaras-frigorificas'));

      await ir(p, 'hidraulica');
      c = await p.locator('[data-volante]').boundingBox();
      const cx = c.x + c.width / 2, cy = c.y + c.height / 2, r = c.width * 0.38;
      await p.mouse.move(cx, cy - r); await p.mouse.down();
      for (let g = 0; g <= 300; g += 10) { const a = (g - 90) * Math.PI / 180; await p.mouse.move(cx + Math.cos(a) * r, cy + Math.sin(a) * r); }
      await p.mouse.up(); await p.waitForTimeout(200);
      conferir('girar abre o registro e continua marcado', await marcado(p, 'sistemas-hidraulicos'));

      await ir(p, 'eletrica');
      c = await p.locator('[data-disjuntor]').first().boundingBox();
      await p.mouse.move(c.x + c.width / 2, c.y + 90); await p.mouse.down(); await p.mouse.move(c.x + c.width / 2, c.y + 20, { steps: 8 }); await p.mouse.up();
      await p.waitForTimeout(200);
      conferir('levantar fecha o disjuntor', await marcado(p, 'instalacoes-eletricas'));

      await ir(p, 'obras');
      c = await p.locator('[data-junta]').nth(2).boundingBox();
      await p.mouse.move(c.x + 2, c.y + 8); await p.mouse.down(); await p.mouse.move(c.x + c.width - 2, c.y + 8, { steps: 24 }); await p.mouse.up();
      await p.waitForTimeout(300);
      conferir('passar pela junta solda e marca', await marcado(p, 'serralheria'));
      conferir('contador soma 5', (await p.locator('[data-contador] [data-numero]').textContent()).trim() === '5');

      await ir(p, 'orcamento');
      conferir('placa mostra os 5', await p.locator('[data-para][aria-pressed=true]').count() === 5);
      await p.locator('[data-para=reformas]').click();
      conferir('placa marca no ambiente', await marcado(p, 'reformas'));
      await p.locator('input[name=local]').nth(1).check();
      await p.fill('#onde', 'Guaíba & região #2'); await p.fill('#situacao', 'Não gela\nfaz barulho');
      const u = new URL(await p.locator('[data-enviar]').getAttribute('href')), t = u.searchParams.get('text');
      conferir('mensagem chega inteira', ['Serralheria', 'Reformas', 'Comércio', 'Guaíba & região #2', 'Não gela\nfaz barulho'].every((x) => t.includes(x)), t);
      conferir('sem erros no console', !p.erros.length, p.erros.join('|'));
    },
    async teclado() {
      const p = await abrir(nav); await vivo(p);
      await p.keyboard.press('Tab'); await p.keyboard.press('Enter'); await p.waitForTimeout(4000);
      conferir('atalho leva ao orçamento', await p.evaluate(() => Math.abs(document.getElementById('orcamento').getBoundingClientRect().top) < 90), await p.evaluate(() => location.hash + ' ' + document.getElementById('orcamento').getBoundingClientRect().top));
      await p.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
      await p.locator('#construcao').focus(); await p.waitForTimeout(600);
      conferir('Tab leva até a cena do serviço', await p.evaluate(() => Math.abs(document.getElementById('obras').getBoundingClientRect().top) < 5));
      await p.keyboard.press('Space'); conferir('espaço marca', await marcado(p, 'construcao'));
    },
    async toque() {
      const p = await abrir(nav, { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }); await vivo(p);
      await ir(p, 'eletrica'); await p.locator('#manutencao-eletrica').tap();
      conferir('toque marca', await marcado(p, 'manutencao-eletrica'));
      await ir(p, 'orcamento');
      const b = await p.evaluate(async () => { scrollTo({ top: 1e6, behavior: 'instant' }); await new Promise((r) => setTimeout(r, 300)); return document.querySelector('.aviso').getBoundingClientRect().bottom - document.querySelector('[data-termometro]').getBoundingClientRect().top; });
      conferir('fim do formulário fica acima do termômetro', b <= 0, b);
    },
    async semWebGL() {
      const p = await abrir(semGL); await p.waitForTimeout(1200);
      conferir('sem WebGL: página estática', !(await p.evaluate(() => document.documentElement.classList.contains('vivo'))));
      await p.locator('#reformas').check({ force: true });
      conferir('sem WebGL: pedido funciona', (await p.locator('[data-enviar]').getAttribute('href')).includes('Reformas'));
    },
    async semJS() {
      const p = await abrir(semGL, { javaScriptEnabled: false });
      conferir('sem JS: WhatsApp e serviços à vista', await p.locator('[data-enviar]').isVisible() && await p.locator('label:has(#serralheria)').isVisible() && !(await p.locator('.chave').first().isVisible()));
    },
    async movimentoReduzido() {
      const p = await abrir(nav, { reducedMotion: 'reduce' }); await vivo(p); await p.waitForTimeout(2500);
      const n = await p.evaluate(async () => { let k = 0; const o = WebGL2RenderingContext.prototype.drawArrays; WebGL2RenderingContext.prototype.drawArrays = function (...a) { k++; return o.apply(this, a); }; await new Promise((r) => setTimeout(r, 800)); return k; });
      conferir('movimento reduzido: nada anima sozinho', n === 0, n);
    },
    async larguras() {
      const p = await abrir(nav, { viewport: { width: 320, height: 568 } }); await vivo(p); await p.evaluate(() => document.fonts.ready);
      for (const [w, h] of [[320, 568], [360, 640], [390, 844], [768, 1024], [844, 390], [1024, 768], [1280, 720], [1920, 1080]]) {
        await p.setViewportSize({ width: w, height: h }); await p.waitForTimeout(500);
        const r = await p.evaluate(() => {
          const palco = document.querySelector('.palco').getBoundingClientRect(), topo = document.querySelector('.assinatura').getBoundingClientRect().bottom, ruins = [];
          for (const e of document.querySelectorAll('.texto > *, .texto label, .texto .dica, .texto label span:not([aria-hidden])')) {
            const c = e.getBoundingClientRect(); if (c.width < 2 || e.matches('.so-leitor')) continue;
            if (c.left < -1 || c.right > palco.right + 1 || c.bottom > palco.bottom + 1 || c.top < topo - 1 || e.scrollWidth > e.clientWidth + 2 && getComputedStyle(e).display !== 'inline') ruins.push(`${e.closest('section').id}:${e.className || e.tagName}`);
          }
          for (const e of document.querySelectorAll('header a, .placa *')) { const c = e.getBoundingClientRect(); if (c.width > 1 && !e.closest('svg') && c.right > innerWidth + 1) ruins.push(e.className || e.tagName); }
          if (document.documentElement.scrollWidth > innerWidth) ruins.push('rolagem lateral');
          return ruins;
        });
        conferir(`cabe em ${w}×${h}`, !r.length, r.join(', '));
      }
    },
  };
  const so = process.argv[2];
  for (const [n, t] of Object.entries(testes)) if (!so || n === so) await t().catch((e) => conferir(n, false, e.message.slice(0, 400)));
  await Promise.all([nav.close(), semGL.close()]); servidor.close();
  console.log(falhas ? `${falhas} falha(s)` : 'Tudo certo'); process.exit(falhas ? 1 : 0);
})();
