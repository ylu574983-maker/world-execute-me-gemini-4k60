import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.dirname(__dirname);
const EDGE_PATH = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const META = JSON.parse(fs.readFileSync(path.join(ROOT, 'assets', 'audio-meta.json'), 'utf-8'));

const TOTAL_FRAMES = META.totalFrames; // 12740
const FPS = META.fps; // 60
const W = 1920;
const H = 1080;
const RENDER_SCALE = 2;
const OUT_W = W * RENDER_SCALE; // 3840
const OUT_H = H * RENDER_SCALE; // 2160
const FRAME_BYTES = OUT_W * OUT_H * 4;

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.json': 'application/json; charset=utf-8',
  '.bin': 'application/octet-stream',
  '.mp3': 'audio/mpeg',
};

const isKeyframes = process.argv.includes('--keyframes');
const WORKERS = 6;

const KEYFRAME_LIST = [
  '1.4:00_intro_photosensitivity',
  '26.0:01_shot3b_prism_astrolabe',
  '31.8:02_shot4a_dimension_tesseract',
  '75.8:07_shot7a_eggplant_synth',
  '79.2:08_shot7a_tomato_synth',
  '86.8:09_shot7c_god_halo',
  '90.6:10_shot8a_fm_dual_gemini',
  '127.5:13_shot10_challenging_god',
  '140.0:14_shot11_tunnel_solo',
  '155.5:15_shot12a_execution_verdict',
  '159.45:t1_de_ein',
  '160.35:t2_es_dos',
  '161.08:t3_fr_trois',
  '161.54:t4_kr_ne',
  '162.00:t5_se_fem',
  '162.46:t6_cn_liu',
  '211.0:17_outro_model_credits',
];

function startStaticAndPipeServer(handlers) {
  return new Promise((resolve) => {
    const server = http.createServer(async (req, res) => {
      const urlObj = new URL(req.url, 'http://127.0.0.1');
      const pathname = decodeURIComponent(urlObj.pathname);

      if (pathname.startsWith('/api/')) {
        return handlers(req, res, pathname, urlObj.searchParams);
      }

      const rel = pathname === '/' ? 'renderer/index.html' : pathname.replace(/^\/+/, '');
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

    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address();
      resolve({ server, port });
    });
  });
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    req.on('data', (c) => chunks.push(c));
    req.on('end', () => resolve(Buffer.concat(chunks)));
    req.on('error', reject);
  });
}

function spawnEdge(url, profileDir) {
  fs.mkdirSync(profileDir, { recursive: true });
  return spawn(EDGE_PATH, [
    '--headless=new',
    '--no-sandbox',
    '--disable-gpu-vsync',
    '--disable-dev-shm-usage',
    '--autoplay-policy=no-user-gesture-required',
    '--window-size=1920,1080',
    `--user-data-dir=${profileDir}`,
    url,
  ], { stdio: 'ignore' });
}

async function runKeyframesMode() {
  const outDir = path.join(ROOT, 'output', 'preview_frames');
  fs.mkdirSync(outDir, { recursive: true });

  let resolveDone;
  const donePromise = new Promise((r) => { resolveDone = r; });

  const { server, port } = await startStaticAndPipeServer(async (req, res, pathname, qs) => {
    if (pathname === '/api/keyframe' && req.method === 'POST') {
      const name = qs.get('name');
      const buf = await readBody(req);
      fs.writeFileSync(path.join(outDir, `${name}.png`), buf);
      console.log(`Saved keyframe: ${name}.png (${(buf.length / 1024).toFixed(0)} KB)`);
      res.writeHead(200);
      res.end('OK');
    } else if (pathname === '/api/keyframes_done') {
      res.writeHead(200);
      res.end('OK');
      resolveDone();
    } else {
      res.writeHead(404);
      res.end();
    }
  });

  const url = `http://127.0.0.1:${port}/renderer/index.html?keyframes=${encodeURIComponent(KEYFRAME_LIST.join(','))}`;
  const prof = path.join(ROOT, 'output', '.edge_prof_kf');
  const edge = spawnEdge(url, prof);

  await donePromise;
  edge.kill();
  server.close();
  setTimeout(() => { try { fs.rmSync(prof, { recursive: true, force: true }); } catch {} }, 400);
  console.log('ALL KEYFRAMES EXPORTED SUCCESSFULLY.');
}

