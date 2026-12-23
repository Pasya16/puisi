const TOTAL_PHOTOS = 20; // 1.jpg - 10.jpg (baris atas), 11.jpg - 20.jpg (baris bawah)

const defaultTheme = {
  bgTop: "#e7f2fc",
  bgBottom: "#d2e6fa",
  bgTopRgb: "231, 242, 252",
  bgBottomRgb: "210, 230, 250",
  orbLeft: "#b5dcff",
  orbRight: "#c8dbff",
  textMain: "#183254",
  textSub: "#356091",
  textMuted: "#567aa6",
  accent: "#5ba4e5",
  accentDeep: "#367ec4",
  accentRgb: "91, 164, 229",
  chipBg: "#e8f3fd"
};

const galleryData = {
  aikatsu: {
    label: "Aikatsu!",
    badge: "STAR★ANIS",
    characters: {
      ichigo: {
        name: "Ichigo Hoshimiya",
        subtitle: "Cute Type · Angely Sugar",
        bio: "Siswi ceria Starlight Academy yang melangkah ke dunia idol penuh semangat dan senyuman hangat di setiap panggung.",
        theme: {
          bgTop: "#fff0f5",
          bgBottom: "#ffdbe8",
          bgTopRgb: "255, 240, 245",
          bgBottomRgb: "255, 219, 232",
          orbLeft: "#ffc2d8",
          orbRight: "#ffe0b5",
          textMain: "#592237",
          textSub: "#8f3b5c",
          textMuted: "#a65d7a",
          accent: "#f072a1",
          accentDeep: "#d44d80",
          accentRgb: "240, 114, 161",
          chipBg: "#ffe9f1"
        }
      },
      aoi: {
        name: "Aoi Kiriya",
        subtitle: "Cool Type · Futuring Girl",
        bio: "Sahabat dekat Ichigo sekaligus ensiklopedia berjalan dunia idol dengan pesona panggung yang tenang dan elegan.",
        theme: defaultTheme
      },
      ran: {
        name: "Ran Shibuki",
        subtitle: "Sexy Type · Spicy Ageha",
        bio: "Dijuluki 'Beautiful Blade', memiliki aura dewasa, disiplin tinggi, dan ketegasan yang memikat di atas panggung.",
        theme: {
          bgTop: "#f7efe9",
          bgBottom: "#ebd9cc",
          bgTopRgb: "247, 239, 233",
          bgBottomRgb: "235, 217, 204",
          orbLeft: "#e0c2ae",
          orbRight: "#d9b7a3",
          textMain: "#4a3022",
          textSub: "#7a4e37",
          textMuted: "#946b55",
          accent: "#b57c5e",
          accentDeep: "#8f5b40",
          accentRgb: "181, 124, 94",
          chipBg: "#f2e5dc"
        }
      },
      otome: {
        name: "Otome Arisugawa",
        subtitle: "Pop Type · Happy Rainbow",
        bio: "Idol penuh keceriaan dengan slogan ikonik 'Love You!' yang selalu membawa energi warna-warni ke penonton.",
        theme: {
          bgTop: "#fff8e8",
          bgBottom: "#ffe9bd",
          bgTopRgb: "255, 248, 232",
          bgBottomRgb: "255, 233, 189",
          orbLeft: "#ffd88a",
          orbRight: "#ffc9b5",
          textMain: "#5c4015",
          textSub: "#8c6120",
          textMuted: "#a37b3c",
          accent: "#f2b046",
          accentDeep: "#d18e24",
          accentRgb: "242, 176, 70",
          chipBg: "#fff1d1"
        }
      },
      yurika: {
        name: "Yurika Todo",
        subtitle: "Cool Type · LoLi GoThiC",
        bio: "Idol bertema vampir gotik keturunan bangsawan yang anggun, misterius, dan sangat totalitas menjaga karakternya.",
        theme: {
          bgTop: "#eef7f3",
          bgBottom: "#d4ebe1",
          bgTopRgb: "238, 247, 243",
          bgBottomRgb: "212, 235, 225",
          orbLeft: "#b6ded0",
          orbRight: "#c7d4e8",
          textMain: "#1f3d36",
          textSub: "#36695d",
          textMuted: "#548277",
          accent: "#4da38f",
          accentDeep: "#327d6c",
          accentRgb: "77, 163, 143",
          chipBg: "#e3f2ec"
        }
      },
      sakura: {
        name: "Sakura Kitaoji",
        subtitle: "Cute Type · Aurora Fantasy",
        bio: "Berasal dari keluarga kabuki tradisional dengan tutur kata lembut namun memancarkan 'Kitaoji Theater' saat tampil.",
        theme: {
          bgTop: "#fef0f4",
          bgBottom: "#f5dbe8",
          bgTopRgb: "254, 240, 244",
          bgBottomRgb: "245, 219, 232",
          orbLeft: "#f2c4d9",
          orbRight: "#d7e8d4",
          textMain: "#4d2738",
          textSub: "#80455f",
          textMuted: "#9c667d",
          accent: "#d982a7",
          accentDeep: "#b85c83",
          accentRgb: "217, 130, 167",
          chipBg: "#fae8ef"
        }
      },
      kaede: {
        name: "Kaede Ichinose",
        subtitle: "Pop Type · Magical Toy",
        bio: "Superstar berbakat dari Amerika dengan aksi panggung atraktif, spontan, dan penuh kejutan ceria.",
        theme: {
          bgTop: "#fff0f0",
          bgBottom: "#ffd4d4",
          bgTopRgb: "255, 240, 240",
          bgBottomRgb: "255, 212, 212",
          orbLeft: "#ffb3b3",
          orbRight: "#ffc9b8",
          textMain: "#5c1a1a",
          textSub: "#942b2b",
          textMuted: "#ab5050",
          accent: "#e35d5d",
          accentDeep: "#bd3333",
          accentRgb: "227, 93, 93",
          chipBg: "#ffe5e5"
        }
      },
      mizuki: {
        name: "Mizuki Kanzaki",
        subtitle: "Sexy Type · Love Queen / Love Moonrise",
        bio: "Top idol legendaris Starlight Academy yang menjadi panutan generasi muda lewat keanggunan dan kerja kerasnya.",
        theme: {
          bgTop: "#f5efff",
          bgBottom: "#e3d4ff",
          bgTopRgb: "245, 239, 255",
          bgBottomRgb: "227, 212, 255",
          orbLeft: "#cfb3ff",
          orbRight: "#e2b8f0",
          textMain: "#371f5c",
          textSub: "#5d3596",
          textMuted: "#7a57ab",
          accent: "#9161d9",
          accentDeep: "#6c3ab8",
          accentRgb: "145, 97, 217",
          chipBg: "#ede3ff"
        }
      }
    }
  },
  newjeans: {
    label: "NewJeans",
    badge: "NEWJEANS ARCHIVE",
    characters: {
      minji: {
        name: "Minji",
        subtitle: "Kim Min-ji · Vocalist",
        bio: "흔들리지 않고, 언제나 내 속도대로.<br><em>\"Unshaken, always at my own pace.\"</em>", theme: {
          bgTop: "#edf4ff",
          bgBottom: "#d6e6ff",
          bgTopRgb: "237, 244, 255",
          bgBottomRgb: "214, 230, 255",
          orbLeft: "#b8d4ff",
          orbRight: "#c7e0ff",
          textMain: "#1c3259",
          textSub: "#365994",
          textMuted: "#5a78ab",
          accent: "#5d92e8",
          accentDeep: "#366cc7",
          accentRgb: "93, 146, 232",
          chipBg: "#e3edff"
        }
      },
      hanni: {
        name: "Hanni",
        subtitle: "Hanni Pham · Vocalist",
        bio: "그냥 솔직한 게 제일 좋잖아.<br><em>\"Just being honest feels the best.\"</em>", theme: {
          bgTop: "#fff0f6",
          bgBottom: "#ffd6e7",
          bgTopRgb: "255, 240, 246",
          bgBottomRgb: "255, 214, 231",
          orbLeft: "#ffb8d6",
          orbRight: "#ffd1c4",
          textMain: "#5c213a",
          textSub: "#943b61",
          textMuted: "#ab6080",
          accent: "#ed72a7",
          accentDeep: "#cc4780",
          accentRgb: "237, 114, 167",
          chipBg: "#ffe6f0"
        }
      },
      danielle: {
        name: "Danielle",
        subtitle: "Danielle Marsh · Vocalist",
        bio: "모든 순간을 햇살처럼 따뜻하게.<br><em>\"Making every moment warm like sunshine.\"</em>",
        theme: {
          bgTop: "#fffbe8",
          bgBottom: "#fff0b8",
          bgTopRgb: "255, 251, 232",
          bgBottomRgb: "255, 240, 184",
          orbLeft: "#ffe38a",
          orbRight: "#ffdfb0",
          textMain: "#594814",
          textSub: "#8a6f1e",
          textMuted: "#a38b43",
          accent: "#e8be3f",
          accentDeep: "#c49818",
          accentRgb: "232, 190, 63",
          chipBg: "#fff5cc"
        }
      },
      haerin: {
        name: "Haerin",
        subtitle: "Kang Hae-rin · Vocalist",
        bio: "조용히 있어도, 눈빛으로 다 전해져.<br><em>\"Even in silence, the eyes say it all.\"</em>",
        theme: {
          bgTop: "#eefaf0",
          bgBottom: "#d4f2da",
          bgTopRgb: "238, 250, 240",
          bgBottomRgb: "212, 242, 218",
          orbLeft: "#b5e6be",
          orbRight: "#c7f0d8",
          textMain: "#1c4727",
          textSub: "#327543",
          textMuted: "#558c63",
          accent: "#5bbd74",
          accentDeep: "#389950",
          accentRgb: "91, 189, 116",
          chipBg: "#e1f7e5"
        }
      },
      hyein: {
        name: "Hyein",
        subtitle: "Lee Hye-in · Maknae",
        bio: "나만의 색깔로 채워가는 이야기.<br><em>\"A story filled with my own colors.\"</em>",
        theme: {
          bgTop: "#f5f0ff",
          bgBottom: "#e3d6ff",
          bgTopRgb: "245, 240, 255",
          bgBottomRgb: "227, 214, 255",
          orbLeft: "#cfb8ff",
          orbRight: "#e2c4f5",
          textMain: "#38215c",
          textSub: "#5d3b94",
          textMuted: "#7d60ab",
          accent: "#946be8",
          accentDeep: "#6e43c7",
          accentRgb: "148, 107, 232",
          chipBg: "#ece3ff"
        }
      },
      ot5: {
        name: "NewJeans (All Members)",
        subtitle: "OT5 · Minji, Hanni, Danielle, Haerin, Hyein",
        bio: "우리의 계절은 언제나 여기에.<br><em>\"Our season will always be right here.\"</em>",
        theme: {
          bgTop: "#fffdf9",
          bgBottom: "#faf3e3",
          bgTopRgb: "255, 253, 249",
          bgBottomRgb: "250, 243, 227",
          orbLeft: "#fff4d9",
          orbRight: "#fcf6e8",
          textMain: "#3a3832",
          textSub: "#6e685b",
          textMuted: "#8f897a",
          accent: "#f0e2be",
          accentDeep: "#d9c698",
          accentRgb: "240, 226, 190",
          chipBg: "#faf3e1"
        }
      }
    }
  }
};

