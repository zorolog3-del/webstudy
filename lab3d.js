/* ==========================================================================
   1st HNS-RE2SD — Interactive 3D Science Lab (Pure Offline Canvas 3D)
   Models:
     1. Chemistry 1 — Quantum Atom Orbitals (1s, 2p, 3d_xy, 3d_z²)
     2. Physics 1   — Rotational Motion & Torque (τ = r × F)
     3. Analysis 1  — 3D Surfaces z = f(x, y) (Wave, Paraboloid, Saddle)
     4. Tech Draw 1 — Orthogonal Projections (Front, Top, Side)
   ========================================================================== */

(function () {
  let rafId = null;
  let activeModel = "atom";
  let activeSub = "2p";
  let autoRotate = true;
  let rotX = 0.42;
  let rotY = 0.55;
  let zoom = 1;
  let drag = { active: false, x: 0, y: 0 };
  let physSpeed = 1.0;
  let time = 0;

  let atomPoints = [];
  let cachedSub = "";

  const SUB_OPTIONS = {
    atom: [
      { id: "1s", label: "1s Sphere" },
      { id: "2p", label: "2p Dumbbell" },
      { id: "3d", label: "3d Cloverleaf" },
      { id: "3dz2", label: "3d z² Ring" },
    ],
    physics: [
      { id: "torque", label: "Torque τ = r × F" },
      { id: "gyro", label: "Precession View" },
    ],
    analysis: [
      { id: "wave", label: "Wave sin(r)" },
      { id: "paraboloid", label: "Paraboloid" },
      { id: "saddle", label: "Saddle" },
    ],
    drawing: [
      { id: "lblock", label: "L-Block + Views" },
      { id: "rays", label: "Show Projection Rays" },
    ],
  };

  const MODEL_META = {
    atom: {
      title: "Quantum Atom Model",
      subject: "Chemistry 1",
      formula: "ψ(r, θ, φ) = Rₙₗ(r) · Yₗᵐ(θ, φ)",
      desc: "Monte Carlo probability cloud sampled from hydrogen-like atomic orbitals. Positive and negative wavefunction phases are shown in distinct theme hues.",
    },
    physics: {
      title: "Rotational Dynamics & Torque",
      subject: "Physics 1",
      formula: "τ⃗ = r⃗ × F⃗   |   L⃗ = I ω⃗",
      desc: "Interactive rigid-disk rotation showing position vector r⃗, applied tangential force F⃗, and resulting axial torque vector τ⃗ perpendicular to the plane.",
    },
    analysis: {
      title: "3D Surfaces z = f(x, y)",
      subject: "Analysis 1",
      formula: "z = f(x, y)  ∈ ℝ³",
      desc: "Depth-sorted wireframe mesh of classic multivariable calculus surfaces. Drag to inspect curvature, extrema, and saddle geometry.",
    },
    drawing: {
      title: "Orthogonal Projection",
      subject: "Technical Drawing 1",
      formula: "Front (XZ) • Side (YZ) • Top (XY)",
      desc: "First-angle style projection of a stepped engineering L-block onto its three orthogonal reference planes.",
    },
  };

  function getThemeColors() {
    const cs = getComputedStyle(document.documentElement);
    const v = (name, fallback) => (cs.getPropertyValue(name).trim() || fallback);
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
      crust: v("--bg-crust", "#13111c"),
    };
  }

  function hexToRgba(hex, alpha) {
    if (!hex) return `rgba(200,200,255,${alpha})`;
    hex = hex.replace("#", "");
    if (hex.length === 3) hex = hex.split("").map((c) => c + c).join("");
    if (hex.length !== 6) return `rgba(200,200,255,${alpha})`;
    const r = parseInt(hex.slice(0, 2), 16);
    const g = parseInt(hex.slice(2, 4), 16);
    const b = parseInt(hex.slice(4, 6), 16);
    return `rgba(${r},${g},${b},${alpha})`;
  }

  function project(x, y, z, w, h, fov = 420) {
    const cy = Math.cos(rotY), sy = Math.sin(rotY);
    const cx = Math.cos(rotX), sx = Math.sin(rotX);

    const x1 = x * cy - z * sy;
    const z1 = x * sy + z * cy;
    const y2 = y * cx - z1 * sx;
    const z2 = y * sx + z1 * cx;

    const camDist = 5.4 / zoom;
    const scale = fov / (camDist + z2);
    return { sx: w / 2 + x1 * scale, sy: h / 2 - y2 * scale, z: z2, scale };
  }

  function sampleOrbital(orbital) {
    const pts = [];
    const count = 950;
    let guard = 0;
    while (pts.length < count && guard < count * 60) {
      guard++;
      const x = (Math.random() - 0.5) * 4.2;
      const y = (Math.random() - 0.5) * 4.2;
      const z = (Math.random() - 0.5) * 4.2;
      const r2 = x * x + y * y + z * z;
      const r = Math.sqrt(r2);
      if (r < 0.08 || r > 2.05) continue;

      let prob = 0;
      let phase = 1;
      if (orbital === "1s") {
        prob = Math.exp(-2.1 * r);
        phase = 1;
      } else if (orbital === "2p") {
        const psi = y * Math.exp(-1.5 * r);
        prob = psi * psi * 14;
        phase = psi >= 0 ? 1 : -1;
      } else if (orbital === "3d") {
        const psi = x * z * Math.exp(-1.2 * r);
        prob = psi * psi * 45;
        phase = psi >= 0 ? 1 : -1;
      } else {
        const cosT2 = (y * y) / (r2 + 1e-6);
        const psi = (3 * cosT2 - 1) * Math.exp(-1.15 * r);
        prob = psi * psi * 2.2;
        phase = psi >= 0 ? 1 : -1;
      }

      if (Math.random() < prob) {
        pts.push({ x, y, z, phase, size: 1.2 + Math.random() * 1.9, speed: 0.25 + Math.random() * 0.5 });
      }
    }
    return pts;
  }

  function drawLine3D(ctx, p1, p2, w, h, color, width = 1.5, dash = null) {
    const a = project(p1[0], p1[1], p1[2], w, h);
    const b = project(p2[0], p2[1], p2[2], w, h);
    ctx.save();
    ctx.beginPath();
    if (dash) ctx.setLineDash(dash);
    ctx.moveTo(a.sx, a.sy);
    ctx.lineTo(b.sx, b.sy);
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.stroke();
    ctx.restore();
    return { a, b };
  }

  function drawArrow3D(ctx, p1, p2, w, h, color, label, width = 3) {
    const { a, b } = drawLine3D(ctx, p1, p2, w, h, color, width);
    const angle = Math.atan2(b.sy - a.sy, b.sx - a.sx);
    const head = 10;
    ctx.save();
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(b.sx, b.sy);
    ctx.lineTo(b.sx - head * Math.cos(angle - 0.42), b.sy - head * Math.sin(angle - 0.42));
    ctx.lineTo(b.sx - head * Math.cos(angle + 0.42), b.sy - head * Math.sin(angle + 0.42));
    ctx.closePath();
    ctx.fill();
    if (label) {
      ctx.font = "700 13px 'Cascadia Code', Consolas, monospace";
      ctx.fillStyle = color;
      ctx.fillText(label, b.sx + 9, b.sy - 6);
    }
    ctx.restore();
  }

  function drawAxes(ctx, w, h, colors, len = 2.0) {
    drawLine3D(ctx, [-len, 0, 0], [len, 0, 0], w, h, hexToRgba(colors.surface, 0.45), 1);
    drawLine3D(ctx, [0, -len, 0], [0, len, 0], w, h, hexToRgba(colors.surface, 0.45), 1);
    drawLine3D(ctx, [0, 0, -len], [0, 0, len], w, h, hexToRgba(colors.surface, 0.45), 1);
    ctx.font = "600 11px 'Cascadia Code', Consolas, monospace";
    ctx.fillStyle = hexToRgba(colors.subtext, 0.75);
    const px = project(len + 0.16, 0, 0, w, h);
    const py = project(0, len + 0.16, 0, w, h);
    const pz = project(0, 0, len + 0.16, w, h);
    ctx.fillText("x", px.sx, px.sy);
    ctx.fillText("y", py.sx, py.sy);
    ctx.fillText("z", pz.sx, pz.sy);
  }

  function renderAtom(ctx, w, h, colors) {
    if (cachedSub !== activeSub || !atomPoints.length) {
      atomPoints = sampleOrbital(activeSub);
      cachedSub = activeSub;
    }

    drawAxes(ctx, w, h, colors, 2.05);

    // Subtle probability orbital rings
    for (let ring = 0; ring < 3; ring++) {
      ctx.beginPath();
      const tilt = (ring * Math.PI) / 3;
      const rad = 1.55;
      for (let i = 0; i <= 64; i++) {
        const t = (i / 64) * Math.PI * 2;
        const rx = rad * Math.cos(t);
        const ry = rad * Math.sin(t) * Math.cos(tilt);
        const rz = rad * Math.sin(t) * Math.sin(tilt);
        const p = project(rx, ry, rz, w, h);
        if (i === 0) ctx.moveTo(p.sx, p.sy);
        else ctx.lineTo(p.sx, p.sy);
      }
      ctx.strokeStyle = hexToRgba(colors.teal, 0.14);
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    // Quantum cloud points depth-sorted
    const projected = atomPoints.map((pt) => {
      const shimmer = 1 + 0.04 * Math.sin(time * 2.5 * pt.speed + pt.x * 3);
      const p = project(pt.x * shimmer, pt.y * shimmer, pt.z * shimmer, w, h);
      return { ...p, phase: pt.phase, size: pt.size };
    });
    projected.sort((a, b) => b.z - a.z);

    for (const p of projected) {
      const alpha = Math.max(0.18, Math.min(0.92, 0.85 - (p.z + 2) * 0.16));
      ctx.fillStyle = p.phase > 0 ? hexToRgba(colors.accent, alpha) : hexToRgba(colors.accent2, alpha);
      ctx.beginPath();
      ctx.arc(p.sx, p.sy, p.size * (p.scale / 82), 0, Math.PI * 2);
      ctx.fill();
    }

    // Glowing nucleus
    const n = project(0, 0, 0, w, h);
    const glow = ctx.createRadialGradient(n.sx, n.sy, 2, n.sx, n.sy, 32);
    glow.addColorStop(0, hexToRgba(colors.yellow, 0.95));
    glow.addColorStop(0.35, hexToRgba(colors.red, 0.55));
    glow.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(n.sx, n.sy, 32, 0, Math.PI * 2);
    ctx.fill();

    // Nucleon cluster
    const nucleons = [
      [0, 0, 0, colors.red],
      [0.09, 0.05, 0.04, colors.teal],
      [-0.08, 0.06, -0.04, colors.yellow],
      [0.02, -0.09, 0.05, colors.red],
      [-0.05, -0.04, 0.08, colors.teal],
    ];
    for (const [nx, ny, nz, col] of nucleons) {
      const np = project(nx, ny, nz, w, h);
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(np.sx, np.sy, 5.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function renderPhysics(ctx, w, h, colors) {
    drawAxes(ctx, w, h, colors, 2.2);

    const omega = time * 1.15 * physSpeed;
    const tilt = activeSub === "gyro" ? 0.25 * Math.sin(time * 0.9) : 0;

    // Rotating rigid disk
    const R = 1.45;
    ctx.beginPath();
    for (let i = 0; i <= 72; i++) {
      const a = (i / 72) * Math.PI * 2;
      const px = R * Math.cos(a);
      const pz = R * Math.sin(a);
      const py = px * Math.sin(tilt);
      const p = project(px, py, pz, w, h);
      if (i === 0) ctx.moveTo(p.sx, p.sy);
      else ctx.lineTo(p.sx, p.sy);
    }
    ctx.fillStyle = hexToRgba(colors.surface, 0.28);
    ctx.fill();
    ctx.strokeStyle = hexToRgba(colors.teal, 0.7);
    ctx.lineWidth = 2;
    ctx.stroke();

    // Spokes
    for (let s = 0; s < 6; s++) {
      const a = omega + (s * Math.PI) / 3;
      const sx = R * Math.cos(a);
      const sz = R * Math.sin(a);
      drawLine3D(ctx, [0, 0, 0], [sx, sx * Math.sin(tilt), sz], w, h, hexToRgba(colors.subtext, 0.28), 1);
    }

    // Mass point
    const mx = R * Math.cos(omega);
    const mz = R * Math.sin(omega);
    const my = mx * Math.sin(tilt);
    const mp = project(mx, my, mz, w, h);

    // Vectors: r, F (tangential), torque (axial y)
    drawArrow3D(ctx, [0, 0, 0], [mx, my, mz], w, h, colors.teal, "r⃗", 3);
    const fx = -Math.sin(omega) * 1.1;
    const fz = Math.cos(omega) * 1.1;
    drawArrow3D(ctx, [mx, my, mz], [mx + fx, my + 0.05, mz + fz], w, h, colors.yellow, "F⃗", 3);
    drawArrow3D(ctx, [0, 0, 0], [0, 1.65 * Math.max(0.5, physSpeed * 0.75), 0], w, h, colors.red, "τ⃗ = r⃗×F⃗", 3.5);

    // Mass bob
    ctx.fillStyle = colors.accent;
    ctx.beginPath();
    ctx.arc(mp.sx, mp.sy, 8.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = colors.text;
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Live readout
    ctx.font = "600 12px 'Cascadia Code', Consolas, monospace";
    ctx.fillStyle = colors.subtext;
    ctx.fillText(`|τ| = ${(R * 1.1 * physSpeed).toFixed(2)} N·m   ω = ${(1.15 * physSpeed).toFixed(2)} rad/s`, 20, h - 20);
  }

  function renderAnalysis(ctx, w, h, colors) {
    const N = 19;
    const range = 1.85;
    const step = (range * 2) / N;

    function f(x, z) {
      if (activeSub === "wave") {
        const r = Math.sqrt(x * x + z * z);
        return Math.sin(r * 2.5 - time * 2.2) * Math.exp(-r * 0.25) * 0.9;
      }
      if (activeSub === "paraboloid") {
        return (x * x + z * z) * 0.36 - 0.85;
      }
      return (x * x - z * z) * 0.34;
    }

    const grid = [];
    for (let i = 0; i <= N; i++) {
      const row = [];
      for (let j = 0; j <= N; j++) {
        const x = -range + i * step;
        const z = -range + j * step;
        const y = f(x, z);
        row.push({ ...project(x, y, z, w, h), y });
      }
      grid.push(row);
    }

    const quads = [];
    for (let i = 0; i < N; i++) {
      for (let j = 0; j < N; j++) {
        const a = grid[i][j], b = grid[i + 1][j], c = grid[i + 1][j + 1], d = grid[i][j + 1];
        const avgZ = (a.z + b.z + c.z + d.z) / 4;
        const avgY = (a.y + b.y + c.y + d.y) / 4;
        quads.push({ a, b, c, d, avgZ, avgY });
      }
    }
    quads.sort((p, q) => q.avgZ - p.avgZ);

    for (const q of quads) {
      const t = Math.max(0, Math.min(1, (q.avgY + 0.95) / 1.9));
      const fillCol = t > 0.5 ? hexToRgba(colors.accent, 0.2 + (t - 0.5) * 0.55) : hexToRgba(colors.accent2, 0.2 + (0.5 - t) * 0.55);
      ctx.beginPath();
      ctx.moveTo(q.a.sx, q.a.sy);
      ctx.lineTo(q.b.sx, q.b.sy);
      ctx.lineTo(q.c.sx, q.c.sy);
      ctx.lineTo(q.d.sx, q.d.sy);
      ctx.closePath();
      ctx.fillStyle = fillCol;
      ctx.fill();
      ctx.strokeStyle = t > 0.5 ? hexToRgba(colors.accent, 0.65) : hexToRgba(colors.teal, 0.55);
      ctx.lineWidth = 0.9;
      ctx.stroke();
    }

    drawAxes(ctx, w, h, colors, 2.0);
  }

  function renderDrawing(ctx, w, h, colors) {
    // Stepped L-block vertices
    const V = [
      [-0.7, -0.6, -0.5], [0.7, -0.6, -0.5], [0.7, -0.1, -0.5], [-0.1, -0.1, -0.5], [-0.1, 0.7, -0.5], [-0.7, 0.7, -0.5],
      [-0.7, -0.6, 0.5],  [0.7, -0.6, 0.5],  [0.7, -0.1, 0.5],  [-0.1, -0.1, 0.5],  [-0.1, 0.7, 0.5],  [-0.7, 0.7, 0.5],
    ];
    const edges = [
      [0,1],[1,2],[2,3],[3,4],[4,5],[5,0],
      [6,7],[7,8],[8,9],[9,10],[10,11],[11,6],
      [0,6],[1,7],[2,8],[3,9],[4,10],[5,11]
    ];

    const planeD = 1.65;

    // Reference planes
    const drawPlane = (corners, label, lx, ly, lz, color) => {
      ctx.beginPath();
      corners.forEach((pt, idx) => {
        const p = project(pt[0], pt[1], pt[2], w, h);
        if (idx === 0) ctx.moveTo(p.sx, p.sy);
        else ctx.lineTo(p.sx, p.sy);
      });
      ctx.closePath();
      ctx.fillStyle = hexToRgba(color, 0.08);
      ctx.fill();
      ctx.strokeStyle = hexToRgba(color, 0.35);
      ctx.lineWidth = 1.2;
      ctx.stroke();

      const lp = project(lx, ly, lz, w, h);
      ctx.font = "700 11px 'Cascadia Code', Consolas, monospace";
      ctx.fillStyle = hexToRgba(color, 0.9);
      ctx.fillText(label, lp.sx - 18, lp.sy);
    };

    drawPlane([[-1.2,-1.0,-planeD],[1.2,-1.0,-planeD],[1.2,1.1,-planeD],[-1.2,1.1,-planeD]], "FRONT", 0, 1.22, -planeD, colors.accent);
    drawPlane([[-1.2,-planeD,-1.0],[1.2,-planeD,-1.0],[1.2,-planeD,1.0],[-1.2,-planeD,1.0]], "TOP", 0, -planeD, 1.15, colors.teal);
    drawPlane([[planeD,-1.0,-1.0],[planeD,-1.0,1.0],[planeD,1.1,1.0],[planeD,1.1,-1.0]], "SIDE", planeD, 1.22, 0, colors.yellow);

    // Optional dashed projection rays
    if (activeSub === "rays") {
      V.slice(0, 6).forEach((v) => {
        drawLine3D(ctx, v, [v[0], v[1], -planeD], w, h, hexToRgba(colors.accent, 0.28), 0.9, [4, 4]);
      });
      V.forEach((v) => {
        drawLine3D(ctx, v, [v[0], -planeD, v[2]], w, h, hexToRgba(colors.teal, 0.2), 0.8, [3, 4]);
      });
    }

    // 2D Projected silhouettes
    edges.forEach(([i, j]) => {
      const a = V[i], b = V[j];
      drawLine3D(ctx, [a[0], a[1], -planeD], [b[0], b[1], -planeD], w, h, hexToRgba(colors.accent, 0.78), 1.6);
      drawLine3D(ctx, [a[0], -planeD, a[2]], [b[0], -planeD, b[2]], w, h, hexToRgba(colors.teal, 0.72), 1.5);
      drawLine3D(ctx, [planeD, a[1], a[2]], [planeD, b[1], b[2]], w, h, hexToRgba(colors.yellow, 0.75), 1.5);
    });

    // Main 3D L-Block faces & edges
    const frontFace = [0,1,2,3,4,5].map((i) => project(V[i][0], V[i][1], V[i][2], w, h));
    const backFace = [6,7,8,9,10,11].map((i) => project(V[i][0], V[i][1], V[i][2], w, h));
    [frontFace, backFace].forEach((face) => {
      ctx.beginPath();
      face.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.sx, p.sy) : ctx.lineTo(p.sx, p.sy)));
      ctx.closePath();
      ctx.fillStyle = hexToRgba(colors.accent, 0.14);
      ctx.fill();
    });

    edges.forEach(([i, j]) => {
      drawLine3D(ctx, V[i], V[j], w, h, colors.text, 2.3);
    });
  }

  function renderFrame() {
    const canvas = document.getElementById("lab3dCanvas");
    if (!canvas) {
      rafId = null;
      return;
    }
    const rect = canvas.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    if (canvas.width !== Math.round(rect.width * dpr) || canvas.height !== Math.round(rect.height * dpr)) {
      canvas.width = Math.round(rect.width * dpr);
      canvas.height = Math.round(rect.height * dpr);
    }

    const ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const w = rect.width;
    const h = rect.height;
    const colors = getThemeColors();

    ctx.clearRect(0, 0, w, h);

    time += 0.016;
    if (autoRotate && !drag.active) {
      rotY += 0.0045;
    }

    if (activeModel === "atom") renderAtom(ctx, w, h, colors);
    else if (activeModel === "physics") renderPhysics(ctx, w, h, colors);
    else if (activeModel === "analysis") renderAnalysis(ctx, w, h, colors);
    else if (activeModel === "drawing") renderDrawing(ctx, w, h, colors);

    rafId = requestAnimationFrame(renderFrame);
  }

  function mount(container) {
    const meta = MODEL_META[activeModel];
    const subs = SUB_OPTIONS[activeModel];

    container.innerHTML = `
      <div class="subject-header animate-in">
        <div>
          <div class="hero-eyebrow" style="margin-bottom:4px;">Interactive Offline 3D Lab</div>
          <h2>3D Science & Engineering Lab</h2>
          <p style="color:var(--subtext-0); font-size:13.5px;">Drag to rotate • Scroll to zoom • Syncs automatically with your active theme</p>
        </div>
        <div style="display:flex; gap:8px; flex-wrap:wrap;">
          <button class="pill-btn" onclick="window.Lab3D.toggleAuto()">
            ${autoRotate ? "Pause Spin" : "Auto Spin"}
          </button>
          <button class="pill-btn" onclick="window.Lab3D.resetView()">Reset View</button>
        </div>
      </div>

      <div class="tabs animate-in">
        <button class="tab-btn ${activeModel === "atom" ? "active" : ""}" onclick="window.Lab3D.setModel('atom')">Quantum Atom (Chem 1)</button>
        <button class="tab-btn ${activeModel === "physics" ? "active" : ""}" onclick="window.Lab3D.setModel('physics')">Rotational Torque (Phys 1)</button>
        <button class="tab-btn ${activeModel === "analysis" ? "active" : ""}" onclick="window.Lab3D.setModel('analysis')">3D Surfaces (Analysis 1)</button>
        <button class="tab-btn ${activeModel === "drawing" ? "active" : ""}" onclick="window.Lab3D.setModel('drawing')">Orthogonal View (Tech Draw 1)</button>
      </div>

      <div class="lab3d-card animate-in">
        <div class="lab3d-stage">
          <canvas id="lab3dCanvas"></canvas>
          <div class="lab3d-hud">
            <span class="lab3d-chip">${meta.subject}</span>
            <span class="lab3d-formula">${meta.formula}</span>
          </div>
        </div>
        <div class="lab3d-controls">
          <div class="lab3d-info">
            <h3>${meta.title}</h3>
            <p>${meta.desc}</p>
          </div>
          <div class="lab3d-subbar">
            ${subs.map((s) => `<button class="icon-btn ${activeSub === s.id ? "primary" : ""}" onclick="window.Lab3D.setSub('${s.id}')">${s.label}</button>`).join("")}
            ${activeModel === "physics" ? `
              <label style="display:inline-flex; align-items:center; gap:8px; font-size:12px; color:var(--subtext-1); margin-left:8px;">
                Speed
                <input type="range" min="0.2" max="2.5" step="0.1" value="${physSpeed}" oninput="window.Lab3D.setSpeed(this.value)" style="accent-color:var(--accent);" />
              </label>` : ""}
          </div>
        </div>
      </div>
    `;

    const canvas = document.getElementById("lab3dCanvas");
    const onDown = (x, y) => { drag.active = true; drag.x = x; drag.y = y; };
    const onMove = (x, y) => {
      if (!drag.active) return;
      rotY += (x - drag.x) * 0.008;
      rotX = Math.max(-1.35, Math.min(1.35, rotX + (y - drag.y) * 0.008));
      drag.x = x;
      drag.y = y;
    };
    const onUp = () => { drag.active = false; };

    canvas.addEventListener("mousedown", (e) => onDown(e.clientX, e.clientY));
    window.addEventListener("mousemove", (e) => onMove(e.clientX, e.clientY));
    window.addEventListener("mouseup", onUp);
    canvas.addEventListener("touchstart", (e) => {
      if (e.touches[0]) onDown(e.touches[0].clientX, e.touches[0].clientY);
    }, { passive: true });
    canvas.addEventListener("touchmove", (e) => {
      if (e.touches[0]) onMove(e.touches[0].clientX, e.touches[0].clientY);
    }, { passive: true });
    canvas.addEventListener("touchend", onUp);
    canvas.addEventListener("wheel", (e) => {
      e.preventDefault();
      zoom = Math.max(0.55, Math.min(2.1, zoom - e.deltaY * 0.0008));
    }, { passive: false });

    if (rafId) cancelAnimationFrame(rafId);
    rafId = requestAnimationFrame(renderFrame);
  }

  function unmount() {
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  window.Lab3D = {
    mount,
    unmount,
    setModel(model) {
      activeModel = model;
      activeSub = SUB_OPTIONS[model][0].id;
      const el = document.getElementById("mainContent");
      if (el) mount(el);
    },
    setSub(sub) {
      activeSub = sub;
      const el = document.getElementById("mainContent");
      if (el) mount(el);
    },
    setSpeed(val) {
      physSpeed = Number(val);
    },
    toggleAuto() {
      autoRotate = !autoRotate;
      const el = document.getElementById("mainContent");
      if (el) mount(el);
    },
    resetView() {
      rotX = 0.42;
      rotY = 0.55;
      zoom = 1;
    },
  };
})();
