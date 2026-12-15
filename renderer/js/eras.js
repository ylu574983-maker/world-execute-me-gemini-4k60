import { TAU, clamp, lerp, smoothstep, drawSparkle } from './gfx.js';

// Historical eras ordered from 2026 A.D. down to 3000 B.C.
export const ERA_DEFS = [
  { id: 'cyber',      minYear: 1900, maxYear: 2100, label: 'CYBER & SPACE ERA',      zh: '星际与数字纪元',   color: '#38bdf8' },
  { id: 'industrial', minYear: 1500, maxYear: 1900, label: 'INDUSTRIAL & CLOCKWORK', zh: '工业齿轮时代',     color: '#f59e0b' },
  { id: 'medieval',   minYear: 500,  maxYear: 1500, label: 'MEDIEVAL & TANG DYNASTY', zh: '盛唐飞檐与浑天仪', color: '#c084fc' },
  { id: 'classical',  minYear: -800, maxYear: 500,  label: 'CLASSICAL ANTIQUITY',    zh: '古典神庙与凯旋门', color: '#fda4af' },
  { id: 'ancient',    minYear: -3200,maxYear: -800, label: 'ANCIENT EGYPT & SUMER',  zh: '吉萨金字塔与方尖碑', color: '#fde68a' },
];

// Nonlinear time curve giving each of the 5 eras clean readable screen time (~1.2s each)
export function mapChronosYear(p) {
  const k = clamp(p, 0, 1);
  if (k < 0.18) return lerp(2026, 1900, k / 0.18);
  if (k < 0.36) return lerp(1900, 1500, (k - 0.18) / 0.18);
  if (k < 0.56) return lerp(1500, 500,  (k - 0.36) / 0.20);
  if (k < 0.76) return lerp(500,  -800, (k - 0.56) / 0.20);
  return lerp(-800, -3000, smoothstep(0.76, 0.96, k));
}

function getEraWeight(year, minY, maxY, pad = 180) {
  if (year >= minY && year <= maxY) return 1;
  if (year > maxY && year < maxY + pad) return 1 - (year - maxY) / pad;
  if (year < minY && year > minY - pad) return 1 - (minY - year) / pad;
  return 0;
}

// Era 1: Modern Skyscrapers + Orbiting Space Satellite + Launch Tower
function drawCyberEra(ctx, w, floorY, t, alpha, beat) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = '#38bdf8';
  ctx.fillStyle = 'rgba(56, 189, 248, 0.08)';
  ctx.lineWidth = 1.8;

  // Left skyscraper skyline cluster
  const leftTowers = [
    { x: 165, bw: 58, bh: 250, spire: 45 },
    { x: 235, bw: 76, bh: 340, spire: 65 },
    { x: 325, bw: 62, bh: 215, spire: 20 },
    { x: 400, bw: 52, bh: 165, spire: 0 },
  ];
  leftTowers.forEach((b, idx) => {
    const topY = floorY - b.bh;
    ctx.fillRect(b.x, topY, b.bw, b.bh);
    ctx.strokeRect(b.x, topY, b.bw, b.bh);
    // Glowing window grid
    ctx.beginPath();
    for (let wy = topY + 18; wy < floorY - 12; wy += 20) {
      ctx.moveTo(b.x + 8, wy);
      ctx.lineTo(b.x + b.bw - 8, wy);
    }
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)';
    ctx.stroke();
    ctx.strokeStyle = '#38bdf8';
    if (b.spire > 0) {
      ctx.beginPath();
      ctx.moveTo(b.x + b.bw * 0.5, topY);
      ctx.lineTo(b.x + b.bw * 0.5, topY - b.spire);
      ctx.stroke();
      drawSparkle(ctx, b.x + b.bw * 0.5, topY - b.spire, 7 + beat * 4, t + idx, '#38bdf8', '#ffffff', 6);
    }
  });

  // Right futuristic orbital dish + ascending rocket silhouette + satellite
  const rx = w - 310;
  const ry = floorY;
  // Launch pad lattice tower
  ctx.strokeRect(rx - 75, ry - 270, 44, 270);
  ctx.beginPath();
  for (let y = ry - 270; y < ry; y += 30) {
    ctx.moveTo(rx - 75, y); ctx.lineTo(rx - 31, y + 30);
    ctx.moveTo(rx - 31, y); ctx.lineTo(rx - 75, y + 30);
  }
  ctx.stroke();

  // Rocket fuselage beside tower
  const rkx = rx - 5;
  ctx.beginPath();
  ctx.moveTo(rkx, ry - 295);
  ctx.quadraticCurveTo(rkx + 18, ry - 230, rkx + 16, ry - 30);
  ctx.lineTo(rkx - 16, ry - 30);
  ctx.quadraticCurveTo(rkx - 18, ry - 230, rkx, ry - 295);
  ctx.fill();
  ctx.stroke();

  // Orbiting geometric satellite above right skyline
  const sx = w - 210 + Math.cos(t * 1.4) * 36;
  const sy = floorY - 350 + Math.sin(t * 1.4) * 18;
  ctx.save();
  ctx.translate(sx, sy);
  ctx.rotate(-0.32);
  ctx.strokeStyle = '#67e8f9';
  ctx.strokeRect(-14, -14, 28, 28);
  ctx.strokeRect(-68, -10, 48, 20);
  ctx.strokeRect(20, -10, 48, 20);
  ctx.beginPath(); ctx.arc(0, 22, 12, 0, Math.PI); ctx.stroke();
  ctx.restore();
  ctx.restore();
}

