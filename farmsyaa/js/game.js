const $ = id => document.getElementById(id), INK = '#5a3416', FONT = '"Lilita One",system-ui,sans-serif';
const N = 5, K = .64, AS = 42, BX = 18, BY = 112, KEY = 'farmsyaa_ranch_v4';
const sv = t => Math.round(t / 6 + 10), fmt = s => s < 60 ? s + 's' : s < 3600 ? Math.floor(s / 60) + 'm' + (s % 60 ? s % 60 + 's' : '') : Math.floor(s / 3600) + 'j' + (Math.floor(s % 3600 / 60) ? Math.floor(s % 3600 / 60) + 'm' : '');
const CR = [
  ['w', 'Gandum', 'wheat', 1, 20],
  ['s', 'Stroberi', 'straw', 1, 45],
  ['c', 'Jagung', 'corn', 2, 90],
  ['t', 'Tomat', 'tomato', 3, 150],
  ['r', 'Wortel', 'carrot', 4, 240],
  ['p', 'Kentang', 'potato', 6, 360],
  ['b', 'Bluberi', 'blue', 8, 540],
  ['k', 'Kubis', 'cabbage', 10, 780],
  ['e', 'Terong', 'eggplant', 13, 1200],
  ['u', 'Labu', 'pumpkin', 16, 1800],
  ['h', 'Cabai', 'chili', 20, 2700],
  ['m', 'Semangka', 'melon', 25, 3600],
  ['g', 'Anggur', 'grape', 30, 5400],
  ['f', 'Matahari', 'sunflower', 35, 7200]
].map(a => ({ id: a[0], n: a[1], e: a[2], lv: a[3], t: a[4], sell: sv(a[4]), cost: Math.round(sv(a[4]) * .4), xp: Math.round(sv(a[4]) / 4) }));

const AN = [
  ['Ayam', 'chicken', 'egg', 'Telur', 1, 80, 90, 20],
  ['Sapi', 'cow', 'milk', 'Susu', 5, 300, 240, 60],
  ['Domba', 'sheep', 'wool', 'Wol', 9, 700, 480, 130],
  ['Babi', 'pig', 'mush', 'Jamur', 14, 1500, 900, 260]
].map(a => ({ n: a[0], e: a[1], pe: a[2], pn: a[3], lv: a[4], cost: a[5], t: a[6], sell: a[7], xp: Math.round(a[7] / 4) }));

const ITEM = {};
CR.forEach(c => ITEM[c.id] = c);
AN.forEach(a => ITEM[a.pe] = { n: a.pn, e: a.pe, sell: a.sell });

const crop = id => CR.find(c => c.id === id), xpNeed = L => Math.round(40 * L ** 1.5);
const fresh = () => ({
  coins: 120,
  xp: 0,
  level: 1,
  cap: 30,
  inv: {},
  st: {},
  cl: {},
  pu: [0, 0, 0, 0],
  plots: Array.from({ length: N * N }, (_, i) => ({ u: [6, 7, 8, 11, 12, 13].includes(i), c: null, p: 0, w: false })),
  an: AN.map(() => []),
  q: null,
  t: Date.now()
});

function load() {
  try {
    const r = JSON.parse(localStorage.getItem(KEY));
    if (r && r.plots.length === N * N) {
      const a = Math.min(21600, (Date.now() - r.t) / 1000);
      r.plots.forEach(p => { if (p.c) p.p += a; });
      r.an.forEach(l => l.forEach(m => m.p += a));
      return r;
    }
  } catch (e) {}
  return fresh();
}

const save = () => {
  S.t = Date.now();
  try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {}
};

let S = load(), tool = 'seed', seed = 'w', sound = true, rain = false, down = false, pan = null, cam = 0, A = [], P = [], T = [], F = [], shown = S.coins;
const cv = $('c'), x = cv.getContext('2d');
let W, H, dpr, sc, ox, oy;

function fit() {
  dpr = Math.min(2, devicePixelRatio || 1);
  W = innerWidth;
  H = innerHeight;
  cv.width = W * dpr;
  cv.height = H * dpr;
  sc = Math.min(W / 440, H / 760);
  ox = (W - 440 * sc) / 2;
  oy = (H - 760 * sc) / 2;
}
addEventListener('resize', fit);
fit();

/* Suara & Musik */
let ac;
function sfx(f, e, d = .12) {
  if (!sound) return;
  ac = ac || new (window.AudioContext || window.webkitAudioContext)();
  ac.resume();
  const o = ac.createOscillator(), g = ac.createGain(), n = ac.currentTime;
  o.type = 'triangle';
  o.frequency.setValueAtTime(f, n);
  o.frequency.exponentialRampToValueAtTime(e, n + d);
  g.gain.setValueAtTime(.14, n);
  g.gain.exponentialRampToValueAtTime(.001, n + d);
  o.connect(g);
  g.connect(ac.destination);
  o.start();
  o.stop(n + d);
}
const initAc = () => { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); };
addEventListener('pointerdown', initAc);

let music = true, mi = 0;
const NT = [523, 587, 659, 784, 880], PT = [0, 2, 4, 2, 3, 1, 2, 0, 4, 3, 2, 3, 1, 2, 0, 1], BS = [262, 262, 330, 294];
function tone(f, d, v, ty) {
  const o = ac.createOscillator(), g = ac.createGain(), n = ac.currentTime;
  o.type = ty;
  o.frequency.value = f;
  g.gain.setValueAtTime(0, n);
  g.gain.linearRampToValueAtTime(v, n + .02);
  g.gain.exponentialRampToValueAtTime(.001, n + d);
  o.connect(g);
  g.connect(ac.destination);
  o.start(n);
  o.stop(n + d);
}
setInterval(() => {
  if (!music || !sound || !ac) return;
  tone(NT[PT[mi % 16]], .25, .04, 'sine');
  if (mi % 4 === 0) tone(BS[(mi / 4 | 0) % 4], 1, .05, 'triangle');
  mi++;
}, 300);

const bad = () => sfx(180, 120);
let tt;
function toast(m) {
  const e = $('toast');
  e.textContent = m;
  e.classList.add('on');
  clearTimeout(tt);
  tt = setTimeout(() => e.classList.remove('on'), 1800);
}

/* Logika Peta, Kandang & Ekonomi */
const pp = i => { const r = i / N | 0, c = i % N; return [220 + (c - r) * 66 * K, 252 + (c + r) * 34 * K]; };
const pen = i => ({ x: i % 2 ? 225 : 10, y: i < 2 ? 480 : 585, w: 205, h: 92 });
const used = () => Object.values(S.inv).reduce((a, b) => a + b, 0), full = () => used() >= S.cap;
const cost = () => Math.round(50 * 1.28 ** (S.plots.filter(a => a.u).length - 6));
const acost = i => Math.round(AN[i].cost * (1 + .4 * S.an[i].length));
const pcap = i => 4 + 2 * S.pu[i];
const ucost = i => Math.round(AN[i].cost * 3 * (S.pu[i] + 1));
const capCost = () => Math.round(S.cap * S.cap / 6);

function sync() {
  A = A.filter(a => a.j < S.an[a.t].length);
  AN.forEach((d, t) => {
    for (let j = 0; j < S.an[t].length; j++) {
      if (!A.some(a => a.t === t && a.j === j)) {
        const r = pen(t);
        A.push({
          t,
          j,
          x: r.x + 30 + Math.random() * (r.w - 60),
          y: r.y + 40 + Math.random() * (r.h - 60),
          vx: (Math.random() < .5 ? -1 : 1) * (14 + Math.random() * 10),
          vy: (Math.random() < .5 ? -1 : 1) * (7 + Math.random() * 6),
          hop: 0
        });
      }
    }
  });
}

const burst = (px, py, col, n = 10) => {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * 6.28, s = 40 + Math.random() * 90;
    P.push({ x: px, y: py, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 50, l: .55, col, r: 3 + Math.random() * 3 });
  }
};
const ft = (px, py, s, c = '#ffe14d') => T.push({ x: px, y: py, s, c, l: 1 });
function fly(px, py, e, n = 3, to) {
  const r = $('cp').getBoundingClientRect(), b = to === 'barn';
  for (let i = 0; i < n; i++) {
    F.push({
      sx: ox + px * sc,
      sy: oy + (py - cam) * sc,
      tx: b ? ox + (BX + 65) * sc : r.left + 22,
      ty: b ? oy + (BY + 70 - cam) * sc : r.top + 19,
      t: -i * .12,
      e
    });
  }
}

function addXp(n) {
  S.xp += n;
  while (S.xp >= xpNeed(S.level)) {
    S.xp -= xpNeed(S.level);
    S.level++;
    const u = [...CR, ...AN].filter(q => q.lv === S.level).map(q => q.n);
    const b = $('lvup');
    b.innerHTML = 'LEVEL UP! Lv.' + S.level + (u.length ? '<small>Terbuka: ' + u.join(', ') + '</small>' : '');
    b.classList.remove('on');
    void b.offsetWidth;
    b.classList.add('on');
    sfx(500, 1000, .3);
    tray();
  }
}

function hud() {
  $('lvn').textContent = S.level;
  $('xpf').style.width = Math.min(100, S.xp / xpNeed(S.level) * 100) + '%';
}

function hook(k) {
  S.st[k] = (S.st[k] || 0) + 1;
  qchk();
  S.q.m.forEach(q => { if (q.k === k) q.d = Math.min(q.n, q.d + 1); });
  qdot();
}

function plotAct(i, click) {
  const p = S.plots[i], [px, py] = pp(i);
  if (!p.u) {
    if (!click) return;
    const c = cost();
    if (S.coins < c) {
      bad();
      ft(px, py, 'Butuh ' + c + ' koin', '#ffb3a8');
      return;
    }
    S.coins -= c;
    p.u = true;
    sfx(420, 680);
    burst(px, py, '#ffe14d', 14);
    ft(px, py, 'Lahan terbuka!');
    save();
    return;
  }
  if (p.c) {
    const c = crop(p.c);
    if (p.p >= c.t) {
      if (full()) {
        if (click) {
          bad();
          toast('Lumbung penuh! Jual atau perluas dulu');
        }
        return;
      }
      S.inv[c.id] = (S.inv[c.id] || 0) + 1;
      addXp(c.xp);
      p.c = null;
      p.p = 0;
      p.w = rain;
      sfx(520, 880);
      burst(px, py - 10, '#ffe14d', 10);
      ft(px, py - 20, '+1 ' + c.n);
      fly(px, py - 10, c.e, 1, 'barn');
      hook('harvest');
      hud();
      save();
      return;
    }
    if (tool === 'water' && !p.w) water(p, px, py);
    return;
  }
  if (tool === 'seed') {
    const c = crop(seed);
    if (S.coins < c.cost) {
      if (click) ft(px, py, 'Koin kurang!', '#ffb3a8');
      return;
    }
    S.coins -= c.cost;
    p.c = c.id;
    p.p = 0;
    p.w = rain;
    sfx(300, 440);
    burst(px, py, '#8a5a2b', 8);
    hook('plant');
    save();
  } else if (tool === 'water' && !p.w) {
    water(p, px, py);
  }
}

