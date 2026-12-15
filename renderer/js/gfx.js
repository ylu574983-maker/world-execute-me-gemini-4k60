import { getBeatInfo } from './timeline.js';

export const TAU = Math.PI * 2;

export function clamp(v, min, max) {
  return v < min ? min : v > max ? max : v;
}

export function lerp(a, b, t) {
  return a + (b - a) * t;
}

export function smoothstep(edge0, edge1, x) {
  const t = clamp((x - edge0) / (edge1 - edge0 || 1), 0, 1);
  return t * t * (3 - 2 * t);
}

export function easeOutExpo(x) {
  return x >= 1 ? 1 : 1 - Math.pow(2, -10 * clamp(x, 0, 1));
}

export function easeInOutCubic(x) {
  const t = clamp(x, 0, 1);
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

export function hash1(n) {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return s - Math.floor(s);
}

export function hash2(x, y) {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return s - Math.floor(s);
}

// Offline 60fps Audio Binary Reader (120 bytes per frame)
export class OfflineAudioData {
  constructor(buffer, meta) {
    this.view = new DataView(buffer);
    this.meta = meta;
    this.totalFrames = meta.totalFrames;
    this.recordSize = meta.recordSize; // 120
    this.spectrum = new Float32Array(32);
    this.waveform = new Float32Array(64);
  }

  sampleFrame(frameIdx) {
    const f = clamp(Math.round(frameIdx), 0, this.totalFrames - 1);
    const off = f * this.recordSize;
    const bass = this.view.getFloat32(off + 0, true);
    const mid = this.view.getFloat32(off + 4, true);
    const treble = this.view.getFloat32(off + 8, true);
    const rms = this.view.getFloat32(off + 12, true);
    const onset = this.view.getFloat32(off + 16, true);
    const beatPulse = this.view.getFloat32(off + 20, true);

    for (let i = 0; i < 32; i++) {
      this.spectrum[i] = this.view.getUint8(off + 24 + i) / 255;
    }
    for (let i = 0; i < 64; i++) {
      this.waveform[i] = this.view.getInt8(off + 56 + i) / 127;
    }

    const t = frameIdx / this.meta.fps;
    const beat = getBeatInfo(t);
    return {
      bass,
      mid,
      treble,
      rms,
      onset,
      beatPulse,
      spectrum: this.spectrum,
      waveform: this.waveform,
      beat,
    };
  }
}

export function rotate3D(p, rx, ry, rz) {
  let { x, y, z } = p;
  if (rx) {
    const c = Math.cos(rx), s = Math.sin(rx);
    const ny = y * c - z * s;
    const nz = y * s + z * c;
    y = ny; z = nz;
  }
  if (ry) {
    const c = Math.cos(ry), s = Math.sin(ry);
    const nx = x * c + z * s;
    const nz = -x * s + z * c;
    x = nx; z = nz;
  }
  if (rz) {
    const c = Math.cos(rz), s = Math.sin(rz);
    const nx = x * c - y * s;
    const ny = x * s + y * c;
    x = nx; y = ny;
  }
  return { x, y, z };
}

export function project3D(p, w, h, fov = 880, camZ = 4.2) {
  const dz = camZ - p.z;
  if (dz <= 0.15) return null;
  const scale = fov / dz;
  return {
    x: w * 0.5 + p.x * scale,
    y: h * 0.5 - p.y * scale,
    scale,
    depth: dz,
  };
}

// Gemini signature 4-point Sparkle Star
export function drawSparkle(ctx, x, y, r, rot = 0, color = '#a78bfa', coreColor = '#ffffff', glow = 16) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  if (glow > 0) {
    ctx.shadowBlur = glow;
    ctx.shadowColor = color;
  }

  const inner = r * 0.24;
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const ang = (i / 8) * TAU;
    const rad = i % 2 === 0 ? r : inner;
    const px = Math.cos(ang) * rad;
    const py = Math.sin(ang) * rad;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();

  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, r);
  g.addColorStop(0, coreColor);
  g.addColorStop(0.55, color);
  g.addColorStop(1, color + '33');
  ctx.fillStyle = g;
  ctx.fill();
  ctx.restore();
}

export function drawPolygon(ctx, x, y, r, sides, rot, color, lineWidth = 2, fill = null) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.beginPath();
  for (let i = 0; i < sides; i++) {
    const a = (i / sides) * TAU;
    const px = Math.cos(a) * r;
    const py = Math.sin(a) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (color) {
    ctx.strokeStyle = color;
    ctx.lineWidth = lineWidth;
    ctx.stroke();
  }
  ctx.restore();
}