function drawGearOutline(ctx, cx, cy, r, teeth, rot, color) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rot);
  ctx.strokeStyle = color;
  ctx.fillStyle = 'rgba(245, 158, 11, 0.08)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  const rIn = r * 0.84;
  const rOut = r * 1.04;
  for (let i = 0; i < teeth; i++) {
    const a0 = (i / teeth) * TAU;
    const a1 = ((i + 0.22) / teeth) * TAU;
    const a2 = ((i + 0.52) / teeth) * TAU;
    const a3 = ((i + 0.74) / teeth) * TAU;
    if (i === 0) ctx.moveTo(Math.cos(a0) * rIn, Math.sin(a0) * rIn);
    else ctx.lineTo(Math.cos(a0) * rIn, Math.sin(a0) * rIn);
    ctx.lineTo(Math.cos(a1) * rOut, Math.sin(a1) * rOut);
    ctx.lineTo(Math.cos(a2) * rOut, Math.sin(a2) * rOut);
    ctx.lineTo(Math.cos(a3) * rIn, Math.sin(a3) * rIn);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(0, 0, r * 0.45, 0, TAU);
  ctx.stroke();
  for (let s = 0; s < 4; s++) {
    const sa = (s / 4) * TAU;
    ctx.beginPath();
    ctx.moveTo(Math.cos(sa) * r * 0.16, Math.sin(sa) * r * 0.16);
    ctx.lineTo(Math.cos(sa) * r * 0.45, Math.sin(sa) * r * 0.45);
    ctx.stroke();
  }
  ctx.restore();
}

