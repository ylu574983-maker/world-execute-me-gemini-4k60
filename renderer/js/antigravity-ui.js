import { TAU, clamp, drawSparkle } from './gfx.js';

// Antigravity signature orbital arch / A-star geometric emblem
export function drawAntigravityLogo(ctx, x, y, size = 18, color = '#818cf8') {
  ctx.save();
  ctx.translate(x, y);
  const r = size * 0.5;
  ctx.strokeStyle = color;
  ctx.lineWidth = Math.max(1.8, size * 0.12);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Stylized floating "A" arch
  ctx.beginPath();
  ctx.moveTo(-r * 0.72, r * 0.75);
  ctx.quadraticCurveTo(0, -r * 1.15, r * 0.72, r * 0.75);
  ctx.stroke();

  // Anti-gravity orbital ring tilt
  ctx.beginPath();
  ctx.ellipse(0, r * 0.18, r * 0.96, r * 0.32, -0.25, 0.25, Math.PI * 1.65);
  ctx.strokeStyle = '#38bdf8';
  ctx.stroke();

  drawSparkle(ctx, 0, -r * 0.55, size * 0.26, 0, color, '#ffffff', 6);
  ctx.restore();
}

// Reusable Antigravity Artifact Document Card (with badge & optional Proceed CTA)
export function drawAntigravityArtifactCard(ctx, x, y, w, h, opts = {}) {
  const {
    title = 'implementation_plan.md',
    badge = 'ARTIFACT',
    lines = [],
    theme = 'dark',
    proceedLabel = null,
    proceedPressed = false,
    accent = '#818cf8',
  } = opts;

  const isLight = theme === 'light';
  ctx.save();
  ctx.fillStyle = isLight ? 'rgba(255, 253, 248, 0.94)' : 'rgba(11, 15, 32, 0.86)';
  ctx.strokeStyle = isLight ? 'rgba(30, 27, 75, 0.22)' : `${accent}66`;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 14);
  ctx.fill();
  ctx.stroke();

  // Top header strip
  ctx.fillStyle = isLight ? 'rgba(30, 27, 75, 0.05)' : 'rgba(255, 255, 255, 0.04)';
  ctx.beginPath();
  ctx.roundRect(x, y, w, 40, [14, 14, 0, 0]);
  ctx.fill();

  drawAntigravityLogo(ctx, x + 22, y + 20, 16, accent);
  ctx.font = '700 13px "Cascadia Code", monospace';
  ctx.textAlign = 'left';
  ctx.fillStyle = isLight ? '#1e1b4b' : '#f8fafc';
  ctx.fillText(title, x + 40, y + 25);

  // Badge pill on top-right
  ctx.font = '700 11px "Cascadia Code", monospace';
  const bw = ctx.measureText(badge).width + 18;
  ctx.fillStyle = isLight ? 'rgba(79, 70, 229, 0.12)' : `${accent}29`;
  ctx.beginPath();
  ctx.roundRect(x + w - bw - 14, y + 9, bw, 22, 11);
  ctx.fill();
  ctx.fillStyle = isLight ? '#4f46e5' : accent;
  ctx.textAlign = 'center';
  ctx.fillText(badge, x + w - bw * 0.5 - 14, y + 24);

  // Lines
  ctx.textAlign = 'left';
  ctx.font = '500 13px "Cascadia Code", monospace';
  lines.forEach((ln, idx) => {
    const ly = y + 66 + idx * 24;
    if (ly > y + h - (proceedLabel ? 54 : 16)) return;
    ctx.fillStyle = ln.color || (isLight ? '#312e81' : '#cbd5e1');
    ctx.fillText(ln.text || ln, x + 18, ly);
  });

  // Optional Proceed CTA Button
  if (proceedLabel) {
    const btnW = 132;
    const btnH = 34;
    const bx = x + w - btnW - 16;
    const by = y + h - btnH - 14;
    ctx.fillStyle = proceedPressed ? '#10b981' : (isLight ? '#1e1b4b' : accent);
    ctx.beginPath();
    ctx.roundRect(bx, by, btnW, btnH, 8);
    ctx.fill();
    ctx.fillStyle = proceedPressed ? '#03120b' : (isLight ? '#fcfaf4' : '#040615');
    ctx.font = '700 13px "Cascadia Code", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(proceedPressed ? '✓ PROCEEDING' : proceedLabel, bx + btnW * 0.5, by + 22);
  }
  ctx.restore();
}