const folderSelect = document.getElementById("folderSelect");
const charSelect = document.getElementById("charSelect");
const folderTrigger = document.getElementById("folderTrigger");
const charTrigger = document.getElementById("charTrigger");
const folderMenu = document.getElementById("folderMenu");
const charMenu = document.getElementById("charMenu");
const selectedFolderText = document.getElementById("selectedFolderText");
const selectedCharText = document.getElementById("selectedCharText");

const heroImg = document.getElementById("heroImg");
const charBadge = document.getElementById("charBadge");
const charName = document.getElementById("charName");
const charSubtitle = document.getElementById("charSubtitle");
const charBio = document.getElementById("charBio");
const folderChip = document.getElementById("folderChip");
const trackTop = document.getElementById("trackTop");
const trackBottom = document.getElementById("trackBottom");
const lightbox = document.getElementById("lightbox");
const lightboxImg = document.getElementById("lightboxImg");

let currentFolder = "aikatsu";
let currentChar = "ichigo";

function applyTheme(theme = defaultTheme) {
  const root = document.documentElement.style;
  root.setProperty("--bg-top", theme.bgTop);
  root.setProperty("--bg-bottom", theme.bgBottom);
  root.setProperty("--bg-top-rgb", theme.bgTopRgb);
  root.setProperty("--bg-bottom-rgb", theme.bgBottomRgb);
  root.setProperty("--orb-left", theme.orbLeft);
  root.setProperty("--orb-right", theme.orbRight);
  root.setProperty("--text-main", theme.textMain);
  root.setProperty("--text-sub", theme.textSub);
  root.setProperty("--text-muted", theme.textMuted);
  root.setProperty("--accent", theme.accent);
  root.setProperty("--accent-deep", theme.accentDeep);
  root.setProperty("--accent-rgb", theme.accentRgb);
  root.setProperty("--chip-bg", theme.chipBg);
}

