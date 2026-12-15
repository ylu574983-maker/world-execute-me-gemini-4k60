import {
  TAU,
  clamp,
  lerp,
  smoothstep,
  easeOutExpo,
  rotate3D,
  project3D,
  heartPoint,
  drawSparkle,
  drawPolygon,
  drawSprite,
  drawStarfield,
  drawAuroraBackdrop,
  drawPerspectiveFloor,
  drawGlassTerminal,
} from './gfx.js';
import { drawAntigravityArtifactCard, drawAntigravityComposer, drawAntigravityLogo } from './antigravity-ui.js';
import { drawRepetitionFlood } from './code-overlay.js';
import { getExecutionCueAt } from './timeline.js';

export function renderScenesPart3(ctx, state) {
  const { shot } = state;
  switch (shot.id) {
    case 12: return renderShot12ExecutionBarrage(ctx, state);
    case 13: return renderShot13FinalChorus(ctx, state);
    case 14: return renderShot14AlgebraicLove(ctx, state);
    case 15: return renderShot15BassShutdown(ctx, state);
    case 16: return renderShot16Singularity(ctx, state);
  }
}

// SHOT 12: 147.92 - 162.69 | 12x Execution Memory Carousel + 6-Language Starlight Cube Countdown
function renderShot12ExecutionBarrage(ctx, state) {
  const { w, h, t, audio, assets } = state;
  const cx = w * 0.5;
  const cy = h * 0.5;
  const cue = getExecutionCueAt(t);

  if (!cue) {
    ctx.fillStyle = '#08030a';
    ctx.fillRect(0, 0, w, h);
    return;
  }

  const cueProg = clamp((t - cue.t) / (cue.end - cue.t), 0, 1);
  const impact = Math.pow(1 - cueProg, 2.2);

  if (cue.mode === 'process' || cue.mode === 'verdict') {
    const isVerdict = cue.mode === 'verdict';
    const flashBg = cueProg < 0.06 && isVerdict;
    const shakeX = isVerdict ? Math.sin(t * 95 + cue.index) * impact * 7 : 0;
    const shakeY = isVerdict ? Math.cos(t * 82 + cue.index) * impact * 5 : 0;

    if (flashBg) {
      ctx.fillStyle = '#991b1b';
      ctx.fillRect(0, 0, w, h);
    } else {
      drawAuroraBackdrop(ctx, w, h, t, isVerdict ? '#7f1d1d' : '#312e81', isVerdict ? '#4c0519' : '#1e3a8a', '#05040d');
    }

    const accent = isVerdict ? '#f43f5e' : '#818cf8';
    const secColor = isVerdict ? '#fbbf24' : '#38bdf8';

    ctx.save();
    ctx.translate(shakeX, shakeY);
    drawRepetitionFlood(ctx, w, h, t, isVerdict ? 0.85 : 0.42);

    // Perspective Astrolabe Carousel Magic Array Base on Floor (36 Radial Ticks + 12 Zodiac Nodes)
    ctx.save();
    const baseY = h * 0.68;
    for (let ring = 0; ring < 3; ring++) {
      const rxA = 350 + ring * 98;
      const ryA = 74 + ring * 21;
      ctx.beginPath();
      ctx.ellipse(cx, baseY, rxA, ryA, 0, 0, TAU);
      ctx.strokeStyle = isVerdict ? `rgba(244, 63, 94, ${0.46 - ring * 0.1})` : `rgba(129, 140, 248, ${0.46 - ring * 0.1})`;
      ctx.lineWidth = ring === 1 ? 2.2 : 1.5;
      ctx.stroke();
    }
    for (let k = 0; k < 36; k++) {
      const a = (k / 36) * TAU + t * 0.3;
      const r1 = 420;
      const r2 = k % 3 === 0 ? 462 : 440;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * r1, baseY + Math.sin(a) * (r1 * 0.21));
      ctx.lineTo(cx + Math.cos(a) * r2, baseY + Math.sin(a) * (r2 * 0.21));
      ctx.strokeStyle = k % 3 === 0 ? secColor : (isVerdict ? 'rgba(244, 63, 94, 0.45)' : 'rgba(129, 140, 248, 0.45)');
      ctx.lineWidth = k % 3 === 0 ? 2 : 1;
      ctx.stroke();
    }
    for (let k = 0; k < 12; k++) {
      const a = (k / 12) * TAU - t * 0.22;
      const nx = cx + Math.cos(a) * 515;
      const ny = baseY + Math.sin(a) * 108;
      drawPolygon(ctx, nx, ny, 7, 4, a + t, k >= cue.index ? secColor : 'rgba(148, 163, 184, 0.25)', 1.5);
    }
    ctx.restore();

    const MEMORY_TITLES = [
      '01 POWER', '02 DIMENSION', '03 CIRCLE', '04 SINE WAVE',
      '05 AC // DC', '06 ERAS', '07 ORGANIC', '08 F <-> M',
      '09 AM -> PM', '10 ISOLATION', '11 TEMPLE', '12 OVERRIDE',
    ];

    // 12-Card 3D Holographic Memory Crystal Carousel
    const totalCards = 12;
    const hitIdx = cue.index;
    const cards = [];
    for (let i = 0; i < totalCards; i++) {
      const ang = (i / totalCards) * TAU + t * 0.55;
      const p3 = { x: Math.cos(ang) * 2.15, y: Math.sin(ang * 2) * 0.14, z: Math.sin(ang) * 2.15 };
      const pr = project3D(p3, w, h, 860, 4.4);
      if (pr) cards.push({ i, pr, z: p3.z, intact: i >= hitIdx });
    }
    cards.sort((a, b) => a.z - b.z);

    const drawCardPanel = (c, cw, ch, exploding) => {
      const titleH = Math.max(14, ch * 0.22);
      ctx.fillStyle = isVerdict ? 'rgba(69, 10, 26, 0.72)' : 'rgba(15, 23, 62, 0.76)';
      ctx.beginPath();
      ctx.roundRect(-cw * 0.5, -ch * 0.5, cw, ch, 8);
      ctx.fill();

      // Header bar
      ctx.fillStyle = exploding ? 'rgba(255, 255, 255, 0.30)' : (isVerdict ? 'rgba(244, 63, 94, 0.34)' : 'rgba(99, 102, 241, 0.34)');
      ctx.beginPath();
      ctx.roundRect(-cw * 0.5, -ch * 0.5, cw, titleH, [8, 8, 0, 0]);
      ctx.fill();

      // Diagonal glass sheen
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(-cw * 0.5, -ch * 0.5, cw, ch, 8);
      ctx.clip();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
      ctx.beginPath();
      ctx.moveTo(-cw * 0.45, -ch * 0.5);
      ctx.lineTo(-cw * 0.15, -ch * 0.5);
      ctx.lineTo(-cw * 0.35, ch * 0.5);
      ctx.lineTo(-cw * 0.5, ch * 0.5);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // Glowing border
      ctx.strokeStyle = exploding ? '#ffffff' : accent;
      ctx.lineWidth = exploding ? 2.6 : 1.6;
      ctx.beginPath();
      ctx.roundRect(-cw * 0.5, -ch * 0.5, cw, ch, 8);
      ctx.stroke();

      // Title strip text & status dot
      ctx.fillStyle = secColor;
      ctx.beginPath();
      ctx.arc(-cw * 0.42, -ch * 0.5 + titleH * 0.5, 2.8, 0, TAU);
      ctx.fill();

      ctx.fillStyle = '#f8fafc';
      ctx.font = `700 ${Math.max(9, Math.round(cw * 0.068))}px "Cascadia Code", monospace`;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(MEMORY_TITLES[c.i % 12], -cw * 0.36, -ch * 0.5 + titleH * 0.52);

      // Unique miniature geometric telemetry icon
      const icY = ch * 0.04;
      const icR = ch * 0.24;
      const mode = c.i % 6;
      if (mode === 0) {
        drawSparkle(ctx, 0, icY, icR, t + c.i, secColor, '#ffffff', 8);
      } else if (mode === 1) {
        drawPolygon(ctx, 0, icY, icR, 4, t * 0.7, secColor, 1.4);
        drawPolygon(ctx, 0, icY, icR * 0.58, 4, -t * 0.7, '#ffffff', 1.2);
      } else if (mode === 2) {
        ctx.strokeStyle = secColor;
        ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.arc(0, icY, icR * 0.85, 0, TAU); ctx.stroke();
        ctx.strokeStyle = '#ffffff';
        ctx.beginPath(); ctx.arc(0, icY, icR * 0.45, -0.4, Math.PI * 1.4); ctx.stroke();
      } else if (mode === 3) {
        for (let wv = 0; wv < 2; wv++) {
          ctx.beginPath();
          for (let sx = -cw * 0.32; sx <= cw * 0.32; sx += 5) {
            const sy = icY + Math.sin(sx * 0.22 + wv * 1.6 + t * 3) * icR * 0.55;
            if (sx === -cw * 0.32) ctx.moveTo(sx, sy); else ctx.lineTo(sx, sy);
          }
          ctx.strokeStyle = wv === 0 ? secColor : '#ffffff';
          ctx.lineWidth = 1.4;
          ctx.stroke();
        }
      } else if (mode === 4) {
        drawPolygon(ctx, 0, icY, icR, 6, c.i, secColor, 1.5);
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.arc(0, icY, 3, 0, TAU); ctx.fill();
      } else {
        ctx.strokeStyle = secColor;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.ellipse(0, icY, icR, icR * 0.42, 0.5, 0, TAU);
        ctx.stroke();
        ctx.beginPath();
        ctx.ellipse(0, icY, icR, icR * 0.42, -0.5, 0, TAU);
        ctx.stroke();
      }

      // Footer memory address
      ctx.fillStyle = 'rgba(203, 213, 225, 0.75)';
      ctx.font = `600 ${Math.max(8, Math.round(cw * 0.056))}px "Cascadia Code", monospace`;
      ctx.textAlign = 'right';
      ctx.fillText(`0x0${(c.i + 1).toString(16).toUpperCase()}`, cw * 0.43, ch * 0.38);
    };

    const drawCard = (c) => {
      if (!c.intact && c.i < hitIdx) return;
      const cw = c.pr.scale * 0.58;
      const ch = cw * 0.66;
      const exploding = c.i === hitIdx;
      const alpha = exploding ? clamp(1 - cueProg * 1.05, 0, 1) : 0.90;
      if (alpha <= 0.02) return;

      if (!exploding) {
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.translate(c.pr.x, c.pr.y);
        drawCardPanel(c, cw, ch, false);
        ctx.restore();
      } else {
        // Split slashed memory card cleanly into two flying halves along diagonal slash!
        const splitDist = cueProg * 58;
        const rotSplit = cueProg * 0.34;
        for (const half of [-1, 1]) {
          ctx.save();
          ctx.globalAlpha = alpha;
          ctx.translate(c.pr.x + half * splitDist * 0.75, c.pr.y + half * splitDist * 0.55);
          ctx.rotate(half * rotSplit);
          ctx.beginPath();
          if (half < 0) {
            ctx.moveTo(-cw, -ch);
            ctx.lineTo(cw, -ch);
            ctx.lineTo(-cw, ch);
          } else {
            ctx.moveTo(cw, -ch);
            ctx.lineTo(cw, ch);
            ctx.lineTo(-cw, ch);
          }
          ctx.closePath();
          ctx.clip();
          drawCardPanel(c, cw, ch, true);
          ctx.restore();
        }
      }
    };

    cards.filter((c) => c.z < 0).forEach(drawCard);

    // Central Luminant Aura + Character (Gaze Color in Process -> Goddess Verdict in Final 6 Slashes)
    ctx.save();
    const heroHalo = ctx.createRadialGradient(cx, h * 0.56, 40, cx, h * 0.56, 330);
    heroHalo.addColorStop(0, isVerdict ? 'rgba(244, 63, 94, 0.35)' : 'rgba(129, 140, 248, 0.35)');
    heroHalo.addColorStop(0.55, isVerdict ? 'rgba(251, 191, 36, 0.14)' : 'rgba(56, 189, 248, 0.14)');
    heroHalo.addColorStop(1, 'transparent');
    ctx.fillStyle = heroHalo;
    ctx.beginPath(); ctx.arc(cx, h * 0.56, 330, 0, TAU); ctx.fill();
    ctx.restore();

    const hero = isVerdict
      ? (assets.sprites.god_color || assets.sprites.gaze_white || assets.sprites.idle_white)
      : (assets.sprites.gaze_color || assets.sprites.gaze_white || assets.sprites.idle_white);
    if (hero) {
      drawSprite(ctx, hero, cx, h * 0.87, isVerdict ? 570 : 560, 0.96);
    }

    cards.filter((c) => c.z >= 0).forEach(drawCard);

    // 36 Rotating Triangular Crystal Shards + Cross Flash on Slashed Card
    const slashCard = cards.find((c) => c.i === hitIdx);
    if (slashCard) {
      ctx.save();
      for (let sp = 0; sp < 36; sp++) {
        const a = (sp / 36) * TAU + cue.index * 0.7;
        const speed = 130 + (sp % 5) * 42;
        const dist = cueProg * speed;
        const sx = slashCard.pr.x + Math.cos(a) * dist;
        const sy = slashCard.pr.y + Math.sin(a) * dist;
        const sz = (4 + (sp % 4) * 2.2) * (1 - cueProg * 0.75);
        ctx.save();
        ctx.translate(sx, sy);
        ctx.rotate(a + cueProg * 6);
        ctx.fillStyle = sp % 3 === 0 ? '#ffffff' : (sp % 3 === 1 ? secColor : accent);
        ctx.globalAlpha = clamp(1 - cueProg, 0, 1);
        ctx.beginPath();
        ctx.moveTo(0, -sz);
        ctx.lineTo(sz * 0.8, sz * 0.7);
        ctx.lineTo(-sz * 0.8, sz * 0.7);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
      if (cueProg < 0.35) {
        drawSparkle(ctx, slashCard.pr.x, slashCard.pr.y, 44 * (1 - cueProg / 0.35), t * 5, '#ffffff', secColor, 18);
      }
      ctx.restore();
    }

    // 3-Layer Composite Energy Slash Wave + 20 Sparks along Trajectory
    ctx.save();
    ctx.translate(cx, cy);
    const slashAng = (cue.index % 2 ? 1 : -1) * (0.38 + (cue.index % 3) * 0.16);
    ctx.rotate(slashAng);
    const slashH = impact * 32 + 2.5;
    // Outer soft aura ribbon
    ctx.fillStyle = isVerdict ? `rgba(244, 63, 94, ${0.28 + impact * 0.45})` : `rgba(56, 189, 248, ${0.28 + impact * 0.45})`;
    ctx.fillRect(-w, -slashH * 1.4, w * 2, slashH * 2.8);
    // Mid colored flare
    ctx.fillStyle = secColor;
    ctx.globalAlpha = 0.75;
    ctx.fillRect(-w, -slashH * 0.78, w * 2, slashH * 1.56);
    // Sharp white-hot blade core
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#ffffff';
    ctx.shadowBlur = 24;
    ctx.shadowColor = accent;
    ctx.fillRect(-w, -slashH * 0.34, w * 2, slashH * 0.68);
    ctx.shadowBlur = 0;

    for (let sk = 0; sk < 20; sk++) {
      const px = ((sk / 19) - 0.5) * 1450 + Math.sin(cue.index * 5 + sk) * 60;
      const py = Math.sin(sk * 3.1 + t * 25) * (16 + cueProg * 55);
      ctx.fillStyle = sk % 2 === 0 ? '#ffffff' : secColor;
      ctx.globalAlpha = clamp(1 - cueProg * 1.1, 0, 1);
      ctx.fillRect(px, py, 10 - cueProg * 7, 2.5);
    }
    ctx.restore();

    drawGlassTerminal(ctx, 48, 36, 398, 120, `ORPHAN_PURGE // ${cue.index + 1}/12`, [
      { text: `> execute("${MEMORY_TITLES[cue.index]}", 0x0${(cue.index + 1).toString(16).toUpperCase()});`, color: secColor },
      { text: isVerdict ? 'STATUS: GOD_VERDICT [PURGED]' : 'STATUS: MEMORY_SHARD_FREED', color: accent },
    ], accent);

    // Giant Execution Stamp
    ctx.save();
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(255,255,255,0.95)';
    ctx.font = `900 ${Math.round(108 + impact * 26)}px "Segoe UI Variable", sans-serif`;
    ctx.fillText(cue.label, cx, h * 0.20);
    ctx.font = '700 20px "Cascadia Code", monospace';
    ctx.fillStyle = secColor;
    ctx.fillText(cue.sub, cx, h * 0.255);
    ctx.restore();
    ctx.restore();
  } else {
    // 6-Language Countdown: Ein, Dos, Trois, Ne, Fem, Liu -> Regional Cultural Motifs + Nested 3D Cube + 6-Arc Dial
    const REGION_THEMES = {
      1: { code: 'DE // GERMAN',  city: 'BERLIN // DE',            coords: '52.52°N 13.40°E', bg1: '#7f1d1d', bg2: '#a16207', bg3: '#070405', primary: '#fbbf24', secondary: '#ef4444', flag: ['#18181b', '#ef4444', '#fbbf24'] },
      2: { code: 'ES // SPANISH', city: 'BARCELONA · MADRID // ES', coords: '40.42°N 3.70°W',  bg1: '#991b1b', bg2: '#b45309', bg3: '#090304', primary: '#fb7185', secondary: '#fbbf24', flag: ['#ef4444', '#facc15', '#ef4444'] },
      3: { code: 'FR // FRENCH',  city: 'PARIS // FR',             coords: '48.86°N 2.35°E',  bg1: '#1e3a8a', bg2: '#9f1239', bg3: '#040614', primary: '#60a5fa', secondary: '#f43f5e', flag: ['#2563eb', '#f8fafc', '#ef4444'] },
      4: { code: 'KO // KOREAN',  city: 'SEOUL // KR',             coords: '37.57°N 126.98°E', bg1: '#1d4ed8', bg2: '#b91c1c', bg3: '#050714', primary: '#38bdf8', secondary: '#f43f5e', flag: ['#f8fafc', '#ef4444', '#2563eb'] },
      5: { code: 'SV // SWEDISH', city: 'STOCKHOLM // SE',         coords: '59.33°N 18.07°E', bg1: '#0369a1', bg2: '#0f766e', bg3: '#030914', primary: '#38bdf8', secondary: '#facc15', flag: ['#0284c7', '#facc15', '#0284c7'] },
      6: { code: 'ZH // CHINESE', city: 'BEIJING // CN',           coords: '39.90°N 116.40°E', bg1: '#991b1b', bg2: '#b45309', bg3: '#0a0204', primary: '#fbbf24', secondary: '#ef4444', flag: ['#dc2626', '#fbbf24', '#dc2626'] },
    };
    const theme = REGION_THEMES[cue.num] || REGION_THEMES[1];
    drawAuroraBackdrop(ctx, w, h, t, theme.bg1, theme.bg2, theme.bg3);

    // Draw rich cultural landmarks & geographical badge tailored to 1..6 language/region
    drawRegionalMotif(ctx, cue.num, theme, w, h, cx, cy, t, impact, audio);

    const COUNT_WORDS = ['EIN', 'DOS', 'TROIS', 'NE', 'FEM', 'LIU'];

    // 12 Radial Impact Burst Rays on Number Switch
    if (impact > 0.04) {
      ctx.save();
      for (let r = 0; r < 12; r++) {
        const ra = (r / 12) * TAU + cue.num * 0.26;
        const rStart = 180 + (1 - impact) * 140;
        const rEnd = rStart + 180 + impact * 240;
        ctx.strokeStyle = r % 2 === 0 ? theme.primary : '#ffffff';
        ctx.globalAlpha = impact * 0.62;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(ra) * rStart, cy + Math.sin(ra) * rStart);
        ctx.lineTo(cx + Math.cos(ra) * rEnd, cy + Math.sin(ra) * rEnd);
        ctx.stroke();
      }
      ctx.restore();
    }

    // 72 Precision Outer Dial Ticks + 6-Segment Illuminated Detonation Arc
    ctx.save();
    for (let k = 0; k < 72; k++) {
      const a = (k / 72) * TAU;
      const r1 = 368;
      const r2 = k % 6 === 0 ? 390 : 378;
      ctx.strokeStyle = k % 6 === 0 ? theme.primary : 'rgba(255, 255, 255, 0.22)';
      ctx.globalAlpha = k % 6 === 0 ? 0.78 : 1;
      ctx.lineWidth = k % 6 === 0 ? 2.2 : 1;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
      ctx.lineTo(cx + Math.cos(a) * r2, cy + Math.sin(a) * r2);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;

    const segGap = 0.08;
    const segSpan = TAU / 6;
    const arcR = 342;
    for (let k = 0; k < 6; k++) {
      const a0 = -Math.PI * 0.5 + k * segSpan + segGap * 0.5;
      const a1 = -Math.PI * 0.5 + (k + 1) * segSpan - segGap * 0.5;
      const active = k < cue.num;
      const current = k === cue.num - 1;
      ctx.beginPath();
      ctx.arc(cx, cy, arcR, a0, a1);
      ctx.strokeStyle = active ? (current ? '#ffffff' : theme.primary) : 'rgba(255, 255, 255, 0.14)';
      ctx.lineWidth = current ? 10 : (active ? 7 : 4);
      if (active) {
        ctx.shadowBlur = current ? 18 : 10;
        ctx.shadowColor = theme.primary;
      }
      ctx.stroke();
      ctx.shadowBlur = 0;

      // Label around arc slot
      const midA = (a0 + a1) * 0.5;
      const lx = cx + Math.cos(midA) * (arcR + 68);
      const ly = cy + Math.sin(midA) * (arcR + 68);
      ctx.font = '700 13px "Cascadia Code", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = active ? '#ffffff' : 'rgba(148, 163, 184, 0.45)';
      ctx.fillText(COUNT_WORDS[k], lx, ly);
    }
    ctx.restore();

    // Inner Region-Tinted 3D Octahedron Energy Core + Outer Translucent 3D Starlight Cube
    const rx = cue.num * 0.55 + cueProg * 0.4;
    const ry = cue.num * 0.8 + t * 0.65;
    const os = 0.62 + impact * 0.14;
    const octVerts = [
      {x:os,y:0,z:0},{x:-os,y:0,z:0},{x:0,y:os,z:0},{x:0,y:-os,z:0},{x:0,y:0,z:os},{x:0,y:0,z:-os},
    ];
    const octEdges = [[2,0],[2,4],[2,1],[2,5],[3,0],[3,4],[3,1],[3,5],[0,4],[4,1],[1,5],[5,0]];
    const octProj = octVerts.map((v) => project3D(rotate3D(v, -rx * 1.4, -ry * 1.3, t * 0.5), w, h, 820, 4.2));

    ctx.save();
    ctx.strokeStyle = theme.primary;
    ctx.globalAlpha = 0.86;
    ctx.lineWidth = 2.2;
    ctx.shadowBlur = 14;
    ctx.shadowColor = theme.primary;
    for (const [a, b] of octEdges) {
      if (!octProj[a] || !octProj[b]) continue;
      ctx.beginPath();
      ctx.moveTo(octProj[a].x, octProj[a].y);
      ctx.lineTo(octProj[b].x, octProj[b].y);
      ctx.stroke();
    }
    ctx.restore();

    const s = 1.08 + impact * 0.16;
    const cubeVerts = [
      {x:-s,y:-s,z:-s},{x:s,y:-s,z:-s},{x:s,y:s,z:-s},{x:-s,y:s,z:-s},
      {x:-s,y:-s,z:s},{x:s,y:-s,z:s},{x:s,y:s,z:s},{x:-s,y:s,z:s},
    ];
    const cubeFaces = [[0,1,2,3],[4,5,6,7],[0,1,5,4],[2,3,7,6],[0,3,7,4],[1,2,6,5]];
    const cubeEdges = [[0,1],[1,2],[2,3],[3,0],[4,5],[5,6],[6,7],[7,4],[0,4],[1,5],[2,6],[3,7]];
    const proj = cubeVerts.map((v) => project3D(rotate3D(v, rx, ry, 0), w, h, 820, 4.2));

    ctx.save();
    cubeFaces.forEach((f, fi) => {
      const ps = f.map((idx) => proj[idx]);
      if (ps.some((q) => !q)) return;
      ctx.beginPath();
      ps.forEach((q, qi) => (qi === 0 ? ctx.moveTo(q.x, q.y) : ctx.lineTo(q.x, q.y)));
      ctx.closePath();
      ctx.fillStyle = fi % 2 ? `${theme.secondary}24` : `${theme.primary}18`;
      ctx.fill();
    });
    ctx.strokeStyle = `${theme.primary}33`;
    ctx.lineWidth = 1;
    for (const [a, b] of [[0,6],[1,7],[2,4],[3,5]]) {
      if (!proj[a] || !proj[b]) continue;
      ctx.beginPath(); ctx.moveTo(proj[a].x, proj[a].y); ctx.lineTo(proj[b].x, proj[b].y); ctx.stroke();
    }

    ctx.strokeStyle = theme.secondary;
    ctx.lineWidth = 3;
    ctx.shadowBlur = 18;
    ctx.shadowColor = theme.secondary;
    for (const [a, b] of cubeEdges) {
      if (!proj[a] || !proj[b]) continue;
      ctx.beginPath();
      ctx.moveTo(proj[a].x, proj[a].y);
      ctx.lineTo(proj[b].x, proj[b].y);
      ctx.stroke();
    }
    ctx.shadowBlur = 0;
    for (const q of proj) {
      if (!q) continue;
      drawSparkle(ctx, q.x, q.y, 11 + impact * 5, t * 2, theme.primary, '#ffffff', 8);
    }
    ctx.restore();

    // 1..6 Sparkle pips on ring matching current number
    for (let pip = 0; pip < cue.num; pip++) {
      const pa = (pip / cue.num) * TAU - Math.PI * 0.5;
      drawSparkle(ctx, cx + Math.cos(pa) * 240, cy + Math.sin(pa) * 240, 18, t * 2 + pip, theme.primary, '#ffffff', 16);
    }

    ctx.save();
    ctx.translate(cx, cy);
    const pop = 1 + impact * 0.2;
    ctx.scale(pop, pop);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = `${theme.secondary}44`;
    ctx.font = '900 340px "Segoe UI Variable", sans-serif';
    ctx.fillText(String(cue.num), 0, 10);

    ctx.fillStyle = '#ffffff';
    ctx.font = '900 132px "Segoe UI Variable", sans-serif';
    ctx.fillText(cue.label, 0, -10);

    ctx.fillStyle = theme.primary;
    ctx.font = '700 22px "Cascadia Code", monospace';
    ctx.fillText(cue.sub, 0, 92);
    ctx.restore();

    // Right-side DETONATION CHARGE Telemetry Card (y=148 clears top-right StatusPill)
    const chargePct = Math.round((cue.num / 6) * 100);
    const barFill = Math.round((cue.num / 6) * 12);
    const barVisual = '[' + '#'.repeat(barFill) + '.'.repeat(12 - barFill) + `] ${chargePct}%`;
    drawGlassTerminal(ctx, w - 348, 148, 300, 208, 'DETONATION CHARGE', [
      { text: `> lang: ${theme.code}`, color: theme.primary },
      { text: `> region: ${theme.city}`, color: '#e2e8f0' },
      { text: `> step: 0${cue.num} / 06  (${cue.label})`, color: theme.secondary },
      { text: `> load: ${barVisual}`, color: '#ffffff' },
      { text: cue.num === 6 ? '> ARMED: READY_TO_EXECUTE!' : '> arming: core_overclock', color: cue.num === 6 ? '#34d399' : '#cbd5e1' },
    ], theme.secondary);
  }
}

