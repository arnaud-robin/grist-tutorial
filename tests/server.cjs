// Tiny static server for out/site, used by the tests, the prototypes and the capture generator.
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css',
  '.json': 'application/json', '.wasm': 'application/wasm', '.svg': 'image/svg+xml', '.png': 'image/png',
  '.webp': 'image/webp', '.webm': 'video/webm', '.gif': 'image/gif', '.woff2': 'font/woff2', '.woff': 'font/woff',
  '.whl': 'application/octet-stream', '.zip': 'application/zip', '.data': 'application/octet-stream',
};

function serve(root, port) {
  return new Promise((resolve) => {
    const srv = http.createServer((req, res) => {
      let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
      if (p.endsWith('/')) p += 'index.html';
      const f = path.join(root, p);
      if (!f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end(); }
      res.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' });
      fs.createReadStream(f).pipe(res);
    }).listen(port, () => resolve(srv));
  });
}
module.exports = { serve, ROOT: path.join(__dirname, '..', 'out', 'site') };
