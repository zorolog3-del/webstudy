const DATA = window.HNS_DATA || { subjects: [] };

const ICONS = {
  sigma: '<path d="M18 7V4H6l6 8-6 8h12v-3"/>',
  "trending-up": '<polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/>',
  "flask-conical": '<path d="M10 2v7.527a2 2 0 0 1-.211.896L4.72 20.55a1 1 0 0 0 .9 1.45h12.76a1 1 0 0 0 .9-1.45l-5.069-10.127A2 2 0 0 1 14 9.527V2"/><path d="M8.5 2h7"/><path d="M7 16h10"/>',
  cpu: '<rect width="16" height="16" x="4" y="4" rx="2"/><rect width="6" height="6" x="9" y="9" rx="1"/><path d="M15 2v2"/><path d="M15 20v2"/><path d="M2 15h2"/><path d="M2 9h2"/><path d="M20 15h2"/><path d="M20 9h2"/><path d="M9 2v2"/><path d="M9 20v2"/>',
  languages: '<path d="m5 8 6 6"/><path d="m4 14 6-6 2-3"/><path d="M2 5h12"/><path d="M7 2h1"/><path d="m22 22-5-10-5 10"/><path d="M14 18h6"/>',
  "book-open": '<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>',
  landmark: '<line x1="3" x2="21" y1="22" y2="22"/><line x1="6" x2="6" y1="18" y2="11"/><line x1="10" x2="10" y1="18" y2="11"/><line x1="14" x2="14" y1="18" y2="11"/><line x1="18" x2="18" y1="18" y2="11"/><polygon points="12 2 20 7 4 7"/>',
  users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
  atom: '<circle cx="12" cy="12" r="1"/><path d="M20.2 20.2c2.04-2.03.02-7.36-4.5-11.9-4.54-4.52-9.87-6.54-11.9-4.5-2.04 2.03-.02 7.36 4.5 11.9 4.54 4.52 9.87 6.54 11.9 4.5Z"/><path d="M15.7 15.7c4.52-4.54 6.54-9.87 4.5-11.9-2.03-2.04-7.36-.02-11.9 4.5-4.52 4.54-6.54 9.87-4.5 11.9 2.03 2.04 7.36.02 11.9-4.5Z"/>',
  "bar-chart-3": '<path d="M3 3v18h18"/><path d="M18 17V9"/><path d="M13 17V5"/><path d="M8 17v-3"/>',
  compass: '<circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/>',
  folder: '<path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"/>',
  check: '<polyline points="20 6 9 17 4 12"/>',
  star: '<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>',
  eye: '<path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>',
  download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/>',
  plus: '<path d="M5 12h14"/><path d="M12 5v14"/>',
  "external-link": '<path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>',
  "trash-2": '<path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/>',
  search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
  timer: '<line x1="10" x2="14" y1="2" y2="2"/><line x1="12" x2="15" y1="14" y2="11"/><circle cx="12" cy="14" r="8"/>',
  "check-square": '<polyline points="9 11 12 14 22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>',
  sparkles: '<path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/>',
  "layout-dashboard": '<rect width="7" height="9" x="3" y="3" rx="1"/><rect width="7" height="5" x="14" y="3" rx="1"/><rect width="7" height="9" x="14" y="12" rx="1"/><rect width="7" height="5" x="3" y="16" rx="1"/>',
  "graduation-cap": '<path d="M21.42 10.922a1 1 0 0 0-.019-1.838L12.83 5.18a2 2 0 0 0-1.66 0L2.6 9.08a1 1 0 0 0 0 1.832l8.57 3.908a2 2 0 0 0 1.66 0z"/><path d="M22 10v6"/><path d="M6 12.5V16a6 3 0 0 0 12 0v-3.5"/>',
  x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
};

const lucide = {
  createIcons() {
    document.querySelectorAll("i[data-lucide]").forEach((el) => {
      const name = el.getAttribute("data-lucide");
      const w = el.getAttribute("width") || 16;
      const h = el.getAttribute("height") || 16;
      const cls = el.getAttribute("class") || "";
      const style = el.getAttribute("style") || "";
      const inner = ICONS[name] || ICONS.folder;
      const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      svg.setAttribute("width", w);
      svg.setAttribute("height", h);
      svg.setAttribute("viewBox", "0 0 24 24");
      svg.setAttribute("fill", "none");
      svg.setAttribute("stroke", "currentColor");
      svg.setAttribute("stroke-width", "2");
      svg.setAttribute("stroke-linecap", "round");
      svg.setAttribute("stroke-linejoin", "round");
      if (cls) svg.setAttribute("class", cls);
      if (style) svg.setAttribute("style", style);
      svg.innerHTML = inner;
      el.replaceWith(svg);
    });
  },
};

const STORAGE_KEYS = {
  theme: "hns_theme",
  completed: "hns_completed",
  bookmarks: "hns_bookmarks",
  todos: "hns_todos",
  notes: "hns_notes",
  pomodoroCount: "hns_pomodoro_count",
};

const state = {
  view: "dashboard",
  activeCategory: "All",
  search: "",
  completed: new Set(JSON.parse(localStorage.getItem(STORAGE_KEYS.completed) || "[]")),
  bookmarks: new Set(JSON.parse(localStorage.getItem(STORAGE_KEYS.bookmarks) || "[]")),
  todos: JSON.parse(localStorage.getItem(STORAGE_KEYS.todos) || "[]"),
  notes: localStorage.getItem(STORAGE_KEYS.notes) || "",
  pomodoroCount: Number(localStorage.getItem(STORAGE_KEYS.pomodoroCount) || "0"),
};