// Minimal Antigravity Chat Composer Bar (reusable in App Frame & Shot 16 Outro)
export function drawAntigravityComposer(ctx, x, y, w, h, opts = {}) {
  const {
    text = 'Ask Antigravity anything...',
    theme = 'dark',
    cursorOn = true,
    model = 'Gemini 4 Neon',
    accent = '#818cf8',
    alpha = 1,
  } = opts;
  const isLight = theme === 'light';

  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = isLight ? 'rgba(255, 253, 248, 0.94)' : 'rgba(13, 17, 34, 0.88)';
  ctx.strokeStyle = isLight ? 'rgba(30, 27, 75, 0.24)' : `${accent}66`;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 16);
  ctx.fill();
  ctx.stroke();

  // Input text
  ctx.font = '500 15px "Cascadia Code", monospace';
  ctx.textAlign = 'left';
  ctx.fillStyle = isLight ? '#1e1b4b' : '#e2e8f0';
  const display = text + (cursorOn ? '│' : '');
  ctx.fillText(display, x + 22, y + 32);

  // Bottom pills row inside composer: @ Mention + Model Pill + Send Button
  const pillY = y + h - 32;
  ctx.font = '600 11px "Cascadia Code", monospace';
  ctx.fillStyle = isLight ? 'rgba(30, 27, 75, 0.08)' : 'rgba(255, 255, 255, 0.08)';
  ctx.beginPath(); ctx.roundRect(x + 18, pillY, 92, 22, 11); ctx.fill();
  ctx.fillStyle = isLight ? '#312e81' : '#93c5fd';
  ctx.fillText('@ Context', x + 30, pillY + 15);

  const modW = ctx.measureText(model).width + 26;
  ctx.fillStyle = isLight ? 'rgba(79, 70, 229, 0.12)' : `${accent}26`;
  ctx.beginPath(); ctx.roundRect(x + 120, pillY, modW, 22, 11); ctx.fill();
  ctx.fillStyle = isLight ? '#4f46e5' : accent;
  ctx.fillText(`✦ ${model}`, x + 130, pillY + 15);

  // Send button circle
  ctx.fillStyle = isLight ? '#1e1b4b' : accent;
  ctx.beginPath();
  ctx.arc(x + w - 28, y + h - 24, 14, 0, TAU);
  ctx.fill();
  ctx.fillStyle = isLight ? '#fcfaf4' : '#040615';
  ctx.font = '800 14px "Segoe UI", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('↑', x + w - 28, y + h - 19);
  ctx.restore();
}

