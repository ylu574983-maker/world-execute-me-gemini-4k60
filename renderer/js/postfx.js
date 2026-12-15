import { clamp } from './gfx.js';
import { getLyricAt, LEFT_SLICE_TIMES } from './timeline.js';
import { drawAntigravityStatusPill } from './antigravity-ui.js';
import { renderGlobalCodeAndCliLayer } from './code-overlay.js';

export function applyPostAndOverlays(ctx, state) {
  const { w, h, t, shot, audio } = state;

  // 1. RGB horizontal glitch slices on critical impacts
  const nearLeft = LEFT_SLICE_TIMES.some((lt) => t >= lt && t < lt + 0.14);
  const inIllegal = t >= 129.46 && t < 133.15;
  const inVerdict = t >= 153.46 && t < 159.0 && audio.beatPulse > 0.65;

  if (nearLeft || inIllegal || inVerdict) {
    const slices = nearLeft ? 6 : 4;
    const s = state.scale || 1;
    for (let i = 0; i < slices; i++) {
      const sy = ((Math.sin(t * 97 + i * 31) * 0.5 + 0.5) * h) | 0;
      const sh = Math.max(12, Math.min(64, ((Math.cos(t * 43 + i) * 0.5 + 0.5) * 54) | 0));
      const dx = (Math.sin(t * 131 + i * 19) * 38) | 0;
      if (sy + sh < h) {
        ctx.drawImage(ctx.canvas, 0, sy * s, w * s, sh * s, dx, sy, w, sh);
      }
    }
  }

  // 2. Subtle cinematic vignette (skipped on light Ivory blueprint)
  if (shot.theme === 'dark') {
    const vg = ctx.createRadialGradient(w * 0.5, h * 0.5, h * 0.36, w * 0.5, h * 0.5, w * 0.72);
    vg.addColorStop(0, 'transparent');
    vg.addColorStop(1, `rgba(0, 0, 0, ${0.42 + audio.beatPulse * 0.1})`);
    ctx.fillStyle = vg;
    ctx.fillRect(0, 0, w, h);
  }

  // 2.5 Global Synced Code Editor, CLI Stream & Gemini Black-History Overlays
  renderGlobalCodeAndCliLayer(ctx, state);

  // 3. Top-right Antigravity 2.0 Status Pill (hidden on Shot 1/2 full app shell & final singularity)
  if (shot.id > 2 && t < 207.5) {
    drawAntigravityStatusPill(ctx, w, shot, t, audio);
  }

  // 4. Cinematic Bilingual Subtitles at Bottom Safe Zone
  const lyric = getLyricAt(t);
  if (lyric && t < 208.5) {
    const isLight = shot.theme === 'light';
    const alpha = clamp(Math.min((t - lyric.start) / 0.14, (lyric.end - t) / 0.14), 0, 1);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.textAlign = 'center';

    // Soft glass backdrop strip behind subtitle
    const boxW = 1120;
    const boxH = 88;
    const boxX = (w - boxW) * 0.5;
    const boxY = h - 114;
    ctx.fillStyle = isLight ? 'rgba(252, 250, 244, 0.90)' : 'rgba(4, 6, 16, 0.84)';
    ctx.strokeStyle = isLight ? 'rgba(30, 27, 75, 0.22)' : 'rgba(167, 139, 250, 0.28)';
    ctx.lineWidth = 1.2;
    roundRect(ctx, boxX, boxY, boxW, boxH, 14);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = isLight ? '#1e1b4b' : '#ffffff';
    ctx.font = '700 32px "Segoe UI Variable", "Segoe UI", sans-serif';
    ctx.fillText(lyric.en, w * 0.5, boxY + 40);

    ctx.fillStyle = isLight ? 'rgba(49, 46, 129, 0.82)' : 'rgba(203, 213, 225, 0.9)';
    ctx.font = '500 21px "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.fillText(lyric.zh, w * 0.5, boxY + 72);
    ctx.restore();
  }
}

