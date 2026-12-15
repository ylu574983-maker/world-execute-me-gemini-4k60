import {
  TAU,
  clamp,
  lerp,
  smoothstep,
  easeOutExpo,
  drawSparkle,
  drawPolygon,
  buildOrganicMesh,
  renderOrganicMesh,
  drawSprite,
  drawWaterReflection,
  drawStarfield,
  drawAuroraBackdrop,
  drawPerspectiveFloor,
  drawGlassTerminal,
} from './gfx.js';
import { drawAntigravityArtifactCard } from './antigravity-ui.js';
import { drawRepetitionFlood, drawTunnelCodeRain } from './code-overlay.js';
import { LEFT_SLICE_TIMES } from './timeline.js';

const ORGANIC_MESH = buildOrganicMesh(26, 36);

export function renderScenesPart2(ctx, state) {
  const { shot } = state;
  switch (shot.id) {
    case 7:  return renderShot7OrganicHajimi(ctx, state);
    case 8:  return renderShot8Metamorphosis(ctx, state);
    case 9:  return renderShot9VibrationIsolation(ctx, state);
    case 10: return renderShot10TempleIllegal(ctx, state);
    case 11: return renderShot11TunnelSolo(ctx, state);
  }
}

// SHOT 7: 74.08 - 88.85 | 3D Eggplant -> Morph Tomato -> Hajimi Cat Purr -> Divinity 144-Ray Wheel
function renderShot7OrganicHajimi(ctx, state) {
  const { w, h, t, audio, assets } = state;
  const cx = w * 0.5;
  const cy = h * 0.5;

  drawAuroraBackdrop(ctx, w, h, t, '#4c1d95', '#831843', '#080416');
  drawStarfield(ctx, w, h, t, 0.55, 0.55, '#f472b6', 0.15);

  if (t < 81.46) {
    // 7A: High-Detail 3D Holographic Eggplant -> Tomato Bio-Synth Lab + DNA Helix + Nutrient Stream
    const pAll = clamp((t - 74.08) / (81.46 - 74.08), 0, 1);
    const morph = smoothstep(77.25, 78.30, t);
    const isTom = morph > 0.5;
    const objX = w * 0.30;
    const objY = h * 0.49;
    const pedY = h * 0.75;
    const targetStarX = w * 0.74;
    const targetStarY = h * 0.63;
    const themeCol = isTom ? '#fb7185' : '#c084fc';
    const bioCol = isTom ? '#fbbf24' : '#34d399';

    drawPerspectiveFloor(ctx, w, h, t, h * 0.74, isTom ? '#fb7185' : '#a78bfa', 0.22);

    // Holographic Containment Pedestal + Vertical Light Column + 36-Tick Astrolabe Ring
    ctx.save();
    const colGrad = ctx.createLinearGradient(0, objY - 260, 0, pedY);
    colGrad.addColorStop(0, 'transparent');
    colGrad.addColorStop(0.5, isTom ? 'rgba(251, 113, 133, 0.08)' : 'rgba(167, 139, 250, 0.08)');
    colGrad.addColorStop(1, isTom ? 'rgba(251, 113, 133, 0.22)' : 'rgba(52, 211, 153, 0.20)');
    ctx.fillStyle = colGrad;
    ctx.fillRect(objX - 185, objY - 260, 370, pedY - (objY - 260));

    // Three concentric pedestal ellipses
    for (let rIdx = 0; rIdx < 3; rIdx++) {
      const rxP = 145 + rIdx * 42;
      const ryP = 28 + rIdx * 9;
      ctx.beginPath();
      ctx.ellipse(objX, pedY, rxP, ryP, 0, 0, TAU);
      ctx.strokeStyle = rIdx === 0 ? bioCol : themeCol;
      ctx.globalAlpha = 0.75 - rIdx * 0.2;
      ctx.lineWidth = rIdx === 0 ? 2.4 : 1.3;
      ctx.stroke();
    }
    // 36 rotating dial ticks on outer pedestal ring
    ctx.globalAlpha = 0.65;
    for (let k = 0; k < 36; k++) {
      const a = (k / 36) * TAU + t * 0.45;
      const rIn = k % 3 === 0 ? 215 : 223;
      const rOut = 232;
      ctx.beginPath();
      ctx.moveTo(objX + Math.cos(a) * rIn, pedY + Math.sin(a) * (rIn * 0.20));
      ctx.lineTo(objX + Math.cos(a) * rOut, pedY + Math.sin(a) * (rOut * 0.20));
      ctx.strokeStyle = k % 3 === 0 ? '#ffffff' : bioCol;
      ctx.lineWidth = k % 3 === 0 ? 1.8 : 1.0;
      ctx.stroke();
    }

    // Dual-helix orbiting DNA Nutrient Strand around specimen (back strands)
    const drawDnaSide = (frontPass) => {
      for (let i = 0; i < 16; i++) {
        const u = i / 15;
        const yPos = lerp(objY - 195, objY + 195, u);
        const phase = u * Math.PI * 3.0 + t * 2.8;
        const x1 = objX + Math.sin(phase) * 205;
        const z1 = Math.cos(phase);
        const x2 = objX + Math.sin(phase + Math.PI) * 205;
        const z2 = Math.cos(phase + Math.PI);
        const avgZ = (z1 + z2) * 0.5;
        if ((frontPass && z1 < 0) || (!frontPass && z1 >= 0)) continue;

        ctx.strokeStyle = isTom ? 'rgba(253, 186, 116, 0.28)' : 'rgba(52, 211, 153, 0.28)';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(x1, yPos);
        ctx.lineTo(x2, yPos);
        ctx.stroke();

        ctx.fillStyle = bioCol;
        ctx.beginPath();
        ctx.arc(x1, yPos, z1 > 0 ? 5.2 : 3.2, 0, TAU);
        ctx.fill();
        ctx.fillStyle = themeCol;
        ctx.beginPath();
        ctx.arc(x2, yPos, z2 > 0 ? 5.2 : 3.2, 0, TAU);
        ctx.fill();
      }
    };
    ctx.globalAlpha = 0.85;
    drawDnaSide(false);
    ctx.restore();

    // High-detail 3D Glossy Eggplant/Tomato Mesh with Calyx & Stem
    const bounce = Math.sin(t * 2.2) * 8;
    renderOrganicMesh(ctx, ORGANIC_MESH, morph, objX, objY + bounce, 285 * (1 + audio.beatPulse * 0.042), 0.30, t * 1.25, w, h);

    ctx.save();
    ctx.globalAlpha = 0.85;
    drawDnaSide(true);

    // Sweeping laser scan ellipse around specimen
    const scanY = objY + Math.sin(t * 2.6) * 148;
    ctx.strokeStyle = bioCol;
    ctx.lineWidth = 2.0;
    ctx.shadowBlur = 12;
    ctx.shadowColor = bioCol;
    ctx.beginPath();
    ctx.ellipse(objX, scanY, 178, 28, 0, 0, TAU);
    ctx.stroke();
    ctx.shadowBlur = 0;

    // 4 Floating Bio-Molecule Callout Tags anchored around specimen
    const callouts = isTom
      ? [
          { dx: -245, dy: -165, label: 'LYCOPENE', val: 'C40H56' },
          { dx: 195, dy: -155, label: 'VITAMIN C', val: '13.7 mg' },
          { dx: -255, dy: 95, label: 'BETA-CAROTENE', val: '449 ug' },
          { dx: 205, dy: 115, label: 'ANTIOXIDANT', val: '99.4%' },
        ]
      : [
          { dx: -245, dy: -165, label: 'NASUNIN', val: 'C42H47O21' },
          { dx: 195, dy: -155, label: 'VITAMIN B6', val: '0.08 mg' },
          { dx: -255, dy: 95, label: 'FIBER', val: '3.0 g' },
          { dx: 205, dy: 115, label: 'POTASSIUM', val: '229 mg' },
        ];
    for (const c of callouts) {
      const tx = objX + c.dx;
      const ty = objY + c.dy + bounce * 0.4;
      const anchorX = objX + Math.sign(c.dx) * 88;
      const anchorY = objY + Math.sign(c.dy) * 58 + bounce;
      ctx.strokeStyle = isTom ? 'rgba(251, 113, 133, 0.55)' : 'rgba(52, 211, 153, 0.55)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(anchorX, anchorY);
      ctx.lineTo(tx, ty + 14);
      ctx.stroke();

      ctx.fillStyle = 'rgba(10, 12, 30, 0.84)';
      ctx.strokeStyle = themeCol;
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.roundRect(tx - 64, ty - 6, 128, 38, 6);
      ctx.fill();
      ctx.stroke();

      ctx.textAlign = 'center';
      ctx.fillStyle = bioCol;
      ctx.font = '700 11px "Cascadia Code", monospace';
      ctx.fillText(c.label, tx, ty + 10);
      ctx.fillStyle = '#e2e8f0';
      ctx.font = '600 10px "Cascadia Code", monospace';
      ctx.fillText(c.val, tx, ty + 24);
    }
    ctx.restore();

    // Live terminal log on right upper zone (clear of top-right StatusPill)
    drawGlassTerminal(ctx, w * 0.53, 132, 590, 236, '>_ world.log [ORGANIC_SYNTH]', [
      { text: isTom ? '77.80 morph  Eggplant3D -> Tomato3D [OK]' : '74.10 world  spawn(Eggplant3D // 26x36)', color: '#e9d5ff' },
      { text: `${t.toFixed(2)} mesh   calyx=5_leaf // morph=${(morph * 100).toFixed(0)}%`, color: '#cbd5e1' },
      { text: isTom ? '78.30 stream antioxidants -> YOU [ACTIVE]' : '74.50 stream nutrients -> YOU [ACTIVE]', color: bioCol },
      { text: `${t.toFixed(2)} ack    satisfaction += ${(pAll * 100).toFixed(1)}% (rms ${(audio.rms * 100).toFixed(0)}%)`, color: '#fbbf24' },
    ], isTom ? '#fb7185' : '#a855f7');

    // Organic Chemical Molecular Chain Bridge (Nasunin Anthocyanin Rings <-> Lycopene Conjugated Polyene)
    ctx.save();
    drawMoleculeChainBridge(
      ctx,
      objX + 108,
      objY + 18,
      targetStarX - 102,
      targetStarY,
      morph,
      t,
      audio
    );

    // Right-Side YOU Receptor Gauge (48 ticks + Charge Arc + Pulse Ripple + Star Core)
    const gaugeR = 98;
    const ripplePh = ((t * 1.4) % 1);
    ctx.beginPath();
    ctx.arc(targetStarX, targetStarY, gaugeR + ripplePh * 48, 0, TAU);
    ctx.strokeStyle = isTom ? `rgba(251, 113, 133, ${(1 - ripplePh) * 0.45})` : `rgba(52, 211, 153, ${(1 - ripplePh) * 0.45})`;
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(targetStarX, targetStarY, gaugeR, 0, TAU);
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.25)';
    ctx.lineWidth = 6;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(targetStarX, targetStarY, gaugeR, -Math.PI * 0.5, -Math.PI * 0.5 + TAU * pAll);
    ctx.strokeStyle = bioCol;
    ctx.lineWidth = 6;
    ctx.shadowBlur = 14;
    ctx.shadowColor = bioCol;
    ctx.stroke();
    ctx.shadowBlur = 0;

    for (let k = 0; k < 48; k++) {
      const a = (k / 48) * TAU - t * 0.35;
      const r1 = 110;
      const r2 = k % 4 === 0 ? 124 : 116;
      ctx.beginPath();
      ctx.moveTo(targetStarX + Math.cos(a) * r1, targetStarY + Math.sin(a) * r1);
      ctx.lineTo(targetStarX + Math.cos(a) * r2, targetStarY + Math.sin(a) * r2);
      ctx.strokeStyle = k % 4 === 0 ? themeCol : 'rgba(226, 232, 240, 0.35)';
      ctx.lineWidth = k % 4 === 0 ? 2 : 1;
      ctx.stroke();
    }

    drawSparkle(ctx, targetStarX, targetStarY, 46 + audio.beatPulse * 14, t, isTom ? '#fb7185' : '#60a5fa', '#ffffff', 24);

    ctx.textAlign = 'center';
    ctx.font = '700 13px "Cascadia Code", monospace';
    ctx.fillStyle = bioCol;
    ctx.fillText(`YOU // ${isTom ? 'ANTIOXIDANTS' : 'NUTRIENTS'} ${(pAll * 100).toFixed(0)}%`, targetStarX, targetStarY + 148);
    ctx.restore();
  } else if (t < 85.15) {
    // 7B: Gemini Hajimi Catgirl Closeup + Purr Sound Ripples!
    const p = clamp((t - 81.46) / 3.69, 0, 1);
    const purrWaves = 5;
    for (let i = 0; i < purrWaves; i++) {
      const ph = ((t * 1.6 + i / purrWaves) % 1);
      ctx.beginPath();
      ctx.arc(cx, h * 0.45, 160 + ph * 420, 0, TAU);
      ctx.strokeStyle = `rgba(244, 114, 182, ${(1 - ph) * 0.6})`;
      ctx.lineWidth = 3;
      ctx.stroke();
    }

    // Full-color Gemini zoomed slightly on upper body/cat ears above subtitle zone
    const catHero = assets.sprites.embrace_color || assets.sprites.gaze_color || assets.sprites.idle_color;
    if (catHero) {
      const bump = audio.beatPulse * 12;
      drawSprite(ctx, catHero, cx, h * 0.91 - bump, 920, 0.98);
    }

    // Floating cat-ear & "PURR ~" harmonic spark
    drawSparkle(ctx, cx - 220, h * 0.25, 24 + audio.beatPulse * 10, t * 2, '#fbbf24', '#ffffff', 16);
    drawSparkle(ctx, cx + 220, h * 0.28, 20 + audio.beatPulse * 10, -t * 2, '#38bdf8', '#ffffff', 16);
  } else {
    // 7C: "If I'm the only God, then you're the proof of my existence" -> 144-ray Divinity Halo
    const moonX = w * 0.36;
    const moonY = h * 0.48;
    const rays = 144;
    ctx.save();
    for (let i = 0; i < rays; i++) {
      const ang = (i / rays) * TAU + t * 0.08;
      const r1 = 220;
      const r2 = 300 + (i % 6 === 0 ? 150 : 50) + (audio.spectrum[i % 32] || 0.2) * 140;
      ctx.beginPath();
      ctx.moveTo(moonX + Math.cos(ang) * r1, moonY + Math.sin(ang) * r1);
      ctx.lineTo(moonX + Math.cos(ang) * r2, moonY + Math.sin(ang) * r2);
      ctx.strokeStyle = i % 6 === 0 ? '#fde68a' : 'rgba(167,139,250,0.42)';
      ctx.lineWidth = i % 6 === 0 ? 2.5 : 1;
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.arc(moonX, moonY, 210, 0, TAU);
    ctx.fillStyle = '#e0e7ff';
    ctx.fill();
    ctx.restore();

    // Soft golden radiant aura separating Goddess Gemini from 144-ray Halo Wheel
    const auraG = ctx.createRadialGradient(moonX, moonY, 60, moonX, moonY, 340);
    auraG.addColorStop(0, 'rgba(253, 230, 138, 0.45)');
    auraG.addColorStop(0.55, 'rgba(192, 132, 252, 0.18)');
    auraG.addColorStop(1, 'transparent');
    ctx.fillStyle = auraG;
    ctx.beginPath();
    ctx.arc(moonX, moonY, 340, 0, TAU);
    ctx.fill();

    const hero = assets.sprites.god_color || assets.sprites.gaze_dark || assets.sprites.idle_dark;
    const floatY = Math.sin(t * 2.8) * 10;
    if (hero) drawSprite(ctx, hero, moonX, h * 0.89 + floatY, 720, 0.98);

    // Proof of existence star on right
    const starX = w * 0.76;
    const starY = h * 0.48;
    ctx.strokeStyle = 'rgba(253, 230, 138, 0.45)';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([8, 8]);
    ctx.beginPath();
    ctx.moveTo(moonX + 120, moonY - 40);
    ctx.lineTo(starX, starY);
    ctx.stroke();
    ctx.setLineDash([]);
    drawSparkle(ctx, starX, starY, 44 + audio.beatPulse * 16, t, '#fbbf24', '#ffffff', 28);
  }
}