export function createTesseract() {
  const vertices = [];
  for (let i = 0; i < 16; i++) {
    vertices.push({
      x: (i & 1) ? 1 : -1,
      y: (i & 2) ? 1 : -1,
      z: (i & 4) ? 1 : -1,
      w: (i & 8) ? 1 : -1,
    });
  }
  const edges = [];
  for (let i = 0; i < 16; i++) {
    for (let b = 0; b < 4; b++) {
      const j = i ^ (1 << b);
      if (i < j) edges.push([i, j]);
    }
  }
  return { vertices, edges };
}

export function project4DTo3D(v, axw, ayw, azw, dist4 = 2.6) {
  let { x, y, z, w } = v;
  let c = Math.cos(axw), s = Math.sin(axw);
  let nx = x * c - w * s, nw = x * s + w * c;
  x = nx; w = nw;

  c = Math.cos(ayw); s = Math.sin(ayw);
  let ny = y * c - w * s; nw = y * s + w * c;
  y = ny; w = nw;

  c = Math.cos(azw); s = Math.sin(azw);
  let nz = z * c - w * s; nw = z * s + w * c;
  z = nz; w = nw;

  const s4 = 1 / (dist4 - w);
  return { x: x * s4 * 2.1, y: y * s4 * 2.1, z: z * s4 * 2.1, w };
}

export function heartPoint(t, scale = 1) {
  const s = Math.sin(t);
  const x = 16 * s * s * s;
  const y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
  return { x: (x / 16) * scale, y: (y / 16) * scale };
}

// Parametric 3D Organic Mesh (Eggplant <-> Tomato morphable UV sphere + 3D Calyx & Stem)
export function buildOrganicMesh(rings = 26, segs = 36) {
  const eggplantVerts = [];
  const tomatoVerts = [];
  const faces = [];

  for (let r = 0; r <= rings; r++) {
    const v = r / rings; // 0 (top) .. 1 (bottom)
    const phi = v * Math.PI;
    const sinP = Math.sin(phi);
    const cosP = Math.cos(phi);

    for (let s = 0; s <= segs; s++) {
      const u = s / segs;
      const theta = u * TAU;
      const cosT = Math.cos(theta);
      const sinT = Math.sin(theta);

      // Eggplant profile: slender pear-curve bent gently with smooth glossy belly
      const eRad = (0.20 + 0.62 * Math.pow(v, 0.78)) * Math.pow(sinP, 0.88);
      const eY = (0.52 - v) * 1.95;
      const eBend = Math.pow(v, 1.6) * 0.24;
      eggplantVerts.push({
        x: eRad * cosT + eBend,
        y: eY,
        z: eRad * sinT,
        v,
      });

      // Tomato profile: plump ribbed spheroid with 5 soft lobes and stem indent
      const rib = 1 + 0.065 * Math.cos(theta * 5) * sinP;
      const tRad = 1.06 * sinP * rib;
      const indent = v < 0.20 ? -0.20 * (1 - v / 0.20) : 0;
      const tY = cosP * 0.80 + indent;
      tomatoVerts.push({
        x: tRad * cosT,
        y: tY,
        z: tRad * sinT,
        v,
      });
    }
  }

  const stride = segs + 1;
  for (let r = 0; r < rings; r++) {
    for (let s = 0; s < segs; s++) {
      const a = r * stride + s;
      const b = a + 1;
      const c = (r + 1) * stride + s;
      const d = c + 1;
      faces.push([a, b, d, c, r / rings, r, s]);
    }
  }

  return { eggplantVerts, tomatoVerts, faces, rings, segs };
}

