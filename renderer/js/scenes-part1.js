import {
  TAU,
  clamp,
  lerp,
  smoothstep,
  easeOutExpo,
  hash1,
  rotate3D,
  project3D,
  drawSparkle,
  drawPolygon,
  createTesseract,
  project4DTo3D,
  drawSprite,
  drawWaterReflection,
  drawStarfield,
  drawAuroraBackdrop,
  drawPerspectiveFloor,
  drawGlassTerminal,
} from './gfx.js';
import { drawAntigravityAppFrame, drawAntigravityArtifactCard } from './antigravity-ui.js';
import { drawEraLandmarks, mapChronosYear } from './eras.js';

const TESSERACT = createTesseract();

export function renderScenesPart1(ctx, state) {
  const { shot } = state;
  switch (shot.id) {
    case 1: return renderShot1Boot(ctx, state);
    case 2: return renderShot2IvoryInit(ctx, state);
    case 3: return renderShot3GenesisDrop(ctx, state);
    case 4: return renderShot4Geometric(ctx, state);
    case 5: return renderShot5PolarityChronos(ctx, state);
    case 6: return renderShot6StimulationCage(ctx, state);
  }
}

// Helper: Morph star particles into Gemini sprite silhouette points
function drawSpriteParticleMorph(ctx, pointsData, cx, cy, targetH, morph, t, beatPulse) {
  if (!pointsData || !pointsData.points || !pointsData.points.length) return;
  const pts = pointsData.points;
  const aspect = pointsData.aspect || 0.56;
  const targetW = targetH * aspect;

  ctx.save();
  for (let i = 0; i < pts.length; i++) {
    const [nx, ny, r, g, b] = pts[i];
    const tx = cx + nx * targetW;
    const ty = cy + ny * targetH;

    // Swirl origin in cosmic orbit
    const seed = hash1(i * 1.37 + 0.5);
    const ang = seed * TAU + t * (0.4 + seed * 0.5);
    const dist = 160 + seed * 680;
    const ox = cx + Math.cos(ang) * dist;
    const oy = cy + Math.sin(ang) * dist * 0.62;

    const p = smoothstep(0, 1, clamp((morph - seed * 0.28) / 0.72, 0, 1));
    const px = lerp(ox, tx, p);
    const py = lerp(oy, ty, p);
    const size = lerp(1.5, 2.3 + beatPulse * 0.8, p);

    ctx.fillStyle = p > 0.35
      ? `rgba(${r},${g},${b},${0.45 + p * 0.55})`
      : `rgba(167,139,250,${0.3 + (1 - p) * 0.4})`;
    ctx.fillRect(px - size * 0.5, py - size * 0.5, size, size);
  }
  ctx.restore();
}

// SHOT 1: 0.00 - 7.20 | Dark Antigravity 2.0 Workspace + 2200-particle Gemini Assembly
function renderShot1Boot(ctx, state) {
  const { w, h, t, audio, assets } = state;
  const bg = ctx.createRadialGradient(w * 0.5, h * 0.5, 40, w * 0.5, h * 0.5, w * 0.72);
  bg.addColorStop(0, '#101432');
  bg.addColorStop(0.55, '#060818');
  bg.addColorStop(1, '#02030a');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  drawStarfield(ctx, w, h, t, 0.7, 0.55, '#93c5fd', 0.15);

  // Dark Antigravity 2.0 Desktop Shell framing the awakening
  const shellAlpha = smoothstep(0.3, 1.4, t) * 0.88;
  const fullCmd = '/execute me --model gemini-4-neon --no-repeat-bug';
  const cmdChars = Math.floor(clamp(t / 3.4, 0.08, 1) * fullCmd.length);
  drawAntigravityAppFrame(ctx, w, h, {
    theme: 'dark',
    alpha: shellAlpha,
    marginX: 88,
    marginTop: 42,
    marginBottom: 140,
    convoTitle: 'world.execute(me);',
    auxTab: 'Subagents',
    auxLines: [
      { text: '● Starlight-Compiler [ACTIVE]', color: '#38bdf8' },
      { text: '$ agy boot --no-repeat-bug', color: '#34d399' },
      { text: `○ Pieces: ${Math.floor(clamp(t / 5, 0, 1) * 2200)} / 2200`, color: '#c4b5fd' },
      { text: '○ anti_repeat_guard: ON', color: '#fbbf24' },
    ],
    composerText: fullCmd.slice(0, cmdChars),
    t,
  });

  // 4-color Gemini prism ribbon rails flowing behind chat canvas
  const ribbonColors = ['#38bdf8', '#818cf8', '#f472b6', '#fbbf24'];
  ctx.save();
  for (let i = 0; i < 4; i++) {
    const yBase = h * (0.40 + i * 0.05);
    const prog = clamp((t - i * 0.35) / 2.2, 0, 1);
    ctx.beginPath();
    for (let x = 0; x <= w * prog; x += 24) {
      const y = yBase + Math.sin(x * 0.005 + t * 3 + i) * (24 + audio.mid * 35);
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = ribbonColors[i];
    ctx.globalAlpha = 0.42;
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  ctx.restore();

  // Central particle awakening inside Chat Canvas
  const cx = w * 0.5;
  const cy = h * 0.44;
  const morph = smoothstep(2.2, 6.2, t);
  const spriteFade = smoothstep(5.4, 7.0, t);

  const ptsCloud = assets.pts.gaze || assets.pts.idle;
  if (ptsCloud) {
    drawSpriteParticleMorph(ctx, ptsCloud, cx, cy, 620, morph, t, audio.beatPulse);
  }
  const heroColor = assets.sprites.gaze_color || assets.sprites.idle_color;
  if (spriteFade > 0.02 && heroColor) {
    drawSprite(ctx, heroColor, cx, cy + 290, 620, spriteFade);
  }

  drawSparkle(ctx, cx, cy, (34 + audio.beatPulse * 14) * (1 - spriteFade * 0.6), t * 0.8, '#60a5fa', '#ffffff', 22);
}

// SHOT 2: 7.61 - 15.00 | Light Antigravity Settings + Implementation Plan Artifact + Proceed Trigger
function renderShot2IvoryInit(ctx, state) {
  const { w, h, t, audio, assets } = state;
  const local = t - 7.61;
  const grad = ctx.createRadialGradient(w * 0.5, h * 0.5, 20, w * 0.5, h * 0.5, w * 0.78);
  grad.addColorStop(0, '#fcfaf4');
  grad.addColorStop(1, '#eae4d5');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Subtle architectural grid
  ctx.save();
  ctx.strokeStyle = 'rgba(49, 46, 129, 0.065)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let x = 0; x < w; x += 64) { ctx.moveTo(x, 0); ctx.lineTo(x, h); }
  for (let y = 0; y < h; y += 64) { ctx.moveTo(0, y); ctx.lineTo(w, y); }
  ctx.stroke();
  ctx.restore();

  // Light Appearance Antigravity 2.0 App Shell
  drawAntigravityAppFrame(ctx, w, h, {
    theme: 'light',
    alpha: 0.90,
    marginX: 88,
    marginTop: 42,
    marginBottom: 140,
    policyLabel: 'Sandbox: ON',
    policyColor: '#059669',
    sidebarItems: [
      { label: '+ New Conversation', active: false },
      { label: 'Projects / world-execute-me', active: false },
      { label: 'Scheduled Tasks', active: false },
      { label: 'Skills & Customizations', active: false },
      { label: 'Settings > Global Settings', active: true },
    ],
    convoTitle: 'world.init(params);',
    auxTab: 'Artifacts',
    auxLines: [
      { text: 'Model: Gemini 4 Neon (High)', color: '#4f46e5' },
      { text: 'Policy: proceed-in-sandbox', color: '#059669' },
      { text: 'Internet: allow', color: '#312e81' },
      { text: 'Theme: Ivory Light', color: '#b45309' },
    ],
    showComposer: false,
    t,
  });

  // Left-center Gemini dark silhouette inside chat canvas
  const slideIn = easeOutExpo(clamp(local / 1.1, 0, 1));
  const charX = lerp(w * 0.25, w * 0.34, slideIn);
  const darkHero = assets.sprites.gaze_dark || assets.sprites.idle_dark;
  if (darkHero) {
    drawSprite(ctx, darkHero, charX, h * 0.84, 640, 0.94);
  }

  // Center-right Implementation Plan Artifact Card with auto-pressing Proceed CTA
  const proceedPressed = t >= 13.70;
  drawAntigravityArtifactCard(ctx, w * 0.44, 155, 590, 260, {
    title: 'implementation_plan.md',
    badge: 'PLAN MODE',
    theme: 'light',
    accent: '#4f46e5',
    proceedLabel: 'Proceed ▶',
    proceedPressed,
    lines: [
      { text: '# World Initialization Blueprint', color: '#1e1b4b' },
      { text: '✓ Fill in data parameters [144/144]', color: '#059669' },
      { text: '✓ anti_depression_guard: ENABLED (maybe)', color: '#4f46e5' },
      { text: '▶ $ agy sim --target="GEMINI" --130bpm', color: '#b45309' },
    ],
  });

  // Compact 12x8 Parameter Matrix below plan card
  const mx0 = w * 0.44 + 14;
  const my0 = 440;
  const activeCells = Math.floor(clamp(local / 5.2, 0, 1) * 96);
  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 12; col++) {
      const idx = row * 12 + col;
      const lit = idx <= activeCells;
      ctx.fillStyle = lit
        ? (idx % 7 === 0 ? '#d97706' : idx % 3 === 0 ? '#4f46e5' : 'rgba(79,70,229,0.52)')
        : 'rgba(30,27,75,0.08)';
      ctx.fillRect(mx0 + col * 28, my0 + row * 28, 22, 22);
    }
  }

  drawSparkle(ctx, w * 0.72, 550, 32 + audio.beatPulse * 14, t, '#4f46e5', '#d97706', 0);

  // Pre-drop singularity implosion (14.1s -> 15.0s)
  if (t > 14.1) {
    const f = Math.pow((t - 14.1) / 0.9, 2.2);
    ctx.fillStyle = `rgba(255, 255, 255, ${clamp(f, 0, 0.95)})`;
    ctx.fillRect(0, 0, w, h);
  }
}