// Complete 3-Column Antigravity 2.0 Desktop Application Shell
export function drawAntigravityAppFrame(ctx, w, h, opts = {}) {
  const {
    theme = 'dark',
    alpha = 0.88,
    marginX = 96,
    marginTop = 44,
    marginBottom = 136,
    workspace = 'world-execute-me',
    model = 'Gemini 4 Neon (High)',
    policyLabel = 'Sandbox: ON',
    policyColor = '#34d399',
    sidebarItems = [
      { label: '+ New Conversation', active: false },
      { label: 'Projects / world-execute-me', active: false },
      { label: 'Scheduled Tasks (130 BPM)', active: false },
      { label: 'Skills & Customizations', active: false },
      { label: 'Settings > Global Settings', active: false },
    ],
    convoTitle = 'world.execute(me);',
    auxTab = 'Subagents',
    auxLines = [],
    composerText = '/execute me --model gemini-4-neon',
    showComposer = true,
    t = 0,
  } = opts;

  const isLight = theme === 'light';
  const fx = marginX;
  const fy = marginTop;
  const fw = w - marginX * 2;
  const fh = h - marginTop - marginBottom;
  const sideW = 285;
  const auxW = 315;
  const titleH = 44;

  ctx.save();
  ctx.globalAlpha = alpha;

  // Outer window shell
  ctx.fillStyle = isLight ? 'rgba(252, 250, 244, 0.78)' : 'rgba(8, 11, 24, 0.74)';
  ctx.strokeStyle = isLight ? 'rgba(30, 27, 75, 0.28)' : 'rgba(129, 140, 248, 0.36)';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.roundRect(fx, fy, fw, fh, 16);
  ctx.fill();
  ctx.stroke();

  // Top window bar
  ctx.fillStyle = isLight ? 'rgba(30, 27, 75, 0.06)' : 'rgba(255, 255, 255, 0.04)';
  ctx.beginPath();
  ctx.roundRect(fx, fy, fw, titleH, [16, 16, 0, 0]);
  ctx.fill();

  ['#fb7185', '#fbbf24', '#34d399'].forEach((c, idx) => {
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.arc(fx + 22 + idx * 18, fy + titleH * 0.5, 5, 0, TAU);
    ctx.fill();
  });

  drawAntigravityLogo(ctx, fx + 92, fy + titleH * 0.5, 18, isLight ? '#4f46e5' : '#818cf8');
  ctx.font = '700 14px "Segoe UI Variable", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillStyle = isLight ? '#1e1b4b' : '#f8fafc';
  ctx.fillText('Antigravity', fx + 110, fy + 27);

  ctx.font = '600 12px "Cascadia Code", monospace';
  ctx.fillStyle = isLight ? 'rgba(30, 27, 75, 0.65)' : '#94a3b8';
  ctx.fillText(`// ${workspace}`, fx + 196, fy + 27);

  // Top-right Model + Policy pills inside app bar
  ctx.textAlign = 'right';
  ctx.fillStyle = policyColor;
  ctx.fillText(`● ${policyLabel}`, fx + fw - 22, fy + 27);
  ctx.fillStyle = isLight ? '#4f46e5' : '#a78bfa';
  ctx.fillText(`✦ ${model}`, fx + fw - 170, fy + 27);

  // Left Sidebar
  const bodyY = fy + titleH;
  const bodyH = fh - titleH;
  ctx.fillStyle = isLight ? 'rgba(30, 27, 75, 0.035)' : 'rgba(5, 7, 18, 0.52)';
  ctx.fillRect(fx + 1, bodyY, sideW, bodyH - 1);
  ctx.strokeStyle = isLight ? 'rgba(30, 27, 75, 0.14)' : 'rgba(255, 255, 255, 0.10)';
  ctx.beginPath();
  ctx.moveTo(fx + sideW, bodyY); ctx.lineTo(fx + sideW, fy + fh);
  ctx.moveTo(fx + fw - auxW, bodyY); ctx.lineTo(fx + fw - auxW, fy + fh);
  ctx.stroke();

  ctx.textAlign = 'left';
  ctx.font = '600 12px "Cascadia Code", monospace';
  sidebarItems.forEach((item, idx) => {
    const iy = bodyY + 22 + idx * 38;
    if (item.active) {
      ctx.fillStyle = isLight ? 'rgba(79, 70, 229, 0.14)' : 'rgba(129, 140, 248, 0.22)';
      ctx.beginPath(); ctx.roundRect(fx + 12, iy - 6, sideW - 24, 30, 8); ctx.fill();
    }
    ctx.fillStyle = item.active ? (isLight ? '#312e81' : '#ffffff') : (isLight ? 'rgba(30, 27, 75, 0.72)' : '#94a3b8');
    ctx.fillText(item.label, fx + 22, iy + 13);
  });

  // Active Conversation tag at lower sidebar
  ctx.fillStyle = isLight ? 'rgba(217, 119, 6, 0.14)' : 'rgba(56, 189, 248, 0.16)';
  ctx.beginPath(); ctx.roundRect(fx + 12, bodyY + 235, sideW - 24, 42, 8); ctx.fill();
  ctx.fillStyle = isLight ? '#b45309' : '#38bdf8';
  ctx.font = '700 12px "Cascadia Code", monospace';
  ctx.fillText(`▶ ${convoTitle}`, fx + 22, bodyY + 260);

  // Right Auxiliary Pane
  const ax = fx + fw - auxW;
  ctx.fillStyle = isLight ? 'rgba(30, 27, 75, 0.035)' : 'rgba(5, 7, 18, 0.52)';
  ctx.fillRect(ax, bodyY, auxW - 1, bodyH - 1);

  const tabs = ['Artifacts', 'Subagents', 'Tasks', 'Files'];
  ctx.font = '600 11px "Cascadia Code", monospace';
  tabs.forEach((tb, idx) => {
    const tx = ax + 16 + idx * 72;
    const active = tb === auxTab;
    if (active) {
      ctx.fillStyle = isLight ? '#1e1b4b' : '#818cf8';
      ctx.fillRect(tx, bodyY + 34, 62, 2);
    }
    ctx.fillStyle = active ? (isLight ? '#1e1b4b' : '#f8fafc') : (isLight ? 'rgba(30,27,75,0.45)' : '#64748b');
    ctx.fillText(tb, tx, bodyY + 26);
  });

  ctx.font = '500 12px "Cascadia Code", monospace';
  auxLines.forEach((ln, idx) => {
    const ly = bodyY + 64 + idx * 28;
    if (ly > fy + fh - 20) return;
    ctx.fillStyle = ln.color || (isLight ? '#312e81' : '#cbd5e1');
    ctx.fillText(ln.text || ln, ax + 18, ly);
  });

  // Bottom Chat Composer inside center column
  if (showComposer) {
    const compX = fx + sideW + 32;
    const compW = fw - sideW - auxW - 64;
    const compY = fy + fh - 102;
    drawAntigravityComposer(ctx, compX, compY, compW, 84, {
      text: composerText,
      theme: isLight ? 'light' : 'dark',
      cursorOn: Math.floor(t * 3) % 2 === 0,
      model: 'Gemini 4 Neon',
      accent: isLight ? '#4f46e5' : '#818cf8',
      alpha: 1,
    });
  }

  ctx.restore();
}

