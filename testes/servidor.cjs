// Serve dist/ com a CSP de dist/_headers, como na publicação. Uso: node testes/servidor.cjs [porta]
const http = require('node:http'), fs = require('node:fs'), path = require('node:path');
const RAIZ = path.join(__dirname, '../dist');
const TIPOS = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.svg': 'image/svg+xml', '.txt': 'text/plain' };
function servir(porta) {
  const csp = fs.readFileSync(path.join(RAIZ, '_headers'), 'utf8').match(/Content-Security-Policy: (.*)/)[1];
  const s = http.createServer((q, r) => {
    let c = path.join(RAIZ, path.normalize(decodeURIComponent(new URL(q.url, 'http://x').pathname)));
    if (c.endsWith(path.sep)) c += 'index.html';
    if (!c.startsWith(RAIZ) || !fs.existsSync(c) || fs.statSync(c).isDirectory()) { r.writeHead(404); return r.end(); }
    r.writeHead(200, { 'Content-Type': TIPOS[path.extname(c)] ?? 'application/octet-stream', 'Content-Security-Policy': csp });
    fs.createReadStream(c).pipe(r);
  });
  return new Promise((ok) => s.listen(porta, () => ok(s)));
}
module.exports = { servir };
if (require.main === module) servir(+process.argv[2] || 4173).then(() => console.log('http://localhost:' + (+process.argv[2] || 4173)));
