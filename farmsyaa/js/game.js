const canvas = document.getElementById("farmCanvas");
const ctx = canvas.getContext("2d");
const SAVE_KEY = "farmsyaa_ranch_v2";

let state = loadState();
let activeTab = "tools";
let selected = { type: "seed", id: "strawberry" };
let soundOn = true;
let isRaining = false;
let isPointerDown = false;

// Entitas visual di dunia kanvas
let plotRects = [];
let barnRect = null;
let pastureRect = null;
let clouds = [
  { x: 120, y: 70, s: 1.0, v: 12 },
  { x: 420, y: 50, s: 0.8, v: 8 },
  { x: 760, y: 85, s: 1.15, v: 15 }
];
let particles = [];
let floatingTexts = [];
let animalActors = [];

function loadState() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) {}
  return {
    coins: FARM_DATA.initialCoins,
    xp: 0,
    level: 1,
    theme: "day",
    plots: Array.from({ length: FARM_DATA.plotCount }, (_, i) => ({
      unlocked: i < FARM_DATA.initialUnlocked,
      cropId: null,
      progress: 0,
      watered: false
    })),
    animals: FARM_DATA.animals.map((a) => ({
      id: a.id,
      owned: false,
      progress: 0
    }))
  };
}

function saveState() {
  localStorage.setItem(SAVE_KEY, JSON.stringify(state));
}

/* ─── EFEK SUARA RINGAN (WEB AUDIO) ─────────── */
let audioCtx = null;
function playSfx(freq, slideTo, dur = 0.12) {
  if (!soundOn) return;
  if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  if (audioCtx.state === "suspended") audioCtx.resume();
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = "triangle";
  osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
  osc.frequency.exponentialRampToValueAtTime(slideTo, audioCtx.currentTime + dur);
  gain.gain.setValueAtTime(0.14, audioCtx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + dur);
  osc.connect(gain);
  gain.connect(audioCtx.destination);
  osc.start();
  osc.stop(audioCtx.currentTime + dur);
}

/* ─── RESIZE & TATA LETAK DUNIA KANVAS ───────── */
function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  computeWorldLayout();
}
window.addEventListener("resize", resizeCanvas);

function computeWorldLayout() {
  const w = canvas.width;
  const h = canvas.height;
  const isMobile = w < 720;

  // Area Lumbung Merah di kiri atas padang rumput
  barnRect = isMobile
    ? { x: 20, y: h * 0.25, w: 96, h: 86 }
    : { x: w * 0.08, y: h * 0.26, w: 140, h: 120 };

  // Grid Petak Lahan 3x3 di tengah-kiri
  const cols = 3;
  const rows = 3;
  const plotSize = isMobile ? Math.min(78, (w - 64) / 3) : Math.min(108, w * 0.11);
  const gap = isMobile ? 10 : 14;
  const gridW = cols * plotSize + (cols - 1) * gap;
  const startX = isMobile ? (w - gridW) / 2 : w * 0.28;
  const startY = isMobile ? h * 0.40 : h * 0.36;

  plotRects = [];
  for (let i = 0; i < FARM_DATA.plotCount; i++) {
    const r = Math.floor(i / cols);
    const c = i % cols;
    plotRects.push({
      index: i,
      x: startX + c * (plotSize + gap),
      y: startY + r * (plotSize + gap),
      w: plotSize,
      h: plotSize
    });
  }

  // Kandang Padang Rumput Ternak di kanan (atau atas kanan di mobile)
  pastureRect = isMobile
    ? { x: 130, y: h * 0.24, w: w - 150, h: 105 }
    : { x: startX + gridW + 44, y: startY, w: Math.min(310, w * 0.32), h: plotSize * 3 + gap * 2 };

  syncAnimalActors();
}

function syncAnimalActors() {
  if (!pastureRect) return;
  FARM_DATA.animals.forEach((cfg, idx) => {
    const owned = state.animals[idx].owned;
    let actor = animalActors.find((a) => a.id === cfg.id);
    if (owned && !actor) {
      animalActors.push({
        id: cfg.id,
        idx,
        x: pastureRect.x + 40 + Math.random() * Math.max(20, pastureRect.w - 80),
        y: pastureRect.y + 40 + Math.random() * Math.max(20, pastureRect.h - 70),
        vx: (Math.random() > 0.5 ? 1 : -1) * 22,
        vy: (Math.random() > 0.5 ? 1 : -1) * 14,
        hop: 0
      });
    } else if (!owned && actor) {
      animalActors = animalActors.filter((a) => a.id !== cfg.id);
    }
  });
}