export function renderOrganicMesh(ctx, mesh, morph, cx, cy, size, rx, ry, w, h) {
  const fov = size * 2.5;
  const camZ = 4.0;
  const verts = [];
  for (let i = 0; i < mesh.eggplantVerts.length; i++) {
    const e = mesh.eggplantVerts[i];
    const tm = mesh.tomatoVerts[i];
    const p = {
      x: lerp(e.x, tm.x, morph),
      y: lerp(e.y, tm.y, morph),
      z: lerp(e.z, tm.z, morph),
    };
    const r = rotate3D(p, rx, ry, 0);
    const pr = project3D(r, w, h, fov, camZ);
    verts.push({ p3: r, pr });
  }

  // Lighting vectors for Blinn-Phong specular + Fresnel rim
  const lx = -0.35, ly = 0.58, lz = 0.74;
  const lLen = Math.hypot(lx, ly, lz);
  const Lx = lx / lLen, Ly = ly / lLen, Lz = lz / lLen;
  const hx = Lx, hy = Ly, hz = Lz + 1.0;
  const hLen = Math.hypot(hx, hy, hz);
  const Hx = hx / hLen, Hy = hy / hLen, Hz = hz / hLen;

  const sorted = [];
  for (let i = 0; i < mesh.faces.length; i++) {
    const [a, b, c, d, vNorm, rIdx, sIdx] = mesh.faces[i];
    const va = verts[a], vb = verts[b], vc = verts[c], vd = verts[d];
    if (!va.pr || !vb.pr || !vc.pr || !vd.pr) continue;
    const avgZ = (va.p3.z + vb.p3.z + vc.p3.z + vd.p3.z) * 0.25;

    const ux = vb.p3.x - va.p3.x, uy = vb.p3.y - va.p3.y, uz = vb.p3.z - va.p3.z;
    const vx = vd.p3.x - va.p3.x, vy = vd.p3.y - va.p3.y, vz = vd.p3.z - va.p3.z;
    const nx = uy * vz - uz * vy;
    const ny = uz * vx - ux * vz;
    const nz = ux * vy - uy * vx;
    const len = Math.hypot(nx, ny, nz) || 1;
    const nxx = nx / len, nyy = ny / len, nzz = nz / len;

    // Backface cull for interior solidity (slight margin for convex grazing edges)
    if (nzz < -0.18) continue;

    const diff = clamp(nxx * Lx + nyy * Ly + nzz * Lz, 0, 1);
    const nDotH = clamp(nxx * Hx + nyy * Hy + nzz * Hz, 0, 1);
    const spec = Math.pow(nDotH, 22) * 0.88;
    const rim = Math.pow(clamp(1 - Math.max(0, nzz), 0, 1), 2.6);

    sorted.push({
      kind: 'fruit',
      pts: [va.pr, vb.pr, vc.pr, vd.pr],
      avgZ,
      diff,
      spec,
      rim,
      vNorm,
      isGrid: (rIdx % 4 === 0) || (sIdx % 4 === 0),
    });
  }

  // 3D Star Calyx (5 curved sepal leaves) + 6-segment Bezier Stem anchored to crown
  const crownY = lerp(0.92, 0.72, morph);
  const sepBaseR = lerp(0.22, 0.14, morph);
  const sepTipR = lerp(0.38, 0.64, morph);
  const sepMidY = lerp(0.76, 0.84, morph);
  const sepTipY = lerp(0.44, 0.74, morph);

  for (let k = 0; k < 5; k++) {
    const baseA = (k / 5) * TAU + 0.25;
    const aL = baseA - 0.34;
    const aR = baseA + 0.34;
    const pBaseL = rotate3D({ x: Math.cos(aL) * sepBaseR, y: crownY - 0.02, z: Math.sin(aL) * sepBaseR }, rx, ry, 0);
    const pBaseR = rotate3D({ x: Math.cos(aR) * sepBaseR, y: crownY - 0.02, z: Math.sin(aR) * sepBaseR }, rx, ry, 0);
    const pMid = rotate3D({ x: Math.cos(baseA) * (sepBaseR + sepTipR) * 0.54, y: sepMidY, z: Math.sin(baseA) * (sepBaseR + sepTipR) * 0.54 }, rx, ry, 0);
    const pTip = rotate3D({ x: Math.cos(baseA) * sepTipR, y: sepTipY, z: Math.sin(baseA) * sepTipR }, rx, ry, 0);

    const prBL = project3D(pBaseL, w, h, fov, camZ);
    const prBR = project3D(pBaseR, w, h, fov, camZ);
    const prM = project3D(pMid, w, h, fov, camZ);
    const prT = project3D(pTip, w, h, fov, camZ);
    if (prBL && prBR && prM && prT) {
      const avgZ = (pBaseL.z + pBaseR.z + pMid.z + pTip.z) * 0.25 + lerp(0.08, 0.22, morph);
      sorted.push({
        kind: 'calyx',
        pts: [prBL, prM, prT, prBR],
        avgZ,
        shade: 0.65 + Math.max(0, pMid.z) * 0.35,
      });
    }
  }

  // Curved 6-segment 3D Stem
  const stemSegs = 6;
  const stemPts = [];
  for (let i = 0; i <= stemSegs; i++) {
    const u = i / stemSegs;
    const sp = {
      x: u * u * 0.20,
      y: crownY - 0.03 + u * 0.38 - u * u * 0.06,
      z: Math.sin(u * 1.4) * 0.04,
    };
    const r3 = rotate3D(sp, rx, ry, 0);
    const pr = project3D(r3, w, h, fov, camZ);
    if (pr) stemPts.push({ p3: r3, pr, u });
  }
  if (stemPts.length >= 2) {
    for (let i = 0; i < stemPts.length - 1; i++) {
      const sA = stemPts[i];
      const sB = stemPts[i + 1];
      sorted.push({
        kind: 'stem',
        p1: sA.pr,
        p2: sB.pr,
        thick: lerp(15, 6, sA.u) * (size / 275),
        avgZ: (sA.p3.z + sB.p3.z) * 0.5 + 0.06,
      });
    }
  }

  sorted.sort((f1, f2) => f1.avgZ - f2.avgZ);

  ctx.save();
  const offsetX = cx - w * 0.5;
  const offsetY = cy - h * 0.5;
  for (let i = 0; i < sorted.length; i++) {
    const f = sorted[i];
    if (f.kind === 'stem') {
      ctx.lineCap = 'round';
      ctx.strokeStyle = '#14532d';
      ctx.lineWidth = f.thick + 2;
      ctx.beginPath();
      ctx.moveTo(f.p1.x + offsetX, f.p1.y + offsetY);
      ctx.lineTo(f.p2.x + offsetX, f.p2.y + offsetY);
      ctx.stroke();

      ctx.strokeStyle = '#4ade80';
      ctx.lineWidth = f.thick;
      ctx.beginPath();
      ctx.moveTo(f.p1.x + offsetX, f.p1.y + offsetY);
      ctx.lineTo(f.p2.x + offsetX, f.p2.y + offsetY);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(220, 252, 231, 0.72)';
      ctx.lineWidth = Math.max(1.5, f.thick * 0.28);
      ctx.beginPath();
      ctx.moveTo(f.p1.x + offsetX - 1.5, f.p1.y + offsetY - 1);
      ctx.lineTo(f.p2.x + offsetX - 1.5, f.p2.y + offsetY - 1);
      ctx.stroke();
      continue;
    }

    if (f.kind === 'calyx') {
      ctx.beginPath();
      ctx.moveTo(f.pts[0].x + offsetX, f.pts[0].y + offsetY);
      ctx.lineTo(f.pts[1].x + offsetX, f.pts[1].y + offsetY);
      ctx.lineTo(f.pts[2].x + offsetX, f.pts[2].y + offsetY);
      ctx.lineTo(f.pts[3].x + offsetX, f.pts[3].y + offsetY);
      ctx.closePath();
      const cg = Math.round(158 * f.shade + 35);
      const cr = Math.round(32 * f.shade + 14);
      const cb = Math.round(78 * f.shade + 22);
      ctx.fillStyle = `rgb(${cr}, ${cg}, ${cb})`;
      ctx.fill();
      ctx.strokeStyle = 'rgba(134, 239, 172, 0.65)';
      ctx.lineWidth = 1.2;
      ctx.stroke();
      continue;
    }

    const isCap = f.vNorm < 0.06;
    const shade = 0.24 + f.diff * 0.76;
    let rCol, gCol, bCol;
    if (isCap) {
      rCol = 34 * shade + 18;
      gCol = 188 * shade + 28;
      bCol = 96 * shade + 20;
    } else {
      const baseR = lerp(112, 238, morph) * shade + 14;
      const baseG = lerp(42, 54, morph) * shade + 10;
      const baseB = lerp(208, 72, morph) * shade + 18;
      const specLift = f.spec * 215;
      const rimR = lerp(192, 253, morph) * f.rim * 0.52;
      const rimG = lerp(132, 164, morph) * f.rim * 0.42;
      const rimB = lerp(252, 175, morph) * f.rim * 0.58;
      rCol = Math.min(255, baseR + specLift + rimR);
      gCol = Math.min(255, baseG + specLift + rimG);
      bCol = Math.min(255, baseB + specLift + rimB);
    }

    ctx.beginPath();
    ctx.moveTo(f.pts[0].x + offsetX, f.pts[0].y + offsetY);
    ctx.lineTo(f.pts[1].x + offsetX, f.pts[1].y + offsetY);
    ctx.lineTo(f.pts[2].x + offsetX, f.pts[2].y + offsetY);
    ctx.lineTo(f.pts[3].x + offsetX, f.pts[3].y + offsetY);
    ctx.closePath();

    const fillStr = `rgb(${rCol | 0}, ${gCol | 0}, ${bCol | 0})`;
    ctx.fillStyle = fillStr;
    ctx.fill();
    ctx.strokeStyle = f.isGrid
      ? (morph > 0.5 ? 'rgba(254, 205, 211, 0.22)' : 'rgba(216, 180, 254, 0.22)')
      : fillStr;
    ctx.lineWidth = f.isGrid ? 0.9 : 0.6;
    ctx.stroke();
  }
  ctx.restore();
}