function saveState() {
  localStorage.setItem(STORAGE_KEYS.completed, JSON.stringify([...state.completed]));
  localStorage.setItem(STORAGE_KEYS.bookmarks, JSON.stringify([...state.bookmarks]));
  localStorage.setItem(STORAGE_KEYS.todos, JSON.stringify(state.todos));
  localStorage.setItem(STORAGE_KEYS.notes, state.notes);
  localStorage.setItem(STORAGE_KEYS.pomodoroCount, String(state.pomodoroCount));
}

function getAllFiles() {
  const list = [];
  for (const subj of DATA.subjects) {
    for (const [cat, files] of Object.entries(subj.categories)) {
      for (const f of files) {
        list.push({ ...f, subject: subj.name, subjectId: subj.id, accent: subj.accent, category: cat });
      }
    }
  }
  return list;
}

function getSubjectProgress(subj) {
  let done = 0;
  for (const files of Object.values(subj.categories)) {
    for (const f of files) {
      if (state.completed.has(f.id)) done++;
    }
  }
  const pct = subj.totalFiles ? Math.round((done / subj.totalFiles) * 100) : 0;
  return { done, total: subj.totalFiles, pct };
}

function updateBadges() {
  const all = getAllFiles();
  const doneCount = all.filter((f) => state.completed.has(f.id)).length;
  const pct = all.length ? Math.round((doneCount / all.length) * 100) : 0;
  document.getElementById("overallPctBadge").textContent = `${pct}%`;
  document.getElementById("bookmarksCountBadge").textContent = String(state.bookmarks.size);
  const examCount = all.filter((f) => f.category === "Exams & Quizzes").length;
  document.getElementById("examsCountBadge").textContent = String(examCount);
  if (window.Gamify) window.Gamify.updateHeader();
}

function renderSidebar() {
  const list = document.getElementById("subjectNavList");
  list.innerHTML = DATA.subjects
    .map((s) => {
      const prog = getSubjectProgress(s);
      const isActive = state.view === s.id;
      return `
        <div class="nav-item ${isActive ? "active" : ""}" onclick="selectView('${s.id}')">
          <div class="nav-item-left">
            <i data-lucide="${s.icon}" width="16" height="16" style="color:var(--${s.accent})"></i>
            <span>${s.name}</span>
          </div>
          <span class="nav-badge">${prog.done}/${prog.total}</span>
        </div>`;
    })
    .join("");

  document.querySelectorAll(".sidebar [data-view]").forEach((el) => {
    el.classList.toggle("active", el.getAttribute("data-view") === state.view);
  });
  updateBadges();
  lucide.createIcons();
}

function toggleMobileSidebar(forceState) {
  const sidebar = document.querySelector(".sidebar");
  const backdrop = document.getElementById("sidebarBackdrop");
  if (!sidebar || !backdrop) return;
  const open = typeof forceState === "boolean" ? forceState : !sidebar.classList.contains("mobile-open");
  sidebar.classList.toggle("mobile-open", open);
  backdrop.classList.toggle("open", open);
}

function selectView(view) {
  if (state.view === "lab3d" && view !== "lab3d" && window.Lab3D) {
    window.Lab3D.unmount();
  }
  if (state.view === "periodic" && view !== "periodic" && window.PeriodicLab) {
    window.PeriodicLab.unmount();
  }
  if (state.view === "projectile" && view !== "projectile" && window.ProjectileLab) {
    window.ProjectileLab.unmount();
  }
  if ((state.view === "functions" || state.view === "sequences") && window.AnalysisLab) {
    window.AnalysisLab.unmount();
  }
  if (["pendulum", "collisions"].includes(state.view) && window.PhysicsExtra) {
    window.PhysicsExtra.unmount();
  }
  if (["vectors", "shapes", "matrix"].includes(state.view) && window.MathExtra) {
    window.MathExtra.unmount();
  }
  state.view = view;
  state.activeCategory = "All";
  toggleMobileSidebar(false);
  renderSidebar();
  renderMain();
}

function toggleComplete(fileId, e) {
  if (e) e.stopPropagation();
  if (state.completed.has(fileId)) state.completed.delete(fileId);
  else state.completed.add(fileId);
  saveState();
  renderSidebar();
  renderMain();
}

function toggleBookmark(fileId, e) {
  if (e) e.stopPropagation();
  if (state.bookmarks.has(fileId)) state.bookmarks.delete(fileId);
  else state.bookmarks.add(fileId);
  saveState();
  renderSidebar();
  renderMain();
}

function openViewer(file) {
  const modal = document.getElementById("viewerModal");
  document.getElementById("viewerTitle").textContent = file.title;
  document.getElementById("viewerSub").textContent = `${file.subject} • ${file.category} • ${file.size}`;
  const dl = document.getElementById("viewerDownloadBtn");
  dl.href = file.path;
  dl.download = file.name;

  const container = document.getElementById("viewerContainer");
  if (["png", "jpg", "jpeg", "webp"].includes(file.ext)) {
    container.innerHTML = `<img src="${file.path}" alt="${file.title}" style="max-width:100%; max-height:72vh; display:block; margin:0 auto; border-radius:10px;" />`;
  } else if (file.ext === "pdf") {
    container.innerHTML = `<iframe class="viewer-frame" src="${file.path}"></iframe>`;
  } else {
    container.innerHTML = `
      <div style="text-align:center; padding:48px 20px;">
        <p style="margin-bottom:16px; color:var(--subtext-0);">Preview isn't available for <strong>.${file.ext}</strong> files.</p>
        <a href="${file.path}" download="${file.name}" class="pill-btn" style="text-decoration:none;">Download ${file.name}</a>
      </div>`;
  }
  modal.classList.add("open");
  applyPdfFilter(currentPdfFilter);
  lucide.createIcons();
}

let currentPdfFilter = "normal";