function renderMenus() {
  selectedFolderText.textContent = galleryData[currentFolder].label;
  selectedCharText.textContent = galleryData[currentFolder].characters[currentChar].name.split(" ")[0];

  folderMenu.innerHTML = Object.entries(galleryData)
    .map(
      ([key, val]) => `
      <button type="button" class="menu-item ${key === currentFolder ? "active" : ""}" data-folder="${key}">
        ${val.label}
      </button>`
    )
    .join("");

  const chars = galleryData[currentFolder].characters;
  charMenu.innerHTML = Object.entries(chars)
    .map(
      ([key, val]) => `
      <button type="button" class="menu-item ${key === currentChar ? "active" : ""}" data-char="${key}">
        ${val.name}
      </button>`
    )
    .join("");
}

function buildTrackHTML(photoPaths) {
  const doubled = [...photoPaths, ...photoPaths];
  return doubled
    .map(
      (src) => `
      <div class="photo-card" data-src="${src}">
        <img src="${src}" alt="Gallery Photo" loading="lazy">
      </div>`
    )
    .join("");
}

function loadCharacter(folderKey, charKey) {
  currentFolder = folderKey;
  currentChar = charKey;

  localStorage.setItem("framesyaa_folder", folderKey);
  localStorage.setItem("framesyaa_char", charKey)

  const folderObj = galleryData[folderKey];
  const charObj = folderObj.characters[charKey];
  const basePath = `img/${folderKey}/${charKey}`;

  applyTheme(charObj.theme);

  heroImg.style.opacity = "0";
  heroImg.src = `${basePath}/hero.jpg`;
  heroImg.onload = () => {
    heroImg.style.opacity = "0.34";
  };

  charBadge.textContent = folderObj.badge;
  charName.textContent = charObj.name;
  charSubtitle.textContent = charObj.subtitle;
  charBio.innerHTML = charObj.bio;
  folderChip.textContent = `Folder: ${folderKey}/${charKey}`;

  const half = TOTAL_PHOTOS / 2;
  const topPhotos = [];
  const bottomPhotos = [];

  for (let i = 1; i <= half; i++) {
    topPhotos.push(`${basePath}/${i}.jpg`);
  }
  for (let i = half + 1; i <= TOTAL_PHOTOS; i++) {
    bottomPhotos.push(`${basePath}/${i}.jpg`);
  }

  trackTop.innerHTML = buildTrackHTML(topPhotos);
  trackBottom.innerHTML = buildTrackHTML(bottomPhotos);

  renderMenus();
}