/* ─── EFEK PARTIKEL & TEKS KOIN ──────────────── */
function spawnParticles(x, y, color, count = 10) {
  for (let i = 0; i < count; i++) {
    const ang = Math.random() * Math.PI * 2;
    const spd = 40 + Math.random() * 90;
    particles.push({
      x,
      y,
      vx: Math.cos(ang) * spd,
      vy: Math.sin(ang) * spd - 40,
      life: 0.55,
      color,
      r: 3 + Math.random() * 3
    });
  }
}

function spawnFloatingText(x, y, text, color = "#fef08a") {
  floatingTexts.push({ x, y, text, color, life: 1.0 });
}

/* ─── INTERAKSI KLIK / GESER DI KANVAS ───────── */
function handleCanvasPoint(clientX, clientY, isClick = false) {
  const rect = canvas.getBoundingClientRect();
  const px = clientX - rect.left;
  const py = clientY - rect.top;

  // Cek klik pada petak tanah
  for (const box of plotRects) {
    if (px >= box.x && px <= box.x + box.w && py >= box.y && py <= box.y + box.h) {
      interactPlot(box.index, box.x + box.w / 2, box.y + box.h / 2, isClick);
      return;
    }
  }

  // Cek klik pada hewan ternak di kandang
  if (isClick && pastureRect && px >= pastureRect.x && px <= pastureRect.x + pastureRect.w && py >= pastureRect.y && py <= pastureRect.y + pastureRect.h) {
    for (const actor of animalActors) {
      if (Math.hypot(px - actor.x, py - actor.y) < 34) {
        interactAnimal(actor);
        return;
      }
    }
  }
}

function interactPlot(idx, cx, cy, isClick) {
  const plot = state.plots[idx];

  // Buka petak terkunci (hanya saat klik langsung)
  if (!plot.unlocked) {
    if (!isClick) return;
    const unlockedCount = state.plots.filter((p) => p.unlocked).length;
    const cost = FARM_DATA.unlockBaseCost * (unlockedCount - FARM_DATA.initialUnlocked + 1);
    if (state.coins < cost) {
      playSfx(180, 130);
      spawnFloatingText(cx, cy, `Butuh ${cost} Koin`, "#fca5a5");
      return;
    }
    state.coins -= cost;
    plot.unlocked = true;
    playSfx(420, 680);
    spawnParticles(cx, cy, "#fde047", 14);
    spawnFloatingText(cx, cy, "Lahan Terbuka!");
    updateHUD();
    saveState();
    return;
  }

  // Jika siap panen -> panen langsung!
  if (plot.cropId) {
    const crop = FARM_DATA.crops.find((c) => c.id === plot.cropId);
    if (plot.progress >= crop.growTime) {
      state.coins += crop.sellPrice;
      addXp(crop.xp);
      plot.cropId = null;
      plot.progress = 0;
      plot.watered = isRaining;
      playSfx(520, 880);
      spawnParticles(cx, cy, crop.color, 14);
      spawnFloatingText(cx, cy - 10, `+${crop.sellPrice} Koin`, "#fde047");
      updateHUD();
      saveState();
      return;
    }

    // Siram tanaman
    if (selected.type === "tool" && selected.id === "water" && !plot.watered) {
      plot.watered = true;
      playSfx(360, 540);
      spawnParticles(cx, cy, "#38bdf8", 10);
      spawnFloatingText(cx, cy, "2x Cepat!", "#7dd3fc");
      saveState();
    }
    return;
  }

  // Tanah kosong -> tanam bibit
  if (selected.type === "seed") {
    const crop = FARM_DATA.crops.find((c) => c.id === selected.id);
    if (state.coins < crop.seedCost) {
      if (isClick) spawnFloatingText(cx, cy, "Koin Kurang!", "#fca5a5");
      return;
    }
    state.coins -= crop.seedCost;
    plot.cropId = crop.id;
    plot.progress = 0;
    if (isRaining) plot.watered = true;
    playSfx(300, 440);
    spawnParticles(cx, cy, "#854d0e", 8);
    updateHUD();
    saveState();
  } else if (selected.type === "tool" && selected.id === "water" && !plot.watered) {
    plot.watered = true;
    playSfx(360, 540);
    spawnParticles(cx, cy, "#38bdf8", 8);
    saveState();
  }
}

