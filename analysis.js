/* ==========================================================================
   1st HNS-RE2SD — Analysis 1 Labs (100% Offline Canvas)
   1. Sequences Lab (u_n plotting, limit line L, convergence table)
   2. Functions & Limits Lab (f(x) plotting + racing x -> ±∞ animation)
   ========================================================================== */

(function () {
  let seqExpr = "(2*n + 1)/(n + 3)";
  let seqN = 35;
  let seqShowTable = true;

  let fnExpr = "sin(x)/x";
  let fnXMin = -10;
  let fnXMax = 10;
  let targetXMin = -10;
  let targetXMax = 10;
  let viewMinY = -2;
  let viewMaxY = 2;
  let infDir = 0; // 0 = idle, 1 = +inf, -1 = -inf
  let infX = 0;
  let infTrail = [];
  let lastFrameTs = 0;
  let rafId = null;

  function makeEvaluator(raw, varName) {
    let s = raw
      .replace(/×/g, "*")
      .replace(/÷/g, "/")
      .replace(/−/g, "-")
      .replace(/π/g, "(Math.PI)")
      .replace(/\^/g, "**")
      .replace(/√\(/g, "Math.sqrt(")
      .replace(/\b(asin|acos|atan|sinh|cosh|tanh|sin|cos|tan|sqrt|exp|ln|log|abs|floor|ceil)\(/g, (_, f) => {
        const m = {
          ln: "Math.log(",
          log: "Math.log10(",
          sin: "Math.sin(",
          cos: "Math.cos(",
          tan: "Math.tan(",
          asin: "Math.asin(",
          acos: "Math.acos(",
          atan: "Math.atan(",
          sinh: "Math.sinh(",
          cosh: "Math.cosh(",
          tanh: "Math.tanh(",
          sqrt: "Math.sqrt(",
          exp: "Math.exp(",
          abs: "Math.abs(",
          floor: "Math.floor(",
          ceil: "Math.ceil(",
        };
        return m[f];
      })
      .replace(/\be\b/g, "(Math.E)");

    const stripped = s.replace(new RegExp(`Math\\.[a-zA-Z0-9]+|\\b${varName}\\b|\\d|\\s|[+\\-*/().,]`, "g"), "");
    if (stripped.length > 0) return null;

    try {
      const fn = new Function(varName, `"use strict"; return (${s});`);
      // sanity probe
      fn(1);
      return fn;
    } catch (_) {
      return null;
    }
  }

  function getTheme() {
    const cs = getComputedStyle(document.documentElement);
    const v = (n, fb) => (cs.getPropertyValue(n).trim() || fb);
    return {
      accent: v("--accent", "#ebbcba"),
      accent2: v("--accent-2", "#c4a7e7"),
      teal: v("--teal", "#9ccfd8"),
      yellow: v("--yellow", "#f6c177"),
      green: v("--green", "#a6e3a1"),
      red: v("--red", "#eb6f92"),
      text: v("--text", "#e0def4"),
      subtext: v("--subtext-0", "#908caa"),
      surface: v("--surface-1", "#312e47"),
    };
  }

  function fmt(num) {
    if (!Number.isFinite(num)) return String(num);
    const a = Math.abs(num);
    if (a !== 0 && (a >= 1e5 || a < 1e-4)) return num.toExponential(3);
    return num.toFixed(4).replace(/\.?0+$/, "");
  }

  // =========================================================================
  // 1. SEQUENCES LAB
  // =========================================================================
  function drawSequences() {
    const canvas = document.getElementById("seqCanvas");
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    canvas.width = Math.round(rect.width * dpr);
    canvas.height = Math.round(rect.height * dpr);
    const ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const w = rect.width, h = rect.height;
    const c = getTheme();

    ctx.clearRect(0, 0, w, h);
    const fn = makeEvaluator(seqExpr, "n");
    const errEl = document.getElementById("seqErr");
    if (!fn) {
      if (errEl) errEl.textContent = "Invalid expression. Use variable n (e.g. (2*n+1)/(n+3), sin(n)/n, (1+1/n)^n).";
      return;
    }
    if (errEl) errEl.textContent = "";

    const pts = [];
    let minY = Infinity, maxY = -Infinity;
    for (let n = 1; n <= seqN; n++) {
      let y = NaN;
      try { y = fn(n); } catch (_) {}
      if (typeof y === "number" && Number.isFinite(y)) {
        pts.push({ n, y });
        minY = Math.min(minY, y);
        maxY = Math.max(maxY, y);
      }
    }
    if (!pts.length) return;

    if (Math.abs(maxY - minY) < 0.01) { minY -= 1; maxY += 1; }
    const padY = (maxY - minY) * 0.16;
    minY -= padY; maxY += padY;
    if (minY > 0 && minY < maxY * 0.4) minY = 0;

    const padL = 54, padR = 24, padT = 26, padB = 38;
    const toX = (n) => padL + ((n - 1) / Math.max(1, seqN - 1)) * (w - padL - padR);
    const toY = (y) => h - padB - ((y - minY) / (maxY - minY)) * (h - padT - padB);

    // Grid
    ctx.strokeStyle = c.surface;
    ctx.lineWidth = 1;
    ctx.font = "500 10.5px 'Cascadia Code', monospace";
    ctx.fillStyle = c.subtext;
    for (let i = 0; i <= 4; i++) {
      const yv = minY + ((maxY - minY) * i) / 4;
      const sy = toY(yv);
      ctx.globalAlpha = 0.45;
      ctx.beginPath(); ctx.moveTo(padL, sy); ctx.lineTo(w - padR, sy); ctx.stroke();
      ctx.globalAlpha = 0.85;
      ctx.fillText(fmt(yv), 6, sy + 4);
    }
    ctx.globalAlpha = 1;

    // Zero line
    if (minY <= 0 && maxY >= 0) {
      ctx.strokeStyle = c.subtext;
      ctx.lineWidth = 1.4;
      const zy = toY(0);
      ctx.beginPath(); ctx.moveTo(padL, zy); ctx.lineTo(w - padR, zy); ctx.stroke();
    }

    // Estimated limit line from tail
    const last = pts[pts.length - 1];
    const prev = pts[Math.max(0, pts.length - 4)];
    const looksConvergent = Math.abs(last.y - prev.y) < Math.max(0.05, (maxY - minY) * 0.04);
    const limEl = document.getElementById("seqLimitReadout");
    if (looksConvergent) {
      ctx.save();
      ctx.setLineDash([6, 5]);
      ctx.strokeStyle = c.green;
      ctx.lineWidth = 1.8;
      const ly = toY(last.y);
      ctx.beginPath(); ctx.moveTo(padL, ly); ctx.lineTo(w - padR, ly); ctx.stroke();
      ctx.restore();
      ctx.fillStyle = c.green;
      ctx.fillText(`L ≈ ${fmt(last.y)}`, w - padR - 86, ly - 8);
      if (limEl) limEl.textContent = `u_${last.n} = ${fmt(last.y)}  (approaches ≈ ${fmt(last.y)})`;
    } else if (limEl) {
      limEl.textContent = `u_${last.n} = ${fmt(last.y)}  (diverging / oscillating)`;
    }

    // Stems & dots
    for (const p of pts) {
      const sx = toX(p.n), sy = toY(p.y);
      const base = minY <= 0 && maxY >= 0 ? toY(0) : h - padB;
      ctx.strokeStyle = c.teal;
      ctx.globalAlpha = 0.25;
      ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(sx, base); ctx.lineTo(sx, sy); ctx.stroke();
      ctx.globalAlpha = 1;

      ctx.beginPath();
      ctx.arc(sx, sy, 4.2, 0, Math.PI * 2);
      ctx.fillStyle = c.accent;
      ctx.fill();
    }

    // X labels
    ctx.fillStyle = c.subtext;
    ctx.fillText("n=1", padL - 6, h - 14);
    ctx.fillText(`n=${Math.round(seqN / 2)}`, toX(Math.round(seqN / 2)) - 12, h - 14);
    ctx.fillText(`n=${seqN}`, w - padR - 28, h - 14);

    // Table
    const tbl = document.getElementById("seqTable");
    if (tbl && seqShowTable) {
      const sample = pts.filter((_, i) => i < 6 || i >= pts.length - 6 || i % Math.max(1, Math.floor(pts.length / 8)) === 0);
      tbl.innerHTML = sample.slice(0, 14).map((p) => `<span class="ana-chip"><strong>n=${p.n}:</strong> ${fmt(p.y)}</span>`).join("");
    }
  }

  function mountSequences(container) {
    container.innerHTML = `
      <div class="subject-header animate-in">
        <div>
          <div class="hero-eyebrow" style="margin-bottom:4px;">Analysis 1 • Chapter 2</div>
          <h2>Sequences Explorer (uₙ)</h2>
          <p style="color:var(--subtext-0); font-size:13.5px;">Plot real sequences term by term and inspect convergence towards the limit L</p>
        </div>
      </div>

      <div class="lab3d-card animate-in">
        <div class="ana-toolbar">
          <label style="font-family:'Cascadia Code',monospace; color:var(--accent); font-weight:700;">u(n) =</label>
          <input id="seqInput" class="ana-input" type="text" value="${seqExpr}" placeholder="(1+1/n)^n" />
          <button class="pill-btn" style="background:var(--accent); color:var(--accent-contrast); border-color:var(--accent);" onclick="window.AnalysisLab.applySeq()">Plot</button>
          <label style="font-size:12px; color:var(--subtext-1); display:inline-flex; align-items:center; gap:8px;">
            N=<strong id="seqNVal">${seqN}</strong>
            <input type="range" min="10" max="100" value="${seqN}" oninput="window.AnalysisLab.setSeqN(this.value)" style="accent-color:var(--accent);" />
          </label>
        </div>
        <div id="seqErr" style="padding:0 18px 8px; font-size:12px; color:var(--red);"></div>
        <div class="lab3d-stage" style="height:370px; cursor:default;">
          <canvas id="seqCanvas" style="width:100%; height:100%; display:block;"></canvas>
          <div class="lab3d-hud">
            <span class="lab3d-chip">n ∈ ℕ*</span>
            <span class="lab3d-formula" id="seqLimitReadout">—</span>
          </div>
        </div>
        <div class="ana-presets">
          <button class="icon-btn" onclick="window.AnalysisLab.presetSeq('(1+1/n)^n')">(1+1/n)ⁿ → e</button>
          <button class="icon-btn" onclick="window.AnalysisLab.presetSeq('(2*n+1)/(n+3)')">(2n+1)/(n+3) → 2</button>
          <button class="icon-btn" onclick="window.AnalysisLab.presetSeq('sin(n)/n')">sin(n)/n → 0</button>
          <button class="icon-btn" onclick="window.AnalysisLab.presetSeq('((-0.8)^n)')">(-0.8)ⁿ → 0</button>
          <button class="icon-btn" onclick="window.AnalysisLab.presetSeq('n^(1/n)')">ⁿ√n → 1</button>
          <button class="icon-btn" onclick="window.AnalysisLab.presetSeq('1 + (-1)^n')">Oscillating</button>
        </div>
        <div id="seqTable" class="ana-table"></div>
      </div>
    `;
    document.getElementById("seqInput").addEventListener("keydown", (e) => {
      if (e.key === "Enter") window.AnalysisLab.applySeq();
    });
    drawSequences();
  }

  // =========================================================================
  // 2. FUNCTIONS & INFINITY LAB
  // =========================================================================
  function drawFunctions() {
    const canvas = document.getElementById("fnCanvas");
    if (!canvas) { rafId = null; return; }
    const rect = canvas.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    if (canvas.width !== Math.round(rect.width * dpr) || canvas.height !== Math.round(rect.height * dpr)) {
      canvas.width = Math.round(rect.width * dpr);
      canvas.height = Math.round(rect.height * dpr);
    }
    const ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const w = rect.width, h = rect.height;
    const c = getTheme();

    ctx.clearRect(0, 0, w, h);
    const fn = makeEvaluator(fnExpr, "x");
    const errEl = document.getElementById("fnErr");
    if (!fn) {
      if (errEl) errEl.textContent = "Invalid expression. Use variable x (e.g. sin(x)/x, (2*x+1)/(x+1), atan(x), 1/x).";
      return;
    }
    if (errEl) errEl.textContent = "";

    // Smooth, jitter-free racing point towards +∞ or -∞
    const now = performance.now();
    const dt = lastFrameTs ? Math.min(0.05, (now - lastFrameTs) / 1000) : 0.016;
    lastFrameTs = now;

    if (infDir !== 0) {
      // Smooth logarithmic acceleration so the point glides steadily without shaking
      const speed = 1.6 + Math.abs(infX) * 0.48;
      infX += infDir * speed * dt;

      // Gently pull the target camera window ahead of the moving point
      if (infDir === 1 && infX > targetXMax * 0.72) {
        targetXMax = infX * 1.45;
        targetXMin = Math.min(-2, -targetXMax * 0.08);
      } else if (infDir === -1 && infX < targetXMin * 0.72) {
        targetXMin = infX * 1.45;
        targetXMax = Math.max(2, -targetXMin * 0.08);
      }

      // Exponentially damp camera bounds so axes never jump or vibrate
      const camLerp = 1 - Math.exp(-5.0 * dt);
      fnXMin += (targetXMin - fnXMin) * camLerp;
      fnXMax += (targetXMax - fnXMax) * camLerp;

      if (Math.abs(infX) > 1e5) {
        infX = infDir * 1;
        targetXMin = -10;
        targetXMax = 10;
        fnXMin = -10;
        fnXMax = 10;
        infTrail = [];
      }

      let curY = NaN;
      try { curY = fn(infX); } catch (_) {}
      if (Number.isFinite(curY)) {
        infTrail.push({ x: infX, y: curY });
        if (infTrail.length > 28) infTrail.shift();
      }
    }

    // Sample curve across current window
    const samples = 240;
    const pts = [];
    let rawMinY = Infinity, rawMaxY = -Infinity;
    for (let i = 0; i <= samples; i++) {
      const x = fnXMin + ((fnXMax - fnXMin) * i) / samples;
      let y = NaN;
      try { y = fn(x); } catch (_) {}
      if (typeof y === "number" && Number.isFinite(y) && Math.abs(y) < 1e4) {
        pts.push({ x, y });
        rawMinY = Math.min(rawMinY, y);
        rawMaxY = Math.max(rawMaxY, y);
      } else {
        pts.push({ x, y: NaN });
      }
    }
    if (!Number.isFinite(rawMinY)) { rawMinY = -5; rawMaxY = 5; }
    if (rawMaxY - rawMinY > 40) {
      rawMinY = Math.max(rawMinY, -10);
      rawMaxY = Math.min(rawMaxY, 10);
    }
    if (Math.abs(rawMaxY - rawMinY) < 0.05) { rawMinY -= 1; rawMaxY += 1; }
    const padY = (rawMaxY - rawMinY) * 0.2;
    const targetMinY = rawMinY - padY;
    const targetMaxY = rawMaxY + padY;

    if (infDir !== 0) {
      const yLerp = 1 - Math.exp(-3.2 * dt);
      viewMinY += (targetMinY - viewMinY) * yLerp;
      viewMaxY += (targetMaxY - viewMaxY) * yLerp;
    } else {
      viewMinY = targetMinY;
      viewMaxY = targetMaxY;
    }
    const minY = viewMinY;
    const maxY = viewMaxY;

    const padL = 54, padR = 24, padT = 30, padB = 36;
    const toX = (x) => padL + ((x - fnXMin) / (fnXMax - fnXMin)) * (w - padL - padR);
    const toY = (y) => h - padB - ((y - minY) / (maxY - minY)) * (h - padT - padB);

    // Subtle grid
    ctx.strokeStyle = c.surface;
    ctx.lineWidth = 1;
    ctx.font = "500 10.5px 'Cascadia Code', monospace";
    ctx.fillStyle = c.subtext;
    for (let i = 0; i <= 4; i++) {
      const yv = minY + ((maxY - minY) * i) / 4;
      const sy = toY(yv);
      ctx.globalAlpha = 0.4;
      ctx.beginPath(); ctx.moveTo(padL, sy); ctx.lineTo(w - padR, sy); ctx.stroke();
      ctx.globalAlpha = 0.85;
      ctx.fillText(fmt(yv), 6, sy + 4);

      const xv = fnXMin + ((fnXMax - fnXMin) * i) / 4;
      const sx = toX(xv);
      ctx.globalAlpha = 0.4;
      ctx.beginPath(); ctx.moveTo(sx, padT); ctx.lineTo(sx, h - padB); ctx.stroke();
      ctx.globalAlpha = 0.85;
      ctx.fillText(fmt(xv), sx - 12, h - 14);
    }
    ctx.globalAlpha = 1;

    // Axes
    ctx.strokeStyle = c.subtext;
    ctx.lineWidth = 1.5;
    if (minY <= 0 && maxY >= 0) {
      const zy = toY(0);
      ctx.beginPath(); ctx.moveTo(padL, zy); ctx.lineTo(w - padR, zy); ctx.stroke();
    }
    if (fnXMin <= 0 && fnXMax >= 0) {
      const zx = toX(0);
      ctx.beginPath(); ctx.moveTo(zx, padT); ctx.lineTo(zx, h - padB); ctx.stroke();
    }

    // Curve
    ctx.strokeStyle = c.teal;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    let penDown = false;
    let prevSy = null;
    for (const p of pts) {
      if (!Number.isFinite(p.y)) { penDown = false; prevSy = null; continue; }
      const sx = toX(p.x);
      const sy = toY(p.y);
      if (prevSy !== null && Math.abs(sy - prevSy) > h * 0.65) penDown = false;
      if (!penDown) { ctx.moveTo(sx, sy); penDown = true; }
      else ctx.lineTo(sx, sy);
      prevSy = sy;
    }
    ctx.stroke();

    // Racing infinity point & glowing trail
    if (infDir !== 0 && infTrail.length) {
      for (let i = 0; i < infTrail.length; i++) {
        const tp = infTrail[i];
        const sx = toX(tp.x);
        const sy = Math.max(padT, Math.min(h - padB, toY(tp.y)));
        const ratio = (i + 1) / infTrail.length;
        ctx.beginPath();
        ctx.arc(sx, sy, 2.5 + ratio * 5.5, 0, Math.PI * 2);
        ctx.fillStyle = c.accent;
        ctx.globalAlpha = ratio * 0.6;
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      const head = infTrail[infTrail.length - 1];
      const hx = toX(head.x);
      const hy = Math.max(padT, Math.min(h - padB, toY(head.y)));

      const glow = ctx.createRadialGradient(hx, hy, 2, hx, hy, 26);
      glow.addColorStop(0, c.yellow);
      glow.addColorStop(0.5, c.accent);
      glow.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = glow;
      ctx.beginPath(); ctx.arc(hx, hy, 26, 0, Math.PI * 2); ctx.fill();

      ctx.beginPath(); ctx.arc(hx, hy, 6.5, 0, Math.PI * 2);
      ctx.fillStyle = c.yellow; ctx.fill();
      ctx.strokeStyle = c.text; ctx.lineWidth = 1.6; ctx.stroke();

      const hud = document.getElementById("fnInfReadout");
      if (hud) {
        hud.textContent = `x → ${infDir > 0 ? "+∞" : "−∞"}  |  x = ${fmt(head.x)}  •  f(x) = ${fmt(head.y)}`;
      }
    } else {
      const hud = document.getElementById("fnInfReadout");
      if (hud) hud.textContent = `x ∈ [${fmt(fnXMin)}, ${fmt(fnXMax)}]`;
    }

    if (infDir !== 0) {
      rafId = requestAnimationFrame(drawFunctions);
    } else {
      rafId = null;
    }
  }

  function mountFunctions(container) {
    container.innerHTML = `
      <div class="subject-header animate-in">
        <div>
          <div class="hero-eyebrow" style="margin-bottom:4px;">Analysis 1 • Chapter 3</div>
          <h2>Functions & Limits Lab (x → ±∞)</h2>
          <p style="color:var(--subtext-0); font-size:13.5px;">Plot any real function f(x) and launch the animated point racing rapidly to +∞ or −∞</p>
        </div>
        <div style="display:flex; gap:8px; flex-wrap:wrap;">
          <button class="pill-btn" style="background:var(--accent); color:var(--accent-contrast); border-color:var(--accent);" onclick="window.AnalysisLab.startInf(1)">Race x → +∞</button>
          <button class="pill-btn" style="border-color:var(--accent-2);" onclick="window.AnalysisLab.startInf(-1)">Race x → −∞</button>
          <button class="pill-btn" onclick="window.AnalysisLab.stopInf()">Stop / Reset</button>
        </div>
      </div>

      <div class="lab3d-card animate-in">
        <div class="ana-toolbar">
          <label style="font-family:'Cascadia Code',monospace; color:var(--teal); font-weight:700;">f(x) =</label>
          <input id="fnInput" class="ana-input" type="text" value="${fnExpr}" placeholder="sin(x)/x" />
          <button class="pill-btn" onclick="window.AnalysisLab.applyFn()">Plot</button>
        </div>
        <div id="fnErr" style="padding:0 18px 8px; font-size:12px; color:var(--red);"></div>
        <div class="lab3d-stage" style="height:400px; cursor:default;">
          <canvas id="fnCanvas" style="width:100%; height:100%; display:block;"></canvas>
          <div class="lab3d-hud">
            <span class="lab3d-chip">f : ℝ → ℝ</span>
            <span class="lab3d-formula" id="fnInfReadout">x ∈ [-10, 10]</span>
          </div>
        </div>
        <div class="ana-presets">
          <button class="icon-btn" onclick="window.AnalysisLab.presetFn('sin(x)/x')">sin(x)/x → 0</button>
          <button class="icon-btn" onclick="window.AnalysisLab.presetFn('(2*x+1)/(x+1)')">(2x+1)/(x+1) → 2</button>
          <button class="icon-btn" onclick="window.AnalysisLab.presetFn('atan(x)')">arctan(x) → ±π/2</button>
          <button class="icon-btn" onclick="window.AnalysisLab.presetFn('1/x')">1/x → 0</button>
          <button class="icon-btn" onclick="window.AnalysisLab.presetFn('exp(-x/3)*sin(x*2)')">e⁻ˣ/³ sin(2x) → 0</button>
          <button class="icon-btn" onclick="window.AnalysisLab.presetFn('x^2/20')">x²/20 → +∞</button>
        </div>
      </div>
    `;
    document.getElementById("fnInput").addEventListener("keydown", (e) => {
      if (e.key === "Enter") window.AnalysisLab.applyFn();
    });
    drawFunctions();
  }

  function unmount() {
    infDir = 0;
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  window.AnalysisLab = {
    mountSequences,
    mountFunctions,
    unmount,
    applySeq() {
      const inp = document.getElementById("seqInput");
      if (inp) seqExpr = inp.value.trim();
      drawSequences();
    },
    setSeqN(v) {
      seqN = Number(v);
      const lbl = document.getElementById("seqNVal");
      if (lbl) lbl.textContent = String(seqN);
      drawSequences();
    },
    presetSeq(expr) {
      seqExpr = expr;
      const inp = document.getElementById("seqInput");
      if (inp) inp.value = expr;
      drawSequences();
    },
    applyFn() {
      const inp = document.getElementById("fnInput");
      if (inp) fnExpr = inp.value.trim();
      infDir = 0;
      fnXMin = -10; fnXMax = 10;
      targetXMin = -10; targetXMax = 10;
      infTrail = [];
      lastFrameTs = 0;
      drawFunctions();
    },
    presetFn(expr) {
      fnExpr = expr;
      const inp = document.getElementById("fnInput");
      if (inp) inp.value = expr;
      this.applyFn();
    },
    startInf(dir) {
      infDir = dir;
      infX = dir * 0.5;
      fnXMin = -10; fnXMax = 10;
      targetXMin = -10; targetXMax = 10;
      infTrail = [];
      lastFrameTs = 0;
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(drawFunctions);
    },
    stopInf() {
      unmount();
      fnXMin = -10; fnXMax = 10;
      targetXMin = -10; targetXMax = 10;
      infTrail = [];
      lastFrameTs = 0;
      drawFunctions();
    },
  };
})();
