// Serves the repository folder, so that the offline mode can be tested too.
const { createServer } = require('node:http');
const { readFile } = require('node:fs');
const { extname, join, normalize, sep } = require('node:path');

const root = join(__dirname, '..', '..');
const types = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.png': 'image/png',
  '.webmanifest': 'application/manifest+json',
};

const started = Date.now();
const start = (port, state = {}) => createServer((request, response) => {
  if (state.broken) return response.writeHead(503).end();
  const path = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
  const file = normalize(join(root, path.endsWith('/') ? `${path}index.html` : path));
  if (!file.startsWith(root + sep)) return response.writeHead(403).end();
  readFile(file, (error, body) => {
    if (error) return response.writeHead(404).end();
    response.writeHead(200, {
      'content-type': types[extname(file)] ?? 'application/octet-stream',
      'last-modified': new Date(state.published ?? started).toUTCString(),
    });
    if (state.stalled) return response.write(body.subarray(0, 1000)); // Starts, but never finishes.
    response.end(body);
  });
}).listen(port, '127.0.0.1');

if (require.main === module) start(Number(process.env.PORT ?? 8124));
module.exports = { start };