function applyPdfFilter(mode) {
  const frame = document.querySelector("#viewerContainer .viewer-frame, #viewerContainer img");
  if (!frame) return;
  frame.classList.remove("pdf-dark", "pdf-sepia");
  if (mode === "dark") frame.classList.add("pdf-dark");
  if (mode === "sepia") frame.classList.add("pdf-sepia");
}

function setPdfFilter(mode, btn) {
  currentPdfFilter = mode;
  document.querySelectorAll(".pdf-filt").forEach((b) => b.classList.remove("active"));
  if (btn) btn.classList.add("active");
  applyPdfFilter(mode);
}

function toggleViewerFullscreen() {
  const panel = document.querySelector("#viewerModal .modal-panel");
  if (!panel) return;
  panel.classList.toggle("fullscreen");
}

function renderFileRows(files) {
  if (!files.length) {
    return `<div style="padding:36px; text-align:center; color:var(--subtext-0); background:var(--bg-mantle); border:1px dashed var(--surface-1); border-radius:14px;">No files match this filter.</div>`;
  }
  return `
    <div class="file-list">
      ${files
        .map((f, idx) => {
          const isDone = state.completed.has(f.id);
          const isStar = state.bookmarks.has(f.id);
          const delay = Math.min(idx * 25, 300);
          return `
            <div class="file-row animate-in ${isDone ? "done" : ""}" style="animation-delay:${delay}ms">
              <div class="file-left">
                <button class="check-btn ${isDone ? "checked" : ""}" onclick="toggleComplete('${f.id.replace(/'/g, "\\'")}', event)" title="Mark as studied">
                  ${isDone ? '<i data-lucide="check" width="14" height="14"></i>' : ""}
                </button>
                <div class="file-info">
                  <div class="file-title">${f.title}</div>
                  <div class="file-meta">
                    <span>${f.subject}</span>
                    <span>•</span>
                    <span>${f.category}</span>
                    <span>•</span>
                    <span>${f.ext.toUpperCase()} (${f.size})</span>
                  </div>
                </div>
              </div>
              <div class="file-actions">
                <button class="icon-btn ${isStar ? "bookmarked" : ""}" onclick="toggleBookmark('${f.id.replace(/'/g, "\\'")}', event)" title="Bookmark">
                  <i data-lucide="star" width="14" height="14"></i>
                </button>
                <button class="icon-btn primary" onclick='openViewer(${JSON.stringify(f).replace(/'/g, "&#39;")})'>
                  <i data-lucide="eye" width="14" height="14"></i> Open
                </button>
                <a class="icon-btn" href="${f.path}" download="${f.name}" title="Download">
                  <i data-lucide="download" width="14" height="14"></i>
                </a>
                ${isAdmin() ? `
                <button class="icon-btn" onclick='renameFile(${JSON.stringify(f.id).replace(/'/g, "&#39;")})' title="Rename">✏️</button>
                <button class="icon-btn" onclick='deleteFile(${JSON.stringify(f.id).replace(/'/g, "&#39;")})' title="Delete">🗑️</button>` : ""}
              </div>
            </div>`;
        })
        .join("")}
    </div>`;
}

