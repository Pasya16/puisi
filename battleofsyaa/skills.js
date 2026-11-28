/* ==================================================================
   PERPUSTAKAAN JURUS — tiap jurus punya efek & visual unik.
   ================================================================== */
const skillDmg = (f, list) => Math.max(1, Math.round(rnd(list) * f.power));

window.SKILLS = {

  /* 1. Petir zig-zag memantul dinding + stun */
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

  /* 2. Rentetan proyektil bulat */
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

  /* 3. Menyeruduk lawan */
  dash(f, t, s) {
    const a = Math.atan2(t.y - f.y, t.x - f.x), sp = logicalSize * 0.62 * f.speedMul * 3;
    f.vx = Math.cos(a) * sp; f.vy = Math.sin(a) * sp; f.dashT = 0.6;
    announce(f, s.name.toUpperCase() + '!');
    spawnShockwave(f.x, f.y, f.color, 60);
    const ghosts = [];
    let el = 0;
    effects.push({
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

  /* 4. Pukulan / Body Slam (Snorlax) */
  punch(f, t, s) {
    const a = Math.atan2(t.y - f.y, t.x - f.x);
    const sp = logicalSize * 0.62 * f.speedMul * 2.4;
    f.vx = Math.cos(a) * sp;
    f.vy = Math.sin(a) * sp;
    f.dashT = 0.55;

    let el = 0, hit = false;
    effects.push({
      update(dt) {
        el += dt;
        const dist = Math.hypot(t.x - f.x, t.y - f.y);
        if (!hit && dist <= f.radius + t.radius + 14) {
          hit = true;
          const dmg = skillDmg(f, s.damage || [8, 11]);
          applyDamage(t, dmg, f.color, s.name.toUpperCase() + '!');
          t.stunTimer = s.stun ?? 0.35;

          const pushAng = Math.atan2(t.y - f.y, t.x - f.x);
          const tSpd = Math.hypot(t.vx, t.vy);
          t.vx = Math.cos(pushAng) * tSpd;
          t.vy = Math.sin(pushAng) * tSpd;

          if (s.heal) {
            f.hp = Math.min(f.maxHp, f.hp + s.heal);
            announce(f, `+${s.heal} HP`);
            updateHUD();
          }

          spawnShockwave(t.x, t.y, f.color, 80);
          spawnParticles(t.x, t.y, f.color, 18, 210);
          triggerShake(7.5, 0.25);
        }
        if (el > 0.6) this.dead = true;
      },
      draw(c) {
        const ox = f.x + Math.cos(a) * (f.radius + 8);
        const oy = f.y + Math.sin(a) * (f.radius + 8);
        c.globalAlpha = Math.max(0, 1 - el / 0.6);
        c.strokeStyle = tint(f.color, 0.5);
        c.lineWidth = 4;
        c.beginPath();
        c.arc(ox, oy, f.radius * 0.85, a - 0.9, a + 0.9);
        c.stroke();
      }
    });
  },

  /* 5. Memulihkan HP sendiri */
  heal(f, t, s) {
    const amt = s.amount || 10;
    f.hp = Math.min(f.maxHp, f.hp + amt);
    announce(f, `+${amt} ${s.name.toUpperCase()}`);
    spawnParticles(f.x, f.y, '#86efac', 16, 120);
    spawnShockwave(f.x, f.y, '#86efac', 60);
    updateHUD();
  },

  /* 6. Sulur melilit lawan */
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
        if (hit) {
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

  /* 7. Gelombang suara melebar berbentuk kipas */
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

  /* 8. Semburan api menyapu lawan */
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

  /* 9. Menghilang lalu mencakar */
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

  /* 10. Masuk cangkang */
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

  /* 11. Sinar lurus */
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
        if (!fired) {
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

  /* 12. Hujan area dari atas */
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
  },

  /* ==================================================================
     10 JURUS BARU UNIK UNTUK 10 POKÉMON BARU
     ================================================================== */

  /* 13. CHARIZARD — Fire Spin: Pusaran cincin api berputar di sekitar lawan */
  fire_spin(f, t, s) {
    const dur = 1.35, rad = 64;
    let el = 0, tickAcc = 0, cx = t.x, cy = t.y;
    announce(f, s.name.toUpperCase() + '!');
    effects.push({
      update(dt) {
        el += dt; tickAcc += dt;
        cx += (t.x - cx) * dt * 2.5;
        cy += (t.y - cy) * dt * 2.5;
        if (tickAcc >= 0.32) {
          tickAcc = 0;
          if (Math.hypot(t.x - cx, t.y - cy) < rad + t.radius) {
            applyDamage(t, Math.max(2, Math.round(3 * f.power)), f.color, '');
            spawnParticles(t.x, t.y, '#fde047', 6, 130);
          }
        }
        if (el > dur) this.dead = true;
      },
      draw(c) {
        const fade = el > dur - 0.3 ? (dur - el) / 0.3 : Math.min(1, el * 5);
        c.globalCompositeOperation = 'lighter';
        c.globalAlpha = Math.max(0, fade);
        // Cincin pusaran api
        c.strokeStyle = '#f97316';
        c.lineWidth = 5;
        c.beginPath();
        c.arc(cx, cy, rad, 0, Math.PI * 2);
        c.stroke();

        // 8 lidah api berputar mengelilingi cincin
        for (let i = 0; i < 8; i++) {
          const a = el * 9 + (i * Math.PI * 2) / 8;
          const fx = cx + Math.cos(a) * rad;
          const fy = cy + Math.sin(a) * rad;
          c.fillStyle = i % 2 ? '#fde047' : '#ef4444';
          c.beginPath();
          c.arc(fx, fy, 11, 0, Math.PI * 2);
          c.fill();
        }
      }
    });
  },

  /* 14. GRENINJA — Water Shuriken: 3 Bintang Shuriken Air berputar cepat */
  shuriken(f, t, s) {
    const base = Math.atan2(t.y - f.y, t.x - f.x);
    const stars = [-0.22, 0, 0.22].map((off, idx) => {
      const a = base + off;
      const spd = logicalSize * 1.45;
      return {
        x: f.x + Math.cos(a) * (f.radius + 10),
        y: f.y + Math.sin(a) * (f.radius + 10),
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        rot: 0, bounces: 1, dead: false,
        dmg: idx === 1 ? skillDmg(f, [5, 7]) : Math.max(2, Math.round(3 * f.power))
      };
    });
    effects.push({
      update(dt) {
        let alive = 0;
        stars.forEach(st => {
          if (st.dead) return;
          alive++;
          st.x += st.vx * dt; st.y += st.vy * dt; st.rot += dt * 24;
          if (st.x < 12 || st.x > logicalSize - 12) {
            if (st.bounces-- > 0) st.vx *= -1; else st.dead = true;
          }
          if (st.y < 12 || st.y > logicalSize - 12) {
            if (st.bounces-- > 0) st.vy *= -1; else st.dead = true;
          }
          if (!st.dead && Math.hypot(st.x - t.x, st.y - t.y) < t.radius + 14) {
            st.dead = true;
            applyDamage(t, st.dmg, f.color, st.dmg >= 5 ? 'SHURIKEN!' : '');
            spawnParticles(st.x, st.y, '#7dd3fc', 10, 170);
            triggerShake(4, 0.14);
          }
        });
        if (!alive) this.dead = true;
      },
      draw(c) {
        stars.forEach(st => {
          if (st.dead) return;
          c.save();
          c.translate(st.x, st.y);
          c.rotate(st.rot);
          c.shadowColor = '#38bdf8'; c.shadowBlur = 14;
          c.fillStyle = '#0ea5e9';
          c.strokeStyle = '#e0f2fe'; c.lineWidth = 2;
          // Bentuk bintang shuriken 4 bilah
          c.beginPath();
          for (let i = 0; i < 8; i++) {
            const r = i % 2 === 0 ? 18 : 6;
            const ang = (i * Math.PI) / 4;
            i === 0 ? c.moveTo(Math.cos(ang) * r, Math.sin(ang) * r) : c.lineTo(Math.cos(ang) * r, Math.sin(ang) * r);
          }
          c.closePath();
          c.fill(); c.stroke();
          c.restore();
        });
      }
    });
  },

  /* 15. GARDEVOIR — Black Hole / Singularity: Menyedot lawan ke tengah lalu meledak */
  black_hole(f, t, s) {
    const dur = 1.25, cx = logicalSize * 0.5, cy = logicalSize * 0.5;
    let el = 0, exploded = false;
    announce(f, s.name.toUpperCase() + '!');
    effects.push({
      update(dt) {
        el += dt;
        if (el < dur) {
          // Tarik lawan ke pusat lubang hitam
          const dx = cx - t.x, dy = cy - t.y, d = Math.hypot(dx, dy) || 1;
          t.x += (dx / d) * logicalSize * 0.55 * dt;
          t.y += (dy / d) * logicalSize * 0.55 * dt;
        } else if (!exploded) {
          exploded = true;
          if (Math.hypot(t.x - cx, t.y - cy) < 115) {
            applyDamage(t, skillDmg(f, [8, 11]), f.color, s.name.toUpperCase() + '!');
            t.stunTimer = 0.3;
          }
          spawnShockwave(cx, cy, '#f472b6', 120);
          spawnParticles(cx, cy, '#f9a8d4', 24, 240);
          triggerShake(8, 0.28);
        }
        if (el > dur + 0.35) this.dead = true;
      },
      draw(c) {
        const prog = Math.min(1, el / dur);
        const rad = el < dur ? 12 + prog * 34 : 46 * (1 - (el - dur) / 0.35);
        if (rad <= 0) return;
        // Aura pink di luar, inti gelap di tengah
        const g = c.createRadialGradient(cx, cy, rad * 0.25, cx, cy, rad * 1.6);
        g.addColorStop(0, '#090d16');
        g.addColorStop(0.55, '#ec4899');
        g.addColorStop(1, 'rgba(244, 114, 182, 0)');
        c.fillStyle = g;
        c.beginPath(); c.arc(cx, cy, rad * 1.6, 0, Math.PI * 2); c.fill();

        c.strokeStyle = '#fbcfe8'; c.lineWidth = 2.5;
        c.beginPath(); c.arc(cx, cy, rad * 0.7, el * 8, el * 8 + Math.PI * 1.4); c.stroke();
      }
    });
  },

  /* 16. JOLTEON — Pin Missile: Rentetan 6 jarum kilat cepat beruntun */
  pin_missile(f, t, s) {
    let fired = 0, timer = 0;
    const needles = [];
    effects.push({
      update(dt) {
        timer += dt;
        if (fired < 6 && timer >= 0.07) {
          timer = 0; fired++;
          const a = Math.atan2(t.y - f.y, t.x - f.x) + (Math.random() - 0.5) * 0.18;
          const spd = logicalSize * 1.75;
          needles.push({ x: f.x, y: f.y, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd, a, dead: false });
        }
        needles.forEach(nd => {
          if (nd.dead) return;
          nd.x += nd.vx * dt; nd.y += nd.vy * dt;
          if (Math.hypot(nd.x - t.x, nd.y - t.y) < t.radius + 10) {
            nd.dead = true;
            applyDamage(t, Math.max(1, Math.round(1.6 * f.power)), f.color, fired === 6 ? 'PIN MISSILE!' : '');
            spawnParticles(nd.x, nd.y, '#fef08a', 5, 130);
          }
          if (nd.x < 0 || nd.x > logicalSize || nd.y < 0 || nd.y > logicalSize) nd.dead = true;
        });
        if (fired >= 6 && needles.every(n => n.dead)) this.dead = true;
      },
      draw(c) {
        c.strokeStyle = '#fde047';
        c.shadowColor = '#facc15'; c.shadowBlur = 12;
        c.lineWidth = 3.5; c.lineCap = 'round';
        needles.forEach(nd => {
          if (nd.dead) return;
          c.beginPath();
          c.moveTo(nd.x - Math.cos(nd.a) * 18, nd.y - Math.sin(nd.a) * 18);
          c.lineTo(nd.x + Math.cos(nd.a) * 10, nd.y + Math.sin(nd.a) * 10);
          c.stroke();
        });
      }
    });
  },

  /* 17. FLAREON — Lava Plume: 3 pilar letusan magma menyembur di sekitar lawan */
  lava_plume(f, t, s) {
    const pillars = [0, 1, 2].map(i => {
      const ang = (i * Math.PI * 2) / 3 + Math.random() * 0.5;
      const dist = i === 0 ? 0 : 48;
      return {
        x: Math.max(30, Math.min(logicalSize - 30, t.x + Math.cos(ang) * dist)),
        y: Math.max(30, Math.min(logicalSize - 30, t.y + Math.sin(ang) * dist)),
        hit: false
      };
    });
    let el = 0;
    announce(f, s.name.toUpperCase() + '!');
    effects.push({
      update(dt) {
        el += dt;
        if (el >= 0.35) {
          pillars.forEach(p => {
            if (p.hit) return;
            p.hit = true;
            spawnShockwave(p.x, p.y, '#f97316', 55);
            spawnParticles(p.x, p.y, '#fb923c', 12, 180);
            if (Math.hypot(t.x - p.x, t.y - p.y) < t.radius + 34) {
              applyDamage(t, skillDmg(f, [4, 6]), f.color, 'LAVA!');
            }
          });
          triggerShake(6.5, 0.22);
        }
        if (el > 0.85) this.dead = true;
      },
      draw(c) {
        pillars.forEach(p => {
          if (el < 0.35) {
            // Tanda retakan magma sebelum meletus
            c.globalAlpha = el / 0.35;
            c.fillStyle = 'rgba(234, 88, 12, 0.35)';
            c.beginPath(); c.arc(p.x, p.y, 30, 0, Math.PI * 2); c.fill();
          } else {
            // Pilar letusan api menjulang ke atas
            const k = 1 - (el - 0.35) / 0.5;
            c.globalAlpha = Math.max(0, k);
            const g = c.createLinearGradient(p.x, p.y + 15, p.x, p.y - 95);
            g.addColorStop(0, '#dc2626'); g.addColorStop(0.5, '#f97316'); g.addColorStop(1, '#fef08a');
            c.fillStyle = g;
            c.fillRect(p.x - 18 * k, p.y - 90 * k, 36 * k, 100 * k);
          }
        });
      }
    });
  },

  /* 18. VAPOREON — Whirlpool: Pusaran air biru di posisi lawan + heal ringan */
  whirlpool(f, t, s) {
    const dur = 1.2, rad = 62, wx = t.x, wy = t.y;
    let el = 0, acc = 0;
    announce(f, s.name.toUpperCase() + '!');
    effects.push({
      update(dt) {
        el += dt; acc += dt;
        if (Math.hypot(t.x - wx, t.y - wy) < rad + t.radius) {
          t.x += (wx - t.x) * dt * 3;
          t.y += (wy - t.y) * dt * 3;
          if (acc >= 0.35) {
            acc = 0;
            applyDamage(t, Math.max(2, Math.round(3 * f.power)), f.color, '');
            f.hp = Math.min(f.maxHp, f.hp + 3);
            updateHUD();
          }
        }
        if (el > dur) this.dead = true;
      },
      draw(c) {
        const alpha = el > dur - 0.25 ? (dur - el) / 0.25 : 0.85;
        c.globalAlpha = Math.max(0, alpha);
        for (let ring = 1; ring <= 3; ring++) {
          c.strokeStyle = ring === 1 ? '#bae6fd' : '#06b6d4';
          c.lineWidth = 3.5;
          c.beginPath();
          c.arc(wx, wy, (rad / 3) * ring, el * 7 + ring, el * 7 + ring + Math.PI * 1.5);
          c.stroke();
        }
      }
    });
  },

  /* 19. BLAZIKEN — Blaze Kick: Melesat dengan tebasan sabit api raksasa */
  blaze_kick(f, t, s) {
    const ang = Math.atan2(t.y - f.y, t.x - f.x);
    f.x = Math.max(f.radius, Math.min(logicalSize - f.radius, t.x - Math.cos(ang) * (f.radius + t.radius + 6)));
    f.y = Math.max(f.radius, Math.min(logicalSize - f.radius, t.y - Math.sin(ang) * (f.radius + t.radius + 6)));
    applyDamage(t, skillDmg(f, [7, 10]), f.color, s.name.toUpperCase() + '!');
    t.stunTimer = 0.28;
    spawnParticles(t.x, t.y, '#fb7185', 20, 230);
    spawnShockwave(t.x, t.y, '#f43f5e', 80);
    triggerShake(7.5, 0.24);

    let el = 0;
    effects.push({
      update(dt) { el += dt; if (el > 0.38) this.dead = true; },
      draw(c) {
        c.globalCompositeOperation = 'lighter';
        c.globalAlpha = Math.max(0, 1 - el / 0.38);
        c.strokeStyle = '#f43f5e'; c.lineWidth = 12; c.lineCap = 'round';
        c.beginPath();
        c.arc(t.x, t.y, t.radius + 22, ang - 1.3, ang + 1.3);
        c.stroke();
        c.strokeStyle = '#fde047'; c.lineWidth = 5;
        c.stroke();
      }
    });
  },

  /* 20. TYRANITAR — Rock Tomb: 4 pilar batu besar menjepit lawan dari 4 sisi */
  rock_tomb(f, t, s) {
    const cx = t.x, cy = t.y;
    let el = 0, hit = false;
    announce(f, s.name.toUpperCase() + '!');
    effects.push({
      update(dt) {
        el += dt;
        if (el >= 0.38 && !hit) {
          hit = true;
          if (Math.hypot(t.x - cx, t.y - cy) < t.radius + 45) {
            applyDamage(t, skillDmg(f, [7, 10]), f.color, s.name.toUpperCase() + '!');
            t.stunTimer = 0.4;
          }
          spawnParticles(cx, cy, '#a3e635', 16, 180);
          triggerShake(7, 0.24);
        }
        if (el > 0.85) this.dead = true;
      },
      draw(c) {
        const slide = Math.min(1, el / 0.38);
        const alpha = el > 0.6 ? (0.85 - el) / 0.25 : 1;
        c.globalAlpha = Math.max(0, alpha);
        const dist = 75 - slide * 44;
        for (let i = 0; i < 4; i++) {
          const a = (i * Math.PI) / 2 + Math.PI / 4;
          const rx = cx + Math.cos(a) * dist;
          const ry = cy + Math.sin(a) * dist;
          c.fillStyle = '#4d7c0f';
          c.strokeStyle = '#bef264'; c.lineWidth = 2;
          c.beginPath();
          c.rect(rx - 14, ry - 14, 28, 28);
          c.fill(); c.stroke();
        }
      }
    });
  },

  /* 21. RAYQUAZA — Dragon Ascent: Naga zamrud melesat membelah arena */
  dragon_ascent(f, t, s) {
    const ang = Math.atan2(t.y - f.y, t.x - f.x);
    const sx = f.x - Math.cos(ang) * 40, sy = f.y - Math.sin(ang) * 40;
    const ex = t.x + Math.cos(ang) * 90, ey = t.y + Math.sin(ang) * 90;
    applyDamage(t, skillDmg(f, [9, 12]), f.color, s.name.toUpperCase() + '!');
    t.stunTimer = 0.32;
    spawnParticles(t.x, t.y, '#34d399', 24, 250);
    spawnShockwave(t.x, t.y, '#10b981', 95);
    triggerShake(8.5, 0.28);

    let el = 0;
    effects.push({
      update(dt) { el += dt; if (el > 0.48) this.dead = true; },
      draw(c) {
        const k = Math.max(0, 1 - el / 0.48);
        c.globalCompositeOperation = 'lighter';
        c.globalAlpha = k;
        c.lineCap = 'round';
        // Jejak lintasan naga zamrud & emas
        c.strokeStyle = '#10b981'; c.lineWidth = 26 * k;
        c.beginPath(); c.moveTo(sx, sy); c.lineTo(ex, ey); c.stroke();
        c.strokeStyle = '#fde047'; c.lineWidth = 8 * k;
        c.beginPath(); c.moveTo(sx, sy); c.lineTo(ex, ey); c.stroke();
      }
    });
  },

  /* 22. MIMIKYU — Play Rough: Lingkaran bayangan & cakaran bertubi-tubi */
  play_rough(f, t, s) {
    let el = 0, hits = 0;
    announce(f, s.name.toUpperCase() + '!');
    effects.push({
      update(dt) {
        el += dt;
        if (hits < 4 && el >= (hits + 1) * 0.14) {
          hits++;
          applyDamage(t, Math.max(2, Math.round(2.2 * f.power)), f.color, hits === 4 ? 'PLAY ROUGH!' : '');
          spawnParticles(t.x, t.y, '#c084fc', 8, 150);
          triggerShake(4.5, 0.12);
        }
        if (el > 0.72) this.dead = true;
      },
      draw(c) {
        // Aura bayangan di bawah lawan
        c.globalAlpha = 0.45;
        c.fillStyle = '#3b0764';
        c.beginPath(); c.arc(t.x, t.y, t.radius + 16, 0, Math.PI * 2); c.fill();

        // Garis cakaran acak tiap hit
        c.globalAlpha = 0.95;
        c.strokeStyle = '#f5d0fe'; c.lineWidth = 4; c.lineCap = 'round';
        for (let i = 0; i < hits; i++) {
          const a = i * 1.4 + 0.3;
          c.beginPath();
          c.moveTo(t.x + Math.cos(a) * 26, t.y + Math.sin(a) * 26);
          c.lineTo(t.x - Math.cos(a) * 26, t.y - Math.sin(a) * 26);
          c.stroke();
        }
      }
    });
  }
};

/* ==================================================================
   SUARA SERANGAN
   ================================================================== */
const sfxSeq = (notes, o = {}) => notes.forEach((n, i) => sound.tone({
  type: o.type || 'sine', f0: n, f1: n * (o.glide || 1), dur: o.dur || 0.1,
  delay: i * (o.gap || 0.08), vol: o.vol || 0.13, vibrato: o.vib || 0
}));

window.SFX = {
  type_bolt: () => sound.playThunderbolt(),
  type_shots: () => sound.playBubbleBeam(),
  type_dash: () => sound.playClash(),
  type_punch: () => sound.playHitImpact(true),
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
    sound.tone({ type: 'triangle', f0: 130, f1: 40, dur: 0.35, vol: 0.24 });
    sound.noise({ kind: 'lowpass', dur: 0.28, f0: 420, f1: 90, vol: 0.2 });
  },

  /* SFX 10 Karakter Pokémon Baru */
  charizard: () => {
    sound.noise({ dur: 1.1, f0: 380, f1: 2400, q: 0.9, vol: 0.16 });
    sound.tone({ type: 'sawtooth', f0: 80, f1: 145, dur: 1.0, vol: 0.09 });
  },
  greninja: () => sfxSeq([980, 1280, 1580, 1920], { type: 'triangle', dur: 0.06, gap: 0.04, glide: 0.7, vol: 0.11 }),
  gardevoir: () => {
    sound.tone({ type: 'sine', f0: 260, f1: 65, dur: 0.9, vol: 0.15, vibrato: 12 });
    sfxSeq([880, 1175, 1480], { dur: 0.2, gap: 0.08, vol: 0.09, delay: 0.7 });
  },
  jolteon: () => {
    sound.tone({ type: 'sawtooth', f0: 1850, f1: 160, dur: 0.18, vol: 0.15 });
    sfxSeq([1400, 1800, 2200, 2600], { type: 'square', dur: 0.04, gap: 0.05, vol: 0.08 });
  },
  flareon: () => {
    sound.noise({ dur: 0.45, f0: 650, f1: 2500, q: 1, vol: 0.16 });
    sound.tone({ type: 'sawtooth', f0: 150, f1: 55, dur: 0.4, vol: 0.16 });
  },
  vaporeon: () => sfxSeq([340, 460, 600, 820], { dur: 0.16, gap: 0.08, glide: 1.4, vol: 0.11 }),
  blaziken: () => {
    sound.tone({ type: 'square', f0: 210, f1: 60, dur: 0.2, vol: 0.2 });
    sound.noise({ dur: 0.28, f0: 1500, f1: 3400, q: 1.5, vol: 0.15 });
  },
  tyranitar: () => {
    sound.noise({ kind: 'lowpass', dur: 0.5, f0: 480, f1: 75, vol: 0.24 });
    sound.tone({ type: 'sawtooth', f0: 105, f1: 32, dur: 0.48, vol: 0.19 });
  },
  rayquaza: () => {
    sound.tone({ type: 'sawtooth', f0: 140, f1: 1200, dur: 0.45, vol: 0.16, vibrato: 20 });
    sound.noise({ kind: 'bandpass', dur: 0.45, f0: 2000, f1: 3800, q: 2, vol: 0.12 });
  },
  mimikyu: () => {
    sound.tone({ type: 'triangle', f0: 440, f1: 110, dur: 0.5, vol: 0.16, vibrato: 18 });
    sfxSeq([1400, 1700, 2000, 2300], { type: 'square', dur: 0.05, gap: 0.12, vol: 0.07 });
  }
};