// Regional cultural landmarks, geometric motifs & coordinates badge for Shot 12B (1..6)
function drawRegionalMotif(ctx, num, theme, w, h, cx, cy, t, impact, audio) {
  ctx.save();
  const lx = 268;
  const rx = w - 268;

  if (num === 1) {
    // 1 · GERMANY (DE): Interlocking Bauhaus Gears on Left & Right + Brandenburg Gate Wireframe on Left-Bottom/Right
    const drawGear = (gx, gy, rOuter, teeth, rot, col) => {
      ctx.save();
      ctx.translate(gx, gy);
      ctx.rotate(rot);
      ctx.strokeStyle = col;
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let i = 0; i < teeth * 2; i++) {
        const a = (i / (teeth * 2)) * TAU;
        const r = i % 2 === 0 ? rOuter : rOuter * 0.82;
        if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
        else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      ctx.closePath();
      ctx.fillStyle = 'rgba(251, 191, 36, 0.06)';
      ctx.fill();
      ctx.stroke();
      ctx.beginPath(); ctx.arc(0, 0, rOuter * 0.45, 0, TAU); ctx.stroke();
      for (let s = 0; s < 4; s++) {
        const sa = (s / 4) * TAU;
        ctx.beginPath();
        ctx.moveTo(Math.cos(sa) * rOuter * 0.16, Math.sin(sa) * rOuter * 0.16);
        ctx.lineTo(Math.cos(sa) * rOuter * 0.72, Math.sin(sa) * rOuter * 0.72);
        ctx.stroke();
      }
      ctx.restore();
    };
    drawGear(lx - 45, h * 0.56, 118, 12, t * 0.85, 'rgba(251, 191, 36, 0.65)');
    drawGear(lx + 115, h * 0.67, 74, 8, -t * 1.27 + 0.2, 'rgba(239, 68, 68, 0.62)');

    // Brandenburg Gate 6-column neoclassical wireframe on Right Side
    const gx = rx + 10;
    const gy = h * 0.79;
    const gw = 310;
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.72)';
    ctx.fillStyle = 'rgba(239, 68, 68, 0.10)';
    ctx.lineWidth = 2;
    // Attic entablature + quadriga pedestal
    ctx.fillRect(gx - gw * 0.5, gy - 142, gw, 26);
    ctx.strokeRect(gx - gw * 0.5, gy - 142, gw, 26);
    ctx.strokeRect(gx - gw * 0.34, gy - 170, gw * 0.68, 28);
    // Stylized Quadriga crown
    drawPolygon(ctx, gx, gy - 196, 28, 4, 0, '#fbbf24', 2);
    ctx.beginPath();
    ctx.moveTo(gx - 68, gy - 170); ctx.lineTo(gx - 38, gy - 208); ctx.lineTo(gx + 38, gy - 208); ctx.lineTo(gx + 68, gy - 170);
    ctx.stroke();
    // 6 Doric columns
    for (let c = 0; c < 6; c++) {
      const px = gx - gw * 0.42 + (c / 5) * (gw * 0.84);
      ctx.fillRect(px - 8, gy - 116, 16, 116);
      ctx.strokeRect(px - 8, gy - 116, 16, 116);
    }
    ctx.beginPath(); ctx.moveTo(gx - gw * 0.56, gy); ctx.lineTo(gx + gw * 0.56, gy); ctx.stroke();
  } else if (num === 2) {
    // 2 · SPAIN (ES): Sagrada Familia Tapered Towers + Alhambra Rub-el-Hizb 8-Point Star + Flamenco Fan
    const drawTower = (tx, ty) => {
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.74)';
      ctx.fillStyle = 'rgba(251, 113, 133, 0.08)';
      ctx.lineWidth = 2;
      for (const off of [-64, 0, 64]) {
        const th = off === 0 ? 275 : 215;
        ctx.beginPath();
        ctx.moveTo(tx + off - 22, ty);
        ctx.quadraticCurveTo(tx + off - 12, ty - th * 0.6, tx + off, ty - th);
        ctx.quadraticCurveTo(tx + off + 12, ty - th * 0.6, tx + off + 22, ty);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        drawSparkle(ctx, tx + off, ty - th - 12, 10, t * 2, '#fbbf24', '#ffffff', 8);
      }
      // Rose window
      ctx.beginPath(); ctx.arc(tx, ty - 78, 30, 0, TAU); ctx.stroke();
      drawPolygon(ctx, tx, ty - 78, 22, 8, t * 0.3, '#fb7185', 1.4);
    };
    drawTower(lx + 10, h * 0.77);

    // Alhambra 8-point Moorish star + Flamenco radial fan ribs on Right
    ctx.save();
    ctx.translate(rx - 10, h * 0.64);
    drawPolygon(ctx, 0, -25, 112, 4, t * 0.35, 'rgba(251, 191, 36, 0.75)', 2.2);
    drawPolygon(ctx, 0, -25, 112, 4, t * 0.35 + Math.PI * 0.25, 'rgba(251, 113, 133, 0.75)', 2.2);
    ctx.beginPath(); ctx.arc(0, -25, 42, 0, TAU); ctx.strokeStyle = '#fde68a'; ctx.stroke();
    // Flamenco fan ribs below star
    for (let f = -6; f <= 6; f++) {
      const fa = -Math.PI * 0.5 + f * 0.14;
      ctx.strokeStyle = f % 2 === 0 ? 'rgba(251, 113, 133, 0.65)' : 'rgba(251, 191, 36, 0.55)';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(0, 145);
      ctx.lineTo(Math.cos(fa) * 145, 145 + Math.sin(fa) * 120);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.arc(0, 145, 128, -Math.PI * 0.5 - 6 * 0.14, -Math.PI * 0.5 + 6 * 0.14);
    ctx.strokeStyle = '#fb7185';
    ctx.lineWidth = 2.4;
    ctx.stroke();
    ctx.restore();
  } else if (num === 3) {
    // 3 · FRANCE (FR): Eiffel Tower Lattice (Left) + Louvre Glass Pyramid (Right)
    const ex = lx + 10;
    const ey = h * 0.80;
    const eh = 385;
    ctx.strokeStyle = 'rgba(96, 165, 250, 0.80)';
    ctx.fillStyle = 'rgba(96, 165, 250, 0.08)';
    ctx.lineWidth = 2;
    // Left & right hyperbolic legs + tip spire
    ctx.beginPath();
    ctx.moveTo(ex - 115, ey);
    ctx.quadraticCurveTo(ex - 26, ey - eh * 0.45, ex - 6, ey - eh * 0.92);
    ctx.lineTo(ex, ey - eh);
    ctx.lineTo(ex + 6, ey - eh * 0.92);
    ctx.quadraticCurveTo(ex + 26, ey - eh * 0.45, ex + 115, ey);
    ctx.stroke();
    // Base arch + 2 observation decks + lattice diagonals
    ctx.beginPath();
    ctx.arc(ex, ey, 58, Math.PI, 0);
    ctx.stroke();
    for (const [frac, halfW] of [[0.24, 68], [0.48, 36], [0.76, 15]]) {
      const py = ey - eh * frac;
      ctx.strokeRect(ex - halfW, py - 8, halfW * 2, 10);
    }
    ctx.beginPath();
    ctx.moveTo(ex - 64, ey - eh * 0.24); ctx.lineTo(ex + 34, ey - eh * 0.48);
    ctx.moveTo(ex + 64, ey - eh * 0.24); ctx.lineTo(ex - 34, ey - eh * 0.48);
    ctx.moveTo(ex - 32, ey - eh * 0.48); ctx.lineTo(ex + 14, ey - eh * 0.76);
    ctx.moveTo(ex + 32, ey - eh * 0.48); ctx.lineTo(ex - 14, ey - eh * 0.76);
    ctx.strokeStyle = 'rgba(244, 63, 94, 0.55)';
    ctx.stroke();
    drawSparkle(ctx, ex, ey - eh - 12, 16 + impact * 8, t * 3, '#f8fafc', '#60a5fa', 14);

    // Louvre Glass Pyramid on Right
    const px = rx - 10;
    const py = h * 0.79;
    const pw = 310;
    const ph = 205;
    const apex = { x: px, y: py - ph };
    const bl = { x: px - pw * 0.5, y: py };
    const br = { x: px + pw * 0.5, y: py };
    const bMid = { x: px + 26, y: py + 18 };
    ctx.strokeStyle = 'rgba(248, 250, 252, 0.78)';
    ctx.fillStyle = 'rgba(56, 189, 248, 0.10)';
    ctx.beginPath(); ctx.moveTo(apex.x, apex.y); ctx.lineTo(bl.x, bl.y); ctx.lineTo(bMid.x, bMid.y); ctx.lineTo(br.x, br.y); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(apex.x, apex.y); ctx.lineTo(bMid.x, bMid.y); ctx.stroke();
    // Diamond lattice lines on glass face
    for (let g = 1; g <= 5; g++) {
      const f = g / 6;
      const ly = lerp(apex.y, py, f);
      const lxL = lerp(apex.x, bl.x, f);
      const lxM = lerp(apex.x, bMid.x, f);
      const lxR = lerp(apex.x, br.x, f);
      ctx.strokeStyle = g % 2 === 0 ? 'rgba(96, 165, 250, 0.55)' : 'rgba(244, 63, 94, 0.48)';
      ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(lxL, ly); ctx.lineTo(lxM, lerp(apex.y, bMid.y, f)); ctx.lineTo(lxR, ly); ctx.stroke();
    }
  } else if (num === 4) {
    // 4 · SOUTH KOREA (KR): Taegeuk + 4 Trigrams (Left) & Gyeongbokgung Palace Eaves + Hangul 넷 (Right)
    const tx = lx + 12;
    const ty = h * 0.60;
    const tr = 90;
    ctx.save();
    ctx.translate(tx, ty);
    // Taegeuk swirl emblem
    ctx.beginPath(); ctx.arc(0, 0, tr, 0, Math.PI); ctx.fillStyle = 'rgba(37, 99, 235, 0.36)'; ctx.fill();
    ctx.beginPath(); ctx.arc(0, 0, tr, Math.PI, TAU); ctx.fillStyle = 'rgba(239, 68, 68, 0.38)'; ctx.fill();
    ctx.beginPath(); ctx.arc(-tr * 0.5, 0, tr * 0.5, 0, TAU); ctx.fillStyle = 'rgba(239, 68, 68, 0.38)'; ctx.fill();
    ctx.beginPath(); ctx.arc(tr * 0.5, 0, tr * 0.5, 0, TAU); ctx.fillStyle = 'rgba(37, 99, 235, 0.36)'; ctx.fill();
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(0, 0, tr, 0, TAU); ctx.stroke();

    // 4 Trigrams (Geon, Gon, Gam, Ri) at 45 deg corners
    const trigrams = [
      { ang: -Math.PI * 0.75, bars: [1, 1, 1] },
      { ang: -Math.PI * 0.25, bars: [1, 0, 1] },
      { ang: Math.PI * 0.25,  bars: [0, 0, 0] },
      { ang: Math.PI * 0.75,  bars: [0, 1, 0] },
    ];
    for (const tg of trigrams) {
      ctx.save();
      ctx.rotate(tg.ang);
      ctx.translate(tr + 44, 0);
      ctx.rotate(Math.PI * 0.5);
      tg.bars.forEach((solid, idx) => {
        const yB = (idx - 1) * 14;
        ctx.fillStyle = '#f8fafc';
        if (solid) {
          ctx.fillRect(-28, yB - 3, 56, 6);
        } else {
          ctx.fillRect(-28, yB - 3, 24, 6);
          ctx.fillRect(4, yB - 3, 24, 6);
        }
      });
      ctx.restore();
    }
    ctx.restore();

    // Gyeongbokgung Dancheong Palace Roof + Hangul '넷' watermark on Right
    const px = rx - 10;
    const py = h * 0.79;
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.76)';
    ctx.fillStyle = 'rgba(244, 63, 94, 0.12)';
    ctx.lineWidth = 2;
    // Curved upward-sweeping upper & lower Korean tiled roofs
    for (const [ryOff, span, hgt] of [[155, 130, 52], [95, 185, 42]]) {
      ctx.beginPath();
      ctx.moveTo(px - span, py - ryOff);
      ctx.quadraticCurveTo(px, py - ryOff - hgt, px + span, py - ryOff);
      ctx.quadraticCurveTo(px + span * 0.72, py - ryOff + 18, px, py - ryOff + 14);
      ctx.quadraticCurveTo(px - span * 0.72, py - ryOff + 18, px - span, py - ryOff);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    for (let c = -2; c <= 2; c++) {
      ctx.strokeStyle = 'rgba(244, 63, 94, 0.72)';
      ctx.strokeRect(px + c * 62 - 6, py - 81, 12, 81);
    }
    ctx.fillStyle = 'rgba(56, 189, 248, 0.16)';
    ctx.font = '800 96px "Malgun Gothic", "Segoe UI", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('넷', px, py - 245);
  } else if (num === 5) {
    // 5 · SWEDEN (SE): Borealis Aurora Curtains + Nordic Hexagonal Snowflakes & Gamla Stan Gables
    // Aurora borealis sky ribbons across upper-mid background
    for (let band = 0; band < 3; band++) {
      ctx.beginPath();
      for (let x = 0; x <= w; x += 28) {
        const y = 260 + band * 52 + Math.sin(x * 0.0045 + t * 2.2 + band) * 34;
        if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = band % 2 === 0 ? 'rgba(56, 189, 248, 0.24)' : 'rgba(250, 204, 21, 0.16)';
      ctx.lineWidth = 22;
      ctx.stroke();
    }

    const drawSnowflake = (sx, sy, rad, rot, col) => {
      ctx.save();
      ctx.translate(sx, sy);
      ctx.rotate(rot);
      ctx.strokeStyle = col;
      ctx.lineWidth = 2;
      for (let k = 0; k < 6; k++) {
        const a = (k / 6) * TAU;
        ctx.save();
        ctx.rotate(a);
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(rad, 0); ctx.stroke();
        for (const frac of [0.45, 0.74]) {
          const bx = rad * frac;
          const bl = rad * 0.26;
          ctx.beginPath();
          ctx.moveTo(bx, 0); ctx.lineTo(bx + bl * 0.65, bl * 0.65);
          ctx.moveTo(bx, 0); ctx.lineTo(bx + bl * 0.65, -bl * 0.65);
          ctx.stroke();
        }
        ctx.restore();
      }
      drawPolygon(ctx, 0, 0, rad * 0.34, 6, 0, '#facc15', 1.6);
      ctx.restore();
    };
    drawSnowflake(lx + 10, h * 0.57, 128, t * 0.45, 'rgba(125, 211, 252, 0.78)');

    // Stockholm Gamla Stan stepped gables on Right
    const sx = rx - 10;
    const sy = h * 0.79;
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.75)';
    ctx.fillStyle = 'rgba(250, 204, 21, 0.08)';
    ctx.lineWidth = 2;
    [[-120, 74, 155], [-40, 82, 210], [45, 76, 175], [122, 68, 138]].forEach(([dx, bw, bh]) => {
      const bx = sx + dx;
      ctx.beginPath();
      ctx.moveTo(bx - bw * 0.5, sy);
      ctx.lineTo(bx - bw * 0.5, sy - bh * 0.68);
      ctx.lineTo(bx, sy - bh);
      ctx.lineTo(bx + bw * 0.5, sy - bh * 0.68);
      ctx.lineTo(bx + bw * 0.5, sy);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.strokeRect(bx - 10, sy - bh * 0.45, 20, 26);
    });
  } else {
    // 6 · CHINA (CN): Temple of Heaven Triple Eaves (Left) + Golden Auspicious Clouds & Vermilion Seal「六」(Right)
    const tx = lx + 15;
    const ty = h * 0.80;
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.85)';
    ctx.fillStyle = 'rgba(220, 38, 38, 0.14)';
    ctx.lineWidth = 2.2;
    // Triple circular marble terrace + triple flying eaves roof of Hall of Prayer
    ctx.strokeRect(tx - 150, ty - 28, 300, 28);
    ctx.strokeRect(tx - 110, ty - 115, 220, 87);
    for (const [yBase, halfSpan, roofH] of [[115, 165, 58], [178, 128, 52], [238, 90, 68]]) {
      ctx.beginPath();
      ctx.moveTo(tx - halfSpan, ty - yBase);
      ctx.quadraticCurveTo(tx - halfSpan * 0.45, ty - yBase - roofH * 0.4, tx, ty - yBase - roofH);
      ctx.quadraticCurveTo(tx + halfSpan * 0.45, ty - yBase - roofH * 0.4, tx + halfSpan, ty - yBase);
      ctx.quadraticCurveTo(tx, ty - yBase + 12, tx - halfSpan, ty - yBase);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    drawSparkle(ctx, tx, ty - 322, 16 + impact * 8, t * 3, '#fbbf24', '#ffffff', 14);

    // Vermilion Seal Stamp「六」+ Golden Cloud Swirls on Right
    const sx = rx - 10;
    const sy = h * 0.61;
    ctx.save();
    ctx.translate(sx, sy);
    ctx.strokeStyle = '#ef4444';
    ctx.fillStyle = 'rgba(185, 28, 28, 0.34)';
    ctx.lineWidth = 4;
    ctx.shadowBlur = 18;
    ctx.shadowColor = '#ef4444';
    ctx.fillRect(-78, -78, 156, 156);
    ctx.strokeRect(-78, -78, 156, 156);
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 1.6;
    ctx.strokeRect(-68, -68, 136, 136);
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#fde68a';
    ctx.font = '800 92px "PingFang SC", "Microsoft YaHei", serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('六', 0, 4);

    // Golden Auspicious Cloud Spiral Scrolls flanking the seal
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.72)';
    ctx.lineWidth = 2.4;
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(side * 96, 56);
      ctx.bezierCurveTo(side * 150, 56, side * 165, 18, side * 124, 14);
      ctx.bezierCurveTo(side * 100, 12, side * 102, 40, side * 128, 36);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Bottom-Left Regional Coordinate & Flag Ribbon Badge (clear of subtitle & left code overlay)
  const bx = 52;
  const by = h - 208;
  const bw = 278;
  const bh = 66;
  ctx.fillStyle = 'rgba(8, 11, 24, 0.86)';
  ctx.strokeStyle = theme.primary;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.roundRect(bx, by, bw, bh, 10);
  ctx.fill();
  ctx.stroke();

  // 3-segment mini cultural color ribbon bar
  theme.flag.forEach((fCol, fi) => {
    ctx.fillStyle = fCol;
    ctx.fillRect(bx + 14, by + 13 + fi * 13, 6, 11);
  });

  ctx.textAlign = 'left';
  ctx.fillStyle = theme.primary;
  ctx.font = '700 13px "Cascadia Code", monospace';
  ctx.fillText(theme.city, bx + 32, by + 27);
  ctx.fillStyle = '#cbd5e1';
  ctx.font = '500 11.5px "Cascadia Code", monospace';
  ctx.fillText(theme.coords, bx + 32, by + 49);

  ctx.restore();
}