function renderMain() {
  const main = document.getElementById("mainContent");
  const q = state.search.trim().toLowerCase();

  if (q) {
    const matches = getAllFiles().filter(
      (f) =>
        f.title.toLowerCase().includes(q) ||
        f.name.toLowerCase().includes(q) ||
        f.subject.toLowerCase().includes(q) ||
        f.category.toLowerCase().includes(q)
    );
    main.innerHTML = `
      <div class="subject-header animate-in">
        <div>
          <h2>Search Results for "${state.search}"</h2>
          <p style="color:var(--subtext-0); font-size:13.5px;">Found ${matches.length} matching resources across 11 subjects</p>
        </div>
        <button class="pill-btn" onclick="clearSearch()">Clear Search</button>
      </div>
      ${renderFileRows(matches)}
    `;
    lucide.createIcons();
    if (window.NewtonHero) window.NewtonHero.stop();
    return;
  }

  if (state.view === "dashboard") {
    const all = getAllFiles();
    const done = all.filter((f) => state.completed.has(f.id)).length;
    const pct = all.length ? Math.round((done / all.length) * 100) : 0;
    const curTheme = document.documentElement.getAttribute("data-theme") || "newton-midnight";
    const isNewton = window.NewtonHero ? window.NewtonHero.isAnimatedTheme(curTheme) : curTheme.startsWith("newton-");

    main.innerHTML = `
      <div class="hero-card animate-in ${isNewton ? "hero-newton" : ""}">
        ${isNewton ? '<canvas id="newtonHeroCanvas" class="hero-newton-canvas"></canvas>' : ""}
        <div class="${isNewton ? "hero-newton-overlay" : ""}" style="${isNewton ? "" : "display:flex; align-items:center; justify-content:space-between; gap:24px; width:100%; flex-wrap:wrap;"}">
          <div class="hero-info">
            <div class="hero-eyebrow">HNS-RE2SD • Preparatory Year S1</div>
            <h2>1st Year Engineering Study Hub</h2>
            <p>All ${all.length} courses, tutorial works, practical works, past exams, and references from <strong>PC1_ST-S1</strong> are organized here. Track your progress, open PDFs directly, or explore the interactive labs.</p>
          </div>
          <div class="hero-stats">
            <div class="stat-box">
              <div class="stat-val">${done}/${all.length}</div>
              <div class="stat-lbl">Files Studied</div>
            </div>
            <div class="stat-box">
              <div class="stat-val">${pct}%</div>
              <div class="stat-lbl">Completion</div>
            </div>
            <div class="stat-box">
              <div class="stat-val">${state.pomodoroCount}</div>
              <div class="stat-lbl">Focus Sessions</div>
            </div>
          </div>
        </div>
      </div>

      <div class="subject-grid">
        ${DATA.subjects
          .map((s, idx) => {
            const prog = getSubjectProgress(s);
            const pills = Object.entries(s.categories)
              .map(([k, v]) => `<span class="cat-pill">${k}: ${v.length}</span>`)
              .join("");
            return `
              <div class="subject-card animate-in" style="--card-accent:var(--${s.accent}); animation-delay:${idx * 35}ms" onclick="selectView('${s.id}')">
                <div class="subject-card-top">
                  <div class="subject-icon">
                    <i data-lucide="${s.icon}" width="22" height="22"></i>
                  </div>
                  <span class="subject-code">${s.code}</span>
                </div>
                <h3>${s.name}</h3>
                <p>${s.desc}</p>
                <div class="cat-pills">${pills}</div>
                <div class="progress-wrap">
                  <div class="progress-meta">
                    <span>${prog.done} of ${prog.total} studied</span>
                    <strong>${prog.pct}%</strong>
                  </div>
                  <div class="progress-bar">
                    <div class="progress-fill" style="width:${prog.pct}%"></div>
                  </div>
                </div>
              </div>`;
          })
          .join("")}
      </div>
    `;
    lucide.createIcons();
    if (window.NewtonHero) {
      if (isNewton) window.NewtonHero.start();
      else window.NewtonHero.stop();
    }
    return;
  }

  if (state.view === "bookmarks") {
    const files = getAllFiles().filter((f) => state.bookmarks.has(f.id));
    main.innerHTML = `
      <div class="subject-header animate-in">
        <div>
          <h2>Bookmarked Resources</h2>
          <p style="color:var(--subtext-0); font-size:13.5px;">Quick access to your starred files (${files.length})</p>
        </div>
      </div>
      ${renderFileRows(files)}
    `;
    lucide.createIcons();
    if (window.NewtonHero) window.NewtonHero.stop();
    return;
  }

  if (state.view === "exams") {
    const files = getAllFiles().filter((f) => f.category === "Exams & Quizzes");
    main.innerHTML = `
      <div class="subject-header animate-in">
        <div>
          <h2>All Past Exams & Quizzes</h2>
          <p style="color:var(--subtext-0); font-size:13.5px;">${files.length} exam papers, quizzes, and official corrections across your subjects</p>
        </div>
      </div>
      ${renderFileRows(files)}
    `;
    lucide.createIcons();
    if (window.NewtonHero) window.NewtonHero.stop();
    return;
  }

  if (state.view === "lab3d") {
    if (window.Lab3D) {
      window.Lab3D.mount(main);
    } else {
      main.innerHTML = `<div style="padding:32px; text-align:center; background:var(--bg-mantle); border:1px solid var(--surface-1); border-radius:16px;"><h3>3D Lab file (<code>lab3d.js</code>) is missing or cached</h3><p style="color:var(--subtext-0); margin-top:8px;">Make sure <code>lab3d.js</code> is uploaded to GitHub, then press <strong>Ctrl + Shift + R</strong>.</p></div>`;
    }
    return;
  }

  if (state.view === "periodic") {
    if (window.PeriodicLab) {
      window.PeriodicLab.mount(main);
    } else {
      main.innerHTML = `<div style="padding:32px; text-align:center; background:var(--bg-mantle); border:1px solid var(--surface-1); border-radius:16px;"><h3>Periodic Table file (<code>periodic.js</code>) is missing</h3><p style="color:var(--subtext-0); margin-top:8px;">Upload <code>periodic.js</code> to GitHub, then press <strong>Ctrl + Shift + R</strong>.</p></div>`;
    }
    return;
  }

  if (state.view === "projectile") {
    if (window.ProjectileLab) {
      window.ProjectileLab.mount(main);
    } else {
      main.innerHTML = `<div style="padding:32px; text-align:center; background:var(--bg-mantle); border:1px solid var(--surface-1); border-radius:16px;"><h3>Projectile Lab file (<code>projectile.js</code>) is missing</h3><p style="color:var(--subtext-0); margin-top:8px;">Upload <code>projectile.js</code> to GitHub, then press <strong>Ctrl + Shift + R</strong>.</p></div>`;
    }
    return;
  }

  if (state.view === "sequences") {
    if (window.AnalysisLab) window.AnalysisLab.mountSequences(main);
    return;
  }

  if (state.view === "functions") {
    if (window.AnalysisLab) window.AnalysisLab.mountFunctions(main);
    return;
  }

  if (state.view === "pendulum" && window.PhysicsExtra) { window.PhysicsExtra.mountPendulum(main); return; }
  if (state.view === "collisions" && window.PhysicsExtra) { window.PhysicsExtra.mountCollisions(main); return; }
  if (state.view === "matrix" && window.MathExtra) { window.MathExtra.mountMatrix(main); return; }
  if (state.view === "vectors" && window.MathExtra) { window.MathExtra.mountVectors(main); return; }
  if (state.view === "shapes" && window.MathExtra) { window.MathExtra.mountShapes(main); return; }
  if (state.view === "guesser" && window.ChemGames) { window.ChemGames.mountGuesser(main); return; }
  if (state.view === "builder" && window.ChemGames) { window.ChemGames.mountBuilder(main); return; }
  if (state.view === "split" && window.StudyTools) { window.StudyTools.mountSplit(main); return; }
  if (state.view === "voice" && window.StudyTools) { window.StudyTools.mountVoice(main); return; }

  if (state.view === "ranks") {
    if (window.Gamify) {
      window.Gamify.mount(main);
    } else {
      main.innerHTML = `<div style="padding:32px; text-align:center; background:var(--bg-mantle); border:1px solid var(--surface-1); border-radius:16px;"><h3>Gamification file (<code>gamify.js</code>) is missing</h3><p style="color:var(--subtext-0); margin-top:8px;">Upload <code>gamify.js</code> to GitHub, then press <strong>Ctrl + Shift + R</strong>.</p></div>`;
    }
    return;
  }

  const subj = DATA.subjects.find((s) => s.id === state.view);
  if (!subj) return;

  const prog = getSubjectProgress(subj);
  const categories = ["All", ...Object.keys(subj.categories)];
  const files = [];
  for (const [cat, list] of Object.entries(subj.categories)) {
    if (state.activeCategory === "All" || state.activeCategory === cat) {
      for (const f of list) {
        files.push({ ...f, subject: subj.name, subjectId: subj.id, accent: subj.accent, category: cat });
      }
    }
  }

  main.innerHTML = `
    <div class="subject-header animate-in">
      <div class="subject-title-group">
        <div class="subject-icon" style="--card-accent:var(--${subj.accent}); width:48px; height:48px;">
          <i data-lucide="${subj.icon}" width="24" height="24"></i>
        </div>
        <div>
          <h2>${subj.name}</h2>
          <p style="color:var(--subtext-0); font-size:13.5px;">${subj.desc} • ${prog.done}/${prog.total} studied (${prog.pct}%)</p>
        </div>
      </div>
      <div style="display:flex; gap:10px; flex-wrap:wrap;">
        ${isAdmin() ? `<button class="pill-btn" style="background:var(--accent); color:var(--accent-contrast); border-color:var(--accent);" onclick="openUploadModal('${subj.name.replace(/'/g, "\\'")}')">
          <i data-lucide="plus" width="15" height="15"></i> Add File
        </button>` : ""}
        <a class="pill-btn" href="${subj.moodleUrl}" target="_blank" rel="noopener" style="text-decoration:none;">
          <i data-lucide="external-link" width="15" height="15"></i> Open on Moodle
        </a>
      </div>
    </div>

    <div class="tabs animate-in">
      ${categories
        .map((c) => {
          const count = c === "All" ? subj.totalFiles : subj.categories[c].length;
          return `<button class="tab-btn ${state.activeCategory === c ? "active" : ""}" onclick="setCategory('${c}')">${c} (${count})</button>`;
        })
        .join("")}
    </div>

    ${renderFileRows(files)}
  `;
  lucide.createIcons();
}