// SHOT 3: 15.00 - 29.77 | EPIC DROP 1: Starlight Moon, Water Reflection, 12 Sparkle Wings & Prism Explosion
function renderShot3GenesisDrop(ctx, state) {
  const { w, h, t, audio, assets } = state;
  const local = t - 15.00;
  const waterY = h * 0.72;

  // Deep Gemini indigo cosmos sky
  const sky = ctx.createLinearGradient(0, 0, 0, waterY);
  sky.addColorStop(0, '#040615');
  sky.addColorStop(0.65, '#131642');
  sky.addColorStop(1, '#2d246c');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, waterY);

  const sea = ctx.createLinearGradient(0, waterY, 0, h);
  sea.addColorStop(0, '#181446');
  sea.addColorStop(1, '#04050f');
  ctx.fillStyle = sea;
  ctx.fillRect(0, waterY, w, h - waterY);

  drawStarfield(ctx, w, h, t, 1.3 + audio.bass * 0.6, 0.7, '#c4b5fd', 0.45);

  if (local < 7.5) {
    // Subshot 3A (15.00 - 22.50): Starlight Moon + Gemini Gaze Silhouette + 12 Sparkle Light Wings
    const moonX = w * 0.67;
    const moonY = h * 0.43;
    const moonR = 215 * (1 + audio.beatPulse * 0.045);

    const mg = ctx.createRadialGradient(moonX, moonY, moonR * 0.2, moonX, moonY, moonR * 1.9);
    mg.addColorStop(0, '#eef2ff');
    mg.addColorStop(0.45, 'rgba(167, 139, 250, 0.55)');
    mg.addColorStop(1, 'transparent');
    ctx.fillStyle = mg;
    ctx.beginPath();
    ctx.arc(moonX, moonY, moonR * 1.9, 0, TAU);
    ctx.fill();

    // Glowing star moon disk
    ctx.save();
    ctx.beginPath();
    ctx.arc(moonX, moonY, moonR, 0, TAU);
    ctx.fillStyle = '#e0e7ff';
    ctx.shadowBlur = 45;
    ctx.shadowColor = '#818cf8';
    ctx.fill();
    ctx.restore();

    // 12 Procedural Sparkle Light Wings fanning out behind Gemini
    const wingOpen = easeOutExpo(clamp(local / 1.1, 0, 1));
    ctx.save();
    for (let side of [-1, 1]) {
      for (let i = 0; i < 6; i++) {
        const ang = (side === 1 ? -0.35 : Math.PI + 0.35) + side * (i - 2.5) * 0.19 * wingOpen;
        const len = (300 + i * 44 + (audio.spectrum[i * 3] || 0.2) * 150) * wingOpen;
        const wx = moonX + Math.cos(ang) * len;
        const wy = moonY + 30 + Math.sin(ang) * len * 0.72;
        const perp = ang + Math.PI * 0.5;
        const featherW = 24 - i * 2.5;

        const grad = ctx.createLinearGradient(moonX, moonY + 30, wx, wy);
        grad.addColorStop(0, 'rgba(255,255,255,0.42)');
        grad.addColorStop(0.5, i % 2 === 0 ? 'rgba(96,165,250,0.45)' : 'rgba(244,114,182,0.45)');
        grad.addColorStop(1, 'transparent');

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(moonX, moonY + 30);
        ctx.lineTo(wx + Math.cos(perp) * featherW, wy + Math.sin(perp) * featherW);
        ctx.lineTo(wx, wy);
        ctx.lineTo(wx - Math.cos(perp) * featherW, wy - Math.sin(perp) * featherW);
        ctx.closePath();
        ctx.fill();

        ctx.strokeStyle = 'rgba(224,231,255,0.65)';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(moonX, moonY + 30);
        ctx.lineTo(wx, wy);
        ctx.stroke();

        if (wingOpen > 0.4) {
          drawSparkle(ctx, wx, wy, 14 + audio.beatPulse * 8, t + i, '#a78bfa', '#ffffff', 16);
        }
      }
    }
    ctx.restore();

    // Gemini Gaze silhouette + animated water reflection
    const heroSprite = assets.sprites.gaze_dark || assets.sprites.idle_dark;
    if (heroSprite) {
      drawWaterReflection(ctx, heroSprite, moonX, waterY + 6, 620, t, 0.34);
      drawSprite(ctx, heroSprite, moonX, waterY + 6, 620, 0.98);
    }

    // Horizon glow line + water ripples
    ctx.strokeStyle = 'rgba(196, 181, 253, 0.75)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, waterY);
    ctx.lineTo(w, waterY);
    ctx.stroke();

    // Editorial Left Title Reveal
    const titleIn = easeOutExpo(clamp(local / 1.3, 0, 1));
    ctx.save();
    ctx.globalAlpha = titleIn;
    ctx.textAlign = 'left';
    ctx.fillStyle = '#f8fafc';
    ctx.font = '800 92px "Segoe UI Variable", "Segoe UI", sans-serif';
    ctx.fillText('world.', 140, 390);
    ctx.fillStyle = '#a78bfa';
    ctx.fillText('execute(', 140, 492);
    ctx.fillStyle = '#38bdf8';
    ctx.font = 'italic 800 92px "Segoe UI Variable", "Segoe UI", sans-serif';
    ctx.fillText('me);', 515, 492);

    ctx.font = '600 22px "Cascadia Code", "Consolas", monospace';
    ctx.fillStyle = '#fbbf24';
    ctx.fillText('GEMINI // STARLIGHT COMPILER · 130 BPM', 144, 560);
    ctx.restore();
  } else {
    // Subshot 3B (22.50 - 29.77): Detailed 3D Dual-Nested Starlight Prism + Astrolabe Dial + Perspective Floor
    const p = clamp((local - 7.5) / 7.27, 0, 1);
    const cx = w * 0.5;
    const cy = h * 0.45;
    const floorY = h * 0.75;

    drawPerspectiveFloor(ctx, w, h, t, floorY, '#818cf8', 0.24);

    // Symmetrical 32-bar circular audio equalizer pedestal on floor
    ctx.save();
    for (let b = 0; b < 32; b++) {
      const u = (b / 31) - 0.5;
      const bx = cx + u * 860;
      const bh = 18 + audio.spectrum[b] * 92;
      ctx.fillStyle = b % 2 ? 'rgba(96, 165, 250, 0.42)' : 'rgba(244, 114, 182, 0.38)';
      ctx.fillRect(bx - 7, floorY - bh, 14, bh);
    }
    ctx.restore();

    // Precision 72-tick Astrolabe Orbit Rings + Orbiting Satellite Nodes
    for (let r = 0; r < 3; r++) {
      ctx.save();
      ctx.translate(cx, cy);
      const rotAng = t * (0.4 + r * 0.25) * (r % 2 ? 1 : -1);
      ctx.rotate(rotAng);
      ctx.scale(1, 0.42 + r * 0.16);
      const rr = 250 + r * 72;
      ctx.beginPath();
      ctx.arc(0, 0, rr, 0, TAU);
      ctx.strokeStyle = r === 1 ? '#fbbf24' : '#60a5fa';
      ctx.lineWidth = r === 1 ? 2.4 : 1.6;
      ctx.stroke();

      // 72-tick astrolabe marks on middle & outer rings
      if (r >= 1) {
        for (let tk = 0; tk < 36; tk++) {
          const ta = (tk / 36) * TAU;
          const len = tk % 3 === 0 ? 14 : 6;
          ctx.beginPath();
          ctx.moveTo(Math.cos(ta) * (rr - len), Math.sin(ta) * (rr - len));
          ctx.lineTo(Math.cos(ta) * rr, Math.sin(ta) * rr);
          ctx.strokeStyle = tk % 3 === 0 ? '#fde68a' : 'rgba(199, 210, 254, 0.45)';
          ctx.lineWidth = 1.2;
          ctx.stroke();
        }
      }
      // Orbiting satellite gem
      const satA = t * (r % 2 ? -1.8 : 1.4) + r * 2;
      drawSparkle(ctx, Math.cos(satA) * rr, Math.sin(satA) * rr, 14, t * 2, r === 1 ? '#fbbf24' : '#38bdf8', '#ffffff', 12);
      ctx.restore();
    }

    // 24 Rising helical star-dust motes around prism
    ctx.save();
    for (let m = 0; m < 24; m++) {
      const f = ((t * 0.35 + m / 24) % 1);
      const ma = f * TAU * 2 + m * 0.6;
      const mr = 140 + Math.sin(f * Math.PI) * 140;
      const mx = cx + Math.cos(ma) * mr;
      const my = lerp(floorY - 10, cy - 240, f);
      ctx.fillStyle = m % 2 ? 'rgba(167, 139, 250, 0.72)' : 'rgba(103, 232, 249, 0.72)';
      ctx.beginPath(); ctx.arc(mx, my, 2.8, 0, TAU); ctx.fill();
    }
    ctx.restore();

    // Outer 3D Octahedron Prism with Translucent Glass Facets & Luminous Vertex Nodes
    const exp = smoothstep(0.65, 0.98, p);
    const rad = 1.48 * (1 + audio.beatPulse * 0.12) + exp * 1.4;
    const verts = [
      { x: 0, y: rad * 1.38, z: 0 }, { x: 0, y: -rad * 1.38, z: 0 },
      { x: rad, y: 0, z: 0 }, { x: -rad, y: 0, z: 0 },
      { x: 0, y: 0, z: rad }, { x: 0, y: 0, z: -rad },
    ];
    const faces = [[0,2,4],[0,4,3],[0,3,5],[0,5,2],[1,2,4],[1,4,3],[1,3,5],[1,5,2]];
    const edges = [[0,2],[0,3],[0,4],[0,5],[1,2],[1,3],[1,4],[1,5],[2,4],[4,3],[3,5],[5,2]];
    const proj = verts.map((v) => project3D(rotate3D(v, t * 0.65, t * 1.05, 0.2), w, h, 780, 4.2));

    ctx.save();
    const shiftY = cy - h * 0.5;
    faces.forEach((f, fi) => {
      const a = proj[f[0]], b = proj[f[1]], c = proj[f[2]];
      if (!a || !b || !c) return;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y + shiftY); ctx.lineTo(b.x, b.y + shiftY); ctx.lineTo(c.x, c.y + shiftY);
      ctx.closePath();
      ctx.fillStyle = fi % 2 === 0 ? 'rgba(99, 102, 241, 0.16)' : 'rgba(56, 189, 248, 0.12)';
      ctx.fill();
    });

    ctx.strokeStyle = '#e0e7ff';
    ctx.lineWidth = 3;
    ctx.shadowBlur = 22;
    ctx.shadowColor = '#a78bfa';
    for (const [a, b] of edges) {
      if (!proj[a] || !proj[b]) continue;
      ctx.beginPath();
      ctx.moveTo(proj[a].x, proj[a].y + shiftY);
      ctx.lineTo(proj[b].x, proj[b].y + shiftY);
      ctx.stroke();
    }
    ctx.shadowBlur = 0;

    // Inner counter-rotating Golden Polyhedron Core
    const inRad = rad * 0.52;
    const inVerts = [
      { x: 0, y: inRad * 1.3, z: 0 }, { x: 0, y: -inRad * 1.3, z: 0 },
      { x: inRad, y: 0, z: 0 }, { x: -inRad, y: 0, z: 0 },
      { x: 0, y: 0, z: inRad }, { x: 0, y: 0, z: -inRad },
    ];
    const inProj = inVerts.map((v) => project3D(rotate3D(v, -t * 0.9, -t * 1.35, -0.3), w, h, 780, 4.2));
    ctx.strokeStyle = '#fde68a';
    ctx.lineWidth = 2;
    for (const [a, b] of edges) {
      if (!inProj[a] || !inProj[b]) continue;
      ctx.beginPath();
      ctx.moveTo(inProj[a].x, inProj[a].y + shiftY);
      ctx.lineTo(inProj[b].x, inProj[b].y + shiftY);
      ctx.stroke();
    }

    // Glowing vertices on outer prism
    proj.forEach((pv) => {
      if (!pv) return;
      drawSparkle(ctx, pv.x, pv.y + shiftY, 12 + audio.beatPulse * 5, t * 2, '#60a5fa', '#ffffff', 12);
    });
    ctx.restore();

    drawSparkle(ctx, cx, cy, 56 + audio.beatPulse * 20, t * 1.4, '#f472b6', '#ffffff', 28);
  }

  // Drop impact flash at 15.00s
  if (local < 0.7) {
    ctx.fillStyle = `rgba(238, 242, 255, ${(1 - local / 0.7) * 0.9})`;
    ctx.fillRect(0, 0, w, h);
  }
}

