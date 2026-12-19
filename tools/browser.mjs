// Opens the game in headless Chrome over the DevTools protocol, for photographs and play tests.
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { existsSync, mkdtempSync, readFileSync, rmSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { extname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const GAME = resolve(fileURLToPath(new URL('../game', import.meta.url)));
const CHROME = [process.env.CHROME, 'C:/Program Files/Google/Chrome/Application/chrome.exe', '/usr/bin/google-chrome', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].find((p) => p && existsSync(p));
const KINDS = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2' };
const rest = (ms) => new Promise((r) => setTimeout(r, ms));

export async function openGame(width = 1280, height = 800) {
  const missing = [];
  const server = createServer((req, res) => {
    const path = decodeURIComponent(new URL(req.url, 'http://x').pathname), file = join(GAME, path === '/' ? 'index.html' : path);
    if (!file.startsWith(GAME) || !existsSync(file) || !statSync(file).isFile()) {
      missing.push(path);
      return res.writeHead(404).end();
    }
    res.writeHead(200, { 'content-type': KINDS[extname(file)] || 'application/octet-stream', 'cache-control': 'no-store' }).end(readFileSync(file));
  });
  await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
  const home = mkdtempSync(join(tmpdir(), 'rain-')), port = 9400 + Math.floor(Math.random() * 500);
  const chrome = spawn(CHROME, ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${home}`, `--window-size=${width},${height}`, '--mute-audio', '--use-angle=d3d11', '--ignore-gpu-blocklist', '--no-first-run', '--hide-scrollbars', '--force-device-scale-factor=1', 'about:blank'], { stdio: 'ignore' });
  let url;
  for (let i = 0; i < 100 && !url; i++) {
    await rest(150);
    url = (await fetch(`http://127.0.0.1:${port}/json/list`).then((r) => r.json()).catch(() => [])).find((t) => t.type === 'page')?.webSocketDebuggerUrl;
  }
  const ws = new WebSocket(url), waiting = new Map(), errors = [];
  await new Promise((r) => (ws.onopen = r));
  let n = 0;
  ws.onmessage = ({ data }) => {
    const m = JSON.parse(data);
    waiting.get(m.id)?.(m);
    waiting.delete(m.id);
    if (m.method === 'Runtime.exceptionThrown') errors.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text);
    if (m.method === 'Runtime.consoleAPICalled' && ['error', 'warning'].includes(m.params.type)) errors.push(m.params.args.map((a) => a.value ?? a.description).join(' '));
  };
  const send = (method, params = {}) => new Promise((ok) => {
    waiting.set(++n, ok);
    ws.send(JSON.stringify({ id: n, method, params }));
  });
  const run = async (expression) => {
    const { result } = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
    if (result.exceptionDetails) throw new Error(result.exceptionDetails.exception?.description || result.exceptionDetails.text);
    return result.result.value;
  };
  await send('Runtime.enable');
  await send('Page.enable');
  await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: false });
  return {
    errors, missing, run, send, rest,
    go: (query = '') => send('Page.navigate', { url: `http://127.0.0.1:${server.address().port}/${query}` }),
    async until(test, secs = 40) {
      for (let i = 0; i < secs * 10; i++) {
        if (await run(test).catch(() => false)) return true;
        await rest(100);
      }
      return false;
    },
    async photo(quality = 92, format = 'jpeg') {
      const { result } = await send('Page.captureScreenshot', { format, ...(format === 'jpeg' ? { quality } : {}) });
      return Buffer.from(result.data, 'base64');
    },
    key: async (code, down) => send('Input.dispatchKeyEvent', { type: down ? 'keyDown' : 'keyUp', code, key: code.replace(/^Key/, '').toLowerCase() }),
    async click(x, y) {
      for (const type of ['mousePressed', 'mouseReleased']) await send('Input.dispatchMouseEvent', { type, x, y, button: 'left', clickCount: 1 });
    },
    async close() {
      ws.close();
      chrome.kill();
      server.close();
      await rest(300);
      try { rmSync(home, { recursive: true, force: true }); } catch { /* Chrome still letting go */ }
    },
  };
}