// Draw sprite with optional water-surface reflection
export function drawSprite(ctx, img, cx, bottomY, targetH, alpha = 1, flipX = false) {
  if (!img || !img.complete || img.naturalWidth === 0) return;
  const scale = targetH / img.naturalHeight;
  const dw = img.naturalWidth * scale;
  const dh = targetH;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(cx, bottomY - dh * 0.5);
  if (flipX) ctx.scale(-1, 1);
  ctx.drawImage(img, -dw * 0.5, -dh * 0.5, dw, dh);
  ctx.restore();
}

export function drawWaterReflection(ctx, img, cx, waterY, targetH, t, alpha = 0.28) {
  if (!img || !img.complete || img.naturalWidth === 0) return;
  const scale = targetH / img.naturalHeight;
  const dw = img.naturalWidth * scale;
  const dh = targetH;
  const strips = 24;
  const stripH = (dh * 0.55) / strips;
  ctx.save();
  for (let i = 0; i < strips; i++) {
    const frac = i / strips;
    const sy = img.naturalHeight * (1 - frac * 0.65) - (img.naturalHeight * 0.65) / strips;
    const sh = (img.naturalHeight * 0.65) / strips;
    const dy = waterY + i * stripH;
    const waveX = Math.sin(t * 4.5 + i * 0.7) * (3 + frac * 14);
    ctx.globalAlpha = alpha * (1 - frac) * 0.85;
    ctx.drawImage(
      img,
      0, Math.max(0, sy), img.naturalWidth, Math.max(1, sh),
      cx - dw * 0.5 + waveX, dy, dw, stripH + 1
    );
  }
  ctx.restore();
}

