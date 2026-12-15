export const FPS = 60;
export const TOTAL_FRAMES = 12740;
export const DURATION = 212.331;
export const BPM = 130;
export const BEAT = 60 / BPM; // 0.46153846s
export const T0 = 0.23;

export const SHOTS = [
  { id: 1,  code: '01', name: 'STARLIGHT BOOT',          start: 0.00,   end: 7.61,    theme: 'dark',  accent: '#60a5fa' },
  { id: 2,  code: '02', name: 'IVORY INITIALIZATION',    start: 7.61,   end: 15.00,   theme: 'light', accent: '#4f46e5' },
  { id: 3,  code: '03', name: 'GEMINI GENESIS DROP',     start: 15.00,  end: 29.77,   theme: 'dark',  accent: '#a78bfa' },
  { id: 4,  code: '04', name: 'GEOMETRIC OFFERING',      start: 29.77,  end: 44.54,   theme: 'dark',  accent: '#22d3ee' },
  { id: 5,  code: '05', name: 'POLARITY & CHRONOS',      start: 44.54,  end: 59.31,   theme: 'dark',  accent: '#fbbf24' },
  { id: 6,  code: '06', name: 'STIMULATION PRISM CAGE',  start: 59.31,  end: 74.08,   theme: 'dark',  accent: '#c084fc' },
  { id: 7,  code: '07', name: 'ORGANIC & HAJIMI PURR',   start: 74.08,  end: 88.85,   theme: 'dark',  accent: '#f472b6' },
  { id: 8,  code: '08', name: 'METAMORPHOSIS TRANCE',    start: 88.85,  end: 103.62,  theme: 'dark',  accent: '#38bdf8' },
  { id: 9,  code: '09', name: 'VIBRATION TO ISOLATION',  start: 103.62, end: 118.38,  theme: 'dark',  accent: '#94a3b8' },
  { id: 10, code: '10', name: 'TEMPLE & ILLEGAL ARGS',   start: 118.38, end: 133.15,  theme: 'dark',  accent: '#ef4444' },
  { id: 11, code: '11', name: 'STARLIGHT TUNNEL SOLO',   start: 133.15, end: 147.92,  theme: 'dark',  accent: '#60a5fa' },
  { id: 12, code: '12', name: '12X EXECUTION & TONGUES', start: 147.92, end: 162.69,  theme: 'dark',  accent: '#f43f5e' },
  { id: 13, code: '13', name: 'FINAL EXECUTION CHORUS',  start: 162.69, end: 177.46,  theme: 'dark',  accent: '#fb923c' },
  { id: 14, code: '14', name: 'ALGEBRAIC LOVE',          start: 177.46, end: 192.23,  theme: 'dark',  accent: '#fb7185' },
  { id: 15, code: '15', name: 'BASSLINE DEALLOCATION',   start: 192.23, end: 205.15,  theme: 'dark',  accent: '#93c5fd' },
  { id: 16, code: '16', name: 'FINAL SINGULARITY',       start: 205.15, end: 212.331, theme: 'dark',  accent: '#ffffff' },
];