// Era 2: Interlocking Brass Gears + Victorian Clock Tower + Compass Rose
function drawIndustrialEra(ctx, w, floorY, t, alpha) {
  ctx.save();
  ctx.globalAlpha = alpha;
  drawGearOutline(ctx, 240, floorY - 175, 108, 16, -t * 0.65, '#f59e0b');
  drawGearOutline(ctx, 375, floorY - 102, 68, 11, t * 0.95 + 0.2, '#fbbf24');
  drawGearOutline(ctx, 155, floorY - 76, 54, 9, t * 1.15, '#fcd34d');

  // Right: Big Ben / Victorian Clock Tower silhouette
  const tx = w - 280;
  ctx.strokeStyle = '#fbbf24';
  ctx.fillStyle = 'rgba(251, 191, 36, 0.08)';
  ctx.lineWidth = 2;
  ctx.fillRect(tx - 48, floorY - 290, 96, 290);
  ctx.strokeRect(tx - 48, floorY - 290, 96, 290);
  // Belfry spire
  ctx.beginPath();
  ctx.moveTo(tx - 54, floorY - 290);
  ctx.lineTo(tx, floorY - 405);
  ctx.lineTo(tx + 54, floorY - 290);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Illuminated clock face reversing hands
  const clockY = floorY - 230;
  ctx.beginPath(); ctx.arc(tx, clockY, 34, 0, TAU); ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(tx, clockY);
  ctx.lineTo(tx + Math.cos(-t * 3.5) * 26, clockY + Math.sin(-t * 3.5) * 26);
  ctx.moveTo(tx, clockY);
  ctx.lineTo(tx + Math.cos(-t * 0.6) * 18, clockY + Math.sin(-t * 0.6) * 18);
  ctx.stroke();

  // Smokestack & industrial viaduct arches
  ctx.strokeRect(tx - 135, floorY - 170, 26, 170);
  ctx.strokeRect(tx + 90, floorY - 145, 24, 145);
  ctx.restore();
}

// Era 3: Eastern 5-Tier Pagoda + Armillary Sphere + Gothic Lancet Arch
function drawMedievalEra(ctx, w, floorY, t, alpha) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = '#c084fc';
  ctx.fillStyle = 'rgba(192, 132, 252, 0.09)';
  ctx.lineWidth = 2;

  // Left: Five-tier Tang / East-Asian curved eaves pagoda
  const px = 270;
  const tiers = 5;
  for (let i = 0; i < tiers; i++) {
    const ty = floorY - i * 54;
    const bw = 112 - i * 14;
    const rw = bw + 44;
    const bh = 38;
    ctx.fillRect(px - bw * 0.5, ty - bh, bw, bh);
    ctx.strokeRect(px - bw * 0.5, ty - bh, bw, bh);
    // Upturned flying eaves roof
    ctx.beginPath();
    ctx.moveTo(px - rw * 0.5, ty - bh - 4);
    ctx.quadraticCurveTo(px - rw * 0.25, ty - bh + 2, px, ty - bh - 22);
    ctx.quadraticCurveTo(px + rw * 0.25, ty - bh + 2, px + rw * 0.5, ty - bh - 4);
    ctx.lineTo(px + bw * 0.5, ty - bh);
    ctx.lineTo(px - bw * 0.5, ty - bh);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
  // Pagoda finial spire
  ctx.beginPath();
  ctx.moveTo(px, floorY - tiers * 54 - 16);
  ctx.lineTo(px, floorY - tiers * 54 - 74);
  ctx.stroke();

  // Right: Gothic Rose Window Cathedral Arch + Bronze Armillary Sphere
  const gx = w - 280;
  ctx.beginPath();
  ctx.moveTo(gx - 85, floorY);
  ctx.lineTo(gx - 85, floorY - 225);
  ctx.quadraticCurveTo(gx - 85, floorY - 315, gx, floorY - 365);
  ctx.quadraticCurveTo(gx + 85, floorY - 315, gx + 85, floorY - 225);
  ctx.lineTo(gx + 85, floorY);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Armillary rings floating inside gothic frame
  const ay = floorY - 195;
  for (let r = 0; r < 3; r++) {
    ctx.save();
    ctx.translate(gx, ay);
    ctx.rotate(t * (0.4 + r * 0.2) * (r % 2 ? 1 : -1));
    ctx.beginPath();
    ctx.ellipse(0, 0, 56, 22 + r * 14, 0, 0, TAU);
    ctx.strokeStyle = r === 1 ? '#fde68a' : '#c084fc';
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
}

// Era 4: Classical Greek Parthenon + Roman Triumphal Arch
function drawClassicalEra(ctx, w, floorY, t, alpha) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = '#fda4af';
  ctx.fillStyle = 'rgba(253, 164, 175, 0.08)';
  ctx.lineWidth = 2;

  // Left: Parthenon Temple with 6 fluted Doric columns & pediment
  const px = 275;
  const tw = 270;
  const x0 = px - tw * 0.5;
  // 3 stepped stylobate base
  for (let s = 0; s < 3; s++) {
    const pad = (2 - s) * 10;
    ctx.fillRect(x0 - pad, floorY - (s + 1) * 12, tw + pad * 2, 12);
    ctx.strokeRect(x0 - pad, floorY - (s + 1) * 12, tw + pad * 2, 12);
  }
  const colBot = floorY - 36;
  const colTop = colBot - 175;
  for (let c = 0; c < 6; c++) {
    const cx = x0 + 18 + c * ((tw - 36) / 5);
    ctx.fillRect(cx - 10, colTop, 20, 175);
    ctx.strokeRect(cx - 10, colTop, 20, 175);
    ctx.strokeRect(cx - 14, colTop - 8, 28, 8);
  }
  // Entablature & Pediment triangle
  ctx.fillRect(x0 - 8, colTop - 32, tw + 16, 24);
  ctx.strokeRect(x0 - 8, colTop - 32, tw + 16, 24);
  ctx.beginPath();
  ctx.moveTo(x0 - 16, colTop - 32);
  ctx.lineTo(px, colTop - 98);
  ctx.lineTo(x0 + tw + 16, colTop - 32);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Right: Roman Aqueduct / Triumphal Archway + Sundial
  const ax = w - 290;
  const aw = 230;
  const ah = 215;
  ctx.fillRect(ax - aw * 0.5, floorY - ah, aw, ah);
  ctx.strokeRect(ax - aw * 0.5, floorY - ah, aw, ah);
  // Central semicircular arch cutout
  ctx.save();
  ctx.globalCompositeOperation = 'source-over';
  ctx.fillStyle = '#070818';
  ctx.beginPath();
  ctx.moveTo(ax - 44, floorY);
  ctx.lineTo(ax - 44, floorY - 110);
  ctx.arc(ax, floorY - 110, 44, Math.PI, 0);
  ctx.lineTo(ax + 44, floorY);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
  // Attica inscription band
  ctx.strokeRect(ax - aw * 0.5 - 6, floorY - ah - 32, aw + 12, 32);
  drawSparkle(ctx, ax, floorY - ah - 64, 14, t, '#fda4af', '#ffffff', 8);
  ctx.restore();
}