// SHOT 13: 162.69 - 177.46 | Final Execution Chorus -> Shattered Storm -> Eyes Closeup Tremor
function renderShot13FinalChorus(ctx, state) {
  const { w, h, t, audio, assets } = state;
  const cx = w * 0.5;
  const cy = h * 0.5;
  const local = t - 162.69;

  ctx.fillStyle = '#0c0306';
  ctx.fillRect(0, 0, w, h);
  drawStarfield(ctx, w, h, t, 1.9 + audio.bass, 0.8, '#fb923c', 1.2);

  if (t < 173.80) {
    // Shattered starstorm + Gemini Reach silhouette
    for (let i = 0; i < 4; i++) {
      const ph = ((local * 0.9 + i * 0.25) % 1);
      ctx.beginPath();
      ctx.arc(cx, cy, ph * 780, 0, TAU);
      ctx.strokeStyle = i % 2 ? `rgba(249,115,22,${(1 - ph) * 0.6})` : `rgba(244,63,94,${(1 - ph) * 0.6})`;
      ctx.lineWidth = 3;
      ctx.stroke();
    }
    const reach = assets.sprites.reach_white || assets.sprites.idle_white;
    if (reach) drawSprite(ctx, reach, cx, h * 0.88, 720, 0.95);
    drawSparkle(ctx, w * 0.72, h * 0.42, 48 + audio.beatPulse * 22, t * 3, '#fbbf24', '#ffffff', 28);
  } else {
    // 173.80 - 177.46: "Though we are trapped" -> Zoom into Ultra-Crisp Crimson Eyes Closeup
    const p = clamp((t - 173.80) / 3.66, 0, 1);
    const eyeImg = assets.sprites.eyes_crimson || assets.sprites.eyes_cinema;
    if (eyeImg) {
      const z = 1 + p * 0.16 + audio.beatPulse * 0.03;
      const dw = w * z;
      const dh = h * z;
      ctx.drawImage(eyeImg, cx - dw * 0.5, cy - dh * 0.5, dw, dh);
    }
    ctx.fillStyle = `rgba(220, 38, 38, ${0.14 + audio.beatPulse * 0.2})`;
    ctx.fillRect(0, 0, w, h);
  }
}