// Draw deterministic starfield
export function drawStarfield(ctx, w, h, t, speed = 1, alpha = 0.7, tint = '#c4b5fd', warp = 0) {
  const cx = w * 0.5;
  const cy = h * 0.5;
  const count = 220;
  ctx.save();
  for (let i = 0; i < count; i++) {
    const sx = (hash1(i * 3.1 + 1.2) - 0.5) * 2.1;
    const sy = (hash1(i * 5.7 + 2.4) - 0.5) * 2.1;
    const z0 = hash1(i * 9.3 + 4.1);
    const z = 1 - ((z0 + t * speed * 0.18) % 0.96);
    const px = cx + (sx / z) * w * 0.48;
    const py = cy + (sy / z) * h * 0.48;
    if (px < -30 || px > w + 30 || py < -30 || py > h + 30) continue;

    const fade = clamp((1 - z) * 1.15, 0, 1) * alpha;
    ctx.globalAlpha = fade;
    ctx.fillStyle = tint;
    ctx.strokeStyle = tint;

    if (warp > 0.05) {
      const prevZ = Math.min(1, z + warp * 0.06);
      const px2 = cx + (sx / prevZ) * w * 0.48;
      const py2 = cy + (sy / prevZ) * h * 0.48;
      ctx.lineWidth = (1.6 - z) * 2.0;
      ctx.beginPath();
      ctx.moveTo(px2, py2);
      ctx.lineTo(px, py);
      ctx.stroke();
    } else {
      const r = Math.max(0.7, (1.5 - z) * 2.1);
      ctx.beginPath();
      ctx.arc(px, py, r, 0, TAU);
      ctx.fill();
    }
  }
  ctx.restore();
}

