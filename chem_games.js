/* ==========================================================================
   1st HNS-RE2SD — Chemistry 1 Games (100% Offline)
   1. Element Guesser (from Z or electron configuration)
   2. Build an Atom (add protons, neutrons, electrons to match target)
   ========================================================================== */

(function () {
  const POOL = [
    { Z: 1, sym: "H", name: "Hydrogen", cfg: "1s¹", N: 0 },
    { Z: 2, sym: "He", name: "Helium", cfg: "1s²", N: 2 },
    { Z: 3, sym: "Li", name: "Lithium", cfg: "1s² 2s¹", N: 4 },
    { Z: 4, sym: "Be", name: "Beryllium", cfg: "1s² 2s²", N: 5 },
    { Z: 5, sym: "B", name: "Boron", cfg: "1s² 2s² 2p¹", N: 6 },
    { Z: 6, sym: "C", name: "Carbon", cfg: "1s² 2s² 2p²", N: 6 },
    { Z: 7, sym: "N", name: "Nitrogen", cfg: "1s² 2s² 2p³", N: 7 },
    { Z: 8, sym: "O", name: "Oxygen", cfg: "1s² 2s² 2p⁴", N: 8 },
    { Z: 9, sym: "F", name: "Fluorine", cfg: "1s² 2s² 2p⁵", N: 10 },
    { Z: 10, sym: "Ne", name: "Neon", cfg: "1s² 2s² 2p⁶", N: 10 },
    { Z: 11, sym: "Na", name: "Sodium", cfg: "[Ne] 3s¹", N: 12 },
    { Z: 12, sym: "Mg", name: "Magnesium", cfg: "[Ne] 3s²", N: 12 },
    { Z: 13, sym: "Al", name: "Aluminium", cfg: "[Ne] 3s² 3p¹", N: 14 },
    { Z: 14, sym: "Si", name: "Silicon", cfg: "[Ne] 3s² 3p²", N: 14 },
    { Z: 15, sym: "P", name: "Phosphorus", cfg: "[Ne] 3s² 3p³", N: 16 },
    { Z: 16, sym: "S", name: "Sulfur", cfg: "[Ne] 3s² 3p⁴", N: 16 },
    { Z: 17, sym: "Cl", name: "Chlorine", cfg: "[Ne] 3s² 3p⁵", N: 18 },
    { Z: 18, sym: "Ar", name: "Argon", cfg: "[Ne] 3s² 3p⁶", N: 22 },
    { Z: 19, sym: "K", name: "Potassium", cfg: "[Ar] 4s¹", N: 20 },
    { Z: 20, sym: "Ca", name: "Calcium", cfg: "[Ar] 4s²", N: 20 },
    { Z: 26, sym: "Fe", name: "Iron", cfg: "[Ar] 3d⁶ 4s²", N: 30 },
    { Z: 29, sym: "Cu", name: "Copper", cfg: "[Ar] 3d¹⁰ 4s¹", N: 35 },
  ];

  // 1. ELEMENT GUESSER
  let score = 0, streak = 0, target = null, options = [], answered = false;

  function nextQuestion() {
    target = POOL[Math.floor(Math.random() * POOL.length)];
    const wrong = POOL.filter((e) => e.Z !== target.Z).sort(() => Math.random() - 0.5).slice(0, 3);
    options = [target, ...wrong].sort(() => Math.random() - 0.5);
    answered = false;
  }

  function mountGuesser(container) {
    if (!target) nextQuestion();
    const askConfig = target.Z % 2 === 0;
    container.innerHTML = `
      <div class="subject-header animate-in">
        <div>
          <div class="hero-eyebrow" style="margin-bottom:4px;">Chemistry 1 • Mini Game</div>
          <h2>Element Guesser</h2>
          <p style="color:var(--subtext-0); font-size:13.5px;">Identify the element from its atomic number or electron configuration</p>
        </div>
        <div style="display:flex; gap:10px;">
          <span class="pill-btn">Score: <strong style="color:var(--green);">${score}</strong></span>
          <span class="pill-btn">Streak: <strong style="color:var(--yellow);">${streak}</strong></span>
        </div>
      </div>

      <div class="lab3d-card animate-in" style="padding:28px; text-align:center;">
        <div style="font-size:12px; text-transform:uppercase; letter-spacing:0.12em; color:var(--accent); font-weight:700; margin-bottom:10px;">
          ${askConfig ? "Electron Configuration" : "Atomic Number"}
        </div>
        <div style="font-family:'Cascadia Code',monospace; font-size:36px; font-weight:800; color:var(--text); margin-bottom:24px;">
          ${askConfig ? target.cfg : `Z = ${target.Z}`}
        </div>
        <div class="chem-opts-grid">
          ${options.map((o) => `
            <button class="chem-opt-btn" id="opt_${o.Z}" onclick="window.ChemGames.guess(${o.Z})">
              <strong>${o.sym}</strong>
              <span>${o.name}</span>
            </button>`).join("")}
        </div>
        <div id="guessFeedback" style="margin-top:18px; min-height:24px; font-size:14px;"></div>
        <button class="pill-btn" style="margin-top:12px; background:var(--accent); color:var(--accent-contrast); border-color:var(--accent);" onclick="window.ChemGames.newQ()">Next Element</button>
      </div>
    `;
  }

  // 2. BUILD AN ATOM
  let p = 6, n = 6, e = 6;
  let atomGoal = POOL[5]; // Carbon

  function drawAtomCanvas() {
    const canvas = document.getElementById("buildAtomCanvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const w = canvas.width, h = canvas.height;
    const cx = w / 2, cy = h / 2;
    const cs = getComputedStyle(document.documentElement);
    const accent = cs.getPropertyValue("--accent").trim() || "#ebbcba";
    const teal = cs.getPropertyValue("--teal").trim() || "#9ccfd8";
    const red = cs.getPropertyValue("--red").trim() || "#eb6f92";
    const yellow = cs.getPropertyValue("--yellow").trim() || "#f6c177";
    const surf = cs.getPropertyValue("--surface-2").trim() || "#403d52";

    ctx.clearRect(0, 0, w, h);

    // Electron shells (2, 8, 8)
    const shells = [Math.min(2, e), Math.max(0, Math.min(8, e - 2)), Math.max(0, Math.min(8, e - 10))];
    shells.forEach((cnt, idx) => {
      const r = 48 + idx * 32;
      ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.strokeStyle = surf; ctx.lineWidth = 1.4; ctx.stroke();
      for (let i = 0; i < cnt; i++) {
        const a = (i / cnt) * Math.PI * 2 - Math.PI / 2;
        ctx.beginPath(); ctx.arc(cx + r * Math.cos(a), cy + r * Math.sin(a), 5, 0, Math.PI * 2);
        ctx.fillStyle = teal; ctx.fill();
      }
    });

    // Nucleus protons & neutrons
    const total = p + n;
    for (let i = 0; i < total; i++) {
      const ang = i * 2.39996;
      const rad = Math.min(24, Math.sqrt(i) * 5.2);
      ctx.beginPath(); ctx.arc(cx + rad * Math.cos(ang), cy + rad * Math.sin(ang), 5.5, 0, Math.PI * 2);
      ctx.fillStyle = i < p ? red : yellow;
      ctx.fill();
    }

    if (total === 0) {
      ctx.fillStyle = accent;
      ctx.font = "600 12px 'Cascadia Code', monospace";
      ctx.textAlign = "center";
      ctx.fillText("Add protons!", cx, cy);
    }
  }

  function mountBuilder(container) {
    const found = POOL.find((x) => x.Z === p);
    const charge = p - e;
    const isMatch = p === atomGoal.Z && n === atomGoal.N && e === atomGoal.Z;

    container.innerHTML = `
      <div class="subject-header animate-in">
        <div>
          <div class="hero-eyebrow" style="margin-bottom:4px;">Chemistry 1 • Interactive Builder</div>
          <h2>Build an Atom</h2>
          <p style="color:var(--subtext-0); font-size:13.5px;">Target: <strong style="color:var(--accent);">${atomGoal.name} (${atomGoal.sym})</strong> — neutral atom with Z=${atomGoal.Z}, N=${atomGoal.N}</p>
        </div>
        <button class="pill-btn" onclick="window.ChemGames.randomGoal()">New Target</button>
      </div>

      <div class="lab3d-card animate-in" style="padding:20px;">
        <div class="atom-builder-grid">
          <div style="display:grid; place-items:center; background:var(--bg-crust); border-radius:16px; border:1px solid var(--surface-0); padding:10px;">
            <canvas id="buildAtomCanvas" width="260" height="260"></canvas>
          </div>
          <div style="display:flex; flex-direction:column; gap:14px; justify-content:center;">
            <div class="stat-box" style="text-align:left; padding:14px 16px;">
              <div style="font-size:11px; text-transform:uppercase; color:var(--overlay-0);">Current Atom</div>
              <div style="font-size:22px; font-weight:800; color:${isMatch ? "var(--green)" : "var(--text)"};">
                ${found ? `${found.name} (${found.sym})` : p === 0 ? "Empty" : `Element Z=${p}`}
                ${isMatch ? " ✓ MATCH!" : ""}
              </div>
              <div style="font-size:12.5px; color:var(--subtext-0); font-family:'Cascadia Code',monospace; margin-top:4px;">
                A = ${p + n}  •  Charge = ${charge > 0 ? `+${charge}` : charge}  •  ${Math.abs(n - p) <= 2 || p === 1 ? "Stable" : "Isotope"}
              </div>
            </div>

            <div class="atom-ctrl-row">
              <span style="color:var(--red); font-weight:700;">Protons (p⁺): ${p}</span>
              <div style="display:flex; gap:6px;">
                <button class="icon-btn" onclick="window.ChemGames.adj('p',-1)">−</button>
                <button class="icon-btn primary" onclick="window.ChemGames.adj('p',1)">+</button>
              </div>
            </div>
            <div class="atom-ctrl-row">
              <span style="color:var(--yellow); font-weight:700;">Neutrons (n⁰): ${n}</span>
              <div style="display:flex; gap:6px;">
                <button class="icon-btn" onclick="window.ChemGames.adj('n',-1)">−</button>
                <button class="icon-btn primary" onclick="window.ChemGames.adj('n',1)">+</button>
              </div>
            </div>
            <div class="atom-ctrl-row">
              <span style="color:var(--teal); font-weight:700;">Electrons (e⁻): ${e}</span>
              <div style="display:flex; gap:6px;">
                <button class="icon-btn" onclick="window.ChemGames.adj('e',-1)">−</button>
                <button class="icon-btn primary" onclick="window.ChemGames.adj('e',1)">+</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;
    drawAtomCanvas();
  }

  window.ChemGames = {
    mountGuesser,
    mountBuilder,
    guess(z) {
      if (answered) return;
      answered = true;
      const fb = document.getElementById("guessFeedback");
      const btn = document.getElementById(`opt_${z}`);
      const okBtn = document.getElementById(`opt_${target.Z}`);
      if (z === target.Z) {
        score += 10;
        streak++;
        if (btn) btn.classList.add("correct");
        if (fb) fb.innerHTML = `<span style="color:var(--green); font-weight:700;">Correct! ${target.name} (${target.sym}) • Z=${target.Z} • ${target.cfg}</span>`;
      } else {
        streak = 0;
        if (btn) btn.classList.add("wrong");
        if (okBtn) okBtn.classList.add("correct");
        if (fb) fb.innerHTML = `<span style="color:var(--red);">Not quite — it was <strong>${target.name} (${target.sym})</strong> • ${target.cfg}</span>`;
      }
    },
    newQ() {
      nextQuestion();
      const el = document.getElementById("mainContent");
      if (el) mountGuesser(el);
    },
    adj(kind, delta) {
      if (kind === "p") p = Math.max(0, Math.min(18, p + delta));
      if (kind === "n") n = Math.max(0, Math.min(22, n + delta));
      if (kind === "e") e = Math.max(0, Math.min(18, e + delta));
      const el = document.getElementById("mainContent");
      if (el) mountBuilder(el);
    },
    randomGoal() {
      const sub = POOL.filter((x) => x.Z <= 12);
      atomGoal = sub[Math.floor(Math.random() * sub.length)];
      const el = document.getElementById("mainContent");
      if (el) mountBuilder(el);
    },
  };
})();
