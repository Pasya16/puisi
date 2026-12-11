class SoundFX {
  constructor() {
    this.ctx = null;
    this.muted = false;

    // Setup BGM (Musik Latar)
    this.bgm = new Audio("assets/bgm.mp3"); // Sesuaikan nama/folder file MP3 kamu
    this.bgm.loop = true;
    this.bgm.volume = 0.35; // Volume 35% biar efek suara drop/merge tetap kedengaran jelas
  }

  init() {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    }
  }

  // Jalankan BGM (otomatis dipanggil pas interaksi pertama pemain)
  startBGM() {
    if (!this.muted && this.bgm.paused) {
      this.bgm.play().catch(() => {
        // Browser memblokir autoplay sebelum ada klik, akan otomatis jalan saat klik berikutnya
      });
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.muted) {
      this.bgm.pause();
    } else {
      this.startBGM();
    }
    return this.muted;
  }

  playTone(freq, type = "sine", duration = 0.12, slideTo = null) {
    if (this.muted) return;
    this.init();
    if (this.ctx.state === "suspended") this.ctx.resume();

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, this.ctx.currentTime);

    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(slideTo, this.ctx.currentTime + duration);
    }

    gain.gain.setValueAtTime(0.15, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + duration);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start();
    osc.stop(this.ctx.currentTime + duration);
  }

  drop() {
    this.startBGM(); // Pastikan musik mulai berputar saat bola pertama dijatuhkan
    this.playTone(320, "triangle", 0.1, 180);
  }

  merge(tier) {
    const baseFreq = 350 + tier * 55;
    this.playTone(baseFreq, "sine", 0.18, baseFreq * 1.35);
  }

  shake() {
    this.startBGM();
    this.playTone(140, "sawtooth", 0.25, 90);
  }
}

const sfx = new SoundFX();