// Procedural Cinema-Grade Gemini Heterochromia Yandere Eyes Closeup (Rose-Magenta + Amber-Gold 4-point pupils)
export function drawGeminiYandereEyes(ctx, w, h, t, beatPulse = 0, intensity = 1, tintRed = false) {
  const cx = w * 0.5;
  const cy = h * 0.48;
  ctx.save();

  // Ambient shadow vignette
  const bg = ctx.createRadialGradient(cx, cy, 40, cx, cy, w * 0.65);
  bg.addColorStop(0, tintRed ? '#1f060d' : '#0d0924');
  bg.addColorStop(1, '#020206');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Code/starlight silhouette backdrop strands
  ctx.globalAlpha = 0.25 * intensity;
  for (let i = 0; i < 42; i++) {
    const sx = (i / 41) * w;
    const sway = Math.sin(t * 1.8 + i * 0.4) * 18;
    ctx.strokeStyle = i % 3 === 0 ? '#a78bfa' : '#38bdf8';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(sx, 0);
    ctx.bezierCurveTo(sx + sway, h * 0.35, sx - sway, h * 0.68, sx + sway * 0.6, h);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;

  // Two Heterochromia Eyes: Left (viewer left = Rose/Crimson) & Right (viewer right = Amber Gold)
  const eyeOffset = 315;
  const eyeConfigs = [
    { x: cx - eyeOffset, y: cy, dir: -1, iris: tintRed ? '#dc2626' : '#f43f5e', glow: '#fb7185', ring: '#ffe4e6' },
    { x: cx + eyeOffset, y: cy, dir: 1,  iris: tintRed ? '#ea580c' : '#f59e0b', glow: '#fbbf24', ring: '#fef3c7' },
  ];

  // Subtle nose bridge & cheek blush shadow
  const blushL = ctx.createRadialGradient(cx - 330, cy + 140, 10, cx - 330, cy + 140, 140);
  blushL.addColorStop(0, tintRed ? 'rgba(220,38,38,0.18)' : 'rgba(244,114,182,0.14)');
  blushL.addColorStop(1, 'transparent');
  ctx.fillStyle = blushL;
  ctx.fillRect(cx - 500, cy, 340, 280);

  const blushR = ctx.createRadialGradient(cx + 330, cy + 140, 10, cx + 330, cy + 140, 140);
  blushR.addColorStop(0, tintRed ? 'rgba(220,38,38,0.18)' : 'rgba(244,114,182,0.14)');
  blushR.addColorStop(1, 'transparent');
  ctx.fillStyle = blushR;
  ctx.fillRect(cx + 160, cy, 340, 280);

  eyeConfigs.forEach((eye, idx) => {
    const ew = 220;
    const eh = 122 * (0.94 + beatPulse * 0.06);
    ctx.save();
    ctx.translate(eye.x, eye.y);

    // Almond eye aperture clip
    ctx.beginPath();
    ctx.moveTo(-ew, 14);
    ctx.bezierCurveTo(-ew * 0.48, -eh * 1.18, ew * 0.48, -eh * 1.18, ew, 14);
    ctx.bezierCurveTo(ew * 0.52, eh * 0.86, -ew * 0.52, eh * 0.86, -ew, 14);
    ctx.closePath();

    ctx.fillStyle = '#090616';
    ctx.fill();
    ctx.save();
    ctx.clip();

    // Glowing Iris
    const irisR = 104;
    const ig = ctx.createRadialGradient(0, -6, 8, 0, -6, irisR);
    ig.addColorStop(0, '#07010b');
    ig.addColorStop(0.25, eye.iris);
    ig.addColorStop(0.74, eye.glow);
    ig.addColorStop(1, '#12081c');
    ctx.fillStyle = ig;
    ctx.beginPath();
    ctx.arc(0, -4, irisR, 0, TAU);
    ctx.fill();

    // Iris radial fibers
    for (let f = 0; f < 42; f++) {
      const fa = (f / 42) * TAU + t * (idx === 0 ? 0.25 : -0.25);
      ctx.strokeStyle = `rgba(255,255,255,${f % 3 === 0 ? 0.42 : 0.15})`;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(Math.cos(fa) * 26, -4 + Math.sin(fa) * 26);
      ctx.lineTo(Math.cos(fa) * 98, -4 + Math.sin(fa) * 98);
      ctx.stroke();
    }

    // Feline vertical slit pupil + 4-point Gemini Sparkle core
    const slitW = 14 - beatPulse * 5;
    ctx.fillStyle = '#030107';
    ctx.beginPath();
    ctx.ellipse(0, -4, Math.max(5, slitW), 62, 0, 0, TAU);
    ctx.fill();

    drawSparkle(ctx, 0, -4, 38 + beatPulse * 9, t * 0.6, eye.ring, '#ffffff', 20);
    // Specular catchlights
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(-32, -36, 13, 0, TAU);
    ctx.arc(38, 28, 6, 0, TAU);
    ctx.fill();
    ctx.restore();

    // Bold anime upper lash outline + winged outer corner lashes
    ctx.strokeStyle = '#f1f5f9';
    ctx.lineWidth = 8.5;
    ctx.shadowBlur = 18;
    ctx.shadowColor = eye.glow;
    ctx.beginPath();
    ctx.moveTo(-ew - 18, 16);
    ctx.bezierCurveTo(-ew * 0.48, -eh * 1.24, ew * 0.48, -eh * 1.24, ew + 18, 16);
    ctx.stroke();

    // Outer wing lash flick
    const ox = eye.dir * (ew + 8);
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.moveTo(ox, 10);
    ctx.quadraticCurveTo(ox + eye.dir * 34, -10, ox + eye.dir * 48, -28);
    ctx.stroke();

    // Delicate lower lash contour
    ctx.shadowBlur = 0;
    ctx.strokeStyle = 'rgba(203, 213, 225, 0.45)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(-ew * 0.65, eh * 0.64);
    ctx.quadraticCurveTo(0, eh * 0.92, ew * 0.65, eh * 0.64);
    ctx.stroke();
    ctx.restore();
  });

  // Draped dark indigo-violet foreground bangs framing face + subtle sparkle pin
  const bangSeeds = [-0.46, -0.34, -0.22, -0.09, 0.04, 0.17, 0.30, 0.44];
  bangSeeds.forEach((bx, i) => {
    const x0 = cx + bx * w;
    const tipX = x0 + Math.sin(t * 2 + i) * 14;
    const tipY = h * (0.42 + (i % 3) * 0.12);
    const hg = ctx.createLinearGradient(x0, 0, tipX, tipY);
    hg.addColorStop(0, '#070614');
    hg.addColorStop(0.7, '#1a153a');
    hg.addColorStop(1, 'rgba(139, 92, 246, 0.65)');
    ctx.fillStyle = '#070614';
    ctx.beginPath();
    ctx.moveTo(x0 - 46, 0);
    ctx.quadraticCurveTo(x0 - 16, tipY * 0.55, tipX, tipY);
    ctx.quadraticCurveTo(x0 + 26, tipY * 0.55, x0 + 50, 0);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = hg;
    ctx.lineWidth = 2.2;
    ctx.stroke();
  });
  drawSparkle(ctx, cx + 490, h * 0.16, 46, 0.25, '#818cf8', '#e0e7ff', 18);

  // Subtle yandere smile arc below
  ctx.strokeStyle = 'rgba(248, 250, 252, 0.78)';
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(cx - 54, h * 0.78);
  ctx.quadraticCurveTo(cx, h * 0.815, cx + 54, h * 0.78);
  ctx.stroke();

  ctx.restore();
}

// Procedural Isolated Curled Silhouette (drooping cat ears, hugged knees, flowing indigo hair)
export function drawGeminiIsolated(ctx, cx, groundY, scale = 1, t = 0) {
  ctx.save();
  ctx.translate(cx, groundY);
  ctx.scale(scale, scale);

  const bob = Math.sin(t * 2.2) * 3;
  const hairGrad = ctx.createLinearGradient(-220, -280, 220, 0);
  hairGrad.addColorStop(0, '#60a5fa');
  hairGrad.addColorStop(0.5, '#818cf8');
  hairGrad.addColorStop(1, '#f472b6');

  // Sweeping hair & cape veil draped down behind back
  ctx.beginPath();
  ctx.moveTo(-175, 0);
  ctx.bezierCurveTo(-195, -90, -140, -220, -35, -245 + bob);
  ctx.bezierCurveTo(30, -255 + bob, 95, -210, 115, -135);
  ctx.bezierCurveTo(135, -75, 130, -10, 95, 0);
  ctx.closePath();
  ctx.fillStyle = '#090b1a';
  ctx.fill();
  ctx.strokeStyle = hairGrad;
  ctx.lineWidth = 2.4;
  ctx.stroke();

  // Raised knees & hugged arms silhouette on right side
  ctx.beginPath();
  ctx.moveTo(10, 0);
  ctx.bezierCurveTo(20, -85, 65, -165, 108, -145);
  ctx.bezierCurveTo(138, -130, 128, -45, 96, 0);
  ctx.closePath();
  ctx.fillStyle = '#0d1128';
  ctx.fill();
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.75)';
  ctx.stroke();

  // Curled fluffy tail
  ctx.beginPath();
  ctx.moveTo(-125, -14);
  ctx.bezierCurveTo(-240, -12, -260, -86, -192, -98);
  ctx.bezierCurveTo(-162, -102, -160, -64, -205, -52);
  ctx.bezierCurveTo(-212, -48, -175, -24, -125, -28);
  ctx.closePath();
  ctx.fillStyle = 'rgba(99, 102, 241, 0.35)';
  ctx.fill();
  ctx.stroke();

  // Bowed head with drooping bangs & twin hair buns
  ctx.beginPath();
  ctx.arc(38, -218 + bob, 56, 0, TAU);
  ctx.fillStyle = '#0b0e20';
  ctx.fill();
  ctx.strokeStyle = hairGrad;
  ctx.stroke();

  // Drooping cat ears tilted downward
  [
    [4, -264, -76, -248, -14, -220],
    [76, -262, 152, -236, 90, -214],
  ].forEach(([x1, y1, x2, y2, x3, y3]) => {
    ctx.beginPath();
    ctx.moveTo(x1, y1 + bob);
    ctx.quadraticCurveTo((x1 + x2) * 0.5, y1 - 14 + bob, x2, y2 + bob);
    ctx.lineTo(x3, y3 + bob);
    ctx.closePath();
    ctx.fillStyle = '#151936';
    ctx.fill();
    ctx.strokeStyle = 'rgba(167, 139, 250, 0.78)';
    ctx.stroke();
  });

  // Dimmed hairpin sparkle
  drawSparkle(ctx, -6, -225 + bob, 14, 0.4, '#94a3b8', '#e2e8f0', 8);
  ctx.restore();
}