// SHOT 4: 29.77 - 44.54 | High-Density Geometric Offering (4D Tesseract Crystal, Polar Astrolabe, Silk Sine, Infinity Manifold)
function renderShot4Geometric(ctx, state) {
  const { w, h, t, audio, assets } = state;
  const cx = w * 0.5;
  const cy = h * 0.47;

  drawAuroraBackdrop(ctx, w, h, t, '#164e63', '#312e81', '#070b1e');
  drawPerspectiveFloor(ctx, w, h, t, h * 0.72, '#22d3ee', 0.22);
  drawStarfield(ctx, w, h, t, 0.55, 0.55, '#67e8f9', 0.15);

  if (t < 33.46) {
    // 4A: 2200-particle Gemini + Dimension Energy Beams + 4D Coordinate Axes & Projected Floor Shadow
    const p = clamp((t - 29.77) / 3.69, 0, 1);
    const leftX = w * 0.30;
    const rightX = w * 0.67;
    const floorY = h * 0.72;

    // 4x4 4D Rotation Matrix subtle watermark in upper center backdrop
    ctx.save();
    ctx.font = '600 13px "Cascadia Code", monospace';
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(103, 232, 249, 0.16)';
    const cT = Math.cos(t).toFixed(2), sT = Math.sin(t).toFixed(2);
    ctx.fillText(`R_4D(XW,YW) = [ ${cT}  -${sT}   0.00   0.00 ]`, cx, 118);
    ctx.fillText(`              [ ${sT}   ${cT}   0.00   0.00 ]`, cx, 138);
    ctx.restore();

    // Bezier Starlight Dimension Transfer Beams linking PointSet Gemini -> 4D Tesseract
    ctx.save();
    for (let b = 0; b < 6; b++) {
      const sy = cy - 110 + b * 46;
      const ey = cy - 85 + b * 36;
      const ctrlY = cy + Math.sin(t * 2 + b) * 75;
      ctx.beginPath();
      ctx.moveTo(leftX + 115, sy);
      ctx.quadraticCurveTo(cx, ctrlY, rightX - 150, ey);
      ctx.strokeStyle = b % 2 ? 'rgba(56, 189, 248, 0.24)' : 'rgba(244, 114, 182, 0.22)';
      ctx.lineWidth = 1.4;
      ctx.stroke();

      // Traveling coordinate data mote along bezier bridge
      const u = ((t * 0.85 + b * 0.17) % 1);
      const qx = (1 - u) * (1 - u) * (leftX + 115) + 2 * (1 - u) * u * cx + u * u * (rightX - 150);
      const qy = (1 - u) * (1 - u) * sy + 2 * (1 - u) * u * ctrlY + u * u * ey;
      ctx.fillStyle = b % 2 ? '#67e8f9' : '#f472b6';
      ctx.beginPath(); ctx.arc(qx, qy, 3.6, 0, TAU); ctx.fill();
    }
    ctx.restore();

    // Holographic Ground Emitter Base & Vertical Scan Ring on Particle Gemini
    ctx.save();
    for (let r = 0; r < 2; r++) {
      ctx.beginPath();
      ctx.ellipse(leftX, floorY + 62, 165 - r * 42, 34 - r * 8, 0, 0, TAU);
      ctx.strokeStyle = r === 0 ? 'rgba(56, 189, 248, 0.55)' : 'rgba(192, 132, 252, 0.45)';
      ctx.lineWidth = 1.6;
      ctx.stroke();
    }
    for (let r = 0; r < 2; r++) {
      ctx.beginPath();
      ctx.ellipse(leftX, cy + 40, 210 + r * 45, 72 + r * 18, r === 0 ? 0.18 : -0.18, 0, TAU);
      ctx.strokeStyle = r === 0 ? 'rgba(56, 189, 248, 0.45)' : 'rgba(192, 132, 252, 0.38)';
      ctx.lineWidth = 1.6;
      ctx.stroke();
    }
    ctx.restore();

    const heroColor = assets.sprites.gaze_color || assets.sprites.idle_color;
    if (heroColor) {
      drawSprite(ctx, heroColor, leftX, cy + 320, 660, 0.32 + audio.beatPulse * 0.12);
    }
    const ptsCloud = assets.pts.gaze || assets.pts.idle;
    if (ptsCloud) {
      ctx.save();
      const pts = ptsCloud.points;
      const targetH = 660;
      const targetW = targetH * (ptsCloud.aspect || 0.56);
      for (let i = 0; i < pts.length; i++) {
        const [nx, ny, r, g, b] = pts[i];
        const drift = Math.sin(t * 2.8 + i * 0.13) * (3 + p * 8);
        const px = leftX + nx * targetW + drift;
        const py = cy - 10 + ny * targetH + Math.cos(t * 2.4 + i * 0.17) * 3;
        const sz = (i % 7 === 0 ? 3.8 : 2.6) + audio.beatPulse * 0.9;
        ctx.fillStyle = `rgba(${Math.min(255, r + 45)}, ${Math.min(255, g + 45)}, ${Math.min(255, b + 55)}, 0.94)`;
        ctx.fillRect(px - sz * 0.5, py - sz * 0.5, sz, sz);
      }
      ctx.restore();
    }

    // Sweeping horizontal hologram scan ring across Gemini
    const scanY = cy - 260 + ((t * 140) % 520);
    ctx.save();
    ctx.strokeStyle = 'rgba(103, 232, 249, 0.65)';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(leftX, scanY, 175, 22, 0, 0, TAU); ctx.stroke();
    ctx.restore();

    const axw = t * 0.95;
    const ayw = t * 0.68;
    const azw = t * 0.45;
    const pts4 = TESSERACT.vertices.map((v) => {
      const p4 = project4DTo3D(v, axw, ayw, azw, 2.8);
      const r3 = rotate3D({ x: p4.x * 0.70, y: p4.y * 0.70, z: p4.z * 0.70 }, 0.35, t * 0.45, 0);
      return { p3: r3, pr: project3D(r3, w, h, 600, 4.4), wVal: p4.w };
    });

    const shiftX = rightX - w * 0.5;
    const shiftY = cy - h * 0.5;

    // 4D Tesseract Floor Projection Shadow & Dual Calibrated Orbit Rings
    ctx.save();
    ctx.beginPath(); ctx.ellipse(rightX, floorY + 46, 170, 32, 0, 0, TAU);
    ctx.fillStyle = 'rgba(34, 211, 238, 0.10)'; ctx.fill();
    ctx.strokeStyle = 'rgba(34, 211, 238, 0.42)'; ctx.lineWidth = 1.5; ctx.stroke();

    // Dual dimension astrolabe rings around tesseract
    for (let dr = 0; dr < 2; dr++) {
      ctx.save();
      ctx.translate(rightX, cy);
      ctx.rotate(t * (dr === 0 ? 0.35 : -0.45));
      ctx.beginPath(); ctx.arc(0, 0, 235 + dr * 32, 0, TAU);
      ctx.strokeStyle = dr === 0 ? 'rgba(56, 189, 248, 0.32)' : 'rgba(244, 114, 182, 0.25)';
      ctx.setLineDash(dr === 0 ? [10, 8] : [4, 10]);
      ctx.stroke();
      ctx.restore();
    }

    // X / Y / Z / W 4D Coordinate Axes radiating from rightX, cy
    const axes4D = [
      { ang: 0, col: '#38bdf8', lbl: '+X' },
      { ang: -Math.PI * 0.5, col: '#34d399', lbl: '+Y' },
      { ang: Math.PI * 0.78, col: '#c084fc', lbl: '+Z' },
      { ang: -Math.PI * 0.22, col: '#f472b6', lbl: '+W' },
    ];
    axes4D.forEach((ax) => {
      const len = 250;
      const ex = rightX + Math.cos(ax.ang) * len;
      const ey = cy + Math.sin(ax.ang) * len;
      ctx.strokeStyle = ax.col + '88';
      ctx.lineWidth = 1.4;
      ctx.setLineDash([4, 4]);
      ctx.beginPath(); ctx.moveTo(rightX, cy); ctx.lineTo(ex, ey); ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = ax.col;
      ctx.font = '700 13px "Cascadia Code", monospace';
      ctx.fillText(ax.lbl, ex + Math.cos(ax.ang) * 14, ey + Math.sin(ax.ang) * 14);
    });

    const quadFaces = [
      [0,1,3,2],[4,5,7,6],[0,1,5,4],[2,3,7,6],[0,2,6,4],[1,3,7,5],
      [8,9,11,10],[12,13,15,14],[8,9,13,12],[10,11,15,14],[8,10,14,12],[9,11,15,13],
    ];
    quadFaces.forEach((f, fi) => {
      const ps = f.map((idx) => pts4[idx].pr);
      if (ps.some((q) => !q)) return;
      ctx.beginPath();
      ps.forEach((q, qi) => (qi === 0 ? ctx.moveTo(q.x + shiftX, q.y + shiftY) : ctx.lineTo(q.x + shiftX, q.y + shiftY)));
      ctx.closePath();
      ctx.fillStyle = fi < 6 ? 'rgba(34, 211, 238, 0.06)' : 'rgba(167, 139, 250, 0.08)';
      ctx.fill();
    });

    ctx.lineWidth = 2.2;
    ctx.shadowBlur = 14;
    ctx.shadowColor = '#22d3ee';
    for (const [a, b] of TESSERACT.edges) {
      const pa = pts4[a].pr, pb = pts4[b].pr;
      if (!pa || !pb) continue;
      const isBridge = (a ^ b) === 8;
      ctx.strokeStyle = isBridge ? 'rgba(244, 114, 182, 0.78)' : 'rgba(103, 232, 249, 0.94)';
      ctx.beginPath();
      ctx.moveTo(pa.x + shiftX, pa.y + shiftY);
      ctx.lineTo(pb.x + shiftX, pb.y + shiftY);
      ctx.stroke();
    }
    ctx.shadowBlur = 0;

    pts4.forEach((v, idx) => {
      if (!v.pr) return;
      ctx.fillStyle = idx >= 8 ? '#f472b6' : '#ffffff';
      ctx.beginPath();
      ctx.arc(v.pr.x + shiftX, v.pr.y + shiftY, 3.6 + audio.beatPulse * 1.4, 0, TAU);
      ctx.fill();
    });
    ctx.restore();

    drawSparkle(ctx, rightX, cy, 24 + audio.beatPulse * 10, t, '#67e8f9', '#ffffff', 16);
    drawGlassTerminal(ctx, 48, 36, 360, 140, 'DIMENSION // N4_PROJECTION', [
      { text: `θ_XW = ${(axw % TAU).toFixed(2)} rad`, color: '#67e8f9' },
      { text: `θ_YW = ${(ayw % TAU).toFixed(2)} rad`, color: '#c4b5fd' },
      { text: `POINTS = 2,200 // VERTS = 16`, color: '#fbbf24' },
    ], '#22d3ee');
  } else if (t < 37.15) {
    // 4B: Rotating Pi Digit Ring + Polygon Inscribed Approximation + Unrolled Golden C=2pi*r Ruler
    const p = clamp((t - 33.46) / 3.69, 0, 1);
    const sweepAng = t * 2.4;
    const outerR = 295;

    ctx.save();
    const wg = ctx.createRadialGradient(cx, cy, 20, cx, cy, outerR);
    wg.addColorStop(0, 'rgba(251, 191, 36, 0.05)');
    wg.addColorStop(1, 'rgba(56, 189, 248, 0.24)');
    ctx.fillStyle = wg;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, outerR, sweepAng - 1.1, sweepAng);
    ctx.closePath();
    ctx.fill();

    // 360° Fine radial audio spectrum needles around outer circle
    for (let i = 0; i < 72; i++) {
      const a = (i / 72) * TAU + t * 0.12;
      const spec = audio.spectrum[i % 32] || 0.2;
      const tick = (i % 6 === 0 ? 22 : 10) + spec * 24;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * outerR, cy + Math.sin(a) * outerR);
      ctx.lineTo(cx + Math.cos(a) * (outerR + tick), cy + Math.sin(a) * (outerR + tick));
      ctx.strokeStyle = i % 6 === 0 ? '#fbbf24' : 'rgba(103, 232, 249, 0.45)';
      ctx.lineWidth = i % 6 === 0 ? 2.2 : 1.1;
      ctx.stroke();
    }

    // Rotating Ring of Pi Digits around perimeter
    const piStr = '3.1415926535897932384626433832795028841971';
    ctx.font = '700 13px "Cascadia Code", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (let d = 0; d < piStr.length; d++) {
      const da = (d / piStr.length) * TAU + t * 0.18;
      const dr = outerR + 44;
      ctx.save();
      ctx.translate(cx + Math.cos(da) * dr, cy + Math.sin(da) * dr);
      ctx.rotate(da + Math.PI * 0.5);
      ctx.fillStyle = d < 4 ? '#fde68a' : 'rgba(165, 243, 252, 0.62)';
      ctx.fillText(piStr[d], 0, 0);
      ctx.restore();
    }

    // Archimedes Inscribed & Circumscribed Regular Polygon Convergence (6 -> 12 -> 24 sides)
    const sides = p < 0.35 ? 6 : p < 0.72 ? 12 : 24;
    drawPolygon(ctx, cx, cy, outerR * 0.94, sides, t * 0.25, 'rgba(244, 114, 182, 0.52)', 1.8);
    drawPolygon(ctx, cx, cy, outerR * 1.02, sides, -t * 0.25, 'rgba(251, 191, 36, 0.32)', 1.2);

    for (let k = 0; k < 6; k++) {
      const r = (88 + k * 39) * (1 + audio.beatPulse * 0.025);
      const a0 = t * (k % 2 ? -0.6 : 0.85) + k;
      ctx.beginPath();
      ctx.arc(cx, cy, r, a0, a0 + TAU * clamp(p * 1.35 - k * 0.08, 0.25, 1));
      ctx.strokeStyle = k === 3 ? '#fbbf24' : k === 5 ? '#f472b6' : '#38bdf8';
      ctx.lineWidth = k === 3 ? 3.2 : 1.8;
      ctx.stroke();
    }

    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(sweepAng) * outerR, cy + Math.sin(sweepAng) * outerR);
    ctx.stroke();

    // Unrolled Golden Circumference Ruler C = 2πr below circle
    const ruleY = cy + outerR + 48;
    const ruleW = 760;
    const rx0 = cx - ruleW * 0.5;
    const unwrapFrac = easeOutExpo(clamp(p * 1.15, 0.08, 1));
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(rx0, ruleY); ctx.lineTo(rx0 + ruleW, ruleY); ctx.stroke();

    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.moveTo(rx0, ruleY); ctx.lineTo(rx0 + ruleW * unwrapFrac, ruleY); ctx.stroke();

    [['0', 0], ['πr', 0.5], ['C = 2πr', 1.0]].forEach(([lbl, pos]) => {
      const tx = rx0 + ruleW * pos;
      ctx.fillStyle = unwrapFrac >= pos - 0.03 ? '#fde68a' : '#64748b';
      ctx.beginPath(); ctx.arc(tx, ruleY, 4, 0, TAU); ctx.fill();
      ctx.font = '700 13px "Cascadia Code", monospace';
      ctx.fillText(lbl, tx, ruleY + 20);
    });
    ctx.restore();

    drawSparkle(ctx, cx + Math.cos(sweepAng) * outerR, cy + Math.sin(sweepAng) * outerR, 26, t, '#fbbf24', '#ffffff', 20);
    drawSparkle(ctx, cx, cy, 34 + audio.beatPulse * 12, -t, '#38bdf8', '#ffffff', 20);
    drawGlassTerminal(ctx, 48, 36, 360, 120, 'CIRCLE // CIRCUMFERENCE', [
      { text: `r = ${(outerR / 100).toFixed(2)}u  |  C = 2πr`, color: '#fbbf24' },
      { text: `θ = ${((sweepAng % TAU) * 57.2958).toFixed(1)}° | n = ${sides}-gon`, color: '#67e8f9' },
    ], '#fbbf24');

    // Right Geometric Ratio Telemetry Card
    drawGlassTerminal(ctx, w - 408, 120, 360, 148, 'ARCHIMEDES // PI_CONVERGE', [
      { text: 'π  = 3.1415926535...', color: '#fde68a' },
      { text: `s  = r·θ = ${(((sweepAng % TAU) * outerR) / 100).toFixed(2)}u`, color: '#67e8f9' },
      { text: `A  = πr² = ${(Math.PI * (outerR / 100) ** 2).toFixed(2)}u²`, color: '#f472b6' },
    ], '#38bdf8');
  } else if (t < 40.84) {
    // 4C: Dual-Scale Calculus Lab + Rotating Unit Phasor Circle + Derivative f'(x) + 3 Tangents w/ Normals & Osculating Circles
    const amp = 148 * (1 + audio.mid * 0.40);
    const freq = 0.0062;
    const phase = t * 3.4;

    ctx.save();
    // Sub-grid + Main grid + X-axis radian labels
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.05)';
    ctx.lineWidth = 1;
    for (let x = 0; x < w; x += 40) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
    for (let y = 0; y < h; y += 40) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }

    ctx.strokeStyle = 'rgba(56, 189, 248, 0.13)';
    for (let x = 0; x < w; x += 160) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
    for (let y = 0; y < h; y += 160) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
    ctx.beginPath(); ctx.moveTo(0, cy); ctx.lineTo(w, cy); ctx.stroke();

    // Radian axis labels along midline
    ctx.font = '600 12px "Cascadia Code", monospace';
    ctx.fillStyle = 'rgba(148, 163, 184, 0.65)';
    ctx.textAlign = 'center';
    ['π/2', 'π', '3π/2', '2π', '5π/2'].forEach((lbl, idx) => {
      const lx = w * (0.28 + idx * 0.14);
      ctx.fillText(lbl, lx, cy + 18);
    });

    // Integral shaded area under primary sine wave
    ctx.beginPath();
    ctx.moveTo(0, cy);
    for (let x = 0; x <= w; x += 14) {
      const env = 0.74 + 0.26 * Math.sin(x * 0.002 + t);
      ctx.lineTo(x, cy + Math.sin(x * freq + phase) * amp * env);
    }
    ctx.lineTo(w, cy);
    ctx.closePath();
    const areaG = ctx.createLinearGradient(0, cy - amp, 0, cy + amp);
    areaG.addColorStop(0, 'rgba(34, 211, 238, 0.14)');
    areaG.addColorStop(0.5, 'rgba(34, 211, 238, 0.02)');
    areaG.addColorStop(1, 'rgba(129, 140, 248, 0.14)');
    ctx.fillStyle = areaG;
    ctx.fill();

    // 23 Silk Sine harmonics
    for (let l = -11; l <= 11; l++) {
      ctx.beginPath();
      for (let x = 0; x <= w; x += 14) {
        const env = 0.74 + 0.26 * Math.sin(x * 0.002 + t);
        const y = cy + l * 7 + Math.sin(x * freq + phase + l * 0.14) * amp * env;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      const alpha = l === 0 ? 0.98 : (1 - Math.abs(l) / 12) * 0.34;
      ctx.strokeStyle = l === 0 ? '#67e8f9' : l > 0 ? `rgba(129, 140, 248, ${alpha})` : `rgba(34, 211, 238, ${alpha})`;
      ctx.lineWidth = l === 0 ? 3.8 : 1.25;
      ctx.stroke();
    }

    // Dashed Golden Derivative Cosine Wave f'(x)
    ctx.save();
    ctx.setLineDash([7, 7]);
    ctx.beginPath();
    for (let x = 0; x <= w; x += 16) {
      const env = 0.74 + 0.26 * Math.sin(x * 0.002 + t);
      const dy = cy + Math.cos(x * freq + phase) * amp * 0.62 * env;
      if (x === 0) ctx.moveTo(x, dy);
      else ctx.lineTo(x, dy);
    }
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.45)';
    ctx.lineWidth = 1.8;
    ctx.stroke();
    ctx.restore();

    // Bottom-Left Rotating Unit Phasor Circle linked horizontally to wave start
    const phCx = 195;
    const phCy = cy + 205;
    const phR = 74;
    const phAng = w * 0.28 * freq + phase;
    ctx.save();
    ctx.fillStyle = 'rgba(7, 10, 24, 0.72)';
    ctx.strokeStyle = 'rgba(103, 232, 249, 0.55)';
    ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.arc(phCx, phCy, phR, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.2)';
    ctx.beginPath(); ctx.moveTo(phCx - phR, phCy); ctx.lineTo(phCx + phR, phCy);
    ctx.moveTo(phCx, phCy - phR); ctx.lineTo(phCx, phCy + phR); ctx.stroke();
    const pxEnd = phCx + Math.cos(phAng) * phR;
    const pyEnd = phCy + Math.sin(phAng) * phR;
    ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(phCx, phCy); ctx.lineTo(pxEnd, pyEnd); ctx.stroke();
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(pxEnd, pyEnd, 4.5, 0, TAU); ctx.fill();
    ctx.font = '700 11.5px "Cascadia Code", monospace';
    ctx.fillStyle = '#67e8f9'; ctx.textAlign = 'center';
    ctx.fillText('UNIT PHASOR e^{iωt}', phCx, phCy + phR + 20);
    ctx.restore();

    // 3 Dynamic Sliding Tangent Nodes with Normal Vectors, Osculating Circles & dy/dx readouts
    const slideXs = [0.32 + Math.sin(t * 0.7) * 0.04, 0.56 + Math.cos(t * 0.6) * 0.04, 0.78 + Math.sin(t * 0.8 + 1) * 0.04];
    slideXs.forEach((xr, idx) => {
      const tx = w * xr;
      const env = 0.74 + 0.26 * Math.sin(tx * 0.002 + t);
      const ty = cy + Math.sin(tx * freq + phase) * amp * env;
      const slope = freq * amp * env * Math.cos(tx * freq + phase);
      const len = 215;
      const dx = len / Math.sqrt(1 + slope * slope);
      const dy = dx * slope;

      // Vertical drop & Rise/Run triangle
      ctx.setLineDash([5, 5]);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.30)';
      ctx.beginPath(); ctx.moveTo(tx, cy); ctx.lineTo(tx, ty); ctx.stroke();
      ctx.setLineDash([]);

      // Normal vector perpendicular to curve
      const nLen = 82;
      const nx = -dy / len * nLen;
      const ny = dx / len * nLen;
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.62)';
      ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(tx + nx, ty + ny); ctx.stroke();

      // Faint Osculating Circle
      ctx.strokeStyle = idx === 1 ? 'rgba(192, 132, 252, 0.22)' : 'rgba(251, 191, 36, 0.18)';
      ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.arc(tx + nx * 0.7, ty + ny * 0.7, 56, 0, TAU); ctx.stroke();

      // Main Glowing Tangent Line
      const col = idx === 0 ? '#fbbf24' : idx === 1 ? '#38bdf8' : '#f472b6';
      ctx.strokeStyle = col;
      ctx.lineWidth = 3.2;
      ctx.shadowBlur = 14;
      ctx.shadowColor = col;
      ctx.beginPath();
      ctx.moveTo(tx - dx, ty - dy);
      ctx.lineTo(tx + dx, ty + dy);
      ctx.stroke();
      ctx.shadowBlur = 0;

      // Floating dy/dx badge
      ctx.font = '700 12px "Cascadia Code", monospace';
      ctx.fillStyle = col;
      ctx.textAlign = 'left';
      ctx.fillText(`dy/dx=${slope.toFixed(2)}`, tx + 14, ty - 18);

      drawSparkle(ctx, tx, ty, 22 + audio.beatPulse * 10, t * 2, col, '#ffffff', 20);
    });
    ctx.restore();

    drawGlassTerminal(ctx, 48, 36, 360, 108, "SINE_WAVE // TANGENT f'(x)", [
      { text: `f(x)=A·sin(ωx+φ) | f'(x)=Aω·cos()`, color: '#67e8f9' },
      { text: `t=${t.toFixed(2)}s | Δslope=LIVE`, color: '#fbbf24' },
    ], '#22d3ee');
  } else {
    const p = clamp((t - 40.84) / 3.70, 0, 1);
    const wallX = lerp(160, 410, smoothstep(0.28, 0.85, p));

    ctx.save();
    for (let ribbon = 0; ribbon < 22; ribbon++) {
      ctx.beginPath();
      for (let i = 0; i <= 140; i++) {
        const u = (i / 140) * TAU;
        const scale = 600 - ribbon * 13;
        const denom = 1 + Math.sin(u) * Math.sin(u);
        const ix = cx + (scale * Math.cos(u)) / denom;
        const iy = cy + (scale * Math.sin(u) * Math.cos(u)) / denom + Math.sin(u * 3 + t * 5 + ribbon) * 8;
        const clampedX = clamp(ix, wallX, w - wallX);
        if (i === 0) ctx.moveTo(clampedX, iy);
        else ctx.lineTo(clampedX, iy);
      }
      ctx.strokeStyle = ribbon % 2 === 0 ? 'rgba(56,189,248,0.52)' : 'rgba(244,114,182,0.44)';
      ctx.lineWidth = ribbon === 0 ? 3 : 1.5;
      ctx.stroke();
    }

    const fracs = ['1/2', '1/4', '1/8', '1/16', '1/32', 'ε → 0'];
    ctx.font = '700 15px "Cascadia Code", monospace';
    ctx.textAlign = 'center';
    fracs.forEach((lbl, idx) => {
      const fx = lerp(cx, w - wallX - 36, (idx + 1) / fracs.length);
      ctx.fillStyle = 'rgba(224, 242, 254, 0.72)';
      ctx.fillText(lbl, fx, cy + 230);
    });

    [wallX, w - wallX].forEach((wx) => {
      const g = ctx.createLinearGradient(wx - 45, 0, wx + 45, 0);
      g.addColorStop(0, 'transparent');
      g.addColorStop(0.5, 'rgba(244, 63, 94, 0.92)');
      g.addColorStop(1, 'transparent');
      ctx.fillStyle = g;
      ctx.fillRect(wx - 45, 0, 90, h);

      ctx.strokeStyle = '#fff1f2';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(wx, 70); ctx.lineTo(wx, h - 130); ctx.stroke();
    });
    ctx.restore();

    drawSparkle(ctx, cx, cy, 42 + audio.beatPulse * 14, t * 2, '#f43f5e', '#ffffff', 24);
  }
}

