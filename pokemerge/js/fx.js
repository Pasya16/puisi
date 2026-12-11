// Lapisan efek visual. Hanya "mengamati" game, tidak mengubah logikanya.
(() => {
  const $ = (id) => document.getElementById(id);
  const screen = $('gameContainer');
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  function add(parent, cls, styles = {}, text = '') {
    const el = document.createElement('div');
    el.className = cls;
    el.textContent = text;
    Object.assign(el.style, styles);
    parent.appendChild(el);
    return el;
  }
  function play(el, frames, ms) {
    el.animate(frames, { duration: ms, easing: 'cubic-bezier(.15,.7,.3,1)', fill: 'forwards' })
      .finished.then(() => el.remove());
  }

  // Partikel latar
  const sky = add(document.body, 'fx-sky');
  for (let i = 0; i < 28; i++) {
    const size = 2 + Math.random() * 4 + 'px';
    add(sky, 'fx-mote', {
      left: Math.random() * 100 + '%', width: size, height: size,
      animationDuration: 7 + Math.random() * 9 + 's',
      animationDelay: -Math.random() * 12 + 's',
    });
  }

  // Garis bidik mengikuti kursor / jari
  const aim = add(screen, 'fx-aim');
  const moveAim = (e) => { aim.style.left = e.clientX - screen.getBoundingClientRect().left - screen.clientLeft + 'px'; };
  screen.addEventListener('pointermove', moveAim);
  screen.addEventListener('pointerdown', moveAim);

  function burst(x, y) {
    const at = { left: x + 'px', top: y + 'px' };
    play(add(screen, 'fx-ring', at), [{ transform: 'scale(.3)', opacity: 1 }, { transform: 'scale(2.8)', opacity: 0 }], 500);
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2, d = 35 + Math.random() * 40;
      play(add(screen, 'fx-spark', at), [
        { transform: 'translate(0,0) scale(1.3)', opacity: 1 },
        { transform: `translate(${Math.cos(a) * d}px, ${Math.sin(a) * d}px) scale(0)`, opacity: 0 },
      ], 600);
    }
  }

  // Catat posisi benda yang dihapus Matter.js (terjadi saat merge)
  let removed = [];
  if (window.Matter) {
    for (const ns of [Matter.Composite, Matter.World]) {
      const original = ns.remove;
      ns.remove = function (world, objects, ...rest) {
        for (const o of [].concat(objects)) {
          if (o && o.type === 'body' && !o.isStatic) {
            removed.push({ ...o.position });
            queueMicrotask(() => setTimeout(() => { removed = []; }, 0));
          }
        }
        return original.call(this, world, objects, ...rest);
      };
    }
  }

  // Skor naik: angka "pop", +poin melayang, ledakan, dan combo
  const scoreEl = $('scoreDisplay');
  let last = 0, combo = 0, comboTimer;
  new MutationObserver(() => {
    const now = Number(scoreEl.textContent.replace(/\D/g, '')) || 0;
    const gain = now - last;
    last = now;
    if (gain <= 0) { removed = []; combo = 0; return; }

    scoreEl.classList.remove('pop');
    void scoreEl.offsetWidth;
    scoreEl.classList.add('pop');
    if (calm) { removed = []; return; }

    play(add(screen, 'fx-float', {}, '+' + gain),
      [{ transform: 'translateY(10px) scale(.6)', opacity: 0 }, { transform: 'translateY(0) scale(1.2)', opacity: 1, offset: 0.25 }, { transform: 'translateY(-50px)', opacity: 0 }], 900);

    if (removed.length) {
      const x = removed.reduce((s, p) => s + p.x, 0) / removed.length;
      const y = removed.reduce((s, p) => s + p.y, 0) / removed.length;
      burst(x, y);
      removed = [];
    }

    combo++;
    clearTimeout(comboTimer);
    comboTimer = setTimeout(() => { combo = 0; }, 1500);
    if (combo > 1) {
      play(add(screen, 'fx-banner', {}, 'COMBO x' + combo),
        [{ transform: 'scale(2)', opacity: 0 }, { transform: 'scale(1)', opacity: 1, offset: 0.25 }, { transform: 'scale(1)', opacity: 1, offset: 0.7 }, { transform: 'translateY(-20px)', opacity: 0 }], 900);
    }
  }).observe(scoreEl, { childList: true, characterData: true, subtree: true });
})();