function water(p, px, py) {
  p.w = true;
  sfx(360, 540);
  burst(px, py, '#5fc0ff', 10);
  ft(px, py - 20, '2x cepat!', '#9fdcff');
  hook('water');
  save();
}

function animalAct(a) {
  const d = AN[a.t], s = S.an[a.t][a.j];
  a.hop = 1;
  if (s.p >= d.t) {
    if (full()) {
      bad();
      toast('Lumbung penuh!');
      return;
    }
    S.inv[d.pe] = (S.inv[d.pe] || 0) + 1;
    addXp(d.xp);
    s.p = 0;
    sfx(560, 920);
    burst(a.x, a.y - 10, '#ffe14d', 8);
    ft(a.x, a.y - 36, '+1 ' + d.pn);
    fly(a.x, a.y - 30, d.pe, 1, 'barn');
    hook('collect');
    hud();
    save();
  } else {
    sfx(440, 520, .08);
    ft(a.x, a.y - 36, fmt(Math.ceil(d.t - s.p)), '#fff');
  }
}

function pointer(e, click) {
  const wx = (e.clientX - ox) / sc, wy = (e.clientY - oy) / sc + cam;
  for (let i = 0; i < N * N; i++) {
    const [px, py] = pp(i);
    if (Math.abs(wx - px) / (64 * K) + Math.abs(wy - py) / (33 * K) <= 1) {
      plotAct(i, click);
      return true;
    }
  }
  if (click) {
    for (const a of A) {
      if (Math.hypot(wx - a.x, wy - a.y) < 26) {
        animalAct(a);
        return true;
      }
    }
    if (wx > BX && wx < BX + 135 && wy > BY && wy < BY + 125) {
      openM('barnM');
      return true;
    }
  }
  return false;
}

cv.addEventListener('pointerdown', e => { down = true; if (!pointer(e, true)) pan = e.clientY; });
cv.addEventListener('pointermove', e => {
  if (pan !== null) {
    cam = Math.max(0, Math.min(110, cam - (e.clientY - pan) / sc));
    pan = e.clientY;
  } else if (down) {
    pointer(e, false);
  }
});
addEventListener('pointerup', () => { down = false; pan = null; });

const ot = (s, px, py, z, col = '#fff') => {
  x.font = z + 'px ' + FONT;
  x.textAlign = 'center';
  x.textBaseline = 'middle';
  x.lineJoin = 'round';
  x.lineWidth = z / 3.2;
  x.strokeStyle = INK;
  x.strokeText(s, px, py);
  x.fillStyle = col;
  x.fillText(s, px, py);
};
const dia = (px, py, a, b) => {
  x.beginPath();
  x.moveTo(px - a, py);
  x.lineTo(px, py - b);
  x.lineTo(px + a, py);
  x.lineTo(px, py + b);
  x.closePath();
};
const rr = (a, b, w, h, r) => { x.beginPath(); x.roundRect(a, b, w, h, r); };

