/* ==========================================================================
   1st HNS-RE2SD — Math & 3D Geometry Labs (100% Offline)
   1. Matrix Lab (Algebra 1): 2x2 & 3x3 Det, Transpose, Inverse + Steps
   2. 3D Vector Lab (Physics / Algebra): u, v, u×v, Dot, Angle in 3D
   3. 3D Shapes Gallery (Tech Draw 1): Cube, Cylinder, Cone, Pyramid, Sphere
   ========================================================================== */

(function () {
  let rafId = null;
  let active = null;
  let rotX = 0.42, rotY = 0.58;
  let drag = { on: false, x: 0, y: 0 };

  function theme() {
    const cs = getComputedStyle(document.documentElement);
    const v = (n, fb) => cs.getPropertyValue(n).trim() || fb;
    return {
      accent: v("--accent", "#ebbcba"),
      accent2: v("--accent-2", "#c4a7e7"),
      teal: v("--teal", "#9ccfd8"),
      yellow: v("--yellow", "#f6c177"),
      green: v("--green", "#a6e3a1"),
      red: v("--red", "#eb6f92"),
      text: v("--text", "#e0def4"),
      subtext: v("--subtext-0", "#908caa"),
      surface: v("--surface-2", "#403d52"),
    };
  }

  function proj(x, y, z, w, h, fov = 360) {
    const cy = Math.cos(rotY), sy = Math.sin(rotY);
    const cx = Math.cos(rotX), sx = Math.sin(rotX);
    const x1 = x * cy - z * sy;
    const z1 = x * sy + z * cy;
    const y2 = y * cx - z1 * sx;
    const z2 = y * sx + z1 * cx;
    const sc = fov / (5.2 + z2);
    return { sx: w / 2 + x1 * sc, sy: h / 2 - y2 * sc, z: z2 };
  }

  const fmt = (n) => (Math.abs(n) < 1e-9 ? "0" : String(Number(n.toFixed(3))));

  // -------------------------------------------------------------------------
  // 1. MATRIX LAB (Algebra 1)
  // -------------------------------------------------------------------------
  let matSize = 2;

  function readMat() {
    const M = [];
    for (let i = 0; i < matSize; i++) {
      const row = [];
      for (let j = 0; j < matSize; j++) {
        const el = document.getElementById(`m_${i}_${j}`);
        row.push(el ? Number(el.value || 0) : 0);
      }
      M.push(row);
    }
    return M;
  }

  function det2(m) { return m[0][0] * m[1][1] - m[0][1] * m[1][0]; }
  function det3(m) {
    return (
      m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1]) -
      m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0]) +
      m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0])
    );
  }

  function transpose(m) {
    return m[0].map((_, j) => m.map((row) => row[j]));
  }

  function inverse(m) {
    const n = m.length;
    const aug = m.map((r, i) => [...r, ...Array.from({ length: n }, (_, j) => (i === j ? 1 : 0))]);
    const steps = [];
    for (let i = 0; i < n; i++) {
      let piv = i;
      for (let r = i + 1; r < n; r++) if (Math.abs(aug[r][i]) > Math.abs(aug[piv][i])) piv = r;
      if (Math.abs(aug[piv][i]) < 1e-10) return null;
      if (piv !== i) {
        [aug[i], aug[piv]] = [aug[piv], aug[i]];
        steps.push(`Swap R${i + 1} ↔ R${piv + 1}`);
      }
      const pv = aug[i][i];
      if (Math.abs(pv - 1) > 1e-9) {
        for (let c = 0; c < 2 * n; c++) aug[i][c] /= pv;
        steps.push(`R${i + 1} ← R${i + 1} / ${fmt(pv)}`);
      }
      for (let r = 0; r < n; r++) {
        if (r === i) continue;
        const f = aug[r][i];
        if (Math.abs(f) > 1e-9) {
          for (let c = 0; c < 2 * n; c++) aug[r][c] -= f * aug[i][c];
          steps.push(`R${r + 1} ← R${r + 1} − (${fmt(f)})·R${i + 1}`);
        }
      }
    }
    return { inv: aug.map((r) => r.slice(n)), steps };
  }

  function renderMatHTML(m) {
    return `<div class="mat-box">${m.map((r) => `<div class="mat-row">${r.map((v) => `<span>${fmt(v)}</span>`).join("")}</div>`).join("")}</div>`;
  }

  function computeMatrix() {
    const M = readMat();
    const d = matSize === 2 ? det2(M) : det3(M);
    const tr = transpose(M);
    const trace = M.reduce((s, r, i) => s + r[i], 0);
    const invRes = inverse(M);
    const out = document.getElementById("matOutput");
    if (!out) return;
    out.innerHTML = `
      <div class="proj-metrics" style="margin-top:16px;">
        <div class="stat-box"><div class="stat-val" style="color:${Math.abs(d) < 1e-9 ? "var(--red)" : "var(--green)"};">${fmt(d)}</div><div class="stat-lbl">det(A)</div></div>
        <div class="stat-box"><div class="stat-val" style="color:var(--teal);">${fmt(trace)}</div><div class="stat-lbl">Trace(A)</div></div>
        <div class="stat-box"><div class="stat-val" style="color:var(--accent);">${invRes ? "Yes" : "No"}</div><div class="stat-lbl">Invertible?</div></div>
      </div>
      <div class="mat-results-grid">
        <div class="calc-panel-box">
          <h4>Transpose (Aᵀ)</h4>
          ${renderMatHTML(tr)}
        </div>
        <div class="calc-panel-box">
          <h4>Inverse (A⁻¹)</h4>
          ${invRes ? renderMatHTML(invRes.inv) : `<p style="font-size:12.5px; color:var(--red);">Singular matrix (det = 0).</p>`}
        </div>
      </div>
      ${invRes && invRes.steps.length ? `
        <div class="calc-panel-box" style="margin-top:12px;">
          <h4>Gauss-Jordan Elimination Steps</h4>
          <div style="display:flex; flex-wrap:wrap; gap:6px;">
            ${invRes.steps.map((s, idx) => `<span class="ana-chip"><strong>${idx + 1}.</strong> ${s}</span>`).join("")}
          </div>
        </div>` : ""}
    `;
  }

  function mountMatrix(container) {
    unmount();
    active = "matrix";
    const defaults = matSize === 2 ? [[2, 1], [1, 3]] : [[2, 1, 0], [1, 3, 1], [0, 1, 2]];
    container.innerHTML = `
      <div class="subject-header animate-in">
        <div>
          <div class="hero-eyebrow" style="margin-bottom:4px;">Algebra 1 • Linear Algebra</div>
          <h2>Matrix Lab & Gauss-Jordan</h2>
          <p style="color:var(--subtext-0); font-size:13.5px;">Compute determinant, trace, transpose, inverse, and row-reduction steps instantly</p>
        </div>
        <div style="display:flex; gap:8px;">
          <button class="tab-btn ${matSize === 2 ? "active" : ""}" onclick="window.MathExtra.setMatSize(2)">2 × 2</button>
          <button class="tab-btn ${matSize === 3 ? "active" : ""}" onclick="window.MathExtra.setMatSize(3)">3 × 3</button>
        </div>
      </div>
      <div class="lab3d-card animate-in" style="padding:20px;">
        <div style="display:flex; align-items:center; gap:18px; flex-wrap:wrap;">
          <div class="mat-input-grid" style="grid-template-columns:repeat(${matSize}, 76px);">
            ${defaults.flatMap((row, i) => row.map((v, j) => `<input id="m_${i}_${j}" type="number" step="any" value="${v}" />`)).join("")}
          </div>
          <button class="pill-btn" style="background:var(--accent); color:var(--accent-contrast); border-color:var(--accent);" onclick="window.MathExtra.computeMatrix()">Compute</button>
        </div>
        <div id="matOutput"></div>
      </div>
    `;
    computeMatrix();
  }

  // -------------------------------------------------------------------------
  // 2. 3D VECTOR LAB
  // -------------------------------------------------------------------------
  let vecU = [2, 1, 0.5];
  let vecV = [0.5, 2, -1];

  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
  function norm(a) { return Math.sqrt(dot(a, a)); }

  function drawLine(ctx, p1, p2, w, h, col, lw = 2) {
    const a = proj(p1[0], p1[1], p1[2], w, h);
    const b = proj(p2[0], p2[1], p2[2], w, h);
    ctx.beginPath(); ctx.moveTo(a.sx, a.sy); ctx.lineTo(b.sx, b.sy);
    ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.stroke();
    return { a, b };
  }

  function drawVec(ctx, vec, w, h, col, lbl) {
    const maxC = Math.max(2.5, ...vecU.map(Math.abs), ...vecV.map(Math.abs));
    const scale = 1.6 / maxC;
    const end = [vec[0] * scale, vec[1] * scale, vec[2] * scale];
    const { a, b } = drawLine(ctx, [0, 0, 0], end, w, h, col, 3.2);
    const ang = Math.atan2(b.sy - a.sy, b.sx - a.sx);
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.moveTo(b.sx, b.sy);
    ctx.lineTo(b.sx - 9 * Math.cos(ang - 0.4), b.sy - 9 * Math.sin(ang - 0.4));
    ctx.lineTo(b.sx - 9 * Math.cos(ang + 0.4), b.sy - 9 * Math.sin(ang + 0.4));
    ctx.closePath(); ctx.fill();
    ctx.font = "700 13px 'Cascadia Code', monospace";
    ctx.fillText(lbl, b.sx + 8, b.sy - 4);
  }

  function drawVectors() {
    if (active !== "vectors") return;
    const canvas = document.getElementById("vecCanvas");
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
    const c = theme();
    if (!drag.on) rotY += 0.004;
    ctx.clearRect(0, 0, w, h);

    // Axes
    drawLine(ctx, [-2, 0, 0], [2, 0, 0], w, h, c.surface, 1.2);
    drawLine(ctx, [0, -2, 0], [0, 2, 0], w, h, c.surface, 1.2);
    drawLine(ctx, [0, 0, -2], [0, 0, 2], w, h, c.surface, 1.2);

    const cr = cross(vecU, vecV);
    drawVec(ctx, vecU, w, h, c.teal, "u⃗");
    drawVec(ctx, vecV, w, h, c.yellow, "v⃗");
    if (norm(cr) > 0.01) drawVec(ctx, cr, w, h, c.accent, "u⃗×v⃗");

    rafId = requestAnimationFrame(drawVectors);
  }

  function updateVecReadout() {
    const cr = cross(vecU, vecV);
    const d = dot(vecU, vecV);
    const nu = norm(vecU), nv = norm(vecV);
    const ang = nu && nv ? (Math.acos(Math.max(-1, Math.min(1, d / (nu * nv)))) * 180) / Math.PI : 0;
    const set = (id, t) => { const e = document.getElementById(id); if (e) e.textContent = t; };
    set("vecDot", fmt(d));
    set("vecAng", `${fmt(ang)}°`);
    set("vecCross", `(${fmt(cr[0])}, ${fmt(cr[1])}, ${fmt(cr[2])})`);
    set("vecNorms", `|u|=${fmt(nu)}  |v|=${fmt(nv)}`);
  }

  function attachOrbit(canvas) {
    canvas.addEventListener("mousedown", (e) => { drag = { on: true, x: e.clientX, y: e.clientY }; });
    window.addEventListener("mousemove", (e) => {
      if (!drag.on) return;
      rotY += (e.clientX - drag.x) * 0.008;
      rotX = Math.max(-1.3, Math.min(1.3, rotX + (e.clientY - drag.y) * 0.008));
      drag.x = e.clientX; drag.y = e.clientY;
    });
    window.addEventListener("mouseup", () => { drag.on = false; });
    canvas.addEventListener("touchstart", (e) => { if (e.touches[0]) drag = { on: true, x: e.touches[0].clientX, y: e.touches[0].clientY }; }, { passive: true });
    canvas.addEventListener("touchmove", (e) => {
      if (!drag.on || !e.touches[0]) return;
      rotY += (e.touches[0].clientX - drag.x) * 0.008;
      rotX = Math.max(-1.3, Math.min(1.3, rotX + (e.touches[0].clientY - drag.y) * 0.008));
      drag.x = e.touches[0].clientX; drag.y = e.touches[0].clientY;
    }, { passive: true });
    canvas.addEventListener("touchend", () => { drag.on = false; });
  }

  function mountVectors(container) {
    unmount();
    active = "vectors";
    container.innerHTML = `
      <div class="subject-header animate-in">
        <div>
          <div class="hero-eyebrow" style="margin-bottom:4px;">Physics 1 & Algebra 1</div>
          <h2>3D Vector Lab (u⃗ × v⃗)</h2>
          <p style="color:var(--subtext-0); font-size:13.5px;">Drag to rotate • Enter components to compute dot product, cross product, and angle in ℝ³</p>
        </div>
      </div>
      <div class="proj-metrics animate-in">
        <div class="stat-box"><div class="stat-val" style="color:var(--green);" id="vecDot">0</div><div class="stat-lbl">u⃗ · v⃗ (Dot)</div></div>
        <div class="stat-box"><div class="stat-val" style="color:var(--yellow);" id="vecAng">0°</div><div class="stat-lbl">Angle θ</div></div>
        <div class="stat-box"><div class="stat-val" style="color:var(--accent); font-size:15px;" id="vecCross">—</div><div class="stat-lbl">u⃗ × v⃗ (Cross)</div></div>
        <div class="stat-box"><div class="stat-val" style="color:var(--teal); font-size:15px;" id="vecNorms">—</div><div class="stat-lbl">Magnitudes</div></div>
      </div>
      <div class="lab3d-card animate-in">
        <div class="lab3d-stage" style="height:360px;">
          <canvas id="vecCanvas" style="width:100%; height:100%; display:block;"></canvas>
        </div>
        <div class="proj-controls">
          <div class="calc-eq-row">
            <strong style="color:var(--teal);">u⃗</strong>
            <input type="number" step="0.5" value="${vecU[0]}" oninput="window.MathExtra.setVec('u',0,this.value)" />
            <input type="number" step="0.5" value="${vecU[1]}" oninput="window.MathExtra.setVec('u',1,this.value)" />
            <input type="number" step="0.5" value="${vecU[2]}" oninput="window.MathExtra.setVec('u',2,this.value)" />
          </div>
          <div class="calc-eq-row">
            <strong style="color:var(--yellow);">v⃗</strong>
            <input type="number" step="0.5" value="${vecV[0]}" oninput="window.MathExtra.setVec('v',0,this.value)" />
            <input type="number" step="0.5" value="${vecV[1]}" oninput="window.MathExtra.setVec('v',1,this.value)" />
            <input type="number" step="0.5" value="${vecV[2]}" oninput="window.MathExtra.setVec('v',2,this.value)" />
          </div>
        </div>
      </div>
    `;
    attachOrbit(document.getElementById("vecCanvas"));
    updateVecReadout();
    rafId = requestAnimationFrame(drawVectors);
  }

  // -------------------------------------------------------------------------
  // 3. 3D SHAPES GALLERY (Technical Drawing 1)
  // -------------------------------------------------------------------------
  let shape = "cube";
  let dim = 1.0;

  const SHAPE_META = {
    cube: { label: "Cube", vol: (a) => `a³ = ${fmt(a ** 3)}`, area: (a) => `6a² = ${fmt(6 * a * a)}` },
    cylinder: { label: "Cylinder", vol: (r) => `πr²h = ${fmt(Math.PI * r * r * (2 * r))}`, area: (r) => `2πr(r+h) = ${fmt(2 * Math.PI * r * (3 * r))}` },
    cone: { label: "Cone", vol: (r) => `⅓πr²h = ${fmt((Math.PI * r * r * 2 * r) / 3)}`, area: (r) => `πr(r+s) = ${fmt(Math.PI * r * (r + Math.sqrt(5) * r))}` },
    pyramid: { label: "Pyramid", vol: (a) => `⅓a²h = ${fmt((a * a * 1.6 * a) / 3)}`, area: (a) => `a²+2as ≈ ${fmt(a * a + 2 * a * Math.sqrt(0.25 + 2.56) * a)}` },
    sphere: { label: "Sphere", vol: (r) => `⁴⁄₃πr³ = ${fmt((4 / 3) * Math.PI * r ** 3)}`, area: (r) => `4πr² = ${fmt(4 * Math.PI * r * r)}` },
  };

  function drawShapes() {
    if (active !== "shapes") return;
    const canvas = document.getElementById("shapeCanvas");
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
    const c = theme();
    if (!drag.on) rotY += 0.008;
    ctx.clearRect(0, 0, w, h);

    if (shape === "cube") {
      const s = 1.05;
      const V = [[-s,-s,-s],[s,-s,-s],[s,s,-s],[-s,s,-s],[-s,-s,s],[s,-s,s],[s,s,s],[-s,s,s]];
      const E = [[0,1],[1,2],[2,3],[3,0],[4,5],[5,6],[6,7],[7,4],[0,4],[1,5],[2,6],[3,7]];
      E.forEach(([i, j]) => drawLine(ctx, V[i], V[j], w, h, c.accent, 2.2));
    } else if (shape === "pyramid") {
      const s = 1.15;
      const V = [[-s,-0.9,-s],[s,-0.9,-s],[s,-0.9,s],[-s,-0.9,s],[0,1.25,0]];
      const E = [[0,1],[1,2],[2,3],[3,0],[0,4],[1,4],[2,4],[3,4]];
      E.forEach(([i, j]) => drawLine(ctx, V[i], V[j], w, h, c.yellow, 2.2));
    } else if (shape === "cylinder") {
      const seg = 24, r = 1.0, y = 1.1;
      for (let i = 0; i < seg; i++) {
        const a1 = (i / seg) * Math.PI * 2, a2 = ((i + 1) / seg) * Math.PI * 2;
        drawLine(ctx, [r * Math.cos(a1), -y, r * Math.sin(a1)], [r * Math.cos(a2), -y, r * Math.sin(a2)], w, h, c.teal, 2);
        drawLine(ctx, [r * Math.cos(a1), y, r * Math.sin(a1)], [r * Math.cos(a2), y, r * Math.sin(a2)], w, h, c.teal, 2);
        if (i % 3 === 0) drawLine(ctx, [r * Math.cos(a1), -y, r * Math.sin(a1)], [r * Math.cos(a1), y, r * Math.sin(a1)], w, h, c.subtext, 1.1);
      }
    } else if (shape === "cone") {
      const seg = 24, r = 1.1, apex = [0, 1.3, 0];
      for (let i = 0; i < seg; i++) {
        const a1 = (i / seg) * Math.PI * 2, a2 = ((i + 1) / seg) * Math.PI * 2;
        drawLine(ctx, [r * Math.cos(a1), -1.0, r * Math.sin(a1)], [r * Math.cos(a2), -1.0, r * Math.sin(a2)], w, h, c.accent2, 2);
        if (i % 2 === 0) drawLine(ctx, [r * Math.cos(a1), -1.0, r * Math.sin(a1)], apex, w, h, c.subtext, 1.1);
      }
    } else if (shape === "sphere") {
      const r = 1.25;
      for (let lat = -2; lat <= 2; lat++) {
        const phi = (lat * Math.PI) / 6;
        const ry = r * Math.sin(phi), rr = r * Math.cos(phi);
        for (let i = 0; i < 24; i++) {
          const a1 = (i / 24) * Math.PI * 2, a2 = ((i + 1) / 24) * Math.PI * 2;
          drawLine(ctx, [rr * Math.cos(a1), ry, rr * Math.sin(a1)], [rr * Math.cos(a2), ry, rr * Math.sin(a2)], w, h, c.teal, 1.3);
        }
      }
      for (let lon = 0; lon < 6; lon++) {
        const th = (lon * Math.PI) / 6;
        for (let i = 0; i < 24; i++) {
          const p1 = (i / 24) * Math.PI * 2, p2 = ((i + 1) / 24) * Math.PI * 2;
          drawLine(ctx, [r * Math.cos(p1) * Math.cos(th), r * Math.sin(p1), r * Math.cos(p1) * Math.sin(th)], [r * Math.cos(p2) * Math.cos(th), r * Math.sin(p2), r * Math.cos(p2) * Math.sin(th)], w, h, c.accent, 1.2);
        }
      }
    }

    rafId = requestAnimationFrame(drawShapes);
  }

  function mountShapes(container) {
    unmount();
    active = "shapes";
    const meta = SHAPE_META[shape];
    container.innerHTML = `
      <div class="subject-header animate-in">
        <div>
          <div class="hero-eyebrow" style="margin-bottom:4px;">Technical Drawing 1 • Geometry</div>
          <h2>3D Shapes Gallery</h2>
          <p style="color:var(--subtext-0); font-size:13.5px;">Drag to rotate • Inspect wireframe geometry, volume, and surface area formulas</p>
        </div>
      </div>
      <div class="tabs animate-in">
        ${Object.entries(SHAPE_META).map(([k, v]) => `<button class="tab-btn ${shape === k ? "active" : ""}" onclick="window.MathExtra.setShape('${k}')">${v.label}</button>`).join("")}
      </div>
      <div class="lab3d-card animate-in">
        <div class="lab3d-stage" style="height:360px;">
          <canvas id="shapeCanvas" style="width:100%; height:100%; display:block;"></canvas>
          <div class="lab3d-hud">
            <span class="lab3d-chip">Volume: ${meta.vol(dim)}</span>
            <span class="lab3d-formula">Surface: ${meta.area(dim)}</span>
          </div>
        </div>
        <div class="proj-controls">
          <div class="proj-slider">
            <div class="proj-slider-head"><span>Dimension (a / r)</span><strong>${dim.toFixed(1)}</strong></div>
            <input type="range" min="0.5" max="5" step="0.1" value="${dim}" oninput="window.MathExtra.setDim(this.value)" />
          </div>
        </div>
      </div>
    `;
    attachOrbit(document.getElementById("shapeCanvas"));
    rafId = requestAnimationFrame(drawShapes);
  }

  function unmount() {
    active = null;
    if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
  }

  window.MathExtra = {
    mountMatrix,
    mountVectors,
    mountShapes,
    unmount,
    computeMatrix,
    setMatSize(n) { matSize = n; const el = document.getElementById("mainContent"); if (el) mountMatrix(el); },
    setVec(which, idx, val) {
      if (which === "u") vecU[idx] = Number(val || 0);
      else vecV[idx] = Number(val || 0);
      updateVecReadout();
    },
    setShape(s) { shape = s; const el = document.getElementById("mainContent"); if (el) mountShapes(el); },
    setDim(v) { dim = Number(v); const el = document.getElementById("mainContent"); if (el) mountShapes(el); },
  };
})();
