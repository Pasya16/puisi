const { Engine, World, Bodies, Body, Events } = Matter;

const WIDTH = 360;
const HEIGHT = 520;
const DANGER_Y = 75;
const SPAWN_Y = 38;

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
canvas.width = WIDTH;
canvas.height = HEIGHT;

// UI Elements
const screenBezel = document.querySelector(".screen-bezel");
const typeSelect = document.getElementById("typeSelect");
const scoreDisplay = document.getElementById("scoreDisplay");
const highScoreDisplay = document.getElementById("highScoreDisplay");
const nextPreview = document.getElementById("nextPreview");
const nextName = document.getElementById("nextName");
const shakeBtn = document.getElementById("shakeBtn");
const shakeCountEl = document.getElementById("shakeCount");
const resetBtn = document.getElementById("resetBtn");
const muteBtn = document.getElementById("muteBtn");
const evolutionList = document.getElementById("evolutionList");
const gameOverOverlay = document.getElementById("gameOverOverlay");
const finalScoreEl = document.getElementById("finalScore");
const restartBtn = document.getElementById("restartBtn");

// Game State
let currentType = "grass";
let score = 0;
let highScore = Number(localStorage.getItem("pokemerge_highscore")) || 0;
let currentTierIndex = 0;
let nextTierIndex = 0;
let pointerX = WIDTH / 2;
let canDrop = true;
let isGameOver = false;
let shakesLeft = 3;
let lastShakeTime = 0;
let dangerFrames = 0;
const loadedImages = {};

// Visual Effects State
let particles = [];
let shockwaves = [];
let floatingTexts = [];
let comboCount = 0;
let lastMergeTime = 0;
let screenShakeTimer = 0;

highScoreDisplay.textContent = highScore;

function preloadImages() {
  Object.values(POKEMON_CHAINS).flat().forEach((poke) => {
    const img = new Image();
    img.src = poke.image;
    img.onload = () => {
      loadedImages[poke.image] = img;
      // Langsung refresh preview Next Scan jika gambar yang baru selesai dimuat adalah Pokémon yang sedang tampil
      const currentNext = getChain()[nextTierIndex];
      if (currentNext && currentNext.image === poke.image) {
        updateNextUI();
      }
    };
  });
}

// Setup Matter.js Engine
const engine = Engine.create();
const world = engine.world;
engine.gravity.y = 1.05;

const walls = [
  Bodies.rectangle(WIDTH / 2, HEIGHT + 25, WIDTH + 40, 50, { isStatic: true, friction: 0.6 }),
  Bodies.rectangle(-25, HEIGHT / 2, 50, HEIGHT * 2, { isStatic: true, friction: 0.2 }),
  Bodies.rectangle(WIDTH + 25, HEIGHT / 2, 50, HEIGHT * 2, { isStatic: true, friction: 0.2 })
];
World.add(world, walls);

function getChain() {
  return POKEMON_CHAINS[currentType];
}

function randomSpawnIndex() {
  return Math.floor(Math.random() * 4);
}

function triggerBoxShake(intensity = 6) {
  screenShakeTimer = intensity;
  screenBezel.classList.remove("shaking");
  void screenBezel.offsetWidth; // trigger reflow
  screenBezel.classList.add("shaking");
}

// Spawn Efek Partikel & Gelombang saat Merge
function spawnMergeEffects(x, y, color, radius, earnedScore, combo) {
  // 1. Gelombang cahaya melingkar (Shockwave)
  shockwaves.push({
    x,
    y,
    radius: radius * 0.6,
    maxRadius: radius * 2.1,
    alpha: 0.9,
    color
  });

  // 2. Percikan partikel bintang/lingkaran
  const count = 14;
  for (let i = 0; i < count; i++) {
    const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
    const speed = 2 + Math.random() * 4.5;
    particles.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 1.5,
      size: 3 + Math.random() * 4,
      color: i % 2 === 0 ? color : "#ffffff",
      life: 1.0,
      decay: 0.025 + Math.random() * 0.02
    });
  }

  // 3. Teks skor melayang (+Combo jika beruntun)
  const label = combo > 1 ? `+${earnedScore} (x${combo}!)` : `+${earnedScore}`;
  floatingTexts.push({
    x,
    y: y - 10,
    vy: -1.4,
    text: label,
    color: combo > 1 ? "#facc15" : "#ffffff",
    life: 1.0,
    scale: combo > 1 ? 1.25 : 1.0
  });
}