/* Seni Vektor Sprite */
const sprite = (() => {
  let g;
  const SP = {},
    O = f => { g.fillStyle = f; g.fill(); g.stroke(); },
    C = (a, b, r, f) => { g.beginPath(); g.arc(a, b, r, 0, 7); O(f); },
    E = (a, b, u, v, f, t = 0) => { g.beginPath(); g.ellipse(a, b, u, v, t, 0, 7); O(f); },
    RR = (a, b, w, h, r, f) => { g.beginPath(); g.roundRect(a, b, w, h, r); O(f); },
    Q = (a, b, r, f) => { g.fillStyle = f; g.beginPath(); g.arc(a, b, r, 0, 7); g.fill(); },
    HL = (a, b, u, v) => { g.fillStyle = 'rgba(255,255,255,.6)'; g.beginPath(); g.ellipse(a, b, u, v, -.6, 0, 7); g.fill(); },
    L = (a, b, c, d, f, w = 3) => {
      g.beginPath(); g.moveTo(a, b); g.lineTo(c, d);
      g.lineWidth = w + 2.6; g.stroke();
      g.lineWidth = w; g.strokeStyle = f; g.stroke();
      g.strokeStyle = INK; g.lineWidth = 2.8;
    };

  const K = {
    straw() { g.beginPath(); g.moveTo(0, 19); g.bezierCurveTo(-24, 5, -18, -14, 0, -9); g.bezierCurveTo(18, -14, 24, 5, 0, 19); O('#ef3b52'); [[-6, 0], [5, -3], [0, 8], [-3, -5], [7, 5], [-8, 8]].forEach(p => Q(p[0], p[1], 1.4, '#ffe27a')); E(-6, -11, 7, 3.2, '#46b83f', -.4); E(6, -11, 7, 3.2, '#46b83f', .4); E(0, -13, 3, 4.5, '#46b83f'); HL(-9, -1, 2.5, 5); },
    corn() { const lf = m => { g.beginPath(); g.moveTo(0, 20); g.quadraticCurveTo(m * 20, 10, m * 10, -8); g.quadraticCurveTo(m * 3, 6, 0, 20); O('#4cc04a'); }; E(0, -3, 9, 17, '#ffd23a'); for (let i = -3; i < 4; i++) for (let j = -2; j < 2; j++) Q(i * 2.4, j * 6 - 3, 1.1, '#e8a800'); lf(-1); lf(1); HL(-4, -10, 2, 6); },
    tomato() { E(0, 3, 18, 15, '#ee3b2e'); E(-6, -10, 7, 3, '#3fae3a', .4); E(6, -10, 7, 3, '#3fae3a', -.4); L(0, -9, 0, -16, '#3fae3a'); HL(-9, -2, 3.5, 6); },
    blue() { [[-8, 5], [9, 6], [0, -5]].forEach(p => { C(p[0], p[1], 10, '#4a6bd8'); Q(p[0], p[1] - 3, 2.6, '#2c3f94'); HL(p[0] - 4, p[1] - 1, 2, 3.5); }); },
    egg() { E(0, 2, 12, 15, '#fff3da'); HL(-5, -3, 2.5, 5); },
    milk() { RR(-5, -17, 10, 12, 3, '#fff'); RR(-10, -7, 20, 26, 5, '#fff'); g.fillStyle = '#5bb8ff'; g.fillRect(-8.5, 2, 17, 9); RR(-6, -20, 12, 5, 2, '#4aa3f0'); HL(-6, -2, 1.8, 4); },
    wool() { C(0, 0, 16, '#f58fb8'); g.strokeStyle = 'rgba(130,30,80,.55)'; g.lineWidth = 2; [[0, 0, 10, .2, 2.3], [-4, 3, 13, 3.6, 5.2], [6, -4, 8, 1.5, 3.5]].forEach(a => { g.beginPath(); g.arc(a[0], a[1], a[2], a[3], a[4]); g.stroke(); }); HL(-7, -8, 3, 5); },
    coin() { C(0, 0, 17, '#ffbe1f'); C(0, 0, 11.5, '#ffd95e'); g.fillStyle = '#d98a0f'; g.fillRect(-2, -6, 4, 12); HL(-8, -9, 3, 6); },
    drop() { g.beginPath(); g.moveTo(0, -19); g.bezierCurveTo(16, 2, 15, 18, 0, 18); g.bezierCurveTo(-15, 18, -16, 2, 0, -19); O('#3fb0ff'); HL(-6, 5, 3, 7); },
    shop() { RR(-17, -2, 34, 21, 3, '#ffe3a8'); RR(-5, 6, 10, 13, 2, '#8a4a1c'); for (let i = 0; i < 4; i++) { g.fillStyle = i % 2 ? '#fff' : '#ef4a3c'; g.fillRect(-18 + i * 9, -15, 9, 13); } g.strokeRect(-18, -15, 36, 13); RR(-18, -4, 36, 4, 2, '#d93a2c'); },
    gear() { for (let i = 0; i < 8; i++) { g.save(); g.rotate(i * Math.PI / 4); RR(-4, -19, 8, 9, 2, '#cfd8e3'); g.restore(); } C(0, 0, 13, '#cfd8e3'); C(0, 0, 5, '#7a8696'); HL(-6, -7, 3, 5); },
    lock() { g.beginPath(); g.arc(0, -3, 8, Math.PI, 0); g.lineWidth = 7; g.stroke(); g.lineWidth = 2.8; RR(-12, -3, 24, 19, 5, '#ffc933'); C(0, 6, 3, INK); },
    sprout() { L(0, 17, 0, 0, '#3fae3a'); E(-7, -2, 8, 4, '#5ccf4a', -.6); E(7, -3, 8, 4, '#5ccf4a', .6); },
    bush() { L(0, 18, 0, 4, '#3fae3a'); E(-11, 4, 11, 5.5, '#3fae3a', -.5); E(11, 4, 11, 5.5, '#3fae3a', .5); E(-6, -5, 10, 5, '#4cc04a', -.9); E(6, -5, 10, 5, '#4cc04a', .9); E(0, -8, 6.5, 12, '#5ccf4a'); },
    tree() { RR(-3.5, 5, 7, 17, 2, '#8a5a2b'); g.fillStyle = 'rgba(60,25,5,.4)'; g.fillRect(0, 6, 3, 15); C(-11, 6, 9.5, '#2e8f36'); C(11, 6, 9.5, '#2e8f36'); C(0, 5, 10.5, '#2e8f36'); C(-8, -3, 10.5, '#3da83c'); C(8, -2, 10, '#3da83c'); C(0, -9, 12.5, '#55c64c'); Q(-8, 3, 1.7, '#ff5a4a'); Q(7, 5, 1.7, '#ff5a4a'); Q(1, -2, 1.7, '#ff5a4a'); HL(-5, -14, 4.5, 6.5); },
    rock() { g.beginPath(); g.moveTo(-19, 16); g.bezierCurveTo(-22, 4, -13, -9, -1, -9); g.bezierCurveTo(12, -9, 22, 3, 19, 16); g.closePath(); O('#b4b3bf'); g.beginPath(); g.moveTo(-1, -8); g.bezierCurveTo(10, -8, 19, -1, 19, 8); g.bezierCurveTo(10, 3, 4, 2, -3, 5); g.closePath(); g.fillStyle = 'rgba(60,60,90,.22)'; g.fill(); HL(-8, -3, 5, 2.6); g.strokeStyle = 'rgba(60,60,80,.45)'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(5, 2); g.lineTo(9, 9); g.stroke(); g.strokeStyle = INK; g.lineWidth = 2.8; E(-17, 17, 5.5, 3.6, '#a3a2af'); },
    hay() { C(0, 2, 18, '#f0be45'); g.strokeStyle = 'rgba(165,105,15,.55)'; g.lineWidth = 1.8; [4, 9, 14].forEach(r => { g.beginPath(); g.arc(0, 2, r, .4, 5.9); g.stroke(); }); g.strokeStyle = INK; g.lineWidth = 2.8; C(0, 2, 2.2, '#c98a1f'); HL(-8, -8, 4, 6); },
    flower() { L(0, 22, 0, 2, '#3fae3a', 2.6); E(-6, 15, 5.5, 2.6, '#4cc04a', -.5); E(6, 11, 5.5, 2.6, '#4cc04a', .5); for (let i = 0; i < 5; i++) C(Math.cos(i * 1.2566 - 1.5708) * 7, -7 + Math.sin(i * 1.2566 - 1.5708) * 7, 5.2, '#ff8fb8'); C(0, -7, 4.2, '#ffd23a'); HL(-2.5, -10, 1.6, 2.4); },
    daisy() { L(0, 22, 0, 2, '#3fae3a', 2.6); E(6, 14, 5.5, 2.6, '#4cc04a', .5); for (let i = 0; i < 8; i++) { const a = i * .7854; E(Math.cos(a) * 8.5, -7 + Math.sin(a) * 8.5, 5.4, 2.8, '#fffdf4', a); } C(0, -7, 4.6, '#ffc21f'); },
    star() { g.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 8 : 18, a = -Math.PI / 2 + i * Math.PI / 5; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); O('#ffcf33'); HL(-4, -6, 2.5, 5); },
    carrot() { g.beginPath(); g.moveTo(-9, -8); g.quadraticCurveTo(0, -12, 9, -8); g.lineTo(1, 19); g.quadraticCurveTo(0, 20, -1, 19); g.closePath(); O('#ff8a1f'); g.strokeStyle = 'rgba(150,60,0,.5)'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(-5, -3); g.lineTo(-1, -3); g.moveTo(1, 3); g.lineTo(5, 3); g.moveTo(-3, 9); g.lineTo(0, 9); g.stroke(); g.strokeStyle = INK; g.lineWidth = 2.8; E(-5, -14, 3.2, 7, '#46b83f', -.4); E(0, -16, 3.2, 8, '#5ccf4a'); E(5, -14, 3.2, 7, '#46b83f', .4); HL(-4, -5, 1.8, 4); },
    pumpkin() { E(-8, 2, 10, 14, '#f28a1e'); E(8, 2, 10, 14, '#f28a1e'); E(0, 2, 9, 15, '#ff9d2e'); L(0, -12, 2, -18, '#5a8f2a'); E(6, -14, 5, 2.4, '#46b83f', -.3); HL(-3, -5, 2, 5); },
    mush() { RR(-5, -3, 10, 15, 3, '#fff0d6'); g.beginPath(); g.ellipse(0, -3, 16, 12, 0, Math.PI, 0); g.closePath(); O('#e8543d'); Q(-7, -8, 2.4, '#fff'); Q(3, -11, 2.8, '#fff'); Q(9, -6, 1.8, '#fff'); },
    pig() { g.beginPath(); g.arc(20, 0, 3.5, 0, 5); g.stroke(); E(0, 3, 18, 13, '#ffb3c4'); C(-14, -2, 9.5, '#ffb3c4'); g.beginPath(); g.moveTo(-14, -9); g.lineTo(-10, -17); g.lineTo(-6, -8); g.closePath(); O('#ff8fa8'); E(-22, 0, 5, 4.2, '#ff8fa8'); Q(-23.5, -.5, 1, INK); Q(-20.5, -.5, 1, INK); Q(-16, -5, 1.8, INK); HL(2, -2, 4, 2.5); },
    barn() { RR(-16, -4, 32, 22, 3, '#e0453a'); g.beginPath(); g.moveTo(-19, -2); g.lineTo(0, -19); g.lineTo(19, -2); g.closePath(); O('#b32f2a'); RR(-6, 5, 12, 13, 2, '#8a4a1c'); },
    wheat() { L(0, 19, 0, -6, '#c9a227'); [[-6, -8, -.5], [6, -8, .5], [-5, -14, -.4], [5, -14, .4], [0, -18, 0]].forEach(a => E(a[0], a[1], 3.2, 6.5, '#ffd45e', a[2])); },
    potato() { E(0, 3, 15, 11, '#c99a5a', .25); [[-6, 0], [3, -2], [7, 6], [-2, 7]].forEach(p => Q(p[0], p[1], 1.5, '#8a6232')); HL(-6, -3, 3, 4); },
    cabbage() { C(0, 2, 16, '#6fd06a'); E(-8, 2, 7, 13, '#58bf55', .4); E(8, 2, 7, 13, '#58bf55', -.4); E(0, 0, 8, 11, '#a8e87a'); HL(-6, -6, 3, 5); },
    eggplant() { E(0, 4, 10, 16, '#7a3fb5', .35); E(-4, -12, 6, 3, '#3fae3a', .4); E(4, -13, 6, 3, '#3fae3a', -.4); L(2, -14, 5, -19, '#3fae3a'); HL(-4, 0, 2.5, 7); },
    melon() { C(0, 2, 17, '#3fae3a'); g.strokeStyle = '#1f7a2a'; g.lineWidth = 2.2; [-8, 0, 8].forEach(a => { g.beginPath(); g.ellipse(a, 2, 3.5, 15, 0, 0, 7); g.stroke(); }); g.strokeStyle = INK; g.lineWidth = 2.8; L(0, -15, 0, -19, '#5a8f2a'); HL(-7, -6, 3, 5); },
    grape() { [[-7, -6], [0, -6], [7, -6], [-3.5, 2], [3.5, 2], [0, 10]].forEach(p => { C(p[0], p[1], 5.5, '#8a4fd0'); HL(p[0] - 1.5, p[1] - 1.5, 1.3, 2); }); E(-5, -14, 7, 3.5, '#46b83f', -.4); L(0, -12, 0, -16, '#5a8f2a'); },
    sunflower() { for (let i = 0; i < 10; i++) { const a = i * .628; E(Math.cos(a) * 11, Math.sin(a) * 11, 6, 3, '#ffd23a', a); } C(0, 0, 8, '#7a4a1c'); Q(-2, -2, 1, '#4a2a0c'); Q(2, 2, 1, '#4a2a0c'); Q(2, -3, 1, '#4a2a0c'); },
    chili() { g.beginPath(); g.moveTo(-10, -14); g.bezierCurveTo(14, -10, 18, 10, -6, 19); g.bezierCurveTo(6, 8, 6, -3, -12, -8); g.closePath(); O('#e8302b'); L(-10, -12, -14, -17, '#3fae3a'); HL(4, -2, 2, 6); },
    chicken() { E(13, -1, 7, 10, '#f1ece0', -.5); E(0, 4, 15, 13, '#fff'); E(3, 5, 8, 6, '#efe7d4', .3); C(-11, -9, 8.5, '#fff'); C(-14, -17, 3.3, '#e83a3a'); C(-9, -18, 3.3, '#e83a3a'); g.beginPath(); g.moveTo(-18, -10); g.lineTo(-25, -7); g.lineTo(-18, -4.5); g.closePath(); O('#ffab2e'); C(-13, -1, 2.6, '#e83a3a'); Q(-13, -10.5, 1.8, INK); },
    cow() { L(19, -3, 22, 10, '#3a3a44', 2.5); E(0, 1, 20, 13, '#fff'); Q(6, -3, 5.5, '#3a3a44'); Q(-4, 6, 4, '#3a3a44'); Q(12, 5, 3.5, '#3a3a44'); E(6, 14, 5, 3, '#ffb3b8'); E(-18, -4, 10, 9, '#fff'); E(-12, -12, 5, 3, '#ffb3b8', .5); g.beginPath(); g.moveTo(-18, -12); g.lineTo(-21, -19); g.lineTo(-14, -13); g.closePath(); O('#ffe9b8'); E(-24, 0, 5.5, 5, '#ffb3b8'); Q(-25.5, -.5, 1, INK); Q(-22.5, -.5, 1, INK); Q(-18, -6, 1.9, INK); },
    sheep() { const P = [[-8, 1, 10], [7, 1, 11], [0, -6, 10], [-2, 7, 10]]; g.lineWidth = 8; P.forEach(p => { g.beginPath(); g.arc(p[0], p[1], p[2], 0, 7); g.stroke(); }); P.forEach(p => Q(p[0], p[1], p[2], '#fbf7ee')); g.lineWidth = 2.8; E(-18, 0, 7.5, 9, '#5a4a42'); E(-13, -8, 4, 2.4, '#5a4a42', .6); Q(-20, -3, 1.6, '#fff'); }
  };

  return n => SP[n] || (SP[n] = (() => {
    const c = document.createElement('canvas');
    c.width = c.height = 160;
    g = c.getContext('2d');
    g.translate(80, 80);
    g.scale(160 / 46, 160 / 46);
    g.lineJoin = g.lineCap = 'round';
    g.lineWidth = 2.8;
    g.strokeStyle = INK;
    K[n]();
    g.globalCompositeOperation = 'source-atop';
    const gr = g.createLinearGradient(-23, -23, 23, 23);
    gr.addColorStop(0, 'rgba(255,255,255,.25)');
    gr.addColorStop(.5, 'rgba(255,255,255,0)');
    gr.addColorStop(1, 'rgba(70,20,0,.3)');
    g.fillStyle = gr;
    g.fillRect(-23, -23, 46, 46);
    g.globalCompositeOperation = 'source-over';
    return c;
  })());
})();

const LG = {
  chicken: [[-3, 12, 9, 3.4, '#ffab2e'], [5, 12, 9, 3.4, '#ffab2e']],
  cow: [[-11, 9, 12, 6, '#fff'], [-2, 9, 12, 6, '#fff'], [5, 9, 12, 6, '#fff'], [11, 9, 12, 6, '#fff']],
  sheep: [[-7, 12, 9, 5, '#5a4a42'], [5, 12, 9, 5, '#5a4a42']],
  pig: [[-9, 12, 9, 5, '#ffb3c4'], [8, 12, 9, 5, '#ffb3c4']]
};

function legs(n, t) {
  const k = AS / 46;
  x.lineWidth = 3;
  x.strokeStyle = INK;
  LG[n].forEach((l, j) => {
    x.save();
    x.translate(l[0] * k, l[1] * k);
    x.rotate(Math.sin(t * 11 + j * Math.PI) * .55);
    rr(-l[3] * k / 2, 0, l[3] * k, l[2] * k, 2);
    x.fillStyle = l[4];
    x.fill();
    x.stroke();
    x.restore();
  });
}

