const TOTAL_PHOTOS = 20; // 1.jpg - 10.jpg (baris atas), 11.jpg - 20.jpg (baris bawah)

const galleryData = {
  aikatsu: {
    label: "Aikatsu!",
    badge: "STAR★ANIS",
    characters: {
      ichigo: {
        name: "Ichigo Hoshimiya",
        subtitle: "Cute Type · Angely Sugar",
        bio: "Siswi ceria Starlight Academy yang melangkah ke dunia idol penuh semangat dan senyuman hangat di setiap panggung."
      },
      aoi: {
        name: "Aoi Kiriya",
        subtitle: "Cool Type · Futuring Girl",
        bio: "Sahabat dekat Ichigo sekaligus ensiklopedia berjalan dunia idol dengan pesona panggung yang tenang dan elegan."
      },
      ran: {
        name: "Ran Shibuki",
        subtitle: "Sexy Type · Spicy Ageha",
        bio: "Dijuluki 'Beautiful Blade', memiliki aura dewasa, disiplin tinggi, dan ketegasan yang memikat di atas panggung."
      },
      otome: {
        name: "Otome Arisugawa",
        subtitle: "Pop Type · Happy Rainbow",
        bio: "Idol penuh keceriaan dengan slogan ikonik 'Love You!' yang selalu membawa energi warna-warni ke penonton."
      },
      yurika: {
        name: "Yurika Todo",
        subtitle: "Cool Type · LoLi GoThiC",
        bio: "Idol bertema vampir gotik keturunan bangsawan yang anggun, misterius, dan sangat totalitas menjaga karakternya."
      },
      sakura: {
        name: "Sakura Kitaoji",
        subtitle: "Cute Type · Aurora Fantasy",
        bio: "Berasal dari keluarga kabuki tradisional dengan tutur kata lembut namun memancarkan 'Kitaoji Theater' saat tampil."
      },
      kaede: {
        name: "Kaede Ichinose",
        subtitle: "Pop Type · Magical Toy",
        bio: "Superstar berbakat dari Amerika dengan aksi panggung atraktif, spontan, dan penuh kejutan ceria."
      },
      mizuki: {
        name: "Mizuki Kanzaki",
        subtitle: "Sexy Type · Love Queen / Love Moonrise",
        bio: "Top idol legendaris Starlight Academy yang menjadi panutan generasi muda lewat keanggunan dan kerja kerasnya."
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
        bio: "Pesona klasik yang bersih dan menenangkan dengan karisma natural di setiap konsep pemotretan maupun panggung."
      },
      hanni: {
        name: "Hanni",
        subtitle: "Hanni Pham · Vocalist",
        bio: "Ekspresif, cerah, dan penuh warna dengan karakter vokal lembut yang langsung mencuri perhatian."
      },
      danielle: {
        name: "Danielle",
        subtitle: "Danielle Marsh · Vocalist",
        bio: "Energi hangat layaknya sinar matahari dengan senyuman cerah dan gaya panggung yang selalu hidup."
      },
      haerin: {
        name: "Haerin",
        subtitle: "Kang Hae-rin · Vocalist",
        bio: "Aura tenang dan tatapan khas menyerupai kucing dengan presisi gerakan yang halus dan memikat."
      },
      hyein: {
        name: "Hyein",
        subtitle: "Lee Hye-in · Maknae",
        bio: "Proporsi model dengan ekspresi dewasa dan warna suara unik yang memberi kedalaman di setiap lagu."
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
const btnRandom = document.getElementById("btnRandom");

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

  const folderObj = galleryData[folderKey];
  const charObj = folderObj.characters[charKey];
  const basePath = `img/${folderKey}/${charKey}`;

  heroImg.style.opacity = "0";
  heroImg.src = `${basePath}/hero.jpg`;
  heroImg.onload = () => {
    heroImg.style.opacity = "0.34";
  };

  charBadge.textContent = folderObj.badge;
  charName.textContent = charObj.name;
  charSubtitle.textContent = charObj.subtitle;
  charBio.textContent = charObj.bio;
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

// Acak Karakter dari Semua Folder
btnRandom.addEventListener("click", () => {
  const allPairs = [];
  Object.entries(galleryData).forEach(([fKey, fVal]) => {
    Object.keys(fVal.characters).forEach((cKey) => {
      if (!(fKey === currentFolder && cKey === currentChar)) {
        allPairs.push([fKey, cKey]);
      }
    });
  });
  const [randFolder, randChar] = allPairs[Math.floor(Math.random() * allPairs.length)];
  loadCharacter(randFolder, randChar);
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

// Inisialisasi Awal
loadCharacter("aikatsu", "ichigo");