function interactAnimal(actor) {
  const cfg = FARM_DATA.animals[actor.idx];
  const data = state.animals[actor.idx];
  actor.hop = 1.0;

  if (data.progress >= cfg.cycleTime) {
    state.coins += cfg.sellPrice;
    addXp(cfg.xp);
    data.progress = 0;
    playSfx(560, 920);
    spawnParticles(actor.x, actor.y - 10, "#fde047", 14);
    spawnFloatingText(actor.x, actor.y - 20, `${cfg.product} +${cfg.sellPrice}!`, "#fde047");
    updateHUD();
    saveState();
  } else {
    playSfx(440, 520, 0.08);
    const pct = Math.floor((data.progress / cfg.cycleTime) * 100);
    spawnFloatingText(actor.x, actor.y - 18, `${cfg.product}: ${pct}%`, "#ffffff");
  }
}

canvas.addEventListener("pointerdown", (e) => {
  isPointerDown = true;
  handleCanvasPoint(e.clientX, e.clientY, true);
});
canvas.addEventListener("pointermove", (e) => {
  if (isPointerDown) handleCanvasPoint(e.clientX, e.clientY, false);
});
window.addEventListener("pointerup", () => {
  isPointerDown = false;
});

/* ─── XP, HUD & DOCK ─────────────────────────── */
function addXp(amount) {
  state.xp += amount;
  const need = state.level * 100;
  if (state.xp >= need) {
    state.xp -= need;
    state.level++;
    spawnFloatingText(canvas.width / 2, canvas.height * 0.3, `LEVEL UP! Lv.${state.level}`, "#4ade80");
  }
}

function updateHUD() {
  document.getElementById("coinDisplay").textContent = state.coins;
  document.getElementById("levelDisplay").textContent = state.level;
  const pct = Math.min(100, (state.xp / (state.level * 100)) * 100);
  document.getElementById("xpFill").style.width = `${pct}%`;
}

function renderDock() {
  const dock = document.getElementById("dockItems");
  if (activeTab === "tools") {
    const toolsHtml = FARM_DATA.tools
      .map((t) => {
        const isAct = selected.type === "tool" && selected.id === t.id ? "active" : "";
        return `
          <button type="button" class="slot-btn ${isAct}" data-sel-type="tool" data-sel-id="${t.id}">
            <span class="slot-icon" style="background:${t.color}">${t.code}</span>
            <strong>${t.name}</strong>
            <small>${t.sub}</small>
          </button>`;
      })
      .join("");

    const seedsHtml = FARM_DATA.crops
      .map((c) => {
        const isAct = selected.type === "seed" && selected.id === c.id ? "active" : "";
        return `
          <button type="button" class="slot-btn ${isAct}" data-sel-type="seed" data-sel-id="${c.id}">
            <span class="slot-icon" style="background:${c.color}">${c.name[0]}</span>
            <strong>${c.name}</strong>
            <small>Beli ${c.seedCost} · +${c.sellPrice}</small>
          </button>`;
      })
      .join("");

    dock.innerHTML = toolsHtml + seedsHtml;
  } else {
    dock.innerHTML = FARM_DATA.animals
      .map((a, idx) => {
        const owned = state.animals[idx].owned;
        return `
          <button type="button" class="slot-btn ${owned ? "active" : ""}" data-buy-animal="${idx}">
            <span class="slot-icon" style="background:${a.accent}">${a.name[0]}</span>
            <strong>${a.name}</strong>
            <small>${owned ? `${a.product} (+${a.sellPrice})` : `Beli ${a.buyCost} Koin`}</small>
          </button>`;
      })
      .join("");
  }
}

