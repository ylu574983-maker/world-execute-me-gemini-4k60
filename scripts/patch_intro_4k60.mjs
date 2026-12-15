import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { spawn, execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.dirname(__dirname);
const EDGE_PATH = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const META = JSON.parse(fs.readFileSync(path.join(ROOT, 'assets', 'audio-meta.json'), 'utf-8'));

const FPS = META.fps; // 60
const W = 1920;
const H = 1080;
const SCALE = 2;
const OUT_W = W * SCALE; // 3840
const OUT_H = H * SCALE; // 2160
const FRAME_BYTES = OUT_W * OUT_H * 4;
const INTRO_FRAMES = 240; // 4.000s standalone photosensitivity warning
const ORIG_TOTAL = META.totalFrames; // 12740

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

function startStaticAndPipeServer(handlers) {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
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
      resolve({ server, port: server.address().port });
    });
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

function runCommand(cmd, args) {
  return new Promise((resolve, reject) => {
    const p = spawn(cmd, args, { stdio: 'inherit' });
    p.on('close', (code) => (code === 0 ? resolve() : reject(new Error(`${cmd} exited ${code}`))));
  });
}

async function main() {
  const outMp4 = path.join(ROOT, 'output', 'world-execute-me-gemini-4k60.mp4');
  const baseMp4 = path.join(ROOT, 'output', '_base_4k60.mp4');
  const patchDir = path.join(ROOT, 'output', 'chunks_patch');
  fs.mkdirSync(patchDir, { recursive: true });

  if (!fs.existsSync(baseMp4)) {
    if (!fs.existsSync(outMp4)) {
      throw new Error(`Missing source 4K MP4: ${outMp4}`);
    }
    fs.renameSync(outMp4, baseMp4);
  }

  // 1. Cut exact lossless tail starting at Shot 1 -> Shot 2 IDR keyframe (7.616667s)
  const tailMp4 = path.join(patchDir, 'tail_4k60.mp4');
  console.log('Extracting lossless tail segment from Shot 2 IDR keyframe (7.616667s)...');
  await runCommand('ffmpeg', [
    '-y',
    '-ss', '7.616667',
    '-i', baseMp4,
    '-an',
    '-c:v', 'copy',
    tailMp4,
  ]);

  const tailFrames = parseInt(
    execSync(`ffprobe -v error -select_streams v:0 -count_packets -show_entries stream=nb_read_packets -of csv=p=0 "${tailMp4}"`).toString().trim(),
    10
  );
  const headFrames = ORIG_TOTAL - tailFrames;
  console.log(`Tail frames=${tailFrames} -> Clean Shot 1 head frames=${headFrames} (Expected ~457)`);
  if (headFrames < 240 || headFrames > 600) {
    throw new Error(`Unexpected headFrames=${headFrames} from tailFrames=${tailFrames}`);
  }

  // 2. Render standalone 240f Intro + headFrames clean Shot 1 concurrently in native 4K60
  const introMp4 = path.join(patchDir, 'intro_4k60.mp4');
  const headMp4 = path.join(patchDir, 'head_4k60.mp4');
  const workerConfigs = [
    { id: 0, chunkPath: introMp4, query: `intro_frames=${INTRO_FRAMES}&worker=0&scale=${SCALE}`, expected: INTRO_FRAMES },
    { id: 1, chunkPath: headMp4, query: `render_start=0&render_end=${headFrames}&worker=1&scale=${SCALE}`, expected: headFrames },
  ];

  const workerState = workerConfigs.map((cfg) => {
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
      cfg.chunkPath,
    ], { stdio: ['pipe', 'ignore', 'pipe'] });

    let ffErr = '';
    ff.stderr.on('data', (d) => { ffErr += d.toString(); });
    const ffDone = new Promise((res, rej) => {
      ff.on('close', (code) => (code === 0 ? res() : rej(new Error(`ffmpeg worker ${cfg.id} exited ${code}: ${ffErr.slice(-400)}`))));
    });
    return { ...cfg, ff, ffDone, count: 0, resolveEdge: null };
  });

  const { server, port } = await startStaticAndPipeServer((req, res, pathname, qs) => {
    if (pathname === '/api/frame' && req.method === 'POST') {
      const wId = parseInt(qs.get('worker'), 10);
      const ws = workerState[wId];
      if (!ws) { res.writeHead(400); res.end('Bad worker'); return; }
      let received = 0;
      let aborted = false;
      req.on('data', (chunk) => {
        if (aborted) return;
        received += chunk.length;
        if (!ws.ff.stdin.write(chunk)) {
          req.pause();
          ws.ff.stdin.once('drain', () => { if (!aborted) req.resume(); });
        }
      });
      req.on('end', () => {
        if (aborted) return;
        if (received !== FRAME_BYTES) {
          res.writeHead(400);
          res.end(`Bad size ${received}`);
          return;
        }
        ws.count++;
        if (ws.count % 60 === 0 || ws.count === ws.expected) {
          console.log(`Worker ${wId}: ${ws.count}/${ws.expected} frames encoded`);
        }
        res.writeHead(200);
        res.end('OK');
      });
      req.on('error', () => { aborted = true; if (!res.headersSent) { res.writeHead(500); res.end('ERR'); } });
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

  await Promise.all(workerState.map((ws) => {
    const p = new Promise((r) => { ws.resolveEdge = r; });
    const prof = path.join(ROOT, 'output', `.edge_prof_patch_${ws.id}`);
    const edge = spawnEdge(`http://127.0.0.1:${port}/renderer/index.html?${ws.query}`, prof);
    return p.then(() => {
      edge.kill();
      setTimeout(() => { try { fs.rmSync(prof, { recursive: true, force: true }); } catch {} }, 400);
      return ws.ffDone;
    });
  }));
  server.close();

  // 3. Losslessly concatenate intro + clean Shot 1 + tail, prepend 4.000s silent audio before music
  const concatTxt = path.join(patchDir, 'concat.txt');
  fs.writeFileSync(
    concatTxt,
    [introMp4, headMp4, tailMp4].map((p) => `file '${p.replace(/\\/g, '/')}'`).join('\n'),
    'utf-8'
  );

  console.log('Concatenating 3 lossless 4K60 video segments + 4.000s silent intro + full audio...');
  await runCommand('ffmpeg', [
    '-y',
    '-f', 'concat',
    '-safe', '0',
    '-i', concatTxt,
    '-f', 'lavfi', '-t', '4.0', '-i', 'anullsrc=channel_layout=stereo:sample_rate=48000',
    '-i', path.join(ROOT, 'assets', 'world-execute-me.mp3'),
    '-filter_complex', '[1:a]atrim=duration=4.0,asetpts=PTS-STARTPTS[sil];[2:a]aresample=48000,asetpts=PTS-STARTPTS[mus];[sil][mus]concat=n=2:v=0:a=1[aout]',
    '-map', '0:v:0',
    '-map', '[aout]',
    '-c:v', 'copy',
    '-c:a', 'aac',
    '-b:a', '320k',
    '-shortest',
    '-movflags', '+faststart',
    outMp4,
  ]);

  console.log(`PATCHED 4K60 MP4 READY: ${outMp4}`);
}

main().catch((e) => { console.error(e); process.exit(1); });