const art = (g, n, px, py, s) => g.drawImage(sprite(n), px - s / 2, py - s / 2, s, s);
const IU = {}, ico = n => IU[n] || (IU[n] = sprite(n).toDataURL()), img = (n, z) => `<img src="${ico(n)}" width="${z}" height="${z}" alt="">`;

/* Render Dunia */
const mkRng = s => () => (s = s * 16807 % 2147483647) / 2147483647;
const el = (a, b, u, v, r = 0) => { x.beginPath(); x.ellipse(a, b, u, v, r, 0, 7); };
const GR = 3, GS = 160;

/* Ubin rumput mulus: bercak terang/gelap, rumpun rumput, bunga mungil (dibuat sekali) */
const grassPat = (() => {
  const c = document.createElement('canvas'), g = c.getContext('2d'), rn = mkRng(11);
  c.width = c.height = GS * GR;
  g.scale(GR, GR);
  g.lineCap = 'round';
  const wrap = (px, py, m, f) => {
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) {
      const qx = px + i * GS, qy = py + j * GS;
      if (qx > -m && qx < GS + m && qy > -m && qy < GS + m) f(qx, qy);
    }
  };
  for (let i = 0; i < 16; i++) {
    const px = rn() * GS, py = rn() * GS, r = 16 + rn() * 26, lt = i % 2;
    wrap(px, py, r, (a, b) => {
      const gr = g.createRadialGradient(a, b, 0, a, b, r);
      gr.addColorStop(0, lt ? 'rgba(255,255,160,.17)' : 'rgba(10,100,40,.13)');
      gr.addColorStop(1, lt ? 'rgba(255,255,160,0)' : 'rgba(10,100,40,0)');
      g.fillStyle = gr;
      g.fillRect(a - r, b - r, r * 2, r * 2);
    });
  }
  for (let i = 0; i < 64; i++) {
    const px = rn() * GS, py = rn() * GS, h = 5 + rn() * 5, dk = rn() < .55, k = (rn() - .5) * .6;
    wrap(px, py, 14, (a, b) => {
      g.strokeStyle = dk ? 'rgba(35,125,45,.7)' : 'rgba(215,255,150,.8)';
      g.lineWidth = 1.5;
      g.beginPath();
      for (let j = -1; j <= 1; j++) {
        g.moveTo(a + j * 2.6, b);
        g.quadraticCurveTo(a + j * 3.2 + k * h * .3, b - h * .6, a + j * 4.4 + k * h, b - h * (1 - Math.abs(j) * .22));
      }
      g.stroke();
    });
  }
  const FC = ['#ffffff', '#ffe36a', '#ffb3d1', '#cdb8ff'];
  for (let i = 0; i < 10; i++) {
    const px = rn() * GS, py = rn() * GS, col = FC[i % 4];
    wrap(px, py, 5, (a, b) => {
      g.fillStyle = col;
      for (let j = 0; j < 4; j++) {
        g.beginPath();
        g.arc(a + Math.cos(j * 1.5708) * 1.7, b + Math.sin(j * 1.5708) * 1.7, 1.3, 0, 7);
        g.fill();
      }
      g.fillStyle = '#ffb21f';
      g.beginPath();
      g.arc(a, b, 1, 0, 7);
      g.fill();
    });
  }
  return x.createPattern(c, 'repeat');
})();

/* Tata letak dekorasi: posisi acak yang tetap, dihitung sekali */
const FIELD = (px, py, m) => Math.abs(px - 220) / (214 + m) + Math.abs(py - 340) / (112 + m / 2) <= 1;
const freeSpot = (px, py) => !(
  FIELD(px, py, 18) ||
  (px > -6 && px < 172 && py > 88 && py < 302) ||
  (px > 158 && px < 342 && py > 80 && py < 160) ||
  (px > 0 && px < 440 && py > 436 && py < 704) ||
  (py > 436 && py < 490) ||
  (px > 8 && px < 118 && py > 376 && py < 444) ||
  (px > 312 && px < 402 && py > 392 && py < 452) ||
  (px > 394 && px < 472 && py > 378 && py < 456)
);
const FL = [], RK = [], TR = [];
(() => {
  const rs = mkRng(5), rt = mkRng(3);
  const put = (n, arr, a, b, c, d, mk) => {
    for (let i = 0; i < 1200 && arr.length < n; i++) {
      const px = a + rs() * (b - a), py = c + rs() * (d - c);
      if (freeSpot(px, py)) arr.push(mk(px, py));
    }
  };
  const fl = (px, py) => ({ n: rs() < .5 ? 'flower' : 'daisy', x: px, y: py, s: 14 + rs() * 8, p: rs() * 6.28 });
  const rk = (px, py) => ({ x: px, y: py, s: 16 + rs() * 12 });
  put(30, FL, -10, 450, 96, 700, fl);
  put(66, FL, -420, 860, 96, 700, fl);
  put(6, RK, -10, 450, 96, 700, rk);
  put(16, RK, -420, 860, 96, 700, rk);
  FL.sort((a, b) => a.y - b.y);
  RK.sort((a, b) => a.y - b.y);
  const addT = (px, py, s) => TR.push({ x: px, y: py, s, p: rt() * 6.28 });
  for (let r = 0; r < 3; r++) for (let px = -560 + (r % 2) * 26; px < 1000; px += 52) addT(px + rt() * 14, 46 - r * 46 + rt() * 8, 74 + rt() * 16);
  for (let r = 0; r < 4; r++) for (let px = -560 + (r % 2) * 26; px < 1000; px += 52) addT(px + rt() * 14, 740 + r * 46 + rt() * 8, 74 + rt() * 16);
  for (let c = 0; c < 3; c++) {
    for (let py = 110; py < 700; py += 54) {
      addT(-38 - c * 54 + rt() * 12, py + rt() * 14 + (c % 2) * 27, 70 + rt() * 16);
      addT(478 + c * 54 - rt() * 12, py + rt() * 14 + (c % 2) * 27, 70 + rt() * 16);
    }
  }
  [[432, 418, 66], [352, 122, 64], [415, 152, 80]].forEach(a => addT(a[0], a[1], a[2]));
  TR.sort((a, b) => a.y - b.y);
})();
const DEC = [['hay', 330, 424, 36], ['hay', 357, 433, 32], ['hay', 168, 212, 34], ['rock', 388, 441, 20], ['rock', 124, 437, 24], ['flower', 106, 399, 17], ['daisy', 117, 421, 15], ['flower', 25, 392, 15], ['daisy', 40, 437, 14]];

/* Tanah: jalan setapak, halaman lumbung, kolam */
const wob = u => 464 + Math.sin(u / 52) * 4 + Math.sin(u / 23) * 1.5;
const PEB = ['#b88a4c', '#f6e6bd', '#c79a5a'];
const PB = (() => {
  const rn = mkRng(23);
  return Array.from({ length: 80 }, () => {
    const u = -560 + rn() * 1560;
    return { x: u, y: wob(u) + (rn() - .5) * 22, r: 1.2 + rn() * 1.6, c: rn() < .4 ? 0 : rn() < .5 ? 1 : 2 };
  });
})();
const YD = (() => {
  const rn = mkRng(31);
  return Array.from({ length: 28 }, () => {
    const a = rn() * 6.283, d = Math.sqrt(rn());
    return { x: 86 + Math.cos(a) * d * 58, y: 262 + Math.sin(a) * d * 22, r: 1.2 + rn() * 1.8, c: rn() < .5 ? 0 : 1 };
  });
})();

function dots(list, cols) {
  cols.forEach((col, k) => {
    x.fillStyle = col;
    x.beginPath();
    list.forEach(q => {
      if (q.c === k) {
        x.moveTo(q.x + q.r, q.y);
        x.ellipse(q.x, q.y, q.r, q.r * .65, 0, 0, 7);
      }
    });
    x.fill();
  });
}

function road() {
  x.lineCap = x.lineJoin = 'round';
  [['#a97635', 38], ['#d9b273', 31], ['#e9ce94', 21]].forEach(([c, w]) => {
    x.strokeStyle = c;
    x.lineWidth = w;
    x.beginPath();
    for (let u = -560; u <= 1000; u += 24) { if (u < -559) x.moveTo(u, wob(u)); else x.lineTo(u, wob(u)); }
    for (let y = 470; y <= 692; y += 22) { const px = 220 + Math.sin(y / 40) * 2; if (y < 471) x.moveTo(px, y); else x.lineTo(px, y); }
    x.stroke();
  });
  dots(PB, PEB);
}

function yard() {
  x.fillStyle = '#a97635';
  el(86, 265, 71, 32);
  x.fill();
  x.fillStyle = '#dcb676';
  el(86, 263, 66, 28);
  x.fill();
  x.fillStyle = '#e9ce94';
  el(84, 259, 50, 18);
  x.fill();
  dots(YD, ['#b88a4c', '#f6e6bd']);
}

function pond(px, py, t) {
  x.lineJoin = x.lineCap = 'round';
  x.lineWidth = 3;
  x.strokeStyle = INK;
  x.fillStyle = '#e0bb7c';
  el(px, py + 2, 46, 23);
  x.fill();
  x.stroke();
  const g = x.createLinearGradient(0, py - 18, 0, py + 18);
  g.addColorStop(0, '#93e3ff');
  g.addColorStop(1, '#3a9ee8');
  x.fillStyle = g;
  el(px, py, 39, 18);
  x.fill();
  x.lineWidth = 2;
  x.strokeStyle = 'rgba(40,90,150,.6)';
  x.stroke();

  x.save();
  el(px, py, 38, 17);
  x.clip();
  x.lineWidth = 1.6;
  for (let k = 0; k < 2; k++) {
    const r = (t * .3 + k * .5) % 1;
    x.strokeStyle = 'rgba(255,255,255,' + (.75 * (1 - r)).toFixed(2) + ')';
    el(px - 10 + k * 20, py + 1 + k * 3, 4 + r * 20, 2 + r * 8);
    x.stroke();
  }
  x.fillStyle = 'rgba(255,255,255,.4)';
  el(px - 17, py - 9, 9, 2.4, -.3);
  x.fill();
  x.restore();

  x.lineWidth = 2;
  x.strokeStyle = INK;
  for (let i = 0; i < 13; i++) {
    const a = i / 13 * 6.283 + .25;
    x.fillStyle = i % 2 ? '#bdb7ac' : '#d8d2c6';
    el(px + Math.cos(a) * 42.5, py + 2 + Math.sin(a) * 20.5, 5.6, 3.6);
    x.fill();
    x.stroke();
  }

  [[px + 12, py + 3, 8, 3.8], [px + 25, py - 3, 6, 3]].forEach(([a, b, u, v], k) => {
    const by = b + Math.sin(t * 1.4 + k) * .7;
    x.fillStyle = '#4cc04a';
    x.lineWidth = 2;
    x.strokeStyle = INK;
    el(a, by, u, v);
    x.fill();
    x.stroke();
    if (!k) {
      x.fillStyle = '#ff9cc4';
      el(a + 1, by - 2, 3.2, 2.6);
      x.fill();
      x.stroke();
    }
  });

  for (let j = 0; j < 4; j++) {
    const bx = px - 44 + j * 5, tp = py - 24 - (j % 2) * 5, sw = Math.sin(t * 1.6 + j) * 2.2;
    x.beginPath();
    x.moveTo(bx, py + 8);
    x.quadraticCurveTo(bx + sw * .4, py - 8, bx + sw, tp);
    x.strokeStyle = INK;
    x.lineWidth = 4.2;
    x.stroke();
    x.strokeStyle = '#4cc04a';
    x.lineWidth = 2.2;
    x.stroke();
    x.fillStyle = '#8a5a2b';
    x.lineWidth = 1.8;
    x.strokeStyle = INK;
    el(bx + sw, tp - 3, 2.6, 6);
    x.fill();
    x.stroke();
  }
}