// Buka/Tutup Dropdown
folderTrigger.addEventListener("click", (e) => {
  e.stopPropagation();
  charSelect.classList.remove("open");
  folderSelect.classList.toggle("open");
});

charTrigger.addEventListener("click", (e) => {
  e.stopPropagation();
  folderSelect.classList.remove("open");
  charSelect.classList.toggle("open");
});

folderMenu.addEventListener("click", (e) => {
  const item = e.target.closest(".menu-item");
  if (!item) return;
  const folder = item.dataset.folder;
  const firstChar = Object.keys(galleryData[folder].characters)[0];
  folderSelect.classList.remove("open");
  loadCharacter(folder, firstChar);
});

charMenu.addEventListener("click", (e) => {
  const item = e.target.closest(".menu-item");
  if (!item) return;
  charSelect.classList.remove("open");
  loadCharacter(currentFolder, item.dataset.char);
});

document.addEventListener("click", () => {
  folderSelect.classList.remove("open");
  charSelect.classList.remove("open");
});

// Lightbox Klik Foto
document.addEventListener("click", (e) => {
  const card = e.target.closest(".photo-card");
  if (card) {
    lightboxImg.src = card.dataset.src;
    lightbox.classList.remove("hidden");
  }
});

document.getElementById("lightboxClose").addEventListener("click", () => {
  lightbox.classList.add("hidden");
});

lightbox.addEventListener("click", (e) => {
  if (e.target === lightbox || e.target.classList.contains("lightbox-frame")) {
    lightbox.classList.add("hidden");
  }
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") lightbox.classList.add("hidden");
});

const savedFolder = localStorage.getItem("framesyaa_folder");
const savedChar = localStorage.getItem("framesyaa_char");

if (
  savedFolder &&
  savedChar &&
  galleryData[savedFolder] &&
  galleryData[savedFolder].characters[savedChar]
) {
  loadCharacter(savedFolder, savedChar);
} else {
  loadCharacter("aikatsu", "ichigo");
}
