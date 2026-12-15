import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.dirname(__dirname);
const EDGE_PATH = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
};

const isV2 = process.argv.includes('--v2');
const pageFile = isV2 ? 'renderer/cover-v2.html' : 'renderer/cover.html';
const defaultOutName = isV2 ? 'bilibili_cover_v2' : 'bilibili_cover';

let resolveDone;
const donePromise = new Promise((r) => { resolveDone = r; });

const server = http.createServer((req, res) => {
  const urlObj = new URL(req.url, 'http://127.0.0.1');
  const pathname = decodeURIComponent(urlObj.pathname);

  if (pathname === '/api/cover' && req.method === 'POST') {
    const chunks = [];
    req.on('data', (c) => chunks.push(c));
    req.on('end', () => {
      const buf = Buffer.concat(chunks);
      const name = urlObj.searchParams.get('name') || defaultOutName;
      const outPng = path.join(ROOT, 'output', `${name}.png`);
      fs.writeFileSync(outPng, buf);
      console.log(`Saved cover PNG: ${outPng} (${(buf.length / 1024).toFixed(0)} KB)`);
      res.writeHead(200);
      res.end('OK');
      resolveDone();
    });
    return;
  }

  const rel = pathname === '/' ? pageFile : pathname.replace(/^\/+/, '');
  const fullPath = path.join(ROOT, rel);
  if (!fullPath.startsWith(ROOT) || !fs.existsSync(fullPath) || fs.statSync(fullPath).isDirectory()) {
    res.writeHead(404);
    res.end('Not Found');
    return;
  }
  const ext = path.extname(fullPath).toLowerCase();
  res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
  fs.createReadStream(fullPath).pipe(res);
});

server.listen(0, '127.0.0.1', async () => {
  const { port } = server.address();
  const profileDir = path.join(ROOT, 'output', '.edge_prof_cover');
  fs.mkdirSync(profileDir, { recursive: true });
  const proc = spawn(EDGE_PATH, [
    '--headless=new',
    '--no-sandbox',
    '--disable-dev-shm-usage',
    '--window-size=1920,1080',
    `--user-data-dir=${profileDir}`,
    `http://127.0.0.1:${port}/${pageFile}?export=1`,
  ], { stdio: 'ignore' });

  await donePromise;
  proc.kill();
  server.close();
  await new Promise((r) => setTimeout(r, 400));
  try {
    fs.rmSync(profileDir, { recursive: true, force: true });
  } catch {
    // Ignore transient Windows Edge lock
  }
});