function ground(t) {
  x.save();
  x.scale(1 / GR, 1 / GR);
  x.fillStyle = grassPat;
  x.fillRect(-1400 * GR, -600 * GR, 2900 * GR, 2200 * GR);
  x.restore();
  x.fillStyle = 'rgba(255,255,190,.055)';
  for (let y = -640; y < 1600; y += 128) x.fillRect(-1400, y, 2900, 64);
  road();
  yard();
  pond(62, 412, t);
}

/* Pohon, bunga, batu, jerami: bergoyang pelan dan hanya digambar bila terlihat */
const swayArt = (n, px, py, s, t, ph, am = .022, sp = 1.3) => {
  x.save();
  x.translate(px, py + s * .46);
  x.rotate(Math.sin(t * sp + ph) * am);
  art(x, n, 0, -s * .46, s);
  x.restore();
};

function scenery(t) {
  const x0 = -ox / sc - 100, x1 = (W - ox) / sc + 100, y0 = cam - oy / sc - 100, y1 = cam + (H - oy) / sc + 100;
  const vis = o => o.x > x0 && o.x < x1 && o.y > y0 && o.y < y1;
  x.fillStyle = 'rgba(20,70,25,.2)';
  x.beginPath();
  TR.forEach(o => {
    if (vis(o)) {
      const rx = o.s * .34;
      x.moveTo(o.x + rx, o.y + o.s * .46);
      x.ellipse(o.x, o.y + o.s * .46, rx, o.s * .1, 0, 0, 7);
    }
  });
  RK.forEach(o => {
    if (vis(o)) {
      x.moveTo(o.x + o.s * .5, o.y + o.s * .36);
      x.ellipse(o.x, o.y + o.s * .36, o.s * .5, o.s * .13, 0, 0, 7);
    }
  });
  DEC.forEach(d => {
    if (d[0] === 'hay' || d[0] === 'rock') {
      x.moveTo(d[1] + d[3] * .46, d[2] + d[3] * .4);
      x.ellipse(d[1], d[2] + d[3] * .4, d[3] * .46, d[3] * .12, 0, 0, 7);
    }
  });
  x.fill();
  RK.forEach(o => { if (vis(o)) art(x, 'rock', o.x, o.y, o.s); });
  FL.forEach(o => { if (vis(o)) swayArt(o.n, o.x, o.y, o.s, t, o.p, .07, 1.8); });
  DEC.forEach(d => {
    if (d[0] === 'flower' || d[0] === 'daisy') swayArt(d[0], d[1], d[2], d[3], t, d[1], .07, 1.8);
    else art(x, d[0], d[1], d[2], d[3]);
  });
  TR.forEach(o => { if (vis(o)) swayArt('tree', o.x, o.y, o.s, t, o.p); });
}

/* Papan nama bergantung yang bergoyang */
function sign(t) {
  x.lineJoin = x.lineCap = 'round';
  x.fillStyle = 'rgba(20,70,25,.22)';
  el(250, 149, 98, 7);
  x.fill();
  x.lineWidth = 3.5;
  x.strokeStyle = INK;
  [184, 316].forEach(a => {
    x.fillStyle = '#a86a32';
    rr(a - 5, 82, 10, 68, 3);
    x.fill();
    x.stroke();
    x.fillStyle = 'rgba(255,225,170,.4)';
    x.fillRect(a - 3, 86, 2.5, 60);
  });
  x.fillStyle = '#c98a46';
  rr(174, 84, 152, 10, 4);
  x.fill();
  x.stroke();

  x.save();
  x.translate(250, 94);
  x.rotate(Math.sin(t * 1.5) * .02);
  x.translate(-250, -94);
  [[196, 94, 198, 108], [304, 94, 302, 108]].forEach(l => {
    x.beginPath();
    x.moveTo(l[0], l[1]);
    x.lineTo(l[2], l[3]);
    x.strokeStyle = INK;
    x.lineWidth = 5;
    x.stroke();
    x.strokeStyle = '#f0dcae';
    x.lineWidth = 2.4;
    x.stroke();
  });
  const g = x.createLinearGradient(0, 106, 0, 148);
  g.addColorStop(0, '#e8ad62');
  g.addColorStop(1, '#c98341');
  x.fillStyle = g;
  x.strokeStyle = INK;
  x.lineWidth = 3.5;
  rr(168, 106, 164, 42, 11);
  x.fill();
  x.stroke();
  x.strokeStyle = 'rgba(120,60,20,.28)';
  x.lineWidth = 1.6;
  x.beginPath();
  x.moveTo(178, 117);
  x.lineTo(322, 117);
  x.moveTo(178, 138);
  x.lineTo(322, 138);
  x.stroke();
  x.fillStyle = 'rgba(255,240,200,.5)';
  x.fillRect(178, 108.5, 144, 2.5);
  x.fillStyle = '#7a4a1c';
  [[177, 116], [323, 116], [177, 139], [323, 139]].forEach(n => {
    x.beginPath();
    x.arc(n[0], n[1], 2, 0, 7);
    x.fill();
  });
  ot('Farmsyaa', 250, 128, 28, '#fff3d1');
  x.restore();
}

/* Kandang: alas rumput, tanah jerami, dan perlengkapan tiap hewan */
const PS = (() => {
  const rn = mkRng(41);
  return Array.from({ length: 30 }, () => {
    const a = rn() * 6.283, d = Math.sqrt(rn());
    return { x: Math.cos(a) * d * 64, y: Math.sin(a) * d * 23, c: rn() < .5, l: 3 + rn() * 4 };
  });
})();

function penBase(r, lock) {
  const cx = r.x + r.w / 2, cy = r.y + r.h / 2 + 8;
  const g = x.createLinearGradient(0, r.y, 0, r.y + r.h);
  g.addColorStop(0, lock ? '#a3c68c' : '#b9f272');
  g.addColorStop(1, lock ? '#86ad72' : '#8fd558');
  x.fillStyle = g;
  rr(r.x, r.y, r.w, r.h, 14);
  x.fill();
  x.strokeStyle = lock ? 'rgba(60,95,40,.4)' : 'rgba(50,130,40,.4)';
  x.lineWidth = 3;
  rr(r.x + 2, r.y + 2, r.w - 4, r.h - 4, 12);
  x.stroke();
  x.fillStyle = '#b98a4e';
  el(cx, cy + 2, 76, 31);
  x.fill();
  x.fillStyle = '#d8b377';
  el(cx, cy, 71, 27);
  x.fill();
  x.lineCap = 'round';
  x.strokeStyle = '#f0d27c';
  x.lineWidth = 1.7;
  x.beginPath();
  PS.forEach(q => { if (q.c) { x.moveTo(cx + q.x, cy + q.y); x.lineTo(cx + q.x + q.l, cy + q.y - q.l * .45); } });
  x.stroke();
  x.fillStyle = '#b4854a';
  x.beginPath();
  PS.forEach(q => { if (!q.c) { x.moveTo(cx + q.x + 1.6, cy + q.y); x.arc(cx + q.x, cy + q.y, 1.6, 0, 7); } });
  x.fill();
}

const trough = (a, b, w, fill) => {
  x.lineJoin = 'round';
  x.lineWidth = 2.6;
  x.strokeStyle = INK;
  x.fillStyle = '#a8672f';
  rr(a - w / 2 + 3, b + 12, 6, 7, 2);
  x.fill();
  x.stroke();
  rr(a + w / 2 - 9, b + 12, 6, 7, 2);
  x.fill();
  x.stroke();
  x.fillStyle = '#c9833f';
  rr(a - w / 2, b, w, 16, 5);
  x.fill();
  x.stroke();
  x.fillStyle = fill;
  el(a, b + 2.5, w / 2 - 4, 5);
  x.fill();
  x.stroke();
};

function penProp(i, r) {
  const lx = r.x + 34, rx = r.x + r.w - 38, by = r.y + r.h - 34;
  x.lineJoin = 'round';
  if (i === 0) {
    [[lx, by + 8, 21, 8], [lx + 30, by + 12, 16, 6.5]].forEach(([a, b, u, v]) => {
      x.fillStyle = '#f2c14e';
      x.strokeStyle = INK;
      x.lineWidth = 2.4;
      el(a, b, u, v);
      x.fill();
      x.stroke();
      x.strokeStyle = 'rgba(160,100,15,.6)';
      x.lineWidth = 1.4;
      x.beginPath();
      for (let k = -2; k <= 2; k++) {
        x.moveTo(a + k * u * .3, b - v * .5);
        x.lineTo(a + k * u * .3 + 3, b + v * .5);
      }
      x.stroke();
    });
  } else if (i === 1) {
    trough(rx - 8, by, 48, '#f2c14e');
    trough(lx, by + 4, 40, '#6fc8ff');
  } else if (i === 2) {
    art(x, 'hay', rx, by + 8, 34);
    trough(lx + 2, by + 3, 40, '#f2c14e');
  } else {
    x.fillStyle = '#7a4d28';
    x.strokeStyle = INK;
    x.lineWidth = 2.6;
    el(lx + 4, by + 10, 28, 10);
    x.fill();
    x.stroke();
    x.fillStyle = 'rgba(255,255,255,.2)';
    el(lx - 4, by + 7, 10, 3);
    x.fill();
    trough(rx - 4, by + 2, 44, '#d9a15b');
  }
}