function updateEvolutionUI() {
  const chain = getChain();
  evolutionList.innerHTML = "";
  chain.forEach((p) => {
    const li = document.createElement("li");
    li.textContent = `${p.tier}. ${p.name}`;
    li.style.setProperty("--tier-color", p.color);
    evolutionList.appendChild(li);
  });
}

function updateNextUI() {
  const nextPoke = getChain()[nextTierIndex];
  nextName.textContent = nextPoke.name;
  nextPreview.style.backgroundColor = nextPoke.color;

  if (loadedImages[nextPoke.image]) {
    nextPreview.style.backgroundImage = `url('${nextPoke.image}')`;
    nextPreview.textContent = "";
  } else {
    nextPreview.style.backgroundImage = "none";
    nextPreview.textContent = nextPoke.name.slice(0, 3).toUpperCase();
  }
}

function addScore(points) {
  score += points;
  scoreDisplay.textContent = score;
  if (score > highScore) {
    highScore = score;
    highScoreDisplay.textContent = highScore;
    localStorage.setItem("pokemerge_highscore", highScore);
  }
}

function createPokemonBody(x, y, tierIndex, isEvolved = false) {
  const poke = getChain()[tierIndex];
  const body = Bodies.circle(x, y, poke.radius, {
    restitution: 0.32,
    friction: 0.35,
    density: 0.0022,
    label: "pokemon"
  });
  body.tierIndex = tierIndex;
  body.pokeData = poke;
  body.spawnTime = Date.now();
  body.isMerging = false;
  // Properti animasi Squash & Stretch (membesar memantul saat spawn/merge)
  body.animScale = isEvolved ? 0.35 : 0.75;
  body.animVelocity = isEvolved ? 0.14 : 0.08;
  return body;
}

function dropPokemon() {
  if (!canDrop || isGameOver) return;
  const poke = getChain()[currentTierIndex];
  const clampedX = Math.max(poke.radius + 6, Math.min(WIDTH - poke.radius - 6, pointerX));

  const body = createPokemonBody(clampedX, SPAWN_Y, currentTierIndex, false);
  World.add(world, body);
  sfx.drop();

  canDrop = false;
  currentTierIndex = nextTierIndex;
  nextTierIndex = randomSpawnIndex();
  updateNextUI();

  setTimeout(() => {
    canDrop = true;
  }, 380);
}

// Deteksi Tabrakan untuk Gabung (Merge)
Events.on(engine, "collisionStart", (event) => {
  if (isGameOver) return;
  const chain = getChain();

  event.pairs.forEach((pair) => {
    const { bodyA, bodyB } = pair;
    if (
      bodyA.label === "pokemon" &&
      bodyB.label === "pokemon" &&
      !bodyA.isMerging &&
      !bodyB.isMerging &&
      bodyA.tierIndex === bodyB.tierIndex
    ) {
      const tier = bodyA.tierIndex;
      if (tier < chain.length - 1) {
        bodyA.isMerging = true;
        bodyB.isMerging = true;

        const midX = (bodyA.position.x + bodyB.position.x) / 2;
        const midY = (bodyA.position.y + bodyB.position.y) / 2;
        const nextTier = tier + 1;

        // Hitung Combo jika merge terjadi dalam 1.4 detik
        const now = Date.now();
        if (now - lastMergeTime < 1400) {
          comboCount++;
        } else {
          comboCount = 1;
        }
        lastMergeTime = now;

        World.remove(world, [bodyA, bodyB]);
        const evolved = createPokemonBody(midX, midY, nextTier, true);
        World.add(world, evolved);

        // Dorong sedikit bola sekitar biar terasa gelombang ledakannya
        world.bodies.forEach((other) => {
          if (other.label === "pokemon" && other !== evolved) {
            const dx = other.position.x - midX;
            const dy = other.position.y - midY;
            const dist = Math.hypot(dx, dy);
            if (dist < evolved.pokeData.radius * 2.5 && dist > 1) {
              const force = 0.015 / (dist / 40);
              Body.applyForce(other, other.position, {
                x: (dx / dist) * force,
                y: (dy / dist) * force - 0.01
              });
            }
          }
        });

        const basePoints = chain[nextTier].score;
        const totalPoints = basePoints * comboCount;

        sfx.merge(nextTier + comboCount - 1);
        addScore(totalPoints);
        spawnMergeEffects(midX, midY, chain[nextTier].color, chain[nextTier].radius, totalPoints, comboCount);

        if (nextTier >= 4 || comboCount > 1) {
          triggerBoxShake(nextTier + 3);
        }
      }
    }
  });
});