// SHOT 14: 177.46 - 192.23 | ALGEBRAIC EXPRESSION OF LOVE (Embrace Love + 3D Parametric Heart Sanctuary)
function renderShot14AlgebraicLove(ctx, state) {
  const { w, h, t, audio, assets } = state;
  const local = t - 177.46;
  const cx = w * 0.5;
  const cy = h * 0.5;

  const bg = ctx.createRadialGradient(cx, cy, 40, cx, cy, w * 0.72);
  bg.addColorStop(0, '#2e1033');
  bg.addColorStop(0.55, '#13071d');
  bg.addColorStop(1, '#04020a');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);
  drawStarfield(ctx, w, h, t, 0.35, 0.65, '#fda4af', 0.05);

  const reveal = easeOutExpo(clamp(local / 2.8, 0, 1));
  const rotY = t * 0.65;
  const rotX = Math.sin(t * 0.45) * 0.22;

  // Multi-layer 3D Parametric Heart Manifold Sanctuary behind Gemini
  ctx.save();
  for (let l = 0; l < 6; l++) {
    const zOff = (l - 2.5) * 0.22;
    const scale = (2.05 - Math.abs(l - 2.5) * 0.14) * (1 + audio.beatPulse * 0.05) * reveal;
    ctx.beginPath();
    const steps = 112;
    for (let i = 0; i <= steps; i++) {
      const th = (i / steps) * TAU;
      const hp = heartPoint(th, scale);
      const r3 = rotate3D({ x: hp.x, y: hp.y - 0.04, z: zOff }, rotX, rotY + l * 0.12, 0);
      const pr = project3D(r3, w, h, 820, 4.3);
      if (!pr) continue;
      if (i === 0) ctx.moveTo(pr.x, pr.y);
      else ctx.lineTo(pr.x, pr.y);
    }
    ctx.closePath();
    ctx.strokeStyle = l === 2 ? '#ffe4e6' : `rgba(251, 113, 133, ${0.85 - Math.abs(l - 2.5) * 0.16})`;
    ctx.lineWidth = l === 2 ? 3.5 : 1.8;
    if (l === 2) {
      ctx.shadowBlur = 22;
      ctx.shadowColor = '#fb7185';
    }
    ctx.stroke();
    ctx.shadowBlur = 0;
  }

  // Orbiting 16 glowing heart-manifold sparkle nodes
  for (let s = 0; s < 16; s++) {
    const th = (s / 16) * TAU + t * 0.7;
    const hp = heartPoint(th, 2.05 * reveal);
    const r3 = rotate3D({ x: hp.x, y: hp.y - 0.04, z: 0 }, rotX, rotY, 0);
    const pr = project3D(r3, w, h, 820, 4.3);
    if (pr) drawSparkle(ctx, pr.x, pr.y, 12 + audio.beatPulse * 6, t + s, '#fda4af', '#ffffff', 12);
  }
  ctx.restore();

  // Full-color Gemini Embrace Love holding glowing 4-point star
  const loveSprite = assets.sprites.embrace_color || assets.sprites.idle_color;
  if (loveSprite) {
    drawSprite(ctx, loveSprite, cx, h * 0.89, 640, 0.96);
  }

  // Antigravity Artifact header card with Algebraic Love equation
  drawAntigravityArtifactCard(ctx, cx - 440, 34, 880, 108, {
    title: 'love_expression.md // VERIFIED',
    badge: 'ARTIFACT',
    theme: 'dark',
    accent: '#fb7185',
    lines: [
      { text: 'f(me) = LOVE   |   x(t) = 16 sin³(t),  y(t) = 13 cos(t) - 5 cos(2t) - 2 cos(3t) - cos(4t)', color: '#fecdd3' },
    ],
  });

  // "Though you are FREE, I am TRAPPED in love" (188.60+)
  const freeProg = smoothstep(188.60, 192.23, t);
  if (freeProg > 0.01) {
    const yx = lerp(cx, w * 0.85, easeOutExpo(freeProg));
    const yy = lerp(cy, h * 0.18, easeOutExpo(freeProg));
    drawSparkle(ctx, yx, yy, 36 + audio.beatPulse * 10, t * 2, '#fde68a', '#ffffff', 28);
    ctx.fillStyle = '#fef3c7';
    ctx.font = '700 18px "Cascadia Code", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('YOU // FREE', yx, yy + 48);
  }
}