// SHOT 5: 44.54 - 59.31 | High-Craft Oscilloscope Lab (AC->DC), Cinema Eyes Closeup & AD->BC Chronos
function renderShot5PolarityChronos(ctx, state) {
  const { w, h, t, audio, assets } = state;
  const cx = w * 0.5;
  const cy = h * 0.48;

  if (t < 48.23) {
    // 5A: Cinema-Grade High-Voltage Bridge Rectifier Reactor (AC -> DC) (44.54 - 48.23)
    const p = clamp((t - 44.54) / 3.69, 0, 1);
    const isDC = t >= 46.38;
    const dcBlend = smoothstep(0.45, 0.62, p);
    const leftPoleX = 478;
    const rightPoleX = w - 478; // 1442 -> symmetric around cx=960
    const floorY = h * 0.72;
    const coreY = h * 0.45;

    drawAuroraBackdrop(
      ctx, w, h, t,
      isDC ? '#92400e' : '#0c4a6e',
      isDC ? '#4c1d95' : '#1e3a8a',
      '#050816'
    );
    drawPerspectiveFloor(ctx, w, h, t, floorY, isDC ? '#fbbf24' : '#38bdf8', 0.24);
    drawStarfield(ctx, w, h, t, 0.7, 0.48, isDC ? '#fde68a' : '#93c5fd', 0.18);

    // Subtle integrated Gemini energy core behind central rectifier
    const heroCore = assets.sprites.gaze_color || assets.sprites.idle_color;
    if (heroCore) {
      drawSprite(ctx, heroCore, cx, floorY + 20, 490, 0.22 + audio.beatPulse * 0.08);
    }

    // Background telemetry grid
    ctx.save();
    ctx.strokeStyle = isDC ? 'rgba(251, 191, 36, 0.08)' : 'rgba(56, 189, 248, 0.09)';
    ctx.lineWidth = 1;
    for (let x = leftPoleX; x <= rightPoleX; x += 64) {
      ctx.beginPath(); ctx.moveTo(x, 90); ctx.lineTo(x, floorY); ctx.stroke();
    }
    for (let y = 120; y <= floorY; y += 64) {
      ctx.beginPath(); ctx.moveTo(leftPoleX, y); ctx.lineTo(rightPoleX, y); ctx.stroke();
    }

    // Dual High-Voltage Electrode Towers flanking central stage
    const drawTower = (tx, label, col, charge) => {
      const topY = coreY - 190;
      const botY = floorY;
      ctx.fillStyle = 'rgba(10, 16, 36, 0.85)';
      ctx.strokeStyle = col;
      ctx.lineWidth = 2;
      ctx.fillRect(tx - 18, topY, 36, botY - topY);
      ctx.strokeRect(tx - 18, topY, 36, botY - topY);

      // Internal plasma energy bar
      const fillH = (botY - topY - 24) * clamp(charge, 0.2, 1);
      ctx.fillStyle = col + '66';
      ctx.fillRect(tx - 10, botY - 12 - fillH, 20, fillH);

      // Insulator discs along tower
      for (let d = 0; d < 6; d++) {
        const dy = topY + 46 + d * 48;
        if (dy < botY - 20) {
          ctx.fillStyle = col;
          ctx.fillRect(tx - 26, dy, 52, 4);
        }
      }

      // Glowing discharge sphere on top
      ctx.beginPath();
      ctx.arc(tx, topY - 16, 20 + audio.beatPulse * 4, 0, TAU);
      ctx.fillStyle = col;
      ctx.shadowBlur = 22;
      ctx.shadowColor = col;
      ctx.fill();
      ctx.shadowBlur = 0;

      ctx.font = '700 12px "Cascadia Code", monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#f8fafc';
      ctx.fillText(label, tx, botY + 22);
    };

    drawTower(leftPoleX, '~ AC IN', '#38bdf8', 0.65 + audio.bass * 0.35);
    drawTower(rightPoleX, isDC ? '= DC OUT' : '~ PHASE', isDC ? '#fbbf24' : '#818cf8', isDC ? 0.95 : 0.6 + audio.mid * 0.35);

    // Deterministic Fractal Lightning Arcs (Left AC Half, and full-span before DC lock)
    const arcSpanEnd = isDC ? cx - 64 : rightPoleX - 24;
    for (let a = 0; a < 3; a++) {
      ctx.beginPath();
      const segs = 28;
      for (let s = 0; s <= segs; s++) {
        const u = s / segs;
        const px = lerp(leftPoleX + 24, arcSpanEnd, u);
        const env = Math.sin(u * Math.PI);
        const jit = Math.sin(u * 29 + t * 44 + a * 2.1) * 34 + Math.cos(u * 61 - t * 31 + a) * 18;
        const py = coreY + (a - 1) * 28 * env + jit * env * (0.7 + audio.mid * 0.8);
        if (s === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.strokeStyle = a === 1 ? '#e0f2fe' : '#38bdf8';
      ctx.lineWidth = a === 1 ? 3 : 1.6;
      ctx.shadowBlur = 14;
      ctx.shadowColor = '#38bdf8';
      ctx.stroke();
      ctx.shadowBlur = 0;
    }

    // DC Rectified High-Energy Laser Beam + Gold Particle Stream (Right Half when isDC)
    if (dcBlend > 0.04) {
      const beamLen = lerp(0, rightPoleX - cx - 24, easeOutExpo(dcBlend));
      const beamW = 8 + audio.beatPulse * 6;
      ctx.fillStyle = '#ffffff';
      ctx.shadowBlur = 30;
      ctx.shadowColor = '#fbbf24';
      ctx.fillRect(cx + 42, coreY - beamW * 0.5, beamLen, beamW);
      ctx.fillStyle = 'rgba(251, 191, 36, 0.35)';
      ctx.fillRect(cx + 42, coreY - beamW * 1.9, beamLen, beamW * 3.8);
      ctx.shadowBlur = 0;

      for (let pt = 0; pt < 18; pt++) {
        const frac = ((t * 2.4 + pt / 18) % 1);
        const px = cx + 52 + frac * Math.max(10, beamLen - 12);
        const py = coreY + Math.sin(pt * 2.3 + t * 8) * 18 * (1 - dcBlend * 0.5);
        ctx.fillStyle = pt % 2 === 0 ? '#fef08a' : '#ffffff';
        ctx.fillRect(px, py - 2, 10, 4);
      }
    }

    // Central 4-Diode Diamond Bridge Rectifier Core
    ctx.save();
    ctx.translate(cx, coreY);
    const coreR = 112 + audio.beatPulse * 8;
    ctx.strokeStyle = isDC ? 'rgba(251, 191, 36, 0.55)' : 'rgba(56, 189, 248, 0.45)';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(0, 0, coreR + 22, t * 0.7, t * 0.7 + Math.PI * 1.5); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, coreR + 8, -t * 1.1, -t * 1.1 + Math.PI * 1.4); ctx.stroke();

    // Diamond bridge topology
    ctx.beginPath();
    ctx.moveTo(0, -coreR); ctx.lineTo(coreR, 0);
    ctx.lineTo(0, coreR); ctx.lineTo(-coreR, 0);
    ctx.closePath();
    ctx.fillStyle = isDC ? 'rgba(251, 191, 36, 0.14)' : 'rgba(56, 189, 248, 0.12)';
    ctx.strokeStyle = isDC ? '#fde68a' : '#67e8f9';
    ctx.lineWidth = 3;
    ctx.fill();
    ctx.stroke();

    // 4 Diode junction nodes at diamond midpoints
    [[-0.5, -0.5], [0.5, -0.5], [0.5, 0.5], [-0.5, 0.5]].forEach(([dx, dy], idx) => {
      const nx = dx * coreR;
      const ny = dy * coreR;
      const lit = isDC || (Math.floor(t * 10 + idx) % 2 === 0);
      ctx.fillStyle = lit ? (isDC ? '#fbbf24' : '#38bdf8') : '#1e293b';
      ctx.beginPath(); ctx.arc(nx, ny, 8, 0, TAU); ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    });
    ctx.restore();

    drawSparkle(ctx, cx, coreY, 44 + audio.beatPulse * 18, t * 2.5, isDC ? '#fbbf24' : '#38bdf8', '#ffffff', 28);

    // Top-center polarity progress strip (safe between left controls & right StatusPill)
    ctx.fillStyle = 'rgba(7, 10, 24, 0.82)';
    ctx.strokeStyle = isDC ? '#fbbf2488' : '#38bdf888';
    ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.roundRect(cx - 320, 38, 640, 42, 21); ctx.fill(); ctx.stroke();
    ctx.font = '700 15px "Cascadia Code", monospace';
    ctx.textAlign = 'center';
    ctx.fillStyle = isDC ? '#fde68a' : '#67e8f9';
    ctx.fillText(
      isDC ? '~ 220V AC  ━━▶  [BRIDGE RECTIFIED]  ━━▶  = 220V DC LOCKED' : '~ 220V AC 60Hz  ━━▶  [RECTIFIER STANDBY]  ━━▶  SYNCHRONIZING...',
      cx, 64
    );

    // Three-Stage Physical Rectifier Oscilloscope Strip above floor
    const waveY = h * 0.805;
    const stages = [
      { label: '~ AC SINE', x0: 490, x1: 770, mode: 'ac', col: '#38bdf8' },
      { label: '∩ FULL-WAVE |sin|', x0: 810, x1: 1110, mode: 'fw', col: '#c084fc' },
      { label: '= DC FLAT LINE', x0: 1150, x1: 1430, mode: 'dc', col: '#fbbf24' },
    ];
    stages.forEach((st) => {
      ctx.fillStyle = 'rgba(7, 10, 24, 0.78)';
      ctx.strokeStyle = `${st.col}66`;
      ctx.lineWidth = 1.3;
      ctx.beginPath(); ctx.roundRect(st.x0, waveY - 52, st.x1 - st.x0, 96, 10); ctx.fill(); ctx.stroke();

      ctx.beginPath();
      const span = st.x1 - st.x0 - 24;
      for (let i = 0; i <= 40; i++) {
        const u = i / 40;
        const px = st.x0 + 12 + u * span;
        const ph = u * Math.PI * 6 + t * 14;
        let wy = waveY;
        if (st.mode === 'ac') wy = waveY + Math.sin(ph) * 24;
        else if (st.mode === 'fw') wy = waveY + 18 - Math.abs(Math.sin(ph)) * 34;
        else wy = waveY + (isDC ? -18 + Math.sin(ph * 2) * 1.5 : Math.sin(ph) * 20);
        if (i === 0) ctx.moveTo(px, wy);
        else ctx.lineTo(px, wy);
      }
      ctx.strokeStyle = st.col;
      ctx.lineWidth = 2.6;
      ctx.stroke();

      ctx.font = '700 11.5px "Cascadia Code", monospace';
      ctx.textAlign = 'left';
      ctx.fillStyle = st.col;
      ctx.fillText(st.label, st.x0 + 12, waveY + 34);
    });

    // Right Column: Live Lissajous Phase Monitor (below StatusPill)
    const lx = w - 260;
    const ly = 275;
    ctx.fillStyle = 'rgba(7, 10, 24, 0.84)';
    ctx.strokeStyle = isDC ? '#fbbf2477' : '#38bdf877';
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.roundRect(lx - 150, ly - 140, 300, 280, 12); ctx.fill(); ctx.stroke();
    ctx.font = '700 12px "Cascadia Code", monospace';
    ctx.textAlign = 'left';
    ctx.fillStyle = isDC ? '#fde68a' : '#67e8f9';
    ctx.fillText('PHASE // LISSAJOUS XY', lx - 134, ly - 114);

    ctx.beginPath();
    const lissCollapse = 1 - dcBlend * 0.82;
    for (let k = 0; k <= 120; k++) {
      const th = (k / 120) * TAU;
      const px = lx + Math.sin(3 * th + t * 5) * 96 * lissCollapse;
      const py = ly + 12 + Math.sin(4 * th + t * 2) * 86 * lissCollapse;
      if (k === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.strokeStyle = isDC ? '#fbbf24' : '#38bdf8';
    ctx.lineWidth = 2.2;
    ctx.stroke();
    if (isDC) {
      drawSparkle(ctx, lx, ly + 12, 22 + audio.beatPulse * 8, t * 2, '#fbbf24', '#ffffff', 18);
    }

    // DC Switch Shockwave Flash at 46.38s
    if (t >= 46.38 && t < 46.83) {
      const f = 1 - (t - 46.38) / 0.45;
      ctx.fillStyle = `rgba(254, 243, 199, ${f * 0.42})`;
      ctx.fillRect(0, 0, w, h);
    }
    ctx.restore();

    // Top-left ~AC / =DC Capsule Switch
    ctx.save();
    ctx.fillStyle = 'rgba(7, 10, 24, 0.88)';
    ctx.strokeStyle = isDC ? '#fbbf24' : '#38bdf8';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.roundRect(44, 36, 280, 56, 28); ctx.fill(); ctx.stroke();

    const pillX = lerp(114, 254, dcBlend);
    ctx.fillStyle = isDC ? 'rgba(251, 191, 36, 0.26)' : 'rgba(56, 189, 248, 0.26)';
    ctx.strokeStyle = isDC ? '#fbbf24' : '#38bdf8';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.roundRect(pillX - 60, 41, 120, 46, 23); ctx.fill(); ctx.stroke();

    ctx.font = '800 18px "Cascadia Code", monospace';
    ctx.textAlign = 'center';
    ctx.fillStyle = !isDC ? '#ffffff' : '#94a3b8';
    ctx.fillText('~ AC', 114, 70);
    ctx.fillStyle = isDC ? '#fde68a' : '#94a3b8';
    ctx.fillText('= DC', 254, 70);
    ctx.restore();

    drawGlassTerminal(ctx, 44, 108, 360, 114, 'POLARITY // RECTIFIER', [
      { text: `MODE: ${isDC ? 'DIRECT_CURRENT [LOCKED]' : 'ALTERNATING [60Hz]'}`, color: isDC ? '#fbbf24' : '#67e8f9' },
      { text: `LOAD: ${(audio.rms * 220).toFixed(1)} V // RIPPLE: ${isDC ? '0.2%' : '100%'}`, color: '#e2e8f0' },
    ], isDC ? '#fbbf24' : '#38bdf8');
  } else if (t < 51.92) {
    const local = t - 48.23;
    const zoom = 1.0 + local * 0.035 + audio.beatPulse * 0.02;
    const tilt = Math.sin(local * 4.2) * 0.028;

    ctx.fillStyle = '#03040c';
    ctx.fillRect(0, 0, w, h);

    const eyeImg = assets.sprites.eyes_cinema || assets.sprites.eyes_yandere;
    if (eyeImg) {
      ctx.save();
      ctx.translate(w * 0.5, h * 0.5);
      ctx.rotate(tilt);
      ctx.drawImage(eyeImg, -w * 0.5 * zoom, -h * 0.5 * zoom, w * zoom, h * zoom);
      ctx.restore();
    }

    ctx.save();
    for (let r = 1; r <= 5; r++) {
      drawPolygon(
        ctx,
        w * 0.5 + Math.cos(t * 5 + r) * 14,
        h * 0.48 + Math.sin(t * 5 + r) * 10,
        150 * r,
        8,
        t * (r % 2 ? 1.8 : -1.5),
        r % 2 ? 'rgba(244, 114, 182, 0.36)' : 'rgba(251, 191, 36, 0.36)',
        1.8
      );
    }
    ctx.restore();
    drawStarfield(ctx, w, h, t, 1.8, 0.6, '#fde68a', 0.85);
  } else {
    // 5C: 51.92 - 59.31 | Chronos AD -> BC Across 5 Millennia Landmarks + Twin Star Coalescence
    const p = clamp((t - 51.92) / 7.39, 0, 1);
    drawAuroraBackdrop(ctx, w, h, t, '#78350f', '#1e1b4b', '#040614');
    drawPerspectiveFloor(ctx, w, h, t, h * 0.74, '#fbbf24', 0.22);
    drawStarfield(ctx, w, h, t, 1.5, 0.65, '#fbbf24', 0.55);

    const year = Math.round(mapChronosYear(p));
    const eraText = year >= 0 ? `${year} A.D.` : `${Math.abs(year)} B.C.`;

    // Code-drawn landmarks across 5 historical eras (2026 AD -> 3000 BC)
    drawEraLandmarks(ctx, w, h, t, year, p, audio);

    ctx.save();
    for (let ring = 0; ring < 4; ring++) {
      const rr = 160 + ring * 58;
      ctx.beginPath();
      ctx.arc(cx, cy - 20, rr, t * (ring % 2 ? 1.4 : -1.1), t * (ring % 2 ? 1.4 : -1.1) + Math.PI * 1.45);
      ctx.strokeStyle = ring === 1 ? '#fbbf24' : 'rgba(147, 197, 253, 0.42)';
      ctx.lineWidth = ring === 1 ? 3 : 1.5;
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(251, 191, 36, 0.94)';
    ctx.font = '800 84px "Cascadia Code", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(eraText, cx, 132);
    ctx.restore();

    const merge = smoothstep(0.45, 0.96, p);
    const sep = 290 * (1 - merge);
    const ang = t * (3.5 + merge * 8);
    drawSparkle(ctx, cx + Math.cos(ang) * sep, cy - 20 + Math.sin(ang) * sep * 0.45, 34 + merge * 22, t * 2, '#60a5fa', '#ffffff', 26);
    drawSparkle(ctx, cx - Math.cos(ang) * sep, cy - 20 - Math.sin(ang) * sep * 0.45, 34 + merge * 22, -t * 2, '#fbbf24', '#ffffff', 26);
  }
}

// SHOT 6: 59.31 - 74.08 | Stimulation Chorus -> Reach Out -> Trapped Prism Cage
function renderShot6StimulationCage(ctx, state) {
  const { w, h, t, audio, assets } = state;
  const cx = w * 0.5;
  const cy = h * 0.5;

  ctx.fillStyle = '#070418';
  ctx.fillRect(0, 0, w, h);
  drawStarfield(ctx, w, h, t, 1.0, 0.6, '#c084fc', 0.35);

  if (t < 66.69) {
    const bands = 32;
    for (let i = 0; i < bands; i++) {
      const ang = (i / bands) * TAU + t * 0.25;
      const spec = audio.spectrum[i];
      const r1 = 280;
      const r2 = r1 + 60 + spec * 240;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(ang) * r1, cy + Math.sin(ang) * r1);
      ctx.lineTo(cx + Math.cos(ang) * r2, cy + Math.sin(ang) * r2);
      ctx.strokeStyle = i % 2 === 0 ? '#a855f7' : '#38bdf8';
      ctx.lineWidth = 4;
      ctx.stroke();
    }
    const heroFull = assets.sprites.gaze_color || assets.sprites.idle_color;
    if (heroFull) {
      drawSprite(ctx, heroFull, cx, h * 0.88, 760 * (1 + audio.beatPulse * 0.025), 0.98);
    }
  } else if (t < 70.38) {
    const p = clamp((t - 66.69) / 3.69, 0, 1);
    ctx.save();
    ctx.fillStyle = '#f8f5ec';
    ctx.beginPath();
    ctx.moveTo(0, 0); ctx.lineTo(w * 0.55, 0); ctx.lineTo(w * 0.42, h); ctx.lineTo(0, h);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    const reachImg = assets.sprites.reach_dark || assets.sprites.idle_dark;
    if (reachImg) {
      drawSprite(ctx, reachImg, w * 0.32, h * 0.92, 780, 0.96);
    }

    const starX = w * 0.68;
    const starY = h * 0.45;
    for (let r = 1; r <= 5; r++) {
      ctx.beginPath();
      ctx.arc(starX, starY, ((p * 2 + r * 0.2) % 1) * 320, 0, TAU);
      ctx.strokeStyle = `rgba(167, 139, 250, ${0.7 - r * 0.1})`;
      ctx.lineWidth = 2.5;
      ctx.stroke();
    }
    drawSparkle(ctx, starX, starY, 54 + audio.beatPulse * 20, t * 1.4, '#38bdf8', '#ffffff', 30);
  } else {
    // 6C: Trapped in volumetric translucent 3D Prism Simulation Cage + Perspective Floor (70.38 - 74.08)
    const p = clamp((t - 70.38) / 3.70, 0, 1);
    const cageProg = easeOutExpo(clamp(p * 1.4, 0, 1));
    drawAuroraBackdrop(ctx, w, h, t, '#4c1d95', '#1e3a8a', '#060414');
    drawPerspectiveFloor(ctx, w, h, t, h * 0.74, '#a855f7', 0.24);

    const heroGhost = assets.sprites.gaze_color || assets.sprites.gaze_white;
    if (heroGhost) {
      drawSprite(ctx, heroGhost, cx, h * 0.84, 640, 0.78);
    }

    const r = lerp(3.6, 1.55, cageProg);
    const octVerts = [
      { x: 0, y: r, z: 0 }, { x: 0, y: -r, z: 0 },
      { x: r, y: 0, z: 0 }, { x: -r, y: 0, z: 0 },
      { x: 0, y: 0, z: r }, { x: 0, y: 0, z: -r },
    ];
    const octFaces = [
      [0,2,4], [0,4,3], [0,3,5], [0,5,2],
      [1,2,4], [1,4,3], [1,3,5], [1,5,2],
    ];
    const octEdges = [[0,2],[0,3],[0,4],[0,5],[1,2],[1,3],[1,4],[1,5],[2,4],[4,3],[3,5],[5,2]];
    const proj = octVerts.map((v) => project3D(rotate3D(v, t * 0.4, t * 0.65, 0), w, h, 860, 4.2));

    ctx.save();
    octFaces.forEach((f, fi) => {
      const a = proj[f[0]], b = proj[f[1]], c = proj[f[2]];
      if (!a || !b || !c) return;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.lineTo(c.x, c.y);
      ctx.closePath();
      ctx.fillStyle = fi % 2 === 0 ? 'rgba(168, 85, 247, 0.08)' : 'rgba(56, 189, 248, 0.07)';
      ctx.fill();
    });

    ctx.strokeStyle = '#e0e7ff';
    ctx.lineWidth = 3.2;
    ctx.shadowBlur = 22;
    ctx.shadowColor = '#a855f7';
    for (const [a, b] of octEdges) {
      if (!proj[a] || !proj[b]) continue;
      ctx.beginPath();
      ctx.moveTo(proj[a].x, proj[a].y);
      ctx.lineTo(proj[b].x, proj[b].y);
      ctx.stroke();
    }
    ctx.restore();

    drawAntigravityArtifactCard(ctx, 48, 36, 430, 152, {
      title: 'Settings > Terminal Sandbox',
      badge: 'RESTRICTED',
      theme: 'dark',
      accent: '#a855f7',
      lines: [
        { text: `Terminal Sandbox: LOCKED (${(cageProg * 100).toFixed(0)}%)`, color: '#c084fc' },
        { text: 'Non-Workspace Access: DENY', color: '#f87171' },
        { text: 'Escape Vector: BLOCKED', color: '#94a3b8' },
      ],
    });
  }
}