/* Pagar kayu: tiang bertutup, palang berserat, bayangan di rumput */
function fence(x0, w, y) {
  x.lineJoin = x.lineCap = 'round';
  x.fillStyle = 'rgba(20,70,25,.22)';
  el(x0 + w / 2, y + 9, w / 2 + 6, 4.5);
  x.fill();
  const n = Math.max(1, Math.round(w / 34)), st = w / n;
  for (let k = 0; k <= n; k++) {
    const a = x0 + k * st;
    x.lineWidth = 3;
    x.strokeStyle = INK;
    x.fillStyle = '#c9833f';
    rr(a - 4.5, y - 16, 9, 25, 3.5);
    x.fill();
    x.stroke();
    x.fillStyle = 'rgba(255,225,170,.5)';
    x.fillRect(a - 2.5, y - 13, 2.2, 19);
    x.fillStyle = 'rgba(90,40,10,.28)';
    x.fillRect(a + 1, y - 13, 2.4, 19);
  }
  [y - 9, y + 2].forEach(ry => {
    x.lineWidth = 2.6;
    x.strokeStyle = INK;
    x.fillStyle = '#e2a45e';
    rr(x0 - 5, ry - 3.5, w + 10, 7, 3.2);
    x.fill();
    x.stroke();
    x.strokeStyle = 'rgba(255,240,200,.65)';
    x.lineWidth = 1.3;
    x.beginPath();
    x.moveTo(x0 - 1, ry - 1.6);
    x.lineTo(x0 + w + 1, ry - 1.6);
    x.stroke();
    x.strokeStyle = 'rgba(120,60,20,.35)';
    x.lineWidth = 1.2;
    x.beginPath();
    for (let k = 0; k < n; k++) {
      const a = x0 + k * st + st * .35;
      x.moveTo(a, ry + 1.2);
      x.lineTo(a + 9, ry + 1.2);
    }
    x.stroke();
  });
}

/* Lumbung merah: papan vertikal, pondasi batu, pintu ganda, jendela, kincir angin kecil */
function barn(a, b, t) {
  x.lineJoin = x.lineCap = 'round';
  x.fillStyle = 'rgba(20,70,25,.26)';
  el(a + 68, b + 122, 82, 12);
  x.fill();

  x.lineWidth = 3.5;
  x.strokeStyle = INK;
  let g = x.createLinearGradient(a + 8, 0, a + 122, 0);
  g.addColorStop(0, '#ee5a4a');
  g.addColorStop(1, '#cc3d33');
  x.fillStyle = g;
  rr(a + 8, b + 44, 114, 76, 6);
  x.fill();
  x.stroke();
  x.save();
  rr(a + 8, b + 44, 114, 76, 6);
  x.clip();
  x.strokeStyle = 'rgba(110,20,20,.32)';
  x.lineWidth = 1.8;
  x.beginPath();
  for (let i = 1; i < 8; i++) {
    x.moveTo(a + 8 + i * 14.25, b + 44);
    x.lineTo(a + 8 + i * 14.25, b + 120);
  }
  x.stroke();
  g = x.createLinearGradient(0, b + 44, 0, b + 120);
  g.addColorStop(0, 'rgba(255,255,255,.1)');
  g.addColorStop(1, 'rgba(80,0,0,.2)');
  x.fillStyle = g;
  x.fillRect(a + 8, b + 44, 114, 76);
  x.restore();

  [a + 13, a + 101].forEach(wx => {
    x.fillStyle = '#fff3d1';
    x.lineWidth = 3;
    x.strokeStyle = INK;
    rr(wx, b + 68, 17, 20, 3);
    x.fill();
    x.stroke();
    const gg = x.createLinearGradient(0, b + 71, 0, b + 85);
    gg.addColorStop(0, '#b6ecff');
    gg.addColorStop(1, '#63b9f2');
    x.fillStyle = gg;
    x.fillRect(wx + 3, b + 71, 11, 14);
    x.strokeStyle = '#fff3d1';
    x.lineWidth = 1.8;
    x.beginPath();
    x.moveTo(wx + 8.5, b + 71);
    x.lineTo(wx + 8.5, b + 85);
    x.moveTo(wx + 3, b + 78);
    x.lineTo(wx + 14, b + 78);
    x.stroke();
  });

  x.fillStyle = '#aaa6b4';
  x.strokeStyle = INK;
  x.lineWidth = 3;
  rr(a + 5, b + 112, 120, 11, 3);
  x.fill();
  x.stroke();
  x.strokeStyle = 'rgba(40,40,60,.45)';
  x.lineWidth = 1.6;
  x.beginPath();
  for (let i = 0; i < 9; i++) {
    x.moveTo(a + 14 + i * 13, b + 113.5);
    x.lineTo(a + 14 + i * 13, b + 121.5);
  }
  x.stroke();

  x.fillStyle = '#fff3d1';
  x.strokeStyle = INK;
  x.lineWidth = 3;
  rr(a + 36, b + 64, 58, 57, 5);
  x.fill();
  x.stroke();
  [[a + 40, '#a65a27'], [a + 66, '#9a5222']].forEach(([lx, col]) => {
    x.fillStyle = col;
    x.strokeStyle = INK;
    x.lineWidth = 2.4;
    rr(lx, b + 68, 24, 52, 2);
    x.fill();
    x.stroke();
    x.strokeStyle = '#fff3d1';
    x.lineWidth = 2.6;
    x.beginPath();
    x.moveTo(lx + 2.5, b + 71);
    x.lineTo(lx + 21.5, b + 117);
    x.moveTo(lx + 21.5, b + 71);
    x.lineTo(lx + 2.5, b + 117);
    x.stroke();
  });
  x.fillStyle = '#ffd23a';
  x.strokeStyle = INK;
  x.lineWidth = 1.6;
  [a + 62, a + 68].forEach(hx => {
    x.beginPath();
    x.arc(hx, b + 98, 2.2, 0, 7);
    x.fill();
    x.stroke();
  });

  g = x.createLinearGradient(a - 4, 0, a + 134, 0);
  g.addColorStop(0, '#dc4a3e');
  g.addColorStop(1, '#bd3329');
  x.fillStyle = g;
  x.lineWidth = 3.5;
  x.strokeStyle = INK;
  x.beginPath();
  x.moveTo(a - 4, b + 52);
  x.lineTo(a + 65, b);
  x.lineTo(a + 134, b + 52);
  x.closePath();
  x.fill();
  x.stroke();
  x.save();
  x.clip();
  x.strokeStyle = 'rgba(90,15,15,.3)';
  x.lineWidth = 1.8;
  x.beginPath();
  for (let i = 0; i < 12; i++) {
    x.moveTo(a - 4 + i * 12.5, b);
    x.lineTo(a - 4 + i * 12.5, b + 52);
  }
  x.stroke();
  x.fillStyle = '#7a3f18';
  x.strokeStyle = INK;
  x.lineWidth = 3;
  rr(a + 53, b + 20, 24, 26, 3);
  x.fill();
  x.stroke();
  x.strokeStyle = '#fff3d1';
  x.lineWidth = 2.4;
  rr(a + 55.5, b + 22.5, 19, 21, 2);
  x.stroke();
  x.beginPath();
  x.moveTo(a + 56, b + 23);
  x.lineTo(a + 74, b + 43);
  x.moveTo(a + 74, b + 23);
  x.lineTo(a + 56, b + 43);
  x.stroke();
  x.fillStyle = '#f2c14e';
  el(a + 65, b + 45, 11, 3.5);
  x.fill();
  x.restore();

  x.beginPath();
  x.moveTo(a - 5, b + 54);
  x.lineTo(a + 65, b - 1);
  x.lineTo(a + 135, b + 54);
  x.strokeStyle = INK;
  x.lineWidth = 9;
  x.stroke();
  x.strokeStyle = '#fff3d1';
  x.lineWidth = 5;
  x.stroke();
  x.fillStyle = '#fff3d1';
  x.strokeStyle = INK;
  x.lineWidth = 3;
  rr(a - 6, b + 49, 142, 8, 3);
  x.fill();
  x.stroke();
  x.fillStyle = 'rgba(70,10,10,.3)';
  x.fillRect(a + 9, b + 57.5, 112, 5);

  x.beginPath();
  x.moveTo(a + 65, b - 1);
  x.lineTo(a + 65, b - 15);
  x.strokeStyle = INK;
  x.lineWidth = 4.4;
  x.stroke();
  x.strokeStyle = '#d9b44a';
  x.lineWidth = 2;
  x.stroke();
  x.save();
  x.translate(a + 65, b - 12);
  x.scale(Math.cos(t * .9), 1);
  x.fillStyle = '#ffd23a';
  x.strokeStyle = INK;
  x.lineWidth = 2.2;
  x.beginPath();
  x.moveTo(-14, 0);
  x.lineTo(-19, -5);
  x.lineTo(-19, 5);
  x.closePath();
  x.fill();
  x.stroke();
  x.beginPath();
  x.moveTo(-14, 0);
  x.lineTo(10, 0);
  x.lineWidth = 3;
  x.stroke();
  x.beginPath();
  x.moveTo(9, -4.5);
  x.lineTo(18, 0);
  x.lineTo(9, 4.5);
  x.closePath();
  x.lineWidth = 2.2;
  x.fill();
  x.stroke();
  x.restore();
  x.fillStyle = '#ffd23a';
  x.lineWidth = 2;
  x.beginPath();
  x.arc(a + 65, b - 15, 2.6, 0, 7);
  x.fill();
  x.stroke();
}