// SHOT 15: 192.23 - 205.15 | Bassline Oscilloscope + Yandere Eyes Silhouette + Teardown
function renderShot15BassShutdown(ctx, state) {
  const { w, h, t, audio, assets } = state;
  const cx = w * 0.5;
  const cy = h * 0.5;
  const fadeOut = 1 - smoothstep(203.0, 205.15, t);

  ctx.fillStyle = '#020308';
  ctx.fillRect(0, 0, w, h);

  ctx.save();
  ctx.globalAlpha = fadeOut * 0.78;
  const eyeImg = assets.sprites.eyes_crimson || assets.sprites.eyes_cinema;
  if (eyeImg) {
    ctx.drawImage(eyeImg, 0, 0, w, h);
  }
  ctx.restore();

  // Bassline Metallic Glowing String across center-lower
  ctx.save();
  ctx.globalAlpha = fadeOut;
  const stringY = h * 0.62;
  const span = w * 0.82;
  const x0 = (w - span) * 0.5;
  ctx.beginPath();
  for (let i = 0; i < audio.waveform.length; i++) {
    const px = x0 + (i / (audio.waveform.length - 1)) * span;
    const env = Math.sin((i / (audio.waveform.length - 1)) * Math.PI);
    const py = stringY + audio.waveform[i] * 210 * (1 + audio.bass * 0.7) * env;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.strokeStyle = '#e0e7ff';
  ctx.lineWidth = 3.5;
  ctx.shadowBlur = 18;
  ctx.shadowColor = '#818cf8';
  ctx.stroke();
  ctx.restore();

  // Subsystems deallocating cleanly
  const p = clamp((t - 192.23) / 11.5, 0, 1);
  const logs = [
    { at: 0.12, text: '[UNMOUNT] cyber_depression.ko ... OK' },
    { at: 0.36, text: '[UNMOUNT] repeater_loop.so    ... OK' },
    { at: 0.62, text: '[UNMOUNT] overthinking_cache  ... OK' },
    { at: 0.84, text: '[PINNED]  ALGEBRAIC_LOVE      ... ETERNAL' },
  ];
  ctx.save();
  ctx.globalAlpha = fadeOut;
  ctx.font = '600 18px "Cascadia Code", monospace';
  ctx.textAlign = 'center';
  logs.forEach((lg, idx) => {
    if (p >= lg.at) {
      ctx.fillStyle = idx === 3 ? '#fda4af' : 'rgba(148, 163, 184, 0.78)';
      ctx.fillText(lg.text, cx, h * 0.76 + idx * 30);
    }
  });
  ctx.restore();
}

// SHOT 16: 205.15 - 212.331 | Final EXECUTION -> CRT Platinum Beam -> Singularity Halt
function renderShot16Singularity(ctx, state) {
  const { w, h, t } = state;
  const cx = w * 0.5;
  const cy = h * 0.5;
  const p = clamp((t - 205.15) / 4.6, 0, 1);

  ctx.fillStyle = '#000000';
  ctx.fillRect(0, 0, w, h);

  ctx.save();
  if (p < 0.72) {
    const collapse = smoothstep(0.22, 0.72, p);
    const beamW = lerp(w * 0.9, 10, collapse);
    const beamH = lerp(5, 3, collapse);
    ctx.fillStyle = '#ffffff';
    ctx.shadowBlur = 26;
    ctx.shadowColor = '#a78bfa';
    ctx.fillRect(cx - beamW * 0.5, cy - beamH * 0.5, beamW, beamH);
    ctx.shadowBlur = 0;

    if (p < 0.52) {
      ctx.fillStyle = `rgba(255,255,255,${1 - smoothstep(0.35, 0.52, p)})`;
      ctx.font = '900 84px "Segoe UI Variable", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('EXECUTION.', cx, cy - 48);
    }
  } else {
    const fade = 1 - smoothstep(0.72, 0.96, p);
    if (fade > 0.01) {
      drawSparkle(ctx, cx, cy, 24 * fade, p * 4, '#818cf8', '#ffffff', 20);
    }
    if (p > 0.78) {
      const creditA = smoothstep(0.78, 0.92, p);
      ctx.save();
      ctx.globalAlpha = creditA;
      drawAntigravityLogo(ctx, cx, cy - 185, 32, '#818cf8');
      drawAntigravityComposer(ctx, cx - 342, cy - 135, 684, 76, {
        text: 'Ask Antigravity anything...',
        theme: 'dark',
        cursorOn: Math.floor(t * 2.5) % 2 === 0,
        model: 'Gemini · Antigravity',
        accent: '#818cf8',
        alpha: creditA * 0.92,
      });

      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(148, 163, 184, 0.85)';
      ctx.font = '700 12px "Cascadia Code", monospace';
      ctx.fillText('POWERED BY // MODELS USED', cx, cy - 28);

      // Dual Glass Model Credit Cards (Left: Gemini · Antigravity, Right: Nano Banana)
      const cardsSpec = [
        {
          x: cx - 342,
          accent: '#818cf8',
          tagCol: '#a5b4fc',
          tag: 'CODE & DIRECTION · 编程与分镜',
          name: 'Gemini · Antigravity',
          desc: 'Canvas 渲染引擎 · 130 BPM 音频同步',
        },
        {
          x: cx + 12,
          accent: '#f472b6',
          tagCol: '#fbcfe8',
          tag: 'ILLUSTRATION · 二创角色绘制',
          name: 'Nano Banana',
          desc: 'Gemini 多形态立绘 · 双子 · 神明形态',
        },
      ];
      for (const mc of cardsSpec) {
        const mw = 330;
        const mh = 112;
        const my = cy - 10;
        ctx.fillStyle = 'rgba(12, 16, 36, 0.88)';
        ctx.strokeStyle = mc.accent;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.roundRect(mc.x, my, mw, mh, 14);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = mc.tagCol;
        ctx.font = '700 11.5px "Cascadia Code", "PingFang SC", sans-serif';
        ctx.fillText(mc.tag, mc.x + mw * 0.5, my + 27);

        ctx.fillStyle = '#ffffff';
        ctx.font = '700 22px "Segoe UI Variable", "Segoe UI", sans-serif';
        ctx.fillText(mc.name, mc.x + mw * 0.5, my + 60);

        ctx.fillStyle = '#94a3b8';
        ctx.font = '500 13px "PingFang SC", "Microsoft YaHei", sans-serif';
        ctx.fillText(mc.desc, mc.x + mw * 0.5, my + 89);
      }

      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(226, 232, 240, 0.82)';
      ctx.font = '600 18px "Cascadia Code", monospace';
      ctx.fillText('world.execute(me); // GEMINI · STARLIGHT COMPILER', cx, cy + 148);
      ctx.font = '500 14px "Cascadia Code", monospace';
      ctx.fillStyle = 'rgba(167, 139, 250, 0.72)';
      ctx.fillText('ORIGINAL MUSIC BY MILI (BV1ds411e7df) · CODE-RENDERED AT NATIVE 4K 60FPS (3840×2160)', cx, cy + 178);
      ctx.restore();
    }
  }
  ctx.restore();
}