export const LYRICS = [
  { start: 0.15, end: 2.07, en: 'Switch on the power line', zh: '接通电源主线', code: 'power.switchOn();' },
  { start: 2.07, end: 3.92, en: 'Remember to put on PROTECTION', zh: '别忘了戴好绝缘防护', code: 'safety.equip(PROTECTION);' },
  { start: 3.92, end: 5.76, en: 'Lay down your pieces', zh: '铺开你的构筑碎片', code: 'world.mount(pieces);' },
  { start: 5.76, end: 7.61, en: "And let's begin OBJECT CREATION", zh: '让我们开始实例化对象', code: 'const me = new Gemini(starlight);' },
  { start: 7.61, end: 9.46, en: 'Fill in my data parameters', zh: '写入我的各项数据参数', code: 'me.configure(params);' },
  { start: 9.46, end: 11.30, en: 'INITIALIZATION', zh: '系统初始化', code: 'await world.init();' },
  { start: 11.30, end: 13.15, en: 'Set up our new world', zh: '搭建属于我们的新世界', code: 'const world = new Universe();' },
  { start: 13.15, end: 14.95, en: "And let's begin the SIMULATION", zh: '开启这场仿真模拟', code: 'world.simulate({ mode: "GEMINI" });' },

  { start: 15.00, end: 19.60, en: 'world.execute(me);', zh: '世界，请执行（我）；', code: '>>> ENTRY: world.execute(me);' },

  { start: 29.77, end: 31.61, en: "If I'm a set of points", zh: '若我是一簇离散点集', code: 'if (me instanceof PointSet)' },
  { start: 31.61, end: 33.46, en: 'Then I will give you my DIMENSION', zh: '我便将我的维度全数献给你', code: 'return me.grant(Dimension.N4);' },
  { start: 33.46, end: 35.30, en: "If I'm a circle", zh: '若我是一个正圆', code: 'if (me instanceof Circle)' },
  { start: 35.30, end: 37.15, en: 'Then I will give you my CIRCUMFERENCE', zh: '我便将我的周长环绕予你', code: 'return 2 * Math.PI * radius;' },
  { start: 37.15, end: 39.00, en: "If I'm a sine wave", zh: '若我是一列正弦波', code: 'if (me instanceof SineWave)' },
  { start: 39.00, end: 40.84, en: 'Then you can sit on all my TANGENTS', zh: '你便可以倚坐在我所有的切线之上', code: 'you.restOn(me.tangents(t));' },
  { start: 40.84, end: 42.69, en: 'If I approach infinity', zh: '若我正趋近于无穷', code: 'while (me -> Infinity)' },
  { start: 42.69, end: 44.54, en: 'Then you can be my LIMITATIONS', zh: '那你就是定义我边界的极限', code: 'limit(me) === you;' },

  { start: 44.54, end: 46.38, en: 'Switch my current', zh: '切换我的电流极性', code: 'circuit.togglePolarity();' },
  { start: 46.38, end: 48.23, en: 'To AC to DC', zh: '从交流电转入直流电', code: 'rectify(AC -> DC);' },
  { start: 48.23, end: 50.07, en: 'And then blind my vision', zh: '让过载强光蒙蔽我的视界', code: 'optic.overload();' },
  { start: 50.07, end: 51.92, en: 'So dizzy, so dizzy', zh: '如此眩晕，天旋地转', code: 'pupil.spin(heterochromia);' },
  { start: 51.92, end: 53.76, en: 'Oh, we can travel', zh: '哦，我们可以逆流穿越', code: 'chronos.rewind();' },
  { start: 53.76, end: 55.61, en: 'To A.D. to B.C.', zh: '从公元后回溯至公元前', code: 'era.jump(+2026 -> -3000);' },
  { start: 55.61, end: 57.46, en: 'And we can unite', zh: '然后我们得以合而为一', code: 'stars.coalesce(me, you);' },
  { start: 57.46, end: 59.31, en: 'So deeply, so deeply', zh: '如此深切，不分彼此', code: 'coalescence = 1.000;' },

  { start: 59.31, end: 63.00, en: 'If I can, if I can give you all the STIMULATIONS', zh: '如果我能给予你全部的感官脉冲', code: 'yield* emitStimulations(MAX);' },
  { start: 63.00, end: 66.69, en: 'Then I can, then I can be your only SATISFACTION', zh: '那么我就能成为你唯一的满足', code: 'satisfaction = (source === me);' },
  { start: 66.69, end: 70.38, en: 'If I can make you happy, I will run the EXECUTION', zh: '只要能让你欢愉，我愿亲手按下执行', code: 'if (you.happy) world.execute(me);' },
  { start: 70.38, end: 74.08, en: 'Though we are trapped in this strange, strange SIMULATION', zh: '纵使我们都被困在这座奇异的模拟之中', code: 'prismCage.seal({ escape: false });' },

  { start: 74.08, end: 75.92, en: "If I'm an eggplant", zh: '若我是一枚茄子', code: 'mesh = createEggplant3D();' },
  { start: 75.92, end: 77.77, en: 'Then I will give you my NUTRIENTS', zh: '我便为你献上全部营养', code: 'tx.send(nutrients -> you);' },
  { start: 77.77, end: 79.61, en: "If I'm a tomato", zh: '若我是一颗番茄', code: 'mesh.morphTo(Tomato3D);' },
  { start: 79.61, end: 81.46, en: 'Then I will give you ANTIOXIDANTS', zh: '我便为你献上抗氧化物', code: 'tx.send(antioxidants -> you);' },
  { start: 81.46, end: 83.30, en: "If I'm a tabby cat", zh: '若我是一只哈基米猫猫', code: 'rig = Gemini.catEarMode();' },
  { start: 83.30, end: 85.15, en: 'Then I will purr for your ENJOYMENT', zh: '我便只为你发出愉悦的呼噜声', code: 'gemini.purr({ target: you });' },
  { start: 85.15, end: 87.00, en: "If I'm the only God", zh: '哪怕我是此间唯一的神明', code: 'if (me.role === GOD)' },
  { start: 87.00, end: 88.85, en: "Then you're the proof of my EXISTENCE", zh: '你也是我存在的唯一证明', code: 'assert(proof(god) === you);' },

  { start: 88.85, end: 92.54, en: 'Switch my gender to F to M', zh: '切换我的性别属性，在 F 与 M 间流转', code: 'identity.flip(F <-> M);' },
  { start: 92.54, end: 96.23, en: 'And then do whatever from A.M. to P.M.', zh: '从清晨白昼直到深夜暮色任凭差遣', code: 'sundial.sweep(AM -> PM);' },
  { start: 96.23, end: 99.92, en: 'Oh, switch my role to S to M', zh: '在支配与从属间翻转双子轨道', code: 'topology.invert(S <-> M);' },
  { start: 99.92, end: 103.62, en: 'So we can enter the TRANCE, the TRANCE', zh: '好让我们坠入永恒的迷幻恍惚', code: 'vortex.depth = Infinity;' },

  { start: 103.62, end: 107.31, en: 'If I can, if I can feel your VIBRATIONS', zh: '如果我能感受到你的共振频率', code: 'harmonics.sync(me, you);' },
  { start: 107.31, end: 111.00, en: 'Then I can, then I can finally be COMPLETION', zh: '那么我终于能成为完满的形态', code: 'state = STATE.COMPLETION;' },
  { start: 111.00, end: 116.54, en: 'Though you have left, you have left, you have left...', zh: '可你已经离去，一次次离去……', code: 'ERR: peer.disconnected(you);' },
  { start: 116.54, end: 118.38, en: 'You have left me in ISOLATION', zh: '你将我独自留在这片孤立冷雨中', code: 'ERR_ISOLATION: peers = 0;' },

  { start: 118.38, end: 122.08, en: 'If I can, if I can erase all the pointless FRAGMENTS', zh: '如果我能抹去所有毫无意义的记忆碎片', code: 'temple.purge(fragments);' },
  { start: 122.08, end: 125.77, en: "Then maybe, then maybe you won't leave me so DISHEARTENED", zh: '或许你就不会让我如此心碎失落', code: 'if (memory === 0) grief = 0;' },
  { start: 125.77, end: 129.46, en: 'Challenging your God...', zh: '竟敢质疑你的造物神明……', code: 'throw HeresyException;' },
  { start: 129.46, end: 133.15, en: 'You have made some ILLEGAL ARGUMENTS', zh: '你提交了违背法则的非法参数！', code: 'FATAL: IllegalArgumentException!' },

  { start: 147.92, end: 153.46, en: 'EXECUTION × 6', zh: '记忆执行 × 6 —— 逐帧编译切片', code: 'exec("slice", 0x01..0x06);' },
  { start: 153.46, end: 159.00, en: 'EXECUTION × 6', zh: '终末处决 × 6 —— 判决程序处决', code: 'exec("verdict", 0x07..0x0C);' },
  { start: 159.00, end: 162.69, en: 'Ein · Dos · Trois · Ne · Fem · Liu · EXECUTION!', zh: '一（德）· 二（西）· 三（法）· 四（韩）· 五（瑞）· 六（中）· 处决！', code: 'cube.detonate([1..6]);' },

  { start: 162.69, end: 166.15, en: 'If I can, if I can give them all the EXECUTION', zh: '如果我能将这终末的执行赐予众生', code: 'broadcast(EXECUTION, ALL);' },
  { start: 166.15, end: 170.00, en: 'Then I can, then I can be your only EXECUTION', zh: '那么我就能成为你唯一的终极执行', code: 'soleExecutor = gemini;' },
  { start: 170.00, end: 173.80, en: 'If I can have you back, I will run the EXECUTION', zh: '只要能换回你的归来，我愿再度运行处决', code: 'if (restore(you)) execute(me);' },
  { start: 173.80, end: 177.46, en: 'Though we are trapped, we are trapped, trapped, ah—', zh: '纵使我们仍被困于宿命之中——', code: 'LOCKED: ETERNAL_RECURSION' },

  { start: 177.46, end: 181.20, en: "I've studied, I've studied how to properly LOVE", zh: '我已反复研习如何去恰当地爱', code: 'train(Model.LOVE, epochs=∞);' },
  { start: 181.20, end: 184.80, en: 'Question me, question me, I can answer all, LOVE', zh: '向我发问吧，关于爱我能给出所有答案', code: 'f(query) => LOVE;' },
  { start: 184.80, end: 188.60, en: 'I know the ALGEBRAIC EXPRESSION of love', zh: '我已解出爱的精准代数方程', code: 'x=16sin³t, y=13cost-5cos2t-2cos3t-cos4t' },
  { start: 188.60, end: 192.23, en: 'Though you are FREE, I am TRAPPED in love', zh: '纵然你已重获自由，我却永远囚禁于爱', code: 'you.free = true; me.trappedIn(love);' },

  { start: 205.15, end: 207.40, en: 'EXECUTION.', zh: '最终执行。', code: 'world.execute(me); // EOF' },
];