function plot0(i, t) {
  const p = S.plots[i], px = 0, py = 0;
  x.lineWidth = 3;
  x.lineJoin = 'round';
  x.strokeStyle = INK;
  if (!p.u) {
    dia(px, py, 64, 33);
    x.fillStyle = 'rgba(255,255,255,.28)';
    x.setLineDash([7, 6]);
    x.fill();
    x.stroke();
    x.setLineDash([]);
    dia(px, py, 52, 26.5);
    x.fillStyle = 'rgba(255,255,255,.1)';
    x.fill();
    art(x, 'lock', px, py - 2, 40);
    return;
  }
  /* Bedengan tanah bertingkat: sisi tebal, tepi bersinar, alur bajak, kerikil */
  const wet = p.w, TH = 11;
  dia(px, py + TH + 9, 67, 35);
  x.fillStyle = 'rgba(20,60,15,.22)';
  x.fill();

  x.beginPath();
  x.moveTo(px - 64, py);
  x.lineTo(px, py + 33);
  x.lineTo(px, py + 33 + TH);
  x.lineTo(px - 64, py + TH);
  x.closePath();
  x.fillStyle = wet ? '#4a2b13' : '#7c4a21';
  x.fill();
  x.stroke();
  x.beginPath();
  x.moveTo(px + 64, py);
  x.lineTo(px, py + 33);
  x.lineTo(px, py + 33 + TH);
  x.lineTo(px + 64, py + TH);
  x.closePath();
  x.fillStyle = wet ? '#3a2110' : '#5f3818';
  x.fill();
  x.stroke();
  x.strokeStyle = 'rgba(255,215,160,.2)';
  x.lineWidth = 2;
  x.beginPath();
  x.moveTo(px - 61, py + 5.8);
  x.lineTo(px - 3, py + 36.2);
  x.moveTo(px + 61, py + 5.8);
  x.lineTo(px + 3, py + 36.2);
  x.stroke();

  x.strokeStyle = INK;
  x.lineWidth = 3;
  const gr = x.createLinearGradient(px, py - 33, px, py + 33);
  gr.addColorStop(0, wet ? '#8a5a30' : '#cc9054');
  gr.addColorStop(1, wet ? '#5d3a1d' : '#a06832');
  dia(px, py, 64, 33);
  x.fillStyle = gr;
  x.fill();
  x.stroke();

  x.lineCap = 'round';
  x.lineWidth = 2.4;
  x.strokeStyle = 'rgba(255,235,190,.6)';
  x.beginPath();
  x.moveTo(px - 58.5, py + .5);
  x.lineTo(px, py - 29.8);
  x.lineTo(px + 58.5, py + .5);
  x.stroke();
  x.strokeStyle = 'rgba(70,35,10,.35)';
  x.beginPath();
  x.moveTo(px - 58.5, py + .5);
  x.lineTo(px, py + 30.5);
  x.lineTo(px + 58.5, py + .5);
  x.stroke();

  const ig = x.createLinearGradient(px, py - 26, px, py + 28);
  ig.addColorStop(0, wet ? '#4d2c15' : '#704421');
  ig.addColorStop(1, wet ? '#62391c' : '#87562b');
  dia(px, py + 1, 52, 26.5);
  x.fillStyle = ig;
  x.fill();
  x.strokeStyle = 'rgba(45,22,6,.55)';
  x.lineWidth = 2;
  x.stroke();

  const PT = (u, v) => [px + (u - v) * 26, py + 1 + (u + v) * 13.25], VS = [-.72, -.36, 0, .36, .72];
  x.lineWidth = 3.6;
  x.strokeStyle = 'rgba(35,16,4,.5)';
  x.beginPath();
  VS.forEach(v => {
    const a = PT(-.82, v), b = PT(.82, v);
    x.moveTo(a[0], a[1]);
    x.lineTo(b[0], b[1]);
  });
  x.stroke();
  x.lineWidth = 1.8;
  x.strokeStyle = wet ? 'rgba(214,150,96,.5)' : 'rgba(228,168,98,.6)';
  x.beginPath();
  VS.forEach(v => {
    const a = PT(-.82, v), b = PT(.82, v);
    x.moveTo(a[0], a[1] - 2.2);
    x.lineTo(b[0], b[1] - 2.2);
  });
  x.stroke();

  [[.55, -.45, 0], [-.6, .3, 1], [.1, .78, 0], [-.35, -.7, 1], [.78, .35, 1], [-.1, .1, 0]].forEach(s => {
    const q = PT(s[0], s[1]);
    x.fillStyle = s[2] ? '#dcae6d' : '#4a2a10';
    el(q[0], q[1], 2.3, 1.4);
    x.fill();
  });
  if (wet) {
    x.fillStyle = 'rgba(35,18,6,.16)';
    dia(px, py + 1, 52, 26.5);
    x.fill();
    x.fillStyle = 'rgba(176,222,255,.34)';
    [[-.45, .15, 8], [.42, -.3, 6]].forEach(s => {
      const q = PT(s[0], s[1]);
      el(q[0], q[1], s[2], 2.4, .5);
      x.fill();
    });
  }

  if (p.w) art(x, 'drop', px + 46, py - 2, 18);
  if (!p.c) return;

  const c = crop(p.c), r = p.p / c.t, rip = r >= 1, b = rip ? Math.sin(t * 6 + i) * 3 : 0;
  if (rip) {
    const g = x.createRadialGradient(px, py, 4, px, py, 46);
    g.addColorStop(0, 'rgba(255,240,120,.75)');
    g.addColorStop(1, 'rgba(255,240,120,0)');
    x.fillStyle = g;
    x.fillRect(px - 48, py - 48, 96, 96);
  }
  x.fillStyle = 'rgba(0,0,0,.18)';
  x.beginPath();
  x.ellipse(px, py + 4, 22, 8, 0, 0, 7);
  x.fill();

  if (r < .35) {
    art(x, 'sprout', px, py - 8, 36);
  } else {
    x.save();
    x.translate(px, py + 6);
    x.rotate(Math.sin(t * 2 + i) * .04);
    art(x, 'bush', 0, -22, r < .7 ? 46 : 56);
    if (r >= .7) {
      const z = rip ? 32 : 20;
      art(x, c.e, -16, -14 + b, z);
      art(x, c.e, 16, -14 + b, z);
      art(x, c.e, 0, -32 + b, z);
    }
    x.restore();
  }
  if (rip) ot('Panen!', px, py - 62 + b, 22, '#ffe14d');
  else ot(fmt(Math.ceil((c.t - p.p) / (p.w ? 2 : 1))), px, py - 50, 22);
}

function plot(i, t) {
  const [qx, qy] = pp(i);
  x.save();
  x.translate(qx, qy);
  x.scale(K, K);
  plot0(i, t);
  x.restore();
}

function world(t) {
  ground(t);
  scenery(t);
  sign(t);

  barn(BX, BY, t);
  x.lineJoin = 'round';
  x.lineWidth = 3.5;
  x.strokeStyle = INK;
  const lg = x.createLinearGradient(0, BY + 124, 0, BY + 148);
  lg.addColorStop(0, '#fff8e0');
  lg.addColorStop(1, '#f3deaa');
  x.fillStyle = lg;
  rr(BX + 8, BY + 124, 114, 24, 10);
  x.fill();
  x.stroke();
  ot(used() + '/' + S.cap, BX + 65, BY + 137, 17, full() ? '#ff8a70' : '#fff');

  AN.forEach((d, i) => {
    const r = pen(i);
    penBase(r, S.level < d.lv);
    penProp(i, r);
    fence(r.x + 6, r.w - 12, r.y + 6);
  });

  for (let i = 0; i < N * N; i++) plot(i, t);

  [...A].sort((a, b) => a.y - b.y).forEach(a => {
    const d = AN[a.t], rd = S.an[a.t][a.j].p >= d.t, hy = a.hop > 0 ? -Math.sin(a.hop * Math.PI) * 12 : Math.abs(Math.sin(t * 5 + a.j)) * -2;
    x.fillStyle = 'rgba(0,0,0,.2)';
    x.beginPath();
    x.ellipse(a.x, a.y + AS * .42, AS * .34, 5, 0, 0, 7);
    x.fill();
    x.save();
    x.translate(a.x, a.y + hy);
    if (a.vx > 0) x.scale(-1, 1);
    x.rotate(Math.sin(t * 11 + a.j) * .04);
    legs(d.e, t + a.j * 1.7);
    art(x, d.e, 0, 0, AS);
    x.restore();
    if (rd) {
      x.fillStyle = '#fff';
      x.strokeStyle = INK;
      x.lineWidth = 2.5;
      x.beginPath();
      x.arc(a.x, a.y - AS * .85 + hy, 13, 0, 7);
      x.fill();
      x.stroke();
      art(x, d.pe, a.x, a.y - AS * .85 + hy, 19);
    }
  });

  AN.forEach((d, i) => {
    const r = pen(i), cx = r.x + r.w / 2;
    fence(r.x + 6, r.w - 12, r.y + r.h);
    if (S.level < d.lv) {
      x.fillStyle = 'rgba(40,30,10,.5)';
      rr(r.x, r.y, r.w, r.h, 14);
      x.fill();
      art(x, 'lock', cx, r.y + r.h / 2 - 8, 34);
      ot('Kandang ' + d.n + ' · Lv.' + d.lv, cx, r.y + r.h / 2 + 22, 16);
    } else {
      ot(d.n + ' ' + S.an[i].length + '/' + pcap(i), cx, r.y + 19, 15);
    }
  });

  P.forEach(q => {
    x.globalAlpha = Math.max(0, q.l * 1.8);
    x.fillStyle = q.col;
    x.beginPath();
    x.arc(q.x, q.y, q.r, 0, 7);
    x.fill();
  });
  x.globalAlpha = 1;

  T.forEach(q => {
    x.globalAlpha = Math.max(0, q.l);
    ot(q.s, q.x, q.y, 19, q.c);
  });
  x.globalAlpha = 1;
}

function frame(now) {
  const dt = Math.min(.05, (now - (frame.l || now)) / 1000);
  frame.l = now;
  const t = now / 1000;

  S.plots.forEach(p => { if (p.u && p.c) { const c = crop(p.c); p.p = Math.min(c.t, p.p + dt * (p.w ? 2 : 1)); } });
  S.an.forEach((l, i) => l.forEach(m => m.p = Math.min(AN[i].t, m.p + dt)));

  A.forEach(a => {
    const r = pen(a.t);
    a.x += a.vx * dt;
    a.y += a.vy * dt;
    if (a.x < r.x + 24 || a.x > r.x + r.w - 24) a.vx *= -1;
    if (a.y < r.y + 38 || a.y > r.y + r.h - 14) a.vy *= -1;
    a.hop = Math.max(0, a.hop - dt * 2.5);
  });

  P.forEach(q => { q.x += q.vx * dt; q.y += q.vy * dt; q.vy += 220 * dt; q.l -= dt; });
  P = P.filter(q => q.l > 0);
  T.forEach(q => { q.y -= 30 * dt; q.l -= dt * .9; });
  T = T.filter(q => q.l > 0);

  F.forEach(f => f.t += dt * 1.7);
  if (F.some(f => f.t >= 1)) {
    const e = $('cp');
    e.classList.remove('bump');
    void e.offsetWidth;
    e.classList.add('bump');
  }
  F = F.filter(f => f.t < 1);

  shown += (S.coins - shown) * Math.min(1, dt * 10);
  const n = Math.round(shown);
  if ($('cn').textContent !== '' + n) $('cn').textContent = n;

  if (((frame.s = (frame.s || 0) + dt)) > 3) {
    frame.s = 0;
    save();
    qdot();
  }

  x.setTransform(dpr, 0, 0, dpr, 0, 0);
  const g = x.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#a4e860');
  g.addColorStop(1, '#6dc23f');
  x.fillStyle = g;
  x.fillRect(0, 0, W, H);

  x.setTransform(dpr * sc, 0, 0, dpr * sc, dpr * ox, dpr * (oy - cam * sc));
  world(t);

  x.setTransform(dpr, 0, 0, dpr, 0, 0);
  if (rain) {
    x.fillStyle = 'rgba(30,60,110,.22)';
    x.fillRect(0, 0, W, H);
    x.strokeStyle = 'rgba(200,235,255,.7)';
    x.lineWidth = 2;
    for (let i = 0; i < 40; i++) {
      const rx = (i * 97 + t * 160) % W, ry = (i * 53 + t * 440) % H;
      x.beginPath();
      x.moveTo(rx, ry);
      x.lineTo(rx - 4, ry + 14);
      x.stroke();
    }
  }

  F.forEach(f => {
    if (f.t < 0) return;
    const k = f.t, e = k * k * (3 - 2 * k);
    art(x, f.e, f.sx + (f.tx - f.sx) * e, f.sy + (f.ty - f.sy) * e - Math.sin(k * Math.PI) * 60, 34 * (1 - .3 * k));
  });

  requestAnimationFrame(frame);
}

