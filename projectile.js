/* ==========================================================================
   1st HNS-RE2SD — Interactive Projectile Motion Simulator (Physics 1)
   Offline Canvas 2D with real kinematic equations, velocity vectors & trails
   ========================================================================== */

(function () {
  let rafId = null;
  let params = {
    v0: 28,      // m/s
    angle: 45,   // deg
    g: 9.81,     // m/s²
    h0: 0,       // m
  };
  let simTime = 0;
  let playing = true;
  let showVectors = true;
  let trails = []; // previous trajectories for comparison

  function calcMetrics(p) {
    const rad = (p.angle * Math.PI) / 180;
    const vx0 = p.v0 * Math.cos(rad);
    const vy0 = p.v0 * Math.sin(rad);
    const disc = vy0 * vy0 + 2 * p.g * p.h0;
    const flightTime = (vy0 + Math.sqrt(Math.max(0, disc))) / p.g;
    const tApex = vy0 / p.g;
    const maxHeight = p.h0 + (vy0 * vy0) / (2 * p.g);
    const range = vx0 * flightTime;
    return { rad, vx0, vy0, flightTime, tApex, maxHeight, range };
  }

  function samplePoint(p, m, t) {
    const x = m.vx0 * t;
    const y = Math.max(0, p.h0 + m.vy0 * t - 0.5 * p.g * t * t);
    const vx = m.vx0;
    const vy = m.vy0 - p.g * t;
    return { x, y, vx, vy, speed: Math.sqrt(vx * vx + vy * vy) };
  }

  function draw() {
    const canvas = document.getElementById("projCanvas");
    if (!canvas) { rafId = null; return; }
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

    const cs = getComputedStyle(document.documentElement);
    const v = (n, fb) => (cs.getPropertyValue(n).trim() || fb);
    const accent = v("--accent", "#ebbcba");
    const accent2 = v("--accent-2", "#c4a7e7");
    const teal = v("--teal", "#9ccfd8");
    const yellow = v("--yellow", "#f6c177");
    const red = v("--red", "#eb6f92");
    const text = v("--text", "#e0def4");
    const subtext = v("--subtext-0", "#908caa");
    const surface = v("--surface-1", "#312e47");

    ctx.clearRect(0, 0, w, h);

    const m = calcMetrics(params);
    if (playing) {
      simTime += 0.028;
      if (simTime >= m.flightTime) simTime = 0;
    }

    // Dynamic world bounds (fit current + previous trails comfortably)
    let maxX = Math.max(20, m.range * 1.12);
    let maxY = Math.max(12, m.maxHeight * 1.25);
    for (const tr of trails) {
      maxX = Math.max(maxX, tr.m.range * 1.12);
      maxY = Math.max(maxY, tr.m.maxHeight * 1.25);
    }

    const padL = 52, padR = 26, padT = 28, padB = 42;
    const plotW = w - padL - padR;
    const plotH = h - padT - padB;
    const toX = (x) => padL + (x / maxX) * plotW;
    const toY = (y) => h - padB - (y / maxY) * plotH;

    // Subtle grid
    ctx.strokeStyle = surface;
    ctx.globalAlpha = 0.45;
    ctx.lineWidth = 1;
    ctx.font = "500 10.5px 'Cascadia Code', monospace";
    ctx.fillStyle = subtext;
    for (let i = 0; i <= 5; i++) {
      const gx = (maxX / 5) * i;
      const sx = toX(gx);
      ctx.beginPath(); ctx.moveTo(sx, padT); ctx.lineTo(sx, h - padB); ctx.stroke();
      ctx.globalAlpha = 0.75;
      ctx.fillText(`${Math.round(gx)}m`, sx - 10, h - padB + 18);
      ctx.globalAlpha = 0.45;

      const gy = (maxY / 4) * (i * 0.8);
      if (gy <= maxY) {
        const sy = toY(gy);
        ctx.beginPath(); ctx.moveTo(padL, sy); ctx.lineTo(w - padR, sy); ctx.stroke();
        ctx.globalAlpha = 0.75;
        ctx.fillText(`${Math.round(gy)}m`, 10, sy + 4);
        ctx.globalAlpha = 0.45;
      }
    }
    ctx.globalAlpha = 1;

    // Ground axis
    ctx.strokeStyle = subtext;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(padL, h - padB);
    ctx.lineTo(w - padR, h - padB);
    ctx.moveTo(padL, padT);
    ctx.lineTo(padL, h - padB);
    ctx.stroke();

    // Ghost comparison trails
    trails.forEach((tr) => {
      ctx.save();
      ctx.beginPath();
      ctx.setLineDash([5, 5]);
      for (let i = 0; i <= 60; i++) {
        const pt = samplePoint(tr.p, tr.m, (i / 60) * tr.m.flightTime);
        const sx = toX(pt.x), sy = toY(pt.y);
        if (i === 0) ctx.moveTo(sx, sy); else ctx.lineTo(sx, sy);
      }
      ctx.strokeStyle = accent2;
      ctx.globalAlpha = 0.42;
      ctx.lineWidth = 1.8;
      ctx.stroke();
      ctx.restore();
    });

    // Current full predicted curve
    ctx.save();
    ctx.beginPath();
    ctx.setLineDash([4, 4]);
    for (let i = 0; i <= 80; i++) {
      const pt = samplePoint(params, m, (i / 80) * m.flightTime);
      const sx = toX(pt.x), sy = toY(pt.y);
      if (i === 0) ctx.moveTo(sx, sy); else ctx.lineTo(sx, sy);
    }
    ctx.strokeStyle = accent;
    ctx.globalAlpha = 0.35;
    ctx.lineWidth = 1.8;
    ctx.stroke();
    ctx.restore();

    // Active traced path up to simTime
    ctx.beginPath();
    const steps = 60;
    for (let i = 0; i <= steps; i++) {
      const pt = samplePoint(params, m, (i / steps) * simTime);
      const sx = toX(pt.x), sy = toY(pt.y);
      if (i === 0) ctx.moveTo(sx, sy); else ctx.lineTo(sx, sy);
    }
    ctx.strokeStyle = accent;
    ctx.lineWidth = 3;
    ctx.stroke();

    // Apex marker
    if (m.tApex > 0 && m.tApex < m.flightTime) {
      const ap = samplePoint(params, m, m.tApex);
      const ax = toX(ap.x), ay = toY(ap.y);
      ctx.beginPath();
      ctx.arc(ax, ay, 4, 0, Math.PI * 2);
      ctx.fillStyle = yellow;
      ctx.fill();
      ctx.font = "600 10.5px 'Cascadia Code', monospace";
      ctx.fillStyle = yellow;
      ctx.fillText(`Hmax ${m.maxHeight.toFixed(1)}m`, ax - 32, ay - 10);
    }

    // Launch platform if h0 > 0
    if (params.h0 > 0) {
      ctx.fillStyle = surface;
      ctx.fillRect(padL - 8, toY(params.h0), 16, h - padB - toY(params.h0));
    }

    // Current projectile position
    const cur = samplePoint(params, m, simTime);
    const px = toX(cur.x), py = toY(cur.y);

    if (showVectors) {
      const vecScale = 1.8;
      // Vx vector
      ctx.strokeStyle = teal;
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px + cur.vx * vecScale, py); ctx.stroke();
      // Vy vector
      ctx.strokeStyle = red;
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px, py - cur.vy * vecScale); ctx.stroke();
      // Total V vector
      ctx.strokeStyle = yellow;
      ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px + cur.vx * vecScale, py - cur.vy * vecScale); ctx.stroke();
    }

    // Projectile orb
    ctx.beginPath();
    ctx.arc(px, py, 7.5, 0, Math.PI * 2);
    ctx.fillStyle = accent;
    ctx.fill();
    ctx.strokeStyle = text;
    ctx.lineWidth = 1.8;
    ctx.stroke();

    // Live telemetry HUD
    const hud = document.getElementById("projLiveReadout");
    if (hud) {
      hud.textContent = `t=${simTime.toFixed(2)}s  •  x=${cur.x.toFixed(1)}m  •  y=${cur.y.toFixed(1)}m  •  v=${cur.speed.toFixed(1)}m/s`;
    }

    rafId = requestAnimationFrame(draw);
  }

  function updateMetricsUI() {
    const m = calcMetrics(params);
    const set = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
    set("pmRange", `${m.range.toFixed(1)} m`);
    set("pmHeight", `${m.maxHeight.toFixed(1)} m`);
    set("pmTime", `${m.flightTime.toFixed(2)} s`);
    set("pmVx", `${m.vx0.toFixed(1)} m/s`);
    set("valV0", `${params.v0} m/s`);
    set("valAngle", `${params.angle}°`);
    set("valG", `${params.g} m/s²`);
    set("valH0", `${params.h0} m`);
  }

  function mount(container) {
    container.innerHTML = `
      <div class="subject-header animate-in">
        <div>
          <div class="hero-eyebrow" style="margin-bottom:4px;">Physics 1 • Kinematics Simulator</div>
          <h2>Projectile Motion Lab</h2>
          <p style="color:var(--subtext-0); font-size:13.5px;">Adjust launch speed, angle, gravity, and height to explore parabolic trajectories in real time</p>
        </div>
        <div style="display:flex; gap:8px; flex-wrap:wrap;">
          <button class="pill-btn" onclick="window.ProjectileLab.togglePlay()">${playing ? "Pause" : "Play"}</button>
          <button class="pill-btn" onclick="window.ProjectileLab.saveTrail()">Pin Trail (${trails.length})</button>
          <button class="pill-btn" onclick="window.ProjectileLab.clearTrails()">Clear</button>
        </div>
      </div>

      <div class="proj-metrics animate-in">
        <div class="stat-box"><div class="stat-val" id="pmRange">—</div><div class="stat-lbl">Range (R)</div></div>
        <div class="stat-box"><div class="stat-val" id="pmHeight">—</div><div class="stat-lbl">Max Height (H)</div></div>
        <div class="stat-box"><div class="stat-val" id="pmTime">—</div><div class="stat-lbl">Flight Time (T)</div></div>
        <div class="stat-box"><div class="stat-val" id="pmVx">—</div><div class="stat-lbl">Horizontal vₓ</div></div>
      </div>

      <div class="lab3d-card animate-in">
        <div class="lab3d-stage" style="height:400px; cursor:default;">
          <canvas id="projCanvas" style="width:100%; height:100%; display:block;"></canvas>
          <div class="lab3d-hud">
            <span class="lab3d-chip">y(x) = h₀ + x tanθ − gx²/(2v₀²cos²θ)</span>
            <span class="lab3d-formula" id="projLiveReadout">t=0.00s</span>
          </div>
        </div>

        <div class="proj-controls">
          <div class="proj-slider">
            <div class="proj-slider-head"><span>Initial Speed (v₀)</span><strong id="valV0"></strong></div>
            <input type="range" min="5" max="60" step="1" value="${params.v0}" oninput="window.ProjectileLab.set('v0', this.value)" />
          </div>
          <div class="proj-slider">
            <div class="proj-slider-head"><span>Launch Angle (θ)</span><strong id="valAngle"></strong></div>
            <input type="range" min="5" max="85" step="1" value="${params.angle}" oninput="window.ProjectileLab.set('angle', this.value)" />
          </div>
          <div class="proj-slider">
            <div class="proj-slider-head"><span>Gravity (g)</span><strong id="valG"></strong></div>
            <input type="range" min="1.6" max="20" step="0.1" value="${params.g}" oninput="window.ProjectileLab.set('g', this.value)" />
          </div>
          <div class="proj-slider">
            <div class="proj-slider-head"><span>Initial Height (h₀)</span><strong id="valH0"></strong></div>
            <input type="range" min="0" max="30" step="1" value="${params.h0}" oninput="window.ProjectileLab.set('h0', this.value)" />
          </div>
        </div>

        <div style="padding:0 22px 16px; display:flex; gap:8px; flex-wrap:wrap; align-items:center;">
          <span style="font-size:12px; color:var(--subtext-0);">Presets:</span>
          <button class="icon-btn" onclick="window.ProjectileLab.preset(28,45,9.81,0)">Earth 45°</button>
          <button class="icon-btn" onclick="window.ProjectileLab.preset(28,45,1.62,0)">Moon (1.62)</button>
          <button class="icon-btn" onclick="window.ProjectileLab.preset(28,45,3.72,0)">Mars (3.72)</button>
          <button class="icon-btn" onclick="window.ProjectileLab.preset(25,30,9.81,12)">Cliff Launch</button>
          <button class="icon-btn ${showVectors ? "primary" : ""}" style="margin-left:auto;" onclick="window.ProjectileLab.toggleVectors()">Velocity Vectors</button>
        </div>
      </div>
    `;

    updateMetricsUI();
    if (rafId) cancelAnimationFrame(rafId);
    rafId = requestAnimationFrame(draw);
  }

  function unmount() {
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  window.ProjectileLab = {
    mount,
    unmount,
    set(key, val) {
      params[key] = Number(val);
      simTime = 0;
      updateMetricsUI();
    },
    preset(v0, angle, g, h0) {
      params = { v0, angle, g, h0 };
      simTime = 0;
      const el = document.getElementById("mainContent");
      if (el) mount(el);
    },
    togglePlay() {
      playing = !playing;
      const el = document.getElementById("mainContent");
      if (el) mount(el);
    },
    toggleVectors() {
      showVectors = !showVectors;
      const el = document.getElementById("mainContent");
      if (el) mount(el);
    },
    saveTrail() {
      if (trails.length >= 5) trails.shift();
      trails.push({ p: { ...params }, m: calcMetrics(params) });
      const el = document.getElementById("mainContent");
      if (el) mount(el);
    },
    clearTrails() {
      trails = [];
      simTime = 0;
      const el = document.getElementById("mainContent");
      if (el) mount(el);
    },
  };
})();
