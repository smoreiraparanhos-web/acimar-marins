// Depois do build: calcula o SHA-256 de cada script embutido nas páginas
// geradas e grava a lista na CSP de dist/_headers, no lugar de 'sha256-HASH'.
// Assim a política nunca fica desatualizada em relação ao HTML publicado.
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const dist = new URL('../dist/', import.meta.url).pathname;

const paginas = (dir) =>
  readdirSync(dir).flatMap((nome) => {
    const caminho = join(dir, nome);
    if (statSync(caminho).isDirectory()) return paginas(caminho);
    return nome.endsWith('.html') ? [caminho] : [];
  });

const hashes = new Set();
for (const pagina of paginas(dist)) {
  const html = readFileSync(pagina, 'utf8');
  for (const [, atributos, corpo] of html.matchAll(/<script(\b[^>]*)>([\s\S]*?)<\/script>/g)) {
    if (/\bsrc=/.test(atributos) || /type="application\/ld\+json"/.test(atributos)) continue;
    hashes.add(`'sha256-${createHash('sha256').update(corpo, 'utf8').digest('base64')}'`);
  }
}

const arquivo = join(dist, '_headers');
const original = readFileSync(arquivo, 'utf8');
if (!original.includes("'sha256-HASH'")) throw new Error("dist/_headers sem o marcador 'sha256-HASH'");
writeFileSync(arquivo, original.replace(" 'sha256-HASH'", [...hashes].map((h) => ` ${h}`).join('')));
console.log(`CSP: ${hashes.size} script(s) embutido(s) autorizado(s) por hash.`);
