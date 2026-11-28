/* ==================================================================
   PERPUSTAKAAN JURUS — tiap jurus punya efek & cara kerja sendiri.
   characters.js tinggal memilih `type` jurus di sini + mengisi parameternya.
   Mau bikin jurus baru? Tambah satu fungsi di bawah (salin yang mirip).

   Fungsi jurus menerima (f = penyerang, t = lawan, s = isi `skill` karakter).
   Efek visual dibuat dengan effects.push({ update(dt){}, draw(ctx){}, dead }).
   ================================================================== */
const skillDmg = (f, list) => Math.max(1, Math.round(rnd(list) * f.power));

window.SKILLS = {

  /* Petir zig-zag memantul dinding + stun */
  bolt(f, t, s) {
    const list = s.damage || [3, 5, 5, 8], d = skillDmg(f, list);
    const wallX = f.x < logicalSize / 2 ? logicalSize - 8 : 8;
    const wallY = Math.max(20, Math.min(logicalSize - 20, (f.y + t.y) * 0.5 + (Math.random() - 0.5) * 120));
    const p1 = generateZigZagPoints(f.x, f.y, wallX, wallY, 7, 18);
    const p2 = generateZigZagPoints(wallX, wallY, t.x, t.y, 8, 22);
    lightningBolts.push({ points: [...p1, ...p2.slice(1)], alpha: 1, life: 0.38, maxLife: 0.38, color: f.color });
    applyDamage(t, d, f.color, d >= Math.round(Math.max(...list) * f.power) ? s.name.toUpperCase() + '!' : 'ZAP');
    t.stunTimer = s.stun ?? 0.28;
    spawnParticles(wallX, wallY, tint(f.color, 0.5), 10, 140);
    spawnParticles(t.x, t.y, f.color, 18, 210);
    spawnShockwave(t.x, t.y, f.color, 75);
    triggerShake(d >= 5 ? 7 : 4.5, 0.22);
  },

  /* Rentetan proyektil (count, spread, speed, size, damage, bounces, homing) */
  shots(f, t, s) {
    const n = s.count || 3, spread = s.spread ?? 0.16, list = s.damage || [4, 7];
    const base = Math.atan2(t.y - f.y, t.x - f.x), top = Math.round(Math.max(...list) * f.power);
    for (let i = 0; i < n; i++) {
      const core = Math.abs(i - (n - 1) / 2) < 1, a = base + (i - (n - 1) / 2) * spread;
      const d = core ? skillDmg(f, list) : Math.max(1, Math.round(list[0] * 0.5 * f.power));
      projectiles.push({
        owner: fighters.indexOf(f),
        x: f.x + Math.cos(a) * (f.radius + 6), y: f.y + Math.sin(a) * (f.radius + 6),
        vx: Math.cos(a) * logicalSize * (s.speed || 1.15), vy: Math.sin(a) * logicalSize * (s.speed || 1.15),
        radius: (s.size || 11) * (core ? 1 : 0.68), damage: d, color: f.color,
        bouncesLeft: s.bounces ?? 1, homing: s.homing || 0,
        label: core && d >= top ? s.name.toUpperCase() + '!' : ''
      });
    }
    spawnShockwave(f.x, f.y, f.color, 50);
  },

  /* Menyeruduk lawan, damage besar saat tabrakan */
  dash(f, t, s) {
    const a = Math.atan2(t.y - f.y, t.x - f.x), sp = logicalSize * 0.62 * f.speedMul * 3;
    f.vx = Math.cos(a) * sp; f.vy = Math.sin(a) * sp; f.dashT = 0.6;
    announce(f, s.name.toUpperCase() + '!');
    spawnShockwave(f.x, f.y, f.color, 60);
    const ghosts = [];
    let el = 0;
    effects.push({   // bayangan sisa saat menyeruduk
      update(dt) {
        el += dt;
        if (el < 0.6) ghosts.push({ x: f.x, y: f.y, a: 0.5 });
        ghosts.forEach(g => { g.a -= dt * 2; });
        while (ghosts.length && ghosts[0].a <= 0) ghosts.shift();
        if (el > 0.6 && !ghosts.length) this.dead = true;
      },
      draw(c) {
        ghosts.forEach(g => { c.globalAlpha = Math.max(0, g.a) * 0.6; c.fillStyle = f.color; c.beginPath(); c.arc(g.x, g.y, f.radius * 0.9, 0, Math.PI * 2); c.fill(); });
      }
    });
  },

  /* Memulihkan HP sendiri */
  heal(f, t, s) {
    const amt = s.amount || 12;
    f.hp = Math.min(f.maxHp, f.hp + amt);
    announce(f, `+${amt} ${s.name.toUpperCase()}`);
    spawnParticles(f.x, f.y, '#86efac', 16, 120);
    spawnShockwave(f.x, f.y, '#86efac', 60);
    updateHUD();
  },

  /* Sulur melilit lawan dari jauh, stun + menyedot HP (damage, stun, drain) */
  roots(f, t, s) {
    const dur = 0.55, hold = 0.9;
    let el = 0, hit = false;
    effects.push({
      update(dt) {
        el += dt;
        if (el >= dur && !hit) {
          hit = true;
          applyDamage(t, skillDmg(f, s.damage || [4, 6]), f.color, s.name.toUpperCase() + '!');
          t.stunTimer = s.stun ?? 0.7;
          const g = s.drain ?? 4;
          f.hp = Math.min(f.maxHp, f.hp + g);
          announce(f, `+${g}`);
          spawnParticles(t.x, t.y, '#86efac', 14, 150);
          spawnShockwave(t.x, t.y, f.color, 60);
          triggerShake(5, 0.18);
          updateHUD();
        }
        if (el > dur + hold) this.dead = true;
      },
      draw(c) {
        c.lineCap = 'round';
        const p = Math.min(1, el / dur), len = Math.hypot(t.x - f.x, t.y - f.y) || 1;
        const nx = -(t.y - f.y) / len, ny = (t.x - f.x) / len;
        for (let k = -1; k <= 1; k += 2) {
          c.beginPath();
          for (let i = 0; i <= 14; i++) {
            const u = (i / 14) * p, w = Math.sin(u * Math.PI * 3 + el * 14) * 14 * k * (1 - u * 0.3);
            const x = f.x + (t.x - f.x) * u + nx * w, y = f.y + (t.y - f.y) * u + ny * w;
            i ? c.lineTo(x, y) : c.moveTo(x, y);
          }
          c.strokeStyle = shade(f.color, 0.5); c.lineWidth = 6; c.stroke();
          c.strokeStyle = f.color; c.lineWidth = 3; c.stroke();
        }
        if (hit) {  // akar mencengkeram lawan lalu layu
          c.globalAlpha = Math.max(0, 1 - (el - dur) / hold);
          c.strokeStyle = f.color; c.lineWidth = 4;
          for (let k = 0; k < 7; k++) {
            const a = k * 0.9 + 0.3, r1 = t.radius * 0.9, r2 = t.radius * (1.5 + 0.2 * (k % 3));
            c.beginPath();
            c.moveTo(t.x + Math.cos(a) * r1, t.y + Math.sin(a) * r1);
            c.quadraticCurveTo(t.x + Math.cos(a + 0.5) * (r1 + r2) / 2, t.y + Math.sin(a + 0.5) * (r1 + r2) / 2,
                               t.x + Math.cos(a + 0.2) * r2, t.y + Math.sin(a + 0.2) * r2);
            c.stroke();
          }
        }
      }
    });
  },

  /* Gelombang suara melebar berbentuk kipas + dorongan (damage, cone, speed) */
  sonic(f, t, s) {
    const ang = Math.atan2(t.y - f.y, t.x - f.x), cone = s.cone ?? 0.6, speed = logicalSize * (s.speed || 0.9);
    const ox = f.x, oy = f.y;
    let r = f.radius, hit = false;
    effects.push({
      update(dt) {
        r += speed * dt;
        if (!hit) {
          const dx = t.x - ox, dy = t.y - oy;
          let da = Math.abs(Math.atan2(dy, dx) - ang); if (da > Math.PI) da = 2 * Math.PI - da;
          if (da < cone && Math.abs(Math.hypot(dx, dy) - r) < t.radius + 10) {
            hit = true;
            applyDamage(t, skillDmg(f, s.damage || [5, 7]), f.color, s.name.toUpperCase() + '!');
            const sp = Math.hypot(t.vx, t.vy);
            t.vx = Math.cos(ang) * sp; t.vy = Math.sin(ang) * sp; t.stunTimer = 0.2;
            spawnShockwave(t.x, t.y, f.color, 70);
            triggerShake(6, 0.2);
          }
        }
        if (r > logicalSize * 1.4) this.dead = true;
      },
      draw(c) {
        c.lineCap = 'round';
        const fade = Math.max(0, 1 - r / (logicalSize * 1.3));
        for (let k = 0; k < 3; k++) {
          if (r - k * 16 <= 0) continue;
          c.globalAlpha = fade * (1 - k * 0.3);
          c.beginPath(); c.arc(ox, oy, r - k * 16, ang - cone, ang + cone);
          c.strokeStyle = k ? f.color : tint(f.color, 0.6); c.lineWidth = 5 - k; c.stroke();
        }
        c.globalAlpha = fade; c.fillStyle = tint(f.color, 0.5);
        c.font = '700 17px sans-serif'; c.textAlign = 'center';
        for (let k = 0; k < (s.glyph === '' ? 0 : 4); k++) {
          const a = ang - cone + (k + 0.5) * (cone / 2);
          c.fillText(k % 2 ? '♪' : '♫', ox + Math.cos(a) * (r - 6), oy + Math.sin(a) * (r - 6));
        }
      }
    });
  },

  /* Semburan api menyapu lawan, damage per tick (duration, range, tick) */
  flame(f, t, s) {
    const dur = s.duration || 0.9, len = logicalSize * (s.range || 0.5), tick = s.tick || 2;
    let el = 0, acc = 0, ang = Math.atan2(t.y - f.y, t.x - f.x);
    const puffs = [];
    effects.push({
      update(dt) {
        el += dt; acc += dt;
        let d = Math.atan2(t.y - f.y, t.x - f.x) - ang;
        ang += Math.atan2(Math.sin(d), Math.cos(d)) * Math.min(1, dt * 4);
        if (el < dur) for (let i = 0; i < 3; i++) {
          const a = ang + (Math.random() - 0.5) * 0.35, sp = len * (1.6 + Math.random() * 0.8);
          puffs.push({ x: f.x + Math.cos(a) * f.radius, y: f.y + Math.sin(a) * f.radius, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 0.45 });
        }
        for (let i = puffs.length - 1; i >= 0; i--) {
          const p = puffs[i]; p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt;
          if (p.life <= 0) puffs.splice(i, 1);
        }
        if (el < dur && acc >= 0.15) {
          acc = 0;
          const dx = t.x - f.x, dy = t.y - f.y;
          let da = Math.abs(Math.atan2(dy, dx) - ang); if (da > Math.PI) da = 2 * Math.PI - da;
          if (Math.hypot(dx, dy) < len + t.radius && da < 0.4) {
            applyDamage(t, Math.max(1, Math.round(tick * f.power)), f.color, '');
            spawnParticles(t.x, t.y, '#fdba74', 4, 120);
          }
        }
        if (el > dur && !puffs.length) this.dead = true;
      },
      draw(c) {
        c.globalCompositeOperation = 'lighter';
        puffs.forEach(p => {
          const k = p.life / 0.45;
          c.globalAlpha = k * 0.8;
          c.fillStyle = k > 0.6 ? '#fde68a' : k > 0.3 ? f.color : '#991b1b';
          c.beginPath(); c.arc(p.x, p.y, (1 - k) * 14 + 4, 0, Math.PI * 2); c.fill();
        });
      }
    });
  },

  /* Menghilang lalu muncul di samping lawan dan mencakar (damage) */
  blink(f, t, s) {
    const wait = 0.28, sx = f.x, sy = f.y, tp = s.tp !== false;
    let el = 0, struck = false;
    effects.push({
      update(dt) {
        el += dt;
        if (!struck) {
          if (tp) f.ghostA = 0.25;
          if (tp && Math.random() < 0.7) spawnParticles(f.x, f.y, shade(f.color, 0.2), 1, 40);
          if (el >= wait) {
            struck = true; el = 0; f.ghostA = 1;
            const a = Math.random() * Math.PI * 2, d = f.radius + t.radius + 4;
            if (tp) {
              f.x = Math.max(f.radius, Math.min(logicalSize - f.radius, t.x + Math.cos(a) * d));
              f.y = Math.max(f.radius, Math.min(logicalSize - f.radius, t.y + Math.sin(a) * d));
            }
            applyDamage(t, skillDmg(f, s.damage || [6, 9]), f.color, s.name.toUpperCase() + '!');
            t.stunTimer = 0.3;
            triggerShake(6, 0.2);
            spawnShockwave(t.x, t.y, f.color, 70);
            spawnParticles(t.x, t.y, '#e9d5ff', 16, 200);
          }
        } else if (el > 0.35) this.dead = true;
      },
      draw(c) {
        if (!struck) {
          c.globalAlpha = 0.5; c.strokeStyle = f.color; c.lineWidth = 3;
          c.beginPath(); c.arc(sx, sy, f.radius * (1 + el * 2.5), 0, Math.PI * 2); c.stroke();
        } else {
          c.globalAlpha = Math.max(0, 1 - el / 0.35); c.strokeStyle = '#f5f3ff'; c.lineWidth = 4; c.lineCap = 'round';
          if (s.cross) {
            c.lineWidth = 7;
            for (const q of [1, -1]) { c.beginPath(); c.moveTo(t.x - 32, t.y - 32 * q); c.lineTo(t.x + 32, t.y + 32 * q); c.stroke(); }
          } else for (let i = -1; i <= 1; i++) {
            c.beginPath(); c.moveTo(t.x - 18 + i * 10, t.y - 26); c.lineTo(t.x + 14 + i * 10, t.y + 26); c.stroke();
          }
        }
      }
    });
  },

  /* Masuk cangkang: kebal sesaat sambil berputar menabrak lawan (duration) */
  shell(f, t, s) {
    const dur = s.duration || 1.5, a = Math.atan2(t.y - f.y, t.x - f.x), sp = logicalSize * 0.62 * f.speedMul * 2.2;
    f.vx = Math.cos(a) * sp; f.vy = Math.sin(a) * sp; f.dashT = dur; f.shieldT = dur;
    announce(f, s.name.toUpperCase() + '!');
    let el = 0;
    effects.push({
      update(dt) { el += dt; if (el > dur) this.dead = true; },
      draw(c) {
        c.translate(f.x, f.y); c.rotate(el * 14);
        c.strokeStyle = f.color; c.lineWidth = 4; c.shadowColor = f.color; c.shadowBlur = 14;
        for (let i = 0; i < 6; i++) { c.rotate(Math.PI / 3); c.beginPath(); c.arc(0, 0, f.radius + 9, 0, Math.PI / 5); c.stroke(); }
      }
    });
  },

  /* Sinar lurus setelah mengisi tenaga; bidikan terkunci sebelum menembak (charge, width, damage, wobble) */
  beam(f, t, s) {
    const charge = s.charge ?? 0.45, hold = 0.35, width = s.width || 16;
    let el = 0, fired = false, ang = Math.atan2(t.y - f.y, t.x - f.x);
    effects.push({
      update(dt) {
        el += dt;
        if (!fired) {
          if (el < charge * 0.6) ang = Math.atan2(t.y - f.y, t.x - f.x);
          if (Math.random() < 0.8) spawnParticles(f.x + Math.cos(ang) * f.radius, f.y + Math.sin(ang) * f.radius, tint(f.color, 0.4), 1, 60);
          if (el >= charge) {
            fired = true; el = 0;
            const dx = t.x - f.x, dy = t.y - f.y;
            const off = Math.abs(-Math.sin(ang) * dx + Math.cos(ang) * dy);
            if (dx * Math.cos(ang) + dy * Math.sin(ang) > 0 && off < t.radius + width / 2) {
              applyDamage(t, skillDmg(f, s.damage || [7, 9]), f.color, s.name.toUpperCase() + '!');
              t.stunTimer = 0.25;
              spawnParticles(t.x, t.y, f.color, 18, 220);
              spawnShockwave(t.x, t.y, f.color, 70);
            }
            triggerShake(7, 0.25);
          }
        } else if (el > hold) this.dead = true;
      },
      draw(c) {
        const ox = f.x + Math.cos(ang) * f.radius, oy = f.y + Math.sin(ang) * f.radius;
        if (!fired) {  // bola energi membesar di depan penyerang
          const r = 4 + Math.min(1, el / charge) * 16;
          const g = c.createRadialGradient(ox, oy, 0, ox, oy, r * 1.8);
          g.addColorStop(0, '#ffffff'); g.addColorStop(0.4, f.color); g.addColorStop(1, rgba(f.color, 0));
          c.fillStyle = g; c.beginPath(); c.arc(ox, oy, r * 1.8, 0, Math.PI * 2); c.fill();
          return;
        }
        const k = Math.max(0, 1 - el / hold), len = logicalSize * 1.6;
        c.globalCompositeOperation = 'lighter'; c.lineCap = 'round';
        [[width * 1.8, 0.35, f.color], [width, 0.9, tint(f.color, 0.4)], [width * 0.35, 1, '#ffffff']].forEach(([w, al, col]) => {
          c.globalAlpha = al * k; c.strokeStyle = col; c.lineWidth = w * k + 1;
          c.beginPath();
          for (let i = 0; i <= 24; i++) {
            const u = (i / 24) * len, wob = Math.sin(u / 22 - el * 40) * (s.wobble || 0);
            const x = ox + Math.cos(ang) * u - Math.sin(ang) * wob, y = oy + Math.sin(ang) * u + Math.cos(ang) * wob;
            i ? c.lineTo(x, y) : c.moveTo(x, y);
          }
          c.stroke();
        });
      }
    });
  },

  /* Serangan area jatuh dari atas, ada lingkaran peringatan (count, radius, damage, shape, delay, gap) */
  rain(f, t, s) {
    const n = s.count || 4, rad = s.radius || 36, delay = s.delay ?? 0.55, shape = s.shape || 'shard';
    const spots = [];
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, d = i ? Math.random() * 70 : 0;
      spots.push({
        x: Math.max(rad, Math.min(logicalSize - rad, t.x + t.vx * 0.3 + Math.cos(a) * d)),
        y: Math.max(rad, Math.min(logicalSize - rad, t.y + t.vy * 0.3 + Math.sin(a) * d)),
        at: i * (s.gap ?? 0.12), done: false, hitT: 0
      });
    }
    let el = 0;
    effects.push({
      update(dt) {
        el += dt;
        spots.forEach(p => {
          if (p.done || el < p.at + delay) return;
          p.done = true; p.hitT = el;
          spawnShockwave(p.x, p.y, f.color, rad * 1.8);
          spawnParticles(p.x, p.y, tint(f.color, 0.5), 10, 160);
          triggerShake(4, 0.12);
          if (Math.hypot(t.x - p.x, t.y - p.y) < rad + t.radius) applyDamage(t, skillDmg(f, s.damage || [3, 5]), f.color, n === 1 ? s.name.toUpperCase() + '!' : '');
        });
        if (el > spots[n - 1].at + delay + 0.5) this.dead = true;
      },
      draw(c) {
        spots.forEach(p => {
          const k = (el - p.at) / delay;
          if (k < 0) return;
          if (!p.done) {
            c.globalAlpha = 0.25 + 0.4 * k; c.strokeStyle = f.color; c.lineWidth = 2; c.setLineDash([5, 4]);
            c.beginPath(); c.arc(p.x, p.y, rad, 0, Math.PI * 2); c.stroke(); c.setLineDash([]);
            const y = p.y - (1 - k) * logicalSize * 0.6;
            c.globalAlpha = 1; c.shadowColor = f.color; c.shadowBlur = 16; c.fillStyle = tint(f.color, 0.5);
            if (shape === 'moon') {
              c.beginPath(); c.arc(p.x, y, rad * 0.8, 0, Math.PI * 2); c.fill();
              c.fillStyle = '#ffffff'; c.beginPath(); c.arc(p.x - rad * 0.2, y - rad * 0.2, rad * 0.35, 0, Math.PI * 2); c.fill();
            } else {
              c.beginPath(); c.moveTo(p.x, y + 18); c.lineTo(p.x - 7, y - 14); c.lineTo(p.x + 7, y - 14); c.closePath(); c.fill();
            }
          } else {
            const age = el - p.hitT;
            c.globalAlpha = Math.max(0, 1 - age * 3); c.fillStyle = f.color;
            c.beginPath(); c.arc(p.x, p.y, rad * (0.6 + age * 2), 0, Math.PI * 2); c.fill();
          }
        });
      }
    });
  }
};