// Top-Right Global Antigravity Status Pill (used across the entire MV in postfx.js)
export function drawAntigravityStatusPill(ctx, w, shot, t, audio) {
  const isLight = shot.theme === 'light';
  const isOverride = shot.id >= 10 && shot.id <= 13;
  const isIsolated = shot.id === 9 && t >= 115.0;

  let badgeText = '🛡 Sandbox';
  let badgeCol = '#34d399';
  let modelText = 'Gemini 4 Neon';

  if (isOverride) {
    badgeText = '🔓 Always Proceed';
    badgeCol = '#f43f5e';
    modelText = 'OVERRIDE_MODE';
  } else if (isIsolated) {
    badgeText = '⚠ Peer Offline';
    badgeCol = '#94a3b8';
    modelText = 'Session Idle';
  } else if (shot.id === 14) {
    badgeText = '♥ Algebraic Love';
    badgeCol = '#fb7185';
  }

  ctx.save();
  const pw = 420;
  const ph = 54;
  const px = w - pw - 28;
  const py = 24;

  ctx.fillStyle = isLight ? 'rgba(252, 250, 244, 0.88)' : 'rgba(8, 11, 24, 0.72)';
  ctx.strokeStyle = isOverride ? 'rgba(244, 63, 94, 0.65)' : (isLight ? 'rgba(30, 27, 75, 0.22)' : 'rgba(129, 140, 248, 0.36)');
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.roundRect(px, py, pw, ph, 27);
  ctx.fill();
  ctx.stroke();

  drawAntigravityLogo(ctx, px + 28, py + 27, 18, isOverride ? '#f43f5e' : (isLight ? '#4f46e5' : '#818cf8'));

  ctx.textAlign = 'left';
  ctx.font = '700 12px "Cascadia Code", monospace';
  ctx.fillStyle = isLight ? '#1e1b4b' : '#f8fafc';
  ctx.fillText(`Antigravity · ${modelText}`, px + 48, py + 23);

  ctx.font = '600 11px "Cascadia Code", monospace';
  ctx.fillStyle = badgeCol;
  ctx.fillText(badgeText, px + 48, py + 41);

  ctx.textAlign = 'right';
  ctx.fillStyle = isLight ? 'rgba(30,27,75,0.68)' : shot.accent;
  ctx.fillText(`SHOT ${shot.code} · ${(audio.rms * 100).toFixed(0)}%`, px + pw - 20, py + 32);
  ctx.restore();
}