function setCategory(cat) {
  state.activeCategory = cat;
  renderMain();
}

function clearSearch() {
  state.search = "";
  document.getElementById("searchInput").value = "";
  renderMain();
}

window.renderMath = function (root) {
  if (typeof renderMathInElement !== "function") return;
  try {
    renderMathInElement(root || document.body, {
      delimiters: [
        { left: "$$", right: "$$", display: true },
        { left: "$", right: "$", display: false },
      ],
      throwOnError: false,
    });
  } catch (_) {}
};

function openModal(id) {
  const el = document.getElementById(id);
  if (!el) return;
  el.classList.add("open");
  if (id === "plannerModal") renderTodos();
  window.renderMath(el);
}
function closeModal(id) {
  document.getElementById(id).classList.remove("open");
}

// Theme Switcher
const themeSelect = document.getElementById("themeSelect");
const savedTheme = localStorage.getItem(STORAGE_KEYS.theme) || "newton-midnight";
document.documentElement.setAttribute("data-theme", savedTheme);
themeSelect.value = savedTheme;
themeSelect.addEventListener("change", (e) => {
  document.documentElement.setAttribute("data-theme", e.target.value);
  localStorage.setItem(STORAGE_KEYS.theme, e.target.value);
  if (state.view === "dashboard") renderMain();
});

// Search
const searchInput = document.getElementById("searchInput");
searchInput.addEventListener("input", (e) => {
  state.search = e.target.value;
  renderMain();
});
document.addEventListener("keydown", (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
    e.preventDefault();
    searchInput.focus();
  }
  if (e.key === "Escape") {
    document.querySelectorAll(".modal-backdrop.open").forEach((m) => m.classList.remove("open"));
  }
});

// Pomodoro Timer
let pomoSeconds = 25 * 60;
let pomoBaseMinutes = 25;
let pomoRunning = false;
let pomoInterval = null;

function formatTimer(sec) {
  const m = String(Math.floor(sec / 60)).padStart(2, "0");
  const s = String(sec % 60).padStart(2, "0");
  return `${m}:${s}`;
}

function updateTimerUI() {
  const txt = formatTimer(pomoSeconds);
  document.getElementById("pomodoroTime").textContent = txt;
  document.getElementById("topTimerText").textContent = txt;
  document.getElementById("pomodoroSessions").textContent = String(state.pomodoroCount);
  document.getElementById("pomodoroTopBtn").classList.toggle("active-timer", pomoRunning);
  document.getElementById("pomodoroStartBtn").textContent = pomoRunning ? "Pause" : "Start";
}

function setPomodoroMode(mins, label, btn) {
  clearInterval(pomoInterval);
  pomoRunning = false;
  pomoBaseMinutes = mins;
  pomoSeconds = mins * 60;
  document.getElementById("pomodoroLabel").textContent = `${label} Session`;
  document.querySelectorAll("#pomodoroModal .tab-btn").forEach((b) => b.classList.remove("active"));
  if (btn) btn.classList.add("active");
  updateTimerUI();
}

function playChime() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(523.25, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(783.99, ctx.currentTime + 0.25);
    gain.gain.setValueAtTime(0.18, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.9);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.9);
  } catch (_) {}
}

function togglePomodoro() {
  if (pomoRunning) {
    clearInterval(pomoInterval);
    pomoRunning = false;
  } else {
    pomoRunning = true;
    pomoInterval = setInterval(() => {
      pomoSeconds--;
      if (pomoSeconds <= 0) {
        clearInterval(pomoInterval);
        pomoRunning = false;
        if (pomoBaseMinutes >= 20) {
          state.pomodoroCount++;
          saveState();
          renderMain();
        }
        playChime();
        pomoSeconds = pomoBaseMinutes * 60;
      }
      updateTimerUI();
    }, 1000);
  }
  updateTimerUI();
}