async function runFullRenderMode() {
  const chunksDir = path.join(ROOT, 'output', 'chunks');
  fs.mkdirSync(chunksDir, { recursive: true });
  const tStart = Date.now();

  const perWorker = Math.ceil(TOTAL_FRAMES / WORKERS);
  const workerState = [];

  for (let w = 0; w < WORKERS; w++) {
    const start = w * perWorker;
    const end = Math.min(TOTAL_FRAMES, (w + 1) * perWorker);
    const chunkPath = path.join(chunksDir, `chunk_${w}.mp4`);
    const ff = spawn('ffmpeg', [
      '-y',
      '-f', 'rawvideo',
      '-pix_fmt', 'rgba',
      '-s', `${OUT_W}x${OUT_H}`,
      '-r', String(FPS),
      '-i', 'pipe:0',
      '-c:v', 'libx264',
      '-preset', 'veryfast',
      '-crf', '18',
      '-threads', '4',
      '-pix_fmt', 'yuv420p',
      '-movflags', '+faststart',
      chunkPath,
    ], { stdio: ['pipe', 'ignore', 'pipe'] });

    let ffErr = '';
    ff.stderr.on('data', (d) => { ffErr += d.toString(); });

    const ffDone = new Promise((res, rej) => {
      ff.on('close', (code) => {
        if (code === 0) res();
        else rej(new Error(`ffmpeg chunk ${w} exited ${code}: ${ffErr.slice(-500)}`));
      });
    });

    workerState.push({ id: w, start, end, chunkPath, ff, ffDone, count: 0, edgeDone: null });
  }

  let totalReceived = 0;
  const { server, port } = await startStaticAndPipeServer(async (req, res, pathname, qs) => {
    if (pathname === '/api/frame' && req.method === 'POST') {
      const wId = parseInt(qs.get('worker'), 10);
      const ws = workerState[wId];
      if (!ws) {
        res.writeHead(400);
        res.end('Unknown worker');
        return;
      }

      let received = 0;
      let aborted = false;
      req.on('data', (chunk) => {
        if (aborted) return;
        received += chunk.length;
        if (!ws.ff.stdin.write(chunk)) {
          req.pause();
          ws.ff.stdin.once('drain', () => {
            if (!aborted) req.resume();
          });
        }
      });
      req.on('end', () => {
        if (aborted) return;
        if (received !== FRAME_BYTES) {
          res.writeHead(400);
          res.end(`Bad frame size ${received} != ${FRAME_BYTES}`);
          return;
        }
        ws.count++;
        totalReceived++;
        if (totalReceived % 180 === 0 || totalReceived === TOTAL_FRAMES) {
          const elapsed = (Date.now() - tStart) / 1000;
          const fpsRate = totalReceived / Math.max(0.1, elapsed);
          const eta = (TOTAL_FRAMES - totalReceived) / Math.max(0.1, fpsRate);
          console.log(`Progress [4K60]: ${totalReceived}/${TOTAL_FRAMES} (${((totalReceived / TOTAL_FRAMES) * 100).toFixed(1)}%) | ${fpsRate.toFixed(1)} fps | ETA ${eta.toFixed(0)}s`);
        }
        res.writeHead(200);
        res.end('OK');
      });
      req.on('error', (err) => {
        aborted = true;
        console.error(`Worker ${wId} req error:`, err);
        if (!res.headersSent) {
          res.writeHead(500);
          res.end('ERR');
        }
      });
    } else if (pathname === '/api/worker_done') {
      const wId = parseInt(qs.get('worker'), 10);
      workerState[wId].ff.stdin.end();
      workerState[wId].resolveEdge();
      res.writeHead(200);
      res.end('OK');
    } else {
      res.writeHead(404);
      res.end();
    }
  });

  const edgeProcs = [];
  const waitWorkers = workerState.map((ws) => {
    const edgePromise = new Promise((resolve) => { ws.resolveEdge = resolve; });
    const prof = path.join(ROOT, 'output', `.edge_prof_${ws.id}`);
    const url = `http://127.0.0.1:${port}/renderer/index.html?render_start=${ws.start}&render_end=${ws.end}&worker=${ws.id}&scale=${RENDER_SCALE}`;
    const edge = spawnEdge(url, prof);
    edgeProcs.push(edge);
    return edgePromise.then(() => {
      edge.kill();
      setTimeout(() => { try { fs.rmSync(prof, { recursive: true, force: true }); } catch {} }, 400);
      return ws.ffDone;
    });
  });

  await Promise.all(waitWorkers);
  server.close();
  console.log('All video chunks encoded! Concatenating & muxing audio...');

  const concatTxt = path.join(chunksDir, 'concat.txt');
  fs.writeFileSync(
    concatTxt,
    workerState.map((ws) => `file '${ws.chunkPath.replace(/\\/g, '/')}'`).join('\n'),
    'utf-8'
  );

  const outMp4 = path.join(ROOT, 'output', 'world-execute-me-gemini-4k60.mp4');
  await new Promise((resolve, reject) => {
    const mux = spawn('ffmpeg', [
      '-y',
      '-f', 'concat',
      '-safe', '0',
      '-i', concatTxt,
      '-i', path.join(ROOT, 'assets', 'world-execute-me.mp3'),
      '-c:v', 'copy',
      '-c:a', 'aac',
      '-b:a', '320k',
      '-shortest',
      '-movflags', '+faststart',
      outMp4,
    ], { stdio: 'inherit' });
    mux.on('close', (code) => (code === 0 ? resolve() : reject(new Error(`Mux exited ${code}`))));
  });

  // Extract official cover from frame at 17.8s (Drop 1 Starlight Moon + 12 Wings)
  await new Promise((resolve) => {
    const cov = spawn('ffmpeg', [
      '-y',
      '-ss', '17.8',
      '-i', outMp4,
      '-frames:v', '1',
      path.join(ROOT, 'output', 'cover.png'),
    ], { stdio: 'ignore' });
    cov.on('close', resolve);
  });

  const totalSec = ((Date.now() - tStart) / 1000).toFixed(1);
  console.log(`FINAL MP4 READY in ${totalSec}s: ${outMp4}`);
}

if (isKeyframes) {
  runKeyframesMode().catch((e) => { console.error(e); process.exit(1); });
} else {
  runFullRenderMode().catch((e) => { console.error(e); process.exit(1); });
}