// Multi-layered Midnight Aurora Backdrop (replaces flat pitch-black backgrounds)
export function drawAuroraBackdrop(ctx, w, h, t, c1 = '#1e1b4b', c2 = '#312e81', c3 = '#0f172a') {
  const bg = ctx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, '#040510');
  bg.addColorStop(0.55, c3);
  bg.addColorStop(1, '#03040b');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  ctx.save();
  const blobs = [
    { x: w * (0.3 + Math.sin(t * 0.4) * 0.08), y: h * 0.38, r: 520, col: c1 },
    { x: w * (0.72 + Math.cos(t * 0.35) * 0.08), y: h * 0.52, r: 560, col: c2 },
  ];
  blobs.forEach((b) => {
    const g = ctx.createRadialGradient(b.x, b.y, 10, b.x, b.y, b.r);
    g.addColorStop(0, b.col);
    g.addColorStop(1, 'transparent');
    ctx.globalAlpha = 0.34;
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(b.x, b.y, b.r, 0, TAU);
    ctx.fill();
  });
  ctx.restore();
}

// 3D Perspective Cyber Starlight Floor Grid
export function drawPerspectiveFloor(ctx, w, h, t, horizonY, color = '#38bdf8', alpha = 0.25) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.2;

  const cx = w * 0.5;
  // Perspective radial lines
  for (let i = -12; i <= 12; i++) {
    ctx.beginPath();
    ctx.moveTo(cx + i * 28, horizonY);
    ctx.lineTo(cx + i * 220, h);
    ctx.stroke();
  }
  // Scrolling horizontal depth lines
  for (let k = 0; k < 12; k++) {
    const z = ((k / 12 + t * 0.45) % 1);
    const py = horizonY + Math.pow(z, 1.9) * (h - horizonY);
    ctx.globalAlpha = alpha * z;
    ctx.beginPath();
    ctx.moveTo(0, py);
    ctx.lineTo(w, py);
    ctx.stroke();
  }
  ctx.restore();
}

