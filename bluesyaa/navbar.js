document.addEventListener("DOMContentLoaded", () => {
  const navContainer = document.getElementById("globalNavbar");
  if (!navContainer) return;

  const isSubfolder = window.location.pathname.includes("/karya/");
  const p = isSubfolder ? "../" : "";
  const currentFile = window.location.pathname.split("/").pop() || "index.html";

  navContainer.innerHTML = `
    <header class="site-header">
      <nav class="nav-pill" id="navPill">
        <a href="${p}index.html" class="nav-logo">Puisyaa</a>

        <button class="mobile-toggle" id="mobileToggle" aria-expanded="false">Menu</button>

        <ul class="nav-menu" id="navMenu">
          <li><a href="${p}index.html" data-page="index.html">Beranda</a></li>
          <li><a href="${p}index.html#koleksi" data-page="koleksi">Koleksi</a></li>
          <li><a href="${p}tentang.html" data-page="tentang.html">Tentang</a></li>

          <li class="has-dropdown" id="universeDropdown">
            <button class="dropdown-trigger" id="universeBtn" type="button" aria-expanded="false">
              Semesta
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <polyline points="6 9 12 15 18 9"></polyline>
              </svg>
            </button>

            <div class="universe-panel">
              <div class="universe-head">Ruang & Proyek Terhubung</div>
              <div class="universe-grid">
                <a href="${p}../playlistsyaa/myplaylist.html" class="u-card">
                  <span class="u-title">MyPlaylist</span>
                  <span class="u-desc">Curated song folders</span>
                </a>
                <a href="${p}../newjeans/newjeans.html" class="u-card">
                  <span class="u-title">NewJeans</span>
                  <span class="u-desc">Archive of memories</span>
                </a>
                <a href="${p}kdrama.html" class="u-card" data-page="kdrama.html">
                  <span class="u-title">Kdrama</span>
                  <span class="u-desc">Emotional journeys</span>
                </a>
                <a href="${p}movies.html" class="u-card" data-page="movies.html">
                  <span class="u-title">Movies</span>
                  <span class="u-desc">Cinematic experiences</span>
                </a>
                <a href="${p}quotes.html" class="u-card" data-page="quotes.html">
                  <span class="u-title">Quotes</span>
                  <span class="u-desc">Memorable lines</span>
                </a>
                <a href="${p}../lattchas/lattcha.html" class="u-card">
                  <span class="u-title">Lattcha</span>
                  <span class="u-desc">Cozy virtual cafe</span>
                </a>
                <a href="${p}../pokesyaa/pokemon.html" class="u-card">
                  <span class="u-title">Pokésyaa</span>
                  <span class="u-desc">Pokémon database</span>
                </a>
                <a href="${p}../web-ikan/templates/home.html" class="u-card">
                  <span class="u-title">InfoIkan</span>
                  <span class="u-desc">Fish encyclopedia</span>
                </a>
                <a href="${p}../moneysyaa/index.html" class="u-card">
                  <span class="u-title">Moneysyaa</span>
                  <span class="u-desc">Personal finance tracker</span>
                </a>
                <a href="${p}../calcsyaa/index.html" class="u-card">
                  <span class="u-title">Calcsyaa</span>
                  <span class="u-desc">Pastel calculator</span>
                </a>
                <a href="${p}../paintsyaa/paintsyaa.html" class="u-card">
                  <span class="u-title">Paintsyaa</span>
                  <span class="u-desc">Digital drawing canvas</span>
                </a>
                <a href="${p}../battleofsyaa/index.html" class="u-card">
                  <span class="u-title">Battle Of Syaa</span>
                  <span class="u-desc">Pokémon arena battle</span>
                </a>
                <a href="${p}../syaarhythm/index.html" class="u-card">
                  <span class="u-title">Syaarhythm</span>
                  <span class="u-desc">Pastel piano rhythm</span>
                </a>
                <a href="${p}../pokemerge/index.html" class="u-card">
                  <span class="u-title">PokéMerge Syaa</span>
                  <span class="u-desc">Pokémon merge puzzle</span>
                </a>
                <a href="${p}../farmsyaa/index.html" class="u-card">
                  <span class="u-title">Farmsyaa</span>
                  <span class="u-desc">Cozy idle farming</span>
                </a>
                <a href="${p}../chat/index.html" class="u-card">
                  <span class="u-title">Chatty Syaa</span>
                  <span class="u-desc">AI character chat</span>
                </a>
              </div>

              <div class="universe-head" style="margin-top: 16px;">Eksperimen & Hal Random</div>
              <div class="universe-grid">
                <a href="${p}../flowers/flower.html" class="u-card">
                  <span class="u-title">Vas Bunga</span>
                  <span class="u-desc">Interactive 3D ASCII art</span>
                </a>
                <a href="${p}../liriklagu/thecure/thecure.html" class="u-card">
                  <span class="u-title">The Cure</span>
                  <span class="u-desc">Code lyric visualizer</span>
                </a>
              </div>
            </div>
          </li>
        </ul>
      </nav>
    </header>
  `;

  navContainer.querySelectorAll("[data-page]").forEach((el) => {
    if (el.getAttribute("data-page") === currentFile) {
      el.classList.add("active");
      const dropdownParent = el.closest(".has-dropdown");
      if (dropdownParent) dropdownParent.classList.add("active");
    }
  });

  const navPill = document.getElementById("navPill");
  window.addEventListener("scroll", () => {
    if (window.scrollY > 24) {
      navPill.classList.add("scrolled");
    } else {
      navPill.classList.remove("scrolled");
    }
  });

  const mobileToggle = document.getElementById("mobileToggle");
  const navMenu = document.getElementById("navMenu");
  const universeDropdown = document.getElementById("universeDropdown");
  const universeBtn = document.getElementById("universeBtn");

  mobileToggle.addEventListener("click", () => {
    const isOpen = navMenu.classList.toggle("mobile-open");
    mobileToggle.setAttribute("aria-expanded", isOpen);
    mobileToggle.textContent = isOpen ? "Tutup" : "Menu";
    document.body.style.overflow = isOpen ? "hidden" : "";

    if (!isOpen) {
      universeDropdown.classList.remove("open");
      universeBtn.setAttribute("aria-expanded", "false");
    }
  });

  universeBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    const isOpen = universeDropdown.classList.toggle("open");
    universeBtn.setAttribute("aria-expanded", isOpen);
  });

  document.addEventListener("click", (e) => {
    if (!universeDropdown.contains(e.target)) {
      universeDropdown.classList.remove("open");
      universeBtn.setAttribute("aria-expanded", "false");
    }
    if (!navPill.contains(e.target) && navMenu.classList.contains("mobile-open")) {
      navMenu.classList.remove("mobile-open");
      mobileToggle.setAttribute("aria-expanded", "false");
      mobileToggle.textContent = "Menu";
      document.body.style.overflow = "";
    }
  });
});