function resetPomodoro() {
  clearInterval(pomoInterval);
  pomoRunning = false;
  pomoSeconds = pomoBaseMinutes * 60;
  updateTimerUI();
}

// Planner / Todos & Notes
function renderTodos() {
  const container = document.getElementById("todoList");
  if (!state.todos.length) {
    container.innerHTML = `<p style="font-size:12.5px; color:var(--subtext-0);">No tasks yet. Add your study goals above!</p>`;
    return;
  }
  container.innerHTML = state.todos
    .map(
      (t, i) => `
      <div class="todo-item ${t.done ? "completed" : ""}">
        <label style="display:flex; align-items:center; gap:10px; cursor:pointer; flex:1;">
          <input type="checkbox" ${t.done ? "checked" : ""} onchange="toggleTodo(${i})" />
          <span style="font-size:13.5px;">${t.text}</span>
        </label>
        <button class="icon-btn" onclick="deleteTodo(${i})"><i data-lucide="trash-2" width="13" height="13"></i></button>
      </div>`
    )
    .join("");
  lucide.createIcons();
}

function addTodo() {
  const input = document.getElementById("newTodoInput");
  const text = input.value.trim();
  if (!text) return;
  state.todos.unshift({ text, done: false });
  input.value = "";
  saveState();
  renderTodos();
}

function toggleTodo(idx) {
  state.todos[idx].done = !state.todos[idx].done;
  saveState();
  renderTodos();
}

function deleteTodo(idx) {
  state.todos.splice(idx, 1);
  saveState();
  renderTodos();
}

const scratchNotes = document.getElementById("scratchNotes");
scratchNotes.value = state.notes;
scratchNotes.addEventListener("input", (e) => {
  state.notes = e.target.value;
  saveState();
});

let uploadTargetSubject = "";

function openUploadModal(subjectName) {
  uploadTargetSubject = subjectName;
  document.getElementById("uploadSubjectLabel").textContent = subjectName;
  document.getElementById("uploadFileInput").value = "";
  document.getElementById("uploadStatus").textContent = "";
  if (state.activeCategory !== "All") {
    document.getElementById("uploadCategory").value = state.activeCategory;
  }
  openModal("uploadModal");
}

// Admin upload: commits the file to the GitHub repo using the owner's own token.
const GH_REPO = "zorolog3-del/webstudy";
const GH_BRANCH = "main";
const GH_TOKEN_KEY = "hns_gh_token";
const MAX_UPLOAD_MB = 50;
let uploadBusy = false;

// Admin controls appear only on #admin AND after unlocking with the password.
// The GitHub token is stored encrypted with that password; the password itself is never stored.
const VAULT_KEY = "hns_admin_vault";
const MIN_PASSWORD = 8;
let adminToken = null; // decrypted token, kept in memory only
localStorage.removeItem("hns_admin"); // flag used by an earlier version

function isAdmin() {
  return location.hash === "#admin" && !!adminToken;
}

const toB64 = (bytes) => btoa(String.fromCharCode(...new Uint8Array(bytes)));
const fromB64 = (text) => Uint8Array.from(atob(text), (c) => c.charCodeAt(0));

async function deriveKey(password, salt) {
  const base = await crypto.subtle.importKey("raw", new TextEncoder().encode(password), "PBKDF2", false, ["deriveKey"]);
  return crypto.subtle.deriveKey(
    { name: "PBKDF2", salt, iterations: 600000, hash: "SHA-256" },
    base,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"]
  );
}

async function saveVault(token, password) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const data = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, await deriveKey(password, salt), new TextEncoder().encode(token));
  localStorage.setItem(VAULT_KEY, JSON.stringify({ salt: toB64(salt), iv: toB64(iv), data: toB64(data) }));
  localStorage.removeItem(GH_TOKEN_KEY); // remove the unencrypted copy
}

async function openVault(password) {
  const v = JSON.parse(localStorage.getItem(VAULT_KEY));
  const data = await crypto.subtle.decrypt(
    { name: "AES-GCM", iv: fromB64(v.iv) },
    await deriveKey(password, fromB64(v.salt)),
    fromB64(v.data)
  );
  return new TextDecoder().decode(data);
}

function openAdminGate() {
  const hasVault = !!localStorage.getItem(VAULT_KEY);
  const needsToken = !hasVault && !localStorage.getItem(GH_TOKEN_KEY);
  document.getElementById("adminTokenRow").style.display = needsToken ? "" : "none";
  document.getElementById("adminConfirmRow").style.display = hasVault ? "none" : "";
  document.getElementById("adminHint").textContent = hasVault
    ? "أدخل كلمة السر"
    : `أول مرة على هذا الجهاز: اختر كلمة سر (${MIN_PASSWORD} أحرف على الأقل)`;
  for (const id of ["adminToken", "adminPassword", "adminConfirm"]) document.getElementById(id).value = "";
  document.getElementById("adminStatus").textContent = "";
  openModal("adminModal");
}