document.querySelector(".hud-dock").addEventListener("click", (e) => {
  const tab = e.target.closest("[data-tab]");
  if (tab) {
    activeTab = tab.dataset.tab;
    document.querySelectorAll("[data-tab]").forEach((b) => b.classList.toggle("active", b === tab));
    renderDock();
    return;
  }

  const slot = e.target.closest("[data-sel-type]");
  if (slot) {
    selected = { type: slot.dataset.selType, id: slot.dataset.selId };
    const tip = document.getElementById("floatingTip");
    tip.textContent = selected.type === "seed"
      ? "Klik atau geser jari di petak tanah untuk menanam bibit!"
      : selected.id === "water"
      ? "Geser jari di atas tanaman untuk menyiram (2x cepat)!"
      : "Klik atau geser jari di tanaman siap panen!";
    renderDock();
    return;
  }

  const buyBtn = e.target.closest("[data-buy-animal]");
  if (buyBtn) {
    const idx = Number(buyBtn.dataset.buyAnimal);
    const cfg = FARM_DATA.animals[idx];
    if (state.animals[idx].owned) return;
    if (state.coins < cfg.buyCost) {
      playSfx(180, 130);
      spawnFloatingText(canvas.width / 2, canvas.height * 0.5, `Butuh ${cfg.buyCost} Koin!`, "#fca5a5");
      return;
    }
    state.coins -= cfg.buyCost;
    state.animals[idx].owned = true;
    playSfx(450, 750);
    syncAnimalActors();
    updateHUD();
    renderDock();
    saveState();
  }
});

document.getElementById("themeSelect").value = state.theme || "day";
document.getElementById("themeSelect").addEventListener("change", (e) => {
  state.theme = e.target.value;
  saveState();
});

document.getElementById("soundBtn").addEventListener("click", (e) => {
  soundOn = !soundOn;
  e.target.textContent = soundOn ? "SFX: ON" : "SFX: OFF";
});

document.getElementById("resetBtn").addEventListener("click", () => {
  if (confirm("Reset peternakan dari awal?")) {
    localStorage.removeItem(SAVE_KEY);
    state = loadState();
    animalActors = [];
    syncAnimalActors();
    updateHUD();
    renderDock();
  }
});

