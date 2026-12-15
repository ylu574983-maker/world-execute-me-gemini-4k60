import { FPS, TOTAL_FRAMES, getShotAt } from './timeline.js';
import { OfflineAudioData, clamp } from './gfx.js';
import { renderScenesPart1 } from './scenes-part1.js';
import { renderScenesPart2 } from './scenes-part2.js';
import { renderScenesPart3 } from './scenes-part3.js';
import { applyPostAndOverlays, renderPhotosensitivityIntro } from './postfx.js';

const W = 1920;
const H = 1080;
const urlParams = new URLSearchParams(window.location.search);
const SCALE = Math.max(1, Math.min(2, parseFloat(urlParams.get('scale') || '1') || 1));

const canvas = document.getElementById('stage');
canvas.width = Math.round(W * SCALE);
canvas.height = Math.round(H * SCALE);
const ctx = canvas.getContext('2d', { alpha: false });

const assets = {
  sprites: {},
  pts: {},
};
let audioData = null;

function loadImage(url) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = url;
  });
}

async function loadJSON(url) {
  try {
    const res = await fetch(url);
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

export async function initEngine() {
  const [metaRes, binRes] = await Promise.all([
    fetch('/assets/audio-meta.json'),
    fetch('/assets/audio-60fps.bin'),
  ]);
  const meta = await metaRes.json();
  const binBuf = await binRes.arrayBuffer();
  audioData = new OfflineAudioData(binBuf, meta);

  const spriteSpecs = [
    ['idle_color', '/assets/sprites/gemini_idle_color.png'],
    ['idle_white', '/assets/sprites/gemini_idle_white.png'],
    ['idle_dark', '/assets/sprites/gemini_idle_dark.png'],
    ['male_color', '/assets/sprites/gemini_male_color.png'],
    ['male_white', '/assets/sprites/gemini_male_white.png'],
    ['male_dark', '/assets/sprites/gemini_male_dark.png'],
    ['gaze_color', '/assets/sprites/gemini_gaze_color.png'],
    ['gaze_white', '/assets/sprites/gemini_gaze_white.png'],
    ['gaze_dark', '/assets/sprites/gemini_gaze_dark.png'],
    ['reach_color', '/assets/sprites/gemini_reach_color.png'],
    ['reach_white', '/assets/sprites/gemini_reach_white.png'],
    ['reach_dark', '/assets/sprites/gemini_reach_dark.png'],
    ['isolated_color', '/assets/sprites/gemini_isolated_color.png'],
    ['isolated_white', '/assets/sprites/gemini_isolated_white.png'],
    ['isolated_blue', '/assets/sprites/gemini_isolated_blue.png'],
    ['embrace_color', '/assets/sprites/gemini_embrace_love_color.png'],
    ['god_color', '/assets/sprites/gemini_god_color.png'],
    ['god_white', '/assets/sprites/gemini_god_white.png'],
    ['god_dark', '/assets/sprites/gemini_god_dark.png'],
    ['eyes_yandere', '/assets/sprites/gemini_eyes_yandere.png'],
    ['eyes_cinema', '/assets/sprites/gemini_eyes_cinema.png'],
    ['eyes_crimson', '/assets/sprites/gemini_eyes_crimson.png'],
  ];

  await Promise.all(
    spriteSpecs.map(async ([key, url]) => {
      assets.sprites[key] = await loadImage(url);
    })
  );

  const [ptIdle, ptGaze] = await Promise.all([
    loadJSON('/assets/sprites/gemini_idle_points.json'),
    loadJSON('/assets/sprites/gemini_gaze_points.json'),
  ]);
  assets.pts.idle = ptIdle;
  assets.pts.gaze = ptGaze;

  return { width: W, height: H, fps: FPS, totalFrames: TOTAL_FRAMES };
}

export function renderFrame(frameIdx) {
  const idx = clamp(Math.floor(frameIdx), 0, TOTAL_FRAMES - 1);
  const t = idx / FPS;
  const shot = getShotAt(t);
  const audio = audioData.sampleFrame(idx);

  ctx.setTransform(SCALE, 0, 0, SCALE, 0, 0);

  const state = {
    w: W,
    h: H,
    scale: SCALE,
    frameIdx: idx,
    t,
    shot,
    audio,
    assets,
  };

  if (shot.id <= 6) renderScenesPart1(ctx, state);
  else if (shot.id <= 11) renderScenesPart2(ctx, state);
  else renderScenesPart3(ctx, state);

  applyPostAndOverlays(ctx, state);
  return { frameIdx: idx, t, shotId: shot.id };
}

// Expose deterministic frame API for headless rendering & inspection
window.__MV_READY = initEngine().then((info) => {
  window.renderFrame = renderFrame;
  window.getCanvas = () => canvas;
  // Render frame 0 initially
  renderFrame(0);

  // Interactive preview mode if ?preview=1
  const params = new URLSearchParams(window.location.search);
  if (params.get('preview') === '1') {
    startInteractivePreview();
  } else if (params.has('keyframes')) {
    runKeyframeExport(params.get('keyframes'));
  } else if (params.has('render_start')) {
    const start = parseInt(params.get('render_start'), 10);
    const end = parseInt(params.get('render_end'), 10);
    const worker = params.get('worker') || '0';
    runBatchRender(start, end, worker);
  } else if (params.has('intro_frames')) {
    const total = parseInt(params.get('intro_frames'), 10);
    const worker = params.get('worker') || '0';
    runIntroBatchRender(total, worker);
  }
  return info;
});

async function runKeyframeExport(listStr) {
  const specs = listStr.split(',').map((s) => s.trim()).filter(Boolean);
  for (const item of specs) {
    const [secStr, name] = item.split(':');
    const sec = parseFloat(secStr);
    const frameIdx = Math.round(sec * FPS);
    renderFrame(frameIdx);
    const blob = await new Promise((r) => canvas.toBlob(r, 'image/png'));
    await fetch(`/api/keyframe?name=${encodeURIComponent(name)}`, {
      method: 'POST',
      body: blob,
    });
  }
  await fetch('/api/keyframes_done', { method: 'POST' });
}

async function runBatchRender(start, end, worker) {
  for (let f = start; f < end; f++) {
    renderFrame(f);
    const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const res = await fetch(`/api/frame?worker=${encodeURIComponent(worker)}&f=${f}`, {
      method: 'POST',
      body: imgData.data,
    });
    if (!res.ok) throw new Error(`Frame ${f} upload failed: ${res.status}`);
  }
  await fetch(`/api/worker_done?worker=${encodeURIComponent(worker)}`, { method: 'POST' });
}

async function runIntroBatchRender(total, worker) {
  const totalDur = total / FPS;
  for (let f = 0; f < total; f++) {
    ctx.setTransform(SCALE, 0, 0, SCALE, 0, 0);
    renderPhotosensitivityIntro(ctx, W, H, f / FPS, totalDur);
    const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const res = await fetch(`/api/frame?worker=${encodeURIComponent(worker)}&f=${f}`, {
      method: 'POST',
      body: imgData.data,
    });
    if (!res.ok) throw new Error(`Intro frame ${f} upload failed: ${res.status}`);
  }
  await fetch(`/api/worker_done?worker=${encodeURIComponent(worker)}`, { method: 'POST' });
}

function startInteractivePreview() {
  const bar = document.getElementById('preview-bar');
  if (bar) bar.style.display = 'flex';
  const audioEl = new Audio('/assets/world-execute-me.mp3');
  const btn = document.getElementById('btn-prev-play');
  const slider = document.getElementById('prev-slider');
  const readout = document.getElementById('prev-time');

  let playing = false;
  btn.onclick = () => {
    if (!playing) {
      audioEl.play().catch(() => {});
      playing = true;
      btn.textContent = '❚❚ PAUSE';
    } else {
      audioEl.pause();
      playing = false;
      btn.textContent = '▶ PLAY PREVIEW';
    }
  };
  slider.oninput = () => {
    const t = parseFloat(slider.value);
    audioEl.currentTime = t;
    renderFrame(Math.round(t * FPS));
    readout.textContent = `${t.toFixed(1)}s`;
  };

  function loop() {
    if (playing && !audioEl.paused) {
      const t = audioEl.currentTime;
      slider.value = String(t);
      readout.textContent = `${t.toFixed(1)}s`;
      renderFrame(Math.round(t * FPS));
    }
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
}