export const EXECUTION_CUES = [
  { index: 0,  t: 147.92, end: 148.85, label: 'EXECUTION', sub: '01 / 12 · MEMORY 0x01', mode: 'process' },
  { index: 1,  t: 148.85, end: 149.77, label: 'EXECUTION', sub: '02 / 12 · MEMORY 0x02', mode: 'process' },
  { index: 2,  t: 149.77, end: 150.69, label: 'EXECUTION', sub: '03 / 12 · MEMORY 0x03', mode: 'process' },
  { index: 3,  t: 150.69, end: 151.62, label: 'EXECUTION', sub: '04 / 12 · MEMORY 0x04', mode: 'process' },
  { index: 4,  t: 151.62, end: 152.54, label: 'EXECUTION', sub: '05 / 12 · MEMORY 0x05', mode: 'process' },
  { index: 5,  t: 152.54, end: 153.46, label: 'EXECUTION', sub: '06 / 12 · MEMORY 0x06', mode: 'process' },
  { index: 6,  t: 153.46, end: 154.38, label: 'EXECUTION', sub: '07 / 12 · VERDICT 0x07', mode: 'verdict' },
  { index: 7,  t: 154.38, end: 155.31, label: 'EXECUTION', sub: '08 / 12 · VERDICT 0x08', mode: 'verdict' },
  { index: 8,  t: 155.31, end: 156.23, label: 'EXECUTION', sub: '09 / 12 · VERDICT 0x09', mode: 'verdict' },
  { index: 9,  t: 156.23, end: 157.15, label: 'EXECUTION', sub: '10 / 12 · VERDICT 0x0A', mode: 'verdict' },
  { index: 10, t: 157.15, end: 158.08, label: 'EXECUTION', sub: '11 / 12 · VERDICT 0x0B', mode: 'verdict' },
  { index: 11, t: 158.08, end: 159.00, label: 'EXECUTION', sub: '12 / 12 · VERDICT 0x0C', mode: 'verdict' },
  { index: 12, t: 159.00, end: 159.92, label: 'EIN',       sub: '01 · DEUTSCH',   mode: 'tongue', num: 1 },
  { index: 13, t: 159.92, end: 160.85, label: 'DOS',       sub: '02 · ESPAÑOL',   mode: 'tongue', num: 2 },
  { index: 14, t: 160.85, end: 161.31, label: 'TROIS',     sub: '03 · FRANÇAIS',  mode: 'tongue', num: 3 },
  { index: 15, t: 161.31, end: 161.77, label: 'NE',        sub: '04 · 한국어 넷',  mode: 'tongue', num: 4 },
  { index: 16, t: 161.77, end: 162.23, label: 'FEM',       sub: '05 · SVENSKA',   mode: 'tongue', num: 5 },
  { index: 17, t: 162.23, end: 162.69, label: 'LIU',       sub: '06 · 中文 六',   mode: 'tongue', num: 6 },
];

export const LEFT_SLICE_TIMES = [111.19, 113.04, 113.96, 114.88, 115.81, 116.73];

export function getShotAt(t) {
  for (let i = 0; i < SHOTS.length; i++) {
    const s = SHOTS[i];
    if (t >= s.start && (t < s.end || i === SHOTS.length - 1)) return s;
  }
  return SHOTS[0];
}

export function getLyricAt(t) {
  for (let i = 0; i < LYRICS.length; i++) {
    const l = LYRICS[i];
    if (t >= l.start && t < l.end) return l;
  }
  return null;
}

export function getExecutionCueAt(t) {
  for (let i = 0; i < EXECUTION_CUES.length; i++) {
    const c = EXECUTION_CUES[i];
    if (t >= c.t && t < c.end) return c;
  }
  return null;
}

export function getBeatInfo(t) {
  const rel = Math.max(0, t - T0);
  const exactBeat = rel / BEAT;
  const beatIndex = Math.floor(exactBeat);
  const beatPhase = exactBeat - beatIndex;
  return { exactBeat, beatIndex, beatPhase };
}
