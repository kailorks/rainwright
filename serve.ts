// Plays the game on this computer:  node serve.ts [port]
import { createServer } from 'node:http';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('./game', import.meta.url)), port = Number(process.argv[2] ?? 8080);
const kinds: Record<string, string> = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2' };

createServer((ask, reply) => {
  const path = decodeURIComponent(new URL(ask.url ?? '/', 'http://here').pathname), file = join(root, path === '/' ? 'index.html' : path);
  if (!file.startsWith(root) || !existsSync(file) || !statSync(file).isFile()) return void reply.writeHead(404).end('no such file');
  reply.writeHead(200, { 'content-type': kinds[extname(file)] ?? 'application/octet-stream' }).end(readFileSync(file));
}).listen(port, () => console.log(`Rainwright is at http://localhost:${port}`));
