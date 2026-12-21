const http = require('node:http');
const fs = require('node:fs/promises');
const path = require('node:path');

const root = path.join(__dirname, 'dist');
const contentTypes = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.png': 'image/png'
};

async function main() {
  const { visitNetwork } = await import('./worker/index.mjs');
  http.createServer(async (request, response) => {
    const url = new URL(request.url, 'http://127.0.0.1:4173');
    if (url.pathname === '/api/visit-network') {
      const result = await visitNetwork(new Request(url, {
        method: request.method,
        headers: { 'cf-connecting-ip': request.socket.remoteAddress }
      }), { VISIT_NETWORK_SECRET: 'local-preview-only' });
      response.writeHead(result.status, Object.fromEntries(result.headers));
      response.end(await result.text());
      return;
    }
    try {
      const name = decodeURIComponent(url.pathname === '/' ? '/index.html' : url.pathname);
      const file = path.resolve(root, '.' + name);
      const relative = path.relative(root, file);
      if (relative.startsWith('..') || path.isAbsolute(relative) ||
          relative.split(path.sep).some(part => part.startsWith('.') || part === 'server')) {
        response.writeHead(403).end();
        return;
      }
      const bytes = await fs.readFile(file);
      response.writeHead(200, {
        'content-type': contentTypes[path.extname(file)] || 'application/octet-stream'
      }).end(bytes);
    } catch {
      response.writeHead(404).end('Not found');
    }
  }).listen(4173, '127.0.0.1', () => console.log('Local: http://127.0.0.1:4173'));
}

main();