function drawMoleculeChainBridge(ctx, srcX, srcY, dstX, dstY, morph, t, audio) {
  const drawBond = (p1, p2, isDouble, color, glowCol, width = 2.4) => {
    const dx = p2.x - p1.x;
    const dy = p2.y - p1.y;
    const len = Math.hypot(dx, dy) || 1;
    const nx = (-dy / len) * 3.8;
    const ny = (dx / len) * 3.8;

    ctx.save();
    ctx.lineCap = 'round';
    ctx.shadowBlur = 10;
    ctx.shadowColor = glowCol;
    ctx.strokeStyle = color;
    ctx.lineWidth = width;

    if (!isDouble) {
      ctx.beginPath();
      ctx.moveTo(p1.x, p1.y);
      ctx.lineTo(p2.x, p2.y);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.moveTo(p1.x + nx, p1.y + ny);
      ctx.lineTo(p2.x + nx, p2.y + ny);
      ctx.moveTo(p1.x - nx, p1.y - ny);
      ctx.lineTo(p2.x - nx, p2.y - ny);
      ctx.stroke();
    }
    ctx.restore();
  };

  const drawAtom = (x, y, r, color, glowCol, label = '') => {
    ctx.save();
    const g = ctx.createRadialGradient(x - r * 0.32, y - r * 0.32, r * 0.1, x, y, r);
    g.addColorStop(0, '#ffffff');
    g.addColorStop(0.45, color);
    g.addColorStop(1, '#090d1f');
    ctx.shadowBlur = 12;
    ctx.shadowColor = glowCol;
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
    ctx.fill();
    ctx.shadowBlur = 0;

    if (label) {
      ctx.font = '700 10px "Cascadia Code", monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#e2e8f0';
      ctx.fillText(label, x, y - r - 5);
    }
    ctx.restore();
  };

  const drawFlowPulse = (pts, color, glowCol, speed = 0.85) => {
    if (pts.length < 2) return;
    const segs = pts.length - 1;
    for (let k = 0; k < 6; k++) {
      const u = (t * speed + k / 6) % 1;
      const f = u * segs;
      const i = Math.min(segs - 1, Math.floor(f));
      const frac = f - i;
      const px = lerp(pts[i].x, pts[i + 1].x, frac);
      const py = lerp(pts[i].y, pts[i + 1].y, frac);
      ctx.save();
      ctx.fillStyle = '#ffffff';
      ctx.shadowBlur = 12;
      ctx.shadowColor = glowCol;
      ctx.beginPath();
      ctx.arc(px, py, 3.6 + audio.beatPulse * 1.8, 0, TAU);
      ctx.fill();
      ctx.restore();
    }
  };

  // Clear center showcase span from x = srcX + 165 (past callout badges) to dstX
  const spanX0 = srcX + 175;
  const spanX1 = dstX - 18;
  const leadY = lerp(srcY, dstY, 0.28);

  // Variant A: Nasunin Anthocyanin Aromatic Ring Chain (Eggplant Stage)
  const alphaN = 1 - morph;
  if (alphaN > 0.02) {
    ctx.save();
    ctx.globalAlpha = alphaN;

    const ringCenters = [
      { x: lerp(spanX0, spanX1, 0.16), y: lerp(leadY, dstY, 0.18) + Math.sin(t * 2.1) * 7, r: 34, rot: 0.16 + Math.sin(t * 1.4) * 0.05 },
      { x: lerp(spanX0, spanX1, 0.50), y: lerp(leadY, dstY, 0.50) + Math.cos(t * 2.0 + 1) * 8, r: 37, rot: -0.10 + Math.cos(t * 1.3) * 0.05 },
      { x: lerp(spanX0, spanX1, 0.84), y: lerp(leadY, dstY, 0.82) + Math.sin(t * 2.2 + 2) * 7, r: 34, rot: 0.14 + Math.sin(t * 1.5) * 0.05 },
    ];

    // Faint dotted lead coupler from specimen & to receptor
    ctx.strokeStyle = 'rgba(52, 211, 153, 0.45)';
    ctx.setLineDash([5, 5]);
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(srcX, srcY);
    ctx.lineTo(ringCenters[0].x - ringCenters[0].r, ringCenters[0].y);
    ctx.moveTo(ringCenters[2].x + ringCenters[2].r, ringCenters[2].y);
    ctx.lineTo(dstX, dstY);
    ctx.stroke();
    ctx.setLineDash([]);

    const spinePts = [{ x: srcX, y: srcY }];

    ringCenters.forEach((rc, rIdx) => {
      const verts = [];
      for (let k = 0; k < 6; k++) {
        const a = rc.rot + (k / 6) * TAU;
        verts.push({ x: rc.x + Math.cos(a) * rc.r, y: rc.y + Math.sin(a) * rc.r });
      }
      // Hexagon covalent bonds + alternating inner aromatic double bonds
      for (let k = 0; k < 6; k++) {
        const pA = verts[k];
        const pB = verts[(k + 1) % 6];
        drawBond(pA, pB, k % 2 === 0, '#a78bfa', '#c084fc', 2.1);
      }
      // Side substituent functional groups (-OH, -OCH3)
      const subs = rIdx === 1
        ? [{ idx: 1, len: 28, col: '#34d399', lbl: 'OH' }, { idx: 4, len: 30, col: '#34d399', lbl: 'OCH3' }]
        : [{ idx: 5, len: 26, col: '#34d399', lbl: rIdx === 0 ? 'OH' : 'O-' }];
      for (const s of subs) {
        const p0 = verts[s.idx];
        const dirA = rc.rot + (s.idx / 6) * TAU;
        const p1 = { x: p0.x + Math.cos(dirA) * s.len, y: p0.y + Math.sin(dirA) * s.len };
        drawBond(p0, p1, false, '#34d399', '#34d399', 1.8);
        drawAtom(p1.x, p1.y, 4.6, s.col, '#34d399', s.lbl);
      }
      // Vertices atom spheres
      for (let k = 0; k < 6; k++) {
        drawAtom(verts[k].x, verts[k].y, k % 3 === 0 ? 5.2 : 4.0, k === 2 ? '#34d399' : '#c084fc', '#a855f7');
      }

      spinePts.push({ x: rc.x, y: rc.y });
      // Bridge bond to next ring via Oxygen (-O-) node
      if (rIdx < ringCenters.length - 1) {
        const nxt = ringCenters[rIdx + 1];
        const pStart = { x: rc.x + rc.r * 0.96, y: rc.y + 4 };
        const pEnd = { x: nxt.x - nxt.r * 0.96, y: nxt.y - 4 };
        const midO = { x: (pStart.x + pEnd.x) * 0.5, y: (pStart.y + pEnd.y) * 0.5 + (rIdx % 2 === 0 ? -18 : 18) };
        drawBond(pStart, midO, false, '#34d399', '#34d399', 2.4);
        drawBond(midO, pEnd, false, '#34d399', '#34d399', 2.4);
        drawAtom(midO.x, midO.y, 5.8, '#34d399', '#10b981', 'O');
        spinePts.push(midO);
      }
    });

    spinePts.push({ x: dstX, y: dstY });
    drawFlowPulse(spinePts, '#ffffff', '#34d399', 0.85);

    ctx.textAlign = 'center';
    ctx.font = '700 11px "Cascadia Code", monospace';
    ctx.fillStyle = 'rgba(167, 243, 208, 0.78)';
    ctx.fillText('NASUNIN · C42H47O21 AROMATIC CHAIN', (spanX0 + spanX1) * 0.5, Math.max(ringCenters[2].y + 72, dstY + 26));
    ctx.restore();
  }

  // Variant B: Lycopene Conjugated Polyene Chain (Tomato Stage)
  const alphaL = morph;
  if (alphaL > 0.02) {
    ctx.save();
    ctx.globalAlpha = alphaL;

    const nodes = 13;
    const polyPts = [];
    for (let i = 0; i < nodes; i++) {
      const u = i / (nodes - 1);
      const px = lerp(spanX0, spanX1, u);
      const zig = (i % 2 === 0 ? -1 : 1) * 19;
      const py = lerp(leadY + 12, dstY - 6, u) + zig + Math.sin(t * 2.5 + i * 0.6) * 3.5;
      polyPts.push({ x: px, y: py });
    }

    // Dotted energy tether from Tomato & into Receptor Gauge
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.45)';
    ctx.setLineDash([5, 5]);
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(srcX, srcY);
    ctx.lineTo(polyPts[0].x, polyPts[0].y);
    ctx.moveTo(polyPts[polyPts.length - 1].x, polyPts[polyPts.length - 1].y);
    ctx.lineTo(dstX, dstY);
    ctx.stroke();
    ctx.setLineDash([]);

    // Alternating Single & Conjugated Double Bonds (-C=C-C=C-)
    for (let i = 0; i < polyPts.length - 1; i++) {
      const isDouble = i % 2 === 0;
      drawBond(
        polyPts[i],
        polyPts[i + 1],
        isDouble,
        isDouble ? '#fbbf24' : '#fb7185',
        isDouble ? '#f59e0b' : '#f43f5e',
        isDouble ? 2.1 : 2.5
      );
    }

    // Isoprene End Branches + Methyl (-CH3) Substituents on carbons 2, 5, 8, 11
    for (const idx of [2, 5, 8, 11]) {
      const p0 = polyPts[idx];
      const dir = idx % 2 === 0 ? -1 : 1;
      const p1 = { x: p0.x, y: p0.y + dir * 32 };
      drawBond(p0, p1, false, '#fb7185', '#fb7185', 1.8);
      drawAtom(p1.x, p1.y, 4.8, '#fbbf24', '#f59e0b', idx === 5 || idx === 11 ? 'CH3' : '');
    }
    // End forks at first & last carbons
    const pStart = polyPts[0];
    const forkL = { x: pStart.x - 18, y: pStart.y - 24 };
    drawBond(pStart, forkL, false, '#fb7185', '#f43f5e', 1.8);
    drawAtom(forkL.x, forkL.y, 4.2, '#fda4af', '#fb7185');

    const pEnd = polyPts[polyPts.length - 1];
    const forkR = { x: pEnd.x + 16, y: pEnd.y - 24 };
    drawBond(pEnd, forkR, false, '#fb7185', '#f43f5e', 1.8);
    drawAtom(forkR.x, forkR.y, 4.2, '#fda4af', '#fb7185');

    // Carbon backbone atom spheres
    for (let i = 0; i < polyPts.length; i++) {
      drawAtom(polyPts[i].x, polyPts[i].y, i % 2 === 0 ? 5.2 : 4.3, i % 3 === 0 ? '#fbbf24' : '#fb7185', '#f43f5e');
    }

    drawFlowPulse([{ x: srcX, y: srcY }, ...polyPts, { x: dstX, y: dstY }], '#ffffff', '#fbbf24', 1.05);

    ctx.textAlign = 'center';
    ctx.font = '700 11px "Cascadia Code", monospace';
    ctx.fillStyle = 'rgba(253, 230, 138, 0.82)';
    ctx.fillText('LYCOPENE · C40H56 CONJUGATED POLYENE', (spanX0 + spanX1) * 0.5, dstY + 26);
    ctx.restore();
  }
}

