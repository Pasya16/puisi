const TAU = Math.PI * 2;
const rand = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const easeOut = (t) => 1 - Math.pow(1 - clamp(t, 0, 1), 3);
const easeIn = (t) => Math.pow(clamp(t, 0, 1), 3);
const unit = () => logicalSize / 420; 
const aim = (a, b) => Math.atan2(b.y - a.y, b.x - a.x);
const gap = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const keepIn = (v, m) => clamp(v, m, logicalSize - m);
const skillDmg = (f, list) => Math.max(1, Math.round(rnd(list) * f.power));

const glowCache = {};
function glowSprite(color) {
  if (glowCache[color]) return glowCache[color];
  const cv = document.createElement("canvas");
  cv.width = cv.height = 64;
  const g = cv.getContext("2d");
  const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, rgba(color, 1));
  gr.addColorStop(0.35, rgba(color, 0.55));
  gr.addColorStop(1, rgba(color, 0));
  g.fillStyle = gr;
  g.fillRect(0, 0, 64, 64);
  return (glowCache[color] = cv);
}
function glow(c, x, y, r, color, a = 1, add = true) {
  if (r <= 0 || a <= 0) return;
  c.save();
  if (add) c.globalCompositeOperation = "lighter";
  c.globalAlpha *= Math.min(1, a);
  c.drawImage(glowSprite(color), x - r, y - r, r * 2, r * 2);
  c.restore();
}

function polyPath(c, pts) {
  c.beginPath();
  pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])));
  c.closePath();
}
function starPath(c, r1, r2, n) {
  c.beginPath();
  for (let i = 0; i < n * 2; i++) {
    const r = i % 2 ? r2 : r1,
      a = (i * Math.PI) / n - Math.PI / 2;
    i
      ? c.lineTo(Math.cos(a) * r, Math.sin(a) * r)
      : c.moveTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  c.closePath();
}
const SHAPES = {
  dot(c, s, col) {
    c.fillStyle = col;
    c.beginPath();
    c.arc(0, 0, s, 0, TAU);
    c.fill();
  },
  ring(c, s, col) {
    c.strokeStyle = col;
    c.lineWidth = Math.max(1, s * 0.22);
    c.beginPath();
    c.arc(0, 0, s, 0, TAU);
    c.stroke();
  },
  bubble(c, s, col) {
    c.fillStyle = rgba(col, 0.2);
    c.strokeStyle = col;
    c.lineWidth = Math.max(1, s * 0.16);
    c.beginPath();
    c.arc(0, 0, s, 0, TAU);
    c.fill();
    c.stroke();
    c.strokeStyle = "#ffffff";
    c.lineWidth = Math.max(1, s * 0.18);
    c.beginPath();
    c.arc(0, 0, s * 0.62, Math.PI * 1.05, Math.PI * 1.45);
    c.stroke();
    c.fillStyle = "#ffffff";
    c.beginPath();
    c.arc(s * 0.35, s * 0.35, s * 0.13, 0, TAU);
    c.fill();
  },
  drop(c, s, col) {
    c.fillStyle = col;
    c.beginPath();
    c.moveTo(-s * 2, 0);
    c.quadraticCurveTo(-s * 0.2, -s, s * 0.4, -s * 0.8);
    c.arc(s * 0.4, 0, s * 0.8, -Math.PI / 2, Math.PI / 2);
    c.quadraticCurveTo(-s * 0.2, s, -s * 2, 0);
    c.fill();
  },
  flame(c, s, col) {
    c.fillStyle = col;
    c.beginPath();
    c.moveTo(0, -s * 1.7);
    c.bezierCurveTo(s * 0.4, -s * 0.8, s * 1.1, -s * 0.4, s * 0.85, s * 0.35);
    c.bezierCurveTo(s * 0.6, s * 1.1, -s * 0.6, s * 1.1, -s * 0.85, s * 0.35);
    c.bezierCurveTo(-s * 1.1, -s * 0.4, -s * 0.3, -s * 0.7, 0, -s * 1.7);
    c.fill();
  },
  leaf(c, s, col) {
    c.fillStyle = col;
    c.beginPath();
    c.moveTo(-s * 1.5, 0);
    c.quadraticCurveTo(0, -s * 1.1, s * 1.5, 0);
    c.quadraticCurveTo(0, s * 1.1, -s * 1.5, 0);
    c.fill();
    c.strokeStyle = "rgba(0,0,0,0.35)";
    c.lineWidth = 1;
    c.beginPath();
    c.moveTo(-s * 1.3, 0);
    c.lineTo(s * 1.2, 0);
    c.stroke();
  },
  petal(c, s, col) {
    c.fillStyle = col;
    c.beginPath();
    c.moveTo(-s, 0);
    c.bezierCurveTo(-s * 0.4, -s, s, -s * 0.9, s, -s * 0.15);
    c.lineTo(s * 0.6, 0);
    c.lineTo(s, s * 0.15);
    c.bezierCurveTo(s, s * 0.9, -s * 0.4, s, -s, 0);
    c.fill();
  },
  shard(c, s, col) {
    c.fillStyle = col;
    polyPath(c, [
      [-s * 1.8, 0],
      [0, -s * 0.6],
      [s * 1.8, 0],
      [0, s * 0.6],
    ]);
    c.fill();
    c.fillStyle = "rgba(255,255,255,0.65)";
    polyPath(c, [
      [-s * 1.8, 0],
      [0, -s * 0.6],
      [s * 1.8, 0],
    ]);
    c.fill();
  },
  rock(c, s, col) {
    const P = [
      [-1, -0.35],
      [-0.45, -1],
      [0.45, -0.85],
      [1, -0.1],
      [0.65, 0.8],
      [-0.35, 0.95],
      [-0.95, 0.4],
    ].map((p) => [p[0] * s, p[1] * s]);
    c.fillStyle = col;
    polyPath(c, P);
    c.fill();
    c.fillStyle = "rgba(255,255,255,0.28)";
    polyPath(c, [P[0], P[1], P[2], [s * 0.05, -s * 0.2]]);
    c.fill();
    c.fillStyle = "rgba(0,0,0,0.38)";
    polyPath(c, [P[3], P[4], P[5], [s * 0.05, -s * 0.2]]);
    c.fill();
    c.strokeStyle = "rgba(0,0,0,0.55)";
    c.lineWidth = 1.5;
    polyPath(c, P);
    c.stroke();
  },
  star(c, s, col) {
    c.fillStyle = col;
    starPath(c, s * 1.6, s * 0.45, 4);
    c.fill();
  },
  star5(c, s, col) {
    c.fillStyle = col;
    starPath(c, s * 1.3, s * 0.55, 5);
    c.fill();
  },
  heart(c, s, col) {
    c.fillStyle = col;
    c.beginPath();
    c.moveTo(0, s);
    c.bezierCurveTo(-s * 1.7, -s * 0.2, -s * 0.8, -s * 1.4, 0, -s * 0.45);
    c.bezierCurveTo(s * 0.8, -s * 1.4, s * 1.7, -s * 0.2, 0, s);
    c.fill();
  },
  note(c, s, col) {
    c.fillStyle = col;
    c.strokeStyle = col;
    c.lineWidth = s * 0.3;
    c.beginPath();
    c.ellipse(-s * 0.35, s * 0.8, s * 0.65, s * 0.45, -0.4, 0, TAU);
    c.fill();
    c.beginPath();
    c.moveTo(s * 0.2, s * 0.7);
    c.lineTo(s * 0.2, -s * 1.1);
    c.quadraticCurveTo(s * 1.2, -s * 0.6, s * 0.9, 0);
    c.stroke();
  },
  feather(c, s, col) {
    c.fillStyle = col;
    c.beginPath();
    c.moveTo(-s * 1.8, 0);
    c.quadraticCurveTo(0, -s * 0.75, s * 1.8, 0);
    c.quadraticCurveTo(0, s * 0.35, -s * 1.8, 0);
    c.fill();
    c.strokeStyle = "rgba(15,23,42,0.35)";
    c.lineWidth = 1;
    c.beginPath();
    c.moveTo(-s * 2.2, 0);
    c.lineTo(s * 1.4, 0);
    c.stroke();
  },
  square(c, s, col) {
    c.fillStyle = col;
    c.fillRect(-s, -s, s * 2, s * 2);
  },
  zzz(c, s, col) {
    c.fillStyle = col;
    c.font = `800 ${Math.round(s * 2.6)}px "Space Grotesk", sans-serif`;
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText("Z", 0, 0);
  },
};
function shape(c, kind, x, y, s, color, rot = 0) {
  c.save();
  c.translate(x, y);
  c.rotate(rot);
  SHAPES[kind](c, s, color);
  c.restore();
}

/* ---------- Partikel ---------- */
function emit(o) {
  if (particles.length > 650) return;
  particles.push(
    Object.assign(
      {
        vx: 0,
        vy: 0,
        g: 0,
        drag: 0,
        size: 3,
        grow: 0,
        rot: 0,
        vr: 0,
        kind: "glow",
        color: "#ffffff",
        life: 0.5,
        add: false,
        alpha: 1,
      },
      o,
      { max: o.life || 0.5 },
    ),
  );
}
function burst(x, y, n, o = {}) {
  const [s0, s1] = o.speed || [60, 200],
    [z0, z1] = o.size || [2, 5],
    [l0, l1] = o.life || [0.3, 0.7];
  for (let i = 0; i < n; i++) {
    const a =
      o.angle === undefined
        ? Math.random() * TAU
        : o.angle + rand(-1, 1) * (o.spread ?? 0.5);
    const sp = rand(s0, s1) * unit();
    emit(
      Object.assign({}, o, {
        x,
        y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp,
        size: rand(z0, z1) * unit(),
        life: rand(l0, l1),
        color: o.colors ? rnd(o.colors) : o.color,
        rot: o.face ? a : rand(0, TAU),
        vr: o.face ? 0 : (o.vr ?? rand(-6, 6)),
      }),
    );
  }
}
function updateParticles(dt) {
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.life -= dt;
    if (p.life <= 0) {
      particles.splice(i, 1);
      continue;
    }
    const d = Math.max(0, 1 - p.drag * dt);
    p.vx *= d;
    p.vy = p.vy * d + p.g * dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.size = Math.max(0.1, p.size + p.grow * dt);
    p.rot = p.face ? Math.atan2(p.vy, p.vx) : p.rot + p.vr * dt;
  }
}
function drawParticles(c) {
  particles.forEach((p) => {
    const a = clamp((p.life / p.max) * 1.8, 0, 1) * p.alpha;
    c.save();
    c.globalAlpha = a;
    if (p.add) c.globalCompositeOperation = "lighter";
    if (p.kind === "glow" || p.kind === "smoke") {
      c.drawImage(
        glowSprite(p.color),
        p.x - p.size * 2,
        p.y - p.size * 2,
        p.size * 4,
        p.size * 4,
      );
    } else if (p.kind === "spark") {
      c.strokeStyle = p.color;
      c.lineWidth = Math.max(1, p.size * 0.6);
      c.lineCap = "round";
      c.beginPath();
      c.moveTo(p.x, p.y);
      c.lineTo(p.x - p.vx * 0.045, p.y - p.vy * 0.045);
      c.stroke();
    } else {
      shape(c, p.kind, p.x, p.y, p.size, p.color, p.rot);
    }
    c.restore();
  });
}

function fx(dur, o = {}) {
  const queue = (o.at || []).slice().sort((a, b) => a[0] - b[0]);
  let t = 0;
  const e = {
    update(dt) {
      t += dt;
      while (queue.length && t >= queue[0][0]) queue.shift()[1]();
      const done = o.update && o.update(dt, t) === true;
      if (done || t >= dur) {
        this.dead = true;
        if (o.end) o.end();
      }
    },
    under(c) {
      if (o.under) o.under(c, t);
    },
    draw(c) {
      if (o.draw) o.draw(c, t);
    },
  };
  effects.push(e);
  return e;
}
const fade = (t, dur, inT = 0.15, outT = 0.3) =>
  clamp(Math.min(t / inT, (dur - t) / outT), 0, 1);
function every(step) {
  let acc = step;
  return (dt) => {
    acc += dt;
    if (acc >= step) {
      acc = 0;
      return true;
    }
    return false;
  };
}

function flash(color, alpha = 0.5, dur = 0.2) {
  fx(dur, {
    draw(c, t) {
      c.globalCompositeOperation = "lighter";
      c.globalAlpha = Math.max(0, alpha * (1 - t / dur));
      c.fillStyle = color;
      c.fillRect(-20, -20, logicalSize + 40, logicalSize + 40);
    },
  });
}
function dim(color, alpha, dur) {
  fx(dur, {
    under(c, t) {
      c.globalAlpha = alpha * fade(t, dur, 0.18, 0.35);
      c.fillStyle = color;
      c.fillRect(-20, -20, logicalSize + 40, logicalSize + 40);
    },
  });
}
function ring(x, y, color, R, dur = 0.4, width = 6, squash = 1) {
  fx(dur, {
    draw(c, t) {
      const k = easeOut(t / dur);
      c.globalCompositeOperation = "lighter";
      c.globalAlpha = Math.max(0, 1 - t / dur);
      c.strokeStyle = color;
      c.lineWidth = Math.max(0.5, width * (1 - k));
      c.beginPath();
      c.ellipse(x, y, 4 + R * k, (4 + R * k) * squash, 0, 0, TAU);
      c.stroke();
    },
  });
}
function crack(x, y, color, R, dur = 1.1) {
  const lines = Array.from({ length: 7 }, (_, i) => {
    const a = (i / 7) * TAU + rand(-0.3, 0.3);
    return generateZigZagPoints(
      x,
      y,
      x + Math.cos(a) * R * rand(0.6, 1.1),
      y + Math.sin(a) * R * rand(0.6, 1.1),
      4,
      R * 0.12,
    );
  });
  const pos = { dx: 0, dy: 0 };
  fx(dur, {
    under(c, t) {
      c.translate(pos.dx, pos.dy);
      c.globalAlpha = fade(t, dur, 0.04, 0.6);
      c.lineCap = "round";
      c.lineJoin = "round";
      lines.forEach((L) => {
        stroke(c, L, "#05070a", 5);
        stroke(c, L, color, 1.6);
      });
    },
  });
  return pos;
}
function stroke(c, pts, color, w) {
  c.beginPath();
  pts.forEach((p, i) => (i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y)));
  c.strokeStyle = color;
  c.lineWidth = w;
  c.stroke();
}
function lightning(c, pts, color, w) {
  c.save();
  c.globalCompositeOperation = "lighter";
  c.lineCap = "round";
  c.lineJoin = "round";
  const a = c.globalAlpha;
  c.globalAlpha = a * 0.3;
  stroke(c, pts, color, w * 3.2);
  c.globalAlpha = a * 0.9;
  stroke(c, pts, color, w * 1.4);
  c.globalAlpha = a;
  stroke(c, pts, "#ffffff", w * 0.5);
  c.restore();
}
function ribbon(c, pts, w, color) {
  if (pts.length < 2) return;
  const L = [],
    R = [];
  pts.forEach((p, i) => {
    const a = pts[Math.max(0, i - 1)],
      b = pts[Math.min(pts.length - 1, i + 1)];
    const len = Math.hypot(b.x - a.x, b.y - a.y) || 1,
      nx = -(b.y - a.y) / len,
      ny = (b.x - a.x) / len;
    const h = (w * (i / (pts.length - 1))) / 2;
    L.push([p.x + nx * h, p.y + ny * h]);
    R.push([p.x - nx * h, p.y - ny * h]);
  });
  c.fillStyle = color;
  polyPath(c, L.concat(R.reverse()));
  c.fill();
}
function crescent(c, x, y, r, a, spread, thick, color) {
  c.save();
  c.translate(x, y);
  c.rotate(a);
  c.fillStyle = color;
  c.beginPath();
  c.arc(0, 0, r, -spread, spread);
  c.quadraticCurveTo(
    r + thick * 0.2,
    0,
    Math.cos(-spread) * r,
    Math.sin(-spread) * r,
  );
  c.arc(0, 0, r, -spread, spread);
  c.bezierCurveTo(
    (r + thick * 1.6) * Math.cos(spread * 0.5),
    (r + thick * 1.6) * Math.sin(spread * 0.5),
    (r + thick * 1.6) * Math.cos(spread * 0.5),
    -(r + thick * 1.6) * Math.sin(spread * 0.5),
    Math.cos(-spread) * r,
    Math.sin(-spread) * r,
  );
  c.fill();
  c.restore();
}
function beamBody(c, x, y, ang, len, w, colors, phase, wob = 0) {
  c.save();
  c.translate(x, y);
  c.rotate(ang);
  c.globalCompositeOperation = "lighter";
  const base = c.globalAlpha;
  colors.forEach((col, i) => {
    const h = (w * (1 - i * 0.3)) / 2;
    c.globalAlpha = base * (0.4 + i * 0.3);
    c.fillStyle = col;
    c.beginPath();
    c.moveTo(0, 0);
    for (let u = 12; u <= len; u += 12)
      c.lineTo(
        u,
        -(h * Math.min(1, u / 40) + Math.sin(u / 17 - phase + i) * wob),
      );
    for (let u = len; u >= 12; u -= 12)
      c.lineTo(
        u,
        h * Math.min(1, u / 40) + Math.sin(u / 21 - phase * 1.3 + i) * wob,
      );
    c.closePath();
    c.fill();
  });
  c.restore();
}
function track(ang, from, to, rate, dt) {
  const d = aim(from, to) - ang,
    w = Math.atan2(Math.sin(d), Math.cos(d));
  return ang + clamp(w, -rate * dt, rate * dt);
}
function offLine(f, t, ang) {
  const dx = t.x - f.x,
    dy = t.y - f.y;
  return {
    along: dx * Math.cos(ang) + dy * Math.sin(ang),
    off: Math.abs(-Math.sin(ang) * dx + Math.cos(ang) * dy),
  };
}
const foes = (f) => fighters.filter((e) => e.team !== f.team && e.hp > 0);
function hit(f, t, dmg, o = {}) {
  if (t.hp <= 0) return;
  if (o.area)
    foes(f)
      .filter((e) => e !== t && gap(e, t) < o.area + e.radius)
      .forEach((e) =>
        hit(f, e, Math.max(1, Math.round(dmg * 0.6)), { stun: o.stun }),
      );
  const blocked = t.shieldT > 0;
  applyDamage(t, dmg, o.color || f.color, o.label || "", f);
  if (blocked) return;
  if (o.stun) t.stunTimer = Math.max(t.stunTimer, o.stun);
  if (o.push !== undefined) {
    const sp = Math.hypot(t.vx, t.vy);
    t.vx = Math.cos(o.push) * sp;
    t.vy = Math.sin(o.push) * sp;
  }
  if (o.shake) triggerShake(o.shake, 0.2);
}
const heal = (f, n) => {
  if (gameState !== "RUNNING" || f.hp <= 0) return;
  f.hp = Math.min(f.maxHp, f.hp + n);
  announce(f, `+${n} HP`);
  burst(f.x, f.y, 8, {
    kind: "star",
    colors: ["#bbf7d0", "#4ade80"],
    speed: [20, 70],
    size: [2, 4],
    g: -120,
    add: true,
  });
  updateHUD();
};
const shout = (f, s) => announce(f, s.name.toUpperCase() + "!");
const big = (s) => s.name.toUpperCase() + "!";

/* peluru khusus: digerakkan sendiri oleh jurus */
function missile(f, t, o) {
  const a = o.angle ?? aim(f, t),
    sp = logicalSize * (o.speed || 1.2);
  const m = {
    x: o.x ?? f.x + Math.cos(a) * f.radius,
    y: o.y ?? f.y + Math.sin(a) * f.radius,
    vx: Math.cos(a) * sp,
    vy: Math.sin(a) * sp,
    a,
    dead: false,
    trail: [],
    age: 0,
  };
  fx(o.life || 2.2, {
    update(dt) {
      if (m.dead) return true;
      m.age += dt;
      if (o.homing) {
        let d = aim(m, t) - Math.atan2(m.vy, m.vx);
        const na =
          Math.atan2(m.vy, m.vx) +
          Math.atan2(Math.sin(d), Math.cos(d)) * Math.min(1, o.homing * dt);
        m.vx = Math.cos(na) * sp;
        m.vy = Math.sin(na) * sp;
      }
      m.x += m.vx * dt;
      m.y += m.vy * dt;
      m.a = Math.atan2(m.vy, m.vx);
      m.trail.push({ x: m.x, y: m.y });
      if (m.trail.length > (o.trail || 10)) m.trail.shift();
      if (o.tick) o.tick(m, dt);
      const R = (o.r || 10) * unit();
      if (t.hp > 0 && gap(m, t) < R + t.radius) {
        m.dead = true;
        o.onHit(m);
      } else if (m.x < 0 || m.x > logicalSize || m.y < 0 || m.y > logicalSize) {
        if ((o.bounces || 0) > 0) {
          o.bounces--;
          if (m.x < 0 || m.x > logicalSize) m.vx *= -1;
          else m.vy *= -1;
          m.x = clamp(m.x, 0, logicalSize);
          m.y = clamp(m.y, 0, logicalSize);
        } else {
          m.dead = true;
          if (o.onWall) o.onWall(m);
        }
      }
    },
    draw(c) {
      if (!m.dead) o.draw(c, m);
    },
  });
  return m;
}

/* ==================================================================
   JURUS
   ================================================================== */
window.SKILLS = {
  /* PIKACHU — petir raksasa dari langit */
  thunderbolt(f, t, s) {
    const u = unit();
    let main = [],
      forks = [],
      side = [],
      target = { x: t.x, y: t.y };
    const strike = () => {
      target = { x: t.x, y: t.y };
      main = generateZigZagPoints(
        t.x + rand(-60, 60),
        -20,
        t.x,
        t.y,
        11,
        26 * u,
      );
      forks = [3, 5, 7].map((i) =>
        generateZigZagPoints(
          main[i].x,
          main[i].y,
          main[i].x + rand(-90, 90) * u,
          main[i].y + rand(20, 80) * u,
          5,
          12 * u,
        ),
      );
      side = generateZigZagPoints(f.x, f.y, t.x, t.y, 10, 22 * u);
    };
    shout(f, s);
    dim("#050a1f", 0.65, 0.85);
    const tick = every(0.05);
    fx(0.85, {
      update(dt, el) {
        if (el < 0.22)
          burst(f.x, f.y, 1, {
            kind: "spark",
            color: "#fde047",
            speed: [90, 200],
            add: true,
            life: [0.1, 0.2],
          });
        else if (tick(dt)) strike();
      },
      at: [
        [
          0.22,
          () => {
            strike();
            hit(f, t, skillDmg(f, s.damage || [9, 12]), {
              label: big(s),
              stun: 0.45,
              shake: 10,
            });
            flash("#fef9c3", 0.55, 0.22);
            crack(t.x, t.y, "#fde047", 75 * u);
            ring(t.x, t.y, "#fde047", 95 * u, 0.4, 9);
            burst(t.x, t.y, 26, {
              kind: "spark",
              colors: ["#fde047", "#ffffff"],
              speed: [140, 420],
              size: [3, 6],
              add: true,
            });
          },
        ],
      ],
      draw(c, el) {
        if (el < 0.22) {
          glow(c, f.x, f.y, f.radius * 2.4, "#facc15", el / 0.22);
          return;
        }
        c.globalAlpha =
          Math.max(0, 1 - (el - 0.22) / 0.63) *
          (Math.random() < 0.15 ? 0.35 : 1);
        glow(c, target.x, target.y, 80 * u, "#facc15", 0.9);
        lightning(c, main, "#facc15", 7 * u);
        forks.forEach((p) => lightning(c, p, "#fde047", 2.5 * u));
        lightning(c, side, "#facc15", 3 * u);
        for (let i = 0; i < 3; i++) {
          const a = rand(0, TAU),
            b = a + rand(0.8, 1.6);
          lightning(
            c,
            generateZigZagPoints(
              t.x + Math.cos(a) * t.radius,
              t.y + Math.sin(a) * t.radius,
              t.x + Math.cos(b) * t.radius,
              t.y + Math.sin(b) * t.radius,
              4,
              9,
            ),
            "#fde047",
            2,
          );
        }
      },
    });
  },

  /* PIPLUP — arus gelembung berkilau */
  bubble_beam(f, t, s) {
    const u = unit();
    shout(f, s);
    let n = 0,
      hits = 0;
    const tick = every(0.055);
    fx(1.0, {
      update(dt) {
        if (n >= 16 || !tick(dt)) return;
        n++;
        const size = rand(6, 12) * u,
          wob = rand(0, TAU);
        missile(f, t, {
          angle: aim(f, t) + rand(-0.22, 0.22),
          speed: rand(0.7, 0.95),
          r: 9,
          homing: 1.4,
          life: 1.5,
          tick: (m) => {
            m.x +=
              Math.cos(m.a + Math.PI / 2) * Math.sin(m.age * 14 + wob) * 1.3;
            m.y +=
              Math.sin(m.a + Math.PI / 2) * Math.sin(m.age * 14 + wob) * 1.3;
            if (Math.random() < 0.15)
              emit({
                x: m.x,
                y: m.y,
                kind: "bubble",
                color: "#bae6fd",
                size: 2.5 * u,
                life: 0.35,
                g: -60,
              });
          },
          onHit: (m) => {
            burst(m.x, m.y, 7, {
              kind: "drop",
              color: "#7dd3fc",
              speed: [80, 210],
              size: [1.5, 3],
              face: true,
              g: 380,
            });
            ring(m.x, m.y, "#e0f2fe", 26 * u, 0.25, 4);
            if (hits < 4) {
              hits++;
              hit(f, t, Math.max(1, Math.round(2.6 * f.power)), {
                label: hits === 4 ? big(s) : "",
                shake: 3,
              });
            }
          },
          draw: (c, m) => {
            glow(c, m.x, m.y, size * 1.8, "#38bdf8", 0.45);
            shape(c, "bubble", m.x, m.y, size, "#7dd3fc");
          },
        });
      },
    });
  },

  /* CHARMANDER — semburan api berlapis */
  flamethrower(f, t, s) {
    const u = unit(),
      len = logicalSize * 0.58,
      dur = 1.15;
    let ang = aim(f, t);
    const tick = every(0.17);
    shout(f, s);
    fx(dur, {
      update(dt) {
        const d = aim(f, t) - ang;
        ang += Math.atan2(Math.sin(d), Math.cos(d)) * Math.min(1, dt * 4);
        const mx = f.x + Math.cos(ang) * f.radius,
          my = f.y + Math.sin(ang) * f.radius;
        for (let i = 0; i < 4; i++) {
          const a = ang + rand(-0.2, 0.2),
            sp = len * rand(1.9, 2.6);
          emit({
            x: mx,
            y: my,
            vx: Math.cos(a) * sp,
            vy: Math.sin(a) * sp,
            drag: 1.4,
            kind: "glow",
            color: rnd(["#fde047", "#fb923c", "#f97316", "#ef4444"]),
            size: 4 * u,
            grow: 38 * u,
            life: rand(0.25, 0.45),
            add: true,
          });
        }
        if (Math.random() < 0.6)
          burst(mx, my, 1, {
            kind: "flame",
            colors: ["#fde047", "#fb923c"],
            angle: ang,
            spread: 0.35,
            speed: [200, 380],
            size: [3, 6],
            g: -120,
            add: true,
          });
        if (Math.random() < 0.25)
          emit({
            x: f.x + Math.cos(ang) * len * 0.8,
            y: f.y + Math.sin(ang) * len * 0.8,
            vy: -40,
            kind: "smoke",
            color: "#374151",
            size: 7 * u,
            grow: 20,
            life: 0.7,
          });
        const p = offLine(f, t, ang);
        if (
          tick(dt) &&
          p.along > 0 &&
          p.along < len + t.radius &&
          p.off < t.radius + 22 * u
        ) {
          hit(f, t, Math.max(1, Math.round(2.8 * f.power)), { shake: 3 });
          burst(t.x, t.y, 6, {
            kind: "flame",
            colors: ["#fb923c", "#fde047"],
            speed: [40, 110],
            size: [3, 6],
            g: -200,
            add: true,
          });
        }
      },
      draw(c) {
        const mx = f.x + Math.cos(ang) * f.radius,
          my = f.y + Math.sin(ang) * f.radius;
        glow(c, mx, my, 30 * u + rand(0, 6), "#fde047", 0.9);
      },
    });
  },

  /* BULBASAUR — dua sulur berduri mencambuk lalu melilit */
  vine_whip(f, t, s) {
    const u = unit(),
      reach = 0.38,
      dur = 1.35;
    shout(f, s);
    const vine = (side, el) => {
      const p = easeOut(el / reach),
        a = aim(f, t),
        d = gap(f, t),
        n = 22,
        pts = [];
      const nx = -Math.sin(a),
        ny = Math.cos(a);
      for (let i = 0; i <= n; i++) {
        const q = (i / n) * p;
        const bend =
          Math.sin(q * Math.PI) * 70 * u * side * (1.25 - p * 0.6) +
          Math.sin(q * 11 - el * 18) * 6 * u * (1 - q);
        pts.push({
          x: f.x + Math.cos(a) * d * q + nx * bend,
          y: f.y + Math.sin(a) * d * q + ny * bend,
        });
      }
      return pts;
    };
    fx(dur, {
      at: [
        [
          reach,
          () => {
            hit(f, t, skillDmg(f, s.damage || [8, 10]), {
              label: big(s),
              stun: s.stun ?? 0.75,
              shake: 7,
            });
            heal(f, s.drain ?? 4);
            ring(t.x, t.y, "#bbf7d0", 70 * u, 0.3, 7);
            burst(t.x, t.y, 18, {
              kind: "leaf",
              colors: ["#4ade80", "#22c55e", "#86efac"],
              speed: [60, 230],
              size: [4, 7],
              g: 160,
              drag: 1.5,
              life: [0.6, 1],
            });
          },
        ],
      ],
      draw(c, el) {
        c.globalAlpha = fade(el, dur, 0.05, 0.3);
        c.lineCap = "round";
        [1, -1].forEach((side) => {
          const pts = vine(side, el),
            rev = pts.slice().reverse();
          ribbon(c, rev, 15 * u, "#14532d");
          ribbon(c, rev, 9 * u, "#22c55e");
          stroke(c, pts, "rgba(187,247,208,0.5)", 1.5);
          for (let i = 4; i < pts.length - 2; i += 4) {
            const a =
              Math.atan2(pts[i + 1].y - pts[i].y, pts[i + 1].x - pts[i].x) +
              (i % 8 ? 1.3 : -1.3);
            shape(
              c,
              "leaf",
              pts[i].x + Math.cos(a) * 9 * u,
              pts[i].y + Math.sin(a) * 9 * u,
              5 * u,
              "#4ade80",
              a,
            );
          }
        });
        if (el > reach) {
          for (let k = 0; k < 3; k++) {
            c.beginPath();
            c.ellipse(
              t.x,
              t.y + (k - 1) * t.radius * 0.55,
              t.radius * 1.15,
              t.radius * 0.36,
              (k - 1) * 0.35,
              0,
              TAU * easeOut((el - reach - k * 0.07) / 0.25),
            );
            c.strokeStyle = "#14532d";
            c.lineWidth = 7 * u;
            c.stroke();
            c.strokeStyle = "#4ade80";
            c.lineWidth = 3.5 * u;
            c.stroke();
          }
        }
      },
    });
  },

  /* SQUIRTLE — berputar dalam cangkang berpetak dengan cincin air */
  shell_spin(f, t, s) {
    const u = unit(),
      dur = s.duration || 0.9,
      a = aim(f, t),
      sp = logicalSize * 0.62 * f.speedMul * 1.7;
    f.vx = Math.cos(a) * sp;
    f.vy = Math.sin(a) * sp;
    f.dashT = dur;
    f.shieldT = dur;
    shout(f, s);
    const hex = (c, x, y, r) => {
      polyPath(
        c,
        Array.from({ length: 6 }, (_, i) => [
          x + Math.cos((i * TAU) / 6) * r,
          y + Math.sin((i * TAU) / 6) * r,
        ]),
      );
    };
    fx(dur, {
      update() {
        burst(f.x, f.y, 2, {
          kind: "drop",
          colors: ["#7dd3fc", "#e0f2fe"],
          speed: [90, 180],
          size: [1.5, 3],
          face: true,
          g: 260,
        });
      },
      under(c, el) {
        glow(c, f.x, f.y, f.radius * 2.6, "#38bdf8", 0.6 * fade(el, dur));
      },
      draw(c, el) {
        const R = f.radius + 11 * u;
        c.globalAlpha = fade(el, dur, 0.1, 0.25);
        c.translate(f.x, f.y);
        c.save();
        c.rotate(el * 3);
        c.fillStyle = "rgba(96,165,250,0.18)";
        hex(c, 0, 0, R);
        c.fill();
        c.strokeStyle = "#bfdbfe";
        c.lineWidth = 3;
        c.stroke();
        c.lineWidth = 1.5;
        hex(c, 0, 0, R * 0.42);
        c.stroke();
        for (let i = 0; i < 6; i++) {
          const q = (i * TAU) / 6;
          c.beginPath();
          c.moveTo(Math.cos(q) * R * 0.42, Math.sin(q) * R * 0.42);
          c.lineTo(Math.cos(q) * R, Math.sin(q) * R);
          c.stroke();
        }
        c.restore();
        c.globalCompositeOperation = "lighter";
        for (let i = 0; i < 4; i++)
          crescent(
            c,
            0,
            0,
            R + 4,
            el * 15 + (i * TAU) / 4,
            0.75,
            8 * u,
            i % 2 ? "#38bdf8" : "#e0f2fe",
          );
      },
    });
  },

  /* GENGAR — genangan bayangan, lalu tangan-tangan gelap mencengkeram */
  shadow_sneak(f, t, s) {
    const u = unit(),
      start = { x: f.x, y: f.y };
    let struck = false;
    shout(f, s);
    dim("#12052a", 0.55, 1.25);
    const pool = { x: f.x, y: f.y };
    const blob = (c, x, y, r, el) => {
      c.beginPath();
      for (let i = 0; i <= 24; i++) {
        const a = (i / 24) * TAU,
          k = r * (1 + 0.18 * Math.sin(a * 5 + el * 9));
        i
          ? c.lineTo(x + Math.cos(a) * k, y + Math.sin(a) * k * 0.55)
          : c.moveTo(x + k, y);
      }
      c.closePath();
      c.fill();
    };
    fx(1.25, {
      update(dt, el) {
        const k = easeOut(el / 0.4);
        pool.x = lerp(start.x, t.x, k);
        pool.y = lerp(start.y, t.y, k);
        if (!struck) f.ghostA = 0.2;
        if (Math.random() < 0.7)
          emit({
            x: pool.x + rand(-20, 20),
            y: pool.y + rand(-8, 8),
            vy: -rand(30, 90),
            kind: "smoke",
            color: "#6d28d9",
            size: 6 * u,
            grow: 8,
            life: 0.6,
          });
      },
      end() {
        f.ghostA = 1;
      },
      at: [
        [
          0.55,
          () => {
            struck = true;
            f.ghostA = 1;
            const a = rand(0, TAU),
              d = f.radius + t.radius + 10;
            f.x = keepIn(t.x + Math.cos(a) * d, f.radius);
            f.y = keepIn(t.y + Math.sin(a) * d, f.radius);
            hit(f, t, skillDmg(f, s.damage || [9, 12]), {
              label: big(s),
              stun: 0.5,
              shake: 8,
            });
            ring(t.x, t.y, "#c4b5fd", 85 * u, 0.4, 8);
            burst(t.x, t.y, 22, {
              kind: "glow",
              colors: ["#7c3aed", "#a78bfa", "#4c1d95"],
              speed: [80, 250],
              size: [4, 9],
              add: true,
            });
          },
        ],
      ],
      under(c, el) {
        c.fillStyle = "#0b0315";
        c.globalAlpha = fade(el, 1.25, 0.1, 0.35);
        blob(
          c,
          pool.x,
          pool.y + t.radius * 0.6,
          (22 + 34 * easeOut(el / 0.5)) * u,
          el,
        );
        glow(c, pool.x, pool.y + t.radius * 0.6, 70 * u, "#7c3aed", 0.5);
      },
      draw(c, el) {
        if (el < 0.35) return;
        const rise = easeOut((el - 0.35) / 0.22);
        c.globalAlpha = fade(el - 0.35, 0.9, 0.05, 0.3);
        for (let i = 0; i < 5; i++) {
          const x0 = t.x + (i - 2) * 20 * u,
            y0 = t.y + t.radius + 14 * u;
          const hgt = (i === 2 ? 92 : i % 2 ? 80 : 62) * u * rise,
            curl = (2 - i) * 18 * u * rise;
          const pts = [];
          for (let j = 0; j <= 10; j++) {
            const q = j / 10;
            pts.push({
              x:
                x0 +
                (i - 2) * 22 * u * Math.sin(q * Math.PI) +
                curl * q * q * 1.6,
              y: y0 - hgt * q,
            });
          }
          ribbon(c, pts.slice().reverse(), 17 * u, "#1e0b3b");
          stroke(c, pts, "rgba(167,139,250,0.8)", 1.5);
        }
        const ey = t.y - t.radius - 34 * u;
        [-1, 1].forEach((d) => {
          glow(c, t.x + d * 16 * u, ey, 16 * u, "#ef4444", 0.9);
          shape(c, "shard", t.x + d * 16 * u, ey, 5 * u, "#fecaca", d * 0.45);
        });
      },
    });
  },

  /* LUCARIO — bola aura yang diisi lalu mengejar */
  aura_sphere(f, t, s) {
    const u = unit(),
      charge = 0.55;
    shout(f, s);
    dim("#031433", 0.4, 1.1);
    const orb = (c, x, y, r, el) => {
      glow(c, x, y, r * 3, "#2563eb", 0.9);
      glow(c, x, y, r * 1.7, "#7dd3fc", 1);
      glow(c, x, y, r, "#ffffff", 1);
      c.strokeStyle = "#bae6fd";
      c.lineWidth = 2;
      for (let i = 0; i < 3; i++) {
        c.save();
        c.translate(x, y);
        c.rotate(el * (7 + i * 2) * (i % 2 ? -1 : 1) + i);
        c.beginPath();
        c.ellipse(0, 0, r * 1.5, r * 0.55, 0, 0, TAU);
        c.stroke();
        c.restore();
      }
    };
    const front = () => {
      const a = aim(f, t);
      return {
        x: f.x + Math.cos(a) * (f.radius + 16 * u),
        y: f.y + Math.sin(a) * (f.radius + 16 * u),
      };
    };
    fx(charge, {
      update() {
        const p = front(),
          a = rand(0, TAU),
          d = 55 * u;
        emit({
          x: p.x + Math.cos(a) * d,
          y: p.y + Math.sin(a) * d,
          vx: -Math.cos(a) * d * 3.5,
          vy: -Math.sin(a) * d * 3.5,
          kind: "spark",
          color: "#7dd3fc",
          size: 3,
          life: 0.28,
          add: true,
        });
      },
      draw(c, el) {
        const p = front();
        orb(c, p.x, p.y, (4 + (13 * el) / charge) * u, el);
      },
      end() {
        const p = front();
        missile(f, t, {
          x: p.x,
          y: p.y,
          speed: 0.95,
          homing: 2.8,
          r: 17,
          trail: 16,
          tick: (m) => {
            if (Math.random() < 0.6)
              emit({
                x: m.x + rand(-8, 8),
                y: m.y + rand(-8, 8),
                kind: "star",
                color: "#bae6fd",
                size: 2.5 * u,
                life: 0.35,
                add: true,
              });
          },
          onHit: (m) => {
            hit(f, t, skillDmg(f, s.damage || [11, 14]), {
              label: big(s),
              stun: 0.3,
              shake: 9,
            });
            flash("#60a5fa", 0.4, 0.2);
            ring(m.x, m.y, "#7dd3fc", 100 * u, 0.45, 12);
            ring(m.x, m.y, "#ffffff", 60 * u, 0.3, 6);
            burst(m.x, m.y, 30, {
              kind: "spark",
              colors: ["#7dd3fc", "#ffffff", "#3b82f6"],
              speed: [120, 380],
              size: [3, 6],
              add: true,
            });
          },
          draw: (c, m) => {
            c.save();
            c.globalCompositeOperation = "lighter";
            c.globalAlpha = 0.6;
            ribbon(c, m.trail, 28 * u, "#2563eb");
            ribbon(c, m.trail, 12 * u, "#bae6fd");
            c.restore();
            orb(c, m.x, m.y, 17 * u, m.age);
          },
        });
      },
    });
  },

  /* EEVEE — gelombang suara warna-warni dengan not musik */
  hyper_voice(f, t, s) {
    const u = unit(),
      ang = aim(f, t),
      ox = f.x,
      oy = f.y,
      cone = 0.72,
      speed = logicalSize * 0.85,
      dur = 1.25;
    let done = false;
    shout(f, s);
    const tick = every(0.06);
    fx(dur, {
      update(dt, el) {
        const r = f.radius + speed * el;
        if (el < 0.6 && tick(dt))
          burst(
            ox + Math.cos(ang) * f.radius,
            oy + Math.sin(ang) * f.radius,
            1,
            {
              kind: "note",
              colors: ["#fde68a", "#fbcfe8", "#bae6fd", "#ffffff"],
              angle: ang,
              spread: cone * 0.8,
              speed: [190, 300],
              size: [5, 8],
              vr: 2,
              life: [0.7, 1],
            },
          );
        let d = Math.atan2(t.y - oy, t.x - ox) - ang;
        d = Math.abs(Math.atan2(Math.sin(d), Math.cos(d)));
        if (
          !done &&
          d < cone &&
          r >= Math.hypot(t.x - ox, t.y - oy) - t.radius
        ) {
          done = true;
          hit(f, t, skillDmg(f, s.damage || [8, 10]), {
            label: big(s),
            stun: 0.3,
            push: ang,
            area: 150 * u,
            shake: 8,
          });
          burst(t.x, t.y, 12, {
            kind: "star5",
            colors: ["#fde68a", "#ffffff"],
            speed: [70, 200],
            size: [3, 5],
          });
        }
      },
      draw(c, el) {
        c.globalCompositeOperation = "lighter";
        c.lineCap = "round";
        const cols = ["#ffffff", "#fde68a", "#d6a05c", "#f9a8d4", "#7dd3fc"];
        for (let k = 0; k < 5; k++) {
          const r = f.radius + speed * (el - k * 0.09);
          if (r <= f.radius) continue;
          c.globalAlpha = clamp(1 - r / (logicalSize * 1.1), 0, 1);
          c.strokeStyle = cols[k];
          c.lineWidth = (9 - k) * u;
          c.beginPath();
          for (let i = 0; i <= 40; i++) {
            const a = ang - cone + (i / 40) * cone * 2,
              rr = r + Math.sin(i * 1.6 + el * 30) * 3 * u;
            i
              ? c.lineTo(ox + Math.cos(a) * rr, oy + Math.sin(a) * rr)
              : c.moveTo(ox + Math.cos(a) * rr, oy + Math.sin(a) * rr);
          }
          c.stroke();
        }
      },
    });
  },

  /* SYLVEON — bulan merah muda terisi lalu dijatuhkan */
  moonblast(f, t, s) {
    const u = unit(),
      grow = 0.7;
    const moon = { x: f.x, y: f.y - 70 * u, r: 0 };
    shout(f, s);
    dim("#2a0a24", 0.6, 1.5);
    const drawMoon = (c, x, y, r) => {
      glow(c, x, y, r * 2.8, "#f472b6", 0.9);
      const g = c.createRadialGradient(
        x - r * 0.35,
        y - r * 0.35,
        r * 0.1,
        x,
        y,
        r,
      );
      g.addColorStop(0, "#ffffff");
      g.addColorStop(0.55, "#fbcfe8");
      g.addColorStop(1, "#ec4899");
      c.fillStyle = g;
      c.beginPath();
      c.arc(x, y, r, 0, TAU);
      c.fill();
      c.fillStyle = "rgba(190,24,93,0.22)";
      [
        [0.3, 0.1, 0.2],
        [-0.2, 0.42, 0.14],
        [0.05, -0.38, 0.11],
      ].forEach(([a, b, q]) => {
        c.beginPath();
        c.arc(x + a * r, y + b * r, q * r, 0, TAU);
        c.fill();
      });
    };
    fx(grow, {
      update(dt, el) {
        moon.x = f.x;
        moon.y = Math.max(34 * u, f.y - 72 * u);
        moon.r = 28 * u * easeOut(el / grow);
        const a = rand(0, TAU),
          d = 70 * u;
        emit({
          x: moon.x + Math.cos(a) * d,
          y: moon.y + Math.sin(a) * d,
          vx: -Math.cos(a) * d * 2.5,
          vy: -Math.sin(a) * d * 2.5,
          kind: "star",
          color: rnd(["#fbcfe8", "#ffffff", "#bae6fd"]),
          size: 3 * u,
          life: 0.4,
          add: true,
        });
      },
      draw(c, el) {
        drawMoon(c, moon.x, moon.y, moon.r);
        c.lineCap = "round";
        c.globalAlpha = 0.85;
        [
          ["#f9a8d4", 0],
          ["#7dd3fc", Math.PI],
        ].forEach(([col, off]) => {
          const pts = Array.from({ length: 20 }, (_, i) => {
            const q = i / 19,
              a = off + q * 4 + el * 8;
            return {
              x: f.x + Math.cos(a) * (f.radius + 6 + q * 22 * u),
              y: f.y + Math.sin(a) * (f.radius * 0.6 + q * 14 * u),
            };
          });
          ribbon(c, pts.reverse(), 9 * u, col);
        });
      },
      end() {
        missile(f, t, {
          x: moon.x,
          y: moon.y,
          angle: aim(moon, t),
          speed: 1.05,
          homing: 3.5,
          r: 28,
          trail: 14,
          tick: (m) =>
            burst(m.x, m.y, 1, {
              kind: "heart",
              colors: ["#f9a8d4", "#fbcfe8"],
              speed: [20, 80],
              size: [3, 5],
              vr: 1,
            }),
          onHit: (m) => {
            hit(f, t, skillDmg(f, s.damage || [10, 13]), {
              label: big(s),
              stun: 0.35,
              area: 90 * u,
              shake: 10,
            });
            flash("#fbcfe8", 0.55, 0.28);
            ring(m.x, m.y, "#f9a8d4", 130 * u, 0.55, 16);
            ring(m.x, m.y, "#ffffff", 80 * u, 0.35, 7);
            burst(m.x, m.y, 30, {
              kind: "petal",
              colors: ["#f9a8d4", "#fbcfe8", "#ffffff"],
              speed: [80, 300],
              size: [4, 8],
              drag: 2.2,
              g: 70,
              life: [0.6, 1.2],
            });
            burst(m.x, m.y, 14, {
              kind: "star",
              color: "#ffffff",
              speed: [60, 220],
              size: [3, 6],
              add: true,
            });
          },
          draw: (c, m) => {
            c.save();
            c.globalAlpha = 0.55;
            ribbon(c, m.trail, 44 * u, "#f9a8d4");
            c.restore();
            drawMoon(c, m.x, m.y, 28 * u);
          },
        });
      },
    });
  },

  /* MEWTWO — bilah psikis mengurung lalu menghunjam bersamaan */
  psystrike(f, t, s) {
    const u = unit(),
      N = 9,
      close = 0.85,
      dur = 1.35;
    shout(f, s);
    dim("#1e0535", 0.68, dur);
    const c0 = { x: t.x, y: t.y };
    fx(dur, {
      update(dt, el) {
        if (el < close - 0.07) {
          c0.x = t.x;
          c0.y = t.y;
        }
        if (el < close)
          emit({
            x: f.x + rand(-1, 1) * f.radius,
            y: f.y + rand(-1, 1) * f.radius,
            vy: -60,
            kind: "glow",
            color: "#c084fc",
            size: 3 * u,
            life: 0.5,
            add: true,
          });
      },
      at: [
        [
          close,
          () => {
            if (gap(t, c0) < t.radius + 34 * u)
              hit(f, t, skillDmg(f, s.damage || [10, 13]), {
                label: big(s),
                stun: 0.4,
                shake: 10,
              });
            else triggerShake(5, 0.15);
            flash("#e9d5ff", 0.5, 0.2);
            ring(c0.x, c0.y, "#e879f9", 120 * u, 0.45, 12);
            burst(c0.x, c0.y, 34, {
              kind: "shard",
              colors: ["#e879f9", "#c084fc", "#f5d0fe"],
              face: true,
              speed: [160, 420],
              size: [3, 6],
              add: true,
            });
          },
        ],
      ],
      under(c, el) {
        c.globalCompositeOperation = "lighter";
        c.strokeStyle = "#a855f7";
        for (let k = 0; k < 4; k++) {
          const p = (el * 1.6 + k / 4) % 1;
          c.globalAlpha = (1 - p) * 0.7 * fade(el, dur);
          c.lineWidth = 3;
          c.beginPath();
          c.ellipse(
            f.x,
            f.y,
            f.radius + p * 70 * u,
            (f.radius + p * 70 * u) * (0.85 + 0.1 * Math.sin(el * 20)),
            el * 3 + k,
            0,
            TAU,
          );
          c.stroke();
        }
      },
      draw(c, el) {
        if (el > close + 0.2) return;
        const d =
          (el < close - 0.2
            ? 88
            : 88 * (1 - easeIn((el - close + 0.2) / 0.2))) * u;
        const spin = el * 2.4;
        c.globalAlpha = fade(el, close + 0.2, 0.2, 0.18);
        c.strokeStyle = "rgba(232,121,249,0.55)";
        c.lineWidth = 1.5;
        c.setLineDash([4, 7]);
        c.beginPath();
        c.arc(c0.x, c0.y, d + 10, 0, TAU);
        c.stroke();
        c.setLineDash([]);
        for (let i = 0; i < N; i++) {
          if (el < i * 0.045) continue;
          const a = spin + (i / N) * TAU,
            x = c0.x + Math.cos(a) * d,
            y = c0.y + Math.sin(a) * d;
          glow(c, x, y, 22 * u, "#c026d3", 0.85);
          shape(c, "shard", x, y, 11 * u, "#e879f9", a);
        }
      },
    });
  },

  /* GARCHOMP — menerjang berselimut aura naga */
  dragon_rush(f, t, s) {
    const u = unit(),
      a = aim(f, t),
      sp = logicalSize * 0.62 * f.speedMul * 3;
    f.vx = Math.cos(a) * sp;
    f.vy = Math.sin(a) * sp;
    f.dashT = 0.8;
    shout(f, s);
    dim("#1f0614", 0.45, 0.9);
    const trail = [];
    let struck = false;
    fx(0.95, {
      update(dt, el) {
        if (el < 0.8)
          f.vx =
            Math.cos(track(Math.atan2(f.vy, f.vx), f, t, 5, dt)) *
            Math.hypot(f.vx, f.vy);
        if (el < 0.8)
          f.vy =
            Math.sin(track(Math.atan2(f.vy, f.vx), f, t, 5, dt)) *
            Math.hypot(f.vx, f.vy);
        if (!struck && el < 0.8 && gap(f, t) < f.radius + t.radius + 10) {
          struck = true;
          hit(f, t, skillDmg(f, s.damage || [6, 8]), {
            label: big(s),
            stun: 0.3,
            shake: 9,
          });
          burst(t.x, t.y, 22, {
            kind: "shard",
            colors: ["#f43f5e", "#a855f7"],
            face: true,
            speed: [140, 360],
            size: [3, 6],
            add: true,
          });
        }
        if (el < 0.8) trail.push({ x: f.x, y: f.y });
        if (trail.length > 16 || el >= 0.8) trail.shift();
        if (el < 0.8)
          burst(f.x, f.y, 3, {
            kind: "flame",
            colors: ["#f43f5e", "#a855f7", "#6366f1"],
            speed: [30, 140],
            size: [3, 7],
            add: true,
            life: [0.2, 0.45],
          });
      },
      under(c) {
        c.globalCompositeOperation = "lighter";
        c.globalAlpha = 0.65;
        ribbon(c, trail, f.radius * 2.8, "#6d28d9");
        ribbon(c, trail, f.radius * 1.8, "#e11d48");
        ribbon(c, trail, f.radius * 0.7, "#fecdd3");
      },
      draw(c, el) {
        if (el > 0.8) return;
        const h = Math.atan2(f.vy, f.vx);
        glow(c, f.x, f.y, f.radius * 2.2, "#e11d48", 0.55);
        c.globalCompositeOperation = "lighter";
        crescent(c, f.x, f.y, f.radius + 8 * u, h, 1.25, 17 * u, "#f43f5e");
        crescent(c, f.x, f.y, f.radius + 18 * u, h, 0.85, 9 * u, "#a855f7");
      },
    });
  },

  /* GLACEON — badai salju lalu lawan membeku dalam kristal es */
  blizzard(f, t, s) {
    const u = unit(),
      dur = 1.9,
      freeze = 1.05;
    const wind = t.x > f.x ? 1 : -1;
    let frozen = false;
    shout(f, s);
    dim("#0b2a3a", 0.55, dur);
    const tick = every(0.3);
    fx(dur, {
      update(dt, el) {
        if (el < freeze) {
          for (let i = 0; i < 4; i++)
            emit({
              x:
                wind > 0
                  ? rand(-60, logicalSize * 0.6)
                  : rand(logicalSize * 0.4, logicalSize + 60),
              y: rand(-30, logicalSize * 0.8),
              vx: wind * rand(220, 420),
              vy: rand(90, 220),
              kind: rnd(["dot", "dot", "shard"]),
              color: rnd(["#ffffff", "#cffafe", "#67e8f9"]),
              size: rand(1.2, 3.5) * u,
              rot: 0.45 * wind,
              life: rand(0.5, 0.9),
            });
          if (tick(dt) && el > 0.2) {
            hit(f, t, Math.max(1, Math.round(1.6 * f.power)));
          }
        }
      },
      at: [
        [
          freeze,
          () => {
            frozen = true;
            hit(f, t, skillDmg(f, s.damage || [8, 10]), {
              label: big(s),
              stun: 0.8,
              area: 120 * u,
              shake: 8,
            });
            flash("#cffafe", 0.45, 0.25);
          },
        ],
        [
          dur - 0.12,
          () => {
            burst(t.x, t.y, 24, {
              kind: "shard",
              colors: ["#cffafe", "#67e8f9", "#ffffff"],
              face: true,
              speed: [90, 310],
              size: [3, 7],
              g: 260,
            });
          },
        ],
      ],
      draw(c, el) {
        c.globalCompositeOperation = "source-over";
        if (!frozen) return;
        const k = easeOut((el - freeze) / 0.16),
          R = t.radius * 1.5 * k;
        c.globalAlpha = el > dur - 0.12 ? 0 : 1;
        glow(c, t.x, t.y, R * 2, "#67e8f9", 0.5);
        const P = [
          [0, -1.35],
          [0.62, -0.75],
          [1.12, -0.1],
          [0.72, 0.95],
          [0, 1.12],
          [-0.78, 0.9],
          [-1.1, -0.05],
          [-0.6, -0.82],
        ].map((p) => [t.x + p[0] * R, t.y + p[1] * R]);
        c.fillStyle = "rgba(165,243,252,0.36)";
        polyPath(c, P);
        c.fill();
        c.strokeStyle = "#ecfeff";
        c.lineWidth = 2.5;
        c.stroke();
        c.lineWidth = 1;
        c.beginPath();
        [0, 2, 4, 6].forEach((i) => {
          c.moveTo(t.x - R * 0.15, t.y - R * 0.2);
          c.lineTo(P[i][0], P[i][1]);
        });
        c.stroke();
        [-1, 1].forEach((d) =>
          shape(
            c,
            "shard",
            t.x + d * R * 0.9,
            t.y + R * 0.75,
            10 * u * k,
            "#a5f3fc",
            -Math.PI / 2 + d * 0.5,
          ),
        );
      },
    });
  },

  /* UMBREON — denyut gelap bergerigi */
  dark_pulse(f, t, s) {
    const u = unit(),
      ox = f.x,
      oy = f.y,
      speed = logicalSize * 0.95,
      dur = 1.35;
    let done = false;
    shout(f, s);
    dim("#05050f", 0.7, dur);
    const wave = (c, r, el, k) => {
      c.beginPath();
      for (let i = 0; i <= 72; i++) {
        const a = (i / 72) * TAU + el * (k % 2 ? 1.4 : -1.4),
          rr = r + (i % 2 ? 11 : -5) * u;
        i
          ? c.lineTo(ox + Math.cos(a) * rr, oy + Math.sin(a) * rr)
          : c.moveTo(ox + Math.cos(a) * rr, oy + Math.sin(a) * rr);
      }
      c.closePath();
    };
    fx(dur, {
      update(dt, el) {
        const r = speed * Math.max(0, el - 0.28);
        if (el < 0.28) {
          const a = rand(0, TAU),
            d = 80 * u;
          emit({
            x: ox + Math.cos(a) * d,
            y: oy + Math.sin(a) * d,
            vx: -Math.cos(a) * d * 3.5,
            vy: -Math.sin(a) * d * 3.5,
            kind: "glow",
            color: "#6366f1",
            size: 3 * u,
            life: 0.26,
            add: true,
          });
        }
        if (!done && r >= Math.hypot(t.x - ox, t.y - oy) - t.radius * 0.5) {
          done = true;
          hit(f, t, skillDmg(f, s.damage || [8, 11]), {
            label: big(s),
            stun: 0.3,
            area: 400 * u,
            push: Math.atan2(t.y - oy, t.x - ox),
            shake: 9,
          });
          burst(t.x, t.y, 20, {
            kind: "ring",
            colors: ["#facc15", "#818cf8"],
            speed: [60, 220],
            size: [3, 7],
            add: true,
          });
        }
      },
      draw(c, el) {
        if (el < 0.28) {
          glow(c, ox, oy, f.radius * 2.4, "#4f46e5", el / 0.28);
          glow(c, ox, oy, f.radius * 1.3, "#facc15", el / 0.56);
          return;
        }
        for (let k = 0; k < 4; k++) {
          const r = speed * (el - 0.28 - k * 0.11);
          if (r <= 0) continue;
          const al = clamp(1 - r / (logicalSize * 1.15), 0, 1);
          wave(c, r, el, k);
          c.globalAlpha = al;
          c.strokeStyle = "#07060f";
          c.lineWidth = 17 * u;
          c.stroke();
          c.strokeStyle = k % 2 ? "#6366f1" : "#a5b4fc";
          c.lineWidth = 3 * u;
          c.stroke();
        }
      },
    });
  },

  /* SCIZOR — dua tebasan raksasa membentuk X */
  x_scissor(f, t, s) {
    const u = unit();
    const a = aim(f, t),
      from = { x: f.x, y: f.y };
    const to = {
      x: keepIn(t.x - Math.cos(a) * (f.radius + t.radius), f.radius),
      y: keepIn(t.y - Math.sin(a) * (f.radius + t.radius), f.radius),
    };
    shout(f, s);
    f.hold = 0.3;
    const trail = [];
    const slash = (c, el, t0, dir) => {
      const k = (el - t0) / 0.1;
      if (k < 0) return;
      const L = 82 * u,
        ang = (dir * Math.PI) / 4;
      const p0 = { x: t.x - Math.cos(ang) * L, y: t.y - Math.sin(ang) * L };
      const p1 = {
        x: lerp(p0.x, t.x + Math.cos(ang) * L, easeOut(k)),
        y: lerp(p0.y, t.y + Math.sin(ang) * L, easeOut(k)),
      };
      const mid = { x: (p0.x + p1.x) / 2, y: (p0.y + p1.y) / 2 },
        w = 15 * u * clamp(1 - (el - t0 - 0.25) / 0.3, 0, 1);
      const n = { x: -Math.sin(ang) * w, y: Math.cos(ang) * w };
      [
        [1.9, "#dc2626"],
        [1, "#fecaca"],
        [0.35, "#ffffff"],
      ].forEach(([m, col]) => {
        c.fillStyle = col;
        polyPath(c, [
          [p0.x, p0.y],
          [mid.x + n.x * m, mid.y + n.y * m],
          [p1.x, p1.y],
          [mid.x - n.x * m, mid.y - n.y * m],
        ]);
        c.fill();
      });
    };
    const cut = (dir, dmg, label) => () => {
      hit(f, t, dmg, { label, stun: 0.3, shake: 8 });
      burst(t.x, t.y, 16, {
        kind: "spark",
        colors: ["#fecaca", "#ffffff", "#fbbf24"],
        angle: (dir * Math.PI) / 4,
        spread: 0.7,
        speed: [180, 430],
        size: [3, 5],
        add: true,
      });
    };
    fx(0.95, {
      update(dt, el) {
        if (el < 0.14) {
          f.x = lerp(from.x, to.x, easeOut(el / 0.14));
          f.y = lerp(from.y, to.y, easeOut(el / 0.14));
          trail.push({ x: f.x, y: f.y });
        } else if (trail.length) trail.shift();
      },
      at: [
        [0.18, cut(1, Math.max(1, Math.round(5 * f.power)), "")],
        [0.34, cut(-1, skillDmg(f, s.damage || [5, 7]), big(s))],
        [0.35, () => flash("#fecaca", 0.35, 0.15)],
      ],
      under(c) {
        c.globalAlpha = 0.55;
        ribbon(c, trail, f.radius * 1.8, "#ef4444");
      },
      draw(c, el) {
        c.globalAlpha = fade(el, 0.95, 0.01, 0.4);
        slash(c, el, 0.16, 1);
        slash(c, el, 0.32, -1);
      },
    });
  },

  /* GYARADOS — semburan air raksasa berpilin */
  hydro_pump(f, t, s) {
    const u = unit(),
      charge = 0.45,
      blast = 0.75;
    let ang = aim(f, t),
      fired = false;
    const tick = every(0.18);
    shout(f, s);
    dim("#04163a", 0.45, charge + blast);
    fx(charge + blast, {
      update(dt, el) {
        const mx = f.x + Math.cos(ang) * f.radius,
          my = f.y + Math.sin(ang) * f.radius;
        if (el < charge) {
          if (el < charge * 0.7) ang = aim(f, t);
          const a = rand(0, TAU),
            d = 55 * u;
          emit({
            x: mx + Math.cos(a) * d,
            y: my + Math.sin(a) * d,
            vx: -Math.cos(a) * d * 3.5,
            vy: -Math.sin(a) * d * 3.5,
            kind: "drop",
            face: true,
            rot: a + Math.PI,
            color: "#7dd3fc",
            size: 2.5 * u,
            life: 0.28,
          });
          return;
        }
        if (!fired) {
          fired = true;
          triggerShake(7, blast);
        }
        ang = track(ang, f, t, 1.8, dt);
        burst(mx, my, 3, {
          kind: "drop",
          colors: ["#bae6fd", "#ffffff"],
          face: true,
          angle: ang,
          spread: 0.45,
          speed: [250, 500],
          size: [2, 4],
        });
        const p = offLine(f, t, ang);
        if (p.along > 0 && p.off < t.radius + 20 * u) {
          t.x = keepIn(t.x + Math.cos(ang) * 90 * u * dt, t.radius);
          t.y = keepIn(t.y + Math.sin(ang) * 90 * u * dt, t.radius);
          if (tick(dt)) {
            hit(f, t, Math.max(2, Math.round(2.4 * f.power)), {
              stun: 0.2,
              label: "",
            });
            burst(t.x, t.y, 12, {
              kind: "drop",
              colors: ["#e0f2fe", "#38bdf8"],
              face: true,
              speed: [100, 280],
              size: [2, 5],
              g: 350,
            });
          }
        }
      },
      draw(c, el) {
        const mx = f.x + Math.cos(ang) * f.radius,
          my = f.y + Math.sin(ang) * f.radius;
        if (el < charge) {
          const r = (5 + (18 * el) / charge) * u;
          glow(c, mx, my, r * 2.4, "#38bdf8", 0.9);
          shape(c, "bubble", mx, my, r, "#bae6fd", el * 6);
          return;
        }
        const q = el - charge,
          len = Math.min(logicalSize * 1.6, q * logicalSize * 5),
          w = 44 * u * fade(q, blast, 0.08, 0.2);
        beamBody(
          c,
          mx,
          my,
          ang,
          len,
          w * 1.5,
          ["#1d4ed8", "#0ea5e9", "#bae6fd"],
          q * 45,
          4 * u,
        );
        c.translate(mx, my);
        c.rotate(ang);
        c.lineCap = "round";
        for (const off of [0, Math.PI]) {
          c.beginPath();
          for (let x = 0; x < len; x += 7) {
            const y = Math.sin(x / 20 - q * 30 + off) * w * 0.55;
            x ? c.lineTo(x, y) : c.moveTo(x, y);
          }
          c.strokeStyle = "rgba(255,255,255,0.85)";
          c.lineWidth = 3 * u;
          c.stroke();
        }
        glow(c, 0, 0, w * 1.3, "#ffffff", 0.9);
      },
    });
  },

  /* SNORLAX — melompat tinggi lalu menimpa lawan */
  body_slam(f, t, s) {
    const u = unit(),
      air = 0.75,
      from = { x: f.x, y: f.y },
      land = { x: t.x, y: t.y };
    shout(f, s);
    f.hold = air + 0.3;
    f.air = air;
    fx(air + 0.35, {
      update(dt, el) {
        if (el > air) return;
        const k = el / air;
        if (k < 0.93) {
          land.x = keepIn(t.x, f.radius);
          land.y = keepIn(t.y, f.radius);
        }
        f.x = lerp(from.x, land.x, k);
        f.y = lerp(from.y, land.y, k);
        f.scale = 1 + Math.sin(Math.PI * Math.pow(k, 0.8)) * 1.1;
      },
      end() {
        f.scale = 1;
      },
      at: [
        [
          air,
          () => {
            f.scale = 1;
            if (gap(f, t) < f.radius + t.radius + 22 * u)
              hit(f, t, skillDmg(f, s.damage || [10, 13]), {
                label: big(s),
                stun: s.stun ?? 0.45,
                push: rand(0, TAU),
                shake: 12,
              });
            else triggerShake(10, 0.25);
            if (s.heal) heal(f, s.heal);
            crack(f.x, f.y, "#99f6e4", 100 * u, 1.3);
            ring(f.x, f.y + f.radius * 0.5, "#ccfbf1", 150 * u, 0.5, 15, 0.55);
            burst(f.x, f.y + f.radius * 0.6, 22, {
              kind: "smoke",
              color: "#9ca3af",
              speed: [90, 260],
              size: [6, 12],
              drag: 3.5,
              grow: 14,
              life: [0.5, 0.9],
            });
            burst(f.x, f.y, 12, {
              kind: "rock",
              color: "#78716c",
              speed: [90, 240],
              size: [3, 7],
              g: 420,
            });
            emit({
              x: f.x + 20 * u,
              y: f.y - 30 * u,
              vx: 18,
              vy: -35,
              kind: "zzz",
              color: "#ccfbf1",
              size: 6 * u,
              life: 1,
            });
          },
        ],
      ],
      under(c, el) {
        if (el > air) return;
        const k = el / air;
        c.globalAlpha = 0.25 + 0.4 * k;
        c.fillStyle = "#000000";
        c.beginPath();
        c.ellipse(
          land.x,
          land.y + f.radius * 0.7,
          f.radius * (0.6 + k),
          f.radius * (0.25 + k * 0.4),
          0,
          0,
          TAU,
        );
        c.fill();
      },
    });
  },

  /* CHARIZARD — tornado api menjulang */
  fire_spin(f, t, s) {
    const u = unit(),
      dur = 1.8;
    const p = { x: t.x, y: t.y };
    const tick = every(0.3);
    shout(f, s);
    dim("#260a03", 0.55, dur);
    const layer = (c, el, front) => {
      const k = fade(el, dur, 0.25, 0.35);
      c.globalCompositeOperation = "lighter";
      c.lineCap = "round";
      for (let i = 0; i < 7; i++) {
        const y = p.y + 30 * u - i * 17 * u,
          rx = (30 + i * 8) * u * (0.6 + 0.4 * k),
          ry = rx * 0.32;
        const sway = Math.sin(el * 7 + i * 0.8) * 5 * u;
        for (let j = 0; j < 3; j++) {
          const a0 = el * (11 - i * 0.5) + (j * TAU) / 3 + i;
          for (let n = 0; n < 9; n++) {
            const a = a0 - n * 0.16;
            if (Math.sin(a) > 0 !== front) continue;
            c.globalAlpha = k * (1 - n / 10);
            shape(
              c,
              "flame",
              p.x + sway + Math.cos(a) * rx,
              y + Math.sin(a) * ry,
              (7.5 - n * 0.55) * u,
              n < 2 ? "#fef08a" : n < 5 ? "#fb923c" : "#dc2626",
            );
          }
        }
      }
    };
    fx(dur, {
      update(dt, el) {
        p.x += (t.x - p.x) * dt * 3;
        p.y += (t.y - p.y) * dt * 3;
        if (Math.random() < 0.8)
          emit({
            x: p.x + rand(-50, 50) * u,
            y: p.y + rand(-10, 35) * u,
            vx: rand(-30, 30),
            vy: -rand(90, 220),
            kind: "dot",
            color: rnd(["#fde047", "#fb923c"]),
            size: rand(1, 2.5) * u,
            life: 0.7,
            add: true,
          });
        if (tick(dt) && el > 0.25 && gap(t, p) < 55 * u + t.radius) {
          hit(f, t, Math.max(2, Math.round(2.4 * f.power)), {
            label: el > 1.4 ? big(s) : "",
            stun: 0.12,
            shake: 4,
          });
        }
      },
      under(c, el) {
        glow(c, p.x, p.y + 25 * u, 100 * u, "#ea580c", 0.75 * fade(el, dur));
        layer(c, el, false);
      },
      draw(c, el) {
        layer(c, el, true);
      },
    });
  },

  /* GRENINJA — shuriken air raksasa */
  water_shuriken(f, t, s) {
    const u = unit(),
      base = aim(f, t);
    shout(f, s);
    const blade = (c, m, r) => {
      c.save();
      c.globalCompositeOperation = "lighter";
      c.globalAlpha = 0.55;
      ribbon(c, m.trail, r * 1.3, "#0284c7");
      c.restore();
      glow(c, m.x, m.y, r * 2, "#38bdf8", 0.7);
      c.translate(m.x, m.y);
      c.rotate(m.age * 26);
      for (let i = 0; i < 4; i++) {
        c.rotate(TAU / 4);
        c.beginPath();
        c.moveTo(0, -r * 0.3);
        c.quadraticCurveTo(r * 0.75, -r * 0.55, r * 1.35, r * 0.05);
        c.quadraticCurveTo(r * 0.55, 0, r * 0.28, r * 0.28);
        c.closePath();
        c.fillStyle = "#38bdf8";
        c.fill();
        c.strokeStyle = "#e0f2fe";
        c.lineWidth = 1.8;
        c.stroke();
      }
      shape(c, "ring", 0, 0, r * 0.25, "#ffffff");
    };
    [
      [-0.5, 0],
      [0, 0.13],
      [0.5, 0.26],
    ].forEach(([off, delay], i) =>
      fx(delay + 0.01, {
        end() {
          burst(f.x, f.y, 8, {
            kind: "drop",
            color: "#7dd3fc",
            face: true,
            angle: base + off,
            spread: 0.4,
            speed: [120, 260],
            size: [2, 3],
          });
          const r = (i === 1 ? 19 : 15) * u;
          missile(f, t, {
            angle: aim(f, t) + off,
            speed: 1.15,
            homing: 3.2,
            r: 15,
            bounces: 1,
            trail: 12,
            onHit: (m) => {
              hit(
                f,
                t,
                i === 2
                  ? skillDmg(f, [5, 6])
                  : Math.max(2, Math.round(3 * f.power)),
                { label: i === 2 ? big(s) : "", shake: 6 },
              );
              ring(m.x, m.y, "#7dd3fc", 45 * u, 0.3, 7);
              burst(m.x, m.y, 14, {
                kind: "drop",
                colors: ["#bae6fd", "#38bdf8"],
                face: true,
                speed: [100, 280],
                size: [2, 4],
                g: 300,
              });
            },
            draw: (c, m) => blade(c, m, r),
          });
        },
      }),
    );
  },

  /* GARDEVOIR — lubang hitam dengan cakram berputar */
  singularity(f, t, s) {
    const u = unit(),
      pull = 1.35,
      dur = pull + 0.4;
    const x = logicalSize / 2,
      y = logicalSize / 2;
    let boom = false;
    shout(f, s);
    dim("#0a0212", 0.75, dur);
    fx(dur, {
      update(dt, el) {
        if (el >= pull) return;
        for (let i = 0; i < 3; i++) {
          const a = rand(0, TAU),
            d = rand(90, 210) * u;
          emit({
            x: x + Math.cos(a) * d,
            y: y + Math.sin(a) * d,
            vx: (-Math.cos(a) - Math.sin(a) * 0.9) * d * 1.7,
            vy: (-Math.sin(a) + Math.cos(a) * 0.9) * d * 1.7,
            kind: "spark",
            color: rnd(["#f9a8d4", "#c084fc", "#ffffff"]),
            size: 2.5 * u,
            life: 0.45,
            add: true,
          });
        }
        const d = Math.hypot(x - t.x, y - t.y) || 1,
          v = Math.min(d, logicalSize * 0.6 * dt);
        t.x += ((x - t.x) / d) * v;
        t.y += ((y - t.y) / d) * v;
      },
      at: [
        [
          pull,
          () => {
            boom = true;
            if (Math.hypot(t.x - x, t.y - y) < 125 * u)
              hit(f, t, skillDmg(f, [13, 16]), {
                label: big(s),
                stun: 0.35,
                area: 130 * u,
                push: rand(0, TAU),
                shake: 12,
              });
            flash("#fbcfe8", 0.65, 0.3);
            ring(x, y, "#f472b6", 220 * u, 0.55, 18);
            ring(x, y, "#c084fc", 150 * u, 0.45, 10);
            burst(x, y, 40, {
              kind: "star",
              colors: ["#f9a8d4", "#e9d5ff", "#ffffff"],
              speed: [120, 400],
              size: [3, 7],
              drag: 1.5,
              add: true,
            });
          },
        ],
      ],
      draw(c, el) {
        if (boom) return;
        const k = easeOut(el / 0.6),
          R = (14 + 26 * k) * u;
        const disk = (a0, a1) => {
          for (let i = 0; i < 4; i++) {
            c.beginPath();
            c.ellipse(
              x,
              y,
              R * (2.5 - i * 0.35),
              R * (0.85 - i * 0.1),
              -0.35,
              a0,
              a1,
            );
            c.strokeStyle = ["#7e22ce", "#db2777", "#f9a8d4", "#ffffff"][i];
            c.lineWidth = (9 - i * 2) * u;
            c.setLineDash([30 * u, 9 * u]);
            c.lineDashOffset = -el * (180 + i * 90);
            c.stroke();
          }
          c.setLineDash([]);
        };
        glow(c, x, y, R * 3.4, "#a21caf", 0.85);
        disk(Math.PI, TAU);
        c.fillStyle = "#03010a";
        c.beginPath();
        c.arc(x, y, R, 0, TAU);
        c.fill();
        c.strokeStyle = "#fdf2f8";
        c.lineWidth = 2.5;
        c.stroke();
        disk(0, Math.PI);
      },
    });
  },

  /* JOLTEON — hujan jarum listrik */
  pin_missile(f, t, s) {
    const u = unit(),
      N = 10,
      stuck = [];
    let fired = 0,
      landed = 0;
    const tick = every(0.055);
    shout(f, s);
    const needle = (c, x, y, a, len) => {
      c.save();
      c.translate(x, y);
      c.rotate(a);
      c.fillStyle = "#fef9c3";
      polyPath(c, [
        [len * 0.35, 0],
        [-len, -4 * u],
        [-len * 0.7, 0],
        [-len, 4 * u],
      ]);
      c.fill();
      c.strokeStyle = "#eab308";
      c.lineWidth = 1.2;
      c.stroke();
      c.restore();
    };
    fx(1.5, {
      update(dt, el) {
        if (fired < N && el > 0.2 && tick(dt)) {
          const n = fired++;
          const side = (n % 2 ? 1 : -1) * rand(0.15, 0.85);
          missile(f, t, {
            angle: aim(f, t) + side,
            speed: 1.35,
            homing: 7,
            r: 8,
            trail: 8,
            onHit: (m) => {
              stuck.push({ dx: m.x - t.x, dy: m.y - t.y, a: m.a });
              landed++;
              hit(f, t, Math.max(1, Math.round(1.2 * f.power)), {
                label: n === N - 1 ? big(s) : "",
                shake: 3,
              });
              burst(m.x, m.y, 5, {
                kind: "spark",
                color: "#fde047",
                speed: [100, 250],
                add: true,
              });
            },
            draw: (c, m) => {
              c.save();
              c.globalCompositeOperation = "lighter";
              ribbon(c, m.trail, 6 * u, "#facc15");
              c.restore();
              needle(c, m.x, m.y, m.a, 17 * u);
            },
          });
        }
      },
      draw(c, el) {
        c.globalAlpha = fade(el, 1.5, 0.05, 0.25);
        stuck.forEach((p) => needle(c, t.x + p.dx, t.y + p.dy, p.a, 15 * u));
        if (el < 0.65) {
          glow(c, f.x, f.y, f.radius * 2, "#eab308", 0.6);
          c.translate(f.x, f.y);
          c.fillStyle = "#fde047";
          for (let i = 0; i < 14; i++) {
            c.save();
            c.rotate((i / 14) * TAU + el * 2);
            const L = rand(10, 22) * u;
            polyPath(c, [
              [f.radius + 5, -4],
              [f.radius + 5 + L, 0],
              [f.radius + 5, 4],
            ]);
            c.fill();
            c.restore();
          }
        }
      },
    });
  },

  /* FLAREON — tanah retak dan menyemburkan magma */
  lava_plume(f, t, s) {
    const u = unit(),
      warn = 0.55,
      dur = 1.55;
    const spots = [0, 1, 2, 3, 4].map((i) => {
      const a = (i * TAU) / 4 + rand(-0.4, 0.4),
        d = i ? 70 * u : 0;
      return {
        x: keepIn(t.x + Math.cos(a) * d, 28),
        y: keepIn(t.y + Math.sin(a) * d, 28),
        at: warn + (i ? 0.1 + i * 0.06 : 0),
        done: false,
      };
    });
    shout(f, s);
    dim("#240803", 0.6, dur);
    spots.forEach((p) => {
      p.cracks = crack(p.x, p.y, "#fb923c", 42 * u, dur);
    });
    let struck = false;
    fx(dur, {
      update(dt, el) {
        spots.forEach((p, i) => {
          if (!p.done && el < p.at - 0.05 && !i) {
            const mx = t.x - p.x,
              my = t.y - p.y;
            spots.forEach((q) => {
              if (!q.done) {
                q.x += mx;
                q.y += my;
                q.cracks.dx += mx;
                q.cracks.dy += my;
              }
            });
          }
          if (!p.done && el >= p.at) {
            p.done = true;
            ring(p.x, p.y, "#fb923c", 55 * u, 0.35, 8, 0.5);
            burst(p.x, p.y, 14, {
              kind: "dot",
              colors: ["#f97316", "#fde047", "#ef4444"],
              angle: -Math.PI / 2,
              spread: 0.65,
              speed: [220, 430],
              size: [2.5, 6],
              g: 720,
              life: [0.5, 0.9],
              add: true,
            });
            emit({
              x: p.x,
              y: p.y - 70 * u,
              vy: -50,
              kind: "smoke",
              color: "#44403c",
              size: 12 * u,
              grow: 22,
              life: 0.9,
            });
            triggerShake(7, 0.18);
            if (!struck && gap(t, p) < t.radius + 30 * u) {
              struck = true;
              hit(f, t, skillDmg(f, [9, 12]), {
                label: big(s),
                stun: 0.35,
                area: 90 * u,
              });
            }
          }
        });
      },
      under(c, el) {
        spots.forEach((p) =>
          glow(
            c,
            p.x,
            p.y,
            34 * u,
            "#ea580c",
            clamp(el / warn, 0, 1) * fade(el, dur),
          ),
        );
      },
      draw(c, el) {
        c.globalCompositeOperation = "lighter";
        spots.forEach((p) => {
          const q = el - p.at;
          if (q < 0 || q > 0.65) return;
          const h = 135 * u * easeOut(q / 0.14),
            w = 24 * u * (1 - q / 0.65);
          [
            [1.6, "#b91c1c"],
            [1, "#f97316"],
            [0.45, "#fef08a"],
          ].forEach(([m, col]) => {
            c.fillStyle = col;
            c.beginPath();
            c.moveTo(p.x - w * m, p.y);
            for (let i = 1; i <= 8; i++) {
              const v = i / 8;
              c.lineTo(
                p.x - w * m * (1 - v * 0.7) + Math.sin(v * 9 - el * 28) * 4 * u,
                p.y - h * v,
              );
            }
            c.quadraticCurveTo(
              p.x,
              p.y - h - w * m * 1.5,
              p.x + w * m * 0.3,
              p.y - h,
            );
            for (let i = 8; i >= 0; i--) {
              const v = i / 8;
              c.lineTo(
                p.x +
                  w * m * (1 - v * 0.7) +
                  Math.sin(v * 9 - el * 28 + 2) * 4 * u,
                p.y - h * v,
              );
            }
            c.fill();
          });
        });
      },
    });
  },

  /* VAPOREON — pusaran laut berbuih lalu meledak jadi tiang air */
  whirlpool(f, t, s) {
    const u = unit(),
      spin = 1.45,
      dur = 2.15;
    const w = { x: keepIn(t.x, 60 * u), y: keepIn(t.y, 60 * u) };
    const tick = every(0.32);
    let erupted = false;
    shout(f, s);
    dim("#031c2e", 0.55, dur);
    const arm = (R, a0, turns) =>
      Array.from({ length: 26 }, (_, i) => {
        const q = i / 25,
          r = R * (0.06 + 0.94 * q),
          a = a0 + q * turns;
        return { x: w.x + Math.cos(a) * r, y: w.y + Math.sin(a) * r * 0.78 };
      });
    const disc = (c, R, col, a) => {
      c.save();
      c.globalAlpha *= a;
      c.fillStyle = col;
      c.beginPath();
      c.ellipse(w.x, w.y, R, R * 0.78, 0, 0, TAU);
      c.fill();
      c.restore();
    };
    fx(dur, {
      update(dt, el) {
        if (el < spin) {
          const dx = w.x - t.x,
            dy = w.y - t.y,
            d = Math.hypot(dx, dy);
          if (d < 130 * u) {
            const a = Math.atan2(-dy, -dx) + dt * 9 * Math.min(1, el * 2),
              nd = lerp(d, 13 * u, Math.min(1, dt * 2.5));
            t.x = keepIn(w.x + Math.cos(a) * nd, t.radius);
            t.y = keepIn(w.y + Math.sin(a) * nd, t.radius);
            t.stunTimer = Math.max(t.stunTimer, 0.06);
            if (tick(dt) && el > 0.2) {
              hit(f, t, Math.max(1, Math.round(1.3 * f.power)), { shake: 3 });
              heal(f, 1);
            }
          }
          const a = rand(0, TAU),
            r = rand(60, 100) * u;
          emit({
            x: w.x + Math.cos(a) * r,
            y: w.y + Math.sin(a) * r * 0.78,
            vx: (-Math.sin(a) - Math.cos(a) * 0.55) * r * 3.2,
            vy: (Math.cos(a) - Math.sin(a) * 0.55) * r * 2.5,
            kind: "drop",
            face: true,
            rot: a + Math.PI / 2,
            color: rnd(["#e0f2fe", "#67e8f9"]),
            size: rand(1.5, 3) * u,
            life: 0.35,
          });
        }
      },
      at: [
        [
          spin,
          () => {
            erupted = true;
            if (gap(t, w) < 80 * u + t.radius)
              hit(f, t, skillDmg(f, [4, 5]), {
                label: big(s),
                stun: 0.3,
                push: rand(0, TAU),
                shake: 11,
              });
            flash("#a5f3fc", 0.4, 0.22);
            ring(w.x, w.y, "#e0f2fe", 150 * u, 0.6, 14, 0.6);
            ring(w.x, w.y, "#22d3ee", 100 * u, 0.45, 10, 0.6);
            burst(w.x, w.y - 40 * u, 46, {
              kind: "drop",
              colors: ["#e0f2fe", "#67e8f9", "#0ea5e9"],
              face: true,
              angle: -Math.PI / 2,
              spread: 1.25,
              speed: [160, 440],
              size: [2.5, 6],
              g: 760,
              life: [0.6, 1.1],
            });
            burst(w.x, w.y, 16, {
              kind: "bubble",
              color: "#a5f3fc",
              speed: [50, 180],
              size: [3, 8],
              drag: 2,
              g: -40,
              life: [0.5, 1],
            });
          },
        ],
      ],
      under(c, el) {
        const k = fade(el, dur, 0.3, 0.45),
          R = 92 * u * easeOut(el / 0.4);
        c.globalAlpha = k;
        glow(c, w.x, w.y, R * 1.6, "#0891b2", 0.6);
        disc(c, R, "#075985", 0.9);
        disc(c, R * 0.74, "#0369a1", 0.85);
        disc(c, R * 0.5, "#0c4a6e", 0.95);
        const rot = el * 8;
        for (let i = 0; i < 5; i++) {
          const a0 = rot + (i * TAU) / 5;
          ribbon(c, arm(R * 0.98, a0, 3.1), 21 * u, "#06b6d4");
          ribbon(c, arm(R * 0.93, a0 + 0.16, 3.1), 9 * u, "#a5f3fc");
          ribbon(c, arm(R * 0.82, a0 + 0.6, 2.8), 4 * u, "#ffffff");
        }

        c.fillStyle = "#f0f9ff";
        for (let i = 0; i < 30; i++) {
          const a = (i / 30) * TAU + el * 4.5,
            r = R * (1 + 0.05 * Math.sin(i * 7 + el * 12));
          c.beginPath();
          c.arc(
            w.x + Math.cos(a) * r,
            w.y + Math.sin(a) * r * 0.78,
            (2 + (i % 3) * 1.4) * u,
            0,
            TAU,
          );
          c.fill();
        }
        disc(c, R * 0.13, "#020617", 1);
      },
      draw(c, el) {
        const q = el - spin;
        if (!erupted || q > 0.55) return;
        const h = 190 * u * easeOut(q / 0.18),
          half = 34 * u * (1 - q / 0.55);
        c.globalAlpha = clamp((0.55 - q) / 0.25, 0, 1);
        [
          [1.5, "#0369a1"],
          [1, "#22d3ee"],
          [0.45, "#ecfeff"],
        ].forEach(([m, col], n) => {
          c.fillStyle = col;
          c.beginPath();
          c.moveTo(w.x - half * m * 1.5, w.y + 12 * u);
          for (let i = 1; i <= 10; i++) {
            const v = i / 10;
            c.lineTo(
              w.x -
                half * m * (1 - 0.35 * v) +
                Math.sin(v * 11 - el * 30 + n) * 5 * u,
              w.y - h * v,
            );
          }
          c.bezierCurveTo(
            w.x - half * m * 1.6,
            w.y - h - 34 * u * m,
            w.x + half * m * 1.6,
            w.y - h - 34 * u * m,
            w.x + half * m * 0.65,
            w.y - h,
          );
          for (let i = 10; i >= 0; i--) {
            const v = i / 10;
            c.lineTo(
              w.x +
                half * m * (1 - 0.35 * v) +
                Math.sin(v * 11 - el * 30 + n + 2) * 5 * u,
              w.y - h * v,
            );
          }
          c.lineTo(w.x + half * m * 1.5, w.y + 12 * u);
          c.fill();
        });
      },
    });
  },

  /* BLAZIKEN — melompat dan menendang dengan pusaran api */
  blaze_kick(f, t, s) {
    const u = unit(),
      from = { x: f.x, y: f.y },
      leap = 0.36;
    let a = aim(f, t);
    const trail = [];
    shout(f, s);
    f.hold = leap + 0.15;
    f.air = leap;
    dim("#2a0505", 0.4, 0.95);
    fx(0.95, {
      update(dt, el) {
        if (el < leap) {
          a = aim(from, t);
          const k = easeIn(el / leap) * 0.8 + (el / leap) * 0.2;
          const gx = keepIn(
              t.x - Math.cos(a) * (f.radius + t.radius),
              f.radius,
            ),
            gy = keepIn(t.y - Math.sin(a) * (f.radius + t.radius), f.radius);
          f.x = lerp(from.x, gx, k);
          f.y = lerp(from.y, gy, k);
          f.scale = 1 + Math.sin((Math.PI * el) / leap) * 0.45;
          trail.push({ x: f.x, y: f.y });
          burst(f.x, f.y, 3, {
            kind: "flame",
            colors: ["#fde047", "#f97316", "#e11d48"],
            speed: [20, 100],
            size: [4, 8],
            add: true,
            life: [0.2, 0.4],
          });
        } else if (trail.length) trail.shift();
      },
      end() {
        f.scale = 1;
      },
      at: [
        [
          leap,
          () => {
            f.scale = 1;
            hit(f, t, skillDmg(f, [10, 13]), {
              label: big(s),
              stun: 0.35,
              push: a,
              shake: 11,
            });
            flash("#fdba74", 0.5, 0.2);
            ring(t.x, t.y, "#fde047", 105 * u, 0.4, 13);
            burst(t.x, t.y, 30, {
              kind: "flame",
              colors: ["#fde047", "#fb923c", "#e11d48"],
              angle: a,
              spread: 1.4,
              speed: [120, 400],
              size: [4, 9],
              drag: 2,
              add: true,
            });
          },
        ],
      ],
      under(c) {
        c.globalCompositeOperation = "lighter";
        ribbon(c, trail, f.radius * 1.8, "#e11d48");
        ribbon(c, trail, f.radius * 0.8, "#fde047");
      },
      draw(c, el) {
        if (el < leap) return;
        const q = el - leap;
        if (q > 0.45) return;
        c.globalCompositeOperation = "lighter";
        c.globalAlpha = 1 - q / 0.45;
        const sweep = a - 1.5 + easeOut(q / 0.2) * 1.9;
        crescent(
          c,
          t.x,
          t.y,
          t.radius + 18 * u,
          sweep,
          1.45,
          30 * u,
          "#e11d48",
        );
        crescent(c, t.x, t.y, t.radius + 20 * u, sweep, 1.2, 18 * u, "#f97316");
        crescent(c, t.x, t.y, t.radius + 23 * u, sweep, 0.9, 7 * u, "#fef08a");
      },
    });
  },

  /* TYRANITAR — batu-batu raksasa jatuh mengubur lawan */
  rock_tomb(f, t, s) {
    const u = unit(),
      dur = 1.55;
    const c0 = { x: t.x, y: t.y };
    const rocks = [
      [-1, -0.35],
      [1, -0.25],
      [-0.55, 0.65],
      [0.6, 0.7],
      [0, -0.8],
    ].map(([dx, dy], i) => ({
      x: c0.x + dx * 42 * u,
      y: c0.y + dy * 42 * u,
      size: (21 + (i % 3) * 4) * u,
      at: 0.28 + i * 0.09,
      rot: rand(0, TAU),
      done: false,
    }));
    let struck = false;
    shout(f, s);
    dim("#141c05", 0.5, dur);
    fx(dur, {
      update(dt, el) {
        if (!rocks[0].done && el < rocks[0].at - 0.03) {
          const mx = t.x - c0.x,
            my = t.y - c0.y;
          c0.x = t.x;
          c0.y = t.y;
          rocks.forEach((r) => {
            r.x += mx;
            r.y += my;
          });
        }
        rocks.forEach((r) => {
          if (r.done || el < r.at) return;
          r.done = true;
          triggerShake(6, 0.15);
          burst(r.x, r.y + r.size * 0.6, 8, {
            kind: "smoke",
            color: "#a8a29e",
            speed: [50, 150],
            size: [5, 9],
            drag: 3,
            grow: 12,
            life: [0.35, 0.7],
          });
          burst(r.x, r.y, 5, {
            kind: "rock",
            color: "#84a844",
            speed: [90, 200],
            size: [2, 5],
            g: 420,
          });
          if (!struck && gap(t, c0) < t.radius + 40 * u) {
            struck = true;
            hit(f, t, skillDmg(f, [9, 12]), { label: big(s), stun: 0.8 });
          }
        });
      },
      at: [
        [
          dur - 0.25,
          () =>
            rocks.forEach((r) =>
              burst(r.x, r.y, 6, {
                kind: "rock",
                color: "#6b7f3a",
                speed: [60, 220],
                size: [4, 8],
                g: 520,
              }),
            ),
        ],
      ],
      under(c, el) {
        rocks.forEach((r) => {
          if (el > dur - 0.25) return;
          const k = clamp(1 - (r.at - el) / 0.28, 0, 1);
          c.globalAlpha = 0.45 * k;
          c.fillStyle = "#000";
          c.beginPath();
          c.ellipse(
            r.x,
            r.y + r.size * 0.7,
            r.size * k,
            r.size * 0.4 * k,
            0,
            0,
            TAU,
          );
          c.fill();
        });
        if (rocks[0].done)
          crescent(
            c,
            c0.x,
            c0.y,
            66 * u,
            0,
            3.14,
            3 * u,
            "rgba(163,230,53,0.35)",
          );
      },
      draw(c, el) {
        if (el > dur - 0.25) return;
        rocks.forEach((r) => {
          const q = r.at - el;
          if (q > 0.28) return;
          const fall = q > 0 ? easeIn(q / 0.28) : 0;
          shape(
            c,
            "rock",
            r.x,
            r.y - fall * logicalSize * 0.7,
            r.size,
            "#6f6a58",
            r.rot + fall * 3,
          );
        });
      },
    });
  },

  /* RAYQUAZA — melesat ke langit lalu menukik sebagai komet zamrud */
  dragon_ascent(f, t, s) {
    const u = unit(),
      up = 0.45,
      dive = 0.32;
    const land = { x: t.x, y: t.y };
    const trail = [];
    let from = { x: 0, y: 0 };
    shout(f, s);
    dim("#021c14", 0.65, 1.35);
    f.hold = up + dive + 0.15;
    f.air = up + dive;
    fx(1.35, {
      update(dt, el) {
        if (el < up) {
          f.scale = 1 + easeIn(el / up) * 0.8;
          f.ghostA = 1 - easeIn(el / up);
          burst(f.x, f.y, 3, {
            kind: "spark",
            color: "#6ee7b7",
            angle: -Math.PI / 2,
            spread: 0.25,
            speed: [200, 420],
            add: true,
            life: [0.15, 0.3],
          });
          from = { x: t.x < logicalSize / 2 ? logicalSize + 30 : -30, y: -30 };
        } else if (el < up + dive) {
          if (el < up + dive * 0.92) {
            land.x = t.x;
            land.y = t.y;
          }
          const k = easeIn((el - up) / dive),
            swirl = Math.sin(k * Math.PI * 3) * 42 * u * (1 - k);
          const p = {
            x: lerp(from.x, land.x, k) + swirl,
            y: lerp(from.y, land.y, k) - swirl * 0.5,
          };
          trail.push(p);
          f.x = keepIn(p.x, f.radius);
          f.y = keepIn(p.y, f.radius);
          f.ghostA = 0;
        } else if (trail.length) trail.splice(0, 2);
      },
      end() {
        f.scale = 1;
        f.ghostA = 1;
      },
      at: [
        [
          up + dive,
          () => {
            f.scale = 1;
            f.ghostA = 1;
            if (gap(t, land) < t.radius + 40 * u)
              hit(f, t, skillDmg(f, [11, 14]), {
                label: big(s),
                stun: 0.45,
                push: aim(from, land),
                shake: 13,
              });
            else triggerShake(9, 0.25);
            flash("#a7f3d0", 0.6, 0.25);
            crack(land.x, land.y, "#34d399", 105 * u);
            ring(land.x, land.y, "#34d399", 160 * u, 0.55, 17);
            ring(land.x, land.y, "#fde047", 95 * u, 0.4, 9);
            burst(land.x, land.y, 36, {
              kind: "shard",
              colors: ["#34d399", "#a7f3d0", "#fde047"],
              face: true,
              speed: [140, 430],
              size: [3, 7],
              drag: 1.5,
              add: true,
            });
          },
        ],
      ],
      draw(c, el) {
        if (el < up) {
          glow(c, f.x, f.y - 20 * u, f.radius * 2.5, "#10b981", el / up);
          return;
        }
        c.globalCompositeOperation = "lighter";
        ribbon(c, trail, 62 * u, "#047857");
        ribbon(c, trail, 36 * u, "#10b981");
        ribbon(c, trail, 12 * u, "#fef08a");
        trail.forEach((p, i) => {
          if (i % 3 === 0)
            shape(
              c,
              "ring",
              p.x,
              p.y,
              6 * u * (i / trail.length) + 3,
              "#fde047",
            );
        });
        const h = trail[trail.length - 1];
        if (h && el < up + dive) glow(c, h.x, h.y, 50 * u, "#6ee7b7", 1);
      },
    });
  },

  /* MIMIKYU — baku hantam dalam kepulan debu lucu */
  play_rough(f, t, s) {
    const u = unit(),
      dur = 1.35;
    const from = { x: f.x, y: f.y };
    const puffs = Array.from({ length: 13 }, (_, i) => ({
      a: (i / 13) * TAU,
      d: (i % 2 ? 36 : 24) * u,
      r: rand(18, 28) * u,
    }));
    let hits = 0,
      scratch = [];
    shout(f, s);
    f.hold = dur - 0.15;
    const tick = every(0.15);
    fx(dur, {
      update(dt, el) {
        if (el < 0.18) {
          f.x = lerp(from.x, keepIn(t.x, f.radius), easeOut(el / 0.18));
          f.y = lerp(from.y, keepIn(t.y, f.radius), easeOut(el / 0.18));
          return;
        }
        if (el < dur - 0.2) {
          f.x = keepIn(t.x + Math.cos(el * 23) * 30 * u, f.radius);
          f.y = keepIn(t.y + Math.sin(el * 31) * 22 * u, f.radius);
          t.stunTimer = Math.max(t.stunTimer, 0.06);
          if (hits < 5 && tick(dt)) {
            hits++;
            hit(f, t, Math.max(2, Math.round(2.5 * f.power)), {
              label: hits === 5 ? big(s) : "",
              shake: 5,
            });
            scratch.push({
              x: t.x + rand(-40, 40) * u,
              y: t.y + rand(-40, 40) * u,
              a: rand(0, TAU),
              life: el,
            });
            burst(t.x, t.y, 4, {
              kind: rnd(["heart", "star5"]),
              colors: ["#f9a8d4", "#fde047", "#c4b5fd"],
              speed: [150, 300],
              size: [4, 7],
              drag: 2,
              life: [0.45, 0.7],
            });
          }
        }
      },
      at: [
        [
          dur - 0.2,
          () => {
            f.x = keepIn(t.x - Math.cos(aim(from, t)) * 80 * u, f.radius);
            f.y = keepIn(t.y - Math.sin(aim(from, t)) * 80 * u, f.radius);
            ring(t.x, t.y, "#fbcfe8", 90 * u, 0.35, 10);
          },
        ],
      ],
      draw(c, el) {
        if (el < 0.15 || el > dur - 0.15) return;
        const k = fade(el - 0.15, dur - 0.3, 0.12, 0.15);
        c.globalAlpha = k;
        const cloud = (col, grow) => {
          c.fillStyle = col;
          puffs.forEach((p, i) => {
            c.beginPath();
            c.arc(
              t.x + Math.cos(p.a + el * 3) * p.d * k,
              t.y + Math.sin(p.a + el * 3) * p.d * k * 0.8,
              p.r * (1 + 0.18 * Math.sin(el * 25 + i * 2)) + grow,
              0,
              TAU,
            );
            c.fill();
          });
        };
        cloud("#4a2f63", 4);
        cloud("#d8cfe6", 0);
        scratch.forEach((sc) => {
          if (el - sc.life > 0.25) return;
          c.strokeStyle = "#581c87";
          c.lineWidth = 3.5 * u;
          c.lineCap = "round";
          for (let i = -1; i <= 1; i++) {
            c.save();
            c.translate(sc.x, sc.y);
            c.rotate(sc.a);
            c.beginPath();
            c.moveTo(-17 * u, i * 8 * u);
            c.quadraticCurveTo(0, i * 8 * u - 7 * u, 17 * u, i * 8 * u);
            c.stroke();
            c.restore();
          }
        });
        for (let i = 0; i < 4; i++) {
          const a = el * 9 + (i * TAU) / 4;
          shape(
            c,
            "star5",
            t.x + Math.cos(a) * 58 * u,
            t.y + Math.sin(a) * 42 * u,
            6 * u,
            "#fde047",
            a,
          );
        }
      },
    });
  },

  /* ================= 10 POKÉMON TAMBAHAN ================= */

  /* DRAGONITE — hujan meteor naga */
  draco_meteor(f, t, s) {
    const u = unit(),
      N = 6,
      dur = 1.9;
    shout(f, s);
    dim("#120726", 0.7, dur);
    burst(f.x, f.y, 14, {
      kind: "star",
      color: "#fdba74",
      angle: -Math.PI / 2,
      spread: 0.4,
      speed: [250, 480],
      size: [3, 6],
      add: true,
    });
    let struck = 0;
    for (let i = 0; i < N; i++) {
      const delay = 0.35 + i * 0.15,
        fall = 0.42;
      const p = { x: 0, y: 0 },
        trail = [];
      let aimed = false,
        done = false;
      fx(delay + fall + 0.15, {
        update(dt, el) {
          if (el < delay) return;
          if (!aimed) {
            aimed = true;
            p.x = keepIn(t.x + (i % 3 ? rand(-75, 75) * u : 0), 25);
            p.y = keepIn(t.y + (i % 3 ? rand(-75, 75) * u : 0), 25);
          }
          const k = (el - delay) / fall;
          if (k < 0.85) {
            p.x += clamp(t.x - p.x, -420 * dt, 420 * dt);
            p.y += clamp(t.y - p.y, -420 * dt, 420 * dt);
          }
          if (k < 1) {
            trail.push({
              x: p.x - (1 - k) * 230 * u,
              y: p.y - (1 - k) * 330 * u,
            });
            if (trail.length > 12) trail.shift();
            return;
          }
          trail.shift();
          trail.shift();
          if (done) return;
          done = true;
          triggerShake(7, 0.18);
          crack(p.x, p.y, "#c084fc", 45 * u, 0.8);
          ring(p.x, p.y, "#fb923c", 70 * u, 0.35, 11);
          burst(p.x, p.y, 14, {
            kind: "rock",
            colors: ["#7c3aed", "#9a3412", "#57534e"],
            speed: [100, 280],
            size: [3, 6],
            g: 450,
          });
          burst(p.x, p.y, 10, {
            kind: "flame",
            colors: ["#fb923c", "#c084fc"],
            speed: [60, 170],
            size: [4, 8],
            add: true,
          });
          if (struck < 2 && gap(t, p) < t.radius + 30 * u) {
            struck++;
            hit(f, t, skillDmg(f, [4, 6]), {
              label: struck === 1 ? big(s) : "",
              stun: 0.2,
            });
          }
        },
        under(c, el) {
          if (!aimed || done) return;
          c.globalAlpha = 0.7;
          c.strokeStyle = "#c084fc";
          c.lineWidth = 2;
          c.setLineDash([6, 5]);
          c.beginPath();
          c.arc(p.x, p.y, 28 * u, el * 4, el * 4 + TAU);
          c.stroke();
          c.setLineDash([]);
        },
        draw(c, el) {
          if (!aimed) return;
          c.save();
          c.globalCompositeOperation = "lighter";
          ribbon(c, trail, 34 * u, "#7c3aed");
          ribbon(c, trail, 17 * u, "#fb923c");
          c.restore();
          const h = trail[trail.length - 1];
          if (h && !done) {
            glow(c, h.x, h.y, 34 * u, "#fb923c", 0.9);
            shape(c, "rock", h.x, h.y, 15 * u, "#6b3fa0", el * 12);
          }
        },
      });
    }
  },

  /* VENUSAUR — mengumpulkan cahaya lalu menembakkan sinar surya */
  solar_beam(f, t, s) {
    const u = unit(),
      charge = 0.95,
      blast = 0.7;
    let ang = aim(f, t),
      fired = false,
      struck = false;
    shout(f, s);
    dim("#07180a", 0.65, charge + blast);
    const muzzle = () => ({
      x: f.x + Math.cos(ang) * (f.radius + 12 * u),
      y: f.y + Math.sin(ang) * (f.radius + 12 * u),
    });
    fx(charge + blast, {
      update(dt, el) {
        const m = muzzle();
        if (el < charge) {
          if (el < charge * 0.78) ang = aim(f, t);
          for (let i = 0; i < 2; i++) {
            const a = rand(0, TAU),
              d = rand(70, 150) * u;
            emit({
              x: m.x + Math.cos(a) * d,
              y: m.y + Math.sin(a) * d,
              vx: -Math.cos(a) * d * 2.4,
              vy: -Math.sin(a) * d * 2.4,
              kind: "glow",
              color: rnd(["#fef08a", "#bef264"]),
              size: rand(2, 4) * u,
              life: 0.4,
              add: true,
            });
          }
          return;
        }
        ang = track(ang, f, t, 1.3, dt);
        if (!fired) {
          fired = true;
          triggerShake(9, 0.5);
          flash("#fef9c3", 0.55, 0.25);
        }
        burst(m.x, m.y, 2, {
          kind: "leaf",
          colors: ["#4ade80", "#bef264"],
          angle: ang,
          spread: 1,
          speed: [120, 320],
          size: [3, 6],
        });
        const p = offLine(f, t, ang);
        if (
          !struck &&
          el > charge + 0.07 &&
          p.along > 0 &&
          p.off < t.radius + 26 * u
        ) {
          struck = true;
          hit(f, t, skillDmg(f, [11, 14]), {
            label: big(s),
            stun: 0.45,
            area: 60 * u,
            push: ang,
            shake: 11,
          });
          burst(t.x, t.y, 24, {
            kind: "star",
            colors: ["#fef08a", "#ffffff", "#bef264"],
            speed: [120, 340],
            size: [3, 7],
            add: true,
          });
        }
      },
      draw(c, el) {
        const m = muzzle();
        if (el < charge) {
          const k = el / charge,
            r = (5 + 20 * k) * u;
          glow(c, m.x, m.y, r * 3, "#a3e635", 0.9);
          glow(c, m.x, m.y, r * 1.5, "#fef08a", 1);
          glow(c, m.x, m.y, r * 0.8, "#ffffff", 1);
          c.translate(m.x, m.y);
          c.rotate(el * 3);
          c.fillStyle = "rgba(254,240,138,0.55)";
          for (let i = 0; i < 10; i++) {
            c.rotate(TAU / 10);
            polyPath(c, [
              [r * 0.8, -3 * u],
              [r * (1.8 + k), 0],
              [r * 0.8, 3 * u],
            ]);
            c.fill();
          }
          return;
        }
        const q = el - charge,
          w = 56 * u * fade(q, blast, 0.06, 0.28);
        beamBody(
          c,
          m.x,
          m.y,
          ang,
          logicalSize * 1.6,
          w * 1.5,
          ["#65a30d", "#facc15", "#fefce8"],
          q * 40,
          2.5 * u,
        );
        glow(c, m.x, m.y, w * 1.4, "#ffffff", 0.9);
      },
    });
  },

  /* BLASTOISE — dua meriam air bertekanan tinggi */
  hydro_cannon(f, t, s) {
    const u = unit();
    let shot = 0;
    shout(f, s);
    dim("#06152e", 0.35, 1.4);
    const side = (d) => {
      const a = aim(f, t);
      return {
        x: f.x + Math.cos(a + d * 1.45) * (f.radius + 8 * u),
        y: f.y + Math.sin(a + d * 1.45) * (f.radius + 8 * u),
        a,
      };
    };
    const fire = (d) => () => {
      const p = side(d),
        n = shot++;
      burst(p.x, p.y, 10, {
        kind: "drop",
        color: "#bae6fd",
        face: true,
        angle: aim(p, t),
        spread: 0.6,
        speed: [120, 300],
        size: [2, 4],
      });
      ring(p.x, p.y, "#bae6fd", 24 * u, 0.22, 6);
      missile(f, t, {
        x: p.x,
        y: p.y,
        angle: aim(p, t),
        speed: 1.35,
        homing: 2,
        r: 15,
        trail: 11,
        onHit: (m) => {
          hit(f, t, Math.max(2, Math.round((n === 3 ? 5 : 3) * f.power)), {
            label: n === 3 ? big(s) : "",
            stun: 0.18,
            push: m.a,
            shake: n === 3 ? 10 : 6,
          });
          ring(m.x, m.y, "#e0f2fe", 55 * u, 0.3, 10);
          burst(m.x, m.y, 16, {
            kind: "drop",
            colors: ["#e0f2fe", "#3b82f6"],
            face: true,
            speed: [110, 320],
            size: [2, 5],
            g: 380,
          });
        },
        draw: (c, m) => {
          c.save();
          c.globalCompositeOperation = "lighter";
          c.globalAlpha = 0.8;
          ribbon(c, m.trail, 24 * u, "#2563eb");
          ribbon(c, m.trail, 9 * u, "#bae6fd");
          c.restore();
          glow(c, m.x, m.y, 28 * u, "#3b82f6", 0.8);
          shape(c, "drop", m.x, m.y, 12 * u, "#60a5fa", m.a);
          shape(c, "drop", m.x, m.y, 6 * u, "#eff6ff", m.a);
        },
      });
    };
    fx(1.0, {
      at: [
        [0.25, fire(1)],
        [0.42, fire(-1)],
        [0.59, fire(1)],
        [0.76, fire(-1)],
      ],
      draw(c, el) {
        c.globalAlpha = fade(el, 1.0, 0.15, 0.2);
        [1, -1].forEach((d) => {
          const p = side(d);
          c.save();
          c.translate(p.x, p.y);
          c.rotate(aim(p, t));
          c.fillStyle = "#475569";
          c.fillRect(-9 * u, -8 * u, 26 * u, 16 * u);
          c.fillStyle = "#cbd5e1";
          c.fillRect(12 * u, -10 * u, 7 * u, 20 * u);
          c.fillStyle = "rgba(255,255,255,0.35)";
          c.fillRect(-9 * u, -6 * u, 21 * u, 4 * u);
          glow(c, 19 * u, 0, 13 * u, "#38bdf8", 0.9);
          c.restore();
        });
      },
    });
  },

  /* ARCANINE — menerjang sebagai bola api */
  flare_blitz(f, t, s) {
    const u = unit(),
      wind = 0.32,
      run = 0.4;
    const from = { x: f.x, y: f.y },
      trail = [];
    let a = aim(f, t),
      done = false;
    shout(f, s);
    dim("#210a02", 0.45, 1.15);
    f.hold = wind + run;
    f.air = wind + run;
    fx(1.15, {
      update(dt, el) {
        if (el < wind) {
          a = aim(f, t);
          const q = rand(0, TAU),
            d = 60 * u;
          emit({
            x: f.x + Math.cos(q) * d,
            y: f.y + Math.sin(q) * d,
            vx: -Math.cos(q) * d * 3,
            vy: -Math.sin(q) * d * 3,
            kind: "flame",
            color: "#fb923c",
            size: 4 * u,
            life: 0.3,
            add: true,
          });
        } else if (el < wind + run && !done) {
          f.x = keepIn(f.x + Math.cos(a) * logicalSize * 2.1 * dt, f.radius);
          f.y = keepIn(f.y + Math.sin(a) * logicalSize * 2.1 * dt, f.radius);
          trail.push({ x: f.x, y: f.y });
          burst(f.x, f.y, 5, {
            kind: "flame",
            colors: ["#fde047", "#fb923c", "#dc2626"],
            speed: [20, 140],
            size: [4, 10],
            g: -90,
            add: true,
            life: [0.25, 0.55],
          });
          if (gap(f, t) < f.radius + t.radius + 8) {
            done = true;
            hit(f, t, skillDmg(f, [11, 14]), {
              label: big(s),
              stun: 0.4,
              push: a,
              shake: 12,
            });
            flash("#fed7aa", 0.6, 0.25);
            ring(t.x, t.y, "#fb923c", 130 * u, 0.45, 15);
            burst(t.x, t.y, 36, {
              kind: "flame",
              colors: ["#fef08a", "#fb923c", "#ef4444"],
              speed: [120, 380],
              size: [5, 11],
              drag: 2.2,
              add: true,
            });
            burst(t.x, t.y, 10, {
              kind: "smoke",
              color: "#57534e",
              speed: [40, 130],
              size: [8, 14],
              drag: 2,
              grow: 14,
              life: [0.5, 1],
            });
            const sp = logicalSize * 0.62 * f.speedMul;
            f.vx = -Math.cos(a) * sp;
            f.vy = -Math.sin(a) * sp;
          }
        } else if (trail.length) trail.splice(0, 1);
        if (trail.length > 15) trail.shift();
      },
      under(c) {
        c.globalCompositeOperation = "lighter";
        ribbon(c, trail, f.radius * 2.6, "#b91c1c");
        ribbon(c, trail, f.radius * 1.6, "#f97316");
        ribbon(c, trail, f.radius * 0.7, "#fef08a");
      },
      draw(c, el) {
        if (el > wind + run || done) return;
        const k = clamp(el / wind, 0, 1);
        glow(c, f.x, f.y, f.radius * 2.4 * k, "#f97316", 0.85);
        c.globalCompositeOperation = "lighter";
        for (let i = 0; i < 9; i++) {
          const q = (i / 9) * TAU + el * 12;
          shape(
            c,
            "flame",
            f.x + Math.cos(q) * (f.radius + 5),
            f.y + Math.sin(q) * (f.radius + 5),
            7 * u * k,
            i % 2 ? "#fde047" : "#f97316",
            q + Math.PI / 2,
          );
        }
        if (el > wind)
          crescent(c, f.x, f.y, f.radius + 12 * u, a, 1.2, 20 * u, "#fef08a");
      },
    });
  },

  /* LAPRAS — gelombang pasang menyapu arena */
  surf(f, t, s) {
    const u = unit(),
      L = logicalSize,
      dir = t.x >= f.x ? 1 : -1,
      dur = 1.7;
    let struck = false;
    shout(f, s);
    dim("#031a30", 0.4, dur);
    const front = (el) =>
      dir > 0
        ? -90 * u + (L + 220 * u) * (el / dur)
        : L + 90 * u - (L + 220 * u) * (el / dur);
    const edge = (y, el, off) =>
      front(el) -
      dir * off +
      dir *
        (Math.sin(y / (34 * u) + el * 9) * 13 * u +
          Math.sin(y / (15 * u) - el * 13) * 5 * u);
    const body = (c, el, off, wide, col, a) => {
      c.globalAlpha = a;
      c.fillStyle = col;
      c.beginPath();
      for (let y = -10; y <= L + 10; y += 10) {
        const x = edge(y, el, off);
        y < 0 ? c.moveTo(x, y) : c.lineTo(x, y);
      }
      for (let y = L + 10; y >= -10; y -= 10)
        c.lineTo(edge(y, el, off) - dir * wide * u, y);
      c.closePath();
      c.fill();
    };
    fx(dur, {
      update(dt, el) {
        for (let i = 0; i < 3; i++) {
          const y = rand(0, L);
          emit({
            x: edge(y, el, 0),
            y,
            vx: dir * rand(40, 180),
            vy: rand(-90, 40),
            g: 220,
            kind: rnd(["dot", "drop", "bubble"]),
            face: false,
            color: rnd(["#e0f2fe", "#a5f3fc"]),
            size: rand(2, 4.5) * u,
            life: 0.45,
          });
        }
        if (!struck && (front(el) - t.x) * dir > -t.radius * 0.5) {
          struck = true;
          hit(f, t, skillDmg(f, [10, 13]), {
            label: big(s),
            stun: 0.5,
            area: 400 * u,
            push: dir > 0 ? 0 : Math.PI,
            shake: 11,
          });
          burst(t.x, t.y, 24, {
            kind: "drop",
            colors: ["#ffffff", "#67e8f9"],
            face: true,
            speed: [120, 340],
            size: [3, 6],
            g: 420,
          });
        }
        if (struck && (front(el) - t.x) * dir < 70 * u)
          t.x = keepIn(t.x + dir * L * 0.4 * dt, t.radius);
      },
      draw(c, el) {
        const k = fade(el, dur, 0.1, 0.25);
        body(c, el, 55 * u, 120, "#0c4a6e", 0.45 * k);
        body(c, el, 22 * u, 75, "#0284c7", 0.6 * k);
        body(c, el, 0, 36, "#22d3ee", 0.7 * k);
        body(c, el, -1, 7, "#f0f9ff", 0.95 * k);
        c.fillStyle = "#f0f9ff";
        c.globalAlpha = k;
        for (let i = 0; i < 24; i++) {
          const y = (i * 41 + el * 90) % L;
          c.beginPath();
          c.arc(
            edge(y, el, -4 * u) + Math.sin(i * 9 + el * 14) * 5,
            y,
            (2.5 + (i % 4) * 1.5) * u,
            0,
            TAU,
          );
          c.fill();
        }
      },
    });
  },

  /* MACHAMP — rentetan tinju lalu pukulan pamungkas */
  dynamic_punch(f, t, s) {
    const u = unit(),
      N = 8;
    shout(f, s);
    f.hold = 1.2;
    const from = { x: f.x, y: f.y },
      a0 = aim(f, t);
    const fists = [];
    const fist = (c, x, y, a, size, col) => {
      c.save();
      c.translate(x, y);
      c.rotate(a);
      c.fillStyle = col;
      c.strokeStyle = "#431407";
      c.lineWidth = 1.8;
      c.beginPath();
      c.roundRect(-size, -size * 0.85, size * 1.7, size * 1.7, size * 0.45);
      c.fill();
      c.stroke();
      for (let i = 0; i < 4; i++) {
        c.beginPath();
        c.roundRect(
          size * 0.4,
          -size * 0.85 + i * size * 0.425,
          size * 0.65,
          size * 0.42,
          size * 0.18,
        );
        c.fill();
        c.stroke();
      }
      c.beginPath();
      c.roundRect(-size * 0.4, size * 0.4, size, size * 0.55, size * 0.25);
      c.fill();
      c.stroke();
      c.restore();
    };
    for (let i = 0; i < N; i++)
      fists.push({
        at: 0.2 + i * 0.085,
        a: a0 + (i % 2 ? 1 : -1) * rand(0.3, 1.5),
        done: false,
      });
    const finish = 0.2 + N * 0.085 + 0.16;
    fx(finish + 0.45, {
      update(dt, el) {
        if (el < 0.18) {
          const k = easeOut(el / 0.18);
          f.x = lerp(
            from.x,
            keepIn(t.x - Math.cos(a0) * (f.radius + t.radius), f.radius),
            k,
          );
          f.y = lerp(
            from.y,
            keepIn(t.y - Math.sin(a0) * (f.radius + t.radius), f.radius),
            k,
          );
        }
        if (el > 0.18 && el < finish) t.stunTimer = Math.max(t.stunTimer, 0.06);
        fists.forEach((p, i) => {
          if (p.done || el < p.at + 0.07) return;
          p.done = true;
          if (i % 2)
            hit(f, t, Math.max(1, Math.round(1.7 * f.power)), { shake: 4 });
          const x = t.x - Math.cos(p.a) * t.radius * 0.8,
            y = t.y - Math.sin(p.a) * t.radius * 0.8;
          emit({
            x,
            y,
            kind: "star5",
            color: "#fde047",
            size: 8 * u,
            life: 0.18,
            vr: 6,
          });
          burst(x, y, 5, {
            kind: "spark",
            colors: ["#fbbf24", "#ffffff"],
            speed: [120, 280],
            add: true,
          });
        });
      },
      at: [
        [
          finish,
          () => {
            hit(f, t, skillDmg(f, [6, 8]), {
              label: big(s),
              stun: 0.7,
              push: a0,
              shake: 12,
            });
            flash("#fde68a", 0.55, 0.22);
            ring(t.x, t.y, "#fbbf24", 120 * u, 0.4, 16);
            crack(t.x, t.y, "#fbbf24", 80 * u);
            burst(t.x, t.y, 20, {
              kind: "star5",
              colors: ["#fde047", "#ffffff"],
              speed: [150, 350],
              size: [4, 8],
              drag: 2,
            });
          },
        ],
      ],
      draw(c, el) {
        fists.forEach((p) => {
          const k = (el - p.at) / 0.11;
          if (k < 0 || k > 1.3) return;
          const d = lerp(95, 28, easeOut(k)) * u,
            x = t.x - Math.cos(p.a) * d,
            y = t.y - Math.sin(p.a) * d;
          c.globalAlpha = clamp((1.3 - k) * 2.5, 0, 1);
          glow(c, x, y, 26 * u, "#ea580c", 0.75);
          fist(c, x, y, p.a, 12 * u, "#fb923c");
        });
        const q = el - finish + 0.16;
        if (q > 0 && q < 0.45) {
          const d = lerp(150, 20, easeIn(q / 0.16)) * u,
            x = t.x - Math.cos(a0) * d,
            y = t.y - Math.sin(a0) * d;
          c.globalAlpha = clamp((0.45 - q) * 4, 0, 1);
          glow(c, x, y, 66 * u, "#f97316", 0.95);
          fist(c, x, y, a0, 31 * u, "#fdba74");
          if (q > 0.16) {
            c.globalAlpha *= 0.9;
            c.translate(t.x, t.y);
            c.fillStyle = "#fef9c3";
            starPath(c, 85 * u * easeOut((q - 0.16) / 0.15), 26 * u, 11);
            c.globalCompositeOperation = "lighter";
            c.fill();
          }
        }
      },
    });
  },

  /* METAGROSS — komet baja menghantam */
  meteor_mash(f, t, s) {
    const u = unit(),
      rise = 0.5,
      drop = 0.35;
    const land = { x: t.x, y: t.y },
      trail = [];
    shout(f, s);
    dim("#0b1222", 0.6, 1.4);
    const steel = (c, x, y, r, rot) => {
      c.save();
      c.translate(x, y);
      c.rotate(rot);
      const g = c.createLinearGradient(-r, -r, r, r);
      g.addColorStop(0, "#f8fafc");
      g.addColorStop(0.45, "#94a3b8");
      g.addColorStop(0.55, "#e2e8f0");
      g.addColorStop(1, "#334155");
      c.fillStyle = g;
      starPath(c, r, r * 0.46, 4);
      c.fill();
      c.strokeStyle = "#e0f2fe";
      c.lineWidth = 2;
      c.stroke();
      SHAPES.dot(c, r * 0.22, "#1e293b");
      SHAPES.ring(c, r * 0.22, "#7dd3fc");
      c.restore();
    };
    const pos = { x: f.x, y: f.y };
    fx(1.4, {
      update(dt, el) {
        if (el < rise) {
          pos.x = f.x;
          pos.y = f.y - 80 * u * easeOut(el / rise);
          const a = rand(0, TAU),
            d = 65 * u;
          emit({
            x: pos.x + Math.cos(a) * d,
            y: pos.y + Math.sin(a) * d,
            vx: -Math.cos(a) * d * 3,
            vy: -Math.sin(a) * d * 3,
            kind: "square",
            color: rnd(["#cbd5e1", "#7dd3fc"]),
            size: 2.5 * u,
            life: 0.3,
          });
        } else if (el < rise + drop) {
          if (el < rise + drop * 0.92) {
            land.x = t.x;
            land.y = t.y;
          }
          const k = easeIn((el - rise) / drop);
          pos.x = lerp(f.x, land.x, k);
          pos.y =
            lerp(f.y - 80 * u, land.y, k) - Math.sin(k * Math.PI) * 60 * u;
          trail.push({ x: pos.x, y: pos.y });
        } else if (trail.length) trail.splice(0, 2);
      },
      at: [
        [
          rise + drop,
          () => {
            if (gap(t, land) < t.radius + 40 * u)
              hit(f, t, skillDmg(f, [10, 13]), {
                label: big(s),
                stun: 0.55,
                push: rand(0, TAU),
                shake: 13,
              });
            else triggerShake(9, 0.25);
            flash("#e2e8f0", 0.6, 0.22);
            crack(land.x, land.y, "#bae6fd", 100 * u, 1);
            ring(land.x, land.y, "#e2e8f0", 140 * u, 0.5, 15);
            ring(land.x, land.y, "#38bdf8", 85 * u, 0.35, 9);
            burst(land.x, land.y, 22, {
              kind: "square",
              colors: ["#cbd5e1", "#64748b", "#f8fafc"],
              speed: [130, 360],
              size: [2.5, 5],
              g: 360,
            });
            burst(land.x, land.y, 20, {
              kind: "star",
              colors: ["#bae6fd", "#ffffff"],
              speed: [90, 300],
              size: [3, 7],
              add: true,
            });
          },
        ],
      ],
      draw(c, el) {
        c.save();
        c.globalCompositeOperation = "lighter";
        ribbon(c, trail, 56 * u, "#1d4ed8");
        ribbon(c, trail, 28 * u, "#7dd3fc");
        ribbon(c, trail, 9 * u, "#ffffff");
        c.restore();
        if (el < rise + drop) {
          const r = (14 + 20 * clamp(el / rise, 0, 1)) * u;
          glow(c, pos.x, pos.y, r * 2.4, "#38bdf8", 0.75);
          steel(c, pos.x, pos.y, r, el * el * 14);
        }
      },
    });
  },

  /* LUGIA — pusaran angin berpilin dengan bulu perak */
  aeroblast(f, t, s) {
    const u = unit(),
      charge = 0.5,
      blast = 0.85;
    let ang = aim(f, t);
    const tick = every(0.2);
    let n = 0;
    shout(f, s);
    dim("#0a1433", 0.55, charge + blast);
    const muzzle = () => ({
      x: f.x + Math.cos(ang) * (f.radius + 8 * u),
      y: f.y + Math.sin(ang) * (f.radius + 8 * u),
    });
    fx(charge + blast, {
      update(dt, el) {
        const m = muzzle();
        if (el < charge) {
          if (el < charge * 0.75) ang = aim(f, t);
          if (Math.random() < 0.7) {
            const a = rand(0, TAU),
              d = 70 * u;
            emit({
              x: m.x + Math.cos(a) * d,
              y: m.y + Math.sin(a) * d,
              vx: -Math.cos(a) * d * 2.8,
              vy: -Math.sin(a) * d * 2.8,
              kind: "feather",
              color: rnd(["#ffffff", "#bfdbfe"]),
              size: 4 * u,
              rot: a,
              life: 0.33,
            });
          }
          return;
        }
        ang = track(ang, f, t, 1.6, dt);
        if (Math.random() < 0.55)
          burst(m.x, m.y, 1, {
            kind: "feather",
            colors: ["#ffffff", "#dbeafe", "#818cf8"],
            face: true,
            angle: ang,
            spread: 0.4,
            speed: [230, 430],
            size: [4, 7],
          });
        const p = offLine(f, t, ang);
        if (n < 4 && p.along > 0 && p.off < t.radius + 30 * u && tick(dt)) {
          n++;
          hit(f, t, Math.max(2, Math.round(3 * f.power)), {
            label: n === 4 ? big(s) : "",
            stun: 0.15,
            push: ang,
            shake: 7,
          });
          ring(t.x, t.y, "#dbeafe", 55 * u, 0.3, 8);
        }
      },
      draw(c, el) {
        const m = muzzle();
        if (el < charge) {
          const r = (8 + (22 * el) / charge) * u;
          glow(c, m.x, m.y, r * 2.2, "#818cf8", 0.85);
          c.strokeStyle = "#eef2ff";
          c.lineWidth = 2.5;
          for (let i = 0; i < 4; i++) {
            c.beginPath();
            c.arc(
              m.x,
              m.y,
              r * (1 - i * 0.2),
              el * 16 + i * 1.7,
              el * 16 + i * 1.7 + 3.6,
            );
            c.stroke();
          }
          return;
        }
        const q = el - charge,
          len = Math.min(logicalSize * 1.6, q * logicalSize * 3.5),
          k = fade(q, blast, 0.08, 0.25);
        c.globalAlpha = k;
        beamBody(
          c,
          m.x,
          m.y,
          ang,
          len,
          28 * u,
          ["#4f46e5", "#93c5fd", "#ffffff"],
          q * 40,
          2 * u,
        );
        c.translate(m.x, m.y);
        c.rotate(ang);
        c.globalCompositeOperation = "lighter";
        for (let x = 22 * u; x < len; x += 25 * u) {
          const p = x / (logicalSize * 1.1),
            R = (13 + p * 38) * u;
          const px = x + ((q * 240) % (25 * u));
          c.strokeStyle = Math.round(x / 25) % 2 ? "#bfdbfe" : "#c7d2fe";
          c.lineWidth = 3 * u;
          c.beginPath();
          c.ellipse(
            px,
            0,
            R * 0.34,
            R,
            0.25,
            q * 18 + x / 30,
            q * 18 + x / 30 + 4.4,
          );
          c.stroke();
        }
      },
    });
  },

  /* DARKRAI — kehampaan gelap yang menidurkan lawan */
  dark_void(f, t, s) {
    const u = unit(),
      dur = 2.0,
      open = 0.65;
    const v = { x: t.x, y: t.y };
    let caught = false;
    shout(f, s);
    dim("#000000", 0.7, dur);
    const orbs = [0, 1, 2].map((i) => (i * TAU) / 3);
    const tick = every(0.3);
    let n = 0;
    fx(dur, {
      update(dt, el) {
        if (el < open - 0.04) {
          v.x = t.x;
          v.y = t.y;
        }
        if (caught) {
          t.stunTimer = Math.max(t.stunTimer, 0.06);
          t.x = keepIn(lerp(t.x, v.x, dt * 5), t.radius);
          t.y = keepIn(lerp(t.y, v.y, dt * 5), t.radius);
          if (n < 3 && tick(dt)) {
            n++;
            hit(f, t, Math.max(2, Math.round(2.6 * f.power)), {
              label: n === 3 ? big(s) : "",
              shake: 4,
            });
            emit({
              x: t.x + 18 * u,
              y: t.y - 26 * u,
              vx: 22,
              vy: -38,
              kind: "zzz",
              color: "#c7d2fe",
              size: (5 + n) * u,
              life: 0.9,
            });
          }
        }
        if (el > 0.3 && Math.random() < 0.6)
          emit({
            x: v.x + rand(-60, 60) * u,
            y: v.y + rand(-30, 30) * u,
            vy: -rand(30, 90),
            kind: "smoke",
            color: rnd(["#312e81", "#831843", "#000000"]),
            size: 7 * u,
            grow: 8,
            life: 0.8,
          });
      },
      at: [
        [
          open,
          () => {
            if (gap(t, v) < 55 * u + t.radius) {
              caught = true;
              hit(f, t, skillDmg(f, [4, 5]), { shake: 7 });
            }
            ring(v.x, v.y, "#a5b4fc", 100 * u, 0.5, 10);
          },
        ],
      ],
      under(c, el) {
        const R =
          72 * u * easeOut((el - 0.2) / 0.45) * fade(el, dur, 0.01, 0.35);
        if (R <= 0) return;
        glow(c, v.x, v.y, R * 1.7, "#6d28d9", 0.7);
        c.fillStyle = "#01000a";
        c.beginPath();
        c.arc(v.x, v.y, R, 0, TAU);
        c.fill();
        c.strokeStyle = "#a78bfa";
        c.lineWidth = 2;
        for (let i = 0; i < 4; i++) {
          c.beginPath();
          c.arc(
            v.x,
            v.y,
            R * (1 - i * 0.22),
            -el * (3 + i) + i * 2,
            -el * (3 + i) + i * 2 + 3.3,
          );
          c.stroke();
        }
      },
      draw(c, el) {
        if (el < open) {
          const k = easeIn(el / open);
          orbs.forEach((a) => {
            const sp = Math.sin(k * Math.PI) * 75 * u,
              x = lerp(f.x, v.x, k) + Math.cos(a + el * 9) * sp,
              y = lerp(f.y, v.y, k) + Math.sin(a + el * 9) * sp;
            glow(c, x, y, 28 * u, "#7c3aed", 0.9);
            c.fillStyle = "#05010f";
            c.beginPath();
            c.arc(x, y, 11 * u, 0, TAU);
            c.fill();
            c.strokeStyle = "#f0abfc";
            c.lineWidth = 1.5;
            c.stroke();
          });
          return;
        }
        if (!caught) return;
        c.globalAlpha = fade(el - open, dur - open, 0.1, 0.3);
        for (let i = 0; i < 6; i++) {
          const a = (i * TAU) / 6 + el * 0.8;
          const pts = Array.from({ length: 14 }, (_, j) => {
            const q = j / 13,
              r = 66 * u * (1 - q * 0.75),
              w = a + q * 1.8 + Math.sin(el * 7 + i) * 0.25;
            return { x: v.x + Math.cos(w) * r, y: v.y + Math.sin(w) * r };
          });
          ribbon(c, pts.reverse(), 12 * u, "#14052e");
          stroke(c, pts, "rgba(167,139,250,0.55)", 1.2);
        }
      },
    });
  },

  /* NIDOKING — tanah terbelah dan meletus */
  earth_power(f, t, s) {
    const u = unit(),
      run = 0.55,
      dur = 1.6;
    const from = { x: f.x, y: f.y },
      to = { x: t.x, y: t.y };
    const path = generateZigZagPoints(from.x, from.y, to.x, to.y, 12, 17 * u);
    const spikes = Array.from({ length: 9 }, (_, i) => {
      const a = (i / 9) * TAU,
        d = i ? rand(24, 52) * u : 0;
      return {
        x: to.x + Math.cos(a) * d,
        y: to.y + Math.sin(a) * d * 0.6,
        h: (i ? rand(34, 62) : 85) * u,
        w: (i ? rand(9, 14) : 18) * u,
        lean: Math.cos(a) * (i ? 0.45 : 0),
      };
    }).sort((a, b) => a.y - b.y);
    let erupted = false;
    shout(f, s);
    dim("#1c0f05", 0.55, dur);
    triggerShake(4, run);
    fx(dur, {
      update(dt, el) {
        if (el < run - 0.04) {
          const mx = t.x - to.x,
            my = t.y - to.y;
          to.x = t.x;
          to.y = t.y;
          path.forEach((q, i) => {
            q.x += (mx * i) / (path.length - 1);
            q.y += (my * i) / (path.length - 1);
          });
          spikes.forEach((q) => {
            q.x += mx;
            q.y += my;
          });
        }
        if (el < run) {
          const p = path[Math.min(12, Math.floor((el / run) * 12))];
          burst(p.x, p.y, 2, {
            kind: "rock",
            colors: ["#92400e", "#78716c"],
            angle: -Math.PI / 2,
            spread: 0.9,
            speed: [60, 190],
            size: [2, 5],
            g: 460,
          });
        }
      },
      at: [
        [
          run,
          () => {
            erupted = true;
            if (gap(t, to) < t.radius + 46 * u)
              hit(f, t, skillDmg(f, [11, 13]), {
                label: big(s),
                stun: 0.55,
                area: 90 * u,
                push: rand(0, TAU),
                shake: 12,
              });
            else triggerShake(9, 0.25);
            flash("#fdba74", 0.35, 0.2);
            ring(to.x, to.y, "#f59e0b", 120 * u, 0.45, 14, 0.55);
            burst(to.x, to.y, 22, {
              kind: "rock",
              colors: ["#92400e", "#a16207", "#57534e"],
              angle: -Math.PI / 2,
              spread: 1.3,
              speed: [150, 420],
              size: [3, 8],
              g: 700,
              life: [0.5, 1],
            });
            burst(to.x, to.y, 18, {
              kind: "glow",
              colors: ["#a855f7", "#f59e0b"],
              angle: -Math.PI / 2,
              spread: 1,
              speed: [90, 260],
              size: [4, 9],
              add: true,
            });
          },
        ],
      ],
      under(c, el) {
        const pts = path.slice(
          0,
          Math.max(2, Math.ceil(clamp(el / run, 0, 1) * path.length)),
        );
        c.globalAlpha = fade(el, dur, 0.01, 0.4);
        c.lineCap = "round";
        c.lineJoin = "round";
        stroke(c, pts, "#0a0502", 14 * u);
        stroke(c, pts, "#a855f7", 6 * u);
        stroke(c, pts, "#fde68a", 2 * u);
        const tip = pts[pts.length - 1];
        if (!erupted) glow(c, tip.x, tip.y, 30 * u, "#f59e0b", 0.9);
      },
      draw(c, el) {
        if (!erupted) return;
        const q = el - run,
          rise = easeOut(q / 0.13),
          k = fade(el, dur, 0.01, 0.35);
        c.globalAlpha = k;
        glow(c, to.x, to.y, 95 * u, "#9333ea", 0.65);
        spikes.forEach((p) => {
          const hgt = p.h * rise,
            base = p.y + 20 * u,
            tip = [p.x + p.lean * hgt, base - hgt];
          c.fillStyle = "#a16207";
          polyPath(c, [[p.x - p.w, base], tip, [p.x, base + 4]]);
          c.fill();
          c.fillStyle = "#57300c";
          polyPath(c, [[p.x, base + 4], tip, [p.x + p.w, base]]);
          c.fill();
          c.strokeStyle = "#fcd34d";
          c.lineWidth = 1.4;
          c.beginPath();
          c.moveTo(p.x - p.w, base);
          c.lineTo(tip[0], tip[1]);
          c.stroke();
        });
      },
    });
  },

  /* ================= 20 POKÉMON BARU ================= */

  /* MEW — lawan dikurung gelembung kosmik, diangkat, lalu meletus */
  cosmic_bubble(f, t, s) {
    const u = unit(),
      pop = 1.25;
    let caught = false;
    shout(f, s);
    dim("#1c0b2e", 0.55, 1.75);
    const b = { x: f.x, y: f.y };
    fx(1.75, {
      update(dt, el) {
        const k = easeIn(el / 0.4);
        if (el < 0.4) {
          b.x = lerp(f.x, t.x, k);
          b.y = lerp(f.y, t.y, k);
          return;
        }
        if (el < pop) {
          caught = true;
          b.x = t.x;
          b.y = t.y;
          t.stunTimer = Math.max(t.stunTimer, 0.06);
          t.scale = 1 + 0.18 * Math.sin(((el - 0.4) / (pop - 0.4)) * Math.PI);
          if (Math.random() < 0.5)
            emit({
              x: b.x + rand(-45, 45) * u,
              y: b.y + rand(-45, 45) * u,
              vy: -40,
              kind: "star",
              color: rnd(["#f9a8d4", "#a5f3fc", "#fde68a"]),
              size: 3 * u,
              life: 0.5,
              add: true,
            });
        }
      },
      end() {
        t.scale = 1;
      },
      at: [
        [
          pop,
          () => {
            t.scale = 1;
            hit(f, t, skillDmg(f, s.damage || [11, 13]), {
              label: big(s),
              stun: 0.3,
              push: rand(0, TAU),
              shake: 10,
            });
            flash("#fbcfe8", 0.45, 0.22);
            ring(b.x, b.y, "#f9a8d4", 120 * u, 0.45, 11);
            ring(b.x, b.y, "#a5f3fc", 80 * u, 0.35, 7);
            burst(b.x, b.y, 26, {
              kind: "bubble",
              colors: ["#f9a8d4", "#a5f3fc", "#ddd6fe"],
              speed: [60, 280],
              size: [3, 9],
              drag: 2,
              g: -50,
              life: [0.6, 1.1],
            });
            burst(b.x, b.y, 14, {
              kind: "star",
              color: "#ffffff",
              speed: [100, 300],
              size: [3, 6],
              add: true,
            });
          },
        ],
      ],
      draw(c, el) {
        if (el > pop) return;
        const R =
          (el < 0.4 ? 10 + (36 * el) / 0.4 : 46 + Math.sin(el * 11) * 3) * u;
        glow(c, b.x, b.y, R * 1.8, "#f472b6", 0.55);
        c.lineWidth = 3;
        ["#f9a8d4", "#a5f3fc", "#fde68a"].forEach((col, i) => {
          c.strokeStyle = col;
          c.beginPath();
          c.arc(b.x, b.y, R - i * 2.5, el * 5 + i * 2, el * 5 + i * 2 + 4.2);
          c.stroke();
        });
        shape(c, "bubble", b.x, b.y, R, "#fbcfe8");
        if (caught)
          for (let i = 0; i < 3; i++) {
            const a = el * 6 + (i * TAU) / 3;
            shape(
              c,
              "ring",
              b.x + Math.cos(a) * R * 1.35,
              b.y + Math.sin(a) * R * 0.5,
              6 * u,
              "#f472b6",
            );
          }
      },
    });
  },

  /* GIRATINA — masuk celah dimensi lalu menyergap dari portal */
  shadow_force(f, t, s) {
    const u = unit(),
      out = 0.8,
      from = { x: f.x, y: f.y },
      p = { x: t.x, y: t.y };
    let a = 0;
    shout(f, s);
    dim("#0d0112", 0.7, 1.5);
    f.hold = out + 0.3;
    f.air = out + 0.2;
    const portal = (c, x, y, R, el) => {
      if (R <= 0) return;
      glow(c, x, y, R * 2, "#7e22ce", 0.8);
      c.fillStyle = "#05000a";
      c.beginPath();
      c.ellipse(x, y, R, R * 1.15, 0, 0, TAU);
      c.fill();
      ["#dc2626", "#facc15", "#a855f7"].forEach((col, i) => {
        c.strokeStyle = col;
        c.lineWidth = 3 - i * 0.6;
        c.beginPath();
        c.ellipse(
          x,
          y,
          R * (1 - i * 0.2),
          R * 1.15 * (1 - i * 0.2),
          0,
          el * (6 + i * 2),
          el * (6 + i * 2) + 3.8,
        );
        c.stroke();
      });
    };
    fx(1.5, {
      update(dt, el) {
        if (el < out) {
          f.ghostA = clamp(1 - el / 0.3, 0, 1);
          if (el < out - 0.12) {
            p.x = t.x;
            p.y = t.y;
            a = aim(from, t) + Math.PI * 0.8;
          }
        }
      },
      end() {
        f.ghostA = 1;
      },
      at: [
        [
          out,
          () => {
            f.ghostA = 1;
            f.x = keepIn(
              p.x + Math.cos(a) * (f.radius + t.radius + 4),
              f.radius,
            );
            f.y = keepIn(
              p.y + Math.sin(a) * (f.radius + t.radius + 4),
              f.radius,
            );
            if (gap(t, p) < t.radius + 55 * u)
              hit(f, t, skillDmg(f, s.damage || [11, 14]), {
                label: big(s),
                stun: 0.45,
                push: a + Math.PI,
                shake: 11,
              });
            flash("#d8b4fe", 0.4, 0.2);
            ring(p.x, p.y, "#dc2626", 100 * u, 0.4, 11);
            burst(p.x, p.y, 28, {
              kind: "shard",
              colors: ["#a855f7", "#dc2626", "#facc15"],
              face: true,
              speed: [130, 400],
              size: [3, 7],
              add: true,
            });
          },
        ],
      ],
      under(c, el) {
        portal(c, from.x, from.y, 44 * u * fade(el, 0.65, 0.15, 0.2), el);
        portal(c, p.x, p.y, 58 * u * fade(el - 0.4, 0.8, 0.2, 0.3), el);
      },
      draw(c, el) {
        if (el < out - 0.2) return;
        const q = el - out + 0.2;
        c.globalAlpha = fade(q, 0.75, 0.05, 0.3);
        for (let i = 0; i < 6; i++) {
          const base = (i * TAU) / 6 + 0.4,
            L = 85 * u * easeOut(q / 0.2);
          const pts = Array.from({ length: 12 }, (_, j) => {
            const v = j / 11,
              w = base + Math.sin(v * 5 + el * 12 + i) * 0.35;
            return {
              x: p.x + Math.cos(w) * L * v,
              y: p.y + Math.sin(w) * L * v,
            };
          });
          ribbon(c, pts.slice().reverse(), 13 * u, "#1a0525");
          const tip = pts[pts.length - 1];
          shape(
            c,
            "shard",
            tip.x,
            tip.y,
            6 * u,
            i % 2 ? "#dc2626" : "#facc15",
            Math.atan2(tip.y - p.y, tip.x - p.x),
          );
        }
      },
    });
  },

  /* KYOGRE — hujan sinar biru berputar */
  origin_pulse(f, t, s) {
    const u = unit(),
      N = 9,
      dur = 1.9;
    shout(f, s);
    dim("#01122e", 0.65, dur);
    let n = 0;
    const beams = Array.from({ length: N }, (_, i) => ({
      at: 0.35 + i * 0.1,
      a: i * 2.4,
      d: i % 3 === 0 ? 0 : (30 + i * 6) * u,
      x: 0,
      y: 0,
      on: false,
    }));
    fx(dur, {
      update(dt, el) {
        beams.forEach((b, i) => {
          if (!b.on) {
            b.x = keepIn(t.x + Math.cos(b.a) * b.d, 18);
            b.y = keepIn(t.y + Math.sin(b.a) * b.d, 18);
          }
          if (!b.on && el >= b.at) {
            b.on = true;
            ring(b.x, b.y, "#7dd3fc", 42 * u, 0.3, 7, 0.55);
            burst(b.x, b.y, 8, {
              kind: "drop",
              colors: ["#e0f2fe", "#38bdf8"],
              face: true,
              angle: -Math.PI / 2,
              spread: 1.2,
              speed: [120, 320],
              size: [2, 4],
              g: 600,
            });
            triggerShake(4, 0.12);
            if (i % 3 === 0 && gap(t, b) < t.radius + 30 * u) {
              n++;
              hit(f, t, Math.max(2, Math.round(4 * f.power)), {
                label: n === 3 ? big(s) : "",
                stun: 0.15,
                area: 70 * u,
              });
            }
          }
        });
      },
      under(c, el) {
        beams.forEach((b) => {
          if (el > b.at - 0.3 && el < b.at + 0.3)
            glow(c, b.x, b.y, 30 * u, "#0ea5e9", 0.9);
        });
      },
      draw(c, el) {
        glow(c, f.x, f.y, f.radius * 2.6, "#38bdf8", 0.5 * fade(el, dur));
        c.globalCompositeOperation = "lighter";
        c.lineCap = "round";
        beams.forEach((b) => {
          const q = el - b.at + 0.08;
          if (q < 0 || q > 0.42) return;
          const k = q < 0.08 ? q / 0.08 : 1,
            w = 20 * u * (1 - clamp((q - 0.08) / 0.34, 0, 1));
          const sx = b.x - 60 * u,
            sy = -30,
            ex = lerp(sx, b.x, k),
            ey = lerp(sy, b.y, k);
          [
            [1.8, "#1d4ed8"],
            [1, "#38bdf8"],
            [0.4, "#f0f9ff"],
          ].forEach(([m, col]) => {
            c.strokeStyle = col;
            c.lineWidth = w * m + 1;
            c.beginPath();
            c.moveTo(sx, sy);
            c.lineTo(ex, ey);
            c.stroke();
          });
        });
      },
    });
  },

  /* GROUDON — deretan bilah batu merah menembus tanah */
  precipice_blades(f, t, s) {
    const u = unit(),
      N = 8,
      dur = 1.5;
    const a = aim(f, t),
      blades = [];
    let struck = false;
    shout(f, s);
    dim("#2b0703", 0.55, dur);
    fx(dur, {
      update(dt, el) {
        const next = blades.length;
        if (next < N && el >= 0.3 + next * 0.065) {
          const q = (next + 1) / (N - 1),
            d = Math.max(60 * u, gap(f, t)) * q;
          const dir = aim(f, t);
          const p = {
            x: keepIn(f.x + Math.cos(dir) * d, 14),
            y: keepIn(f.y + Math.sin(dir) * d, 14),
            born: el,
            h: (40 + next * 9) * u,
            side: next % 2 ? 1 : -1,
          };
          blades.push(p);
          triggerShake(5, 0.12);
          burst(p.x, p.y, 7, {
            kind: "rock",
            colors: ["#7c2d12", "#b91c1c"],
            angle: -Math.PI / 2,
            spread: 1.1,
            speed: [90, 240],
            size: [2, 6],
            g: 560,
          });
          if (!struck && gap(t, p) < t.radius + 24 * u) {
            struck = true;
            hit(f, t, skillDmg(f, s.damage || [11, 14]), {
              label: big(s),
              stun: 0.5,
              push: a,
              shake: 10,
              area: 70 * u,
            });
            flash("#fb923c", 0.35, 0.18);
          }
        }
      },
      under(c, el) {
        blades.forEach((p) => {
          c.globalAlpha = fade(el, dur, 0.01, 0.35);
          glow(c, p.x, p.y, 34 * u, "#f97316", 0.8);
        });
      },
      draw(c, el) {
        c.globalAlpha = fade(el, dur, 0.01, 0.3);
        blades.forEach((p) => {
          const h = p.h * easeOut((el - p.born) / 0.12),
            w = 15 * u,
            base = p.y + 14 * u;
          const tip = [p.x + p.side * w * 0.5, base - h];
          c.fillStyle = "#dc2626";
          polyPath(c, [
            [p.x - w, base],
            [p.x - w * 0.55, base - h * 0.55],
            tip,
            [p.x, base + 5],
          ]);
          c.fill();
          c.fillStyle = "#7f1d1d";
          polyPath(c, [
            [p.x, base + 5],
            tip,
            [p.x + w * 0.8, base - h * 0.4],
            [p.x + w, base],
          ]);
          c.fill();
          c.strokeStyle = "#fdba74";
          c.lineWidth = 1.5;
          c.beginPath();
          c.moveTo(p.x - w * 0.55, base - h * 0.55);
          c.lineTo(tip[0], tip[1]);
          c.lineTo(p.x, base + 5);
          c.stroke();
        });
      },
    });
  },

  /* ZAPDOS — kurungan listrik heksagonal */
  thunder_cage(f, t, s) {
    const u = unit(),
      close = 0.4,
      dur = 1.75;
    const p = { x: t.x, y: t.y };
    let n = 0;
    shout(f, s);
    dim("#120f02", 0.55, dur);
    const tick = every(0.28),
      jag = every(0.06);
    let walls = [];
    const corners = (el) =>
      Array.from({ length: 6 }, (_, i) => {
        const R = lerp(120, 48, easeOut(el / close)) * u,
          a = (i * TAU) / 6 + el * 1.8;
        return { x: p.x + Math.cos(a) * R, y: p.y + Math.sin(a) * R };
      });
    fx(dur, {
      update(dt, el) {
        if (el < close * 0.8) {
          p.x = t.x;
          p.y = t.y;
        }
        if (jag(dt)) {
          const C = corners(el);
          walls = C.map((q, i) =>
            generateZigZagPoints(
              q.x,
              q.y,
              C[(i + 1) % 6].x,
              C[(i + 1) % 6].y,
              5,
              7 * u,
            ),
          );
        }
        if (el > close && el < dur - 0.2 && gap(t, p) < 70 * u) {
          t.x = lerp(t.x, p.x, dt * 6);
          t.y = lerp(t.y, p.y, dt * 6);
          t.stunTimer = Math.max(t.stunTimer, 0.06);
          if (n < 4 && tick(dt)) {
            n++;
            hit(f, t, Math.max(2, Math.round(3 * f.power)), {
              label: n === 4 ? big(s) : "",
              shake: 5,
            });
            burst(t.x, t.y, 8, {
              kind: "spark",
              colors: ["#fde047", "#ffffff"],
              speed: [120, 300],
              add: true,
            });
          }
        }
      },
      draw(c, el) {
        c.globalAlpha = fade(el, dur, 0.1, 0.2);
        const C = corners(el);
        walls.forEach((w) => lightning(c, w, "#facc15", 3 * u));
        C.forEach((q) => {
          glow(c, q.x, q.y, 20 * u, "#fde047", 1);
          shape(c, "dot", q.x, q.y, 4 * u, "#ffffff");
        });
        if (el > close)
          for (let i = 0; i < 6; i += 2) {
            const q = C[(i + Math.floor(el * 14)) % 6];
            lightning(
              c,
              generateZigZagPoints(q.x, q.y, t.x, t.y, 5, 9 * u),
              "#fde047",
              1.6 * u,
            );
          }
      },
    });
  },

  /* ARTICUNO — sinar es yang meninggalkan jejak kristal */
  ice_beam(f, t, s) {
    const u = unit(),
      charge = 0.5,
      blast = 0.65;
    let ang = aim(f, t),
      struck = false;
    const crystals = [];
    const grow = every(0.045);
    shout(f, s);
    dim("#04202e", 0.55, charge + blast + 0.4);
    const muzzle = () => ({
      x: f.x + Math.cos(ang) * (f.radius + 8 * u),
      y: f.y + Math.sin(ang) * (f.radius + 8 * u),
    });
    fx(charge + blast + 0.45, {
      update(dt, el) {
        const m = muzzle();
        if (el < charge) {
          ang = aim(f, t);
          const a = rand(0, TAU),
            d = 60 * u;
          emit({
            x: m.x + Math.cos(a) * d,
            y: m.y + Math.sin(a) * d,
            vx: -Math.cos(a) * d * 3,
            vy: -Math.sin(a) * d * 3,
            kind: "shard",
            face: true,
            rot: a,
            color: "#cffafe",
            size: 3 * u,
            life: 0.3,
          });
          return;
        }
        if (el > charge + blast) return;
        ang = track(ang, f, t, 1.2, dt);
        if (grow(dt) && crystals.length < 14) {
          const d = (crystals.length + 1) * 30 * u,
            side = crystals.length % 2 ? 1 : -1;
          crystals.push({
            x: m.x + Math.cos(ang) * d - Math.sin(ang) * side * 14 * u,
            y: m.y + Math.sin(ang) * d + Math.cos(ang) * side * 14 * u,
            a: ang + side * 1.1,
            born: el,
          });
        }
        const p = offLine(f, t, ang);
        if (
          !struck &&
          el > charge + 0.1 &&
          p.along > 0 &&
          p.off < t.radius + 18 * u
        ) {
          struck = true;
          hit(f, t, skillDmg(f, s.damage || [10, 13]), {
            label: big(s),
            stun: 0.8,
            shake: 8,
          });
          burst(t.x, t.y, 22, {
            kind: "shard",
            colors: ["#ffffff", "#67e8f9"],
            face: true,
            speed: [100, 300],
            size: [3, 6],
            g: 200,
          });
        }
      },
      draw(c, el) {
        const m = muzzle();
        c.globalAlpha = fade(el, charge + blast + 0.45, 0.01, 0.3);
        crystals.forEach((q) => {
          const k = easeOut((el - q.born) / 0.12);
          shape(c, "shard", q.x, q.y, 9 * u * k, "#a5f3fc", q.a);
        });
        if (struck) {
          glow(c, t.x, t.y, t.radius * 2.2, "#67e8f9", 0.6);
          for (let i = 0; i < 6; i++)
            shape(
              c,
              "shard",
              t.x + Math.cos((i * TAU) / 6) * t.radius,
              t.y + Math.sin((i * TAU) / 6) * t.radius,
              9 * u,
              "#cffafe",
              (i * TAU) / 6,
            );
        }
        if (el < charge) {
          const r = (5 + (15 * el) / charge) * u;
          glow(c, m.x, m.y, r * 2.5, "#67e8f9", 1);
          shape(c, "star", m.x, m.y, r * 0.8, "#ffffff", el * 7);
          return;
        }
        if (el > charge + blast) return;
        const q = el - charge;
        beamBody(
          c,
          m.x,
          m.y,
          ang,
          Math.min(logicalSize * 1.6, q * logicalSize * 4),
          28 * u * fade(q, blast, 0.06, 0.2),
          ["#0891b2", "#67e8f9", "#ffffff"],
          q * 40,
          1.5 * u,
        );
      },
    });
  },

  /* MOLTRES — membentangkan sayap api lalu menukik */
  sky_attack(f, t, s) {
    const u = unit(),
      spread = 0.55,
      dive = 0.4;
    const from = { x: f.x, y: f.y },
      trail = [];
    let a = aim(f, t),
      done = false;
    shout(f, s);
    dim("#260a02", 0.55, 1.4);
    f.hold = spread + dive;
    f.air = spread + dive;
    const wing = (c, d, open, el) => {
      for (let i = 0; i < 8; i++) {
        const w = -0.15 - i * 0.19,
          L = (92 - i * 7) * u * open,
          flap = Math.sin(el * 13) * 0.12;
        const ang = d > 0 ? w + flap : Math.PI - w - flap;
        c.save();
        c.translate(f.x + d * f.radius * 0.7, f.y);
        c.rotate(ang);
        [
          ["#dc2626", 1],
          ["#f97316", 0.72],
          ["#fef08a", 0.42],
        ].forEach(([col, m]) => {
          c.fillStyle = col;
          c.beginPath();
          c.moveTo(0, 0);
          c.quadraticCurveTo(L * m * 0.55, -13 * u * m, L * m, 0);
          c.quadraticCurveTo(L * m * 0.55, 9 * u * m, 0, 0);
          c.fill();
        });
        c.restore();
      }
    };
    fx(1.4, {
      update(dt, el) {
        if (el < spread) {
          a = aim(f, t);
          if (Math.random() < 0.8)
            emit({
              x: f.x + rand(-80, 80) * u,
              y: f.y + rand(-40, 20) * u,
              vy: -rand(40, 130),
              kind: "feather",
              color: rnd(["#fb923c", "#fde047", "#ef4444"]),
              size: 4 * u,
              rot: rand(0, TAU),
              vr: 4,
              life: 0.6,
              add: true,
            });
        } else if (el < spread + dive && !done) {
          a = track(a, f, t, 5, dt);
          f.x = keepIn(f.x + Math.cos(a) * logicalSize * 1.8 * dt, f.radius);
          f.y = keepIn(f.y + Math.sin(a) * logicalSize * 1.8 * dt, f.radius);
          trail.push({ x: f.x, y: f.y });
          burst(f.x, f.y, 4, {
            kind: "flame",
            colors: ["#fde047", "#fb923c", "#dc2626"],
            speed: [40, 160],
            size: [4, 9],
            add: true,
            life: [0.25, 0.5],
          });
          if (gap(f, t) < f.radius + t.radius + 10) {
            done = true;
            hit(f, t, skillDmg(f, s.damage || [11, 14]), {
              label: big(s),
              stun: 0.45,
              push: a,
              shake: 12,
            });
            flash("#fed7aa", 0.5, 0.22);
            ring(t.x, t.y, "#fde047", 140 * u, 0.45, 14);
            burst(t.x, t.y, 30, {
              kind: "feather",
              colors: ["#fde047", "#fb923c", "#ef4444"],
              face: true,
              speed: [140, 420],
              size: [4, 8],
              drag: 1.5,
              add: true,
            });
          }
        } else if (trail.length) trail.shift();
        if (trail.length > 14) trail.shift();
      },
      under(c) {
        c.globalCompositeOperation = "lighter";
        ribbon(c, trail, f.radius * 3, "#dc2626");
        ribbon(c, trail, f.radius * 1.4, "#fde047");
      },
      draw(c, el) {
        if (el > spread + dive || done) return;
        const open =
          easeOut(el / 0.35) *
          (el < spread ? 1 : 1 - 0.35 * clamp((el - spread) / 0.2, 0, 1));
        glow(c, f.x, f.y, 110 * u * open, "#ea580c", 0.7);
        c.globalAlpha = 0.95;
        wing(c, 1, open, el);
        wing(c, -1, open, el);
      },
    });
  },

  /* NINETALES — sembilan api arwah mengelilingi lalu menyerbu */
  will_o_wisp(f, t, s) {
    const u = unit(),
      N = 9,
      dur = 2.0;
    let n = 0;
    shout(f, s);
    dim("#0b0724", 0.65, dur);
    const w = Array.from({ length: N }, (_, i) => ({
      i,
      at: 0.85 + i * 0.075,
      done: false,
      x: f.x,
      y: f.y,
      trail: [],
    }));
    fx(dur, {
      update(dt, el) {
        w.forEach((p) => {
          if (p.done) return;
          const a = (p.i * TAU) / N + el * 3.2,
            R = (48 + Math.sin(el * 5 + p.i) * 6) * u * easeOut(el / 0.45);
          const ox = f.x + Math.cos(a) * R,
            oy = f.y + Math.sin(a) * R * 0.8;
          const k = easeIn((el - p.at) / 0.32);
          p.x = lerp(ox, t.x, k);
          p.y =
            lerp(oy, t.y, k) -
            Math.sin(k * Math.PI) * 55 * u * (p.i % 2 ? 1 : -1);
          p.trail.push({ x: p.x, y: p.y });
          if (p.trail.length > 8) p.trail.shift();
          if (k >= 1) {
            p.done = true;
            n++;
            burst(p.x, p.y, 7, {
              kind: "flame",
              colors: ["#93c5fd", "#c4b5fd", "#fb923c"],
              speed: [40, 150],
              size: [3, 7],
              add: true,
            });
            if (n % 2)
              hit(f, t, Math.max(1, Math.round(2.4 * f.power)), {
                label: n === N ? big(s) : "",
                stun: 0.14,
                shake: 4,
              });
          }
        });
      },
      draw(c, el) {
        w.forEach((p) => {
          if (p.done) return;
          const col =
            p.i % 3 === 0 ? "#fb923c" : p.i % 3 === 1 ? "#60a5fa" : "#a78bfa";
          c.save();
          c.globalCompositeOperation = "lighter";
          c.globalAlpha = 0.75;
          ribbon(c, p.trail, 13 * u, col);
          c.restore();
          glow(c, p.x, p.y, 20 * u, col, 1);
          shape(c, "flame", p.x, p.y, (6 + Math.sin(el * 20 + p.i)) * u, col);
          shape(c, "flame", p.x, p.y + 2, 3 * u, "#ffffff");
        });
      },
    });
  },

  /* STEELIX — ekor baja bersegmen menyabet */
  iron_tail(f, t, s) {
    const u = unit(),
      dur = 1.1;
    let base = aim(f, t),
      struck = false;
    shout(f, s);
    dim("#0e131c", 0.4, dur);
    f.hold = 0.8;
    const chain = (el) => {
      const swing = base - 1.9 + 3.1 * easeIn(clamp((el - 0.25) / 0.38, 0, 1));
      const L =
        Math.min(logicalSize * 0.75, Math.max(gap(f, t), 90 * u)) *
        easeOut(el / 0.25);
      return Array.from({ length: 9 }, (_, i) => {
        const q = (i + 1) / 9,
          a =
            swing -
            (1 - q) *
              0.35 *
              Math.sin(clamp((el - 0.25) / 0.38, 0, 1) * Math.PI);
        return {
          x: f.x + Math.cos(a) * (f.radius + L * q),
          y: f.y + Math.sin(a) * (f.radius + L * q),
          a,
        };
      });
    };
    fx(dur, {
      update(dt, el) {
        if (el < 0.22) base = aim(f, t);
        if (el > 0.3 && el < 0.7 && !struck) {
          const hitSeg = chain(el).find((p) => gap(p, t) < t.radius + 16 * u);
          if (hitSeg) {
            struck = true;
            hit(f, t, skillDmg(f, s.damage || [11, 14]), {
              label: big(s),
              stun: 0.45,
              push: base + 1.4,
              shake: 12,
            });
            flash("#e2e8f0", 0.4, 0.18);
            ring(t.x, t.y, "#e2e8f0", 95 * u, 0.4, 12);
            burst(t.x, t.y, 24, {
              kind: "spark",
              colors: ["#f8fafc", "#fbbf24"],
              speed: [160, 440],
              size: [3, 6],
              add: true,
            });
          }
        }
      },
      draw(c, el) {
        c.globalAlpha = fade(el, dur, 0.05, 0.3);
        const P = chain(el);
        if (el > 0.3 && el < 0.7) {
          c.save();
          c.globalAlpha *= 0.5;
          crescent(
            c,
            f.x,
            f.y,
            gap(f, P[8]) - 12 * u,
            P[8].a - 0.55,
            0.5,
            18 * u,
            "#cbd5e1",
          );
          c.restore();
        }
        P.forEach((p, i) => {
          const r = (9 + i * 1.25) * u;
          c.save();
          c.translate(p.x, p.y);
          c.rotate(p.a);
          const g = c.createLinearGradient(0, -r, 0, r);
          g.addColorStop(0, "#f8fafc");
          g.addColorStop(0.5, "#94a3b8");
          g.addColorStop(1, "#334155");
          c.fillStyle = g;
          c.strokeStyle = "#0f172a";
          c.lineWidth = 1.5;
          polyPath(c, [
            [-r, -r * 0.7],
            [r * 0.4, -r],
            [r, 0],
            [r * 0.4, r],
            [-r, r * 0.7],
          ]);
          c.fill();
          c.stroke();
          if (i === 8) {
            c.fillStyle = "#e2e8f0";
            polyPath(c, [
              [r * 0.6, -r * 0.7],
              [r * 2.6, 0],
              [r * 0.6, r * 0.7],
            ]);
            c.fill();
            c.stroke();
          }
          c.restore();
        });
      },
    });
  },

  /* HERACROSS — menyeruduk dengan tanduk raksasa */
  megahorn(f, t, s) {
    const u = unit(),
      wind = 0.4,
      from = { x: f.x, y: f.y };
    let a = aim(f, t),
      done = false;
    const trail = [];
    shout(f, s);
    dim("#0b1a06", 0.4, 1.2);
    f.hold = 0.95;
    f.air = 0.8;
    fx(1.2, {
      update(dt, el) {
        if (el < wind) {
          a = aim(f, t);
          const back = Math.sin((el / wind) * Math.PI * 0.5) * 22 * u;
          f.x = keepIn(from.x - Math.cos(a) * back, f.radius);
          f.y = keepIn(from.y - Math.sin(a) * back, f.radius);
        } else if (el < 0.85 && !done) {
          a = track(a, f, t, 4, dt);
          f.x = keepIn(f.x + Math.cos(a) * logicalSize * 1.9 * dt, f.radius);
          f.y = keepIn(f.y + Math.sin(a) * logicalSize * 1.9 * dt, f.radius);
          trail.push({ x: f.x, y: f.y });
          if (gap(f, t) < f.radius + t.radius + 34 * u) {
            done = true;
            hit(f, t, skillDmg(f, s.damage || [11, 14]), {
              label: big(s),
              stun: 0.45,
              push: a,
              shake: 12,
            });
            flash("#d9f99d", 0.45, 0.2);
            ring(t.x, t.y, "#a3e635", 115 * u, 0.4, 14);
            burst(t.x, t.y, 24, {
              kind: "shard",
              colors: ["#a3e635", "#fef08a", "#ffffff"],
              face: true,
              angle: a,
              spread: 1.1,
              speed: [180, 460],
              size: [3, 7],
              add: true,
            });
          }
        } else if (trail.length) trail.shift();
        if (trail.length > 10) trail.shift();
      },
      under(c) {
        c.globalAlpha = 0.6;
        ribbon(c, trail, f.radius * 2, "#65a30d");
      },
      draw(c, el) {
        if (el > 0.95) return;
        c.globalAlpha = fade(el, 0.95, 0.08, 0.2);
        const k = easeOut(el / 0.3);
        glow(c, f.x, f.y, f.radius * 2.2, "#84cc16", 0.5);
        c.translate(f.x, f.y);
        c.rotate(a);
        const r = f.radius,
          L = 62 * u * k;
        c.fillStyle = "#1e3a8a";
        c.strokeStyle = "#bfdbfe";
        c.lineWidth = 2;
        c.beginPath();
        c.moveTo(r * 0.8, -11 * u);
        c.quadraticCurveTo(r + L * 0.6, -13 * u, r + L, -22 * u);
        c.lineTo(r + L * 0.86, -6 * u);
        c.lineTo(r + L * 1.15, 0);
        c.lineTo(r + L * 0.86, 6 * u);
        c.lineTo(r + L, 22 * u);
        c.quadraticCurveTo(r + L * 0.6, 13 * u, r * 0.8, 11 * u);
        c.closePath();
        c.fill();
        c.stroke();
        c.globalCompositeOperation = "lighter";
        if (el > wind) {
          crescent(c, r + L * 0.5, 0, 26 * u, 0, 1.1, 14 * u, "#a3e635");
          for (let i = -2; i <= 2; i++) {
            c.strokeStyle = "rgba(217,249,157,0.7)";
            c.lineWidth = 2;
            c.beginPath();
            c.moveTo(-r - 10, i * 11 * u);
            c.lineTo(-r - 55 * u - Math.abs(i) * -8, i * 11 * u);
            c.stroke();
          }
        }
      },
    });
  },

  /* ABSOL — tiga sabit kegelapan melayang seperti bumerang */
  night_slash(f, t, s) {
    const u = unit();
    let n = 0;
    shout(f, s);
    dim("#08030f", 0.6, 1.5);
    const blade = (c, m, r) => {
      c.save();
      c.globalAlpha = 0.6;
      ribbon(c, m.trail, r * 1.1, "#7f1d1d");
      c.restore();
      glow(c, m.x, m.y, r * 2, "#e11d48", 0.5);
      c.translate(m.x, m.y);
      c.rotate(m.age * 21);
      crescent(c, 0, 0, r * 0.55, 0, 1.9, r * 0.75, "#0b0412");
      c.strokeStyle = "#fb7185";
      c.lineWidth = 2;
      c.stroke();
      crescent(c, 0, 0, r * 0.72, 0, 1.3, r * 0.2, "#fecdd3");
    };
    [-1, 0, 1].forEach((side, i) =>
      fx(0.2 + i * 0.16, {
        end() {
          missile(f, t, {
            angle: aim(f, t) + side * 1.25 + (side ? 0 : 0.35),
            speed: 0.95,
            homing: 4.2,
            r: 20,
            trail: 12,
            bounces: 1,
            onHit: (m) => {
              n++;
              hit(f, t, Math.max(2, Math.round((n === 3 ? 5 : 4) * f.power)), {
                label: n === 3 ? big(s) : "",
                stun: 0.2,
                shake: 7,
              });
              fx(0.3, {
                draw(c, q) {
                  c.globalAlpha = 1 - q / 0.3;
                  c.lineCap = "round";
                  const k = 55 * u,
                    dx = Math.cos(m.a + 1.3) * k,
                    dy = Math.sin(m.a + 1.3) * k;
                  stroke(
                    c,
                    [
                      { x: t.x - dx, y: t.y - dy },
                      { x: t.x + dx, y: t.y + dy },
                    ],
                    "#0b0412",
                    10,
                  );
                  stroke(
                    c,
                    [
                      { x: t.x - dx, y: t.y - dy },
                      { x: t.x + dx, y: t.y + dy },
                    ],
                    "#fecdd3",
                    3,
                  );
                },
              });
              burst(m.x, m.y, 12, {
                kind: "spark",
                colors: ["#fb7185", "#ffffff"],
                speed: [120, 320],
                add: true,
              });
            },
            draw: (c, m) => blade(c, m, 22 * u),
          });
        },
      }),
    );
  },

  /* GALLADE — pedang cahaya raksasa jatuh lalu menebas */
  sacred_sword(f, t, s) {
    const u = unit(),
      fall = 0.65,
      p = { x: t.x, y: t.y };
    let landed = false;
    shout(f, s);
    dim("#03211c", 0.6, 1.5);
    const sword = (c, x, y, k) => {
      c.save();
      c.translate(x, y);
      c.scale(k, k);
      glow(c, 0, -60 * u, 80 * u, "#5eead4", 0.7);
      const g = c.createLinearGradient(-14 * u, 0, 14 * u, 0);
      g.addColorStop(0, "#2dd4bf");
      g.addColorStop(0.5, "#ffffff");
      g.addColorStop(1, "#14b8a6");
      c.fillStyle = g;
      polyPath(c, [
        [0, 0],
        [-13 * u, -26 * u],
        [-11 * u, -118 * u],
        [11 * u, -118 * u],
        [13 * u, -26 * u],
      ]);
      c.fill();
      c.strokeStyle = "#f0fdfa";
      c.lineWidth = 2;
      c.stroke();
      c.fillStyle = "#fbbf24";
      polyPath(c, [
        [-36 * u, -116 * u],
        [0, -130 * u],
        [36 * u, -116 * u],
        [0, -122 * u],
      ]);
      c.fill();
      c.fillRect(-5 * u, -158 * u, 10 * u, 34 * u);
      shape(c, "dot", 0, -163 * u, 8 * u, "#f43f5e");
      c.restore();
    };
    fx(1.5, {
      update(dt, el) {
        if (el < fall - 0.04) {
          p.x = t.x;
          p.y = t.y;
        }
      },
      at: [
        [
          fall,
          () => {
            landed = true;
            if (gap(t, p) < t.radius + 34 * u)
              hit(f, t, skillDmg(f, s.damage || [11, 14]), {
                label: big(s),
                stun: 0.6,
                push: rand(0, TAU),
                shake: 12,
              });
            else triggerShake(8, 0.2);
            flash("#ccfbf1", 0.55, 0.22);
            crack(p.x, p.y, "#5eead4", 95 * u);
            ring(p.x, p.y, "#99f6e4", 125 * u, 0.45, 13, 0.6);
            burst(p.x, p.y, 28, {
              kind: "star",
              colors: ["#ccfbf1", "#5eead4", "#fde68a"],
              speed: [110, 360],
              size: [3, 7],
              add: true,
            });
          },
        ],
      ],
      draw(c, el) {
        if (!landed) {
          const k = el / fall;
          c.globalAlpha = clamp(k * 4, 0, 1);
          sword(
            c,
            p.x,
            p.y -
              (el < 0.4
                ? 90 * u
                : 90 * u * (1 - easeIn((el - 0.4) / (fall - 0.4)))),
            0.6 + 0.4 * easeOut(el / 0.35),
          );
          return;
        }
        c.globalAlpha = fade(el - fall, 1.5 - fall, 0.01, 0.35);
        sword(c, p.x, p.y + 10 * u, 1);
        const q = el - fall;
        if (q < 0.3) {
          c.globalCompositeOperation = "lighter";
          c.globalAlpha = 1 - q / 0.3;
          crescent(
            c,
            p.x,
            p.y,
            60 * u,
            -Math.PI / 2 + q * 14,
            1.6,
            20 * u,
            "#5eead4",
          );
          crescent(
            c,
            p.x,
            p.y,
            60 * u,
            Math.PI / 2 + q * 14,
            1.6,
            20 * u,
            "#fef9c3",
          );
        }
      },
    });
  },

  /* LEAFEON — badai daun berpusar menuju lawan */
  leaf_storm(f, t, s) {
    const u = unit(),
      go = 0.35,
      travel = 0.7,
      dur = 1.9;
    const p = { x: f.x, y: f.y };
    let n = 0;
    shout(f, s);
    dim("#06210c", 0.5, dur);
    const leaves = Array.from({ length: 60 }, (_, i) => ({
      a: rand(0, TAU),
      r: rand(10, 62),
      w: rand(7, 13),
      s: rand(3.5, 7),
      col: rnd(["#4ade80", "#22c55e", "#a3e635", "#bbf7d0"]),
    }));
    const tick = every(0.2);
    fx(dur, {
      update(dt, el) {
        const k = clamp((el - go) / travel, 0, 1);
        if (el < go) {
          p.x = f.x;
          p.y = f.y;
        } else if (k < 1) {
          p.x = lerp(f.x, t.x, easeIn(k));
          p.y = lerp(f.y, t.y, easeIn(k));
        } else {
          p.x = lerp(p.x, t.x, dt * 4);
          p.y = lerp(p.y, t.y, dt * 4);
        }
        if (el > go + travel * 0.7 && n < 5 && gap(p, t) < t.radius + 30 * u) {
          t.stunTimer = Math.max(t.stunTimer, 0.06);
          if (tick(dt)) {
            n++;
            hit(f, t, Math.max(2, Math.round(2.6 * f.power)), {
              label: n === 5 ? big(s) : "",
              shake: 4,
              area: n === 5 ? 80 * u : 0,
            });
          }
        }
      },
      draw(c, el) {
        const k = fade(el, dur, 0.15, 0.4),
          grow =
            0.55 +
            0.45 * clamp((el - go) / travel, 0, 1) +
            (el > dur - 0.4 ? (el - dur + 0.4) * 2.5 : 0);
        c.globalAlpha = k;
        glow(c, p.x, p.y, 85 * u * grow, "#22c55e", 0.55);
        c.strokeStyle = "rgba(187,247,208,0.65)";
        c.lineWidth = 2.5;
        for (let i = 0; i < 4; i++) {
          c.beginPath();
          c.arc(
            p.x,
            p.y,
            (18 + i * 14) * u * grow,
            el * (13 - i) + i * 2,
            el * (13 - i) + i * 2 + 2.4,
          );
          c.stroke();
        }
        leaves.forEach((L) => {
          const a = L.a + el * L.w,
            r = L.r * u * grow;
          shape(
            c,
            "leaf",
            p.x + Math.cos(a) * r,
            p.y + Math.sin(a) * r * 0.85,
            L.s * u,
            L.col,
            a + Math.PI / 2,
          );
        });
      },
    });
  },

  /* ESPEON — sinar pelangi berbentuk cincin */
  psybeam(f, t, s) {
    const u = unit(),
      charge = 0.4,
      blast = 0.9;
    const cols = [
      "#f472b6",
      "#c084fc",
      "#60a5fa",
      "#34d399",
      "#facc15",
      "#fb7185",
    ];
    let ang = aim(f, t),
      n = 0;
    const tick = every(0.22);
    shout(f, s);
    dim("#150525", 0.55, charge + blast);
    fx(charge + blast, {
      update(dt, el) {
        if (el < charge) {
          ang = aim(f, t);
          return;
        }
        ang = track(ang, f, t, 1.7, dt);
        const p = offLine(f, t, ang),
          front = (el - charge) * logicalSize * 2.6;
        if (
          n < 3 &&
          p.along > 0 &&
          p.along < front &&
          p.off < t.radius + 26 * u &&
          tick(dt)
        ) {
          n++;
          hit(f, t, Math.max(2, Math.round(4 * f.power)), {
            label: n === 3 ? big(s) : "",
            stun: 0.25,
            shake: 6,
          });
          ring(t.x, t.y, rnd(cols), 60 * u, 0.3, 8);
        }
      },
      draw(c, el) {
        const mx = f.x + Math.cos(ang) * f.radius,
          my = f.y + Math.sin(ang) * f.radius;
        const gx = f.x + Math.cos(ang) * f.radius * 0.5,
          gy = f.y + Math.sin(ang) * f.radius * 0.5 - f.radius * 0.4;
        glow(c, gx, gy, 26 * u, "#f43f5e", 1);
        shape(c, "star", gx, gy, 5 * u, "#ffffff", el * 4);
        if (el < charge) {
          for (let i = 0; i < 3; i++) {
            c.strokeStyle = cols[i * 2];
            c.lineWidth = 2.5;
            c.beginPath();
            c.arc(gx, gy, (30 - i * 7) * u * (1 - el / charge) + 6, 0, TAU);
            c.stroke();
          }
          return;
        }
        const q = el - charge,
          len = Math.min(logicalSize * 1.6, q * logicalSize * 2.6);
        c.globalAlpha = fade(q, blast, 0.05, 0.25);
        c.translate(mx, my);
        c.rotate(ang);
        c.globalCompositeOperation = "lighter";
        c.strokeStyle = "rgba(255,255,255,0.8)";
        c.lineWidth = 4 * u;
        c.beginPath();
        c.moveTo(0, 0);
        c.lineTo(len, 0);
        c.stroke();
        const step = 17 * u;
        for (let x = (q * 260) % step; x < len; x += step) {
          const i = Math.floor((x - q * 260) / step),
            R =
              (9 + (15 * x) / logicalSize + 3 * Math.sin(x / 20 - q * 25)) * u;
          c.strokeStyle = cols[((i % 6) + 6) % 6];
          c.lineWidth = 4.5 * u;
          c.beginPath();
          c.ellipse(x, 0, R * 0.4, R, 0, 0, TAU);
          c.stroke();
        }
      },
    });
  },

  /* DECIDUEYE — hujan panah arwah yang memaku bayangan */
  spirit_shackle(f, t, s) {
    const u = unit(),
      N = 7,
      dur = 2.0;
    shout(f, s);
    dim("#071a12", 0.55, dur);
    let landed = 0;
    const arrows = Array.from({ length: N }, (_, i) => ({
      at: 0.35 + i * 0.085,
      a: (i * TAU) / N,
      x: 0,
      y: 0,
      on: false,
    }));
    const arrow = (c, x, y, a) => {
      c.save();
      c.translate(x, y);
      c.rotate(a);
      c.strokeStyle = "#a16207";
      c.lineWidth = 3 * u;
      c.beginPath();
      c.moveTo(-34 * u, 0);
      c.lineTo(0, 0);
      c.stroke();
      shape(c, "shard", 2 * u, 0, 5 * u, "#c4b5fd");
      [
        [-32, -1],
        [-32, 1],
        [-25, -1],
        [-25, 1],
      ].forEach(([dx, d]) => {
        c.fillStyle = "#4ade80";
        polyPath(c, [
          [dx * u, 0],
          [(dx - 9) * u, d * 7 * u],
          [(dx - 4) * u, 0],
        ]);
        c.fill();
      });
      c.restore();
    };
    fx(dur, {
      update(dt, el) {
        arrows.forEach((p, i) => {
          if (p.on) return;
          p.x = keepIn(t.x + Math.cos(p.a) * t.radius * 1.15, 8);
          p.y = keepIn(t.y + Math.sin(p.a) * t.radius * 1.15, 8);
          if (el >= p.at + 0.22) {
            p.on = true;
            landed++;
            triggerShake(3, 0.08);
            burst(p.x, p.y, 6, {
              kind: "glow",
              colors: ["#a78bfa", "#4ade80"],
              speed: [40, 130],
              size: [3, 6],
              add: true,
            });
            if (i % 2 === 0)
              hit(f, t, Math.max(1, Math.round(2.6 * f.power)), {
                label: i === N - 1 ? big(s) : "",
                stun: i === N - 1 ? 0.9 : 0.1,
              });
          }
        });
      },
      under(c, el) {
        if (el < 0.9) return;
        c.globalAlpha = fade(el - 0.9, dur - 0.9, 0.1, 0.3);
        c.strokeStyle = "#a78bfa";
        c.lineWidth = 2;
        c.fillStyle = "rgba(46,16,101,0.7)";
        c.beginPath();
        c.arc(t.x, t.y, t.radius * 1.7, 0, TAU);
        c.fill();
        c.stroke();
        arrows.forEach((p, i) => {
          c.beginPath();
          c.moveTo(p.x, p.y);
          c.lineTo(arrows[(i + 3) % N].x, arrows[(i + 3) % N].y);
          c.stroke();
        });
      },
      draw(c, el) {
        c.globalAlpha = fade(el, dur, 0.1, 0.3);
        arrows.forEach((p) => {
          if (el < p.at) return;
          const k = clamp((el - p.at) / 0.22, 0, 1),
            inward = p.a + Math.PI;
          const x = p.x - Math.cos(inward) * 170 * u * (1 - k),
            y = p.y - Math.sin(inward) * 170 * u * (1 - k);
          if (k < 1) glow(c, x, y, 22 * u, "#a78bfa", 0.9);
          arrow(c, x, y, inward);
        });
      },
    });
  },

  /* DIALGA — waktu berhenti di dalam lingkaran jam lalu meledak */
  roar_of_time(f, t, s) {
    const u = unit(),
      stop = 0.45,
      boom = 1.35;
    const p = { x: t.x, y: t.y };
    let frozen = false,
      done = false;
    shout(f, s);
    dim("#050c26", 0.72, 1.9);
    fx(1.9, {
      update(dt, el) {
        if (el < stop - 0.05) {
          p.x = t.x;
          p.y = t.y;
        }
        if (el > stop && el < boom && gap(t, p) < 60 * u) {
          frozen = true;
          t.x = p.x;
          t.y = p.y;
          t.stunTimer = Math.max(t.stunTimer, 0.06);
        }
      },
      at: [
        [
          boom,
          () => {
            done = true;
            if (frozen || gap(t, p) < t.radius + 45 * u)
              hit(f, t, skillDmg(f, s.damage || [12, 15]), {
                label: big(s),
                stun: 0.35,
                push: rand(0, TAU),
                shake: 13,
                area: 85 * u,
              });
            flash("#bfdbfe", 0.65, 0.3);
            ring(p.x, p.y, "#60a5fa", 200 * u, 0.55, 18);
            ring(p.x, p.y, "#ffffff", 120 * u, 0.4, 9);
            burst(p.x, p.y, 36, {
              kind: "square",
              colors: ["#bfdbfe", "#60a5fa", "#ffffff"],
              speed: [140, 440],
              size: [2.5, 6],
              drag: 1.5,
              add: true,
            });
          },
        ],
      ],
      under(c, el) {
        if (done) return;
        const R = 74 * u * easeOut(el / stop);
        glow(c, p.x, p.y, R * 1.7, "#2563eb", 0.65);
        c.strokeStyle = "#bfdbfe";
        c.lineWidth = 3;
        c.beginPath();
        c.arc(p.x, p.y, R, 0, TAU);
        c.stroke();
        c.lineWidth = 1.5;
        c.beginPath();
        c.arc(p.x, p.y, R * 0.82, 0, TAU);
        c.stroke();
        for (let i = 0; i < 12; i++) {
          const a = (i * TAU) / 12;
          c.lineWidth = i % 3 ? 2 : 5;
          c.beginPath();
          c.moveTo(p.x + Math.cos(a) * R * 0.84, p.y + Math.sin(a) * R * 0.84);
          c.lineTo(p.x + Math.cos(a) * R * 0.98, p.y + Math.sin(a) * R * 0.98);
          c.stroke();
        }

        const a =
          el < stop
            ? el * 4
            : stop * 4 + easeOut((el - stop) / (boom - stop)) * 12;
        c.lineCap = "round";
        [
          [a, 0.7, 5],
          [a * 2.6, 0.9, 2.5],
        ].forEach(([ang, L, w]) => {
          c.strokeStyle = "#fef9c3";
          c.lineWidth = w;
          c.beginPath();
          c.moveTo(p.x, p.y);
          c.lineTo(
            p.x + Math.cos(ang - Math.PI / 2) * R * L,
            p.y + Math.sin(ang - Math.PI / 2) * R * L,
          );
          c.stroke();
        });
      },
      draw(c, el) {
        if (done) return;
        if (el > stop) {
          const r = (6 + (20 * (el - stop)) / (boom - stop)) * u,
            mx = f.x,
            my = f.y - f.radius - 14 * u;
          glow(c, mx, my, r * 3, "#3b82f6", 1);
          shape(c, "star", mx, my, r * 0.7, "#dbeafe", el * 9);
        }
        if (el > boom - 0.18) {
          const k = (el - boom + 0.18) / 0.18,
            mx = f.x,
            my = f.y - f.radius - 14 * u;
          beamBody(
            c,
            mx,
            my,
            Math.atan2(p.y - my, p.x - mx),
            Math.hypot(p.x - mx, p.y - my) * k,
            34 * u,
            ["#1d4ed8", "#60a5fa", "#ffffff"],
            el * 50,
            3 * u,
          );
        }
      },
    });
  },

  /* PALKIA — ruang terkoyak oleh sayatan dimensi */
  spacial_rend(f, t, s) {
    const u = unit(),
      dur = 1.55;
    shout(f, s);
    dim("#1a0620", 0.65, dur);
    const rifts = [];
    const open = (i, ang, off) => () => {
      const cx = t.x + off,
        cy = t.y - off * 0.6,
        L = 95 * u;
      rifts.push({
        born: 0.35 + i * 0.2,
        pts: generateZigZagPoints(
          cx - Math.cos(ang) * L,
          cy - Math.sin(ang) * L,
          cx + Math.cos(ang) * L,
          cy + Math.sin(ang) * L,
          8,
          9 * u,
        ),
        a: ang,
      });
      hit(f, t, Math.max(2, Math.round((i === 2 ? 6 : 3) * f.power)), {
        label: i === 2 ? big(s) : "",
        stun: 0.25,
        shake: i === 2 ? 12 : 7,
      });
      burst(t.x, t.y, 14, {
        kind: "star",
        colors: ["#f0abfc", "#ffffff", "#93c5fd"],
        speed: [100, 320],
        size: [2, 6],
        add: true,
      });
      flash("#f5d0fe", 0.3, 0.14);
    };
    fx(dur, {
      at: [
        [0.35, open(0, 0.75, 0)],
        [0.55, open(1, -0.65, 0)],
        [0.75, open(2, 0.05, 0)],
      ],
      draw(c, el) {
        if (el < 0.35) {
          const k = el / 0.35;
          crescent(
            c,
            f.x,
            f.y,
            f.radius + 10 * u,
            el * 20,
            1.4,
            16 * u * k,
            "#f0abfc",
          );
          glow(c, f.x, f.y, f.radius * 2.4 * k, "#d946ef", 0.8);
        }
        rifts.forEach((r) => {
          const q = el - r.born,
            w = 15 * u * easeOut(q / 0.08) * fade(el, dur, 0.01, 0.4);
          if (w <= 0) return;
          const nx = -Math.sin(r.a),
            ny = Math.cos(r.a),
            n = r.pts.length - 1;
          const side = (d) =>
            r.pts.map((p, i) => [
              p.x + nx * w * d * Math.sin((Math.PI * i) / n),
              p.y + ny * w * d * Math.sin((Math.PI * i) / n),
            ]);
          const outline = side(1).concat(side(-1).reverse());
          c.save();
          polyPath(c, outline);
          c.lineWidth = 9;
          c.strokeStyle = "rgba(217,70,239,0.55)";
          c.stroke();
          c.fillStyle = "#05010a";
          c.fill();
          c.lineWidth = 2.5;
          c.strokeStyle = "#fae8ff";
          c.stroke();
          c.clip();
          c.fillStyle = "#ffffff";
          for (let i = 0; i < 18; i++) {
            const p = r.pts[i % r.pts.length];
            c.fillRect(
              p.x + Math.sin(i * 7) * 10,
              p.y + Math.cos(i * 11) * 10,
              2,
              2,
            );
          }
          c.restore();
        });
      },
    });
  },

  /* ZERAORA — tinju plasma melesat zig-zag berkali-kali */
  plasma_fists(f, t, s) {
    const u = unit(),
      N = 5,
      step = 0.14,
      dur = 0.2 + N * step + 0.4;
    shout(f, s);
    dim("#04101f", 0.6, dur);
    f.hold = 0.2 + N * step;
    f.air = 0.2 + N * step;
    const dashes = [];
    let n = 0;
    const dash = () => {
      const a = n * 2.5 + rand(-0.3, 0.3),
        from = { x: f.x, y: f.y };
      const to = {
        x: keepIn(t.x + Math.cos(a) * (t.radius + f.radius + 12 * u), f.radius),
        y: keepIn(t.y + Math.sin(a) * (t.radius + f.radius + 12 * u), f.radius),
      };
      dashes.push({
        born: 0.2 + n * step,
        pts: generateZigZagPoints(from.x, from.y, to.x, to.y, 7, 16 * u),
      });
      f.x = to.x;
      f.y = to.y;
      f.trail.length = 0;
      n++;
      hit(f, t, Math.max(2, Math.round((n === N ? 5 : 2) * f.power)), {
        label: n === N ? big(s) : "",
        stun: 0.2,
        shake: n === N ? 11 : 5,
      });
      emit({
        x: t.x + rand(-14, 14),
        y: t.y + rand(-14, 14),
        kind: "star5",
        color: "#fde047",
        size: 11 * u,
        life: 0.18,
        vr: 8,
      });
      burst(t.x, t.y, 10, {
        kind: "spark",
        colors: ["#fde047", "#7dd3fc"],
        speed: [140, 360],
        add: true,
      });
      if (n === N) {
        ring(t.x, t.y, "#7dd3fc", 105 * u, 0.4, 13);
        flash("#bae6fd", 0.5, 0.2);
      }
    };
    fx(dur, {
      at: Array.from({ length: N }, (_, i) => [0.2 + i * step, dash]),
      draw(c, el) {
        if (el < 0.2 + N * step) {
          glow(c, f.x, f.y, f.radius * 2.3, "#38bdf8", 0.8);
          [-1, 1].forEach((d) => {
            glow(c, f.x + d * f.radius, f.y + 6, 17 * u, "#fde047", 1);
            shape(
              c,
              "star",
              f.x + d * f.radius,
              f.y + 6,
              5 * u,
              "#ffffff",
              el * 15,
            );
          });
        }
        dashes.forEach((d) => {
          const q = el - d.born;
          if (q > 0.35) return;
          c.globalAlpha = 1 - q / 0.35;
          lightning(c, d.pts, n % 2 ? "#38bdf8" : "#facc15", 6 * u);
        });
      },
    });
  },

  /* EXCADRILL — berubah jadi bor raksasa */
  drill_run(f, t, s) {
    const u = unit(),
      spin = 0.4,
      from = { x: f.x, y: f.y };
    let a = aim(f, t),
      n = 0;
    const tick = every(0.11);
    shout(f, s);
    dim("#1c1206", 0.45, 1.5);
    f.hold = 1.15;
    f.air = 1.0;
    fx(1.4, {
      update(dt, el) {
        if (el < spin) {
          a = aim(f, t);
          return;
        }
        if (el > 1.1) return;
        const near = gap(f, t) < f.radius + t.radius + 28 * u;
        a = track(a, f, t, 4, dt);
        const v = logicalSize * (near ? 0.12 : 1.5);
        f.x = keepIn(f.x + Math.cos(a) * v * dt, f.radius);
        f.y = keepIn(f.y + Math.sin(a) * v * dt, f.radius);
        burst(f.x - Math.cos(a) * f.radius, f.y - Math.sin(a) * f.radius, 2, {
          kind: "rock",
          colors: ["#92400e", "#a8a29e"],
          angle: a + Math.PI,
          spread: 0.7,
          speed: [90, 260],
          size: [2, 5],
        });
        if (near && n < 5) {
          t.x = keepIn(t.x + Math.cos(a) * logicalSize * 0.12 * dt, t.radius);
          t.y = keepIn(t.y + Math.sin(a) * logicalSize * 0.12 * dt, t.radius);
          t.stunTimer = Math.max(t.stunTimer, 0.06);
          if (tick(dt)) {
            n++;
            hit(f, t, Math.max(2, Math.round(2.4 * f.power)), {
              label: n === 5 ? big(s) : "",
              shake: 6,
            });
            burst(
              t.x - Math.cos(a) * t.radius,
              t.y - Math.sin(a) * t.radius,
              10,
              {
                kind: "spark",
                colors: ["#fde047", "#ffffff"],
                angle: a + Math.PI,
                spread: 1.4,
                speed: [160, 380],
                add: true,
              },
            );
          }
        }
      },
      draw(c, el) {
        if (el > 1.15) return;
        c.globalAlpha = fade(el, 1.15, 0.12, 0.12);
        c.translate(f.x, f.y);
        c.rotate(a);
        const r = f.radius,
          L = 66 * u * easeOut(el / 0.3);
        const cone = () =>
          polyPath(c, [
            [r * 0.35, -r * 0.95],
            [r + L, 0],
            [r * 0.35, r * 0.95],
          ]);
        c.fillStyle = "#94a3b8";
        cone();
        c.fill();
        c.save();
        cone();
        c.clip();
        c.strokeStyle = "#334155";
        c.lineWidth = 6 * u;
        for (let x = (el * 190) % (17 * u); x < r + L + 30; x += 17 * u) {
          c.beginPath();
          c.moveTo(x - 9 * u, -r);
          c.lineTo(x + 9 * u, r);
          c.stroke();
        }
        c.fillStyle = "rgba(255,255,255,0.35)";
        c.fillRect(0, -r * 0.5, r + L, r * 0.25);
        c.restore();
        c.strokeStyle = "#f1f5f9";
        c.lineWidth = 2;
        cone();
        c.stroke();
        c.strokeStyle = "rgba(253,230,138,0.8)";
        for (let i = 0; i < 3; i++) {
          c.beginPath();
          c.ellipse(
            r * 0.5 + i * L * 0.3,
            0,
            6 * u,
            r * (1.1 - i * 0.25),
            0,
            el * 20 + i,
            el * 20 + i + 4,
          );
          c.stroke();
        }
      },
    });
  },

  /* TOXTRICITY — konser listrik: bar equalizer dan gelombang suara */
  overdrive(f, t, s) {
    const u = unit(),
      dur = 1.7;
    let n = 0;
    shout(f, s);
    dim("#10041c", 0.65, dur);
    const waves = [];
    const beat = () => {
      waves.push({ born: 0.25 + n * 0.28 });
      n++;
      triggerShake(6, 0.16);
      burst(f.x, f.y, 6, {
        kind: "note",
        colors: ["#fde047", "#c084fc", "#22d3ee"],
        speed: [100, 260],
        size: [5, 8],
        vr: 2,
        life: [0.6, 0.9],
      });
      if (n > 1) {
        hit(f, t, Math.max(2, Math.round(3.4 * f.power)), {
          label: n === 4 ? big(s) : "",
          stun: 0.2,
          area: 400 * u,
        });
        burst(t.x, t.y, 10, {
          kind: "spark",
          colors: ["#fde047", "#c084fc"],
          speed: [120, 300],
          add: true,
        });
      }
    };
    fx(dur, {
      at: [0, 1, 2, 3].map((i) => [0.25 + i * 0.28, beat]),
      under(c, el) {
        const L = logicalSize,
          bars = 21,
          w = L / bars;
        c.globalAlpha = 0.75 * fade(el, dur, 0.2, 0.35);
        for (let i = 0; i < bars; i++) {
          const h =
            (0.06 +
              0.24 *
                Math.abs(
                  Math.sin(i * 1.7 + el * 13) * Math.cos(i * 0.6 - el * 7),
                )) *
            L;
          c.fillStyle =
            i % 3 === 0 ? "#a855f7" : i % 3 === 1 ? "#facc15" : "#22d3ee";
          for (let y = 0; y < h; y += 9 * u)
            c.fillRect(i * w + 2, L - y - 7 * u, w - 4, 6 * u);
        }
      },
      draw(c, el) {
        c.globalCompositeOperation = "lighter";
        glow(c, f.x, f.y, f.radius * 2.4, "#a855f7", 0.7 * fade(el, dur));
        waves.forEach((wv, k) => {
          const r = f.radius + (el - wv.born) * logicalSize * 1.15,
            al = clamp(1 - r / logicalSize, 0, 1);
          if (!al) return;
          c.globalAlpha = al;
          c.strokeStyle = k % 2 ? "#fde047" : "#c084fc";
          c.lineWidth = 4 * u;
          c.beginPath();
          for (let i = 0; i <= 90; i++) {
            const a = (i / 90) * TAU,
              rr =
                r + (i % 3 === 0 ? 12 : -3) * u * Math.sin(i * 2.3 + el * 30);
            i
              ? c.lineTo(f.x + Math.cos(a) * rr, f.y + Math.sin(a) * rr)
              : c.moveTo(f.x + Math.cos(a) * rr, f.y + Math.sin(a) * rr);
          }
          c.closePath();
          c.stroke();
        });
      },
    });
  },
  doom_desire(f, t, s) {
    const u = unit(),
      IMPACT = 1.8;
    const lock = { x: t.x, y: t.y },
      spark = every(0.035),
      fall = every(0.04);
    shout(f, s);
    dim("#050b24", 0.62, 2.7);
    fx(2.7, {
      update(dt, el) {
        if (el < IMPACT) {
          const k = Math.min(1, dt * 3);
          lock.x += (t.x - lock.x) * k;
          lock.y += (t.y - lock.y) * k;
        }
        if (el < 1.1 && spark(dt)) {
          const a = rand(0, TAU),
            d = rand(90, 150) * u;
          burst(
            f.x + Math.cos(a) * d,
            f.y - f.radius - 28 * u + Math.sin(a) * d,
            1,
            {
              kind: "star5",
              colors: ["#fde68a", "#ffffff", "#93c5fd"],
              angle: a + Math.PI,
              spread: 0.12,
              speed: [190, 260],
              size: [2, 4.5],
              life: [0.4, 0.5],
              add: true,
            },
          );
        }
        if (el > IMPACT - 0.5 && el < IMPACT && fall(dt)) {
          burst(lock.x + rand(-70, 70) * u, lock.y - 300 * u, 1, {
            kind: "star",
            colors: ["#fffbeb", "#fde68a", "#bfdbfe"],
            angle: Math.PI / 2,
            spread: 0.04,
            speed: [560, 760],
            size: [3, 6],
            life: [0.35, 0.45],
            add: true,
          });
        }
      },
      under(c, el) {
        if (el < 0.45 || el > IMPACT + 0.15) return;
        const k = Math.min(1, (el - 0.45) / (IMPACT - 0.45)),
          R = lerp(140, 62, easeOut(k)) * u;
        c.save();
        c.translate(lock.x, lock.y);
        c.globalCompositeOperation = "lighter";
        c.strokeStyle = "#fde68a";
        c.lineWidth = (2 + 2 * k) * u;
        c.globalAlpha = 0.3 + 0.6 * k;
        c.beginPath();
        c.arc(0, 0, R, 0, TAU);
        c.stroke();
        c.beginPath();
        c.arc(0, 0, R * 0.62, 0, TAU);
        c.stroke();
        c.rotate(el * 1.6);
        c.beginPath();
        for (let i = 0; i <= 5; i++) {
          const a = (i * 2 * TAU) / 5 - Math.PI / 2,
            x = Math.cos(a) * R * 0.97,
            y = Math.sin(a) * R * 0.97;
          if (i) c.lineTo(x, y);
          else c.moveTo(x, y);
        }
        c.stroke();
        c.restore();
      },
      draw(c, el) {
        if (el < IMPACT - 0.3) {
          const hx = f.x,
            hy = f.y - f.radius - 28 * u,
            k = Math.min(1, Math.max(0, (el - 0.15) / 0.9));
          const R = (8 + 26 * easeOut(k) + Math.sin(el * 16) * 2 * k) * u;
          glow(c, hx, hy, R * 3, "#fde68a", 0.1 + 0.5 * k);
          shape(c, "star5", hx, hy, R, "#fffbeb");
          c.save();
          c.globalCompositeOperation = "lighter";
          c.strokeStyle = "rgba(255,251,235,0.85)";
          c.lineWidth = 2 * u;
          c.beginPath();
          c.moveTo(hx - R * 2.4, hy);
          c.lineTo(hx + R * 2.4, hy);
          c.moveTo(hx, hy - R * 2.4);
          c.lineTo(hx, hy + R * 2.4);
          c.stroke();
          c.restore();
        }
        if (el > IMPACT - 0.45 && el < IMPACT) {
          const p = (el - (IMPACT - 0.45)) / 0.45,
            pts = [];
          for (let i = 0; i < 7; i++) {
            const q = Math.min(1, Math.max(0, p * 1.15 - i * 0.025)),
              ox = (i - 3) * 30 * u * (1 - q);
            pts.push({ x: lock.x + ox, y: lock.y - 520 * u * (1 - q) });
          }
          c.save();
          c.globalCompositeOperation = "lighter";
          c.lineCap = "round";
          c.lineWidth = 4 * u;
          pts.forEach((P) => {
            const g = c.createLinearGradient(P.x, P.y - 130 * u, P.x, P.y);
            g.addColorStop(0, "rgba(147,197,253,0)");
            g.addColorStop(1, "rgba(255,251,235,0.95)");
            c.strokeStyle = g;
            c.beginPath();
            c.moveTo(P.x, P.y - 130 * u);
            c.lineTo(P.x, P.y);
            c.stroke();
          });
          c.restore();
          pts.forEach((P) => {
            glow(c, P.x, P.y, 22 * u, "#fde68a", 0.6);
            shape(c, "star5", P.x, P.y, 7 * u, "#ffffff");
          });
        }
        if (el > IMPACT - 0.2 && el < IMPACT + 0.5) {
          const w =
            (el < IMPACT
              ? 10 + (40 * (el - (IMPACT - 0.2))) / 0.2
              : 90 * (1 - (el - IMPACT) / 0.5)) * u;
          beamBody(
            c,
            lock.x,
            lock.y - 760 * u,
            Math.PI / 2,
            760 * u,
            Math.max(2, w),
            ["#fffbeb", "#fde68a", "#60a5fa"],
            el * 22,
            2,
          );
          glow(c, lock.x, lock.y, Math.max(2, w * 2.4), "#fde68a", 0.6);
        }
      },
      at: [
        [
          IMPACT,
          () => {
            hit(f, t, skillDmg(f, s.damage || [13, 16]), {
              label: big(s),
              stun: s.stun || 0.45,
              push: aim(f, t),
              shake: 14,
              color: "#fde68a",
            });
            flash("#fffbeb", 0.85, 0.4);
            ring(lock.x, lock.y, "#fde68a", 190 * u, 0.65, 14);
            ring(lock.x, lock.y, "#93c5fd", 120 * u, 0.5, 8, 0.5);
            crack(lock.x, lock.y, "#fbbf24", 140 * u, 0.8);
            burst(lock.x, lock.y, 36, {
              kind: "star5",
              colors: ["#fde68a", "#ffffff", "#93c5fd"],
              speed: [120, 520],
              size: [3, 8],
              life: [0.6, 1.2],
              g: 120,
              add: true,
            });
            burst(lock.x, lock.y, 14, {
              kind: "ring",
              color: "#ffffff",
              speed: [20, 90],
              size: [4, 10],
              life: [0.4, 0.7],
              add: true,
            });
          },
        ],
      ],
    });
  },

  psyshock(f, t, s) {
    const u = unit(),
      BOOM = 1.0,
      total = skillDmg(f, s.damage || [11, 14]),
      per = Math.max(1, Math.floor(total / 5)),
      lastD = Math.max(1, total - per * 4);
    let n = 0,
      hits = 0,
      pulseN = 0;
    const tick = every(0.05),
      swirl = every(0.06);
    const head = () => ({ x: f.x, y: f.y - f.radius * 0.9 });
    shout(f, s);
    dim("#2e1065", 0.5, 2.0);
    fx(2.0, {
      update(dt, el) {
        const h = head();
        if (el < BOOM) {
          const beat = Math.floor(el / 0.25);
          if (beat > pulseN) {
            pulseN = beat;
            ring(h.x, h.y, "#e9d5ff", (50 + beat * 22) * u, 0.4, 4 + beat);
          }
          if (swirl(dt))
            burst(h.x, h.y, 1, {
              kind: "star",
              colors: ["#fde68a", "#f0abfc"],
              angle: rand(0, TAU),
              spread: 0.2,
              speed: [60, 130],
              size: [2, 4],
              life: [0.5, 0.8],
              add: true,
            });
        } else if (n < 10 && tick(dt)) {
          n++;
          const wob = rand(0, TAU),
            size = rand(9, 14) * u;
          missile(f, t, {
            x: h.x,
            y: h.y,
            angle: aim(f, t) + (n % 2 ? 1 : -1) * rand(0.3, 1.0),
            speed: rand(0.75, 0.95),
            r: 10,
            homing: 2.0,
            life: 1.6,
            tick: (m) => {
              m.x +=
                Math.cos(m.a + Math.PI / 2) * Math.sin(m.age * 16 + wob) * 1.6;
              m.y +=
                Math.sin(m.a + Math.PI / 2) * Math.sin(m.age * 16 + wob) * 1.6;
            },
            onHit: (m) => {
              burst(m.x, m.y, 9, {
                kind: "star",
                colors: ["#f0abfc", "#c084fc", "#ffffff"],
                speed: [80, 260],
                size: [2, 5],
                add: true,
              });
              ring(m.x, m.y, "#d8b4fe", 46 * u, 0.3, 4);
              if (hits < 5) {
                hits++;
                const last = hits === 5;
                hit(f, t, last ? lastD : per, {
                  label: last ? big(s) : "",
                  stun: last ? s.stun || 0.5 : 0,
                  shake: last ? 10 : 3,
                  color: "#c084fc",
                });
              }
            },
            draw: (c, m) => {
              glow(c, m.x, m.y, size * 2.4, "#c084fc", 0.55);
              shape(c, "ring", m.x, m.y, size * 1.5, "#e9d5ff");
              shape(c, "dot", m.x, m.y, size * 0.7, "#fdf4ff");
            },
          });
        }
      },
      draw(c, el) {
        if (el > BOOM + 0.15) return;
        const h = head(),
          beat = Math.abs(Math.sin(el * 12.5)),
          k = Math.min(1, el / BOOM);
        glow(
          c,
          h.x,
          h.y,
          (40 + 60 * k + beat * 26) * u,
          "#c084fc",
          0.35 + 0.35 * beat,
        );
        c.save();
        c.strokeStyle = "#f5d0fe";
        c.lineWidth = 2.5 * u;
        c.globalAlpha = 0.5 + 0.5 * beat;
        c.lineCap = "round";
        for (let i = 0; i < 8; i++) {
          const a = (i * TAU) / 8 + el * 2,
            r0 = (38 + beat * 10) * u,
            r1 = r0 + (14 + 16 * k) * u;
          c.beginPath();
          c.moveTo(h.x + Math.cos(a) * r0, h.y + Math.sin(a) * r0);
          c.lineTo(h.x + Math.cos(a) * r1, h.y + Math.sin(a) * r1);
          c.stroke();
        }
        c.restore();
      },
      at: [
        [
          BOOM,
          () => {
            const h = head();
            flash("#f5d0fe", 0.6, 0.25);
            ring(h.x, h.y, "#f5d0fe", 240 * u, 0.55, 14);
            ring(h.x, h.y, "#c084fc", 160 * u, 0.45, 9, 0.6);
            ring(h.x, h.y, "#ffffff", 90 * u, 0.3, 6);
            crack(f.x, f.y + f.radius * 0.7, "#a855f7", 130 * u, 0.5);
            burst(h.x, h.y, 30, {
              kind: "star",
              colors: ["#f0abfc", "#c084fc", "#fde68a", "#ffffff"],
              speed: [120, 420],
              size: [3, 7],
              life: [0.4, 0.9],
              add: true,
            });
          },
        ],
      ],
    });
  },

  time_ripple(f, t, s) {
    const u = unit(),
      total = skillDmg(f, s.damage || [10, 13]);
    const per = Math.max(1, Math.round(total * 0.15)),
      fin = Math.max(1, total - per * 4);
    let hits = 0,
      n = 0;
    const leafT = every(0.06),
      swirl = every(0.045);
    shout(f, s);
    dim("#052e16", 0.5, 2.3);
    const clockFace = (c, x, y, R, spin, col, a) => {
      c.save();
      c.translate(x, y);
      c.globalAlpha = a;
      c.strokeStyle = col;
      c.lineWidth = 2.5 * u;
      c.lineCap = "round";
      c.beginPath();
      c.arc(0, 0, R, 0, TAU);
      c.stroke();
      for (let i = 0; i < 12; i++) {
        const q = (i * TAU) / 12,
          r0 = R * (i % 3 ? 0.88 : 0.78);
        c.beginPath();
        c.moveTo(Math.cos(q) * r0, Math.sin(q) * r0);
        c.lineTo(Math.cos(q) * R * 0.96, Math.sin(q) * R * 0.96);
        c.stroke();
      }
      c.beginPath();
      c.moveTo(0, 0);
      c.lineTo(Math.cos(spin) * R * 0.72, Math.sin(spin) * R * 0.72);
      c.moveTo(0, 0);
      c.lineTo(Math.cos(spin * 12) * R * 0.48, Math.sin(spin * 12) * R * 0.48);
      c.stroke();
      c.restore();
    };
    fx(2.3, {
      update(dt, el) {
        if (el < 0.8 && swirl(dt)) {
          const a = rand(0, TAU);
          burst(f.x + Math.cos(a) * 80 * u, f.y + Math.sin(a) * 56 * u, 1, {
            kind: "leaf",
            colors: ["#4ade80", "#86efac", "#bef264"],
            angle: a - Math.PI / 2,
            spread: 0.15,
            speed: [90, 150],
            size: [3, 6],
            life: [0.5, 0.7],
            vr: -6,
          });
        }
        if (el >= 0.8 && el < 1.5 && n < 6 && leafT(dt)) {
          n++;
          missile(f, t, {
            angle: aim(f, t) + (n - 3.5) * 0.35,
            speed: rand(0.85, 1.0),
            r: 9,
            homing: 1.8,
            life: 1.5,
            onHit: (m) => {
              burst(m.x, m.y, 8, {
                kind: "leaf",
                colors: ["#4ade80", "#bef264"],
                speed: [70, 230],
                size: [3, 6],
                g: 160,
                vr: 8,
              });
              if (hits < 4) {
                hits++;
                hit(f, t, per, { label: "", shake: 3, color: "#4ade80" });
              }
            },
            draw: (c, m) => {
              glow(c, m.x, m.y, 24 * u, "#86efac", 0.5);
              shape(c, "leaf", m.x, m.y, 11 * u, "#4ade80");
            },
          });
        }
      },
      under(c, el) {
        if (el > 1.5) return;
        const a =
          Math.min(1, el / 0.3) *
          (el > 1.2 ? Math.max(0, 1 - (el - 1.2) / 0.3) : 1);
        c.save();
        c.globalCompositeOperation = "lighter";
        clockFace(
          c,
          f.x,
          f.y + f.radius * 0.3,
          (70 + 40 * Math.min(1, el / 0.7)) * u,
          -el * 3,
          "#86efac",
          a,
        );
        c.restore();
      },
      draw(c, el) {
        if (el > 1.15 && el < 2.05) {
          const a =
            Math.min(1, (el - 1.15) / 0.2) *
            (el > 1.85 ? Math.max(0, 1 - (el - 1.85) / 0.2) : 1);
          const spin = el < 1.75 ? 0.4 : (el - 1.75) * -30;
          c.save();
          c.globalCompositeOperation = "lighter";
          clockFace(
            c,
            t.x,
            t.y,
            (t.radius * 1.9 + Math.sin(el * 9) * 2) * u,
            spin,
            "#fde68a",
            a,
          );
          c.restore();
          glow(c, t.x, t.y, t.radius * 2.6, "#bef264", 0.2 * a);
        }
        if (el < 1.4)
          glow(
            c,
            f.x,
            f.y,
            f.radius * (1.6 + 0.3 * Math.sin(el * 9)),
            "#86efac",
            0.25 + 0.2 * Math.min(1, el / 0.8),
          );
      },
      at: [
        [
          0.8,
          () => {
            heal(f, s.heal || 5);
            flash("#bbf7d0", 0.35, 0.25);
            ring(f.x, f.y, "#86efac", 280 * u, 0.9, 10);
            ring(f.x, f.y, "#fde68a", 210 * u, 0.7, 5, 0.5);
            burst(f.x, f.y, 20, {
              kind: "star",
              colors: ["#fde68a", "#bef264", "#ffffff"],
              speed: [60, 240],
              size: [2, 5],
              g: -40,
              add: true,
            });
          },
        ],
        [
          1.15,
          () => {
            t.stunTimer = Math.max(t.stunTimer, 0.9);
            flash("#ecfccb", 0.3, 0.2);
            ring(t.x, t.y, "#bef264", 100 * u, 0.5, 6);
          },
        ],
        [
          1.85,
          () => {
            hit(f, t, fin, {
              label: big(s),
              stun: s.stun || 0.4,
              push: aim(f, t),
              shake: 10,
              color: "#86efac",
            });
            flash("#ecfccb", 0.5, 0.3);
            ring(t.x, t.y, "#86efac", 170 * u, 0.55, 12);
            ring(t.x, t.y, "#fde68a", 110 * u, 0.4, 6, 0.5);
            crack(t.x, t.y, "#65a30d", 120 * u, 0.6);
            burst(t.x, t.y, 24, {
              kind: "leaf",
              colors: ["#4ade80", "#bef264", "#86efac"],
              speed: [100, 380],
              size: [3, 8],
              g: 120,
              vr: 8,
            });
            burst(t.x, t.y, 16, {
              kind: "star",
              colors: ["#fde68a", "#ffffff"],
              speed: [80, 300],
              size: [2, 5],
              add: true,
            });
          },
        ],
      ],
    });
  },

  transform(f, t, s) {
    const u = unit(),
      MORPH = 0.65,
      CAST = 1.15;
    const sc0 = typeof f.scale === "number" ? f.scale : null,
      toCol = t.color || "#f9a8d4";
    const bub = every(0.04);
    const fallback = () => {
      hit(f, t, skillDmg(f, [7, 9]), {
        label: big(s),
        stun: 0.3,
        push: aim(f, t),
        shake: 6,
        color: "#f9a8d4",
      });
      burst(t.x, t.y, 14, {
        kind: "bubble",
        colors: ["#f9a8d4", "#fbcfe8"],
        speed: [60, 220],
        size: [3, 8],
        g: -40,
      });
      ring(t.x, t.y, "#f9a8d4", 90 * u, 0.4, 6);
    };
    shout(f, s);
    dim("#500724", 0.35, 1.3);
    fx(1.3, {
      update(dt, el) {
        if (sc0 !== null) {
          const sq =
            el < MORPH + 0.35
              ? Math.sin(el * 22) * 0.14 * (1 - Math.abs(el - MORPH) / 0.7)
              : 0;
          f.scale = sc0 * (1 + sq);
        }
        if (el < MORPH + 0.3 && bub(dt)) {
          burst(f.x + rand(-1, 1) * f.radius, f.y + f.radius * 0.6, 1, {
            kind: "bubble",
            colors: ["#f9a8d4", "#fbcfe8", "#fce7f3"],
            angle: -Math.PI / 2,
            spread: 0.5,
            speed: [40, 120],
            size: [3, 8],
            life: [0.5, 0.9],
            g: -60,
          });
        }
      },
      under(c, el) {
        const out =
          el > MORPH + 0.3 ? Math.max(0, 1 - (el - MORPH - 0.3) / 0.45) : 1;
        if (out <= 0) return;
        const k = easeOut(Math.min(1, el / 0.5)),
          R = f.radius * (0.9 + 1.6 * k);
        c.save();
        c.translate(f.x, f.y + f.radius * 0.75);
        c.scale(1, 0.38);
        c.globalAlpha = 0.85 * out;
        const g = c.createRadialGradient(0, 0, 2, 0, 0, R);
        g.addColorStop(0, "rgba(244,114,182,0.9)");
        g.addColorStop(0.6, "rgba(249,168,212,0.55)");
        g.addColorStop(1, "rgba(249,168,212,0)");
        c.fillStyle = g;
        c.beginPath();
        c.arc(0, 0, R, 0, TAU);
        c.fill();
        c.restore();
      },
      draw(c, el) {
        const out =
          el > MORPH + 0.3 ? Math.max(0, 1 - (el - MORPH - 0.3) / 0.45) : 1;
        if (out <= 0) return;
        glow(
          c,
          f.x,
          f.y,
          f.radius * (1.7 + 0.25 * Math.sin(el * 14)),
          el < MORPH ? "#f9a8d4" : toCol,
          0.55 * out,
        );
        for (let i = 0; i < 7; i++) {
          const a = el * (el < MORPH ? 6 : 10) + (i * TAU) / 7,
            r = f.radius * (1.45 + 0.25 * Math.sin(el * 8 + i));
          shape(
            c,
            "bubble",
            f.x + Math.cos(a) * r,
            f.y + Math.sin(a) * r * 0.75,
            (6 + (i % 3) * 2.5) * u,
            i % 2 ? "#fbcfe8" : "#f9a8d4",
          );
        }
      },
      end() {
        if (sc0 !== null) f.scale = sc0;
      },
      at: [
        [
          MORPH,
          () => {
            if (t.skill) f.skill = Object.assign({}, t.skill);
            f.types = (t.types || []).slice();
            f.color = t.color;
            f.power = t.power;
            f.speedMul = t.speedMul;
            flash("#fbcfe8", 0.55, 0.3);
            ring(f.x, f.y, "#f9a8d4", 150 * u, 0.5, 12);
            ring(f.x, f.y, toCol, 100 * u, 0.4, 7, 0.6);
            burst(f.x, f.y, 34, {
              kind: "bubble",
              colors: ["#f9a8d4", "#fbcfe8", toCol],
              speed: [80, 320],
              size: [4, 11],
              g: -40,
            });
            burst(f.x, f.y, 12, {
              kind: "star",
              colors: ["#ffffff", "#fbcfe8"],
              speed: [60, 240],
              size: [2, 5],
              add: true,
            });
          },
        ],
        [
          CAST,
          () => {
            const src = t.skill,
              fn = src && window.SKILLS[src.type];
            if (!fn || src.type === s.type) {
              fallback();
              return;
            }
            try {
              if (window.SFX && typeof window.SFX[src.type] === "function")
                window.SFX[src.type]();
              window.SKILLS[src.type](f, t, src);
            } catch (e) {
              console.warn("Transform: jurus salinan gagal dijalankan", e);
              fallback();
            }
          },
        ],
      ],
    });
  },

  sludge_bomb(f, t, s) {
    const u = unit(),
      total = skillDmg(f, s.damage || [11, 14]);
    const globs = [
      { t0: 0.85, d: 0.55, w: 0.25, big: false },
      { t0: 1.05, d: 0.6, w: 0.25, big: false },
      { t0: 1.25, d: 0.7, w: 0.5, big: true },
    ];
    const puddles = [],
      leaves = every(0.04),
      drip = every(0.03);
    const d1 = Math.max(1, Math.floor(total * 0.25));
    globs[0].dmg = d1;
    globs[1].dmg = d1;
    globs[2].dmg = Math.max(1, total - 2 * d1);
    const bulb = () => ({ x: f.x, y: f.y - f.radius * 0.95 });
    const pos = (g) => {
      const k = Math.min(1, Math.max(0, (curEl - g.t0) / g.d)),
        b = g.from || bulb();
      return {
        x: lerp(b.x, t.x, k),
        y: lerp(b.y, t.y, k) - Math.sin(k * Math.PI) * (g.big ? 190 : 150) * u,
        k,
      };
    };
    let curEl = 0;
    const land = (g) => {
      g.done = true;
      const x = t.x,
        y = t.y;
      puddles.push({ x, y, age: 0, R: g.big ? 120 : 70 });
      hit(f, t, g.dmg, {
        label: g.big ? big(s) : "",
        stun: g.big ? s.stun || 0.4 : 0,
        push: aim(f, t),
        shake: g.big ? 12 : 4,
        color: "#a855f7",
      });
      burst(x, y, g.big ? 30 : 14, {
        kind: "drop",
        colors: ["#a855f7", "#7e22ce", "#c084fc"],
        speed: [90, g.big ? 380 : 260],
        size: [2, 5],
        g: 420,
        face: true,
      });
      burst(x, y, g.big ? 12 : 5, {
        kind: "bubble",
        colors: ["#d8b4fe", "#86efac"],
        speed: [30, 120],
        size: [3, 8],
        g: -60,
      });
      ring(x, y, "#a855f7", (g.big ? 150 : 80) * u, 0.45, g.big ? 10 : 5, 0.6);
      if (g.big) {
        flash("#e9d5ff", 0.4, 0.25);
        crack(x, y, "#7e22ce", 120 * u, 0.6);
      }
    };
    shout(f, s);
    dim("#1e0b2e", 0.45, 2.2);
    fx(2.2, {
      update(dt, el) {
        curEl = el;
        const b = bulb();
        puddles.forEach((p) => {
          p.age += dt;
        });
        globs.forEach((g) => {
          if (el >= g.t0 && !g.from) g.from = bulb();
        });
        if (el < 0.85 && leaves(dt)) {
          const a = rand(0, TAU);
          burst(b.x + Math.cos(a) * 70 * u, b.y + Math.sin(a) * 50 * u, 1, {
            kind: "leaf",
            colors: ["#4ade80", "#86efac", "#a855f7"],
            angle: a + Math.PI,
            spread: 0.2,
            speed: [110, 170],
            size: [3, 6],
            life: [0.4, 0.55],
            vr: 6,
          });
        }
        if (drip(dt))
          globs.forEach((g) => {
            if (!g.from || g.done) return;
            const p = pos(g);
            burst(p.x, p.y, 1, {
              kind: "drop",
              colors: ["#a855f7", "#7e22ce"],
              speed: [10, 50],
              size: [1.5, 3.5],
              life: [0.3, 0.5],
              g: 340,
            });
          });
      },
      under(c) {
        puddles.forEach((p) => {
          const a = Math.max(0, 1 - p.age / 1.1);
          if (a <= 0) return;
          const R = p.R * u * (0.4 + 0.6 * easeOut(Math.min(1, p.age / 0.2)));
          c.save();
          c.translate(p.x, p.y + t.radius * 0.6);
          c.scale(1, 0.4);
          c.globalAlpha = a * 0.85;
          const g = c.createRadialGradient(0, 0, 2, 0, 0, R);
          g.addColorStop(0, "rgba(126,34,206,0.9)");
          g.addColorStop(1, "rgba(88,28,135,0)");
          c.fillStyle = g;
          c.beginPath();
          c.arc(0, 0, R, 0, TAU);
          c.fill();
          c.restore();
        });
      },
      draw(c, el) {
        const b = bulb();
        if (el < 1.5) {
          const k = Math.min(1, el / 0.85),
            poison = el > 0.45;
          glow(
            c,
            b.x,
            b.y,
            (24 + 34 * k + Math.sin(el * 12) * 3) * u,
            poison ? "#a855f7" : "#4ade80",
            0.7,
          );
          shape(
            c,
            "bubble",
            b.x,
            b.y,
            (8 + 10 * k) * u,
            poison ? "#e9d5ff" : "#bbf7d0",
          );
        }
        globs.forEach((g) => {
          if (!g.from || g.done) return;
          const p = pos(g),
            R = (g.big ? 17 : 12) * u;
          glow(c, p.x, p.y, R * 2.3, "#a855f7", 0.55);
          shape(c, "bubble", p.x, p.y, R, "#9333ea");
          shape(c, "dot", p.x - R * 0.25, p.y - R * 0.3, R * 0.35, "#e9d5ff");
        });
      },
      at: globs.map((g) => [g.t0 + g.d, () => land(g)]),
    });
  },

  fire_fang(f, t, s) {
    const u = unit(),
      SNAP = 1.05,
      total = skillDmg(f, s.damage || [11, 14]);
    const first = Math.max(1, Math.round(total * 0.6)),
      fin = Math.max(1, total - first);
    const lock = { x: t.x, y: t.y },
      em = every(0.03),
      em2 = every(0.04);
    const gapOf = (el) =>
      el < 0.7
        ? 200 * u + Math.sin(el * 14) * 5 * u
        : el < SNAP
          ? lerp(200, 6, easeIn((el - 0.7) / (SNAP - 0.7))) * u
          : 6 * u;
    const alphaOf = (el) =>
      el < 0.5 ? el / 0.5 : el < 1.4 ? 1 : Math.max(0, 1 - (el - 1.4) / 0.35);
    const jaw = (c, dir, gap, a) => {
      const N = 5,
        sp = 34 * u,
        len = 58 * u,
        y0 = lock.y + dir * gap;
      c.save();
      c.globalAlpha = a;
      const body = c.createLinearGradient(0, y0, 0, y0 + dir * 70 * u);
      body.addColorStop(0, "#fff7ed");
      body.addColorStop(0.35, "#fb923c");
      body.addColorStop(1, "rgba(220,38,38,0)");
      c.fillStyle = body;
      c.beginPath();
      c.ellipse(
        lock.x,
        y0 + dir * 24 * u,
        (N * sp) / 2 + 20 * u,
        46 * u,
        0,
        0,
        TAU,
      );
      c.fill();
      c.fillStyle = "#fffbeb";
      c.shadowColor = "#f97316";
      c.shadowBlur = 14 * u;
      for (let i = 0; i < N; i++) {
        const cx = lock.x + (i - (N - 1) / 2) * sp + (dir > 0 ? sp / 2 : 0);
        c.beginPath();
        c.moveTo(cx - sp * 0.38, y0);
        c.lineTo(cx + sp * 0.38, y0);
        c.lineTo(cx, y0 - dir * len * (i % 2 ? 0.85 : 1));
        c.closePath();
        c.fill();
      }
      c.restore();
    };
    shout(f, s);
    dim("#431407", 0.5, 2.0);
    fx(2.0, {
      update(dt, el) {
        if (el < SNAP) {
          const k = Math.min(1, dt * 3);
          lock.x += (t.x - lock.x) * k;
          lock.y += (t.y - lock.y) * k;
        }
        if (el < 0.8 && em(dt)) {
          burst(f.x + rand(-1, 1) * 60 * u, f.y + rand(-1, 1) * 60 * u, 1, {
            kind: "flame",
            colors: ["#fb923c", "#f97316", "#fde047"],
            angle: -Math.PI / 2,
            spread: 0.4,
            speed: [60, 140],
            size: [3, 7],
            life: [0.4, 0.7],
            g: -80,
            add: true,
          });
        }
        if (el > 0.3 && el < 1.5 && em2(dt)) {
          burst(
            lock.x + rand(-1, 1) * 80 * u,
            lock.y + rand(-1, 1) * 40 * u,
            1,
            {
              kind: "flame",
              colors: ["#fb923c", "#ef4444", "#fde047"],
              angle: -Math.PI / 2,
              spread: 0.5,
              speed: [50, 130],
              size: [3, 8],
              life: [0.4, 0.8],
              g: -100,
              add: true,
            },
          );
        }
      },
      under(c, el) {
        if (el < 0.2 || el > SNAP) return;
        const k = Math.min(1, (el - 0.2) / (SNAP - 0.2)),
          R = lerp(120, 50, easeOut(k)) * u;
        c.save();
        c.translate(lock.x, lock.y);
        c.globalCompositeOperation = "lighter";
        c.strokeStyle = "#fb923c";
        c.lineWidth = (2 + 2 * k) * u;
        c.globalAlpha = 0.3 + 0.6 * k;
        c.beginPath();
        c.arc(0, 0, R, 0, TAU);
        c.stroke();
        c.restore();
      },
      draw(c, el) {
        if (el < 1.0)
          glow(
            c,
            f.x,
            f.y,
            f.radius * (1.3 + 0.3 * Math.sin(el * 14)),
            "#f97316",
            0.4 * Math.min(1, el / 0.7),
          );
        if (el > 0.1 && el < 1.8) {
          const a = alphaOf(el),
            g = gapOf(el);
          jaw(c, -1, g, a);
          jaw(c, 1, g, a);
          glow(c, lock.x, lock.y, 70 * u, "#f97316", 0.3 * a);
        }
      },
      at: [
        [
          SNAP,
          () => {
            hit(f, t, first, {
              label: "",
              stun: s.stun || 0.4,
              push: aim(f, t),
              shake: 9,
              color: "#fb923c",
            });
            flash("#ffedd5", 0.6, 0.25);
            crack(lock.x, lock.y, "#ea580c", 130 * u, 0.7);
            ring(lock.x, lock.y, "#fdba74", 120 * u, 0.4, 10);
            burst(lock.x, lock.y, 24, {
              kind: "flame",
              colors: ["#fb923c", "#ef4444", "#fde047"],
              speed: [100, 340],
              size: [4, 11],
              life: [0.4, 0.8],
              g: -120,
              add: true,
            });
            burst(lock.x, lock.y, 10, {
              kind: "shard",
              color: "#fff7ed",
              speed: [150, 380],
              size: [2, 4],
              g: 300,
              face: true,
            });
          },
        ],
        [
          SNAP + 0.3,
          () => {
            hit(f, t, fin, {
              label: big(s),
              push: aim(f, t),
              shake: 13,
              color: "#ef4444",
            });
            flash("#fecaca", 0.7, 0.35);
            ring(lock.x, lock.y, "#ef4444", 200 * u, 0.6, 14);
            ring(lock.x, lock.y, "#fde047", 130 * u, 0.45, 8, 0.5);
            burst(lock.x, lock.y, 44, {
              kind: "flame",
              colors: ["#ef4444", "#f97316", "#fde047"],
              speed: [160, 520],
              size: [5, 14],
              life: [0.5, 1.0],
              g: -60,
              add: true,
            });
            burst(lock.x, lock.y, 18, {
              kind: "dot",
              colors: ["#fde047", "#fb923c"],
              speed: [100, 420],
              size: [1.5, 3.5],
              life: [0.6, 1.2],
              g: 220,
              add: true,
            });
          },
        ],
      ],
    });
  },

  aqua_tail(f, t, s) {
    const u = unit(),
      total = skillDmg(f, s.damage || [11, 14]);
    const a3 = Math.max(1, Math.floor(total * 0.3)),
      dmgs = [a3, a3, Math.max(1, total - 2 * a3)];
    const orb = every(0.05);
    const wave = (i) => {
      const off = [-0.28, 0.28, 0][i],
        R = (i === 2 ? 1.25 : 1) * u,
        final = i === 2;
      missile(f, t, {
        angle: aim(f, t) + off,
        speed: final ? 1.05 : 0.95,
        r: 20 * R,
        homing: 1.2,
        life: 1.4,
        tick: (m) => {
          if (Math.random() < 0.6)
            burst(m.x, m.y, 1, {
              kind: "drop",
              colors: ["#7dd3fc", "#e0f2fe"],
              speed: [20, 90],
              size: [1.5, 3.5],
              life: [0.3, 0.5],
              g: 260,
            });
        },
        onHit: (m) => {
          hit(f, t, dmgs[i], {
            label: final ? big(s) : "",
            stun: final ? s.stun || 0.5 : 0,
            push: m.a,
            shake: final ? 12 : 5,
            color: "#38bdf8",
          });
          burst(m.x, m.y, final ? 34 : 16, {
            kind: "drop",
            colors: ["#7dd3fc", "#38bdf8", "#e0f2fe"],
            speed: [100, final ? 420 : 300],
            size: [2, 5],
            g: 400,
            face: true,
          });
          ring(
            m.x,
            m.y,
            "#7dd3fc",
            (final ? 150 : 90) * u,
            0.45,
            final ? 12 : 6,
            0.6,
          );
          if (final) {
            flash("#e0f2fe", 0.45, 0.22);
            crack(m.x, m.y, "#38bdf8", 110 * u, 0.6);
            burst(m.x, m.y, 14, {
              kind: "bubble",
              colors: ["#bae6fd", "#e0f2fe"],
              speed: [30, 160],
              size: [3, 9],
              g: -60,
            });
          }
        },
        draw: (c, m) => {
          glow(c, m.x, m.y, 60 * R, "#38bdf8", 0.4);
          crescent(c, m.x, m.y, 46 * R, m.a, 0.95, 15 * R, "#38bdf8");
          crescent(c, m.x, m.y, 34 * R, m.a, 0.8, 8 * R, "#e0f2fe");
        },
      });
    };
    shout(f, s);
    dim("#082f49", 0.45, 2.0);
    fx(1.7, {
      update(dt, el) {
        if (el < 0.8 && orb(dt)) {
          const a = rand(0, TAU);
          burst(f.x + Math.cos(a) * 100 * u, f.y + Math.sin(a) * 60 * u, 1, {
            kind: "bubble",
            colors: ["#bae6fd", "#e0f2fe"],
            angle: a + Math.PI,
            spread: 0.2,
            speed: [90, 150],
            size: [2, 5],
            life: [0.4, 0.6],
            g: -20,
          });
        }
      },
      under(c, el) {
        if (el > 1.1) return;
        const k = Math.min(1, el / 0.6),
          a = el > 0.8 ? Math.max(0, 1 - (el - 0.8) / 0.3) : 1;
        c.save();
        c.translate(f.x, f.y + f.radius * 0.7);
        c.scale(1, 0.4);
        c.globalAlpha = a * 0.8;
        c.strokeStyle = "#7dd3fc";
        c.lineWidth = 5 * u;
        c.beginPath();
        c.arc(0, 0, (60 + 60 * k) * u, 0, TAU);
        c.stroke();
        c.globalAlpha = a * 0.5;
        c.strokeStyle = "#e0f2fe";
        c.rotate(el * 6);
        c.beginPath();
        c.arc(0, 0, (40 + 40 * k) * u, 0, 4.2);
        c.stroke();
        c.restore();
      },
      draw(c, el) {
        if (el < 0.85) {
          const k = easeOut(Math.min(1, el / 0.8));
          for (let i = 0; i < 9; i++) {
            const a = el * 10 + (i * TAU) / 9,
              r = (100 - 55 * k + Math.sin(i * 3 + el * 6) * 6) * u;
            shape(
              c,
              "drop",
              f.x + Math.cos(a) * r,
              f.y + Math.sin(a) * r * 0.55,
              (6 + (i % 3) * 2) * u,
              i % 2 ? "#7dd3fc" : "#e0f2fe",
            );
          }
          glow(c, f.x, f.y, f.radius * 2, "#38bdf8", 0.2 + 0.25 * k);
        }
        if (el > 0.5 && el < 0.8) {
          const k = (el - 0.5) / 0.3;
          crescent(
            c,
            f.x,
            f.y,
            f.radius * 2,
            aim(f, t) - 1.4 + 2.8 * k,
            0.7,
            12 * u,
            "#7dd3fc",
          );
        }
      },
      at: [
        [
          0.8,
          () => {
            wave(0);
            flash("#e0f2fe", 0.25, 0.15);
            ring(f.x, f.y, "#7dd3fc", 160 * u, 0.4, 8);
          },
        ],
        [0.95, () => wave(1)],
        [
          1.1,
          () => {
            wave(2);
            ring(f.x, f.y, "#e0f2fe", 200 * u, 0.45, 10, 0.5);
          },
        ],
      ],
    });
  },

  volt_switch(f, t, s) {
    const u = unit(),
      total = skillDmg(f, s.damage || [10, 13]),
      S = { x: f.x, y: f.y },
      CHARGE = 0.55;
    const legs = [
      { k: "hit", d: 0.14, w: 0.3 },
      { k: "away", d: 0.11, o: 1 },
      { k: "hit", d: 0.14, w: 0.3 },
      { k: "away", d: 0.11, o: -1 },
      { k: "hit", d: 0.16, w: 0.4 },
      { k: "home", d: 0.26 },
    ];
    let cum = CHARGE;
    legs.forEach((l) => {
      l.t0 = cum;
      cum += l.d;
      l.t1 = cum;
    });
    let li = 0,
      from = null,
      prev = { x: f.x, y: f.y },
      hitN = 0;
    const bolts = [],
      zap = every(0.045);
    const hd = Math.max(1, Math.floor(total * 0.3)),
      hitDmg = [hd, hd, Math.max(1, total - 2 * hd)];
    const jag = (x1, y1, x2, y2, n, amp) => {
      const pts = [{ x: x1, y: y1 }];
      for (let i = 1; i < n; i++) {
        const k = i / n;
        pts.push({
          x: lerp(x1, x2, k) + rand(-amp, amp),
          y: lerp(y1, y2, k) + rand(-amp, amp),
        });
      }
      pts.push({ x: x2, y: y2 });
      return pts;
    };
    const stroke = (c, pts) => {
      c.beginPath();
      pts.forEach((p, i) => {
        if (i) c.lineTo(p.x, p.y);
        else c.moveTo(p.x, p.y);
      });
      c.stroke();
    };
    const dest = (l) => {
      const ang = Math.atan2(t.y - S.y, t.x - S.x),
        stop = (f.radius + t.radius) * 0.85;
      if (l.k === "hit")
        return { x: t.x - Math.cos(ang) * stop, y: t.y - Math.sin(ang) * stop };
      if (l.k === "away")
        return {
          x: lerp(S.x, t.x, 0.4) - Math.sin(ang) * l.o * 70 * u,
          y: lerp(S.y, t.y, 0.4) + Math.cos(ang) * l.o * 70 * u,
        };
      return S;
    };
    const arrive = (l) => {
      if (l.k !== "hit") return;
      hitN++;
      const last = hitN === 3;
      hit(f, t, hitDmg[hitN - 1], {
        label: last ? big(s) : "",
        stun: last ? s.stun || 0.45 : 0,
        push: aim(f, t),
        shake: last ? 11 : 4,
        color: "#fde047",
      });
      ring(t.x, t.y, "#fde047", (last ? 130 : 80) * u, 0.35, last ? 10 : 5);
      burst(t.x, t.y, last ? 26 : 12, {
        kind: "star",
        colors: ["#fde047", "#7dd3fc", "#ffffff"],
        speed: [120, 420],
        size: [2, 5],
        life: [0.3, 0.6],
        add: true,
      });
      if (last) {
        flash("#fef9c3", 0.6, 0.25);
        crack(t.x, t.y, "#facc15", 120 * u, 0.55);
      }
    };
    shout(f, s);
    dim("#0c1a3a", 0.45, 1.9);
    fx(cum + 0.25, {
      update(dt, el) {
        if (el < CHARGE) {
          if (zap(dt))
            burst(
              f.x + rand(-1, 1) * f.radius,
              f.y + rand(-1, 1) * f.radius,
              1,
              {
                kind: "star",
                colors: ["#fde047", "#7dd3fc"],
                speed: [60, 200],
                size: [2, 4],
                life: [0.2, 0.4],
                add: true,
              },
            );
          return;
        }
        bolts.forEach((b) => {
          b.age += dt;
        });
        while (bolts.length && bolts[0].age > 0.3) bolts.shift();
        if (li >= legs.length) return;
        const l = legs[li];
        if (!from) from = { x: f.x, y: f.y };
        const to = dest(l),
          k = Math.min(1, (el - l.t0) / l.d),
          e = easeOut(k);
        f.x = lerp(from.x, to.x, e);
        f.y = lerp(from.y, to.y, e);
        f.vx = 0;
        f.vy = 0;
        f.hold = Math.max(f.hold || 0, 0.12);
        bolts.push({ pts: jag(prev.x, prev.y, f.x, f.y, 5, 14 * u), age: 0 });
        prev = { x: f.x, y: f.y };
        if (k >= 1) {
          arrive(l);
          li++;
          from = null;
        }
      },
      draw(c, el) {
        c.save();
        c.globalCompositeOperation = "lighter";
        c.lineCap = "round";
        c.lineJoin = "round";
        if (el < CHARGE) {
          const k = Math.min(1, el / CHARGE);
          c.strokeStyle = "#fef08a";
          c.lineWidth = 2 * u;
          c.globalAlpha = 0.5 + 0.5 * k;
          for (let i = 0; i < 3 + Math.floor(5 * k); i++) {
            const a = rand(0, TAU),
              r0 = f.radius * 0.8,
              r1 = f.radius * (1.4 + 0.9 * k);
            stroke(
              c,
              jag(
                f.x + Math.cos(a) * r0,
                f.y + Math.sin(a) * r0,
                f.x + Math.cos(a) * r1,
                f.y + Math.sin(a) * r1,
                4,
                7 * u,
              ),
            );
          }
        }
        bolts.forEach((b) => {
          const a = Math.max(0, 1 - b.age / 0.3);
          c.globalAlpha = a;
          c.strokeStyle = "#7dd3fc";
          c.lineWidth = 7 * u * a;
          stroke(c, b.pts);
          c.strokeStyle = "#fef9c3";
          c.lineWidth = 2.5 * u * a;
          stroke(c, b.pts);
        });
        c.restore();
        if (el < CHARGE)
          glow(
            c,
            f.x,
            f.y,
            f.radius * 2.4,
            "#fde047",
            0.25 + (0.4 * el) / CHARGE,
          );
        else if (li < legs.length)
          glow(c, f.x, f.y, f.radius * 2, "#fde047", 0.45);
      },
      end() {
        if (li < legs.length) {
          f.x = S.x;
          f.y = S.y;
        }
      },
    });
  },

  sleep_powder(f, t, s) {
    const u = unit(),
      SLEEP = s.stun || 1.6,
      total = skillDmg(f, s.damage || [7, 9]);
    const cols = ["#e9d5ff", "#c084fc", "#fbcfe8", "#fde68a", "#a5f3fc"];
    let n = 0,
      arrived = 0,
      sleepAt = null,
      now = 0;
    const wing = every(0.05),
      puff = every(0.07),
      zz = every(0.28);
    const sleepNow = () => {
      if (sleepAt !== null) return;
      sleepAt = now;
      t.stunTimer = Math.max(t.stunTimer, SLEEP);
      hit(f, t, total, {
        label: big(s),
        stun: SLEEP,
        push: aim(f, t),
        shake: 3,
        color: "#c084fc",
      });
      dim("#1e1b4b", 0.5, SLEEP + 0.3);
      ring(t.x, t.y, "#c4b5fd", 100 * u, 0.6, 6, 0.6);
      burst(t.x, t.y, 22, {
        kind: "dot",
        colors: cols,
        speed: [30, 160],
        size: [2, 5],
        life: [0.6, 1.1],
        g: -30,
        add: true,
      });
    };
    shout(f, s);
    fx(2.2 + SLEEP, {
      update(dt, el) {
        now = el;
        if (el < 0.9) {
          if (wing(dt))
            [-1, 1].forEach((sd) =>
              burst(f.x + sd * f.radius * 1.3, f.y - f.radius * 0.2, 2, {
                kind: "dot",
                colors: cols,
                angle: -Math.PI / 2 + sd * 0.9,
                spread: 0.5,
                speed: [50, 150],
                size: [2, 4.5],
                life: [0.6, 1.0],
                g: 20,
                add: true,
              }),
            );
        } else if (n < 9 && puff(dt)) {
          n++;
          const wob = rand(0, TAU),
            sz = rand(14, 22) * u,
            col = cols[n % cols.length];
          missile(f, t, {
            angle: aim(f, t) + rand(-0.6, 0.6),
            speed: rand(0.5, 0.7),
            r: 14,
            homing: 1.6,
            life: 1.9,
            tick: (m) => {
              m.x +=
                Math.cos(m.a + Math.PI / 2) * Math.sin(m.age * 9 + wob) * 1.1;
              m.y +=
                Math.sin(m.a + Math.PI / 2) * Math.sin(m.age * 9 + wob) * 1.1;
            },
            onHit: (m) => {
              arrived++;
              burst(m.x, m.y, 8, {
                kind: "dot",
                colors: cols,
                speed: [20, 130],
                size: [2, 5],
                life: [0.5, 0.9],
                g: -20,
                add: true,
              });
              if (arrived >= 4) sleepNow();
            },
            draw: (c, m) => {
              glow(c, m.x, m.y, sz * 2.4, col, 0.35);
              shape(c, "dot", m.x, m.y, sz * 0.5, col);
              shape(
                c,
                "star",
                m.x + Math.sin(m.age * 7) * sz * 0.5,
                m.y + Math.cos(m.age * 7) * sz * 0.4,
                sz * 0.25,
                "#ffffff",
              );
            },
          });
        }
        if (sleepAt !== null && el < sleepAt + SLEEP && zz(dt)) {
          burst(t.x + rand(-6, 6) * u, t.y - t.radius, 1, {
            kind: "zzz",
            color: "#e9d5ff",
            angle: -Math.PI / 2 + 0.4,
            spread: 0.2,
            speed: [30, 55],
            size: [8, 14],
            life: [1.0, 1.4],
          });
        }
      },
      draw(c, el) {
        if (el < 1.0) {
          const k = Math.min(1, el / 0.9),
            sw = Math.sin(el * 22);
          [-1, 1].forEach((sd) =>
            glow(
              c,
              f.x + sd * f.radius * 1.2,
              f.y - f.radius * 0.2 + sw * 4 * u,
              (26 + 26 * k) * u,
              sd > 0 ? "#c084fc" : "#f0abfc",
              0.35 + 0.3 * k,
            ),
          );
        }
        if (sleepAt !== null && el < sleepAt + SLEEP + 0.2) {
          glow(
            c,
            t.x,
            t.y,
            t.radius * 2.2,
            "#6366f1",
            0.28 + 0.12 * Math.sin(el * 4),
          );
          for (let i = 0; i < 4; i++) {
            const a = el * 1.6 + (i * TAU) / 4;
            shape(
              c,
              "star5",
              t.x + Math.cos(a) * t.radius * 1.6,
              t.y - t.radius * 0.6 + Math.sin(a) * t.radius * 0.5,
              6 * u,
              "#fde68a",
            );
          }
        }
      },
      at: [[2.1, sleepNow]],
    });
  },

  mirror_coat(f, t, s) {
    const u = unit(),
      IN = 0.95,
      REF = 1.15,
      Rm = () => f.radius * 2.1;
    const ang = () => aim(f, t),
      dist = () => Math.hypot(t.x - f.x, t.y - f.y);
    const mp = () => ({
      x: f.x + Math.cos(ang()) * Rm(),
      y: f.y + Math.sin(ang()) * Rm(),
    });
    const pane = (c, x, y, R, rot, a) => {
      c.save();
      c.translate(x, y);
      c.rotate(rot);
      c.globalAlpha = a;
      c.beginPath();
      for (let i = 0; i < 6; i++) {
        const q = (i * TAU) / 6;
        if (i) c.lineTo(Math.cos(q) * R, Math.sin(q) * R);
        else c.moveTo(R, 0);
      }
      c.closePath();
      const g = c.createLinearGradient(-R, -R, R, R);
      g.addColorStop(0, "rgba(224,242,254,0.55)");
      g.addColorStop(0.5, "rgba(165,180,252,0.18)");
      g.addColorStop(1, "rgba(244,114,182,0.4)");
      c.fillStyle = g;
      c.fill();
      c.strokeStyle = "#f0f9ff";
      c.lineWidth = 2 * u;
      c.stroke();
      c.restore();
    };
    shout(f, s);
    dim("#1e1b4b", 0.5, 2.1);
    fx(2.1, {
      draw(c, el) {
        const k = easeOut(Math.min(1, el / 0.5)),
          fade = el > 1.7 ? Math.max(0, 1 - (el - 1.7) / 0.35) : 1;
        if (fade > 0) {
          glow(c, f.x, f.y, f.radius * 2.4, "#a5b4fc", 0.25 * k * fade);
          for (let i = 0; i < 5; i++) {
            const q = ang() + (i - 2) * 0.42,
              pk = Math.min(1, Math.max(0, k * 1.4 - i * 0.12));
            pane(
              c,
              f.x + Math.cos(q) * Rm(),
              f.y + Math.sin(q) * Rm(),
              f.radius * 0.78 * pk,
              q + el * 0.4,
              0.9 * fade * pk,
            );
          }
          const gl = (el * 1.4) % 1;
          if (el > 0.4 && el < 1.7)
            glow(
              c,
              f.x + Math.cos(ang() + (gl - 0.5) * 1.6) * Rm(),
              f.y + Math.sin(ang() + (gl - 0.5) * 1.6) * Rm(),
              18 * u,
              "#ffffff",
              0.7,
            );
        }
        if (el > 0.5 && el < IN) {
          const w = (6 + (20 * (el - 0.5)) / (IN - 0.5)) * u;
          beamBody(
            c,
            t.x,
            t.y,
            ang() + Math.PI,
            dist() - Rm(),
            w,
            ["#f5d0fe", "#a855f7", "#581c87"],
            el * 18,
            2,
          );
        }
        if (el > REF && el < REF + 0.6) {
          const p = (el - REF) / 0.6,
            w =
              (14 + 66 * Math.sin((Math.min(1, p * 1.6) * Math.PI) / 2)) *
              (1 - p * p) *
              u,
            m = mp();
          beamBody(
            c,
            m.x,
            m.y,
            ang(),
            Math.max(10, dist() - Rm()),
            Math.max(2, w),
            ["#ffffff", "#a5f3fc", "#f472b6"],
            el * 20,
            3,
          );
          glow(c, m.x, m.y, Math.max(2, w * 1.6), "#ffffff", 0.7);
        }
      },
      at: [
        [
          IN,
          () => {
            const m = mp();
            flash("#ffffff", 0.45, 0.2);
            crack(m.x, m.y, "#e0f2fe", 90 * u, 0.5);
            ring(m.x, m.y, "#e0f2fe", 120 * u, 0.4, 8);
            ring(m.x, m.y, "#a855f7", 70 * u, 0.3, 5);
            burst(m.x, m.y, 22, {
              kind: "shard",
              colors: ["#e0f2fe", "#a5b4fc", "#ffffff"],
              speed: [100, 380],
              size: [2, 6],
              g: 260,
              face: true,
            });
          },
        ],
        [
          REF,
          () => {
            const m = mp();
            flash("#ffffff", 0.5, 0.2);
            ring(m.x, m.y, "#f9a8d4", 150 * u, 0.4, 10);
          },
        ],
        [
          REF + 0.1,
          () => {
            hit(f, t, skillDmg(f, s.damage || [13, 17]), {
              label: big(s),
              stun: s.stun || 0.5,
              push: ang(),
              shake: 14,
              color: "#a5f3fc",
            });
            ring(t.x, t.y, "#a5f3fc", 190 * u, 0.6, 14);
            ring(t.x, t.y, "#f472b6", 120 * u, 0.45, 8, 0.5);
            crack(t.x, t.y, "#a5f3fc", 150 * u, 0.7);
            burst(t.x, t.y, 34, {
              kind: "shard",
              colors: ["#ffffff", "#a5f3fc", "#f9a8d4"],
              speed: [120, 480],
              size: [2, 7],
              g: 200,
              face: true,
            });
            burst(t.x, t.y, 14, {
              kind: "star",
              colors: ["#ffffff", "#f0abfc"],
              speed: [60, 300],
              size: [2, 5],
              add: true,
            });
          },
        ],
      ],
    });
  },

  metronome(f, t, s) {
    const u = unit(),
      REVEAL = 1.2;
    const kinds = [
      "flame",
      "drop",
      "leaf",
      "star5",
      "heart",
      "shard",
      "petal",
      "feather",
      "note",
      "rock",
      "bubble",
    ];
    const cols = ["#f9a8d4", "#fde68a", "#a5f3fc", "#c4b5fd", "#bbf7d0"];
    const noteT = every(0.1);
    const bad = (k) =>
      !k || k === s.type || k === "transform" || k === "metronome";
    const pool = [];
    (window.CHARACTER_DB || []).forEach((ch) => {
      const k = ch && ch.skill;
      if (k && !bad(k.type) && window.SKILLS[k.type]) pool.push(k);
    });
    Object.keys(window.SKILLS).forEach((key) => {
      if (bad(key) || pool.some((p) => p.type === key)) return;
      pool.push({
        type: key,
        name: key.replace(/_/g, " ").replace(/\b\w/g, (m) => m.toUpperCase()),
        damage: [9, 12],
      });
    });
    const pick = pool.length
      ? Object.assign({}, pool[Math.floor(Math.random() * pool.length)])
      : null;
    shout(f, s);
    dim("#500724", 0.35, 1.5);
    fx(1.5, {
      update(dt, el) {
        if (el < REVEAL && noteT(dt))
          burst(f.x + rand(-1, 1) * f.radius * 1.4, f.y - f.radius, 1, {
            kind: "note",
            colors: cols,
            angle: -Math.PI / 2,
            spread: 0.7,
            speed: [50, 130],
            size: [5, 9],
            life: [0.6, 1.0],
            g: 30,
            add: true,
          });
      },
      draw(c, el) {
        const a =
          Math.min(1, el / 0.25) *
          (el > REVEAL ? Math.max(0, 1 - (el - REVEAL) / 0.2) : 1);
        if (a <= 0) return;
        const sw = Math.sin(el * 12) * 0.55,
          px = f.x,
          py = f.y - f.radius - 14 * u;
        const rx = px + Math.sin(sw) * 64 * u,
          ry = py - 14 * u - Math.cos(sw) * 64 * u;
        c.save();
        c.globalAlpha = a;
        c.fillStyle = "#fbcfe8";
        c.strokeStyle = "#be185d";
        c.lineWidth = 2.5 * u;
        c.lineCap = "round";
        c.beginPath();
        c.moveTo(px - 18 * u, py + 6 * u);
        c.lineTo(px + 18 * u, py + 6 * u);
        c.lineTo(px, py - 26 * u);
        c.closePath();
        c.fill();
        c.stroke();
        c.beginPath();
        c.moveTo(px, py - 14 * u);
        c.lineTo(rx, ry);
        c.stroke();
        c.fillStyle = "#f472b6";
        c.beginPath();
        c.arc(lerp(px, rx, 0.65), lerp(py - 14 * u, ry, 0.65), 6 * u, 0, TAU);
        c.fill();
        c.stroke();
        c.restore();
        const sx = f.x,
          sy = f.y - f.radius - 120 * u,
          idx = Math.floor(el * 16);
        glow(c, sx, sy, 44 * u, cols[idx % cols.length], 0.5 * a);
        shape(
          c,
          kinds[idx % kinds.length],
          sx,
          sy,
          17 * u,
          cols[(idx + 2) % cols.length],
        );
      },
      at: [
        [
          REVEAL,
          () => {
            flash("#fdf2f8", 0.5, 0.25);
            ring(f.x, f.y - f.radius, "#f9a8d4", 100 * u, 0.5, 8);
            burst(f.x, f.y - f.radius - 40 * u, 22, {
              kind: "star",
              colors: cols,
              speed: [80, 300],
              size: [2.5, 6],
              add: true,
            });
            const fallback = () =>
              hit(f, t, skillDmg(f, [8, 11]), {
                label: big(s),
                stun: 0.3,
                push: aim(f, t),
                shake: 6,
                color: "#f9a8d4",
              });
            if (!pick) {
              fallback();
              return;
            }
            try {
              if (window.SFX && typeof window.SFX[pick.type] === "function")
                window.SFX[pick.type]();
              window.SKILLS[pick.type](f, t, pick);
            } catch (e) {
              console.warn("Metronome: jurus acak gagal dijalankan", e);
              fallback();
            }
          },
        ],
      ],
    });
  },

  heal_pulse(f, t, s) {
    const u = unit(),
      HEAL = 0.75,
      BLAST = 1.2,
      amt = s.heal || 6,
      rv = 520 * u;
    const raw =
      typeof fighters === "function"
        ? fighters()
        : typeof fighters === "undefined"
          ? []
          : fighters;
    const allies = (Array.isArray(raw) ? raw : []).filter(
      (a) => a && a !== f && a !== t && a.team === f.team && a.hp > 0,
    );
    const team = [f].concat(allies),
      pulse = every(0.07);
    let hitDone = false;
    const heart = (c, x, y, R, col, w, a) => {
      c.save();
      c.globalAlpha = a;
      c.strokeStyle = col;
      c.lineWidth = w;
      c.lineJoin = "round";
      c.beginPath();
      for (let i = 0; i <= 48; i++) {
        const q = (i / 48) * TAU,
          hx = 16 * Math.pow(Math.sin(q), 3);
        const hy = -(
          13 * Math.cos(q) -
          5 * Math.cos(2 * q) -
          2 * Math.cos(3 * q) -
          Math.cos(4 * q)
        );
        const px = x + (hx / 17) * R,
          py = y + (hy / 17) * R - R * 0.1;
        if (i) c.lineTo(px, py);
        else c.moveTo(px, py);
      }
      c.closePath();
      c.stroke();
      c.restore();
    };
    const strike = () => {
      if (hitDone) return;
      hitDone = true;
      hit(f, t, skillDmg(f, s.damage || [8, 10]), {
        label: big(s),
        stun: s.stun || 0.3,
        push: aim(f, t),
        shake: 9,
        color: "#fb7185",
      });
      ring(t.x, t.y, "#fb7185", 120 * u, 0.4, 9);
      burst(t.x, t.y, 22, {
        kind: "heart",
        colors: ["#fda4af", "#fb7185", "#fbcfe8"],
        speed: [90, 330],
        size: [4, 10],
        g: -30,
      });
    };
    shout(f, s);
    dim("#500724", 0.35, 2.0);
    fx(2.2, {
      update(dt, el) {
        if (el < HEAL && pulse(dt))
          burst(f.x + rand(-1, 1) * f.radius, f.y + f.radius * 0.5, 1, {
            kind: "heart",
            colors: ["#fda4af", "#fb7185", "#fbcfe8"],
            angle: -Math.PI / 2,
            spread: 0.5,
            speed: [50, 110],
            size: [4, 8],
            life: [0.7, 1.1],
            g: -20,
          });
        if (
          !hitDone &&
          el > BLAST &&
          (el - BLAST) * rv >= Math.hypot(t.x - f.x, t.y - f.y)
        )
          strike();
      },
      draw(c, el) {
        if (el < BLAST) {
          const k = Math.min(1, el / BLAST),
            beat = 1 + 0.08 * Math.sin(el * 14);
          glow(c, f.x, f.y, f.radius * 2.2, "#fda4af", 0.25 + 0.3 * k);
          heart(
            c,
            f.x,
            f.y - f.radius * 0.1,
            f.radius * (0.8 + 1.0 * k) * beat,
            "#fecdd3",
            4 * u,
            0.4 + 0.5 * k,
          );
        }
        if (el > HEAL && el < HEAL + 0.7)
          team.forEach((a) =>
            glow(
              c,
              a.x,
              a.y,
              a.radius * 2.4,
              "#86efac",
              0.4 * (1 - (el - HEAL) / 0.7),
            ),
          );
        if (el > BLAST) {
          const R0 = (el - BLAST) * rv;
          [
            ["#fff1f2", 6],
            ["#fda4af", 4.5],
            ["#fb7185", 3],
          ].forEach((q, j) => {
            const R = R0 - j * 40 * u;
            if (R < 10) return;
            const a = Math.max(0, 1 - R / (700 * u));
            if (a > 0) heart(c, f.x, f.y, R, q[0], q[1] * u, a);
          });
          if (R0 < 220 * u) glow(c, f.x, f.y, R0 * 1.2 + 20, "#fb7185", 0.3);
        }
      },
      at: [
        [
          HEAL,
          () => {
            team.forEach((a) => {
              heal(a, amt);
              ring(a.x, a.y, "#86efac", 110 * u, 0.5, 7);
              ring(a.x, a.y, "#fda4af", 70 * u, 0.4, 5, 0.5);
              burst(a.x, a.y, 16, {
                kind: "heart",
                colors: ["#fda4af", "#fb7185", "#86efac"],
                speed: [50, 200],
                size: [4, 9],
                g: -60,
              });
              burst(a.x, a.y, 10, {
                kind: "star",
                colors: ["#bbf7d0", "#ffffff"],
                speed: [40, 180],
                size: [2, 4],
                g: -40,
                add: true,
              });
            });
            flash("#d1fae5", 0.25, 0.2);
          },
        ],
        [
          BLAST,
          () => {
            flash("#fecdd3", 0.5, 0.3);
            ring(f.x, f.y, "#fb7185", 150 * u, 0.4, 12);
            burst(f.x, f.y, 30, {
              kind: "heart",
              colors: ["#fda4af", "#fb7185", "#fbcfe8"],
              speed: [120, 420],
              size: [5, 12],
              g: -20,
            });
          },
        ],
        [BLAST + 0.95, strike],
      ],
    });
  },

  power_gem(f, t, s) {
    const u = unit(),
      total = skillDmg(f, s.damage || [11, 14]),
      per = Math.max(1, Math.floor(total / 6)),
      lastD = Math.max(1, total - per * 5);
    const GEM = [
      "#fb7185",
      "#f472b6",
      "#67e8f9",
      "#fde68a",
      "#c4b5fd",
      "#86efac",
    ];
    const gems = GEM.map((col, i) => ({ col, a: (i * TAU) / 6, out: false }));
    const coral = [-3, -2, -1, 0, 1, 2, 3].map((i) => ({
      a: -Math.PI / 2 + i * 0.5,
      len: rand(60, 95) * u,
      side: rand(0.35, 0.6),
      bx: i * 16 * u,
    }));
    let n = 0,
      hits = 0,
      orb = 0;
    const sp = every(0.05),
      fire = every(0.1);
    const orbitPos = (g) => ({
      x: f.x + Math.cos(g.a + orb) * 90 * u,
      y: f.y - f.radius * 0.3 + Math.sin(g.a + orb) * 54 * u,
    });
    const gemDraw = (c, x, y, r, col, rot) => {
      c.save();
      c.translate(x, y);
      c.rotate(rot);
      c.fillStyle = col;
      c.beginPath();
      c.moveTo(0, -r);
      c.lineTo(r * 0.7, 0);
      c.lineTo(0, r);
      c.lineTo(-r * 0.7, 0);
      c.closePath();
      c.fill();
      c.strokeStyle = "rgba(255,255,255,0.85)";
      c.lineWidth = 1.5 * u;
      c.stroke();
      c.beginPath();
      c.moveTo(0, -r);
      c.lineTo(0, r);
      c.moveTo(-r * 0.7, 0);
      c.lineTo(r * 0.7, 0);
      c.stroke();
      c.restore();
    };
    const launch = (g) => {
      g.out = true;
      const p = orbitPos(g);
      missile(f, t, {
        x: p.x,
        y: p.y,
        angle: aim(f, t) + rand(-0.4, 0.4),
        speed: 1.05,
        r: 12,
        homing: 2.4,
        life: 1.5,
        tick: (m) => {
          if (Math.random() < 0.7)
            burst(m.x, m.y, 1, {
              kind: "star",
              color: g.col,
              speed: [10, 60],
              size: [1.5, 3],
              life: [0.25, 0.4],
              add: true,
            });
        },
        onHit: (m) => {
          hits++;
          const last = hits === 6;
          hit(f, t, last ? lastD : per, {
            label: last ? big(s) : "",
            stun: last ? s.stun || 0.35 : 0,
            push: m.a,
            shake: last ? 10 : 3,
            color: g.col,
          });
          burst(m.x, m.y, last ? 30 : 12, {
            kind: "shard",
            colors: [g.col, "#ffffff"],
            speed: [100, 340],
            size: [2, 5],
            g: 260,
            face: true,
          });
          ring(m.x, m.y, g.col, (last ? 130 : 60) * u, 0.4, last ? 10 : 5);
          if (last) {
            flash("#fdf2f8", 0.5, 0.25);
            crack(m.x, m.y, "#f472b6", 110 * u, 0.6);
          }
        },
        draw: (c, m) => {
          glow(c, m.x, m.y, 30 * u, g.col, 0.6);
          gemDraw(c, m.x, m.y, 11 * u, g.col, m.age * 8);
        },
      });
    };
    shout(f, s);
    dim("#4c0519", 0.4, 2.3);
    fx(2.3, {
      update(dt, el) {
        orb += dt * (5 + 14 * Math.min(1, el / 1.0));
        if (el < 0.9 && sp(dt)) {
          const a = rand(0, TAU);
          burst(f.x + Math.cos(a) * 90 * u, f.y + Math.sin(a) * 60 * u, 1, {
            kind: "star",
            colors: ["#fde68a", "#f9a8d4", "#a5f3fc"],
            angle: a + Math.PI,
            spread: 0.2,
            speed: [60, 120],
            size: [2, 4],
            life: [0.4, 0.6],
            add: true,
          });
        }
        if (el >= 1.0 && n < 6 && fire(dt)) launch(gems[n++]);
      },
      under(c, el) {
        const k = easeOut(Math.min(1, el / 0.55)),
          a = el > 1.8 ? Math.max(0, 1 - (el - 1.8) / 0.4) : 1;
        if (a <= 0) return;
        c.save();
        c.globalAlpha = a;
        c.lineCap = "round";
        const by = f.y + f.radius * 0.7;
        coral.forEach((cr) => {
          const x0 = f.x + cr.bx,
            y0 = by,
            x1 = x0 + Math.cos(cr.a) * cr.len * k,
            y1 = y0 + Math.sin(cr.a) * cr.len * k;
          c.strokeStyle = "#be123c";
          c.lineWidth = 11 * u;
          c.beginPath();
          c.moveTo(x0, y0);
          c.lineTo(x1, y1);
          c.stroke();
          c.strokeStyle = "#fb7185";
          c.lineWidth = 7 * u;
          c.beginPath();
          c.moveTo(x0, y0);
          c.lineTo(x1, y1);
          c.stroke();
          [-1, 1].forEach((sd) => {
            const mx = lerp(x0, x1, cr.side),
              my = lerp(y0, y1, cr.side),
              ta = cr.a + sd * 0.7;
            c.strokeStyle = "#fda4af";
            c.lineWidth = 5 * u;
            c.beginPath();
            c.moveTo(mx, my);
            c.lineTo(
              mx + Math.cos(ta) * cr.len * 0.4 * k,
              my + Math.sin(ta) * cr.len * 0.4 * k,
            );
            c.stroke();
          });
        });
        c.restore();
      },
      draw(c, el) {
        if (el < 1.5) {
          const k = Math.min(1, el / 0.9);
          glow(
            c,
            f.x,
            f.y,
            f.radius * (1.8 + 0.3 * Math.sin(el * 10)),
            "#f472b6",
            0.2 + 0.25 * k,
          );
        }
        gems.forEach((g) => {
          if (g.out) return;
          const p = orbitPos(g);
          glow(c, p.x, p.y, 28 * u, g.col, 0.55);
          gemDraw(c, p.x, p.y, 11 * u, g.col, orb * 0.8);
        });
      },
      at: [
        [
          0.05,
          () => {
            crack(f.x, f.y + f.radius * 0.7, "#fb7185", 120 * u, 0.6);
            ring(f.x, f.y + f.radius * 0.7, "#fda4af", 140 * u, 0.5, 8, 0.45);
            burst(f.x, f.y + f.radius * 0.7, 14, {
              kind: "rock",
              colors: ["#fb7185", "#9f1239", "#fda4af"],
              angle: -Math.PI / 2,
              spread: 1.2,
              speed: [120, 300],
              size: [3, 7],
              g: 520,
              face: true,
            });
          },
        ],
        [
          1.0,
          () => {
            flash("#fdf2f8", 0.3, 0.2);
            ring(f.x, f.y, "#f9a8d4", 150 * u, 0.4, 9);
          },
        ],
      ],
    });
  },

  petal_blizzard(f, t, s) {
    const u = unit(),
      total = skillDmg(f, s.damage || [12, 15]),
      per = Math.max(1, Math.round((total * 0.75) / 8));
    const BLOOM = 0.9,
      FIN = 2.05;
    let n = 0,
      hits = 0;
    const tick = every(0.045),
      amb = every(0.03),
      sun = every(0.05);
    const sunPos = () => ({ x: f.x, y: f.y - f.radius - 120 * u });
    const PET = ["#fde047", "#fbbf24", "#fb923c"];
    shout(f, s);
    flash("#fef9c3", 0.4, 0.3);
    dim("#78350f", 0.28, 2.5);
    fx(2.5, {
      update(dt, el) {
        if (el < BLOOM && sun(dt))
          burst(f.x + rand(-1, 1) * f.radius * 1.2, f.y + f.radius * 0.5, 1, {
            kind: "petal",
            colors: PET,
            angle: -Math.PI / 2,
            spread: 0.6,
            speed: [90, 190],
            size: [4, 8],
            life: [0.6, 1.0],
            g: -30,
            vr: 5,
          });
        if (el >= BLOOM && el < FIN - 0.1) {
          if (n < 26 && tick(dt)) {
            n++;
            const wob = rand(0, TAU),
              col = n % 3 ? "#fde047" : "#fb923c",
              sz = rand(8, 13) * u;
            missile(f, t, {
              angle: aim(f, t) + Math.sin(n * 0.8) * 1.1,
              speed: rand(0.85, 1.15),
              r: 10,
              homing: 2.4,
              life: 1.6,
              tick: (m) => {
                m.x +=
                  Math.cos(m.a + Math.PI / 2) *
                  Math.sin(m.age * 13 + wob) *
                  1.4;
                m.y +=
                  Math.sin(m.a + Math.PI / 2) *
                  Math.sin(m.age * 13 + wob) *
                  1.4;
              },
              onHit: (m) => {
                burst(m.x, m.y, 6, {
                  kind: "petal",
                  colors: PET,
                  speed: [70, 240],
                  size: [3, 6],
                  g: 120,
                  vr: 9,
                });
                if (hits < 8) {
                  hits++;
                  hit(f, t, per, { label: "", shake: 2, color: "#fbbf24" });
                }
              },
              draw: (c, m) => {
                glow(c, m.x, m.y, sz * 2.2, col, 0.4);
                shape(c, "petal", m.x, m.y, sz, col);
              },
            });
          }
          if (amb(dt)) {
            const a = rand(0, TAU),
              r = rand(40, 120) * u;
            burst(t.x + Math.cos(a) * r, t.y + Math.sin(a) * r * 0.7, 1, {
              kind: "petal",
              colors: PET,
              angle: a + Math.PI / 2,
              spread: 0.3,
              speed: [140, 260],
              size: [3, 7],
              life: [0.4, 0.7],
              vr: 10,
            });
          }
        }
      },
      draw(c, el) {
        const sp = sunPos(),
          k = easeOut(Math.min(1, el / 0.8)),
          fadeA = el > FIN ? Math.max(0, 1 - (el - FIN) / 0.4) : 1;
        if (fadeA <= 0) return;
        const R = (22 + 34 * k) * u * (1 + 0.04 * Math.sin(el * 10));
        glow(c, sp.x, sp.y, R * 3.2, "#fbbf24", 0.55 * fadeA);
        c.save();
        c.translate(sp.x, sp.y);
        c.rotate(el * 0.8);
        c.globalAlpha = fadeA * k;
        c.strokeStyle = "#fde047";
        c.lineWidth = 3 * u;
        c.lineCap = "round";
        for (let i = 0; i < 14; i++) {
          const a = (i * TAU) / 14,
            r0 = R * 1.25,
            r1 = R * (i % 2 ? 1.7 : 2.1);
          c.beginPath();
          c.moveTo(Math.cos(a) * r0, Math.sin(a) * r0);
          c.lineTo(Math.cos(a) * r1, Math.sin(a) * r1);
          c.stroke();
        }
        c.restore();
        glow(c, sp.x, sp.y, R * 1.3, "#fffbeb", 0.9 * fadeA);
        shape(c, "dot", sp.x, sp.y, R, "#fef08a");
      },
      at: [
        [
          FIN,
          () => {
            hit(f, t, Math.max(1, total - per * 8), {
              label: big(s),
              stun: s.stun || 0.3,
              push: aim(f, t),
              shake: 12,
              color: "#fbbf24",
            });
            flash("#fef9c3", 0.6, 0.3);
            ring(t.x, t.y, "#fbbf24", 170 * u, 0.55, 12);
            ring(t.x, t.y, "#fef08a", 110 * u, 0.4, 7, 0.5);
            burst(t.x, t.y, 40, {
              kind: "petal",
              colors: PET,
              speed: [120, 460],
              size: [4, 10],
              life: [0.6, 1.1],
              g: 100,
              vr: 9,
            });
            burst(t.x, t.y, 14, {
              kind: "star",
              colors: ["#fffbeb", "#fde047"],
              speed: [60, 280],
              size: [2, 5],
              add: true,
            });
          },
        ],
      ],
    });
  },

  rollout(f, t, s) {
    const u = unit(),
      total = skillDmg(f, s.damage || [12, 15]),
      S = { x: f.x, y: f.y },
      CURL = 0.65;
    const W = [0.1, 0.15, 0.2, 0.25, 0.3];
    const D = W.slice(0, 4).map((w) => Math.max(1, Math.floor(total * w)));
    D.push(Math.max(1, total - D.reduce((a, b) => a + b, 0)));
    const legs = [
      { k: "hit", d: 0.13, i: 0 },
      { k: "away", d: 0.1, o: 1, q: 0.55 },
      { k: "hit", d: 0.13, i: 1 },
      { k: "away", d: 0.1, o: -1, q: 0.5 },
      { k: "hit", d: 0.13, i: 2 },
      { k: "away", d: 0.1, o: 1, q: 0.45 },
      { k: "hit", d: 0.13, i: 3 },
      { k: "away", d: 0.1, o: -1, q: 0.4 },
      { k: "hit", d: 0.15, i: 4 },
      { k: "home", d: 0.25 },
    ];
    let cum = CURL;
    legs.forEach((l) => {
      l.t0 = cum;
      cum += l.d;
      l.t1 = cum;
    });
    let li = 0,
      from = null;
    const dust = every(0.03);
    const dest = (l) => {
      const ang = Math.atan2(t.y - S.y, t.x - S.x),
        stop = (f.radius + t.radius) * 0.85;
      if (l.k === "hit")
        return { x: t.x - Math.cos(ang) * stop, y: t.y - Math.sin(ang) * stop };
      if (l.k === "away")
        return {
          x: lerp(t.x, S.x, l.q) - Math.sin(ang) * l.o * 70 * u,
          y: lerp(t.y, S.y, l.q) + Math.cos(ang) * l.o * 70 * u,
        };
      return S;
    };
    const arrive = (l) => {
      if (l.k === "hit") {
        const last = l.i === 4;
        hit(f, t, D[l.i], {
          label: last ? big(s) : "",
          stun: last ? s.stun || 0.3 : 0,
          push: aim(f, t),
          shake: 3 + l.i * 2,
          color: "#f9a8d4",
        });
        ring(t.x, t.y, "#f9a8d4", (70 + l.i * 18) * u, 0.35, 5 + l.i);
        burst(t.x, t.y, 8 + l.i * 4, {
          kind: "rock",
          colors: ["#d6c4a8", "#a8a29e", "#fbcfe8"],
          speed: [100, 280 + l.i * 40],
          size: [2, 6],
          g: 420,
          face: true,
        });
        if (last) {
          flash("#fdf2f8", 0.5, 0.25);
          crack(t.x, t.y, "#ec4899", 130 * u, 0.6);
        }
      } else if (l.k === "home") {
        heal(f, s.heal || 4);
        ring(f.x, f.y, "#ffffff", 100 * u, 0.5, 7);
        burst(f.x, f.y - f.radius, 14, {
          kind: "drop",
          colors: ["#ffffff", "#fce7f3"],
          angle: -Math.PI / 2,
          spread: 1.0,
          speed: [80, 200],
          size: [3, 6],
          g: 380,
        });
        burst(f.x, f.y, 8, {
          kind: "heart",
          colors: ["#fda4af", "#fbcfe8"],
          speed: [40, 140],
          size: [4, 8],
          g: -50,
        });
      }
    };
    shout(f, s);
    dim("#500724", 0.35, 2.1);
    fx(cum + 0.4, {
      update(dt, el) {
        if (el < CURL) return;
        if (li < legs.length) {
          const l = legs[li];
          if (!from) from = { x: f.x, y: f.y };
          const to = dest(l),
            k = Math.min(1, (el - l.t0) / l.d),
            e = easeOut(k);
          f.x = lerp(from.x, to.x, e);
          f.y = lerp(from.y, to.y, e);
          f.vx = 0;
          f.vy = 0;
          f.hold = Math.max(f.hold || 0, 0.12);
          if (dust(dt))
            burst(f.x, f.y + f.radius * 0.7, 2, {
              kind: "dot",
              colors: ["#e7d5b8", "#d6c4a8", "#ffffff"],
              speed: [20, 90],
              size: [3, 7],
              life: [0.3, 0.5],
              g: -10,
            });
          if (k >= 1) {
            arrive(l);
            li++;
            from = null;
          }
        }
      },
      draw(c, el) {
        if (el < CURL) {
          const k = Math.min(1, el / CURL);
          glow(
            c,
            f.x,
            f.y,
            f.radius * (1.5 + 0.5 * k + 0.1 * Math.sin(el * 16)),
            "#f472b6",
            0.3 + 0.4 * k,
          );
          return;
        }
        if (li >= legs.length) return;
        const R = f.radius * 1.12;
        glow(c, f.x, f.y, R * 1.8, "#f472b6", 0.35);
        c.save();
        c.translate(f.x, f.y);
        c.rotate(el * 24);
        const g = c.createRadialGradient(0, 0, R * 0.2, 0, 0, R);
        g.addColorStop(0, "rgba(251,207,232,0)");
        g.addColorStop(1, "rgba(236,72,153,0.5)");
        c.fillStyle = g;
        c.beginPath();
        c.arc(0, 0, R, 0, TAU);
        c.fill();
        c.strokeStyle = "rgba(255,255,255,0.75)";
        c.lineWidth = 3 * u;
        c.lineCap = "round";
        for (let i = 0; i < 3; i++) {
          c.beginPath();
          c.arc(0, 0, R * 0.85, (i * TAU) / 3, (i * TAU) / 3 + 1.0);
          c.stroke();
        }
        c.restore();
      },
      end() {
        if (li < legs.length) {
          f.x = S.x;
          f.y = S.y;
        }
      },
      at: [
        [
          0.15,
          () => {
            crack(f.x, f.y + f.radius * 0.7, "#ec4899", 110 * u, 0.5);
            ring(f.x, f.y + f.radius * 0.7, "#fbcfe8", 130 * u, 0.5, 8, 0.45);
            burst(f.x, f.y + f.radius * 0.7, 12, {
              kind: "rock",
              colors: ["#d6c4a8", "#a8a29e"],
              angle: -Math.PI / 2,
              spread: 1.3,
              speed: [100, 260],
              size: [3, 7],
              g: 520,
              face: true,
            });
          },
        ],
      ],
    });
  },
  moonblast(f, t, s) {
    const u = unit(), FIRE = 1.15, total = skillDmg(f, s.damage || [12, 15]);
    const puff = every(0.055), spark = every(0.045), trail = every(0.035);
    const moonPos = () => ({ x: f.x, y: f.y - f.radius - 115 * u });
    const clouds = Array.from({ length: 8 }, (_, i) => ({
      a: i * TAU / 8,
      rx: rand(1.15, 1.45),
      ry: rand(0.75, 0.95),
      r: rand(13, 19)
    }));

    shout(f, s);
    dim('#0f172a', 0.58, 2.35);

    fx(2.35, {
      update(dt, el) {
        const mp = moonPos();
        if (el < 0.85 && puff(dt)) {
          const a = rand(0, TAU);
          burst(f.x + Math.cos(a) * f.radius * 1.1, f.y + Math.sin(a) * f.radius * 0.8, 1, {
            kind: 'bubble', colors: ['#ffffff', '#e0f2fe', '#f8fafc'], angle: a + Math.PI, spread: 0.25,
            speed: [50, 110], size: [6, 12], life: [0.5, 0.8], g: -25
          });
        }
        if (el > 0.3 && el < FIRE && spark(dt)) {
          const a = rand(0, TAU), d = rand(75, 130) * u;
          burst(mp.x + Math.cos(a) * d, mp.y + Math.sin(a) * d, 1, {
            kind: 'star5', colors: ['#fbcfe8', '#fde68a', '#bae6fd'], angle: a + Math.PI, spread: 0.15,
            speed: [150, 230], size: [2.5, 5], life: [0.4, 0.55], add: true
          });
        }
        if (el > FIRE && el < FIRE + 0.55 && trail(dt)) {
          const k = rand(0.15, 0.9), bx = lerp(mp.x, t.x, k), by = lerp(mp.y, t.y, k);
          burst(bx + rand(-18, 18) * u, by + rand(-18, 18) * u, 1, {
            kind: 'feather', colors: ['#ffffff', '#e0f2fe', '#fbcfe8'], speed: [40, 120], size: [4, 8], life: [0.5, 0.8], vr: 7
          });
        }
      },
      under(c, el) {
        if (el > 1.35) return;
        const a = Math.min(1, el / 0.3) * (el > 1.05 ? Math.max(0, 1 - (el - 1.05) / 0.3) : 1);
        const R = f.radius * (1.35 + 0.25 * Math.sin(el * 8));
        c.save(); c.translate(f.x, f.y + f.radius * 0.65); c.scale(1, 0.38); c.globalAlpha = 0.65 * a;
        c.strokeStyle = '#bae6fd'; c.lineWidth = 3 * u;
        c.beginPath(); c.arc(0, 0, R, 0, TAU); c.stroke();
        c.strokeStyle = '#f9a8d4'; c.lineWidth = 1.5 * u;
        c.beginPath(); c.arc(0, 0, R * 0.72, 0, TAU); c.stroke();
        c.restore();
      },
      draw(c, el) {
        const mp = moonPos();

        if (el < 1.35) {
          const k = easeOut(Math.min(1, el / 0.55));
          const out = el > 0.95 ? Math.max(0, 1 - (el - 0.95) / 0.4) : 1;
          glow(c, f.x, f.y, f.radius * 2.1, '#bae6fd', 0.35 * k * out);
          clouds.forEach((cl, idx) => {
            const ang = cl.a + el * 3.8;
            const cx = f.x + Math.cos(ang) * f.radius * cl.rx * k;
            const cy = f.y + Math.sin(ang) * f.radius * cl.ry * k;
            const rr = cl.r * u * k * (0.92 + 0.08 * Math.sin(el * 12 + idx));
            c.save(); c.globalAlpha = 0.92 * out;
            glow(c, cx, cy, rr * 1.6, '#e0f2fe', 0.35);
            shape(c, 'bubble', cx, cy, rr, idx % 3 === 0 ? '#f0f9ff' : '#ffffff');
            c.restore();
          });
        }

        if (el > 0.25 && el < FIRE + 0.5) {
          const mk = easeOut(Math.min(1, (el - 0.25) / 0.65));
          const mout = el > FIRE + 0.15 ? Math.max(0, 1 - (el - (FIRE + 0.15)) / 0.35) : 1;
          const R = (16 + 26 * mk) * u * (1 + 0.04 * Math.sin(el * 14));
          glow(c, mp.x, mp.y, R * 3.2, '#f472b6', 0.45 * mk * mout);
          glow(c, mp.x, mp.y, R * 2.0, '#fde68a', 0.55 * mk * mout);
          c.save(); c.globalAlpha = mout;
          const g = c.createRadialGradient(mp.x - R * 0.25, mp.y - R * 0.25, R * 0.1, mp.x, mp.y, R);
          g.addColorStop(0, '#fffbeb');
          g.addColorStop(0.65, '#fbcfe8');
          g.addColorStop(1, '#c4b5fd');
          c.fillStyle = g; c.beginPath(); c.arc(mp.x, mp.y, R, 0, TAU); c.fill();
          c.restore();
        }

        if (el > FIRE && el < FIRE + 0.55) {
          const p = (el - FIRE) / 0.55;
          const ang = Math.atan2(t.y - mp.y, t.x - mp.x);
          const dist = Math.hypot(t.x - mp.x, t.y - mp.y);
          const w = (16 + 52 * Math.sin(Math.min(1, p * 1.8) * Math.PI / 2)) * (1 - p * p) * u;
          beamBody(c, mp.x, mp.y, ang, dist, Math.max(3, w), ['#fffbeb', '#f9a8d4', '#7dd3fc'], el * 24, 3);
          glow(c, mp.x, mp.y, Math.max(4, w * 1.8), '#fbcfe8', 0.7);
          glow(c, t.x, t.y, Math.max(4, w * 2.1), '#f472b6', 0.65);
        }
      },
      at: [
        [0.75, () => {
          heal(f, s.heal || 4);
          ring(f.x, f.y, '#bae6fd', 125 * u, 0.5, 8);
          ring(f.x, f.y, '#fbcfe8', 85 * u, 0.4, 5, 0.5);
          burst(f.x, f.y, 16, { kind: 'star', colors: ['#ffffff', '#bae6fd', '#fde68a'], speed: [50, 200], size: [2.5, 5], g: -40, add: true });
        }],
        [FIRE, () => {
          const mp = moonPos();
          flash('#fdf2f8', 0.5, 0.25);
          ring(mp.x, mp.y, '#fbcfe8', 140 * u, 0.45, 10);
          burst(mp.x, mp.y, 20, { kind: 'star5', colors: ['#fffbeb', '#f9a8d4', '#7dd3fc'], speed: [90, 320], size: [3, 6], add: true });
        }],
        [FIRE + 0.12, () => {
          const ang = Math.atan2(t.y - moonPos().y, t.x - moonPos().x);
          hit(f, t, total, { label: big(s), stun: s.stun || 0.45, push: ang, shake: 13, color: '#f9a8d4' });
          flash('#fce7f3', 0.75, 0.35);
          ring(t.x, t.y, '#f9a8d4', 185 * u, 0.6, 14);
          ring(t.x, t.y, '#7dd3fc', 120 * u, 0.45, 8, 0.5);
          crack(t.x, t.y, '#ec4899', 135 * u, 0.7);
          burst(t.x, t.y, 28, { kind: 'star5', colors: ['#fffbeb', '#f9a8d4', '#7dd3fc', '#c4b5fd'], speed: [110, 460], size: [3, 8], life: [0.5, 1.1], add: true });
          burst(t.x, t.y, 18, { kind: 'feather', colors: ['#ffffff', '#e0f2fe', '#fbcfe8'], speed: [90, 340], size: [5, 10], life: [0.6, 1.2], g: 80, vr: 8 });
          burst(t.x, t.y, 12, { kind: 'bubble', colors: ['#ffffff', '#f0f9ff'], speed: [50, 220], size: [6, 14], life: [0.5, 0.9], g: -30 });
        }]
      ]
    });
  },
};

/* ==================================================================
   SUARA SERANGAN
   ================================================================== */
const sfxSeq = (notes, o = {}) =>
  notes.forEach((n, i) =>
    sound.tone({
      type: o.type || "sine",
      f0: n,
      f1: n * (o.glide || 1),
      dur: o.dur || 0.1,
      delay: (o.delay || 0) + i * (o.gap || 0.08),
      vol: o.vol || 0.13,
      vibrato: o.vib || 0,
    }),
  );

window.SFX = {
  pikachu: () => {
    sound.tone({ type: "sawtooth", f0: 1500, f1: 110, dur: 0.25, vol: 0.16 });
    sound.noise({ dur: 0.22, f0: 5000, f1: 2500, q: 2, vol: 0.12 });
    sfxSeq([1100, 1500], { type: "square", dur: 0.05, gap: 0.06, vol: 0.08 });
  },
  piplup: () =>
    sfxSeq([420, 520, 640, 780, 920], { dur: 0.09, gap: 0.05, glide: 1.6 }),
  charmander: () => {
    sound.noise({ dur: 0.9, f0: 500, f1: 2600, q: 0.8, vol: 0.14 });
    sound.tone({ type: "sawtooth", f0: 90, f1: 140, dur: 0.9, vol: 0.07 });
  },
  bulbasaur: () => {
    sound.noise({ dur: 0.12, f0: 3500, f1: 500, q: 3, vol: 0.2 });
    sound.noise({
      dur: 0.45,
      f0: 2500,
      f1: 1800,
      q: 0.5,
      vol: 0.05,
      delay: 0.1,
    });
    sound.tone({ type: "triangle", f0: 180, f1: 720, dur: 0.18, vol: 0.1 });
  },
  squirtle: () => {
    sound.tone({ type: "square", f0: 140, f1: 55, dur: 0.14, vol: 0.2 });
    sfxSeq([880, 1180], { type: "triangle", dur: 0.3, gap: 0.12, vol: 0.07 });
  },
  gengar: () => {
    sound.tone({ f0: 340, f1: 70, dur: 0.6, vol: 0.18, vibrato: 14 });
    sound.tone({ type: "triangle", f0: 170, f1: 45, dur: 0.6, vol: 0.14 });
    sound.noise({ kind: "lowpass", dur: 0.5, f0: 600, f1: 150, vol: 0.12 });
  },
  lucario: () => {
    sound.tone({ f0: 220, f1: 1000, dur: 0.45, vol: 0.14 });
    sound.tone({ type: "triangle", f0: 330, f1: 1500, dur: 0.45, vol: 0.1 });
    sound.tone({
      type: "square",
      f0: 110,
      f1: 55,
      dur: 0.1,
      vol: 0.14,
      delay: 0.42,
    });
  },
  eevee: () =>
    sfxSeq([523, 659, 784, 1046], {
      dur: 0.16,
      gap: 0.1,
      type: "triangle",
      vib: 9,
      vol: 0.12,
    }),
  sylveon: () => {
    sfxSeq([1047, 1319, 1568, 2093, 2637], { dur: 0.22, gap: 0.07, vol: 0.09 });
    sound.noise({ kind: "highpass", dur: 0.6, f0: 6000, f1: 9000, vol: 0.05 });
  },
  mewtwo: () => {
    sound.tone({
      type: "sawtooth",
      f0: 90,
      f1: 900,
      dur: 0.5,
      vol: 0.12,
      vibrato: 30,
    });
    sound.tone({ type: "sawtooth", f0: 93, f1: 930, dur: 0.5, vol: 0.1 });
  },
  garchomp: () => {
    sound.tone({ type: "sawtooth", f0: 200, f1: 45, dur: 0.4, vol: 0.2 });
    sound.noise({ kind: "lowpass", dur: 0.35, f0: 800, f1: 120, vol: 0.18 });
  },
  glaceon: () => {
    sfxSeq([2400, 3000, 3600], {
      dur: 0.07,
      gap: 0.045,
      type: "triangle",
      vol: 0.09,
    });
    sound.noise({ kind: "highpass", dur: 0.4, f0: 9000, f1: 4000, vol: 0.08 });
  },
  umbreon: () => {
    sound.tone({ type: "triangle", f0: 150, f1: 38, dur: 0.7, vol: 0.22 });
    sound.tone({ f0: 300, f1: 76, dur: 0.7, vol: 0.08, vibrato: 6 });
  },
  scizor: () => {
    sound.noise({ dur: 0.07, f0: 6000, f1: 3000, q: 4, vol: 0.2 });
    sound.noise({ dur: 0.07, f0: 6500, f1: 3500, q: 4, vol: 0.2, delay: 0.1 });
    sfxSeq([1800, 2300], { type: "square", dur: 0.12, gap: 0.1, vol: 0.05 });
  },
  gyarados: () => {
    sound.tone({
      type: "sawtooth",
      f0: 110,
      f1: 70,
      dur: 0.5,
      vol: 0.15,
      vibrato: 25,
    });
    sound.noise({ dur: 0.7, f0: 1200, f1: 400, q: 0.6, vol: 0.14 });
  },
  snorlax: () => {
    sound.tone({ type: "triangle", f0: 130, f1: 40, dur: 0.35, vol: 0.24 });
    sound.noise({ kind: "lowpass", dur: 0.28, f0: 420, f1: 90, vol: 0.2 });
  },
  charizard: () => {
    sound.noise({ dur: 1.1, f0: 380, f1: 2400, q: 0.9, vol: 0.16 });
    sound.tone({ type: "sawtooth", f0: 80, f1: 145, dur: 1.0, vol: 0.09 });
  },
  greninja: () =>
    sfxSeq([980, 1280, 1580, 1920], {
      type: "triangle",
      dur: 0.06,
      gap: 0.04,
      glide: 0.7,
      vol: 0.11,
    }),
  gardevoir: () => {
    sound.tone({
      type: "sine",
      f0: 260,
      f1: 65,
      dur: 0.9,
      vol: 0.15,
      vibrato: 12,
    });
    sfxSeq([880, 1175, 1480], { dur: 0.2, gap: 0.08, vol: 0.09, delay: 0.7 });
  },
  jolteon: () => {
    sound.tone({ type: "sawtooth", f0: 1850, f1: 160, dur: 0.18, vol: 0.15 });
    sfxSeq([1400, 1800, 2200, 2600], {
      type: "square",
      dur: 0.04,
      gap: 0.05,
      vol: 0.08,
    });
  },
  flareon: () => {
    sound.noise({ dur: 0.45, f0: 650, f1: 2500, q: 1, vol: 0.16 });
    sound.tone({ type: "sawtooth", f0: 150, f1: 55, dur: 0.4, vol: 0.16 });
  },
  vaporeon: () =>
    sfxSeq([340, 460, 600, 820], {
      dur: 0.16,
      gap: 0.08,
      glide: 1.4,
      vol: 0.11,
    }),
  blaziken: () => {
    sound.tone({ type: "square", f0: 210, f1: 60, dur: 0.2, vol: 0.2 });
    sound.noise({ dur: 0.28, f0: 1500, f1: 3400, q: 1.5, vol: 0.15 });
  },
  tyranitar: () => {
    sound.noise({ kind: "lowpass", dur: 0.5, f0: 480, f1: 75, vol: 0.24 });
    sound.tone({ type: "sawtooth", f0: 105, f1: 32, dur: 0.48, vol: 0.19 });
  },
  rayquaza: () => {
    sound.tone({
      type: "sawtooth",
      f0: 140,
      f1: 1200,
      dur: 0.45,
      vol: 0.16,
      vibrato: 20,
    });
    sound.noise({
      kind: "bandpass",
      dur: 0.45,
      f0: 2000,
      f1: 3800,
      q: 2,
      vol: 0.12,
    });
  },
  mimikyu: () => {
    sound.tone({
      type: "triangle",
      f0: 440,
      f1: 110,
      dur: 0.5,
      vol: 0.16,
      vibrato: 18,
    });
    sfxSeq([1400, 1700, 2000, 2300], {
      type: "square",
      dur: 0.05,
      gap: 0.12,
      vol: 0.07,
    });
  },
  dragonite: () => {
    sound.tone({
      type: "sawtooth",
      f0: 320,
      f1: 70,
      dur: 0.7,
      vol: 0.14,
      vibrato: 16,
    });
    for (let i = 0; i < 6; i++)
      sound.noise({
        kind: "lowpass",
        dur: 0.25,
        f0: 900,
        f1: 90,
        vol: 0.18,
        delay: 0.75 + i * 0.15,
      });
  },
  venusaur: () => {
    sound.tone({ f0: 200, f1: 1600, dur: 0.95, vol: 0.11, vibrato: 18 });
    sound.noise({ dur: 0.7, f0: 3000, f1: 900, q: 0.7, vol: 0.2, delay: 0.95 });
    sound.tone({
      type: "sawtooth",
      f0: 220,
      f1: 90,
      dur: 0.7,
      vol: 0.14,
      delay: 0.95,
    });
  },
  blastoise: () =>
    [0.25, 0.42, 0.59, 0.76].forEach((d) => {
      sound.tone({
        type: "square",
        f0: 160,
        f1: 60,
        dur: 0.12,
        vol: 0.14,
        delay: d,
      });
      sound.noise({ dur: 0.16, f0: 1800, f1: 500, vol: 0.14, delay: d });
    }),
  arcanine: () => {
    sound.noise({ dur: 0.7, f0: 400, f1: 3000, q: 0.8, vol: 0.17 });
    sound.tone({ type: "sawtooth", f0: 70, f1: 260, dur: 0.65, vol: 0.13 });
  },
  lapras: () => {
    sound.noise({ kind: "lowpass", dur: 1.5, f0: 300, f1: 2200, vol: 0.2 });
    sfxSeq([523, 659, 587, 784], { dur: 0.3, gap: 0.18, vol: 0.08, vib: 6 });
  },
  machamp: () => {
    for (let i = 0; i < 8; i++)
      sound.tone({
        type: "square",
        f0: 190,
        f1: 60,
        dur: 0.07,
        vol: 0.13,
        delay: 0.27 + i * 0.085,
      });
    sound.noise({
      kind: "lowpass",
      dur: 0.4,
      f0: 1200,
      f1: 80,
      vol: 0.28,
      delay: 1.04,
    });
  },
  metagross: () => {
    sfxSeq([300, 450, 600, 900], {
      type: "square",
      dur: 0.12,
      gap: 0.12,
      vol: 0.07,
    });
    sound.noise({
      kind: "lowpass",
      dur: 0.5,
      f0: 2000,
      f1: 80,
      vol: 0.26,
      delay: 0.85,
    });
    sound.tone({
      type: "triangle",
      f0: 1400,
      f1: 1300,
      dur: 0.6,
      vol: 0.09,
      delay: 0.85,
    });
  },
  lugia: () => {
    sound.noise({ dur: 1.35, f0: 500, f1: 4000, q: 1.8, vol: 0.18 });
    sound.tone({
      f0: 500,
      f1: 1100,
      dur: 0.9,
      vol: 0.09,
      vibrato: 9,
      delay: 0.4,
    });
  },
  darkrai: () => {
    sound.tone({ f0: 120, f1: 40, dur: 1.4, vol: 0.2, vibrato: 5 });
    sfxSeq([415, 392, 370, 311], {
      type: "triangle",
      dur: 0.35,
      gap: 0.22,
      vol: 0.08,
      delay: 0.5,
    });
  },
  nidoking: () => {
    sound.noise({ kind: "lowpass", dur: 0.6, f0: 150, f1: 400, vol: 0.22 });
    sound.noise({
      kind: "lowpass",
      dur: 0.55,
      f0: 1400,
      f1: 70,
      vol: 0.28,
      delay: 0.55,
    });
    sound.tone({
      type: "sawtooth",
      f0: 90,
      f1: 35,
      dur: 0.5,
      vol: 0.18,
      delay: 0.55,
    });
  },
  mew: () => {
    sfxSeq([660, 880, 990, 1320], { dur: 0.25, gap: 0.12, vib: 8, vol: 0.09 });
    sound.tone({ f0: 300, f1: 1800, dur: 0.12, vol: 0.18, delay: 1.25 });
  },
  giratina: () => {
    sound.tone({
      type: "sawtooth",
      f0: 180,
      f1: 35,
      dur: 0.8,
      vol: 0.16,
      vibrato: 11,
    });
    sound.noise({
      kind: "lowpass",
      dur: 0.5,
      f0: 2500,
      f1: 80,
      vol: 0.28,
      delay: 0.8,
    });
  },
  kyogre: () => {
    for (let i = 0; i < 9; i++) {
      sound.tone({
        f0: 900,
        f1: 180,
        dur: 0.18,
        vol: 0.09,
        delay: 0.35 + i * 0.1,
      });
      sound.noise({
        dur: 0.12,
        f0: 2000,
        f1: 600,
        vol: 0.09,
        delay: 0.38 + i * 0.1,
      });
    }
  },
  groudon: () => {
    for (let i = 0; i < 8; i++)
      sound.noise({
        kind: "lowpass",
        dur: 0.2,
        f0: 700 + i * 120,
        f1: 70,
        vol: 0.22,
        delay: 0.3 + i * 0.065,
      });
  },
  zapdos: () => {
    sound.noise({ kind: "highpass", dur: 1.4, f0: 3000, f1: 7000, vol: 0.08 });
    sfxSeq([1500, 1100, 1700, 1300], {
      type: "sawtooth",
      dur: 0.1,
      gap: 0.28,
      vol: 0.09,
      delay: 0.45,
    });
  },
  articuno: () => {
    sfxSeq([2000, 2500, 3100], {
      type: "triangle",
      dur: 0.12,
      gap: 0.12,
      vol: 0.07,
    });
    sound.noise({
      kind: "highpass",
      dur: 0.65,
      f0: 8000,
      f1: 3500,
      vol: 0.14,
      delay: 0.5,
    });
  },
  moltres: () => {
    sound.noise({ dur: 0.6, f0: 400, f1: 2000, vol: 0.14 });
    sound.tone({
      type: "sawtooth",
      f0: 700,
      f1: 1500,
      dur: 0.35,
      vol: 0.09,
      delay: 0.2,
      vibrato: 25,
    });
    sound.noise({
      kind: "lowpass",
      dur: 0.5,
      f0: 3000,
      f1: 100,
      vol: 0.24,
      delay: 0.85,
    });
  },
  ninetales: () => {
    sfxSeq([392, 494, 587, 740, 880], {
      dur: 0.3,
      gap: 0.12,
      vib: 7,
      vol: 0.08,
    });
    sfxSeq([900, 1000, 1100, 1200, 1300], {
      type: "triangle",
      dur: 0.08,
      gap: 0.15,
      vol: 0.07,
      delay: 1.1,
    });
  },
  steelix: () => {
    sound.noise({ dur: 0.35, f0: 300, f1: 2500, q: 2, vol: 0.16, delay: 0.2 });
    sfxSeq([520, 780, 1240], {
      type: "square",
      dur: 0.35,
      gap: 0.01,
      vol: 0.06,
      delay: 0.55,
    });
  },
  heracross: () => {
    sound.tone({
      type: "sawtooth",
      f0: 220,
      f1: 260,
      dur: 0.4,
      vol: 0.1,
      vibrato: 45,
    });
    sound.noise({
      kind: "lowpass",
      dur: 0.3,
      f0: 2600,
      f1: 100,
      vol: 0.26,
      delay: 0.55,
    });
  },
  absol: () =>
    [0.2, 0.36, 0.52].forEach((d) =>
      sound.noise({ dur: 0.18, f0: 5000, f1: 900, q: 3, vol: 0.18, delay: d }),
    ),
  gallade: () => {
    sound.tone({ type: "triangle", f0: 400, f1: 1600, dur: 0.6, vol: 0.12 });
    sound.noise({
      kind: "lowpass",
      dur: 0.35,
      f0: 3000,
      f1: 120,
      vol: 0.24,
      delay: 0.65,
    });
    sfxSeq([1568, 2093], { dur: 0.5, gap: 0.02, vol: 0.07, delay: 0.66 });
  },
  leafeon: () => {
    sound.noise({ dur: 1.6, f0: 1500, f1: 3800, q: 1.2, vol: 0.13 });
    sfxSeq([587, 740, 880], {
      type: "triangle",
      dur: 0.2,
      gap: 0.1,
      vol: 0.08,
    });
  },
  espeon: () => {
    sound.tone({ f0: 500, f1: 1400, dur: 1.2, vol: 0.12, vibrato: 16 });
    sound.tone({
      type: "triangle",
      f0: 750,
      f1: 2100,
      dur: 1.2,
      vol: 0.07,
      vibrato: 11,
    });
  },
  decidueye: () => {
    for (let i = 0; i < 7; i++) {
      sound.noise({
        dur: 0.18,
        f0: 3500,
        f1: 900,
        q: 3,
        vol: 0.1,
        delay: 0.35 + i * 0.085,
      });
      sound.tone({
        type: "square",
        f0: 220,
        f1: 90,
        dur: 0.07,
        vol: 0.08,
        delay: 0.57 + i * 0.085,
      });
    }
  },
  dialga: () => {
    for (let i = 0; i < 8; i++)
      sound.tone({
        type: "square",
        f0: 1500,
        f1: 1400,
        dur: 0.03,
        vol: 0.09,
        delay: 0.1 + i * (0.16 - i * 0.01),
      });
    sound.tone({
      type: "sawtooth",
      f0: 400,
      f1: 40,
      dur: 0.7,
      vol: 0.2,
      delay: 1.35,
    });
    sound.noise({
      kind: "lowpass",
      dur: 0.6,
      f0: 4000,
      f1: 90,
      vol: 0.26,
      delay: 1.35,
    });
  },
  palkia: () =>
    [0.35, 0.55, 0.75].forEach((d, i) => {
      sound.noise({ dur: 0.2, f0: 7000, f1: 500, q: 4, vol: 0.2, delay: d });
      sound.tone({
        type: "sawtooth",
        f0: 900 - i * 200,
        f1: 100,
        dur: 0.22,
        vol: 0.09,
        delay: d,
      });
    }),
  zeraora: () => {
    for (let i = 0; i < 5; i++) {
      sound.tone({
        type: "sawtooth",
        f0: 1800,
        f1: 200,
        dur: 0.1,
        vol: 0.12,
        delay: 0.2 + i * 0.14,
      });
      sound.noise({
        kind: "lowpass",
        dur: 0.1,
        f0: 1500,
        f1: 150,
        vol: 0.18,
        delay: 0.22 + i * 0.14,
      });
    }
  },
  excadrill: () => {
    sound.tone({
      type: "sawtooth",
      f0: 80,
      f1: 320,
      dur: 1.1,
      vol: 0.13,
      vibrato: 38,
    });
    sound.noise({ dur: 0.7, f0: 900, f1: 2400, q: 2, vol: 0.12, delay: 0.4 });
  },
  toxtricity: () => {
    [0, 1, 2, 3].forEach((i) => {
      sound.tone({
        type: "sawtooth",
        f0: [147, 147, 175, 196][i],
        dur: 0.24,
        vol: 0.18,
        delay: 0.25 + i * 0.28,
      });
      sound.tone({
        type: "square",
        f0: [294, 294, 349, 392][i],
        dur: 0.24,
        vol: 0.07,
        delay: 0.25 + i * 0.28,
      });
      sound.noise({
        kind: "lowpass",
        dur: 0.12,
        f0: 500,
        f1: 80,
        vol: 0.2,
        delay: 0.25 + i * 0.28,
      });
    });
  },

  ivysaur: () => {
    sound.tone({ type: "sawtooth", f0: 170, f1: 280, dur: 0.35, vol: 0.14, vibrato: 14 });
    sound.noise({ kind: "bandpass", dur: 0.3, f0: 900, f1: 1800, q: 2, vol: 0.1 });
  },
  charmeleon: () => {
    sound.tone({ type: "sawtooth", f0: 210, f1: 110, dur: 0.42, vol: 0.15, vibrato: 18 });
    sound.noise({ dur: 0.4, f0: 500, f1: 2100, q: 1.2, vol: 0.13 });
  },
  butterfree: () => {
    sfxSeq([1175, 1480, 1760, 1568], { type: "triangle", dur: 0.12, gap: 0.06, vib: 12, vol: 0.09 });
    sound.noise({ kind: "bandpass", dur: 0.45, f0: 2400, f1: 4200, vol: 0.06 });
  },
  wartortle: () => {
    sound.tone({ type: "square", f0: 155, f1: 85, dur: 0.25, vol: 0.16 });
    sfxSeq([620, 880, 740], { type: "triangle", dur: 0.14, gap: 0.07, vol: 0.09 });
  },
  clefairy: () => {
    sfxSeq([784, 988, 1319, 1568], { type: "sine", dur: 0.16, gap: 0.08, vib: 8, vol: 0.1 });
  },
  psyduck: () => {
    sound.tone({ type: "sawtooth", f0: 360, f1: 520, dur: 0.16, vol: 0.15, vibrato: 18 });
    sound.tone({ type: "square", f0: 320, f1: 480, dur: 0.18, vol: 0.09, vibrato: 22, delay: 0.22 });
    sound.tone({ type: "sawtooth", f0: 540, f1: 280, dur: 0.32, vol: 0.16, vibrato: 25, delay: 0.44 });
  },
  ditto: () => {
    sound.tone({ type: "sine", f0: 260, f1: 520, dur: 0.16, vol: 0.14, vibrato: 20 });
    sound.tone({ type: "sine", f0: 520, f1: 300, dur: 0.2, vol: 0.14, vibrato: 20, delay: 0.18 });
  },
  sunflora: () => {
    sfxSeq([659, 880, 1047, 1319], { type: "triangle", dur: 0.14, gap: 0.06, vib: 10, vol: 0.1 });
  },
  wobbuffet: () => {
    sound.tone({ type: "square", f0: 190, f1: 310, dur: 0.22, vol: 0.14, vibrato: 16 });
    sound.tone({ type: "square", f0: 310, f1: 160, dur: 0.28, vol: 0.14, vibrato: 16, delay: 0.24 });
  },
  corsola: () => {
    sfxSeq([740, 988, 1175], { type: "sine", dur: 0.15, gap: 0.08, vib: 9, vol: 0.1 });
    sound.noise({ kind: "bandpass", dur: 0.35, f0: 1400, f1: 2800, vol: 0.06 });
  },
  miltank: () => {
    sound.tone({ type: "sawtooth", f0: 165, f1: 135, dur: 0.55, vol: 0.16, vibrato: 10 });
    sound.tone({ type: "triangle", f0: 330, f1: 270, dur: 0.55, vol: 0.08, delay: 0.05 });
  },
  celebi: () => {
    sfxSeq([1319, 1568, 1976, 2349], { type: "sine", dur: 0.18, gap: 0.07, vib: 10, vol: 0.09 });
    sound.noise({ kind: "highpass", dur: 0.5, f0: 5500, f1: 8500, vol: 0.04 });
  },
  altaria: () => {
    sfxSeq([880, 1175, 1319, 1568, 1760], { type: "sine", dur: 0.22, gap: 0.08, vib: 8, vol: 0.09 });
    sound.noise({ kind: "highpass", dur: 0.6, f0: 4500, f1: 8000, vol: 0.04 });
  },
  jirachi: () => {
    sfxSeq([1568, 2093, 2349, 2637], { type: "triangle", dur: 0.16, gap: 0.06, vib: 9, vol: 0.09 });
    sound.noise({ kind: "highpass", dur: 0.55, f0: 6000, f1: 9500, vol: 0.04 });
  },
  audino: () => {
    sfxSeq([659, 880, 1175, 1047], { type: "sine", dur: 0.18, gap: 0.08, vib: 7, vol: 0.11 });
    sound.tone({ type: "triangle", f0: 523, f1: 784, dur: 0.3, vol: 0.08, delay: 0.2 });
  },
  emolga: () => {
    sfxSeq([1480, 1865, 2217, 1760], { type: "square", dur: 0.07, gap: 0.04, vol: 0.09 });
    sound.tone({ type: "sawtooth", f0: 1600, f1: 900, dur: 0.16, vol: 0.11, delay: 0.35 });
  },
doom_desire() {
    if (!sound.ok) return;
    [1319, 1568, 1976, 2349, 2637].forEach((f, i) =>
      setTimeout(() => sound.tone(f, 0.3, "sine", 0.07), i * 120)
    );
    sound.noise(0.9, 0.03, 5500, 1.5);
    setTimeout(() => sound.tone(900, 0.35, "sine", 0.12, 120), 1450);
    setTimeout(() => {
      sound.tone(160, 0.6, "sine", 0.28, 40);
      sound.noise(0.7, 0.18, 900, 1.2);
    }, 1800);
  },

  psyshock() {
    if (!sound.ok) return;
    [0, 250, 500, 750].forEach((d, i) =>
      setTimeout(() => sound.tone(180 + i * 40, 0.18, "sine", 0.14, 120 + i * 30), d)
    );
    setTimeout(() => {
      sound.tone(1400, 0.5, "sawtooth", 0.2, 200);
      sound.noise(0.6, 0.12, 1800, 2.0);
    }, 1000);
    [880, 1175, 1568, 1760].forEach((f, i) =>
      setTimeout(() => sound.tone(f, 0.1, "triangle", 0.06), 1100 + i * 50)
    );
  },

  time_ripple() {
    if (!sound.ok) return;
    [1568, 1319, 1175, 988, 784].forEach((f, i) =>
      setTimeout(() => sound.tone(f, 0.2, "sine", 0.07), i * 100)
    );
    setTimeout(() => {
      sound.tone(300, 0.5, "sine", 0.14, 1200);
      sound.noise(0.7, 0.04, 6500, 1.5);
    }, 800);
    setTimeout(() => sound.tone(1760, 0.15, "triangle", 0.12, 440), 1150);
    [1047, 1319, 1568, 2093].forEach((f, i) =>
      setTimeout(() => sound.tone(f, 0.18, "sine", 0.08), 1850 + i * 60)
    );
  },

  transform() {
    if (!sound.ok) return;
    sound.tone(200, 0.18, "sine", 0.14, 500);
    setTimeout(() => sound.tone(500, 0.18, "sine", 0.14, 220), 180);
    setTimeout(() => sound.tone(240, 0.2, "sine", 0.14, 700), 360);
    sound.noise(0.5, 0.1, 800, 1.2);
    setTimeout(() => sound.tone(300, 0.15, "triangle", 0.2, 1500), 650);
    [784, 988, 1175].forEach((f, i) =>
      setTimeout(() => sound.tone(f, 0.1, "sine", 0.07), 750 + i * 40)
    );
  },

  sludge_bomb() {
    if (!sound.ok) return;
    sound.noise(0.8, 0.07, 3200, 2.0);
    sound.tone(140, 0.7, "triangle", 0.12, 260);
    [850, 1050, 1250].forEach((d) =>
      setTimeout(() => sound.tone(400, 0.18, "sine", 0.14, 150), d)
    );
    [1400, 1650, 1950].forEach((d, i) =>
      setTimeout(() => {
        sound.noise(0.3, 0.14 + i * 0.05, 700, 1.2);
        sound.tone(180, 0.3, "sawtooth", 0.18 + i * 0.05, 60);
      }, d)
    );
  },

  fire_fang() {
    if (!sound.ok) return;
    sound.noise(0.9, 0.09, 1200, 1.5);
    sound.tone(120, 0.8, "sawtooth", 0.12, 260);
    setTimeout(() => sound.tone(900, 0.3, "sawtooth", 0.2, 100), 750);
    setTimeout(() => {
      sound.noise(0.25, 0.2, 4500, 1.5);
      sound.tone(140, 0.4, "sine", 0.28, 50);
    }, 1050);
    setTimeout(() => {
      sound.noise(0.8, 0.22, 900, 1.2);
      sound.tone(110, 0.7, "sine", 0.3, 35);
    }, 1350);
  },

  aqua_tail() {
    if (!sound.ok) return;
    sound.noise(0.8, 0.09, 1800, 1.8);
    [392, 523, 659, 784].forEach((f, i) =>
      setTimeout(() => sound.tone(f, 0.14, "sine", 0.06), i * 60)
    );
    [800, 950, 1100].forEach((d, i) => {
      setTimeout(() => {
        sound.noise(0.22, 0.12, 3500, 1.5);
        sound.tone(700, 0.2, "sine", 0.14, 200);
      }, d);
      setTimeout(() => sound.tone(180 - i * 20, 0.25, "sine", 0.18, 60), d + 250);
    });
    setTimeout(() => sound.noise(0.6, 0.18, 900, 1.2), 1350);
  },

  volt_switch() {
    if (!sound.ok) return;
    sound.noise(0.55, 0.06, 6500, 1.5);
    sound.tone(300, 0.5, "sawtooth", 0.1, 1400);
    [550, 800, 1050].forEach((d, i) =>
      setTimeout(() => {
        sound.tone(2400 + i * 300, 0.14, "sawtooth", 0.2, 300);
        sound.noise(0.12, 0.16, 6000, 1.5);
      }, d)
    );
    setTimeout(() => sound.tone(1800, 0.22, "triangle", 0.12, 400), 1200);
  },

  sleep_powder() {
    if (!sound.ok) return;
    setTimeout(() => sound.noise(0.8, 0.05, 4200, 2.0), 50);
    [1319, 1175, 1047, 880, 784, 659].forEach((f, i) =>
      setTimeout(() => sound.tone(f, 0.3, "sine", 0.07), 300 + i * 140)
    );
    [2093, 2349, 2637].forEach((f, i) =>
      setTimeout(() => sound.tone(f, 0.16, "triangle", 0.04), 1100 + i * 80)
    );
    setTimeout(() => sound.tone(330, 0.9, "sine", 0.1, 180), 1500);
  },

  mirror_coat() {
    if (!sound.ok) return;
    [1568, 1976, 2349, 2794, 3136].forEach((f, i) =>
      setTimeout(() => sound.tone(f, 0.12, "triangle", 0.06), i * 50)
    );
    setTimeout(() => sound.tone(200, 0.45, "sine", 0.14, 700), 500);
    setTimeout(() => {
      sound.noise(0.25, 0.22, 6000, 1.5);
      sound.tone(2600, 0.3, "sine", 0.18, 900);
    }, 950);
    setTimeout(() => sound.tone(500, 0.25, "sawtooth", 0.2, 2400), 1150);
    setTimeout(() => sound.noise(0.5, 0.2, 2800, 2.0), 1200);
    setTimeout(() => sound.tone(150, 0.5, "sine", 0.3, 45), 1250);
  },

  metronome() {
    if (!sound.ok) return;
    for (let i = 0; i < 6; i++)
      setTimeout(
        () => sound.tone(i % 2 ? 880 : 1175, 0.07, "triangle", 0.12, i % 2 ? 860 : 1150),
        i * 200
      );
    [1047, 1319, 1568, 1319, 1568, 2093].forEach((f, i) =>
      setTimeout(() => sound.tone(f, 0.08, "sine", 0.05), 100 + i * 30)
    );
    [1568, 1976, 2349, 3136].forEach((f, i) =>
      setTimeout(() => sound.tone(f, 0.14, "sine", 0.09), 1200 + i * 50)
    );
  },

  heal_pulse() {
    if (!sound.ok) return;
    [523, 659, 784, 1047].forEach((f, i) =>
      setTimeout(() => sound.tone(f, 0.35, "sine", 0.08), i * 150)
    );
    [784, 988, 1175, 1568, 1976].forEach((f, i) =>
      setTimeout(() => sound.tone(f, 0.25, "triangle", 0.07), 750 + i * 80)
    );
    setTimeout(() => {
      sound.tone(400, 0.3, "sine", 0.12, 1000);
      sound.noise(0.6, 0.06, 4800, 1.5);
    }, 1200);
    setTimeout(() => sound.tone(160, 0.4, "sine", 0.2, 60), 1900);
  },

  power_gem() {
    if (!sound.ok) return;
    setTimeout(() => {
      sound.tone(90, 0.4, "sine", 0.2, 40);
      sound.noise(0.4, 0.12, 800, 1.2);
    }, 50);
    [1175, 1480, 1760, 2093, 2349, 2794].forEach((f, i) =>
      setTimeout(() => sound.tone(f, 0.16, "triangle", 0.06), 100 + i * 90)
    );
    for (let i = 0; i < 6; i++)
      setTimeout(() => sound.tone(1800 + i * 150, 0.1, "sine", 0.12, 500), 1000 + i * 100);
    setTimeout(() => {
      sound.noise(0.4, 0.18, 6000, 1.5);
      sound.tone(160, 0.5, "sine", 0.26, 50);
    }, 1900);
  },

  petal_blizzard() {
    if (!sound.ok) return;
    [523, 659, 784, 1047, 1319].forEach((f, i) =>
      setTimeout(() => sound.tone(f, 0.3, "sine", 0.07), i * 130)
    );
    setTimeout(() => {
      sound.noise(1.2, 0.09, 3200, 2.0);
      sound.tone(250, 1.1, "sine", 0.08, 700);
    }, 900);
    setTimeout(() => {
      sound.noise(0.5, 0.2, 5200, 1.5);
      sound.tone(180, 0.5, "sine", 0.26, 55);
    }, 2050);
  },

  rollout() {
    if (!sound.ok) return;
    setTimeout(() => sound.tone(100, 0.3, "sine", 0.22, 45), 150);
    setTimeout(() => sound.noise(0.5, 0.1, 1100, 1.8), 300);
    [780, 990, 1200, 1410, 1650].forEach((d, i) =>
      setTimeout(() => {
        sound.tone(150 - i * 10, 0.18, "sine", 0.2 + i * 0.03, 50);
        sound.noise(0.15, 0.14 + i * 0.03, 900, 1.2);
      }, d)
    );
    [392, 330, 262].forEach((f, i) =>
      setTimeout(() => sound.tone(f, 0.1, "triangle", 0.08), 2000 + i * 50)
    );
    [784, 988, 1175].forEach((f, i) =>
      setTimeout(() => sound.tone(f, 0.1, "sine", 0.06), 2200 + i * 50)
    );
  },

  moonblast() {
    if (!sound.ok) return;
    sound.tone(392, 0.45, 'sine', 0.11, 523.25);
    sound.tone(493.88, 0.45, 'triangle', 0.08, 659.25);
    sfxSeq([
      [0.3,  () => sound.tone(587.33, 0.25, 'sine', 0.1)],
      [0.48, () => sound.tone(659.25, 0.25, 'sine', 0.11)],
      [0.66, () => sound.tone(783.99, 0.28, 'sine', 0.12)],
      [0.84, () => {
        sound.tone(987.77, 0.35, 'sine', 0.13, 1174.66);
        sound.tone(1318.5, 0.35, 'triangle', 0.08);
      }],
      [1.15, () => {
        sound.tone(880, 0.45, 'sawtooth', 0.12, 220);
        sound.tone(1174.66, 0.4, 'sine', 0.14, 587.33);
        sound.noise(0.42, 0.12, 1600, 3.5);
      }],
      [1.27, () => {
        sound.tone(160, 0.4, 'sine', 0.2, 48);
        sound.noise(0.35, 0.18, 900, 1.8);
        sound.tone(1046.5, 0.35, 'triangle', 0.1, 1567.98);
      }]
    ]);
  }
};
