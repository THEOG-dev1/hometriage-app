// Serves the repository folder, so that the offline mode can be tested too.
const { createServer } = require('node:http');
const { readFile } = require('node:fs');
const { extname, join, normalize, sep } = require('node:path');

const root = join(__dirname, '..', '..');
const types = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.png': 'image/png',
  '.webmanifest': 'application/manifest+json',
};

createServer((request, response) => {
  const path = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
  const file = normalize(join(root, path.endsWith('/') ? `${path}index.html` : path));
  if (!file.startsWith(root + sep)) return response.writeHead(403).end();
  readFile(file, (error, body) => {
    if (error) return response.writeHead(404).end();
    response.writeHead(200, { 'content-type': types[extname(file)] ?? 'application/octet-stream' }).end(body);
  });
}).listen(8124, '127.0.0.1');
