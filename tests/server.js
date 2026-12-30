// Tiny static server for the test runs. Serves a folder, optionally with a per-file text patch (test instrumentation only).
const http = require('http'), fs = require('fs'), path = require('path');
const types = {html: 'text/html; charset=utf-8', js: 'text/javascript', css: 'text/css', png: 'image/png', jpg: 'image/jpeg', webp: 'image/webp', svg: 'image/svg+xml',
  webmanifest: 'application/manifest+json', json: 'application/json', woff2: 'font/woff2', mp4: 'video/mp4', txt: 'text/plain', xml: 'application/xml', ico: 'image/x-icon'};
// With HEADERS_FILE=1 the server also applies the site's own Netlify-style _headers file (path rules with a trailing /* splat), as a simulation of Netlify's matching.
function headersFile(root) { try { const out = []; let cur = null; for (const line of fs.readFileSync(path.join(root, '_headers'), 'utf8').split('\n')) { if (!line.trim() || line.trim().startsWith('#')) continue; if (!/^\s/.test(line)) { cur = {path: line.trim(), h: {}}; out.push(cur); } else if (cur) { const i = line.indexOf(':'); cur.h[line.slice(0, i).trim().toLowerCase()] = line.slice(i + 1).trim(); } } return out; } catch (e) { return []; } }
function matchRule(rule, p) { return rule.endsWith('/*') ? (p === rule.slice(0, -2) + '/' || p.startsWith(rule.slice(0, -2) + '/') || rule === '/*') : rule === p; }
function serve(root, patches = {}, headers = {}, port = 0) {
  const rules = process.env.HEADERS_FILE === '1' ? headersFile(root) : [];
  const server = http.createServer((q, r) => {
    let u = decodeURIComponent(q.url.split('?')[0].split('#')[0]);
    let f = path.join(root, u);
    if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, 'index.html');
    if (!fs.existsSync(f) && fs.existsSync(f + '.html')) f = f + '.html'; // Netlify pretty URLs
    if (!f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end('not found'); }
    const ext = f.split('.').pop();
    let body = fs.readFileSync(f);
    const rel = path.relative(root, f);
    if (patches[rel]) { let t = body.toString('utf8'); for (const [a, b] of patches[rel]) { if (!t.includes(a)) throw new Error('patch anchor missing in ' + rel + ': ' + a.slice(0, 60)); t = t.replace(a, b); } body = Buffer.from(t); }
    const fromFile = {}; for (const rule of rules) if (matchRule(rule.path, decodeURIComponent(new URL(q.url, 'http://x').pathname))) Object.assign(fromFile, rule.h); r.writeHead(200, {'content-type': types[ext] || 'application/octet-stream', 'content-length': body.length, 'cache-control': 'no-store', ...fromFile, ...headers});
    r.end(body);
  });
  return new Promise(ok => server.listen(port, '127.0.0.1', () => ok({server, base: `http://127.0.0.1:${server.address().port}/`})));
}
module.exports = {serve};