function checkGameOver() {
  const now = Date.now();
  // Jangan cek Game Over selama 2 detik setelah tombol Shake ditekan
  if (now - lastShakeTime < 2000) {
    dangerFrames = 0;
    return;
  }

  const bodies = world.bodies.filter((b) => b.label === "pokemon");
  let isOverLine = false;

  for (const b of bodies) {
    // Hanya hitung jika bola sudah jatuh > 1.6 detik, melewati garis, dan kecepatannya pelan (bukan lagi mental)
    if (
      now - b.spawnTime > 1600 &&
      b.position.y - b.pokeData.radius < DANGER_Y &&
      b.speed < 0.8
    ) {
      isOverLine = true;
      break;
    }
  }

  if (isOverLine) {
    dangerFrames++;
    // Harus bertahan di atas garis selama ~45 frame (0.75 detik) baru dinyatakan kalah
    if (dangerFrames > 45) {
      isGameOver = true;
      finalScoreEl.textContent = score;
      gameOverOverlay.classList.remove("hidden");
    }
  } else {
    dangerFrames = 0;
  }
}

function updateAndDrawEffects() {
  // 1. Shockwaves
  for (let i = shockwaves.length - 1; i >= 0; i--) {
    const sw = shockwaves[i];
    sw.radius += (sw.maxRadius - sw.radius) * 0.18;
    sw.alpha -= 0.045;

    if (sw.alpha <= 0) {
      shockwaves.splice(i, 1);
      continue;
    }

    ctx.save();
    ctx.beginPath();
    ctx.arc(sw.x, sw.y, sw.radius, 0, Math.PI * 2);
    ctx.strokeStyle = sw.color;
    ctx.globalAlpha = sw.alpha;
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.restore();
  }

  // 2. Particles
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.x += p.vx;
    p.y += p.vy;
    p.vy += 0.15; // gravitasi ringan partikel
    p.life -= p.decay;

    if (p.life <= 0) {
      particles.splice(i, 1);
      continue;
    }

    ctx.save();
    ctx.globalAlpha = p.life;
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size * p.life, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // 3. Floating Score Texts
  for (let i = floatingTexts.length - 1; i >= 0; i--) {
    const ft = floatingTexts[i];
    ft.y += ft.vy;
    ft.life -= 0.022;

    if (ft.life <= 0) {
      floatingTexts.splice(i, 1);
      continue;
    }

    ctx.save();
    ctx.globalAlpha = ft.life;
    ctx.font = `800 ${Math.round(14 * ft.scale)}px 'Segoe UI', sans-serif`;
    ctx.textAlign = "center";
    ctx.strokeStyle = "#0f172a";
    ctx.lineWidth = 3;
    ctx.strokeText(ft.text, ft.x, ft.y);
    ctx.fillStyle = ft.color;
    ctx.fillText(ft.text, ft.x, ft.y);
    ctx.restore();
  }
}

function render() {
  Engine.update(engine, 1000 / 60);
  ctx.clearRect(0, 0, WIDTH, HEIGHT);

  // Preview bola di atas sebelum dijatuhkan
  if (!isGameOver && canDrop) {
    const previewPoke = getChain()[currentTierIndex];
    const clampedX = Math.max(previewPoke.radius + 6, Math.min(WIDTH - previewPoke.radius - 6, pointerX));

    ctx.save();
    ctx.strokeStyle = "rgba(56, 189, 248, 0.35)";
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(clampedX, SPAWN_Y);
    ctx.lineTo(clampedX, HEIGHT);
    ctx.stroke();
    ctx.restore();

    drawPokemonCircle(clampedX, SPAWN_Y, 0, previewPoke, 0.88, 1);
  }

  // Render semua Pokémon + animasi pegas skala (spring scale)
  world.bodies.forEach((body) => {
    if (body.label === "pokemon") {
      // Spring physics menuju skala 1.0
      const springForce = (1 - body.animScale) * 0.22;
      body.animVelocity = (body.animVelocity + springForce) * 0.72;
      body.animScale += body.animVelocity;

      drawPokemonCircle(body.position.x, body.position.y, body.angle, body.pokeData, 1, body.animScale);
    }
  });

  updateAndDrawEffects();

  if (!isGameOver) {
    checkGameOver();
  }
  requestAnimationFrame(render);
}

