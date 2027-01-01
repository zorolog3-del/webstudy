/* ==========================================================================
   Extra 3D labs (offline canvas):
     molecules — Chemistry 1: VSEPR molecular shapes
     coords    — Physics 1: cylindrical and spherical kinematics
   ========================================================================== */
(function () {
  const D = Math.PI / 180;
  let raf = null;
  let mode = "molecules";
  let rotX = -0.35, rotY = 0.6, zoom = 1, spin = true, drag = null;

  // ---------- data: molecules ----------
  const s = (a) => Math.sin(a * D), c = (a) => Math.cos(a * D);
  const ring = (n, y, radius, start = 0) =>
    Array.from({ length: n }, (_, i) => {
      const a = start + (360 / n) * i;
      return [radius * c(a), y, radius * s(a)];
    });
  // AX3E with 107° between bonds
  const nh = Math.sqrt((1 - c(107)) / 1.5);

  const MOLECULES = {
    BeCl2: { label: "BeCl₂", type: "AX₂", shape: "Linear", angle: "180°", hyb: "sp", center: "Be", outer: "Cl",
      bonds: [[1, 0, 0], [-1, 0, 0]], lone: [] },
    BF3: { label: "BF₃", type: "AX₃", shape: "Trigonal planar", angle: "120°", hyb: "sp²", center: "B", outer: "F",
      bonds: ring(3, 0, 1, 90), lone: [] },
    SO2: { label: "SO₂", type: "AX₂E", shape: "Bent", angle: "≈119°", hyb: "sp²", center: "S", outer: "O",
      bonds: [[s(59.5), -c(59.5), 0], [-s(59.5), -c(59.5), 0]], lone: [[0, 1, 0]] },
    CH4: { label: "CH₄", type: "AX₄", shape: "Tetrahedral", angle: "109.5°", hyb: "sp³", center: "C", outer: "H",
      bonds: [[0, 1, 0], ...ring(3, -1 / 3, Math.sqrt(8) / 3, 90)], lone: [] },
    NH3: { label: "NH₃", type: "AX₃E", shape: "Trigonal pyramidal", angle: "107°", hyb: "sp³", center: "N", outer: "H",
      bonds: ring(3, -Math.sqrt(1 - nh * nh), nh, 90), lone: [[0, 1, 0]] },
    H2O: { label: "H₂O", type: "AX₂E₂", shape: "Bent", angle: "104.5°", hyb: "sp³", center: "O", outer: "H",
      bonds: [[s(52.25), -c(52.25), 0], [-s(52.25), -c(52.25), 0]], lone: [[0, c(57), s(57)], [0, c(57), -s(57)]] },
    PCl5: { label: "PCl₅", type: "AX₅", shape: "Trigonal bipyramidal", angle: "90°, 120°", hyb: "sp³d", center: "P", outer: "Cl",
      bonds: [[0, 1, 0], [0, -1, 0], ...ring(3, 0, 1, 90)], lone: [] },
    SF6: { label: "SF₆", type: "AX₆", shape: "Octahedral", angle: "90°", hyb: "sp³d²", center: "S", outer: "F",
      bonds: [[0, 1, 0], [0, -1, 0], ...ring(4, 0, 1)], lone: [] },
    XeF4: { label: "XeF₄", type: "AX₄E₂", shape: "Square planar", angle: "90°", hyb: "sp³d²", center: "Xe", outer: "F",
      bonds: ring(4, 0, 1), lone: [[0, 1, 0], [0, -1, 0]] },
  };
  const ATOM_COLOR = { H: "#e8e8f0", Be: "#b5e36b", B: "#f2b5a0", C: "#6f7482", N: "#5b7cfa", O: "#ef5b63",
    F: "#6fd9a0", P: "#f59f45", S: "#f2d24b", Cl: "#4ccb5f", Xe: "#4fb9c9" };
  let molecule = "H2O";
  let showLone = true;

  // ---------- data: coordinates ----------
  let system = "cyl";
  let speed = 1, t = 0, showBasis = true, showVA = true;

  // physics axes: z is up
  function position(time) {
    if (system === "cyl") {
      const rho = 1.15 + 0.25 * Math.sin(0.7 * time);
      const th = time;
      return [rho * Math.cos(th), rho * Math.sin(th), 0.9 * Math.sin(0.45 * time)];
    }
    const r = 1.5;
    const th = Math.PI / 2 + 0.85 * Math.sin(0.55 * time);
    const ph = time;
    return [r * Math.sin(th) * Math.cos(ph), r * Math.sin(th) * Math.sin(ph), r * Math.cos(th)];
  }
  function kinematics(time) {
    const h = 1e-3;
    const a = position(time - h), p = position(time), b = position(time + h);
    return {
      p,
      v: p.map((_, i) => (b[i] - a[i]) / (2 * h)),
      acc: p.map((_, i) => (b[i] - 2 * p[i] + a[i]) / (h * h)),
    };
  }

  // ---------- drawing helpers ----------
  const css = (name, fallback) => getComputedStyle(document.documentElement).getPropertyValue(name).trim() || fallback;

  function project([x, y, z], w, h) {
    const x1 = x * Math.cos(rotY) - z * Math.sin(rotY);
    const z1 = x * Math.sin(rotY) + z * Math.cos(rotY);
    const y2 = y * Math.cos(rotX) - z1 * Math.sin(rotX);
    const z2 = y * Math.sin(rotX) + z1 * Math.cos(rotX);
    const scale = (Math.min(w, h) * 1.35 * zoom) / (5.4 + z2);
    return { x: w / 2 + x1 * scale, y: h / 2 - y2 * scale, z: z2, k: scale };
  }

  function line(ctx, a, b, color, width, dash) {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.setLineDash(dash || []);
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
    ctx.stroke();
    ctx.restore();
  }

  function text(ctx, value, x, y, color, size) {
    ctx.fillStyle = color;
    ctx.font = `600 ${size || 12}px system-ui, sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(value, x, y);
  }

  function arrow(ctx, from, to, color, label, w, h) {
    const a = project(from, w, h), b = project(to, w, h);
    line(ctx, a, b, color, 2.5);
    const ang = Math.atan2(b.y - a.y, b.x - a.x);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(b.x, b.y);
    ctx.lineTo(b.x - 9 * Math.cos(ang - 0.45), b.y - 9 * Math.sin(ang - 0.45));
    ctx.lineTo(b.x - 9 * Math.cos(ang + 0.45), b.y - 9 * Math.sin(ang + 0.45));
    ctx.fill();
    text(ctx, label, b.x + 13 * Math.cos(ang), b.y + 13 * Math.sin(ang), color, 13);
  }

  function ball(ctx, p, radius, color) {
    const r = radius * p.k;
    const g = ctx.createRadialGradient(p.x - r * 0.35, p.y - r * 0.35, r * 0.1, p.x, p.y, r);
    g.addColorStop(0, "#ffffff");
    g.addColorStop(0.35, color);
    g.addColorStop(1, "#15151f");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawMolecule(ctx, w, h) {
    const m = MOLECULES[molecule];
    const origin = project([0, 0, 0], w, h);
    const items = [{ z: origin.z, draw: () => {
      ball(ctx, origin, 0.34, ATOM_COLOR[m.center]);
      text(ctx, m.center, origin.x, origin.y, "#111", 13);
    } }];
    m.bonds.forEach((dir) => {
      const p = project(dir.map((v) => v * 1.35), w, h);
      items.push({ z: p.z / 2, draw: () => line(ctx, origin, p, "#b9bccb", 0.09 * p.k) });
      items.push({ z: p.z, draw: () => {
        ball(ctx, p, 0.25, ATOM_COLOR[m.outer]);
        text(ctx, m.outer, p.x, p.y, "#111", 12);
      } });
    });
    if (showLone) m.lone.forEach((dir) => {
      const p = project(dir.map((v) => v * 0.8), w, h);
      items.push({ z: p.z, draw: () => {
        ctx.save();
        ctx.translate((origin.x + p.x) / 2, (origin.y + p.y) / 2);
        ctx.rotate(Math.atan2(p.y - origin.y, p.x - origin.x));
        const len = Math.hypot(p.x - origin.x, p.y - origin.y);
        ctx.fillStyle = "rgba(196,167,231,0.38)";
        ctx.beginPath();
        ctx.ellipse(len * 0.15, 0, len / 2 + 0.08 * p.k, 0.25 * p.k, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        text(ctx, "••", p.x, p.y, "#ffffff", 16);
      } });
    });
    items.sort((a, b) => b.z - a.z).forEach((i) => i.draw());
  }

  const up = ([x, y, z]) => [x, z, y]; // physics (z up) -> screen space

  function drawCoords(ctx, w, h) {
    const colors = {
      text: css("--text", "#e0def4"), dim: css("--surface-2", "#403d52"), basis: css("--teal", "#9ccfd8"),
      v: css("--yellow", "#f6c177"), a: css("--red", "#eb6f92"), accent: css("--accent", "#ebbcba"),
    };
    const P = (v) => project(up(v), w, h);
    [["x", [2.2, 0, 0]], ["y", [0, 2.2, 0]], ["z", [0, 0, 1.9]]].forEach(([name, end]) =>
      arrow(ctx, [0, 0, 0], up(end), colors.dim, name, w, h));

    // trajectory behind the point
    ctx.strokeStyle = colors.accent;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    for (let i = 0; i <= 140; i++) {
      const q = P(position(t - 7 + i * 0.05));
      i ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y);
    }
    ctx.stroke();

    const { p, v, acc } = kinematics(t);
    const rho = Math.hypot(p[0], p[1]);
    const r = Math.hypot(...p);
    const ph = Math.atan2(p[1], p[0]);
    const th = Math.acos(p[2] / r);
    const foot = [p[0], p[1], 0];
    line(ctx, P([0, 0, 0]), P(foot), colors.text, 1, [4, 4]);
    line(ctx, P(foot), P(p), colors.text, 1, [4, 4]);
    line(ctx, P([0, 0, 0]), P(p), colors.text, 1.5);

    const plus = (dir, k) => up(p.map((x, i) => x + dir[i] * k));
    if (showBasis) {
      const basis = system === "cyl"
        ? [["eρ", [Math.cos(ph), Math.sin(ph), 0]], ["eθ", [-Math.sin(ph), Math.cos(ph), 0]], ["ez", [0, 0, 1]]]
        : [["er", [Math.sin(th) * Math.cos(ph), Math.sin(th) * Math.sin(ph), Math.cos(th)]],
           ["eθ", [Math.cos(th) * Math.cos(ph), Math.cos(th) * Math.sin(ph), -Math.sin(th)]],
           ["eφ", [-Math.sin(ph), Math.cos(ph), 0]]];
      basis.forEach(([name, dir]) => arrow(ctx, up(p), plus(dir, 0.6), colors.basis, name, w, h));
    }
    if (showVA) {
      arrow(ctx, up(p), plus(v, 0.55), colors.v, "v", w, h);
      arrow(ctx, up(p), plus(acc, 0.55), colors.a, "a", w, h);
    }
    ball(ctx, P(p), 0.09, colors.accent);

    const deg = (x) => `${Math.round((((x / D) % 360) + 360) % 360)}°`;
    const out = document.getElementById("plusReadout");
    if (out) {
      const coords = system === "cyl"
        ? `ρ = ${rho.toFixed(2)}   θ = ${deg(ph)}   z = ${p[2].toFixed(2)}`
        : `r = ${r.toFixed(2)}   θ = ${deg(th)}   φ = ${deg(ph)}`;
      out.textContent = `${coords}   |v| = ${Math.hypot(...v).toFixed(2)}   |a| = ${Math.hypot(...acc).toFixed(2)}`;
    }
  }

  function frame() {
    const canvas = document.getElementById("plusCanvas");
    if (!canvas) { raf = null; return; }
    const { width: w, height: h } = canvas.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }
    const ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    if (spin && !drag) rotY += mode === "molecules" ? 0.006 : 0.002;
    if (mode === "molecules") drawMolecule(ctx, w, h);
    else {
      t += 0.012 * speed;
      drawCoords(ctx, w, h);
    }
    raf = requestAnimationFrame(frame);
  }

  // ---------- page ----------
  const btn = (label, call, active) =>
    `<button class="icon-btn ${active ? "primary" : ""}" onclick="window.LabsPlus.${call}">${label}</button>`;

  function mount(container, which) {
    if (which && which !== mode) {
      mode = which;
      rotX = which === "coords" ? -0.4 : -0.35;
      rotY = which === "coords" ? -2.1 : 0.6;
      zoom = 1;
    }
    const m = MOLECULES[molecule];
    const page = mode === "molecules"
      ? {
          eyebrow: "Chemistry 1", title: "Molecular Shapes (VSEPR)",
          formula: `${m.type} • ${m.hyb} • ${m.angle}`,
          info: `<h3>${m.label} — ${m.shape}</h3><p>Bond angle ${m.angle}, hybridisation ${m.hyb}, ${m.lone.length} lone pair(s) on ${m.center}. Lone pairs repel more than bonds, so they close the bond angles. Multiple bonds are drawn as a single stick.</p>`,
          controls: Object.entries(MOLECULES).map(([id, x]) => btn(x.label, `setMolecule('${id}')`, id === molecule)).join("") +
            btn("Lone pairs", "toggle('lone')", showLone),
        }
      : {
          eyebrow: "Physics 1", title: "Cylindrical & Spherical Coordinates",
          formula: system === "cyl" ? "OM = ρ eρ + z ez" : "OM = r er",
          info: `<h3>${system === "cyl" ? "Cylindrical (ρ, θ, z)" : "Spherical (r, θ, φ)"}</h3>
            <p>${system === "cyl"
              ? "v = ρ′ eρ + ρθ′ eθ + z′ ez. Watch eρ and eθ turn with the point while ez stays fixed."
              : "Motion on a sphere: v = r θ′ eθ + r sin θ φ′ eφ (r is constant). θ is measured from the z axis."}</p>
            <p id="plusReadout" style="font-family:'Cascadia Code',monospace; white-space:pre-wrap;"></p>`,
          controls: btn("Cylindrical", "setSystem('cyl')", system === "cyl") +
            btn("Spherical", "setSystem('sph')", system === "sph") +
            btn("Basis vectors", "toggle('basis')", showBasis) +
            btn("v and a", "toggle('va')", showVA) +
            `<label style="display:inline-flex; align-items:center; gap:8px; font-size:12px; color:var(--subtext-1);">Speed
              <input type="range" min="0" max="2.5" step="0.1" value="${speed}" oninput="window.LabsPlus.setSpeed(this.value)" style="accent-color:var(--accent);" /></label>`,
        };

    container.innerHTML = `
      <div class="subject-header">
        <div>
          <div class="hero-eyebrow" style="margin-bottom:4px;">${page.eyebrow} • 3D Lab</div>
          <h2>${page.title}</h2>
          <p style="color:var(--subtext-0); font-size:13.5px;">Drag to rotate</p>
        </div>
        <div style="display:flex; gap:8px; flex-wrap:wrap;">
          ${btn(spin ? "Pause Spin" : "Auto Spin", "toggle('spin')")}
          ${btn("＋", "zoomBy(1.15)")}
          ${btn("－", "zoomBy(0.87)")}
        </div>
      </div>
      <div class="lab3d-card">
        <div class="lab3d-stage">
          <canvas id="plusCanvas" style="width:100%; height:100%; display:block; touch-action:none;"></canvas>
          <div class="lab3d-hud"><span class="lab3d-formula">${page.formula}</span></div>
        </div>
        <div class="lab3d-controls">
          <div class="lab3d-info">${page.info}</div>
          <div class="lab3d-subbar" style="flex-wrap:wrap;">${page.controls}</div>
        </div>
      </div>`;

    const canvas = document.getElementById("plusCanvas");
    canvas.onpointerdown = (e) => {
      drag = { x: e.clientX, y: e.clientY };
      canvas.setPointerCapture(e.pointerId);
    };
    canvas.onpointermove = (e) => {
      if (!drag) return;
      rotY += (e.clientX - drag.x) * 0.008;
      rotX = Math.max(-1.35, Math.min(1.35, rotX - (e.clientY - drag.y) * 0.008));
      drag = { x: e.clientX, y: e.clientY };
    };
    canvas.onpointerup = canvas.onpointercancel = () => { drag = null; };

    if (raf) cancelAnimationFrame(raf);
    raf = requestAnimationFrame(frame);
  }

  function refresh() {
    const el = document.getElementById("mainContent");
    if (el) mount(el);
  }

  window.LabsPlus = {
    mount,
    unmount() {
      if (raf) cancelAnimationFrame(raf);
      raf = null;
      drag = null;
    },
    setMolecule(id) { molecule = id; refresh(); },
    setSystem(id) { system = id; refresh(); },
    setSpeed(v) { speed = Number(v); },
    zoomBy(k) { zoom = Math.max(0.55, Math.min(2.1, zoom * k)); },
    toggle(what) {
      if (what === "spin") spin = !spin;
      if (what === "lone") showLone = !showLone;
      if (what === "basis") showBasis = !showBasis;
      if (what === "va") showVA = !showVA;
      refresh();
    },
    MOLECULES,
  };
})();
