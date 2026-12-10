// LOAD-613: a static server that answers roughly as itch.io's CDN did when probed on 9.12.2026 (Cloudflare, other
// HTML5 games' files): .js, .json, .html, .wasm and application/octet-stream files (Godot's .pck) sent with
// Content-Encoding: gzip; files that are compressed already (mp3, ogg, jpg, png, woff2; Unity's .unityweb) as stored,
// with Range (206). The gzip level of the real CDN is not known: Node's level 6 here (it packs the bake ~8 % larger
// than GNU gzip -6), the same for every build measured. For tools/load613/measure.mjs.
//   node tools/load613/itch-serve.mjs <unzipped itch build> <port>
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import zlib from 'node:zlib';
const [dir, port] = process.argv.slice(2);
if (!dir || !port) { console.error('usage: node tools/load613/itch-serve.mjs <dir> <port>'); process.exit(2); }
const MIME = { js: 'text/javascript; charset=utf-8', mjs: 'text/javascript; charset=utf-8', json: 'application/json', html: 'text/html; charset=utf-8', css: 'text/css; charset=utf-8', txt: 'text/plain; charset=utf-8', svg: 'image/svg+xml', png: 'image/png', jpg: 'image/jpeg', ogg: 'audio/ogg', mp3: 'audio/mpeg', woff2: 'font/woff2', wasm: 'application/wasm' };
const STORED = new Set(['mp3', 'ogg', 'jpg', 'jpeg', 'png', 'webp', 'woff2', 'gz', 'zip']);
const ROOT = path.resolve(dir), cache = new Map();
http.createServer((req, res) => {
  let p = decodeURIComponent(new URL(req.url, 'http://x').pathname); if (p.endsWith('/')) p += 'index.html';
  const f = path.join(ROOT, path.normalize(p).replace(/^([/\\])+/, ''));
  if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404, { 'content-type': 'text/html' }); return res.end('not found'); }
  const ext = path.extname(f).slice(1).toLowerCase(), type = MIME[ext] || 'application/octet-stream';
  const st = fs.statSync(f), lm = st.mtime.toUTCString();
  if (!STORED.has(ext) && /\bgzip\b/.test(req.headers['accept-encoding'] || '')) {
    let z = cache.get(f); if (!z || z.m !== st.mtimeMs) { z = { m: st.mtimeMs, b: zlib.gzipSync(fs.readFileSync(f), { level: 6 }) }; cache.set(f, z); }
    res.writeHead(200, { 'content-type': type, 'content-encoding': 'gzip', 'content-length': z.b.length, vary: 'Accept-Encoding', 'last-modified': lm });
    return res.end(req.method === 'HEAD' ? undefined : z.b);
  }
  const m = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range || '');
  if (m) {
    const a = m[1] === '' ? st.size - +m[2] : +m[1], b = m[1] === '' || m[2] === '' ? st.size - 1 : Math.min(+m[2], st.size - 1);
    res.writeHead(206, { 'content-type': type, 'content-range': `bytes ${a}-${b}/${st.size}`, 'content-length': b - a + 1, 'accept-ranges': 'bytes', 'last-modified': lm });
    return req.method === 'HEAD' ? res.end() : fs.createReadStream(f, { start: a, end: b }).pipe(res);
  }
  res.writeHead(200, { 'content-type': type, 'content-length': st.size, 'accept-ranges': 'bytes', 'last-modified': lm });
  if (req.method === 'HEAD') return res.end();
  fs.createReadStream(f).pipe(res);
}).listen(+port, '127.0.0.1', () => console.log('serving', ROOT, 'on', port));
