/* ==========================================================================
   1st HNS-RE2SD — Advanced Scientific Calculator (Offline)
   Tabs: Scientific | Equations (Quadratic & 2x2) | Base Converter (CS1)
   ========================================================================== */

(function () {
  let angleMode = "DEG";
  let expr = "";
  let lastAns = 0;
  let memory = 0;
  let history = [];
  let activeTab = "sci";

  try {
    history = JSON.parse(localStorage.getItem("hns_calc_hist") || "[]");
  } catch (_) {}

  function saveHistory() {
    localStorage.setItem("hns_calc_hist", JSON.stringify(history.slice(0, 20)));
  }

  function fact(n) {
    if (n < 0 || !Number.isFinite(n)) return NaN;
    if (Math.floor(n) !== n) return NaN;
    if (n > 170) return Infinity;
    let r = 1;
    for (let i = 2; i <= n; i++) r *= i;
    return r;
  }

  function toRad(x) { return angleMode === "DEG" ? (x * Math.PI) / 180 : x; }
  function fromRad(x) { return angleMode === "DEG" ? (x * 180) / Math.PI : x; }

  function evalExpression(raw) {
    let s = raw
      .replace(/×/g, "*")
      .replace(/÷/g, "/")
      .replace(/−/g, "-")
      .replace(/(?<![a-zA-Z])(\d+(?:\.\d+)?|\)|π|e)\s*(?=[π(√∛]|\b(?:sin|cos|tan|asin|acos|atan|sinh|cosh|tanh|ln|log2|log|abs|Ans)\b|\be\b)/g, "$1*")
      .replace(/π/g, "(Math.PI)")
      .replace(/\bAns\b/g, `(${lastAns})`)
      .replace(/\be\b/g, "(Math.E)")
      .replace(/\^/g, "**")
      .replace(/√\(/g, "Math.sqrt(")
      .replace(/∛\(/g, "Math.cbrt(")
      .replace(/\b(asin|acos|atan|sinh|cosh|tanh|sin|cos|tan|log2|log|ln|abs)\(/g, (_, fnName) => {
        const map = {
          asin: "__asin(",
          acos: "__acos(",
          atan: "__atan(",
          sinh: "Math.sinh(",
          cosh: "Math.cosh(",
          tanh: "Math.tanh(",
          sin: "__sin(",
          cos: "__cos(",
          tan: "__tan(",
          log2: "Math.log2(",
          log: "Math.log10(",
          ln: "Math.log(",
          abs: "Math.abs(",
        };
        return map[fnName];
      })
      .replace(/(\d+(?:\.\d+)?)!/g, "__fact($1)")
      .replace(/(\d+(?:\.\d+)?)%/g, "($1/100)");

    // Auto-close any unclosed parentheses (e.g. "sin(30" -> "sin(30)")
    const openCount = (s.match(/\(/g) || []).length;
    const closeCount = (s.match(/\)/g) || []).length;
    if (openCount > closeCount) s += ")".repeat(openCount - closeCount);

    // Fix accidental multiplication inside function identifiers like "Math.PI*)" -> safe
    s = s.replace(/Math\*?\./g, "Math.");

    // Basic allowlist check after replacements
    const stripped = s.replace(/Math\.[a-zA-Z0-9]+|__[a-z]+|\d|\s|[+\-*/().,%]/g, "");
    if (stripped.length > 0) throw new Error("Invalid syntax");

    const fn = new Function(
      "__sin", "__cos", "__tan", "__asin", "__acos", "__atan", "__fact",
      `"use strict"; return (${s});`
    );
    const val = fn(
      (x) => Math.sin(toRad(x)),
      (x) => Math.cos(toRad(x)),
      (x) => Math.tan(toRad(x)),
      (x) => fromRad(Math.asin(x)),
      (x) => fromRad(Math.acos(x)),
      (x) => fromRad(Math.atan(x)),
      fact
    );
    if (typeof val !== "number" || Number.isNaN(val)) throw new Error("Math Error");
    return val;
  }

  function formatNum(n) {
    if (!Number.isFinite(n)) return String(n);
    const abs = Math.abs(n);
    if (abs !== 0 && (abs >= 1e11 || abs < 1e-8)) return n.toExponential(6).replace(/\.?0+e/, "e");
    return String(Number(n.toPrecision(12)));
  }

  function updateDisplay(resultText, isErr = false) {
    const eEl = document.getElementById("calcExpr");
    const rEl = document.getElementById("calcResult");
    if (eEl) eEl.textContent = expr || "0";
    if (rEl && resultText !== undefined) {
      rEl.textContent = resultText;
      rEl.style.color = isErr ? "var(--red)" : "var(--accent)";
    }
    const mEl = document.getElementById("calcMemBadge");
    if (mEl) mEl.textContent = memory !== 0 ? `M: ${formatNum(memory)}` : "";
    const dEl = document.getElementById("calcAngleBtn");
    if (dEl) dEl.textContent = angleMode;
  }

  function renderHistory() {
    const box = document.getElementById("calcHistory");
    if (!box) return;
    if (!history.length) {
      box.innerHTML = `<span style="font-size:11.5px; color:var(--overlay-0);">No history yet.</span>`;
      return;
    }
    box.innerHTML = history
      .map(
        (h, i) => `
        <button class="calc-hist-item" onclick="window.CalcApp.useHistory(${i})">
          <span class="calc-hist-exp">${h.expr}</span>
          <strong>= ${h.res}</strong>
        </button>`
      )
      .join("");
  }

  function renderBody() {
    const body = document.getElementById("calcTabBody");
    if (!body) return;

    if (activeTab === "sci") {
      body.innerHTML = `
        <div class="calc-display">
          <div class="calc-display-top">
            <span id="calcMemBadge" class="calc-mem"></span>
            <button id="calcAngleBtn" class="calc-mini-btn" onclick="window.CalcApp.toggleAngle()">${angleMode}</button>
          </div>
          <div id="calcExpr" class="calc-expr">${expr || "0"}</div>
          <div id="calcResult" class="calc-res">${formatNum(lastAns)}</div>
        </div>

        <div class="calc-grid-sci">
          <button class="calc-key fn" onclick="window.CalcApp.mem('MC')">MC</button>
          <button class="calc-key fn" onclick="window.CalcApp.mem('MR')">MR</button>
          <button class="calc-key fn" onclick="window.CalcApp.mem('M+')">M+</button>
          <button class="calc-key fn" onclick="window.CalcApp.mem('M-')">M−</button>
          <button class="calc-key warn" onclick="window.CalcApp.clear()">AC</button>
          <button class="calc-key warn" onclick="window.CalcApp.back()">⌫</button>

          <button class="calc-key fn" onclick="window.CalcApp.ins('sin(')">sin</button>
          <button class="calc-key fn" onclick="window.CalcApp.ins('cos(')">cos</button>
          <button class="calc-key fn" onclick="window.CalcApp.ins('tan(')">tan</button>
          <button class="calc-key fn" onclick="window.CalcApp.ins('ln(')">ln</button>
          <button class="calc-key fn" onclick="window.CalcApp.ins('log(')">log</button>
          <button class="calc-key fn" onclick="window.CalcApp.ins('log2(')">log₂</button>

          <button class="calc-key fn" onclick="window.CalcApp.ins('asin(')">sin⁻¹</button>
          <button class="calc-key fn" onclick="window.CalcApp.ins('acos(')">cos⁻¹</button>
          <button class="calc-key fn" onclick="window.CalcApp.ins('atan(')">tan⁻¹</button>
          <button class="calc-key fn" onclick="window.CalcApp.ins('sinh(')">sinh</button>
          <button class="calc-key fn" onclick="window.CalcApp.ins('cosh(')">cosh</button>
          <button class="calc-key fn" onclick="window.CalcApp.ins('tanh(')">tanh</button>

          <button class="calc-key fn" onclick="window.CalcApp.ins('√(')">√</button>
          <button class="calc-key fn" onclick="window.CalcApp.ins('^2')">x²</button>
          <button class="calc-key fn" onclick="window.CalcApp.ins('^')">xʸ</button>
          <button class="calc-key fn" onclick="window.CalcApp.ins('!')">n!</button>
          <button class="calc-key fn" onclick="window.CalcApp.ins('(')">(</button>
          <button class="calc-key fn" onclick="window.CalcApp.ins(')')">)</button>

          <button class="calc-key num" onclick="window.CalcApp.ins('7')">7</button>
          <button class="calc-key num" onclick="window.CalcApp.ins('8')">8</button>
          <button class="calc-key num" onclick="window.CalcApp.ins('9')">9</button>
          <button class="calc-key op" onclick="window.CalcApp.ins('÷')">÷</button>
          <button class="calc-key fn" onclick="window.CalcApp.ins('π')">π</button>
          <button class="calc-key fn" onclick="window.CalcApp.ins('e')">e</button>

          <button class="calc-key num" onclick="window.CalcApp.ins('4')">4</button>
          <button class="calc-key num" onclick="window.CalcApp.ins('5')">5</button>
          <button class="calc-key num" onclick="window.CalcApp.ins('6')">6</button>
          <button class="calc-key op" onclick="window.CalcApp.ins('×')">×</button>
          <button class="calc-key fn" onclick="window.CalcApp.ins('9.81')">g</button>
          <button class="calc-key fn" onclick="window.CalcApp.ins('8.314')">R</button>

          <button class="calc-key num" onclick="window.CalcApp.ins('1')">1</button>
          <button class="calc-key num" onclick="window.CalcApp.ins('2')">2</button>
          <button class="calc-key num" onclick="window.CalcApp.ins('3')">3</button>
          <button class="calc-key op" onclick="window.CalcApp.ins('−')">−</button>
          <button class="calc-key fn" onclick="window.CalcApp.ins('abs(')">|x|</button>
          <button class="calc-key fn" onclick="window.CalcApp.ins('Ans')">Ans</button>

          <button class="calc-key num" onclick="window.CalcApp.ins('0')">0</button>
          <button class="calc-key num" onclick="window.CalcApp.ins('.')">.</button>
          <button class="calc-key fn" onclick="window.CalcApp.ins('%')">%</button>
          <button class="calc-key op" onclick="window.CalcApp.ins('+')">+</button>
          <button class="calc-key eq" style="grid-column:span 2;" onclick="window.CalcApp.solve()">=</button>
        </div>

        <div class="calc-hist-wrap">
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">
            <span style="font-size:11px; text-transform:uppercase; letter-spacing:0.08em; color:var(--overlay-0); font-weight:700;">History</span>
            <button class="calc-mini-btn" onclick="window.CalcApp.clearHistory()">Clear</button>
          </div>
          <div id="calcHistory" class="calc-hist-list"></div>
        </div>
      `;
      updateDisplay();
      renderHistory();
      return;
    }

    if (activeTab === "eq") {
      body.innerHTML = `
        <div class="calc-panel-box">
          <h4>Quadratic Equation: ax² + bx + c = 0</h4>
          <div class="calc-eq-row">
            <label>a <input id="qA" type="number" step="any" value="1" /></label>
            <label>b <input id="qB" type="number" step="any" value="-5" /></label>
            <label>c <input id="qC" type="number" step="any" value="6" /></label>
            <button class="pill-btn" style="background:var(--accent); color:var(--accent-contrast); border-color:var(--accent);" onclick="window.CalcApp.solveQuad()">Solve</button>
          </div>
          <div id="qOut" class="calc-eq-out">Enter coefficients and click Solve.</div>
        </div>

        <div class="calc-panel-box" style="margin-top:14px;">
          <h4>2×2 Linear System</h4>
          <div class="calc-eq-row">
            <label>a₁ <input id="sA1" type="number" step="any" value="2" /></label>
            <label>b₁ <input id="sB1" type="number" step="any" value="1" /></label>
            <label>c₁ <input id="sC1" type="number" step="any" value="5" /></label>
          </div>
          <div class="calc-eq-row" style="margin-top:8px;">
            <label>a₂ <input id="sA2" type="number" step="any" value="1" /></label>
            <label>b₂ <input id="sB2" type="number" step="any" value="-1" /></label>
            <label>c₂ <input id="sC2" type="number" step="any" value="1" /></label>
            <button class="pill-btn" style="background:var(--accent); color:var(--accent-contrast); border-color:var(--accent);" onclick="window.CalcApp.solveSys()">Solve</button>
          </div>
          <div id="sOut" class="calc-eq-out">a₁x + b₁y = c₁  &  a₂x + b₂y = c₂</div>
        </div>
      `;
      return;
    }

    body.innerHTML = `
      <div class="calc-panel-box">
        <h4>Number Base Converter (Computer Science 1)</h4>
        <div class="calc-base-grid">
          <label>Decimal (Base 10)
            <input id="bDec" type="text" placeholder="e.g. 42" oninput="window.CalcApp.convBase('dec', this.value)" />
          </label>
          <label>Binary (Base 2)
            <input id="bBin" type="text" placeholder="e.g. 101010" oninput="window.CalcApp.convBase('bin', this.value)" />
          </label>
          <label>Hexadecimal (Base 16)
            <input id="bHex" type="text" placeholder="e.g. 2A" oninput="window.CalcApp.convBase('hex', this.value)" />
          </label>
          <label>Octal (Base 8)
            <input id="bOct" type="text" placeholder="e.g. 52" oninput="window.CalcApp.convBase('oct', this.value)" />
          </label>
        </div>
        <div id="bErr" style="font-size:12px; color:var(--red); margin-top:8px;"></div>
      </div>
    `;
  }

  function open() {
    openModal("calcModal");
    renderBody();
  }

  function setTab(tab, btn) {
    activeTab = tab;
    document.querySelectorAll("#calcModal .tab-btn").forEach((b) => b.classList.remove("active"));
    if (btn) btn.classList.add("active");
    renderBody();
  }

  function ins(tok) {
    expr += tok;
    updateDisplay();
  }

  function clear() {
    expr = "";
    updateDisplay("0");
  }

  function back() {
    expr = expr.slice(0, -1);
    updateDisplay();
  }

  function solve() {
    if (!expr.trim()) return;
    try {
      const val = evalExpression(expr);
      const formatted = formatNum(val);
      lastAns = val;
      history.unshift({ expr, res: formatted });
      saveHistory();
      updateDisplay(formatted, false);
      renderHistory();
      expr = formatted;
    } catch (_) {
      updateDisplay("Math Error", true);
    }
  }

  function mem(action) {
    if (action === "MC") memory = 0;
    else if (action === "MR") expr += formatNum(memory);
    else if (action === "M+" || action === "M-") {
      let cur = lastAns;
      if (expr.trim()) {
        try { cur = evalExpression(expr); } catch (_) {}
      }
      memory += action === "M+" ? cur : -cur;
    }
    updateDisplay();
  }

  function toggleAngle() {
    angleMode = angleMode === "DEG" ? "RAD" : "DEG";
    updateDisplay();
  }

  function useHistory(idx) {
    if (!history[idx]) return;
    expr = history[idx].res;
    updateDisplay(history[idx].res);
  }

  function clearHistory() {
    history = [];
    saveHistory();
    renderHistory();
  }

  function solveQuad() {
    const a = Number(document.getElementById("qA").value);
    const b = Number(document.getElementById("qB").value);
    const c = Number(document.getElementById("qC").value);
    const out = document.getElementById("qOut");
    if (!a) {
      out.textContent = b ? `Linear root: x = ${formatNum(-c / b)}` : "Invalid equation (a = b = 0).";
      return;
    }
    const d = b * b - 4 * a * c;
    if (d > 0) {
      const x1 = (-b + Math.sqrt(d)) / (2 * a);
      const x2 = (-b - Math.sqrt(d)) / (2 * a);
      out.textContent = `Δ = ${formatNum(d)} > 0   •   x₁ = ${formatNum(x1)}   |   x₂ = ${formatNum(x2)}`;
    } else if (d === 0) {
      out.textContent = `Δ = 0   •   Double root: x = ${formatNum(-b / (2 * a))}`;
    } else {
      const re = formatNum(-b / (2 * a));
      const im = formatNum(Math.sqrt(-d) / Math.abs(2 * a));
      out.textContent = `Δ = ${formatNum(d)} < 0   •   x₁ = ${re} + ${im}i   |   x₂ = ${re} − ${im}i`;
    }
  }

  function solveSys() {
    const a1 = Number(document.getElementById("sA1").value);
    const b1 = Number(document.getElementById("sB1").value);
    const c1 = Number(document.getElementById("sC1").value);
    const a2 = Number(document.getElementById("sA2").value);
    const b2 = Number(document.getElementById("sB2").value);
    const c2 = Number(document.getElementById("sC2").value);
    const out = document.getElementById("sOut");
    const D = a1 * b2 - a2 * b1;
    if (Math.abs(D) < 1e-12) {
      out.textContent = "D = 0 • No unique solution (parallel or coincident lines).";
      return;
    }
    const x = (c1 * b2 - c2 * b1) / D;
    const y = (a1 * c2 - a2 * c1) / D;
    out.textContent = `D = ${formatNum(D)}   •   x = ${formatNum(x)}   |   y = ${formatNum(y)}`;
  }

  function convBase(from, val) {
    const err = document.getElementById("bErr");
    const cleaned = val.trim().replace(/\s+/g, "");
    if (!cleaned) {
      ["bDec", "bBin", "bHex", "bOct"].forEach((id) => (document.getElementById(id).value = ""));
      err.textContent = "";
      return;
    }
    const radMap = { dec: 10, bin: 2, hex: 16, oct: 8 };
    const regexMap = { dec: /^[0-9]+$/, bin: /^[01]+$/, hex: /^[0-9a-fA-F]+$/, oct: /^[0-7]+$/ };
    if (!regexMap[from].test(cleaned)) {
      err.textContent = `Invalid ${from.toUpperCase()} integer.`;
      return;
    }
    err.textContent = "";
    const n = parseInt(cleaned, radMap[from]);
    if (from !== "dec") document.getElementById("bDec").value = n.toString(10);
    if (from !== "bin") document.getElementById("bBin").value = n.toString(2);
    if (from !== "hex") document.getElementById("bHex").value = n.toString(16).toUpperCase();
    if (from !== "oct") document.getElementById("bOct").value = n.toString(8);
  }

  // Keyboard support while calculator modal is open in Scientific tab
  document.addEventListener("keydown", (e) => {
    const modal = document.getElementById("calcModal");
    if (!modal || !modal.classList.contains("open") || activeTab !== "sci") return;
    if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA") return;
    if (/^[0-9+\-*/().^%]$/.test(e.key)) {
      e.preventDefault();
      ins(e.key);
    } else if (e.key === "Enter" || e.key === "=") {
      e.preventDefault();
      solve();
    } else if (e.key === "Backspace") {
      e.preventDefault();
      back();
    }
  });

  window.CalcApp = { open, setTab, ins, clear, back, solve, mem, toggleAngle, useHistory, clearHistory, solveQuad, solveSys, convBase };
})();