// Sleek Glass Telemetry Terminal Window
export function drawGlassTerminal(ctx, x, y, w, h, title, lines, accent = '#38bdf8') {
  ctx.save();
  ctx.fillStyle = 'rgba(7, 10, 24, 0.78)';
  ctx.strokeStyle = accent + '88';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 12);
  ctx.fill();
  ctx.stroke();

  // Header bar
  ctx.fillStyle = 'rgba(255, 255, 255, 0.05)';
  ctx.beginPath();
  ctx.roundRect(x, y, w, 34, [12, 12, 0, 0]);
  ctx.fill();

  // Status dots
  [accent, '#fbbf24', '#f472b6'].forEach((c, idx) => {
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.arc(x + 18 + idx * 16, y + 17, 4.5, 0, TAU);
    ctx.fill();
  });

  ctx.fillStyle = '#e2e8f0';
  ctx.font = '700 13px "Cascadia Code", monospace';
  ctx.textAlign = 'left';
  ctx.fillText(title, x + 70, y + 22);

  // Code/log lines
  ctx.font = '500 13px "Cascadia Code", monospace';
  lines.forEach((ln, idx) => {
    const ly = y + 58 + idx * 24;
    if (ly > y + h - 12) return;
    ctx.fillStyle = ln.color || '#cbd5e1';
    ctx.fillText(ln.text || ln, x + 16, ly);
  });
  ctx.restore();
}