async function submitAdminGate(event) {
  event.preventDefault();
  const value = (id) => document.getElementById(id).value;
  const status = document.getElementById("adminStatus");
  const button = document.getElementById("adminSubmit");
  status.style.color = "var(--red)";
  button.disabled = true;
  try {
    const password = value("adminPassword");
    if (localStorage.getItem(VAULT_KEY)) {
      adminToken = await openVault(password).catch(() => {
        throw new Error("كلمة السر غير صحيحة");
      });
    } else {
      const token = value("adminToken").trim() || localStorage.getItem(GH_TOKEN_KEY) || "";
      if (!token) throw new Error("ألصق مفتاح GitHub");
      if (password.length < MIN_PASSWORD) throw new Error(`كلمة السر قصيرة (${MIN_PASSWORD} أحرف على الأقل)`);
      if (password !== value("adminConfirm")) throw new Error("كلمتا السر غير متطابقتين");
      const res = await fetch(`https://api.github.com/repos/${GH_REPO}`, {
        cache: "no-store",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error("المفتاح غير صحيح أو لا يصل إلى المستودع");
      await saveVault(token, password);
      adminToken = token;
    }
    closeModal("adminModal");
    renderMain();
  } catch (err) {
    status.textContent = err.message;
  } finally {
    button.disabled = false;
  }
}

function forgetUploadToken() {
  if (!confirm("حذف المفتاح وكلمة السر من هذا الجهاز؟")) return;
  adminToken = null;
  localStorage.removeItem(VAULT_KEY);
  localStorage.removeItem(GH_TOKEN_KEY);
  openAdminGate();
  renderMain();
}

window.addEventListener("hashchange", () => {
  if (location.hash === "#admin") openAdminGate();
  else {
    adminToken = null;
    closeModal("adminModal");
  }
  renderMain();
});
window.addEventListener("load", () => {
  if (location.hash === "#admin") openAdminGate();
});

async function ghApi(token, path, options = {}) {
  const res = await fetch(`https://api.github.com/repos/${GH_REPO}/${path}`, {
    method: options.method || "GET",
    cache: "no-store",
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: options.raw ? "application/vnd.github.raw+json" : "application/vnd.github+json",
    },
    body: options.body ? JSON.stringify(options.body) : undefined,
  });
  if (!res.ok) {
    const hints = {
      401: "المفتاح غير صحيح أو منتهي الصلاحية",
      403: "المفتاح لا يملك صلاحية الكتابة (Contents: Read and write)",
      404: "المفتاح لا يصل إلى هذا المستودع",
    };
    const err = new Error(hints[res.status] || `GitHub error ${res.status}`);
    err.status = res.status;
    throw err;
  }
  return options.raw ? res.text() : res.json();
}

function readAsBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result.split(",")[1] || "");
    reader.onerror = () => reject(new Error("تعذرت قراءة الملف"));
    reader.readAsDataURL(file);
  });
}

// Applies one change to data.js (plus any file entries) as a single commit
async function commitCatalog(token, message, mutate) {
  const attempt = async () => {
    const ref = await ghApi(token, `git/ref/heads/${GH_BRANCH}`);
    const head = await ghApi(token, `git/commits/${ref.object.sha}`);
    const source = await ghApi(token, `contents/data.js?ref=${ref.object.sha}`, { raw: true });
    const catalog = JSON.parse(source.slice(source.indexOf("{"), source.lastIndexOf("}") + 1));

    const entries = mutate(catalog);
    for (const s of catalog.subjects) {
      s.totalFiles = Object.values(s.categories).reduce((n, l) => n + l.length, 0);
    }
    let updated = `window.HNS_DATA = ${JSON.stringify(catalog, null, 2)};\n`;
    if (source.includes("\r\n")) updated = updated.replace(/\n/g, "\r\n");

    const tree = await ghApi(token, "git/trees", {
      method: "POST",
      body: {
        base_tree: head.tree.sha,
        tree: [...entries, { path: "data.js", mode: "100644", type: "blob", content: updated }],
      },
    });
    const commit = await ghApi(token, "git/commits", {
      method: "POST",
      body: { message, tree: tree.sha, parents: [ref.object.sha] },
    });
    await ghApi(token, `git/refs/heads/${GH_BRANCH}`, { method: "PATCH", body: { sha: commit.sha } });
    return catalog;
  };

  let catalog;
  try {
    catalog = await attempt();
  } catch (err) {
    if (err.status !== 422) throw err; // branch moved meanwhile: retry once
    catalog = await attempt();
  }
  DATA.subjects = catalog.subjects;
  renderSidebar();
  renderMain();
  return catalog;
}

function findEntry(catalog, fileId) {
  for (const subject of catalog.subjects) {
    for (const list of Object.values(subject.categories)) {
      const index = list.findIndex((f) => f.id === fileId);
      if (index !== -1) return { list, index };
    }
  }
  throw new Error("الملف غير موجود، حدّث الصفحة");
}