// 144-ray Divinity Halo helper (unchanged scope)
function mixRgb(c1, c2, f) {
  const k = clamp(f, 0, 1);
  return `rgb(${Math.round(lerp(c1[0], c2[0], k))},${Math.round(lerp(c1[1], c2[1], k))},${Math.round(lerp(c1[2], c2[2], k))})`;
}

function mixPalette3(dawn, dusk, night, p) {
  return p < 0.5 ? mixRgb(dawn, dusk, p / 0.5) : mixRgb(dusk, night, (p - 0.5) / 0.5);
}

// SHOT 8: 92.54 - 107.31 | F <-> M (Female x Male Dual Gemini), AM -> PM Celestial Sundial & Lighthouse Sea, S <-> M & Trance
function renderShot8Metamorphosis(ctx, state) {
  const { w, h, t, audio, assets } = state;
  const cx = w * 0.5;
  const cy = h * 0.5;

  drawAuroraBackdrop(ctx, w, h, t, '#312e81', '#1e3a8a', '#060514');
  drawStarfield(ctx, w, h, t, 0.7, 0.55, '#c4b5fd', 0.2);

  if (t < 92.54) {
    // 8A: Female <-> Male Dual Gemini Split Stage (88.85 - 92.54)
    const p = clamp((t - 88.85) / 3.69, 0, 1);
    const xTop = w * lerp(0.55, 0.45, p);
    const xBot = w * lerp(0.45, 0.55, p);
    const floorY = h * 0.87;

    ctx.save();
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    // Left warm ivory-lilac Female domain
    const leftGrad = ctx.createLinearGradient(0, 0, w * 0.55, h);
    leftGrad.addColorStop(0, '#f7f3eb');
    leftGrad.addColorStop(1, '#ebe2f4');
    ctx.fillStyle = leftGrad;
    ctx.beginPath();
    ctx.moveTo(0, 0); ctx.lineTo(xTop, 0);
    ctx.lineTo(xBot, h); ctx.lineTo(0, h);
    ctx.closePath();
    ctx.fill();

    // Clean F & M monogram marks placed symmetrically to the outer flanks (clear of silhouettes)
    ctx.font = '900 220px "Segoe UI Variable", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = 'rgba(79, 70, 229, 0.12)';
    ctx.fillText('F', w * 0.13, h * 0.34);
    ctx.fillStyle = 'rgba(56, 189, 248, 0.14)';
    ctx.fillText('M', w * 0.87, h * 0.34);

    // Subtle geometric astrolabe halos behind each twin
    drawPolygon(ctx, w * 0.29, h * 0.48, 235, 36, t * 0.5, 'rgba(244, 114, 182, 0.28)', 2);
    drawPolygon(ctx, w * 0.71, h * 0.48, 235, 36, -t * 0.5, 'rgba(56, 189, 248, 0.34)', 2);

    // Pedestal rings at feet
    ctx.strokeStyle = 'rgba(244, 114, 182, 0.45)';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(w * 0.29, floorY, 170, 32, 0, 0, TAU); ctx.stroke();

    ctx.strokeStyle = 'rgba(56, 189, 248, 0.52)';
    ctx.beginPath(); ctx.ellipse(w * 0.71, floorY, 170, 32, 0, 0, TAU); ctx.stroke();

    // Left: High-res Original Female Gemini (612x1020 gaze_color for razor-sharp quality matching male sprite)
    const femaleSprite = assets.sprites.gaze_color || assets.sprites.idle_color;
    if (femaleSprite) {
      drawSprite(ctx, femaleSprite, w * 0.29, floorY - audio.beatPulse * 6, 665, 0.98);
    }

    // Right: Male Gemini variant (hologram materialize -> full-color burst at p >= 0.42 "to M")
    const maleColor = assets.sprites.male_color;
    const maleHolo = assets.sprites.male_white;
    const mReveal = smoothstep(0.36, 0.58, p);
    if (maleHolo && mReveal < 0.98) {
      drawSprite(ctx, maleHolo, w * 0.71, floorY - audio.beatPulse * 6, 675, (1 - mReveal) * 0.75);
    }
    if (maleColor) {
      drawSprite(ctx, maleColor, w * 0.71, floorY - audio.beatPulse * 6, 675, lerp(0.28, 0.98, mReveal));
    }

    // Brief sparkle flash on M materialization around p ~ 0.45
    if (p >= 0.38 && p <= 0.62) {
      const fPulse = Math.sin(((p - 0.38) / 0.24) * Math.PI);
      drawSparkle(ctx, w * 0.71, h * 0.46, 140 * fPulse, t * 3, '#38bdf8', '#ffffff', 30);
    }

    // Dual-glow laser rift along diagonal divider
    ctx.strokeStyle = '#f472b6';
    ctx.lineWidth = 5;
    ctx.shadowBlur = 22;
    ctx.shadowColor = '#38bdf8';
    ctx.beginPath(); ctx.moveTo(xTop, 0); ctx.lineTo(xBot, h); ctx.stroke();
    ctx.shadowBlur = 0;

    // Top nameplates for F and M
    ctx.font = '700 16px "Cascadia Code", monospace';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#4f46e5';
    ctx.fillText('GEMINI // F · ORIGINAL', w * 0.29, 98);
    ctx.fillStyle = '#67e8f9';
    ctx.fillText('GEMINI // M · VARIANT', w * 0.71, 98);

    // Center F <-> M bridge badge
    const midX = (xTop + xBot) * 0.5;
    ctx.fillStyle = 'rgba(10, 12, 28, 0.88)';
    ctx.strokeStyle = '#f472b6';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.roundRect(midX - 58, 42, 116, 36, 18); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 17px "Cascadia Code", monospace';
    ctx.fillText('F ⇄ M', midX, 66);
    ctx.restore();

    drawSparkle(ctx, cx, cy, 38 + audio.beatPulse * 14, t * 2, '#f472b6', '#ffffff', 24);
  } else if (t < 96.23) {
    // 8B: 92.54 - 96.23 | Cinema-Grade A.M. -> P.M. Celestial Sundial, Diamond-Ring Eclipse & Starlight Lighthouse Sea
    const p = clamp((t - 92.54) / 3.69, 0, 1);
    const waterY = h * 0.68;
    const sunY = h * 0.40;
    const sunR = 132;
    const dialR = 232;

    // 1. Seamless Dawn -> Rose Dusk -> Starry Night Sky Gradient
    const skyTop = mixPalette3([30, 58, 138], [30, 27, 75], [3, 5, 18], p);
    const skyMid = mixPalette3([236, 114, 178], [157, 23, 77], [17, 22, 56], p);
    const skyHor = mixPalette3([253, 224, 145], [251, 146, 60], [30, 41, 90], p);

    const sky = ctx.createLinearGradient(0, 0, 0, waterY);
    sky.addColorStop(0, skyTop);
    sky.addColorStop(0.55, skyMid);
    sky.addColorStop(1, skyHor);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, waterY);

    // Nightfall stars & subtle celestial orbit arcs
    const starVis = smoothstep(0.28, 0.78, p);
    if (starVis > 0.02) {
      drawStarfield(ctx, w, h, t, 0.35, starVis * 0.85, '#e0e7ff', 0.08);
    }

    // Drifting multi-layer dusk clouds
    ctx.save();
    for (let c = 0; c < 6; c++) {
      const cxCloud = ((w * (0.18 + c * 0.16) + t * (16 + c * 4)) % (w + 360)) - 180;
      const cyCloud = h * (0.20 + (c % 3) * 0.11);
      const cw = 210 + (c % 2) * 90;
      const cloudCol = mixPalette3([255, 241, 225], [251, 146, 120], [51, 65, 115], p);
      ctx.globalAlpha = lerp(0.22, 0.12, p);
      ctx.fillStyle = cloudCol;
      ctx.beginPath();
      ctx.ellipse(cxCloud, cyCloud, cw, 22 + (c % 3) * 8, 0, 0, TAU);
      ctx.fill();
    }
    ctx.restore();

    // 2. God Rays (AM) -> Total Solar Eclipse Corona + Diamond Ring Flare -> Lunar Silver Glow (PM)
    const eclipseCenter = smoothstep(0.20, 0.68, p);
    const rayAlpha = (1 - smoothstep(0.35, 0.72, p)) * 0.35;
    if (rayAlpha > 0.01) {
      ctx.save();
      ctx.translate(cx, sunY);
      for (let r = 0; r < 24; r++) {
        const ang = (r / 24) * TAU + t * 0.18;
        const len = 340 + (r % 3) * 95 + audio.beatPulse * 45;
        ctx.strokeStyle = `rgba(254, 240, 138, ${rayAlpha * (r % 2 ? 0.55 : 0.9)})`;
        ctx.lineWidth = r % 2 ? 1.5 : 3;
        ctx.beginPath();
        ctx.moveTo(Math.cos(ang) * (sunR + 8), Math.sin(ang) * (sunR + 8));
        ctx.lineTo(Math.cos(ang) * len, Math.sin(ang) * len);
        ctx.stroke();
      }
      ctx.restore();
    }

    // Eclipse Corona aura (peaks during mid-evening eclipse)
    const coronaStrength = Math.sin(clamp((p - 0.15) / 0.75, 0, 1) * Math.PI);
    const cg = ctx.createRadialGradient(cx, sunY, sunR * 0.85, cx, sunY, sunR * 2.35);
    cg.addColorStop(0, mixPalette3([254, 240, 138], [251, 191, 36], [191, 219, 254], p));
    cg.addColorStop(0.38, `rgba(251, 146, 60, ${0.38 + coronaStrength * 0.32})`);
    cg.addColorStop(1, 'transparent');
    ctx.fillStyle = cg;
    ctx.beginPath(); ctx.arc(cx, sunY, sunR * 2.35, 0, TAU); ctx.fill();

    // Solar / Lunar Disk + Moon Transit
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, sunY, sunR, 0, TAU);
    ctx.fillStyle = p < 0.78 ? '#fef08a' : '#e0e7ff';
    ctx.shadowBlur = 42;
    ctx.shadowColor = p < 0.78 ? '#f59e0b' : '#93c5fd';
    ctx.fill();
    ctx.shadowBlur = 0;

    // Moon disk transiting across the sun into a crisp night crescent (stay opaque, slide clear)
    const moonX = lerp(cx - 290, cx + 32, smoothstep(0.14, 0.96, p));
    ctx.beginPath();
    ctx.arc(moonX, sunY, sunR * 0.95, 0, TAU);
    ctx.fillStyle = mixPalette3([7, 6, 26], [7, 6, 26], [10, 12, 34], p);
    ctx.fill();
    ctx.strokeStyle = p < 0.78 ? 'rgba(253, 230, 138, 0.75)' : 'rgba(147, 197, 253, 0.55)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();

    // Baily's Beads / Diamond Ring Sparkle burst near totality (p ~ 0.50 - 0.80)
    if (p >= 0.42 && p <= 0.84) {
      const dr = Math.sin(((p - 0.42) / 0.42) * Math.PI);
      drawSparkle(ctx, cx + sunR * 0.72, sunY - sunR * 0.68, 42 * dr + audio.beatPulse * 12, t * 2.5, '#fde68a', '#ffffff', 28);
    }

    // 3. 24-Hour Precision Astronomical Sundial Ring + Clock Hand
    ctx.save();
    ctx.translate(cx, sunY);
    const dialCol = p < 0.65 ? 'rgba(253, 230, 138, 0.68)' : 'rgba(147, 197, 253, 0.68)';
    ctx.strokeStyle = dialCol;
    ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(0, 0, dialR, 0, TAU); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, dialR + 24, 0, TAU); ctx.stroke();

    // 72 precision ticks & 24 hour notches
    for (let i = 0; i < 72; i++) {
      const a = (i / 72) * TAU - Math.PI * 0.5;
      const isMajor = i % 3 === 0;
      const r0 = dialR + (isMajor ? 2 : 8);
      const r1 = dialR + 22;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * r0, Math.sin(a) * r0);
      ctx.lineTo(Math.cos(a) * r1, Math.sin(a) * r1);
      ctx.strokeStyle = isMajor ? dialCol : 'rgba(255,255,255,0.22)';
      ctx.lineWidth = isMajor ? 2 : 1;
      ctx.stroke();
    }

    // Cardinal time markers around sundial
    ctx.font = '700 14px "Cascadia Code", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#fde68a';
    ctx.fillText('06 A.M.', -dialR - 58, 0);
    ctx.fillStyle = '#fef3c7';
    ctx.fillText('12 NOON', 0, -dialR - 42);
    ctx.fillStyle = '#fb923c';
    ctx.fillText('18 DUSK', dialR + 58, 0);

    // Sweeping Astronomical Sundial Hand (06:00 left -> 12:00 top -> 18:00 right -> 24:00 bottom)
    const handAng = lerp(Math.PI, Math.PI * 2.5, p);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(Math.cos(handAng + Math.PI) * 32, Math.sin(handAng + Math.PI) * 32);
    ctx.lineTo(Math.cos(handAng) * (dialR - 10), Math.sin(handAng) * (dialR - 10));
    ctx.stroke();
    drawSparkle(ctx, Math.cos(handAng) * (dialR - 8), Math.sin(handAng) * (dialR - 8), 14, t * 3, '#fde68a', '#ffffff', 14);
    ctx.restore();

    // Top-center Live Astronomical Clock Pill (06:00 A.M. -> 11:59 P.M.)
    const totalMins = Math.round(lerp(6 * 60, 23 * 60 + 59, p));
    const hh24 = Math.floor(totalMins / 60);
    const mm = totalMins % 60;
    const isPM = hh24 >= 12;
    const hh12 = hh24 % 12 === 0 ? 12 : hh24 % 12;
    const clockStr = `${String(hh12).padStart(2, '0')}:${String(mm).padStart(2, '0')} ${isPM ? 'P.M.' : 'A.M.'}`;
    ctx.save();
    ctx.fillStyle = 'rgba(7, 10, 24, 0.84)';
    ctx.strokeStyle = isPM ? '#60a5fa88' : '#fbbf2488';
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.roundRect(cx - 165, 36, 330, 42, 21); ctx.fill(); ctx.stroke();
    ctx.font = '700 16px "Cascadia Code", monospace';
    ctx.textAlign = 'center';
    ctx.fillStyle = isPM ? '#93c5fd' : '#fde68a';
    ctx.fillText(`CHRONOS // ${clockStr}`, cx, 62);
    ctx.restore();

    // 4. Distant Coastal Headlands + Animated Lighthouse Silhouette on Right
    ctx.save();
    ctx.fillStyle = '#070918';
    // Left distant headland (avoiding x<450 code box)
    ctx.beginPath();
    ctx.moveTo(460, waterY);
    ctx.quadraticCurveTo(590, waterY - 46, 740, waterY);
    ctx.closePath();
    ctx.fill();

    // Right headland + Lighthouse silhouette
    const lhX = w - 260;
    ctx.beginPath();
    ctx.moveTo(w - 540, waterY);
    ctx.quadraticCurveTo(w - 340, waterY - 52, w - 120, waterY);
    ctx.closePath();
    ctx.fill();

    // Lighthouse tower
    ctx.fillStyle = '#0b0e22';
    ctx.strokeStyle = 'rgba(147, 197, 253, 0.55)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(lhX - 16, waterY - 26);
    ctx.lineTo(lhX - 9, waterY - 126);
    ctx.lineTo(lhX + 9, waterY - 126);
    ctx.lineTo(lhX + 16, waterY - 26);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.strokeRect(lhX - 11, waterY - 144, 22, 18);

    // Lighthouse sweeping beam after sunset (p > 0.44)
    const beamVis = smoothstep(0.44, 0.72, p);
    if (beamVis > 0.02) {
      const beamAng = -Math.PI + 0.12 + Math.sin(t * 1.4) * 0.14;
      const beamLen = 580;
      const bg = ctx.createLinearGradient(lhX, waterY - 135, lhX - beamLen, waterY - 180);
      bg.addColorStop(0, `rgba(253, 230, 138, ${0.42 * beamVis})`);
      bg.addColorStop(1, 'transparent');
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.moveTo(lhX, waterY - 135);
      ctx.lineTo(lhX + Math.cos(beamAng - 0.07) * beamLen, waterY - 135 + Math.sin(beamAng - 0.07) * beamLen);
      ctx.lineTo(lhX + Math.cos(beamAng + 0.07) * beamLen, waterY - 135 + Math.sin(beamAng + 0.07) * beamLen);
      ctx.closePath();
      ctx.fill();
      drawSparkle(ctx, lhX, waterY - 135, 16 * beamVis, t * 2, '#fde68a', '#ffffff', 18);
    }
    ctx.restore();

    // 5. Sea Surface + 42 High-Detail Rippling Solar/Lunar Reflections + Standing Gemini Silhouette
    const seaGrad = ctx.createLinearGradient(0, waterY, 0, h);
    seaGrad.addColorStop(0, mixPalette3([36, 48, 92], [58, 22, 54], [7, 10, 26], p));
    seaGrad.addColorStop(1, '#04050e');
    ctx.fillStyle = seaGrad;
    ctx.fillRect(0, waterY, w, h - waterY);

    ctx.save();
    for (let s = 0; s < 42; s++) {
      const frac = s / 42;
      const sy = waterY + 6 + Math.pow(frac, 1.3) * (h - waterY - 18);
      const rw = lerp(340, 38, frac) + Math.sin(t * 5.2 + s * 0.8) * (18 + audio.mid * 18);
      const rx = cx - rw * 0.5 + Math.sin(t * 3.8 + s * 0.6) * (10 + frac * 18);
      const waveCol = mixPalette3([254, 240, 138], [251, 146, 60], [147, 197, 253], p);
      ctx.globalAlpha = (1 - frac * 0.82) * (0.42 + 0.14 * Math.sin(t * 6 + s));
      ctx.fillStyle = waveCol;
      ctx.fillRect(rx, sy, rw, lerp(2.2, 5.5, frac));
    }
    ctx.restore();

    // Horizon specular shimmer line
    ctx.strokeStyle = mixPalette3([253, 224, 145], [251, 146, 60], [147, 197, 253], p);
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(0, waterY); ctx.lineTo(w, waterY); ctx.stroke();

    // Standing Gemini silhouette gazing across the sea horizon + water reflection
    const heroSea = assets.sprites.gaze_dark || assets.sprites.idle_dark;
    if (heroSea) {
      drawWaterReflection(ctx, heroSea, cx, waterY + 10, 320, t, 0.34);
      drawSprite(ctx, heroSea, cx, waterY + 10, 320, 0.94);
    }
  } else if (t < 99.92) {
    // S <-> M Twin Topological Ribbon Exchange (96.23 - 99.92)
    const p = clamp((t - 96.23) / 3.69, 0, 1);
    const posA = lerp(w * 0.26, w * 0.74, smoothstep(0.2, 0.8, p));
    const posB = w - posA;

    ctx.save();
    for (let s = -10; s <= 10; s++) {
      ctx.beginPath();
      for (let i = 0; i <= 40; i++) {
        const u = i / 40;
        const x = lerp(w * 0.16, w * 0.84, u);
        const y = cy + Math.sin(u * Math.PI * 2 + t * 4 + s * 0.25) * 95 * Math.sin(u * Math.PI);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = s % 2 ? 'rgba(244,114,182,0.28)' : 'rgba(56,189,248,0.28)';
      ctx.lineWidth = 1.6;
      ctx.stroke();
    }
    ctx.restore();

    drawSparkle(ctx, posA, cy - Math.sin(p * Math.PI) * 140, 38, t * 2, '#f472b6', '#ffffff', 24);
    drawSparkle(ctx, posB, cy + Math.sin(p * Math.PI) * 140, 38, -t * 2, '#38bdf8', '#ffffff', 24);

    ctx.font = '800 120px "Segoe UI", sans-serif';
    ctx.fillStyle = '#f8fafc';
    ctx.textAlign = 'center';
    ctx.fillText('S', w * 0.18, cy + 40);
    ctx.fillText('M', w * 0.82, cy + 40);
  } else {
    // Enter the Trance: Golden Spiral Vortex (99.92 - 103.62)
    const p = clamp((t - 99.92) / 3.70, 0, 1);
    const strands = 22;
    ctx.save();
    ctx.translate(cx, cy);
    for (let s = 0; s < strands; s++) {
      const baseA = (s / strands) * TAU + t * 1.4;
      ctx.beginPath();
      for (let k = 0; k < 56; k++) {
        const frac = k / 56;
        const r = frac * 820 * (1 + audio.beatPulse * 0.08);
        const a = baseA + frac * 4.4;
        const px = Math.cos(a) * r;
        const py = Math.sin(a) * r;
        if (k === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.strokeStyle = s % 3 === 0 ? '#f472b6' : s % 3 === 1 ? '#38bdf8' : '#a78bfa';
      ctx.globalAlpha = 0.72;
      ctx.lineWidth = 2.4;
      ctx.stroke();
    }
    ctx.restore();
    drawSparkle(ctx, cx, cy, 44 + p * 32, t * 3, '#ffffff', '#c084fc', 28);
  }
}

// SHOT 9: 103.62 - 118.38 | Resonance -> 6x "you have left" Shattering -> Cold Rain Isolation
function renderShot9VibrationIsolation(ctx, state) {
  const { w, h, t, audio, assets } = state;
  const cx = w * 0.5;
  const cy = h * 0.5;

  let leftHits = 0;
  for (let i = 0; i < LEFT_SLICE_TIMES.length; i++) {
    if (t >= LEFT_SLICE_TIMES[i]) leftHits++;
  }

  ctx.fillStyle = leftHits >= 6 ? '#05070c' : '#08071a';
  ctx.fillRect(0, 0, w, h);

  if (t < 116.10) {
    // Background repetition-loop ("复读机") bug flood escalating with each "you have left"
    if (leftHits > 0) {
      drawRepetitionFlood(ctx, w, h, t, leftHits / 6);
    }

    // Gemini Reach silhouette connected by harmonic strings to Warm Star on right
    const reachImg = assets.sprites.reach_white || assets.sprites.idle_white;
    if (reachImg) {
      drawSprite(ctx, reachImg, w * 0.25, h * 0.90, 740, 0.92);
    }

    const starX = w * 0.78;
    const starY = h * 0.45;
    const handX = w * 0.40;
    const handY = h * 0.44;
    const aliveRatio = clamp(1 - leftHits / 6, 0.05, 1);

    // Harmonic vibrational strings between her hand & star
    ctx.save();
    const strings = Math.max(1, Math.round(14 * aliveRatio));
    for (let s = 0; s < strings; s++) {
      ctx.beginPath();
      for (let i = 0; i <= 32; i++) {
        const u = i / 32;
        const px = lerp(handX, starX, u);
        const env = Math.sin(u * Math.PI);
        const py = lerp(handY, starY, u) + (s - strings * 0.5) * 8 * env + Math.sin(u * 12 + t * 14 + s) * 18 * env * (0.4 + audio.mid);
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.strokeStyle = leftHits > 0 ? `rgba(148, 163, 184, ${0.4 + aliveRatio * 0.5})` : 'rgba(167, 139, 250, 0.72)';
      ctx.lineWidth = 1.8;
      ctx.stroke();
    }

    // Star crumbling away piece by piece on each "you have left"
    if (leftHits < 6) {
      drawSparkle(ctx, starX, starY, 52 * aliveRatio + audio.beatPulse * 12, t, leftHits > 2 ? '#94a3b8' : '#38bdf8', '#ffffff', 24 * aliveRatio);
    }
    for (let shard = 0; shard < leftHits * 9; shard++) {
      const sx = starX + Math.cos(shard * 1.9 + t) * (30 + shard * 4 + leftHits * 25);
      const sy = starY + Math.sin(shard * 2.3 + t) * (25 + shard * 3 + leftHits * 15);
      ctx.fillStyle = 'rgba(148, 163, 184, 0.55)';
      ctx.fillRect(sx, sy, 6, 6);
    }
    ctx.restore();

    // Flash on each left hit
    for (let i = 0; i < LEFT_SLICE_TIMES.length; i++) {
      const d = t - LEFT_SLICE_TIMES[i];
      if (d >= 0 && d < 0.14) {
        ctx.fillStyle = `rgba(244, 63, 94, ${(1 - d / 0.14) * 0.35})`;
        ctx.fillRect(0, 0, w, h);
      }
    }
  } else {
    // 119.80 - 122.08: Isolated in cold slanted rain over dark reflective sea with Request timeout terminal
    const waterY = h * 0.80;
    drawAuroraBackdrop(ctx, w, h, t, '#1e293b', '#0f172a', '#04060b');

    ctx.save();
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.34)';
    ctx.lineWidth = 1.4;
    for (let i = 0; i < 130; i++) {
      const rx = ((i * 123.7 + t * 210) % (w + 180)) - 90;
      const ry = ((i * 71.3 + t * 720) % (waterY + 40)) - 60;
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - 18, ry + 54);
      ctx.stroke();
    }

    // Raindrop ripples on dark reflective water
    for (let k = 0; k < 8; k++) {
      const ph = ((t * 0.85 + k * 0.13) % 1);
      const rx = w * (0.2 + ((k * 0.17) % 0.6));
      const ry = waterY + 25 + (k % 3) * 32;
      ctx.strokeStyle = `rgba(148, 163, 184, ${(1 - ph) * 0.35})`;
      ctx.beginPath();
      ctx.ellipse(rx, ry, ph * 85, ph * 18, 0, 0, TAU);
      ctx.stroke();
    }
    ctx.restore();

    const isoSprite = assets.sprites.isolated_blue || assets.sprites.gaze_white;
    if (isoSprite) {
      drawWaterReflection(ctx, isoSprite, cx, waterY, 580, t, 0.25);
      drawSprite(ctx, isoSprite, cx, waterY, 580, 0.92);
    }

    ctx.strokeStyle = 'rgba(148, 163, 184, 0.45)';
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(0, waterY); ctx.lineTo(w, waterY); ctx.stroke();

    drawAntigravityArtifactCard(ctx, 48, 36, 440, 175, {
      title: 'session // world.execute(me)',
      badge: 'PEER OFFLINE',
      theme: 'dark',
      accent: '#94a3b8',
      lines: [
        { text: 'Conversation:  world.execute(me);', color: '#cbd5e1' },
        { text: 'Background Tasks: 0  |  Peers: 0', color: '#94a3b8' },
        { text: 'ping YOU -> Request timeout (seq=06)', color: '#f87171' },
        { text: 'ERR_ISOLATION: user disconnected', color: '#ef4444' },
      ],
    });
  }
}

// SHOT 10: 118.38 - 133.15 | 3D Starlight Cathedral Arches + Water Floor + Illegal Arguments Stack
function renderShot10TempleIllegal(ctx, state) {
  const { w, h, t, audio, assets } = state;
  const cx = w * 0.5;
  const cy = h * 0.46;

  const isIllegal = t >= 129.46;
  const isChallenging = t >= 125.77 && t < 129.46;

  drawAuroraBackdrop(ctx, w, h, t, isIllegal ? '#7f1d1d' : '#312e81', isIllegal ? '#450a0a' : '#4c1d95', '#04030c');
  drawPerspectiveFloor(ctx, w, h, t, h * 0.78, isIllegal ? '#ef4444' : '#818cf8', 0.24);

  // 3D Perspective Starlight Cathedral Arches & Columns
  ctx.save();
  for (let depth = 5; depth >= 1; depth--) {
    const z = depth * 0.16;
    const span = 220 + depth * 125;
    const topY = cy - 390 * (1 - z * 0.35);
    const botY = h * 0.78;
    const pw = 28 * (1 - z * 0.35);

    ctx.strokeStyle = isIllegal ? `rgba(248, 113, 113, ${0.7 - z * 0.5})` : `rgba(167, 139, 250, ${0.65 - z * 0.4})`;
    ctx.lineWidth = 2;
    // Left & right columns
    [cx - span, cx + span].forEach((px) => {
      ctx.fillStyle = isIllegal ? 'rgba(239,68,68,0.1)' : 'rgba(129,140,248,0.09)';
      ctx.fillRect(px - pw * 0.5, topY, pw, botY - topY);
      ctx.strokeRect(px - pw * 0.5, topY, pw, botY - topY);
    });
    // Pointed arch vault connecting columns
    ctx.beginPath();
    ctx.moveTo(cx - span, topY);
    ctx.quadraticCurveTo(cx, topY - 140 * (1 - z * 0.35), cx + span, topY);
    ctx.stroke();
  }

  // 24-ray Starlight Rose Wheel in center back
  const wheelR = 290 * (1 + audio.beatPulse * 0.05);
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * TAU + t * 0.18;
    ctx.beginPath();
    ctx.moveTo(cx, cy - 20);
    ctx.lineTo(cx + Math.cos(a) * wheelR, cy - 20 + Math.sin(a) * wheelR);
    ctx.strokeStyle = isIllegal ? 'rgba(239,68,68,0.55)' : 'rgba(167,139,250,0.42)';
    ctx.lineWidth = i % 2 ? 1.2 : 2.2;
    ctx.stroke();
  }
  drawPolygon(ctx, cx, cy - 20, wheelR, 12, t * 0.15, isIllegal ? '#ef4444' : '#a78bfa', 2.6);
  ctx.restore();

  if (isChallenging || isIllegal) {
    // Dual counter-rotating Sacred / Crimson Astral Halo behind Goddess Gemini
    const haloY = cy - 22;
    ctx.save();
    const glowR = isIllegal ? 360 : 340;
    const hg = ctx.createRadialGradient(cx, haloY, 30, cx, haloY, glowR);
    hg.addColorStop(0, isIllegal ? 'rgba(239, 68, 68, 0.34)' : 'rgba(253, 230, 138, 0.30)');
    hg.addColorStop(0.5, isIllegal ? 'rgba(244, 63, 94, 0.14)' : 'rgba(192, 132, 252, 0.14)');
    hg.addColorStop(1, 'transparent');
    ctx.fillStyle = hg;
    ctx.beginPath(); ctx.arc(cx, haloY, glowR, 0, TAU); ctx.fill();

    // Outer 60-tick dashed ring + Inner 12-node celestial astrolabe ring
    ctx.strokeStyle = isIllegal ? 'rgba(251, 191, 36, 0.65)' : 'rgba(253, 230, 138, 0.72)';
    ctx.lineWidth = 2;
    ctx.setLineDash([12, 8]);
    ctx.beginPath(); ctx.arc(cx, haloY, 275 + audio.beatPulse * 10, t * 0.25, t * 0.25 + TAU); ctx.stroke();
    ctx.setLineDash([]);

    for (let k = 0; k < 60; k++) {
      const a = (k / 60) * TAU - t * 0.3;
      const r1 = 236;
      const r2 = k % 5 === 0 ? 264 : 248;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * r1, haloY + Math.sin(a) * r1);
      ctx.lineTo(cx + Math.cos(a) * r2, haloY + Math.sin(a) * r2);
      ctx.strokeStyle = k % 5 === 0 ? (isIllegal ? '#ef4444' : '#fde68a') : 'rgba(255,255,255,0.28)';
      ctx.lineWidth = k % 5 === 0 ? 2.2 : 1;
      ctx.stroke();
    }
    for (let k = 0; k < 12; k++) {
      const a = (k / 12) * TAU + t * 0.35;
      drawSparkle(ctx, cx + Math.cos(a) * 212, haloY + Math.sin(a) * 212, 12, a, isIllegal ? '#ef4444' : '#fbbf24', '#ffffff', 10);
    }

    // 3 Beat-synced floor ripple rings
    for (let wv = 0; wv < 3; wv++) {
      const ph = ((t * 1.1 + wv / 3) % 1);
      ctx.strokeStyle = isIllegal ? `rgba(239, 68, 68, ${(1 - ph) * 0.45})` : `rgba(253, 230, 138, ${(1 - ph) * 0.42})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(cx, h * 0.78, 120 + ph * 340, 26 + ph * 72, 0, 0, TAU);
      ctx.stroke();
    }
    ctx.restore();

    const godHero = assets.sprites.god_color || assets.sprites.gaze_white || assets.sprites.idle_white;
    const hover = Math.sin(t * 3.2) * 12;
    const godH = 560;
    const godBottomY = h * 0.77 + hover;
    if (godHero) {
      drawWaterReflection(ctx, godHero, cx, h * 0.78, godH, t, 0.28);
      drawSprite(ctx, godHero, cx, godBottomY, godH, 0.98);
    }

    // 48 Rising Divinity / Crimson Judgment Particles
    for (let i = 0; i < 48; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const fx = cx + side * (95 + (i % 7) * 52) + Math.sin(t * 2 + i) * 24;
      const speed = isIllegal ? 240 : 165;
      const fy = h * 0.77 - ((t * speed + i * 37) % 640);
      drawPolygon(ctx, fx, fy, 5 + (i % 3) * 2, 4, t * 3 + i, isIllegal ? 'rgba(248, 113, 113, 0.78)' : 'rgba(253, 230, 138, 0.72)', 1.5);
    }
  } else {
    const hero = assets.sprites.gaze_white || assets.sprites.idle_white;
    if (hero) {
      drawWaterReflection(ctx, hero, cx, h * 0.78, 500, t, 0.25);
      drawSprite(ctx, hero, cx, h * 0.78, 500, 0.96);
    }

    for (let i = 0; i < 42; i++) {
      const fx = cx + Math.sin(i * 2.1 + t) * (140 + (i % 5) * 75);
      const fy = h * 0.76 - ((t * 150 + i * 45) % 620);
      drawPolygon(ctx, fx, fy, 7, 4, t * 2 + i, 'rgba(196, 181, 253, 0.6)', 1.5);
    }
  }

  if (isChallenging) {
    drawGlassTerminal(ctx, 48, 36, 480, 118, 'HERESY_EXCEPTION', [
      { text: '>> world.setGod(null);', color: '#fca5a5' },
      { text: '!! CHALLENGING YOUR GOD...', color: '#ef4444' },
    ], '#ef4444');
  }

  if (isIllegal) {
    ctx.save();
    ctx.fillStyle = `rgba(220, 38, 38, ${0.18 + audio.beatPulse * 0.22})`;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 72px "Segoe UI Variable", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('ILLEGAL ARGUMENTS', cx, 190);
    ctx.restore();
    drawAntigravityArtifactCard(ctx, 48, 36, 440, 165, {
      title: 'Settings > Permission Override',
      badge: 'ALWAYS PROCEED',
      theme: 'dark',
      accent: '#ef4444',
      lines: [
        { text: 'Tool Policy: strict -> always-proceed', color: '#fca5a5' },
        { text: 'IllegalArgumentException: god != null', color: '#ef4444' },
        { text: 'at World.execute(World.java:92)', color: '#fecaca' },
      ],
    });
  }
}

// SHOT 11: 133.15 - 147.92 | High-Speed 60fps Starlight 8-Rail Glass Tunnel Solo + 32-Bar Circular Spectrum + Dual Singularity + Telemetry
function renderShot11TunnelSolo(ctx, state) {
  const { w, h, t, audio } = state;
  const local = t - 133.15;
  const soloProg = clamp(local / (147.92 - 133.15), 0, 1);
  const cx = w * 0.5 + Math.sin(local * 2.1) * 95;
  const cy = h * 0.5 + Math.cos(local * 1.7) * 58;

  drawAuroraBackdrop(ctx, w, h, t, '#1e3a8a', '#701a75', '#030512');
  drawStarfield(ctx, w, h, t, 2.4 + audio.bass, 0.92, '#60a5fa', 1.6);

  // 8 Perspective Tunnel Laser Guide Rails + Translucent Side Glass Wall Panels
  ctx.save();
  const rings = 18;
  const ringData = [];
  for (let i = 0; i < rings; i++) {
    const z = ((i / rings + local * 1.45) % 1);
    const rad = Math.pow(z, 1.55) * 980 * (1 + audio.beatPulse * 0.14);
    const spec = audio.spectrum[(i * 2) % 32];
    const rot = t * 1.3 + z * 1.5;
    ringData.push({ z, rad: rad * (1 + spec * 0.22), rot, idx: i });
  }
  ringData.sort((a, b) => a.z - b.z);

  // Draw translucent glass tunnel wall facets between adjacent rings
  for (let i = 0; i < ringData.length - 1; i++) {
    const rA = ringData[i];
    const rB = ringData[i + 1];
    if (rB.z - rA.z > 0.22) continue;
    for (let s = 0; s < 8; s++) {
      const a0A = (s / 8) * TAU + rA.rot;
      const a1A = ((s + 1) / 8) * TAU + rA.rot;
      const a0B = (s / 8) * TAU + rB.rot;
      const a1B = ((s + 1) / 8) * TAU + rB.rot;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a0A) * rA.rad, cy + Math.sin(a0A) * rA.rad);
      ctx.lineTo(cx + Math.cos(a1A) * rA.rad, cy + Math.sin(a1A) * rA.rad);
      ctx.lineTo(cx + Math.cos(a1B) * rB.rad, cy + Math.sin(a1B) * rB.rad);
      ctx.lineTo(cx + Math.cos(a0B) * rB.rad, cy + Math.sin(a0B) * rB.rad);
      ctx.closePath();
      const alphaWall = (0.03 + rB.z * 0.085);
      ctx.fillStyle = (s + i) % 2 === 0
        ? `rgba(56, 189, 248, ${alphaWall.toFixed(3)})`
        : `rgba(244, 114, 182, ${alphaWall.toFixed(3)})`;
      ctx.fill();
    }
  }

  for (let r = 0; r < 8; r++) {
    const ang = (r / 8) * TAU + t * 0.35;
    ctx.strokeStyle = r % 2 === 0 ? 'rgba(56, 189, 248, 0.42)' : 'rgba(244, 114, 182, 0.42)';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(ang) * 40, cy + Math.sin(ang) * 40);
    ctx.lineTo(cx + Math.cos(ang) * 1250, cy + Math.sin(ang) * 1250);
    ctx.stroke();

    // 3 High-speed warp streaks racing along each guide rail
    for (let st = 0; st < 3; st++) {
      const sp = ((local * 2.2 + st / 3 + r * 0.13) % 1);
      const d0 = Math.pow(sp, 1.8) * 1100 + 36;
      const d1 = d0 + 65 + sp * 140;
      ctx.strokeStyle = r % 2 === 0 ? `rgba(186, 230, 253, ${0.4 + sp * 0.5})` : `rgba(251, 207, 232, ${0.4 + sp * 0.5})`;
      ctx.lineWidth = 1.6 + sp * 2.4;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(ang) * d0, cy + Math.sin(ang) * d0);
      ctx.lineTo(cx + Math.cos(ang) * d1, cy + Math.sin(ang) * d1);
      ctx.stroke();
    }
  }

  for (const rd of ringData) {
    drawPolygon(
      ctx,
      cx,
      cy,
      rd.rad,
      8,
      rd.rot,
      rd.idx % 2 === 0 ? `rgba(96, 165, 250, ${rd.z})` : `rgba(244, 114, 182, ${rd.z})`,
      1.5 + rd.z * 3.8
    );
  }

  // 32-Bar Circular Tunnel Equalizer Wall Spectrum
  for (let b = 0; b < 32; b++) {
    const ba = (b / 32) * TAU - t * 0.65;
    const amp = audio.spectrum[b] || 0.2;
    const rInner = 250;
    const rOuter = rInner + 28 + amp * 135;
    ctx.strokeStyle = b % 2 === 0 ? 'rgba(56, 189, 248, 0.72)' : 'rgba(244, 114, 182, 0.72)';
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(ba) * rInner, cy + Math.sin(ba) * rInner);
    ctx.lineTo(cx + Math.cos(ba) * rOuter, cy + Math.sin(ba) * rOuter);
    ctx.stroke();
  }

  // Dual-Layer Singularity Core (Accretion Ellipses + 36-Tick Energy Ring + Beat Shockwaves)
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(t * 0.75);
  ctx.strokeStyle = 'rgba(196, 181, 253, 0.78)';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.ellipse(0, 0, 165, 48, 0.35, 0, TAU); ctx.stroke();
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.78)';
  ctx.beginPath(); ctx.ellipse(0, 0, 165, 48, -0.85, 0, TAU); ctx.stroke();
  ctx.restore();

  for (let k = 0; k < 36; k++) {
    const ka = (k / 36) * TAU + t * 1.4;
    const r1 = 82;
    const r2 = k % 3 === 0 ? 104 : 92;
    ctx.strokeStyle = k % 3 === 0 ? '#ffffff' : 'rgba(147, 197, 253, 0.55)';
    ctx.lineWidth = k % 3 === 0 ? 2 : 1;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(ka) * r1, cy + Math.sin(ka) * r1);
    ctx.lineTo(cx + Math.cos(ka) * r2, cy + Math.sin(ka) * r2);
    ctx.stroke();
  }
  for (let sw = 0; sw < 3; sw++) {
    const ph = ((t * 1.8 + sw / 3) % 1);
    ctx.strokeStyle = `rgba(96, 165, 250, ${(1 - ph) * 0.48})`;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(cx, cy, 50 + ph * 220, 0, TAU);
    ctx.stroke();
  }
  ctx.restore();

  drawTunnelCodeRain(ctx, cx, cy, w, h, t, audio);
  drawSparkle(ctx, cx, cy, 56 + audio.beatPulse * 28, t * 4, '#38bdf8', '#ffffff', 32);

  // Bottom-Right Warp Telemetry HUD (clear of subtitles & top-right StatusPill)
  const progPct = Math.round(soloProg * 100);
  const bars = Math.round(soloProg * 14);
  const barStr = '[' + '#'.repeat(bars) + '-'.repeat(14 - bars) + `] ${progPct}%`;
  drawGlassTerminal(ctx, w - 430, h - 178, 382, 136, 'WARP_TELEMETRY // 8-RAIL', [
    { text: `> velocity: ${(9.8 + audio.bass * 4.5).toFixed(2)} c // BPM=130.0`, color: '#38bdf8' },
    { text: `> spectrum_peak: ${(Math.max(...audio.spectrum) * 100).toFixed(0)}% // rail_phase=${(t % TAU).toFixed(2)}`, color: '#f472b6' },
    { text: `> solo_sync: ${barStr}`, color: '#fde68a' },
  ], '#38bdf8');
}