// Era 5: Giza Great Pyramids + Twin Obelisks + Star Constellations (3000 B.C.)
function drawAncientEra(ctx, w, floorY, t, alpha, beat) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = '#fde68a';
  ctx.fillStyle = 'rgba(251, 191, 36, 0.09)';
  ctx.lineWidth = 2.2;

  const pyramids = [
    { cx: 230, w: 220, h: 185 },
    { cx: 365, w: 165, h: 138 },
    { cx: w - 275, w: 250, h: 210 },
  ];
  pyramids.forEach((p, idx) => {
    const leftX = p.cx - p.w * 0.5;
    const rightX = p.cx + p.w * 0.5;
    const peakY = floorY - p.h;
    const ridgeX = p.cx + (idx === 2 ? -24 : 22);

    // Front face & shaded side facet
    ctx.beginPath();
    ctx.moveTo(leftX, floorY);
    ctx.lineTo(p.cx, peakY);
    ctx.lineTo(rightX, floorY);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // 3D pyramid edge ridge + glowing capstone
    ctx.beginPath();
    ctx.moveTo(p.cx, peakY);
    ctx.lineTo(ridgeX, floorY);
    ctx.stroke();

    // Horizontal stone courses
    ctx.strokeStyle = 'rgba(253, 230, 138, 0.28)';
    ctx.beginPath();
    for (let k = 1; k <= 5; k++) {
      const f = k / 6;
      const ly = lerp(peakY, floorY, f);
      ctx.moveTo(lerp(p.cx, leftX, f), ly);
      ctx.lineTo(lerp(p.cx, rightX, f), ly);
    }
    ctx.stroke();
    ctx.strokeStyle = '#fde68a';

    drawSparkle(ctx, p.cx, peakY, 12 + beat * 5, t + idx, '#fbbf24', '#ffffff', 12);
  });

  // Flanking Egyptian Obelisks with luminous pyramidions
  [120, w - 125].forEach((ox, idx) => {
    ctx.beginPath();
    ctx.moveTo(ox - 16, floorY);
    ctx.lineTo(ox - 10, floorY - 245);
    ctx.lineTo(ox, floorY - 275);
    ctx.lineTo(ox + 10, floorY - 245);
    ctx.lineTo(ox + 16, floorY);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    drawSparkle(ctx, ox, floorY - 275, 9, -t + idx, '#fde68a', '#ffffff', 8);
  });
  ctx.restore();
}