// Standalone 4.0s Opening Photosensitivity / Flashing Lights Warning Scene (before music & Shot 1)
export function renderPhotosensitivityIntro(ctx, w, h, t, totalDur = 4.0) {
  ctx.save();
  const bg = ctx.createRadialGradient(w * 0.5, h * 0.5, 40, w * 0.5, h * 0.5, w * 0.72);
  bg.addColorStop(0, '#090d1e');
  bg.addColorStop(0.65, '#03050d');
  bg.addColorStop(1, '#000000');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Subtle slow ambient micro-stars behind warning card
  for (let i = 0; i < 36; i++) {
    const sx = ((i * 197.3 + t * 14) % w);
    const sy = ((i * 113.7 + Math.sin(t + i) * 6) % h);
    const a = 0.12 + 0.16 * (0.5 + 0.5 * Math.sin(t * 2.2 + i * 1.7));
    ctx.fillStyle = `rgba(196, 181, 253, ${a.toFixed(3)})`;
    ctx.fillRect(sx, sy, 2, 2);
  }

  const fadeIn = clamp(t / 0.35, 0, 1);
  const fadeOut = 1 - clamp((t - (totalDur - 0.70)) / 0.70, 0, 1);
  const warnAlpha = fadeIn * fadeOut;

  if (warnAlpha > 0.005) {
    ctx.globalAlpha = warnAlpha;

    const cw = 920;
    const ch = 380;
    const cx0 = (w - cw) * 0.5;
    const cy0 = (h - ch) * 0.5;

    ctx.fillStyle = 'rgba(10, 14, 30, 0.94)';
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.56)';
    ctx.lineWidth = 1.8;
    roundRect(ctx, cx0, cy0, cw, ch, 18);
    ctx.fill();
    ctx.stroke();

    ctx.save();
    roundRect(ctx, cx0, cy0, cw, ch, 18);
    ctx.clip();
    const topBar = ctx.createLinearGradient(cx0, cy0, cx0 + cw, cy0);
    topBar.addColorStop(0, '#fbbf24');
    topBar.addColorStop(1, '#f43f5e');
    ctx.fillStyle = topBar;
    ctx.fillRect(cx0, cy0, cw, 5);
    ctx.restore();

    const icX = w * 0.5;
    const icY = cy0 + 62;
    ctx.save();
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 3;
    ctx.lineJoin = 'round';
    ctx.shadowBlur = 16;
    ctx.shadowColor = '#fbbf24';
    ctx.beginPath();
    ctx.moveTo(icX, icY - 24);
    ctx.lineTo(icX + 26, icY + 20);
    ctx.lineTo(icX - 26, icY + 20);
    ctx.closePath();
    ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 22px "Segoe UI Variable", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('!', icX, icY + 5);
    ctx.restore();

    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = '#fbbf24';
    ctx.font = '700 32px "Segoe UI Variable", "Segoe UI", sans-serif';
    ctx.fillText('PHOTOSENSITIVITY WARNING', w * 0.5, cy0 + 132);

    ctx.fillStyle = '#ffffff';
    ctx.font = '700 24px "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.fillText('光敏性视觉警告 · 闪烁画面提示', w * 0.5, cy0 + 174);

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(cx0 + 90, cy0 + 198);
    ctx.lineTo(cx0 + cw - 90, cy0 + 198);
    ctx.stroke();

    ctx.fillStyle = '#e2e8f0';
    ctx.font = '400 18px "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.fillText('本视频包含高频闪烁、高对比度霓虹光效与快速几何画面切换，', w * 0.5, cy0 + 238);
    ctx.fillText('可能对光敏性癫痫或视觉敏感观众造成不适，请酌情观看。', w * 0.5, cy0 + 268);

    ctx.fillStyle = 'rgba(148, 163, 184, 0.9)';
    ctx.font = '500 14.5px "Segoe UI", sans-serif';
    ctx.fillText('This video contains flashing lights, high-contrast strobes & rapid visual transitions.', w * 0.5, cy0 + 306);

    const remain = clamp(1 - t / (totalDur - 0.70), 0, 1);
    const barW = 360;
    const barX = (w - barW) * 0.5;
    const barY = cy0 + ch - 34;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.12)';
    roundRect(ctx, barX, barY, barW, 4, 2);
    ctx.fill();
    if (remain > 0.01) {
      ctx.fillStyle = '#fbbf24';
      roundRect(ctx, barX, barY, barW * remain, 4, 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}