function drawPokemonCircle(x, y, angle, poke, alpha = 1, scale = 1) {
  const r = poke.radius * Math.max(0.2, scale);

  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(x, y);
  ctx.rotate(angle);

  // Lingkaran dasar
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fillStyle = poke.color;
  ctx.fill();

  ctx.save();
  ctx.clip();

  // Gambar foto jika sudah diload
  const img = loadedImages[poke.image];
  if (img) {
    ctx.drawImage(img, -r, -r, r * 2, r * 2);
  } else {
    ctx.fillStyle = "#0f172a";
    ctx.font = `800 ${Math.max(10, r * 0.42)}px sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(poke.name.slice(0, 4).toUpperCase(), 0, 0);
  }

  // Efek kilau kapsul 3D (Glossy Highlight & Inner Rim)
  const grad = ctx.createRadialGradient(-r * 0.3, -r * 0.3, r * 0.1, 0, 0, r);
  grad.addColorStop(0, "rgba(255, 255, 255, 0.35)");
  grad.addColorStop(0.6, "rgba(255, 255, 255, 0)");
  grad.addColorStop(1, "rgba(0, 0, 0, 0.25)");
  ctx.fillStyle = grad;
  ctx.fillRect(-r, -r, r * 2, r * 2);
  ctx.restore();

  // Border luar kapsul
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = "#f8fafc";
  ctx.stroke();

  ctx.restore();
}

function resetGame() {
  const existing = world.bodies.filter((b) => b.label === "pokemon");
  World.remove(world, existing);

  particles = [];
  shockwaves = [];
  floatingTexts = [];
  comboCount = 0;

  score = 0;
  scoreDisplay.textContent = "0";
  isGameOver = false;
  canDrop = true;
  shakesLeft = 3;
  shakeCountEl.textContent = shakesLeft;
  shakeBtn.disabled = false;
  gameOverOverlay.classList.add("hidden");

  currentTierIndex = randomSpawnIndex();
  nextTierIndex = randomSpawnIndex();
  updateEvolutionUI();
  updateNextUI();
}

// Event Listeners
function updatePointerX(clientX) {
  const rect = canvas.getBoundingClientRect();
  const scaleX = WIDTH / rect.width;
  pointerX = (clientX - rect.left) * scaleX;
}

canvas.addEventListener("mousemove", (e) => updatePointerX(e.clientX));
canvas.addEventListener("click", () => dropPokemon());

canvas.addEventListener("touchmove", (e) => {
  e.preventDefault();
  updatePointerX(e.touches[0].clientX);
}, { passive: false });

canvas.addEventListener("touchend", () => dropPokemon());

typeSelect.addEventListener("change", (e) => {
  currentType = e.target.value;
  resetGame();
});

shakeBtn.addEventListener("click", () => {
  if (shakesLeft <= 0 || isGameOver) return;
  shakesLeft--;
  lastShakeTime = Date.now();
  shakeCountEl.textContent = shakesLeft;
  if (shakesLeft <= 0) {
    shakeBtn.disabled = true;
  }
  sfx.shake();
  triggerBoxShake(18);

  // 4 gelombang guncangan kencang (kiri - kanan - kiri - kanan)
  const impulses = [
    { vx: -14, vy: -5.2 },
    { vx:  15, vy: -4.8 },
    { vx: -12, vy: -4.0 },
    { vx:  10, vy: -3.0 }
  ];

  impulses.forEach((imp, step) => {
    setTimeout(() => {
      if (isGameOver) return;
      world.bodies.forEach((b) => {
        if (b.label === "pokemon") {
          Body.setVelocity(b, {
            x: b.velocity.x + imp.vx + (Math.random() - 0.5) * 4,
            y: b.velocity.y + imp.vy
          });
          // Tambahkan sedikit putaran acak biar bola berputar alami
          Body.setAngularVelocity(b, (Math.random() - 0.5) * 0.35);
        }
      });
    }, step * 100);
  });
});

resetBtn.addEventListener("click", resetGame);
restartBtn.addEventListener("click", resetGame);

muteBtn.addEventListener("click", () => {
  const isMuted = sfx.toggleMute();
  muteBtn.textContent = isMuted ? "SUARA: OFF" : "SUARA: ON";
});

// Start
preloadImages();
resetGame();
render();