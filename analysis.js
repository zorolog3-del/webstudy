/* ==========================================================================
   1st HNS-RE2SD — Upgraded Analysis 1 Labs (KaTeX LaTeX + Full Parser)
   1. Sequences Lab: u_n + optional v_n, live LaTeX, monotonicity detector,
      hover tooltip, N up to 150, optional Cobweb recurrence mode u_{n+1}=f(u_n)
   2. Functions & Limits Lab: f(x) + optional g(x), live LaTeX, f'(x) overlay,
      zoom/pan, hover crosshair, smooth zero-jitter Race x -> ±∞ animation
   ========================================================================== */

(function () {
  let seqExpr = "(2*n + 1)/(n + 3)";
  let seqExpr2 = "";
  let seqN = 45;
  let seqMode = "explicit"; // "explicit" | "cobweb"
  let cobwebU0 = 0.5;
  let seqPtsCache = [];

  let fnExpr = "sin(x)/x";
  let fnExpr2 = "";
  let showDeriv = false;
  let fnXMin = -10, fnXMax = 10;
  let targetXMin = -10, targetXMax = 10;
  let viewMinY = -2, viewMaxY = 2;
  let infDir = 0;
  let infX = 0;
  let infTrail = [];
  let lastFrameTs = 0;
  let hoverX = null;
  let rafId = null;

  function fact(k) {
    if (k < 0 || !Number.isFinite(k) || Math.floor(k) !== k) return NaN;
    if (k > 170) return Infinity;
    let r = 1;
    for (let i = 2; i <= k; i++) r *= i;
    return r;
  }

  function makeEvaluator(raw, varName) {
    if (!raw || !raw.trim()) return null;
    let s = raw.trim()
      .replace(/×/g, "*")
      .replace(/÷/g, "/")
      .replace(/−/g, "-")
      .replace(/π/g, "(Math.PI)")
      .replace(/\bpi\b/gi, "(Math.PI)")
      .replace(/\bsh\(/g, "sinh(")
      .replace(/\bch\(/g, "cosh(")
      .replace(/\bth\(/g, "tanh(")
      .replace(/\^/g, "**")
      .replace(/√\(/g, "sqrt(")
      .replace(/(\d+(?:\.\d+)?|\))\s*!/g, "fact($1)")
      // Implicit multiplication: 2x, 3n, 2(x+1), x(x+1), )(
      .replace(/(\d)\s*([a-zA-Z(])/g, "$1*$2")
      .replace(/\)\s*([a-zA-Z0-9(])/g, ")*$1")
      .replace(new RegExp(`\\b${varName}\\s*\\(`, "g"), `${varName}*(`);

    // Protect known function names before checking remaining tokens
    const fnMap = {
      asin: "__asin", acos: "__acos", atan: "__atan",
      sinh: "Math.sinh", cosh: "Math.cosh", tanh: "Math.tanh",
      sin: "Math.sin", cos: "Math.cos", tan: "Math.tan",
      sec: "__sec", csc: "__csc", cot: "__cot",
      log2: "Math.log2", log: "Math.log10", ln: "Math.log",
      sqrt: "Math.sqrt", cbrt: "Math.cbrt", exp: "Math.exp",
      abs: "Math.abs", floor: "Math.floor", ceil: "Math.ceil",
      sgn: "Math.sign", fact: "__fact",
    };

    s = s.replace(/\b(asin|acos|atan|sinh|cosh|tanh|sin|cos|tan|sec|csc|cot|log2|log|ln|sqrt|cbrt|exp|abs|floor|ceil|sgn|fact)\s*\(/g, (_, fn) => fnMap[fn] + "(");
    s = s.replace(/\be\b/g, "(Math.E)");

    const stripped = s.replace(new RegExp(`Math\\.[a-zA-Z0-9]+|__[a-z]+|\\b${varName}\\b|\\d|\\s|[+\\-*/().,]`, "g"), "");
    if (stripped.length > 0) return null;

    try {
      const compiled = new Function(
        varName, "__asin", "__acos", "__atan", "__sec", "__csc", "__cot", "__fact",
        `"use strict"; return (${s});`
      );
      const wrapper = (val) => compiled(
        val,
        Math.asin, Math.acos, Math.atan,
        (x) => 1 / Math.cos(x),
        (x) => 1 / Math.sin(x),
        (x) => Math.cos(x) / Math.sin(x),
        fact
      );
      wrapper(1.3);
      return wrapper;
    } catch (_) {
      return null;
    }
  }

  // Convert plain math input into clean LaTeX for live KaTeX preview
  function toLatex(raw) {
    if (!raw || !raw.trim()) return "";
    let s = raw.trim()
      .replace(/×/g, " \\cdot ")
      .replace(/\*/g, " \\cdot ")
      .replace(/\bpi\b/gi, "\\pi ")
      .replace(/π/g, "\\pi ")
      .replace(/\bsqrt\(([^)]+)\)/g, "\\sqrt{$1}")
      .replace(/√\(([^)]+)\)/g, "\\sqrt{$1}")
      .replace(/\bcbrt\(([^)]+)\)/g, "\\sqrt[3]{$1}")
      .replace(/\b(sin|cos|tan|ln|log|exp|sinh|cosh|tanh)\b/g, "\\$1")
      .replace(/\basin\b/g, "\\arcsin")
      .replace(/\bacos\b/g, "\\arccos")
      .replace(/\batan\b/g, "\\arctan")
      .replace(/\bsh\b/g, "\\sinh")
      .replace(/\bch\b/g, "\\cosh")
      .replace(/\bth\b/g, "\\tanh")
      .replace(/\babs\(([^)]+)\)/g, "\\left|$1\\right|")
      .replace(/\(([^()]+)\)\s*\/\s*\(([^()]+)\)/g, "\\frac{$1}{$2}")
      .replace(/([a-zA-Z0-9\\]+)\s*\/\s*([a-zA-Z0-9\\]+)/g, "\\frac{$1}{$2}")
      .replace(/\^\(([^)]+)\)/g, "^{$1}")
      .replace(/\^([a-zA-Z0-9\-]+)/g, "^{$1}");
    return s;
  }

  function updatePreview(id, lhs, expr) {
    const el = document.getElementById(id);
    if (!el) return;
    if (!expr.trim()) { el.innerHTML = ""; return; }
    el.innerHTML = `<span class="latex-preview-lbl">LaTeX</span> <span>$$${lhs} = ${toLatex(expr)}$$</span>`;
    if (window.renderMath) window.renderMath(el);
  }

  function getTheme() {
    const cs = getComputedStyle(document.documentElement);
    const v = (n, fb) => cs.getPropertyValue(n).trim() || fb;
    return {
      accent: v("--accent", "#e8c07d"),
      accent2: v("--accent-2", "#d64550"),
      teal: v("--teal", "#6ba58e"),
      yellow: v("--yellow", "#e8c07d"),
      green: v("--green", "#6ea884"),
      red: v("--red", "#d64550"),
      text: v("--text", "#efe7d6"),
      subtext: v("--subtext-0", "#9f9888"),
      surface: v("--surface-1", "#2a3448"),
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
  function detectBehavior(pts) {
    if (pts.length < 4) return "Insufficient terms";
    let inc = 0, dec = 0, alt = 0;
    for (let i = 1; i < pts.length; i++) {
      const diff = pts[i].y - pts[i - 1].y;
      if (diff > 1e-6) inc++;
      else if (diff < -1e-6) dec++;
      if (pts[i].y * pts[i - 1].y < 0) alt++;
    }
    const last = pts[pts.length - 1].y;
    const prev = pts[pts.length - 4].y;
    const conv = Math.abs(last - prev) < 0.08;
    const parts = [];
    if (inc > 0 && dec === 0) parts.push("Increasing");
    else if (dec > 0 && inc === 0) parts.push("Decreasing");
    else if (alt > pts.length * 0.6) parts.push("Alternating");
    else parts.push("Oscillating");
    parts.push(conv ? `Converges ≈ ${fmt(last)}` : "Diverging / Slow");
    return parts.join(" • ");
  }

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

    const errEl = document.getElementById("seqErr");
    const statusEl = document.getElementById("seqLimitReadout");

    if (seqMode === "cobweb") {
      // Cobweb diagram for recurrence u_{n+1} = f(u_n)
      const f = makeEvaluator(seqExpr, "x") || makeEvaluator(seqExpr, "n");
      if (!f) { if (errEl) errEl.textContent = "Use x or n for recurrence f(u_n), e.g. cos(x) or sqrt(2+x)."; return; }
      if (errEl) errEl.textContent = "";

      const terms = [cobwebU0];
      for (let i = 0; i < Math.min(40, seqN); i++) {
        const nxt = f(terms[terms.length - 1]);
        if (!Number.isFinite(nxt) || Math.abs(nxt) > 1e4) break;
        terms.push(nxt);
      }

      let minV = Math.min(...terms, 0), maxV = Math.max(...terms, 2);
      const pad = Math.max(0.5, (maxV - minV) * 0.18);
      minV -= pad; maxV += pad;
      const pL = 50, pR = 24, pT = 26, pB = 34;
      const toX = (v) => pL + ((v - minV) / (maxV - minV)) * (w - pL - pR);
      const toY = (v) => h - pB - ((v - minV) / (maxV - minV)) * (h - pT - pB);

      // y = x diagonal
      ctx.save();
      ctx.setLineDash([5, 5]);
      ctx.strokeStyle = c.subtext;
      ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(toX(minV), toY(minV)); ctx.lineTo(toX(maxV), toY(maxV)); ctx.stroke();
      ctx.restore();

      // y = f(x)
      ctx.strokeStyle = c.teal;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      let down = false;
      for (let i = 0; i <= 200; i++) {
        const x = minV + ((maxV - minV) * i) / 200;
        const y = f(x);
        if (!Number.isFinite(y) || y < minV - 5 || y > maxV + 5) { down = false; continue; }
        if (!down) { ctx.moveTo(toX(x), toY(y)); down = true; }
        else ctx.lineTo(toX(x), toY(y));
      }
      ctx.stroke();

      // Cobweb staircase
      ctx.strokeStyle = c.accent;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(toX(terms[0]), toY(0));
      for (let i = 0; i < terms.length - 1; i++) {
        ctx.lineTo(toX(terms[i]), toY(terms[i + 1]));
        ctx.lineTo(toX(terms[i + 1]), toY(terms[i + 1]));
      }
      ctx.stroke();

      const last = terms[terms.length - 1];
      if (statusEl) statusEl.textContent = `Cobweb: u₀=${fmt(cobwebU0)} → u_${terms.length - 1}=${fmt(last)}`;
      const tbl = document.getElementById("seqTable");
      if (tbl) tbl.innerHTML = terms.slice(0, 12).map((v, i) => `<span class="ana-chip"><strong>u<sub>${i}</sub>=</strong> ${fmt(v)}</span>`).join("");
      return;
    }

    const fn = makeEvaluator(seqExpr, "n");
    const fn2 = seqExpr2.trim() ? makeEvaluator(seqExpr2, "n") : null;
    if (!fn) {
      if (errEl) errEl.textContent = "Invalid expression. Examples: (2n+1)/(n+3), (1+1/n)^n, sin(n)/n, (n!)/(n^n).";
      return;
    }
    if (errEl) errEl.textContent = "";

    const pts = [], pts2 = [];
    let minY = Infinity, maxY = -Infinity;
    for (let n = 1; n <= seqN; n++) {
      let y = NaN; try { y = fn(n); } catch (_) {}
      if (typeof y === "number" && Number.isFinite(y) && Math.abs(y) < 1e6) {
        pts.push({ n, y }); minY = Math.min(minY, y); maxY = Math.max(maxY, y);
      }
      if (fn2) {
        let y2 = NaN; try { y2 = fn2(n); } catch (_) {}
        if (typeof y2 === "number" && Number.isFinite(y2) && Math.abs(y2) < 1e6) {
          pts2.push({ n, y: y2 }); minY = Math.min(minY, y2); maxY = Math.max(maxY, y2);
        }
      }
    }
    seqPtsCache = pts;
    if (!pts.length) return;
    if (Math.abs(maxY - minY) < 0.01) { minY -= 1; maxY += 1; }
    const padY = (maxY - minY) * 0.16;
    minY -= padY; maxY += padY;
    if (minY > 0 && minY < maxY * 0.35) minY = 0;

    const pL = 56, pR = 24, pT = 28, pB = 38;
    const toX = (n) => pL + ((n - 1) / Math.max(1, seqN - 1)) * (w - pL - pR);
    const toY = (y) => h - pB - ((y - minY) / (maxY - minY)) * (h - pT - pB);

    ctx.strokeStyle = c.surface; ctx.lineWidth = 1;
    ctx.font = "500 10.5px 'Cascadia Code', monospace"; ctx.fillStyle = c.subtext;
    for (let i = 0; i <= 4; i++) {
      const yv = minY + ((maxY - minY) * i) / 4;
      const sy = toY(yv);
      ctx.globalAlpha = 0.42; ctx.beginPath(); ctx.moveTo(pL, sy); ctx.lineTo(w - pR, sy); ctx.stroke();
      ctx.globalAlpha = 0.85; ctx.fillText(fmt(yv), 6, sy + 4);
    }
    ctx.globalAlpha = 1;

    if (minY <= 0 && maxY >= 0) {
      ctx.strokeStyle = c.subtext; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(pL, toY(0)); ctx.lineTo(w - pR, toY(0)); ctx.stroke();
    }

    if (statusEl) statusEl.textContent = detectBehavior(pts);

    // Optional second sequence v_n
    if (pts2.length) {
      ctx.strokeStyle = c.teal; ctx.lineWidth = 1.6;
      ctx.beginPath();
      pts2.forEach((p, i) => (i === 0 ? ctx.moveTo(toX(p.n), toY(p.y)) : ctx.lineTo(toX(p.n), toY(p.y))));
      ctx.stroke();
      pts2.forEach((p) => { ctx.beginPath(); ctx.arc(toX(p.n), toY(p.y), 3.3, 0, Math.PI * 2); ctx.fillStyle = c.teal; ctx.fill(); });
    }

    // Primary sequence u_n
    const base = minY <= 0 && maxY >= 0 ? toY(0) : h - pB;
    pts.forEach((p) => {
      const sx = toX(p.n), sy = toY(p.y);
      ctx.strokeStyle = c.accent; ctx.globalAlpha = 0.22; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(sx, base); ctx.lineTo(sx, sy); ctx.stroke();
      ctx.globalAlpha = 1;
      ctx.beginPath(); ctx.arc(sx, sy, 4, 0, Math.PI * 2); ctx.fillStyle = c.accent; ctx.fill();
    });

    ctx.fillStyle = c.subtext;
    ctx.fillText("n=1", pL - 6, h - 14);
    ctx.fillText(`n=${Math.round(seqN / 2)}`, toX(Math.round(seqN / 2)) - 12, h - 14);
    ctx.fillText(`n=${seqN}`, w - pR - 30, h - 14);

    const tbl = document.getElementById("seqTable");
    if (tbl) {
      const sample = pts.filter((_, i) => i < 5 || i >= pts.length - 5 || i % Math.max(1, Math.floor(pts.length / 8)) === 0);
      tbl.innerHTML = sample.slice(0, 14).map((p) => `<span class="ana-chip"><strong>n=${p.n}:</strong> ${fmt(p.y)}</span>`).join("");
    }
  }

  function mountSequences(container) {
    container.innerHTML = `
      <div class="subject-header animate-in">
        <div>
          <div class="hero-eyebrow" style="margin-bottom:4px;">Analysis 1 • Chapter 2</div>
          <h2>Sequences Explorer</h2>
          <p style="color:var(--subtext-0); font-size:13.5px;">Explicit $u_n$, compare $v_n$, live LaTeX preview, monotonicity detection, or switch to Cobweb recurrence</p>
        </div>
        <div style="display:flex; gap:8px;">
          <button class="tab-btn ${seqMode === "explicit" ? "active" : ""}" onclick="window.AnalysisLab.setSeqMode('explicit')">Explicit $u_n$</button>
          <button class="tab-btn ${seqMode === "cobweb" ? "active" : ""}" onclick="window.AnalysisLab.setSeqMode('cobweb')">Cobweb $u_{n+1}=f(u_n)$</button>
        </div>
      </div>

      <div class="lab3d-card animate-in">
        <div class="ana-toolbar">
          <label style="color:var(--accent); font-weight:700;">${seqMode === "cobweb" ? "$f(x)=$" : "$u_n=$"}</label>
          <input id="seqInput" class="ana-input" type="text" value="${seqExpr}" placeholder="(2n+1)/(n+3)" />
          ${seqMode === "explicit"
            ? `<input id="seqInput2" class="ana-input" style="max-width:200px;" type="text" value="${seqExpr2}" placeholder="Optional v_n" />`
            : `<label style="font-size:12px;">$u_0=$ <input id="cobwebU0" class="ana-input" style="width:74px; min-width:0; padding:6px 8px;" type="number" step="0.1" value="${cobwebU0}" /></label>`}
          <button class="pill-btn" style="background:var(--accent); color:var(--accent-contrast); border-color:var(--accent);" onclick="window.AnalysisLab.applySeq()">Plot</button>
          <label style="font-size:12px; color:var(--subtext-1); display:inline-flex; align-items:center; gap:6px;">
            N=<strong id="seqNVal">${seqN}</strong>
            <input type="range" min="10" max="150" value="${seqN}" oninput="window.AnalysisLab.setSeqN(this.value)" style="accent-color:var(--accent);" />
          </label>
        </div>
        <div id="seqLatexPreview" class="latex-preview"></div>
        <div id="seqErr" style="padding:4px 18px; font-size:12px; color:var(--red);"></div>
        <div class="lab3d-stage" style="height:370px; cursor:default;">
          <canvas id="seqCanvas" style="width:100%; height:100%; display:block;"></canvas>
          <div class="lab3d-hud">
            <span class="lab3d-chip">$n \\in \\mathbb{N}^*$</span>
            <span class="lab3d-formula" id="seqLimitReadout">—</span>
          </div>
        </div>
        <div class="ana-presets">
          <button class="icon-btn" onclick="window.AnalysisLab.presetSeq('(1+1/n)^n')">$(1+\\tfrac{1}{n})^n$</button>
          <button class="icon-btn" onclick="window.AnalysisLab.presetSeq('(2n+1)/(n+3)')">$\\tfrac{2n+1}{n+3}$</button>
          <button class="icon-btn" onclick="window.AnalysisLab.presetSeq('sin(n)/n')">$\\tfrac{\\sin n}{n}$</button>
          <button class="icon-btn" onclick="window.AnalysisLab.presetSeq('n^(1/n)')">$\\sqrt[n]{n}$</button>
          <button class="icon-btn" onclick="window.AnalysisLab.presetSeq('(-0.85)^n')">$(-0.85)^n$</button>
          <button class="icon-btn" onclick="window.AnalysisLab.presetSeq('sqrt(2+x)', 'cobweb')">$\\sqrt{2+u_n}$</button>
          <button class="icon-btn" onclick="window.AnalysisLab.presetSeq('cos(x)', 'cobweb')">$\\cos(u_n)$</button>
        </div>
        <div id="seqTable" class="ana-table"></div>
      </div>
    `;
    document.getElementById("seqInput").addEventListener("keydown", (e) => { if (e.key === "Enter") window.AnalysisLab.applySeq(); });
    updatePreview("seqLatexPreview", seqMode === "cobweb" ? "u_{n+1}" : "u_n", seqExpr);
    if (window.renderMath) window.renderMath(container);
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
    const fn2 = fnExpr2.trim() ? makeEvaluator(fnExpr2, "x") : null;
    const errEl = document.getElementById("fnErr");
    if (!fn) {
      if (errEl) errEl.textContent = "Invalid expression. Supports sin, cos, tan, sh, ch, th, ln, log, exp, sqrt, abs, 2x, x^3, etc.";
      return;
    }
    if (errEl) errEl.textContent = "";

    const now = performance.now();
    const dt = lastFrameTs ? Math.min(0.05, (now - lastFrameTs) / 1000) : 0.016;
    lastFrameTs = now;

    if (infDir !== 0) {
      const speed = 1.6 + Math.abs(infX) * 0.45;
      infX += infDir * speed * dt;
      if (infDir === 1 && infX > targetXMax * 0.72) {
        targetXMax = infX * 1.45;
        targetXMin = Math.min(-2, -targetXMax * 0.08);
      } else if (infDir === -1 && infX < targetXMin * 0.72) {
        targetXMin = infX * 1.45;
        targetXMax = Math.max(2, -targetXMin * 0.08);
      }
      const camLerp = 1 - Math.exp(-5.0 * dt);
      fnXMin += (targetXMin - fnXMin) * camLerp;
      fnXMax += (targetXMax - fnXMax) * camLerp;
      if (Math.abs(infX) > 1e5) {
        infX = infDir * 1;
        targetXMin = -10; targetXMax = 10; fnXMin = -10; fnXMax = 10;
        infTrail = [];
      }
      let curY = NaN; try { curY = fn(infX); } catch (_) {}
      if (Number.isFinite(curY)) {
        infTrail.push({ x: infX, y: curY });
        if (infTrail.length > 26) infTrail.shift();
      }
    }

    const samples = 260;
    const pts = [], pts2 = [], dpts = [];
    let rawMinY = Infinity, rawMaxY = -Infinity;
    const hDiff = Math.max(1e-4, (fnXMax - fnXMin) * 1e-4);

    for (let i = 0; i <= samples; i++) {
      const x = fnXMin + ((fnXMax - fnXMin) * i) / samples;
      let y = NaN; try { y = fn(x); } catch (_) {}
      if (typeof y === "number" && Number.isFinite(y) && Math.abs(y) < 1e4) {
        pts.push({ x, y }); rawMinY = Math.min(rawMinY, y); rawMaxY = Math.max(rawMaxY, y);
      } else pts.push({ x, y: NaN });

      if (fn2) {
        let y2 = NaN; try { y2 = fn2(x); } catch (_) {}
        if (typeof y2 === "number" && Number.isFinite(y2) && Math.abs(y2) < 1e4) {
          pts2.push({ x, y: y2 }); rawMinY = Math.min(rawMinY, y2); rawMaxY = Math.max(rawMaxY, y2);
        } else pts2.push({ x, y: NaN });
      }

      if (showDeriv) {
        let dy = NaN; try { dy = (fn(x + hDiff) - fn(x - hDiff)) / (2 * hDiff); } catch (_) {}
        dpts.push({ x, y: Number.isFinite(dy) && Math.abs(dy) < 1e4 ? dy : NaN });
      }
    }
    if (!Number.isFinite(rawMinY)) { rawMinY = -5; rawMaxY = 5; }
    if (rawMaxY - rawMinY > 40) { rawMinY = Math.max(rawMinY, -10); rawMaxY = Math.min(rawMaxY, 10); }
    if (Math.abs(rawMaxY - rawMinY) < 0.05) { rawMinY -= 1; rawMaxY += 1; }
    const padY = (rawMaxY - rawMinY) * 0.2;
    const tMinY = rawMinY - padY, tMaxY = rawMaxY + padY;
    if (infDir !== 0) {
      const yLerp = 1 - Math.exp(-3.2 * dt);
      viewMinY += (tMinY - viewMinY) * yLerp;
      viewMaxY += (tMaxY - viewMaxY) * yLerp;
    } else {
      viewMinY = tMinY; viewMaxY = tMaxY;
    }
    const minY = viewMinY, maxY = viewMaxY;

    const pL = 56, pR = 24, pT = 30, pB = 36;
    const toX = (x) => pL + ((x - fnXMin) / (fnXMax - fnXMin)) * (w - pL - pR);
    const toY = (y) => h - pB - ((y - minY) / (maxY - minY)) * (h - pT - pB);

    // Grid
    ctx.strokeStyle = c.surface; ctx.lineWidth = 1;
    ctx.font = "500 10.5px 'Cascadia Code', monospace"; ctx.fillStyle = c.subtext;
    for (let i = 0; i <= 4; i++) {
      const yv = minY + ((maxY - minY) * i) / 4;
      const sy = toY(yv);
      ctx.globalAlpha = 0.4; ctx.beginPath(); ctx.moveTo(pL, sy); ctx.lineTo(w - pR, sy); ctx.stroke();
      ctx.globalAlpha = 0.85; ctx.fillText(fmt(yv), 6, sy + 4);
      const xv = fnXMin + ((fnXMax - fnXMin) * i) / 4;
      const sx = toX(xv);
      ctx.globalAlpha = 0.4; ctx.beginPath(); ctx.moveTo(sx, pT); ctx.lineTo(sx, h - pB); ctx.stroke();
      ctx.globalAlpha = 0.85; ctx.fillText(fmt(xv), sx - 12, h - 14);
    }
    ctx.globalAlpha = 1;

    // Axes
    ctx.strokeStyle = c.subtext; ctx.lineWidth = 1.5;
    if (minY <= 0 && maxY >= 0) { ctx.beginPath(); ctx.moveTo(pL, toY(0)); ctx.lineTo(w - pR, toY(0)); ctx.stroke(); }
    if (fnXMin <= 0 && fnXMax >= 0) { ctx.beginPath(); ctx.moveTo(toX(0), pT); ctx.lineTo(toX(0), h - pB); ctx.stroke(); }

    const strokeCurve = (arr, col, lw = 2.6, dash = null) => {
      ctx.save();
      if (dash) ctx.setLineDash(dash);
      ctx.strokeStyle = col; ctx.lineWidth = lw;
      ctx.beginPath();
      let down = false, prevSy = null;
      for (const p of arr) {
        if (!Number.isFinite(p.y)) { down = false; prevSy = null; continue; }
        const sx = toX(p.x), sy = toY(p.y);
        if (prevSy !== null && Math.abs(sy - prevSy) > h * 0.65) down = false;
        if (!down) { ctx.moveTo(sx, sy); down = true; } else ctx.lineTo(sx, sy);
        prevSy = sy;
      }
      ctx.stroke();
      ctx.restore();
    };

    if (dpts.length) strokeCurve(dpts, c.yellow, 1.8, [5, 5]);
    if (pts2.length) strokeCurve(pts2, c.accent2, 2.1);
    strokeCurve(pts, c.teal, 2.7);

    // Interactive hover crosshair
    const hud = document.getElementById("fnInfReadout");
    if (hoverX !== null && infDir === 0) {
      let hy = NaN, hdy = NaN;
      try { hy = fn(hoverX); hdy = (fn(hoverX + hDiff) - fn(hoverX - hDiff)) / (2 * hDiff); } catch (_) {}
      if (Number.isFinite(hy)) {
        const sx = toX(hoverX), sy = Math.max(pT, Math.min(h - pB, toY(hy)));
        ctx.save(); ctx.setLineDash([3, 3]); ctx.strokeStyle = c.accent; ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.moveTo(sx, pT); ctx.lineTo(sx, h - pB); ctx.stroke();
        ctx.restore();
        ctx.beginPath(); ctx.arc(sx, sy, 5, 0, Math.PI * 2); ctx.fillStyle = c.accent; ctx.fill();
        if (hud) hud.textContent = `x=${fmt(hoverX)} • f(x)=${fmt(hy)} • f'(x)=${Number.isFinite(hdy) ? fmt(hdy) : "—"}`;
      }
    }

    if (infDir !== 0 && infTrail.length) {
      for (let i = 0; i < infTrail.length; i++) {
        const tp = infTrail[i], ratio = (i + 1) / infTrail.length;
        ctx.beginPath(); ctx.arc(toX(tp.x), Math.max(pT, Math.min(h - pB, toY(tp.y))), 2.5 + ratio * 5, 0, Math.PI * 2);
        ctx.fillStyle = c.accent; ctx.globalAlpha = ratio * 0.55; ctx.fill();
      }
      ctx.globalAlpha = 1;
      const head = infTrail[infTrail.length - 1];
      const hx = toX(head.x), hy = Math.max(pT, Math.min(h - pB, toY(head.y)));
      ctx.beginPath(); ctx.arc(hx, hy, 6.5, 0, Math.PI * 2); ctx.fillStyle = c.yellow; ctx.fill();
      ctx.strokeStyle = c.text; ctx.lineWidth = 1.6; ctx.stroke();
      if (hud) hud.textContent = `x → ${infDir > 0 ? "+∞" : "−∞"} | x=${fmt(head.x)} • f(x)=${fmt(head.y)}`;
    } else if (hoverX === null && hud) {
      hud.textContent = `x ∈ [${fmt(fnXMin)}, ${fmt(fnXMax)}]`;
    }

    if (infDir !== 0) rafId = requestAnimationFrame(drawFunctions);
    else rafId = null;
  }

  function mountFunctions(container) {
    container.innerHTML = `
      <div class="subject-header animate-in">
        <div>
          <div class="hero-eyebrow" style="margin-bottom:4px;">Analysis 1 • Chapter 3</div>
          <h2>Functions &amp; Limits Lab</h2>
          <p style="color:var(--subtext-0); font-size:13.5px;">Plot $f(x)$ &amp; compare $g(x)$, toggle $f'(x)$, hover to inspect values, or race smoothly to $\\pm\\infty$</p>
        </div>
        <div style="display:flex; gap:8px; flex-wrap:wrap;">
          <button class="pill-btn" style="background:var(--accent); color:var(--accent-contrast); border-color:var(--accent);" onclick="window.AnalysisLab.startInf(1)">Race $x \\to +\\infty$</button>
          <button class="pill-btn" style="border-color:var(--accent-2);" onclick="window.AnalysisLab.startInf(-1)">Race $x \\to -\\infty$</button>
          <button class="pill-btn" onclick="window.AnalysisLab.stopInf()">Reset</button>
        </div>
      </div>

      <div class="lab3d-card animate-in">
        <div class="ana-toolbar">
          <label style="color:var(--teal); font-weight:700;">$f(x)=$</label>
          <input id="fnInput" class="ana-input" type="text" value="${fnExpr}" placeholder="sin(x)/x" />
          <input id="fnInput2" class="ana-input" style="max-width:190px;" type="text" value="${fnExpr2}" placeholder="Optional g(x)" />
          <button class="pill-btn" onclick="window.AnalysisLab.applyFn()">Plot</button>
          <button class="icon-btn ${showDeriv ? "primary" : ""}" onclick="window.AnalysisLab.toggleDeriv()">$f'(x)$</button>
          <button class="icon-btn" onclick="window.AnalysisLab.zoomFn(0.7)">+</button>
          <button class="icon-btn" onclick="window.AnalysisLab.zoomFn(1.4)">−</button>
        </div>
        <div id="fnLatexPreview" class="latex-preview"></div>
        <div id="fnErr" style="padding:4px 18px; font-size:12px; color:var(--red);"></div>
        <div class="lab3d-stage" style="height:400px; cursor:crosshair;">
          <canvas id="fnCanvas" style="width:100%; height:100%; display:block;"></canvas>
          <div class="lab3d-hud">
            <span class="lab3d-chip">$f : \\mathbb{R} \\to \\mathbb{R}$</span>
            <span class="lab3d-formula" id="fnInfReadout">x ∈ [-10, 10]</span>
          </div>
        </div>
        <div class="ana-presets">
          <button class="icon-btn" onclick="window.AnalysisLab.presetFn('sin(x)/x')">$\\tfrac{\\sin x}{x}$</button>
          <button class="icon-btn" onclick="window.AnalysisLab.presetFn('(2x+1)/(x+1)')">$\\tfrac{2x+1}{x+1}$</button>
          <button class="icon-btn" onclick="window.AnalysisLab.presetFn('atan(x)')">$\\arctan x$</button>
          <button class="icon-btn" onclick="window.AnalysisLab.presetFn('sh(x)/5')">$\\tfrac{\\sinh x}{5}$</button>
          <button class="icon-btn" onclick="window.AnalysisLab.presetFn('ln(abs(x)+1)')">$\\ln(|x|+1)$</button>
          <button class="icon-btn" onclick="window.AnalysisLab.presetFn('exp(-x/3)*sin(2x)')">$e^{-x/3}\\sin(2x)$</button>
          <button class="icon-btn" onclick="window.AnalysisLab.presetFn('x^2/20')">$\\tfrac{x^2}{20}$</button>
        </div>
      </div>
    `;
    const cv = document.getElementById("fnCanvas");
    cv.addEventListener("mousemove", (e) => {
      const r = cv.getBoundingClientRect();
      const px = e.clientX - r.left;
      hoverX = fnXMin + ((px - 56) / Math.max(1, r.width - 80)) * (fnXMax - fnXMin);
      if (infDir === 0) drawFunctions();
    });
    cv.addEventListener("mouseleave", () => { hoverX = null; if (infDir === 0) drawFunctions(); });
    document.getElementById("fnInput").addEventListener("keydown", (e) => { if (e.key === "Enter") window.AnalysisLab.applyFn(); });
    updatePreview("fnLatexPreview", "f(x)", fnExpr);
    if (window.renderMath) window.renderMath(container);
    drawFunctions();
  }

  function unmount() {
    infDir = 0;
    if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
  }

  window.AnalysisLab = {
    mountSequences,
    mountFunctions,
    unmount,
    setSeqMode(m) { seqMode = m; const el = document.getElementById("mainContent"); if (el) mountSequences(el); },
    applySeq() {
      const i1 = document.getElementById("seqInput");
      const i2 = document.getElementById("seqInput2");
      const u0 = document.getElementById("cobwebU0");
      if (i1) seqExpr = i1.value.trim();
      if (i2) seqExpr2 = i2.value.trim();
      if (u0) cobwebU0 = Number(u0.value || 0);
      updatePreview("seqLatexPreview", seqMode === "cobweb" ? "u_{n+1}" : "u_n", seqExpr);
      drawSequences();
    },
    setSeqN(v) {
      seqN = Number(v);
      const lbl = document.getElementById("seqNVal");
      if (lbl) lbl.textContent = String(seqN);
      drawSequences();
    },
    presetSeq(expr, mode = "explicit") {
      seqExpr = expr;
      seqMode = mode;
      const el = document.getElementById("mainContent");
      if (el) mountSequences(el);
    },
    applyFn() {
      const i1 = document.getElementById("fnInput");
      const i2 = document.getElementById("fnInput2");
      if (i1) fnExpr = i1.value.trim();
      if (i2) fnExpr2 = i2.value.trim();
      infDir = 0; fnXMin = -10; fnXMax = 10; targetXMin = -10; targetXMax = 10;
      infTrail = []; lastFrameTs = 0;
      updatePreview("fnLatexPreview", "f(x)", fnExpr);
      drawFunctions();
    },
    presetFn(expr) {
      fnExpr = expr;
      const inp = document.getElementById("fnInput");
      if (inp) inp.value = expr;
      this.applyFn();
    },
    toggleDeriv() { showDeriv = !showDeriv; const el = document.getElementById("mainContent"); if (el) mountFunctions(el); },
    zoomFn(factor) {
      const mid = (fnXMin + fnXMax) / 2;
      const half = Math.max(1, ((fnXMax - fnXMin) / 2) * factor);
      fnXMin = targetXMin = mid - half;
      fnXMax = targetXMax = mid + half;
      drawFunctions();
    },
    startInf(dir) {
      infDir = dir; infX = dir * 0.5;
      fnXMin = -10; fnXMax = 10; targetXMin = -10; targetXMax = 10;
      infTrail = []; lastFrameTs = 0;
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(drawFunctions);
    },
    stopInf() {
      unmount();
      fnXMin = -10; fnXMax = 10; targetXMin = -10; targetXMax = 10;
      infTrail = []; lastFrameTs = 0;
      drawFunctions();
    },
  };
})();