/* ─── RENDER DUNIA 2D (CANVAS DRAWING) ───────── */
function drawRoundRect(x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function renderWorld(time) {
  const w = canvas.width;
  const h = canvas.height;
  const th = FARM_THEMES[state.theme] || FARM_THEMES.day;

  // 1. Langit & Matahari
  const skyGrad = ctx.createLinearGradient(0, 0, 0, h * 0.35);
  skyGrad.addColorStop(0, th.skyTop);
  skyGrad.addColorStop(1, th.skyBottom);
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, w, h);

  ctx.fillStyle = th.sunColor;
  ctx.beginPath();
  ctx.arc(w * 0.85, h * 0.13, 34, 0, Math.PI * 2);
  ctx.fill();

  // 2. Awan Bergerak
  ctx.fillStyle = "rgba(255, 255, 255, 0.85)";
  clouds.forEach((c) => {
    ctx.beginPath();
    ctx.arc(c.x, c.y, 20 * c.s, 0, Math.PI * 2);
    ctx.arc(c.x + 18 * c.s, c.y - 6 * c.s, 24 * c.s, 0, Math.PI * 2);
    ctx.arc(c.x + 38 * c.s, c.y, 18 * c.s, 0, Math.PI * 2);
    ctx.fill();
  });

  // 3. Bukit & Padang Rumput Berlapis
  ctx.fillStyle = th.hillBack;
  ctx.beginPath();
  ctx.moveTo(0, h * 0.24);
  ctx.quadraticCurveTo(w * 0.3, h * 0.17, w * 0.65, h * 0.23);
  ctx.quadraticCurveTo(w * 0.85, h * 0.26, w, h * 0.20);
  ctx.lineTo(w, h);
  ctx.lineTo(0, h);
  ctx.fill();

  ctx.fillStyle = th.ground;
  ctx.beginPath();
  ctx.moveTo(0, h * 0.28);
  ctx.quadraticCurveTo(w * 0.5, h * 0.23, w, h * 0.29);
  ctx.lineTo(w, h);
  ctx.lineTo(0, h);
  ctx.fill();

  // 4. Lumbung Kayu Merah (Barn)
  if (barnRect) {
    const b = barnRect;
    // Dinding merah
    ctx.fillStyle = "#dc2626";
    ctx.strokeStyle = "#451a03";
    ctx.lineWidth = 3;
    drawRoundRect(b.x + 8, b.y + b.h * 0.38, b.w - 16, b.h * 0.62, 6);
    ctx.fill();
    ctx.stroke();

    // Atap segitiga
    ctx.fillStyle = "#991b1b";
    ctx.beginPath();
    ctx.moveTo(b.x, b.y + b.h * 0.42);
    ctx.lineTo(b.x + b.w / 2, b.y);
    ctx.lineTo(b.x + b.w, b.y + b.h * 0.42);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Pintu kayu silang putih
    const dw = b.w * 0.36;
    const dh = b.h * 0.38;
    const dx = b.x + (b.w - dw) / 2;
    const dy = b.y + b.h - dh;
    ctx.fillStyle = "#78350f";
    ctx.fillRect(dx, dy, dw, dh);
    ctx.strokeStyle = "#fffbeb";
    ctx.lineWidth = 2.5;
    ctx.strokeRect(dx, dy, dw, dh);
    ctx.beginPath();
    ctx.moveTo(dx, dy);
    ctx.lineTo(dx + dw, dy + dh);
    ctx.moveTo(dx + dw, dy);
    ctx.lineTo(dx, dy + dh);
    ctx.stroke();
  }

  // 5. Petak Lahan Berkebun (3x3)
  const unlockedCount = state.plots.filter((p) => p.unlocked).length;
  const nextCost = FARM_DATA.unlockBaseCost * (unlockedCount - FARM_DATA.initialUnlocked + 1);

  plotRects.forEach((box) => {
    const plot = state.plots[box.index];

    if (!plot.unlocked) {
      ctx.fillStyle = "rgba(255, 255, 255, 0.32)";
      ctx.strokeStyle = "rgba(69, 26, 3, 0.45)";
      ctx.lineWidth = 2.5;
      ctx.setLineDash([6, 5]);
      drawRoundRect(box.x, box.y, box.w, box.h, 16);
      ctx.fill();
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = "#451a03";
      ctx.font = "700 11px Fredoka, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("Buka Lahan", box.x + box.w / 2, box.y + box.h / 2 - 4);
      ctx.fillText(`${nextCost} Koin`, box.x + box.w / 2, box.y + box.h / 2 + 12);
      return;
    }

    // Tanah petak berlapis 3D
    ctx.fillStyle = plot.watered ? "#5c3a21" : "#855834";
    drawRoundRect(box.x, box.y + 5, box.w, box.h, 16);
    ctx.fill();

    ctx.fillStyle = plot.watered ? "#784b2a" : "#a97142";
    ctx.strokeStyle = "#451a03";
    ctx.lineWidth = 2.5;
    drawRoundRect(box.x, box.y, box.w, box.h, 16);
    ctx.fill();
    ctx.stroke();

    // Garis alur bajak tanah
    ctx.strokeStyle = plot.watered ? "rgba(40,20,5,0.35)" : "rgba(90,50,20,0.28)";
    ctx.lineWidth = 2;
    for (let r = 1; r <= 3; r++) {
      const ly = box.y + (box.h / 4) * r;
      ctx.beginPath();
      ctx.moveTo(box.x + 12, ly);
      ctx.lineTo(box.x + box.w - 12, ly);
      ctx.stroke();
    }

    // Gambar Tanaman di atas petak
    if (plot.cropId) {
      const crop = FARM_DATA.crops.find((c) => c.id === plot.cropId);
      const ratio = Math.min(1, plot.progress / crop.growTime);
      const cx = box.x + box.w / 2;
      const cy = box.y + box.h / 2 + 4;
      const bounce = ratio >= 1 ? Math.sin(time * 6 + box.index) * 3 : 0;

      // Batang & daun
      ctx.strokeStyle = crop.leaf;
      ctx.lineWidth = 4;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(cx, cy + 12);
      ctx.lineTo(cx, cy - 6 - ratio * 10 + bounce);
      ctx.stroke();

      ctx.fillStyle = crop.leaf;
      ctx.beginPath();
      ctx.ellipse(cx - 8, cy + 2 + bounce, 7 * (0.5 + ratio * 0.5), 4, -0.4, 0, Math.PI * 2);
      ctx.ellipse(cx + 8, cy + 2 + bounce, 7 * (0.5 + ratio * 0.5), 4, 0.4, 0, Math.PI * 2);
      ctx.fill();

      // Buah muncul saat > 55% tumbuh
      if (ratio > 0.55) {
        const fruitR = (ratio >= 1 ? 13 : 8);
        ctx.fillStyle = crop.color;
        ctx.strokeStyle = "#451a03";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(cx, cy - 10 + bounce, fruitR, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }

      // Progress bar kecil kalau belum matang
      if (ratio < 1) {
        const bw = box.w - 20;
        ctx.fillStyle = "rgba(0,0,0,0.35)";
        drawRoundRect(box.x + 10, box.y + box.h - 12, bw, 6, 4);
        ctx.fill();
        ctx.fillStyle = "#4ade80";
        drawRoundRect(box.x + 10, box.y + box.h - 12, bw * ratio, 6, 4);
        ctx.fill();
      } else {
        // Mahkota kilau siap panen
        ctx.fillStyle = "#fef08a";
        ctx.font = "700 10px Fredoka, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("PANEN!", cx, box.y + 15);
      }
    }
  });

  // 6. Kandang Pagar Kayu & Hewan Ternak
  if (pastureRect) {
    const p = pastureRect;
    ctx.fillStyle = "rgba(255, 255, 255, 0.18)";
    ctx.strokeStyle = "#78350f";
    ctx.lineWidth = 3.5;
    drawRoundRect(p.x, p.y, p.w, p.h, 18);
    ctx.fill();
    ctx.stroke();

    // Tiang pagar sudut
    ctx.fillStyle = "#92400e";
    [
      [p.x - 4, p.y - 6],
      [p.x + p.w - 4, p.y - 6],
      [p.x - 4, p.y + p.h - 10],
      [p.x + p.w - 4, p.y + p.h - 10]
    ].forEach(([fx, fy]) => {
      ctx.fillRect(fx, fy, 8, 16);
    });

    if (animalActors.length === 0) {
      ctx.fillStyle = "rgba(69, 26, 3, 0.65)";
      ctx.font = "600 12px Fredoka, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("Beli hewan di tab Kandang Ternak", p.x + p.w / 2, p.y + p.h / 2);
    }

    // Gambar Hewan Jalan-jalan
    animalActors.forEach((actor) => {
      const cfg = FARM_DATA.animals[actor.idx];
      const data = state.animals[actor.idx];
      const isReady = data.progress >= cfg.cycleTime;
      const hopY = actor.hop > 0 ? -Math.sin(actor.hop * Math.PI) * 14 : Math.abs(Math.sin(time * 5 + actor.idx)) * -3;

      // Bayangan
      ctx.fillStyle = "rgba(0,0,0,0.18)";
      ctx.beginPath();
      ctx.ellipse(actor.x, actor.y + 14, 14, 5, 0, 0, Math.PI * 2);
      ctx.fill();

      // Badan hewan
      ctx.fillStyle = cfg.bodyColor;
      ctx.strokeStyle = "#451a03";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(actor.x, actor.y + hopY, 16, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Mata & aksen
      const dir = actor.vx >= 0 ? 1 : -1;
      ctx.fillStyle = "#1e293b";
      ctx.beginPath();
      ctx.arc(actor.x + dir * 6, actor.y - 3 + hopY, 2.2, 0, Math.PI * 2);
      ctx.fill();

      // Indikator gelembung produk siap diambil!
      if (isReady) {
        ctx.fillStyle = "#fef08a";
        ctx.strokeStyle = "#78350f";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(actor.x, actor.y - 28 + hopY, 12, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = "#78350f";
        ctx.font = "700 10px Fredoka, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("+$", actor.x, actor.y - 24 + hopY);
      }
    });
  }

  // 7. Efek Hujan jika aktif
  if (isRaining) {
    ctx.strokeStyle = "rgba(186, 230, 253, 0.65)";
    ctx.lineWidth = 2;
    for (let i = 0; i < 35; i++) {
      const rx = ((i * 97 + time * 180) % w);
      const ry = ((i * 53 + time * 420) % h);
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - 4, ry + 12);
      ctx.stroke();
    }
  }

  // 8. Partikel & Teks Koin Melayang
  particles.forEach((pt) => {
    ctx.globalAlpha = Math.max(0, pt.life * 1.8);
    ctx.fillStyle = pt.color;
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.globalAlpha = 1;

  floatingTexts.forEach((ft) => {
    ctx.globalAlpha = Math.max(0, ft.life);
    ctx.font = "700 14px Fredoka, sans-serif";
    ctx.textAlign = "center";
    ctx.strokeStyle = "#451a03";
    ctx.lineWidth = 3;
    ctx.strokeText(ft.text, ft.x, ft.y);
    ctx.fillStyle = ft.color;
    ctx.fillText(ft.text, ft.x, ft.y);
  });
  ctx.globalAlpha = 1;
}

/* ─── GAME LOOP UTAMA (60 FPS) ───────────────── */
let lastFrame = performance.now();
let saveTimer = 0;

function gameLoop(now) {
  const dt = Math.min(0.05, (now - lastFrame) / 1000);
  lastFrame = now;
  const timeSec = now / 1000;

  // Gerakkan awan
  clouds.forEach((c) => {
    c.x += c.v * dt;
    if (c.x - 60 > canvas.width) c.x = -60;
  });

  // Pertumbuhan tanaman
  state.plots.forEach((plot) => {
    if (plot.unlocked && plot.cropId) {
      const crop = FARM_DATA.crops.find((c) => c.id === plot.cropId);
      if (plot.progress < crop.growTime) {
        plot.progress = Math.min(crop.growTime, plot.progress + dt * (plot.watered ? 2 : 1));
      }
    }
  });

  // Produksi & gerakan hewan di kandang
  state.animals.forEach((a, idx) => {
    if (a.owned) {
      const cfg = FARM_DATA.animals[idx];
      if (a.progress < cfg.cycleTime) {
        a.progress = Math.min(cfg.cycleTime, a.progress + dt);
      }
    }
  });

  if (pastureRect) {
    animalActors.forEach((actor) => {
      actor.x += actor.vx * dt;
      actor.y += actor.vy * dt;
      if (actor.x < pastureRect.x + 24 || actor.x > pastureRect.x + pastureRect.w - 24) actor.vx *= -1;
      if (actor.y < pastureRect.y + 24 || actor.y > pastureRect.y + pastureRect.h - 24) actor.vy *= -1;
      if (actor.hop > 0) actor.hop = Math.max(0, actor.hop - dt * 2.5);
    });
  }

  // Update partikel & teks melayang
  particles.forEach((pt) => {
    pt.x += pt.vx * dt;
    pt.y += pt.vy * dt;
    pt.vy += 220 * dt;
    pt.life -= dt;
  });
  particles = particles.filter((pt) => pt.life > 0);

  floatingTexts.forEach((ft) => {
    ft.y -= 28 * dt;
    ft.life -= dt * 0.9;
  });
  floatingTexts = floatingTexts.filter((ft) => ft.life > 0);

  // Auto-save tiap 3 detik
  saveTimer += dt;
  if (saveTimer >= 3) {
    saveTimer = 0;
    saveState();
  }

  renderWorld(timeSec);
  requestAnimationFrame(gameLoop);
}

// Cuaca acak setiap 30 detik
setInterval(() => {
  isRaining = Math.random() < 0.35;
  const badge = document.getElementById("weatherBadge");
  if (isRaining) {
    badge.textContent = "Hujan";
    state.plots.forEach((p) => { if (p.unlocked) p.watered = true; });
  } else {
    badge.textContent = "Cerah";
  }
}, 30000);

resizeCanvas();
updateHUD();
renderDock();
requestAnimationFrame(gameLoop);