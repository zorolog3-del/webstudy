/* ==========================================================================
   1st HNS-RE2SD — Atelier UX Suite (100% Offline-Friendly)
   1. Collapsible Accordion Sidebar (persisted in localStorage)
   2. Visual Theme Gallery (12 themes: 7 Animated Historical + 5 Classic)
   3. Command Palette (Ctrl + K): Actions + File Search + Deep PDF Search
   ========================================================================== */

(function () {
  const THEME_CARDS = [
    { id: "newton-midnight", name: "Newton Midnight", tag: "Default • Animated", desc: "Deep ink sky, lantern gold & falling apple", bg: "#131722", card: "#1d2535", a1: "#e8c07d", a2: "#d64550", ink: "#efe7d6" },
    { id: "newton-parchment", name: "Newton 1687 Parchment", tag: "Animated", desc: "Aged Principia manuscript & wax-seal apple", bg: "#f4ead5", card: "#ece0c7", a1: "#b33939", a2: "#5b6b45", ink: "#2b2118" },
    { id: "archimedes-bath", name: "Archimedes Bath", tag: "Animated", desc: "Aegean water waves & buoyant golden crown", bg: "#0e1a24", card: "#162634", a1: "#48b2c4", a2: "#e4c26f", ink: "#edf4f7" },
    { id: "einstein-spacetime", name: "Einstein Spacetime", tag: "Animated", desc: "Cosmic indigo & warped gravity-well grid", bg: "#0d0f1a", card: "#16192b", a1: "#a99ff8", a2: "#63c5e8", ink: "#eaeaf8" },
    { id: "tesla-coil", name: "Tesla Coil", tag: "Animated", desc: "Copper coil & soft electric cyan arcs", bg: "#0b111c", card: "#131c2e", a1: "#4ad8f5", a2: "#e0915a", ink: "#e6f2fa" },
    { id: "galileo-observatory", name: "Galileo Observatory", tag: "Animated", desc: "Brass astrolabe rings & orbiting planets", bg: "#12151f", card: "#1c2231", a1: "#dfba69", a2: "#6e9ec9", ink: "#f0e8d5" },
    { id: "davinci-sketch", name: "Da Vinci Sketch", tag: "Animated", desc: "Vintage drafting sheet & meshing gears", bg: "#efe3cb", card: "#e5d6b8", a1: "#8f4a24", a2: "#466578", ink: "#2e2116" },
    { id: "rose-pine", name: "Rosé Pine", tag: "Classic", desc: "Muted rose, pine & dawn-inspired calm", bg: "#191724", card: "#26233a", a1: "#ebbcba", a2: "#c4a7e7", ink: "#e0def4" },
    { id: "everforest", name: "Everforest", tag: "Classic", desc: "Warm woodland greens easy on the eyes", bg: "#272e33", card: "#374145", a1: "#a7c080", a2: "#dbbc7f", ink: "#d3c6aa" },
    { id: "solarized-light", name: "Solarized Parchment", tag: "Classic", desc: "Balanced warm daylight reading theme", bg: "#fdf6e3", card: "#eee8d5", a1: "#cb4b16", a2: "#268bd2", ink: "#3c4b52" },
    { id: "catppuccin-mocha", name: "Catppuccin Mocha", tag: "Classic", desc: "Soft pastel palette loved by developers", bg: "#1e1e2e", card: "#313244", a1: "#89b4fa", a2: "#cba6f7", ink: "#cdd6f4" },
    { id: "dracula", name: "Dracula", tag: "Classic", desc: "High-contrast twilight violet & magenta", bg: "#282a36", card: "#343746", a1: "#ff79c6", a2: "#bd93f9", ink: "#f8f8f2" },
  ];

  const GROUPS_KEY = "hns_sidebar_groups";
  let openGroups = {};
  try {
    openGroups = JSON.parse(localStorage.getItem(GROUPS_KEY) || "null") || {
      workspace: true,
      physics: false,
      math: false,
      chem: false,
      tools: false,
      subjects: true,
    };
  } catch (_) {
    openGroups = { workspace: true, physics: false, math: false, chem: false, tools: false, subjects: true };
  }

  function applyGroupState() {
    document.querySelectorAll("[data-group]").forEach((el) => {
      const id = el.getAttribute("data-group");
      const isOpen = openGroups[id] !== false;
      el.classList.toggle("collapsed", !isOpen);
    });
  }

  function toggleGroup(id) {
    openGroups[id] = !(openGroups[id] !== false);
    localStorage.setItem(GROUPS_KEY, JSON.stringify(openGroups));
    applyGroupState();
  }

  // -------------------------------------------------------------------------
  // Visual Theme Gallery
  // -------------------------------------------------------------------------
  function applyTheme(id) {
    document.documentElement.setAttribute("data-theme", id);
    localStorage.setItem("hns_theme", id);
    const sel = document.getElementById("themeSelect");
    if (sel) sel.value = id;
    const lbl = document.getElementById("themeBtnLabel");
    const found = THEME_CARDS.find((t) => t.id === id);
    if (lbl && found) lbl.textContent = found.name.split(" ")[0];
    if (typeof state !== "undefined" && state.view === "dashboard" && typeof renderMain === "function") {
      renderMain();
    }
    renderThemeGrid();
  }

  function renderThemeGrid() {
    const grid = document.getElementById("themeGalleryGrid");
    if (!grid) return;
    const active = document.documentElement.getAttribute("data-theme") || "newton-midnight";
    grid.innerHTML = THEME_CARDS.map((th) => `
      <button class="tg-card ${th.id === active ? "active" : ""}"
              style="background:${th.bg}; color:${th.ink}; border-color:${th.id === active ? th.a1 : "rgba(255,255,255,0.1)"};"
              onclick="window.AtelierUX.applyTheme('${th.id}')">
        <div class="tg-swatches">
          <span style="background:${th.a1};"></span>
          <span style="background:${th.a2};"></span>
          <span style="background:${th.card}; border:1px solid rgba(128,128,128,0.28);"></span>
          <span class="tg-tag" style="color:${th.a1}; border-color:${th.a1}44;">${th.tag}</span>
        </div>
        <strong class="tg-name">${th.name}</strong>
        <p class="tg-desc" style="color:${th.ink}b3;">${th.desc}</p>
      </button>
    `).join("");
  }

  function openThemeGallery() {
    openModal("themeModal");
    renderThemeGrid();
  }

  // -------------------------------------------------------------------------
  // Deep PDF Search Index + Command Palette (Ctrl + K)
  // -------------------------------------------------------------------------
  let searchIndex = null;
  let indexPromise = null;
  let cmdItems = [];
  let cmdActiveIdx = 0;

  async function ensureSearchIndex() {
    if (searchIndex) return searchIndex;
    if (indexPromise) return indexPromise;
    indexPromise = fetch("search_index.json")
      .then((r) => (r.ok ? r.json() : []))
      .then((data) => {
        searchIndex = Array.isArray(data) ? data : [];
        return searchIndex;
      })
      .catch(() => {
        searchIndex = [];
        return [];
      });
    return indexPromise;
  }

  function escapeHtml(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }

  function highlight(text, q) {
    const safe = escapeHtml(text);
    if (!q) return safe;
    const esc = q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    return safe.replace(new RegExp(`(${esc})`, "ig"), '<mark class="cmd-mark">$1</mark>');
  }

  const QUICK_COMMANDS = [
    { group: "Actions", label: "Open Visual Theme Gallery", sub: "12 themes (7 animated)", run: () => openThemeGallery() },
    { group: "Actions", label: "Start / Open Pomodoro Timer", sub: "Focus 25m / Break", run: () => openModal("pomodoroModal") },
    { group: "Actions", label: "Open Scientific Calculator", sub: "Scientific, Equations, Base", run: () => window.CalcApp && window.CalcApp.open() },
    { group: "Actions", label: "Spin Study Roulette", sub: "Random unstudied TD or Exam", run: () => typeof openRoulette === "function" && openRoulette() },
    { group: "Actions", label: "Open Tasks & Notes", sub: "Daily study checklist", run: () => openModal("plannerModal") },
    { group: "Actions", label: "Open LaTeX Formulas Sheet", sub: "PC1 reference constants", run: () => openModal("formulasModal") },
    { group: "Actions", label: "Cycle Ambient Background", sub: "Stars / Grid / Off", run: () => window.AmbientBG && window.AmbientBG.cycle() },
    { group: "Actions", label: "Share Site QR Code", sub: "Scannable link for classmates", run: () => window.StudyTools && window.StudyTools.openQR() },
    { group: "Labs", label: "Molecule Shapes (VSEPR)", sub: "3D geometry & hybridisation", run: () => selectView("molecules") },
    { group: "Labs", label: "3D Coordinates", sub: "Cylindrical & spherical motion", run: () => selectView("coords") },
    { group: "Labs", label: "3D Science Lab", sub: "Quantum Atom, Torque, Surfaces, Tech Draw", run: () => selectView("lab3d") },
    { group: "Labs", label: "Periodic Table (118)", sub: "Bohr model & electron config", run: () => selectView("periodic") },
    { group: "Labs", label: "Projectile Motion Lab", sub: "Physics 1 kinematics", run: () => selectView("projectile") },
    { group: "Labs", label: "Sequences Explorer (uₙ)", sub: "Analysis 1 + Cobweb + LaTeX", run: () => selectView("sequences") },
    { group: "Labs", label: "Functions & Limits (∞)", sub: "Analysis 1 + f'(x) + smooth ±∞ race", run: () => selectView("functions") },
    { group: "Labs", label: "Pendulum & Energy Lab", sub: "K + U = E conservation", run: () => selectView("pendulum") },
    { group: "Labs", label: "1D Collisions Lab", sub: "Momentum & elastic collisions", run: () => selectView("collisions") },
    { group: "Labs", label: "Matrix Lab & Gauss-Jordan", sub: "Algebra 1 2×2 & 3×3", run: () => selectView("matrix") },
    { group: "Labs", label: "3D Vector Lab", sub: "Dot, cross product & angle", run: () => selectView("vectors") },
    { group: "Labs", label: "3D Shapes Gallery", sub: "Technical Drawing 1", run: () => selectView("shapes") },
    { group: "Labs", label: "Element Guesser Game", sub: "Chemistry 1 quiz", run: () => selectView("guesser") },
    { group: "Labs", label: "Build an Atom", sub: "Chemistry 1 builder", run: () => selectView("builder") },
    { group: "Tools", label: "Split Viewer (2× PDF)", sub: "Open TD beside Cours/Solution", run: () => selectView("split") },
    { group: "Tools", label: "Quick Voice Notes", sub: "Record locally in browser", run: () => selectView("voice") },
    { group: "Tools", label: "Ranks, XP & Badges", sub: "View your engineering level", run: () => selectView("ranks") },
  ];

  function openPdfAtPage(doc, pageNum) {
    const fileObj = {
      id: doc.id,
      name: doc.t + ".pdf",
      title: `${doc.t} (Page ${pageNum})`,
      subject: doc.s,
      category: doc.c,
      ext: "pdf",
      size: `p.${pageNum}`,
      path: `${doc.p}#page=${pageNum}`,
    };
    openViewer(fileObj);
  }

  async function renderCmdResults(rawQuery) {
    const listEl = document.getElementById("cmdResults");
    const statusEl = document.getElementById("cmdStatus");
    if (!listEl) return;
    const q = (rawQuery || "").trim().toLowerCase();
    cmdItems = [];
    cmdActiveIdx = 0;

    // 1. Commands & Themes
    const themeCmds = THEME_CARDS.map((th) => ({
      group: "Themes",
      label: `Theme: ${th.name}`,
      sub: th.desc,
      run: () => applyTheme(th.id),
    }));
    const cmdMatches = [...QUICK_COMMANDS, ...themeCmds].filter(
      (c) => !q || c.label.toLowerCase().includes(q) || c.sub.toLowerCase().includes(q)
    );
    cmdMatches.slice(0, q ? 6 : 8).forEach((c) => cmdItems.push(c));

    // 2. File title matches
    if (q && typeof getAllFiles === "function") {
      const fMatches = getAllFiles().filter(
        (f) => f.title.toLowerCase().includes(q) || f.subject.toLowerCase().includes(q)
      );
      fMatches.slice(0, 6).forEach((f) => {
        cmdItems.push({
          group: "Files",
          label: f.title,
          sub: `${f.subject} • ${f.category} • ${f.size}`,
          run: () => openViewer(f),
        });
      });
    }

    // 3. Deep PDF Content Search (when query length >= 2)
    if (q.length >= 2) {
      if (statusEl) statusEl.textContent = "Searching inside PDFs...";
      const idx = await ensureSearchIndex();
      let deepCount = 0;
      const liveIds = new Set(getAllFiles().map((f) => f.id));
      for (const doc of idx) {
        if (!liveIds.has(doc.id)) continue; // deleted since indexing
        if (deepCount >= 18) break;
        for (const [pageNum, snippet] of doc.pg) {
          if (snippet.toLowerCase().includes(q)) {
            cmdItems.push({
              group: "Inside PDF Pages",
              label: `${doc.t} — p.${pageNum}`,
              sub: `${doc.s} • ${snippet}`,
              snippet: true,
              run: () => openPdfAtPage(doc, pageNum),
            });
            deepCount++;
            if (deepCount >= 18) break;
          }
        }
      }
      if (statusEl) {
        statusEl.textContent = idx.length
          ? `Indexed ${idx.length} PDFs • Showing ${cmdItems.length} results`
          : "PDF content index unavailable (search_index.json not uploaded yet).";
      }
    } else if (statusEl) {
      statusEl.textContent = "Type 2+ letters to search inside PDF pages, or pick a command.";
    }

    if (!cmdItems.length) {
      listEl.innerHTML = `<div class="cmd-empty">No matches for "${escapeHtml(rawQuery)}".</div>`;
      return;
    }

    let lastGroup = "";
    listEl.innerHTML = cmdItems.map((item, i) => {
      const hdr = item.group !== lastGroup ? `<div class="cmd-group-hdr">${item.group}</div>` : "";
      lastGroup = item.group;
      return `${hdr}
        <button class="cmd-item ${i === 0 ? "active" : ""}" data-cmd-idx="${i}" onclick="window.AtelierUX.runCmd(${i})">
          <div class="cmd-item-title">${highlight(item.label, q)}</div>
          <div class="cmd-item-sub">${item.snippet ? highlight(item.sub, q) : escapeHtml(item.sub)}</div>
        </button>`;
    }).join("");
  }

  function openCommandPalette(prefill = "") {
    openModal("cmdModal");
    const inp = document.getElementById("cmdInput");
    if (inp) {
      inp.value = prefill;
      setTimeout(() => inp.focus(), 20);
    }
    renderCmdResults(prefill);
    ensureSearchIndex(); // preload quietly in background
  }

  function runCmd(idx) {
    const item = cmdItems[idx];
    if (!item) return;
    closeModal("cmdModal");
    item.run();
  }

  function moveActive(delta) {
    if (!cmdItems.length) return;
    cmdActiveIdx = (cmdActiveIdx + delta + cmdItems.length) % cmdItems.length;
    document.querySelectorAll("#cmdResults .cmd-item").forEach((el) => {
      el.classList.toggle("active", Number(el.getAttribute("data-cmd-idx")) === cmdActiveIdx);
    });
    const act = document.querySelector(`#cmdResults .cmd-item[data-cmd-idx="${cmdActiveIdx}"]`);
    if (act) act.scrollIntoView({ block: "nearest" });
  }

  document.addEventListener("DOMContentLoaded", () => {
    applyGroupState();
    const cur = document.documentElement.getAttribute("data-theme") || "newton-midnight";
    const lbl = document.getElementById("themeBtnLabel");
    const found = THEME_CARDS.find((t) => t.id === cur);
    if (lbl && found) lbl.textContent = found.name.split(" ")[0];

    const cmdInput = document.getElementById("cmdInput");
    if (cmdInput) {
      let deb = null;
      cmdInput.addEventListener("input", (e) => {
        clearTimeout(deb);
        deb = setTimeout(() => renderCmdResults(e.target.value), 90);
      });
      cmdInput.addEventListener("keydown", (e) => {
        if (e.key === "ArrowDown") { e.preventDefault(); moveActive(1); }
        else if (e.key === "ArrowUp") { e.preventDefault(); moveActive(-1); }
        else if (e.key === "Enter") { e.preventDefault(); runCmd(cmdActiveIdx); }
      });
    }

    // Upgrade Ctrl+K to open the Command Palette
    document.addEventListener("keydown", (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        e.stopImmediatePropagation();
        openCommandPalette("");
      }
    }, true);
  });

  window.AtelierUX = {
    toggleGroup,
    openThemeGallery,
    applyTheme,
    openCommandPalette,
    runCmd,
  };
})();