export function drawEraLandmarks(ctx, w, h, t, year, p, audio) {
  const floorY = h * 0.74;
  const beat = audio.beatPulse || 0;

  const wCyber      = getEraWeight(year, 1910, 2100, 45);
  const wIndustrial = getEraWeight(year, 1510, 1890, 45);
  const wMedieval   = getEraWeight(year, 510,  1490, 75);
  const wClassical  = getEraWeight(year, -790, 490,  75);
  const wAncient    = getEraWeight(year, -3200,-810, 80);

  if (wCyber > 0.02)      drawCyberEra(ctx, w, floorY, t, wCyber * 0.92, beat);
  if (wIndustrial > 0.02) drawIndustrialEra(ctx, w, floorY, t, wIndustrial * 0.92);
  if (wMedieval > 0.02)   drawMedievalEra(ctx, w, floorY, t, wMedieval * 0.92);
  if (wClassical > 0.02)  drawClassicalEra(ctx, w, floorY, t, wClassical * 0.92);
  if (wAncient > 0.02)    drawAncientEra(ctx, w, floorY, t, wAncient * 0.95, beat);

  // Active era badge & horizontal chronos scrubber bar above subtitle zone
  let activeEra = ERA_DEFS[0];
  for (const e of ERA_DEFS) {
    if (year >= e.minYear && year <= e.maxYear) {
      activeEra = e;
      break;
    }
  }

  ctx.save();
  const barW = 780;
  const barX = (w - barW) * 0.5;
  const barY = h * 0.805;

  // Era Pill Tag
  ctx.font = '700 15px "Cascadia Code", "Microsoft YaHei", monospace';
  ctx.textAlign = 'center';
  ctx.fillStyle = activeEra.color;
  ctx.fillText(`ERA // ${activeEra.label} · ${activeEra.zh}`, w * 0.5, barY - 18);

  // Scrubber Track
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(barX, barY);
  ctx.lineTo(barX + barW, barY);
  ctx.stroke();

  // Progress fill + marker
  const cursorX = barX + barW * clamp(p, 0, 1);
  ctx.strokeStyle = activeEra.color;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(barX, barY);
  ctx.lineTo(cursorX, barY);
  ctx.stroke();

  const ticks = [
    { pos: 0.00, txt: '2026 AD' },
    { pos: 0.18, txt: '1900 AD' },
    { pos: 0.36, txt: '1500 AD' },
    { pos: 0.56, txt: '500 AD' },
    { pos: 0.76, txt: '800 BC' },
    { pos: 0.96, txt: '3000 BC' },
  ];
  ctx.font = '600 12px "Cascadia Code", monospace';
  ticks.forEach((tk) => {
    const tx = barX + barW * tk.pos;
    const passed = p >= tk.pos - 0.02;
    ctx.fillStyle = passed ? '#fde68a' : 'rgba(203, 213, 225, 0.55)';
    ctx.beginPath();
    ctx.arc(tx, barY, passed ? 4 : 2.5, 0, TAU);
    ctx.fill();
    ctx.fillText(tk.txt, tx, barY + 20);
  });

  drawSparkle(ctx, cursorX, barY, 12, t * 3, activeEra.color, '#ffffff', 12);
  ctx.restore();
}
