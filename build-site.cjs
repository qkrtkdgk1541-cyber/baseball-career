const fs = require('node:fs');
const path = require('node:path');

const dist = path.resolve('dist');
const sourceEntries = fs.readdirSync(dist, { withFileTypes: true })
  .filter(entry => entry.isFile() || entry.name === 'assets');
const client = path.join(dist, 'client');
const server = path.join(dist, 'server');
const metadata = path.join(dist, '.openai');
for (const dir of [client, server, metadata]) fs.mkdirSync(dir, { recursive: true });
for (const entry of sourceEntries) {
  fs.cpSync(path.join(dist, entry.name), path.join(client, entry.name), { recursive: true });
}
fs.copyFileSync('worker/index.mjs', path.join(server, 'index.js'));
fs.copyFileSync('.openai/hosting.json', path.join(metadata, 'hosting.json'));
fs.writeFileSync(path.join(server, 'wrangler.json'), JSON.stringify({
  main: 'index.js',
  compatibility_date: '2026-11-20',
  assets: { directory: '../client', binding: 'ASSETS' }
}));