const cleanName = (name) => name.replace(/[<>:"'`\/\\|?*#%&{}$\x00-\x1f]/g, "_").replace(/^\.+/, "");

async function submitFileUpload() {
  if (uploadBusy) return;
  const statusEl = document.getElementById("uploadStatus");
  const button = document.getElementById("uploadSubmitBtn");
  const category = document.getElementById("uploadCategory").value;
  const subjectName = uploadTargetSubject;
  const files = [...document.getElementById("uploadFileInput").files];
  const token = adminToken;
  const say = (text, color) => {
    statusEl.textContent = text;
    statusEl.style.color = `var(--${color})`;
  };

  if (!token) return say("افتح وضع الإدارة بكلمة السر أولاً", "red");
  if (!files.length) return say("اختر ملفاً أولاً", "red");
  const big = files.find((f) => f.size > MAX_UPLOAD_MB * 1048576);
  if (big) return say(`الملف ${big.name} أكبر من ${MAX_UPLOAD_MB} MB`, "red");

  uploadBusy = true;
  button.disabled = true;
  try {
    const uploads = [];
    for (const [i, file] of files.entries()) {
      say(`جارٍ الرفع ${i + 1}/${files.length}… لا تغلق الصفحة`, "subtext-0");
      const content = await readAsBase64(file);
      const blob = await ghApi(token, "git/blobs", { method: "POST", body: { content, encoding: "base64" } });
      uploads.push({ file, name: cleanName(file.name), sha: blob.sha });
    }

    await commitCatalog(token, `Add ${files.length} file(s) to ${subjectName}/${category}`, (catalog) => {
      const subject = catalog.subjects.find((s) => s.name === subjectName);
      if (!subject) throw new Error("المادة غير موجودة في data.js");
      const list = subject.categories[category] || (subject.categories[category] = []);
      return uploads.map(({ file, name, sha }) => {
        const path = `${subjectName}/${category}/${name}`;
        if (list.some((f) => f.id === path)) throw new Error(`يوجد ملف باسم ${name}، غيّر اسمه ثم أعد الرفع`);
        const dot = name.lastIndexOf(".");
        list.push({
          id: path,
          name,
          title: (dot > 0 ? name.slice(0, dot) : name).replace(/[_\s]+/g, " ").trim(),
          path: path.split("/").map(encodeURIComponent).join("/"),
          ext: dot > 0 ? name.slice(dot + 1).toLowerCase() : "",
          size: file.size >= 1048576 ? `${(file.size / 1048576).toFixed(1)} MB` : `${(file.size / 1024).toFixed(1)} KB`,
          bytes: file.size,
        });
        return { path, mode: "100644", type: "blob", sha };
      });
    });
    document.getElementById("uploadFileInput").value = "";
    say("تم الرفع ✓ سيظهر للجميع خلال دقائق قليلة", "green");
  } catch (err) {
    say(`خطأ: ${err.message}`, "red");
  } finally {
    uploadBusy = false;
    button.disabled = false;
  }
}

// Shared wrapper for delete / rename from the file list
async function runAdminAction(message, mutate, doneText) {
  if (uploadBusy) return;
  const token = adminToken;
  if (!token) return;
  uploadBusy = true;
  document.body.style.cursor = "progress";
  try {
    await commitCatalog(token, message, mutate);
    alert(doneText);
  } catch (err) {
    alert(`خطأ: ${err.message}`);
  } finally {
    uploadBusy = false;
    document.body.style.cursor = "";
  }
}

function deleteFile(fileId) {
  const file = getAllFiles().find((f) => f.id === fileId);
  if (!file || !confirm(`حذف «${file.title}» نهائياً من الموقع؟`)) return;
  runAdminAction(
    `Delete ${fileId}`,
    (catalog) => {
      const { list, index } = findEntry(catalog, fileId);
      list.splice(index, 1);
      return [{ path: fileId, mode: "100644", type: "blob", sha: null }];
    },
    "تم الحذف ✓"
  ).then(() => {
    if (getAllFiles().some((f) => f.id === fileId)) return;
    state.completed.delete(fileId);
    state.bookmarks.delete(fileId);
    saveState();
    renderSidebar();
  });
}

function renameFile(fileId) {
  const file = getAllFiles().find((f) => f.id === fileId);
  if (!file) return;
  const title = (prompt("العنوان الجديد", file.title) || "").replace(/[<>]/g, "").trim();
  if (!title || title === file.title) return;
  runAdminAction(
    `Rename ${fileId}`,
    (catalog) => {
      const { list, index } = findEntry(catalog, fileId);
      list[index].title = title;
      return [];
    },
    "تم تغيير العنوان ✓"
  );
}

// Study Roulette (Random Unstudied Exercise Picker)
let rouletteFilter = "td_exam";
let roulettePick = null;

function openRoulette() {
  openModal("rouletteModal");
  spinRoulette();
}

function setRouletteFilter(mode, btn) {
  rouletteFilter = mode;
  document.querySelectorAll("#rouletteModal .tab-btn").forEach((b) => b.classList.remove("active"));
  if (btn) btn.classList.add("active");
  spinRoulette();
}

function spinRoulette() {
  const card = document.getElementById("rouletteCard");
  const openBtn = document.getElementById("rouletteOpenBtn");
  const focusBtn = document.getElementById("rouletteFocusBtn");
  const pool = getAllFiles().filter((f) => {
    if (state.completed.has(f.id)) return false;
    if (rouletteFilter === "td_exam") return f.category === "Tutorial Works" || f.category === "Exams & Quizzes";
    if (rouletteFilter === "exams") return f.category === "Exams & Quizzes";
    return true;
  });

  if (!pool.length) {
    roulettePick = null;
    card.innerHTML = `<strong style="color:var(--green);">All caught up!</strong><p style="font-size:13px; color:var(--subtext-0); margin-top:6px;">You've completed every file in this filter.</p>`;
    openBtn.style.display = "none";
    focusBtn.style.display = "none";
    return;
  }

  card.classList.remove("roulette-reveal");
  let ticks = 0;
  const spinTimer = setInterval(() => {
    const temp = pool[Math.floor(Math.random() * pool.length)];
    card.innerHTML = `
      <div class="roulette-tag">${temp.subject} • ${temp.category}</div>
      <div class="roulette-title" style="opacity:0.65;">${temp.title}</div>
    `;
    ticks++;
    if (ticks >= 7) {
      clearInterval(spinTimer);
      roulettePick = pool[Math.floor(Math.random() * pool.length)];
      card.innerHTML = `
        <div class="roulette-tag" style="color:var(--${roulettePick.accent})">${roulettePick.subject} • ${roulettePick.category}</div>
        <div class="roulette-title">${roulettePick.title}</div>
        <div style="font-size:11.5px; color:var(--subtext-0); margin-top:8px;">${roulettePick.ext.toUpperCase()} • ${roulettePick.size}</div>
      `;
      card.classList.add("roulette-reveal");
      openBtn.style.display = "inline-flex";
      focusBtn.style.display = "inline-flex";
    }
  }, 55);
}

function openRoulettePick(startTimer) {
  if (!roulettePick) return;
  closeModal("rouletteModal");
  openViewer(roulettePick);
  if (startTimer && !pomoRunning) {
    setPomodoroMode(25, "Focus");
    togglePomodoro();
  }
}

// Init
renderSidebar();
renderMain();
updateTimerUI();