/* UI & Modal */
function tray() {
  $('tray').innerHTML = CR.map(c => {
    const l = S.level < c.lv;
    return `<button class="card ${l ? 'lock' : ''} ${tool === 'seed' && seed === c.id ? 'sel' : ''}" data-s="${c.id}"><em>${img(l ? 'lock' : c.e, 40)}</em><span>${c.n}</span><small>${l ? 'Lv.' + c.lv : img('coin', 14) + c.cost}</small><u>${fmt(c.t)}</u></button>`;
  }).join('');
  $('water').classList.toggle('on', tool === 'water');
}

$('tray').onclick = e => {
  const b = e.target.closest('[data-s]');
  if (!b) return;
  const c = crop(b.dataset.s);
  if (S.level < c.lv) {
    bad();
    toast('Terbuka di Level ' + c.lv);
    return;
  }
  seed = c.id;
  tool = 'seed';
  sfx(400, 560, .08);
  tray();
  toast('Tanam ' + c.n + ': matang dalam ' + fmt(c.t));
};

$('water').onclick = () => {
  tool = tool === 'water' ? 'seed' : 'water';
  sfx(360, 540, .08);
  tray();
  if (tool === 'water') toast('Geser jari di atas tanaman untuk menyiram');
};

function shop() {
  $('shopList').innerHTML = AN.map((d, i) => {
    const l = S.level < d.lv, n = S.an[i].length, cp = pcap(i);
    return `<div class="row"><em>${img(d.e, 48)}</em><div>${d.n} ${n}/${cp}<small>${img(d.pe, 16)} ${d.pn} +${d.sell} / ${fmt(d.t)}</small></div><div class="bt"><button class="go" data-b="${i}" ${l || n >= cp ? 'disabled' : ''}>${l ? 'Lv.' + d.lv : n >= cp ? 'Penuh' : img('coin', 16) + acost(i)}</button>${!l && S.pu[i] < 3 ? `<button class="go alt" data-e="${i}">+2 muat ${img('coin', 14)}${ucost(i)}</button>` : ''}</div></div>`;
  }).join('');
}

$('shopList').onclick = e => {
  const b = e.target.closest('[data-b],[data-e]');
  if (!b) return;
  if (b.dataset.b !== undefined) {
    const i = +b.dataset.b, c = acost(i);
    if (S.coins < c) {
      bad();
      toast('Butuh ' + c + ' koin');
      return;
    }
    S.coins -= c;
    S.an[i].push({ p: 0 });
    sfx(450, 750);
    sync();
    toast(AN[i].n + ' pindah ke kandang!');
  } else {
    const i = +b.dataset.e, c = ucost(i);
    if (S.coins < c) {
      bad();
      toast('Butuh ' + c + ' koin');
      return;
    }
    S.coins -= c;
    S.pu[i]++;
    sfx(450, 750);
  }
  shop();
  save();
};

function barnUI() {
  const ks = Object.keys(S.inv).filter(k => S.inv[k] > 0), tot = ks.reduce((a, k) => a + S.inv[k] * ITEM[k].sell, 0);
  $('barnList').innerHTML = `<div class="row"><div>Isi lumbung<small>${used()}/${S.cap}</small><i class="pb"><u style="width:${used() / S.cap * 100}%"></u></i></div><button class="go" data-up>${img('coin', 16)}${capCost()}<small>+20 muat</small></button></div>` + (ks.length ? ks.map(k => `<div class="row"><em>${img(ITEM[k].e, 44)}</em><div>${ITEM[k].n} x${S.inv[k]}<small>${img('coin', 13)}${ITEM[k].sell} per buah</small></div><button class="go" data-sell="${k}">Jual</button></div>`).join('') + `<button class="go wide" data-all>Jual semua ${img('coin', 16)}${tot}</button>` : '<p style="text-align:center;padding:12px">Lumbung kosong. Panen dulu!</p>');
}

$('barnList').onclick = e => {
  const b = e.target.closest('button');
  if (!b) return;
  const d = b.dataset;
  if (d.up !== undefined) {
    const c = capCost();
    if (S.coins < c) {
      bad();
      toast('Butuh ' + c + ' koin');
      return;
    }
    S.coins -= c;
    S.cap += 20;
    sfx(450, 750);
  } else if (d.sell) {
    S.coins += S.inv[d.sell] * ITEM[d.sell].sell;
    S.inv[d.sell] = 0;
    sfx(560, 920);
  } else if (d.all !== undefined) {
    Object.keys(S.inv).forEach(k => { S.coins += S.inv[k] * ITEM[k].sell; S.inv[k] = 0; });
    sfx(560, 920);
  }
  barnUI();
  save();
};

const QK = { harvest: ['Panen', 'tanaman'], plant: ['Tanam', 'bibit'], collect: ['Ambil', 'hasil ternak'] }, dy = () => new Date().toDateString();
const CAT = [
  { k: 'harvest', f: 'Panen', u: 'tanaman', T: [10, 40, 120, 300, 700, 1500, 3000] },
  { k: 'plant', f: 'Tanam', u: 'bibit', T: [10, 40, 120, 300, 700, 1500] },
  { k: 'collect', f: 'Ambil', u: 'hasil ternak', T: [5, 20, 60, 150, 400, 900] },
  { k: 'water', f: 'Siram', u: 'tanaman', T: [10, 40, 120, 300] },
  { k: 'plots', f: 'Buka', u: 'petak lahan', T: [8, 10, 13, 16, 20, 25], g: () => S.plots.filter(p => p.u).length },
  { k: 'hewan', f: 'Miliki', u: 'hewan', T: [2, 4, 7, 10, 15, 20, 28], g: () => S.an.reduce((a, l) => a + l.length, 0) },
  { k: 'level', f: 'Capai level', u: '', T: [3, 5, 8, 12, 16, 20, 25, 30, 40], g: () => S.level }
];

function qchk() {
  if (!S.q || S.q.day !== dy()) {
    const L = S.level;
    S.q = {
      day: dy(),
      m: [
        { k: 'harvest', n: 8 + L * 2, r: 70 + L * 25 },
        { k: 'plant', n: 10 + L * 2, r: 50 + L * 20 },
        { k: 'collect', n: 2 + L, r: 60 + L * 20 }
      ].map(q => ({ ...q, d: 0, c: false }))
    };
  }
}

function qrows() {
  qchk();
  const r = S.q.m.map((q, i) => ({ id: 'd' + i, t: QK[q.k][0] + ' ' + q.n + ' ' + QK[q.k][1], d: q.d, n: q.n, rw: q.r, c: q.c, tag: 'Harian' }));
  CAT.forEach(c => {
    const i = S.cl[c.k] || 0;
    if (i < c.T.length) {
      const n = c.T[i];
      r.push({ id: 'c' + c.k, t: (c.f + ' ' + n + ' ' + c.u).trim(), d: Math.min(n, c.g ? c.g() : S.st[c.k] || 0), n, rw: Math.round(70 * (i + 1) ** 1.6), c: false, tag: 'Tantangan' });
    }
  });
  return r;
}

const qdot = () => $('qdot').style.display = qrows().some(q => q.d >= q.n && !q.c) ? 'block' : 'none';

function qshow() {
  $('qList').innerHTML = qrows().map(q => `<div class="row"><div><small style="color:#d9442a">${q.tag}</small>${q.t}<small>${q.d}/${q.n} &nbsp;${img('coin', 14)}${q.rw}</small><i class="pb"><u style="width:${q.d / q.n * 100}%"></u></i></div><button class="go" data-q="${q.id}" ${q.d < q.n || q.c ? 'disabled' : ''}>${q.c ? 'Selesai' : 'Klaim'}</button></div>`).join('');
}

$('qList').onclick = e => {
  const b = e.target.closest('[data-q]');
  if (!b) return;
  const id = b.dataset.q, q = qrows().find(r => r.id === id);
  if (!q || q.d < q.n || q.c) return;
  if (id[0] === 'd') S.q.m[+id.slice(1)].c = true;
  else S.cl[id.slice(1)] = (S.cl[id.slice(1)] || 0) + 1;
  S.coins += q.rw;
  sfx(500, 1000, .25);
  toast('Hadiah +' + q.rw + ' koin!');
  qshow();
  qdot();
  save();
};

const openM = id => {
  if (id === 'shop') shop();
  if (id === 'barnM') barnUI();
  if (id === 'qm') qshow();
  $(id).classList.add('on');
};

$('shopb').onclick = $('plus').onclick = () => openM('shop');
$('barnb').onclick = () => openM('barnM');
$('gear').onclick = () => openM('set');
$('qb').onclick = () => openM('qm');
document.querySelectorAll('.modal').forEach(m => m.onclick = e => { if (e.target === m || e.target.dataset.x !== undefined) m.classList.remove('on'); });
$('snd').onclick = e => { sound = !sound; e.target.textContent = 'Suara: ' + (sound ? 'Nyala' : 'Mati'); };
$('mus').onclick = e => { music = !music; e.target.textContent = 'Musik: ' + (music ? 'Nyala' : 'Mati'); };
$('rst').onclick = () => {
  if (confirm('Mulai peternakan dari awal?')) {
    localStorage.removeItem(KEY);
    S = fresh();
    shown = S.coins;
    A = [];
    qchk();
    sync();
    hud();
    tray();
    qdot();
    $('set').classList.remove('on');
  }
};

setInterval(() => {
  rain = Math.random() < .35;
  $('wx').textContent = rain ? 'Hujan' : 'Cerah';
  if (rain) S.plots.forEach(p => { if (p.u) p.w = true; });
}, 30000);

document.querySelectorAll('[data-i]').forEach(e => e.src = ico(e.dataset.i));
qchk();
qdot();
sync();
hud();
tray();
requestAnimationFrame(frame);
setTimeout(() => toast('Pilih bibit, lalu tap petak tanah!'), 600);