/* ==================================================================
   SUARA SERANGAN — tiap karakter punya suara sendiri (kunci = id karakter).
   Karakter baru tanpa entri di sini memakai suara default sesuai type jurusnya
   (type_*), atau tulis skill.sfx: 'pikachu' untuk meminjam suara karakter lain.
   Bahan: sound.tone({type, f0, f1, dur, vol, delay, vibrato}) dan
          sound.noise({kind, f0, f1, q, dur, vol, delay})
   ================================================================== */
const sfxSeq = (notes, o = {}) => notes.forEach((n, i) => sound.tone({
  type: o.type || 'sine', f0: n, f1: n * (o.glide || 1), dur: o.dur || 0.1,
  delay: i * (o.gap || 0.08), vol: o.vol || 0.13, vibrato: o.vib || 0
}));

window.SFX = {
  type_bolt: () => sound.playThunderbolt(),
  type_shots: () => sound.playBubbleBeam(),
  type_dash: () => sound.playClash(),
  type_heal: () => sound.playVictory(),
  type_roots: () => sound.playBubbleBeam(),
  type_sonic: () => sound.playBubbleBeam(),
  type_flame: () => sound.playClash(),
  type_blink: () => sound.playClash(),
  type_shell: () => sound.playHitImpact(true),
  type_beam: () => sound.playThunderbolt(),
  type_rain: () => sound.playBubbleBeam(),

  pikachu: () => {
    sound.tone({ type: 'sawtooth', f0: 1500, f1: 110, dur: 0.25, vol: 0.16 });
    sound.noise({ dur: 0.22, f0: 5000, f1: 2500, q: 2, vol: 0.12 });
    sfxSeq([1100, 1500], { type: 'square', dur: 0.05, gap: 0.06, vol: 0.08 });
  },
  piplup: () => sfxSeq([420, 520, 640, 780, 920], { dur: 0.09, gap: 0.05, glide: 1.6 }),
  charmander: () => {
    sound.noise({ dur: 0.9, f0: 500, f1: 2600, q: 0.8, vol: 0.14 });
    sound.tone({ type: 'sawtooth', f0: 90, f1: 140, dur: 0.9, vol: 0.07 });
  },
  bulbasaur: () => {
    sound.noise({ dur: 0.12, f0: 3500, f1: 500, q: 3, vol: 0.2 });
    sound.noise({ dur: 0.45, f0: 2500, f1: 1800, q: 0.5, vol: 0.05, delay: 0.1 });
    sound.tone({ type: 'triangle', f0: 180, f1: 720, dur: 0.18, vol: 0.1 });
  },
  squirtle: () => {
    sound.tone({ type: 'square', f0: 140, f1: 55, dur: 0.14, vol: 0.2 });
    sfxSeq([880, 1180], { type: 'triangle', dur: 0.3, gap: 0.12, vol: 0.07 });
  },
  gengar: () => {
    sound.tone({ f0: 340, f1: 70, dur: 0.6, vol: 0.18, vibrato: 14 });
    sound.tone({ type: 'triangle', f0: 170, f1: 45, dur: 0.6, vol: 0.14 });
    sound.noise({ kind: 'lowpass', dur: 0.5, f0: 600, f1: 150, vol: 0.12 });
  },
  lucario: () => {
    sound.tone({ f0: 220, f1: 1000, dur: 0.45, vol: 0.14 });
    sound.tone({ type: 'triangle', f0: 330, f1: 1500, dur: 0.45, vol: 0.1 });
    sound.tone({ type: 'square', f0: 110, f1: 55, dur: 0.1, vol: 0.14, delay: 0.42 });
  },
  eevee: () => sfxSeq([523, 659, 784, 1046], { dur: 0.16, gap: 0.1, type: 'triangle', vib: 9, vol: 0.12 }),
  sylveon: () => {
    sfxSeq([1047, 1319, 1568, 2093, 2637], { dur: 0.22, gap: 0.07, vol: 0.09 });
    sound.noise({ kind: 'highpass', dur: 0.6, f0: 6000, f1: 9000, vol: 0.05 });
  },
  mewtwo: () => {
    sound.tone({ type: 'sawtooth', f0: 90, f1: 900, dur: 0.5, vol: 0.12, vibrato: 30 });
    sound.tone({ type: 'sawtooth', f0: 93, f1: 930, dur: 0.5, vol: 0.1 });
  },
  garchomp: () => {
    sound.tone({ type: 'sawtooth', f0: 200, f1: 45, dur: 0.4, vol: 0.2 });
    sound.noise({ kind: 'lowpass', dur: 0.35, f0: 800, f1: 120, vol: 0.18 });
  },
  glaceon: () => {
    sfxSeq([2400, 3000, 3600], { dur: 0.07, gap: 0.045, type: 'triangle', vol: 0.09 });
    sound.noise({ kind: 'highpass', dur: 0.4, f0: 9000, f1: 4000, vol: 0.08 });
  },
  umbreon: () => {
    sound.tone({ type: 'triangle', f0: 150, f1: 38, dur: 0.7, vol: 0.22 });
    sound.tone({ f0: 300, f1: 76, dur: 0.7, vol: 0.08, vibrato: 6 });
  },
  scizor: () => {
    sound.noise({ dur: 0.07, f0: 6000, f1: 3000, q: 4, vol: 0.2 });
    sound.noise({ dur: 0.07, f0: 6500, f1: 3500, q: 4, vol: 0.2, delay: 0.1 });
    sfxSeq([1800, 2300], { type: 'square', dur: 0.12, gap: 0.1, vol: 0.05 });
  },
  gyarados: () => {
    sound.tone({ type: 'sawtooth', f0: 110, f1: 70, dur: 0.5, vol: 0.15, vibrato: 25 });
    sound.noise({ dur: 0.7, f0: 1200, f1: 400, q: 0.6, vol: 0.14 });
  },
  snorlax: () => {
    sound.tone({ type: 'triangle', f0: 90, f1: 60, dur: 0.6, vol: 0.2, vibrato: 3 });
    sound.tone({ type: 'triangle', f0: 80, f1: 50, dur: 0.6, vol: 0.12, delay: 0.5 });
  }
};