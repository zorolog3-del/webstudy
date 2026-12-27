/* ==========================================================================
   1st HNS-RE2SD — Physics Extra Labs (100% Offline Canvas)
   1. Pendulum Lab (Conservation of Energy K + U = E)
   2. Collisions Lab (1D Elastic & Inelastic Momentum)
   3. Double-Slit Wave Interference Lab
   ========================================================================== */

(function () {
  let rafId = null;
  let active = null;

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
      surface: v("--surface-1", "#312e47"),
      crust: v("--bg-crust", "#13111c"),
    };
  }

  // -------------------------------------------------------------------------
  // 1. PENDULUM LAB
  // -------------------------------------------------------------------------
  let pLen = 1.6, pMass = 2.0, pG = 9.81, pTheta = 0.85, pOmega = 0, pDamp = 0, pPlay = true;

  function drawPendulum() {
    if (active !== "pendulum") return;
    const canvas = document.getElementById("pendCanvas");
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

    if (pPlay) {
      const dt = 0.016;
      const sub = 4;
      const sdt = dt / sub;
      for (let i = 0; i < sub; i++) {
        const alpha = -(pG / pLen) * Math.sin(pTheta) - pDamp * pOmega;
        pOmega += alpha * sdt;
        pTheta += pOmega * sdt;
      }
    }

    ctx.clearRect(0, 0, w, h);

    const ox = w * 0.5, oy = 46;
    const pxLen = Math.min(h - 110, w * 0.42) * (0.45 + (pLen - 0.5) * 0.25);
    const bx = ox + pxLen * Math.sin(pTheta);
    const by = oy + pxLen * Math.cos(pTheta);

    // Pivot support
    ctx.strokeStyle = c.surface;
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(ox - 60, oy); ctx.lineTo(ox + 60, oy); ctx.stroke();

    // Vertical reference line
    ctx.save();
    ctx.setLineDash([5, 5]);
    ctx.strokeStyle = c.subtext;
    ctx.globalAlpha = 0.45;
    ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(ox, oy + pxLen + 25); ctx.stroke();
    ctx.restore();

    // Swing arc
    ctx.strokeStyle = c.teal;
    ctx.globalAlpha = 0.22;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(ox, oy, pxLen, Math.PI / 2 - 1.2, Math.PI / 2 + 1.2);
    ctx.stroke();
    ctx.globalAlpha = 1;

    // Rod & bob
    ctx.strokeStyle = c.text;
    ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(bx, by); ctx.stroke();

    ctx.beginPath(); ctx.arc(ox, oy, 5, 0, Math.PI * 2); ctx.fillStyle = c.accent; ctx.fill();
    const bobR = 12 + pMass * 2.4;
    ctx.beginPath(); ctx.arc(bx, by, bobR, 0, Math.PI * 2); ctx.fillStyle = c.accent; ctx.fill();
    ctx.strokeStyle = c.text; ctx.lineWidth = 1.8; ctx.stroke();

    // Energy calculation
    const height = pLen * (1 - Math.cos(pTheta));
    const v = pLen * pOmega;
    const U = pMass * pG * height;
    const K = 0.5 * pMass * v * v;
    const E = Math.max(0.001, U + K);
    const T = 2 * Math.PI * Math.sqrt(pLen / pG);

    const setBar = (id, pct) => { const el = document.getElementById(id); if (el) el.style.width = `${Math.max(0, Math.min(100, pct))}%`; };
    setBar("pendBarK", (K / E) * 100);
    setBar("pendBarU", (U / E) * 100);
    const setTxt = (id, txt) => { const el = document.getElementById(id); if (el) el.textContent = txt; };
    setTxt("pendKVal", `${K.toFixed(2)} J`);
    setTxt("pendUVal", `${U.toFixed(2)} J`);
    setTxt("pendEVal", `${(U + K).toFixed(2)} J`);
    setTxt("pendTVal", `${T.toFixed(2)} s`);
    setTxt("pendHud", `θ = ${((pTheta * 180) / Math.PI).toFixed(1)}°  •  ω = ${pOmega.toFixed(2)} rad/s`);

    rafId = requestAnimationFrame(drawPendulum);
  }

  function mountPendulum(container) {
    unmount();
    active = "pendulum";
    container.innerHTML = `
      <div class="subject-header animate-in">
        <div>
          <div class="hero-eyebrow" style="margin-bottom:4px;">Physics 1 • Energy Conservation</div>
          <h2>Pendulum & Energy Lab</h2>
          <p style="color:var(--subtext-0); font-size:13.5px;">Observe kinetic energy (K) and potential energy (U) exchanging continuously in real time</p>
        </div>
        <div style="display:flex; gap:8px; flex-wrap:wrap;">
          <button class="pill-btn" onclick="window.PhysicsExtra.togglePend()">${pPlay ? "Pause" : "Play"}</button>
          <button class="pill-btn" onclick="window.PhysicsExtra.resetPend()">Reset 50°</button>
        </div>
      </div>

      <div class="proj-metrics animate-in">
        <div class="stat-box"><div class="stat-val" style="color:var(--teal);" id="pendKVal">0 J</div><div class="stat-lbl">Kinetic (K)</div></div>
        <div class="stat-box"><div class="stat-val" style="color:var(--yellow);" id="pendUVal">0 J</div><div class="stat-lbl">Potential (U)</div></div>
        <div class="stat-box"><div class="stat-val" style="color:var(--green);" id="pendEVal">0 J</div><div class="stat-lbl">Total (E = K+U)</div></div>
        <div class="stat-box"><div class="stat-val" id="pendTVal">0 s</div><div class="stat-lbl">Period T₀</div></div>
      </div>

      <div class="lab3d-card animate-in">
        <div class="lab3d-stage" style="height:360px; cursor:default;">
          <canvas id="pendCanvas" style="width:100%; height:100%; display:block;"></canvas>
          <div class="lab3d-hud">
            <span class="lab3d-chip">T₀ = 2π√(L/g)</span>
            <span class="lab3d-formula" id="pendHud">θ = 0°</span>
          </div>
        </div>
        <div style="padding:14px 22px; border-top:1px solid var(--surface-0); display:grid; gap:8px;">
          <div class="progress-meta"><span>Kinetic Energy (K)</span><span>Potential Energy (U)</span></div>
          <div class="progress-bar" style="height:10px; display:flex;">
            <div id="pendBarK" style="height:100%; background:var(--teal); width:50%; transition:width 0.08s linear;"></div>
            <div id="pendBarU" style="height:100%; background:var(--yellow); width:50%; transition:width 0.08s linear;"></div>
          </div>
        </div>
        <div class="proj-controls">
          <div class="proj-slider">
            <div class="proj-slider-head"><span>Length (L)</span><strong>${pLen.toFixed(1)} m</strong></div>
            <input type="range" min="0.5" max="2.6" step="0.1" value="${pLen}" oninput="window.PhysicsExtra.setPend('L', this.value)" />
          </div>
          <div class="proj-slider">
            <div class="proj-slider-head"><span>Mass (m)</span><strong>${pMass.toFixed(1)} kg</strong></div>
            <input type="range" min="0.5" max="5" step="0.5" value="${pMass}" oninput="window.PhysicsExtra.setPend('m', this.value)" />
          </div>
          <div class="proj-slider">
            <div class="proj-slider-head"><span>Gravity (g)</span><strong>${pG.toFixed(2)} m/s²</strong></div>
            <input type="range" min="1.6" max="20" step="0.1" value="${pG}" oninput="window.PhysicsExtra.setPend('g', this.value)" />
          </div>
          <div class="proj-slider">
            <div class="proj-slider-head"><span>Damping</span><strong>${pDamp.toFixed(2)}</strong></div>
            <input type="range" min="0" max="0.5" step="0.02" value="${pDamp}" oninput="window.PhysicsExtra.setPend('d', this.value)" />
          </div>
        </div>
      </div>
    `;
    rafId = requestAnimationFrame(drawPendulum);
  }

  // -------------------------------------------------------------------------
  // 2. COLLISIONS LAB
  // -------------------------------------------------------------------------
  let colE = 1; // 1 = elastic, 0 = perfectly inelastic
  let b1 = { m: 2, v: 4.5, x: 0.22 };
  let b2 = { m: 4, v: -2.0, x: 0.72 };
  let colPlay = true;

  function drawCollisions() {
    if (active !== "collisions") return;
    const canvas = document.getElementById("colCanvas");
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

    const trackY = h * 0.62;
    const r1 = 22 + b1.m * 3.5;
    const r2 = 22 + b2.m * 3.5;

    if (colPlay) {
      const dt = 0.008;
      b1.x += b1.v * dt * 0.14;
      b2.x += b2.v * dt * 0.14;

      const minGap = (r1 + r2) / Math.max(200, w);
      if (b2.x - b1.x <= minGap) {
        const u1 = b1.v, u2 = b2.v;
        if (u1 - u2 > 0) {
          b1.v = (b1.m * u1 + b2.m * u2 - b2.m * colE * (u1 - u2)) / (b1.m + b2.m);
          b2.v = (b1.m * u1 + b2.m * u2 + b1.m * colE * (u1 - u2)) / (b1.m + b2.m);
        }
        const mid = (b1.x + b2.x) / 2;
        b1.x = mid - minGap / 2 - 0.001;
        b2.x = mid + minGap / 2 + 0.001;
      }

      if (b1.x < r1 / w) { b1.x = r1 / w; b1.v = Math.abs(b1.v); }
      if (b2.x > 1 - r2 / w) { b2.x = 1 - r2 / w; b2.v = -Math.abs(b2.v); }
      if (b1.x > 1 - r1 / w) { b1.x = 1 - r1 / w; b1.v = -Math.abs(b1.v); }
      if (b2.x < r2 / w) { b2.x = r2 / w; b2.v = Math.abs(b2.v); }
    }

    ctx.clearRect(0, 0, w, h);

    // Track
    ctx.fillStyle = c.surface;
    ctx.fillRect(0, trackY, w, 6);

    const drawBall = (b, r, color, lbl) => {
      const px = b.x * w;
      const py = trackY - r;
      ctx.beginPath();
      ctx.arc(px, py, r, 0, Math.PI * 2);
      ctx.fillStyle = color;
      ctx.fill();
      ctx.strokeStyle = c.text;
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.fillStyle = c.crust;
      ctx.font = "800 12px 'Cascadia Code', monospace";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(`${b.m}kg`, px, py);

      // Velocity arrow
      if (Math.abs(b.v) > 0.1) {
        const len = Math.max(-90, Math.min(90, b.v * 14));
        ctx.strokeStyle = c.yellow;
        ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.moveTo(px, py - r - 12); ctx.lineTo(px + len, py - r - 12); ctx.stroke();
        ctx.fillStyle = c.yellow;
        ctx.font = "600 11px 'Cascadia Code', monospace";
        ctx.fillText(`${lbl}: ${b.v.toFixed(1)} m/s`, px, py - r - 24);
      }
    };

    drawBall(b1, r1, c.accent, "v₁");
    drawBall(b2, r2, c.teal, "v₂");

    const P = b1.m * b1.v + b2.m * b2.v;
    const K = 0.5 * b1.m * b1.v * b1.v + 0.5 * b2.m * b2.v * b2.v;
    const setTxt = (id, t) => { const el = document.getElementById(id); if (el) el.textContent = t; };
    setTxt("colP", `${P.toFixed(2)} kg·m/s`);
    setTxt("colK", `${K.toFixed(2)} J`);
    setTxt("colV1", `${b1.v.toFixed(2)} m/s`);
    setTxt("colV2", `${b2.v.toFixed(2)} m/s`);

    rafId = requestAnimationFrame(drawCollisions);
  }

  function mountCollisions(container) {
    unmount();
    active = "collisions";
    container.innerHTML = `
      <div class="subject-header animate-in">
        <div>
          <div class="hero-eyebrow" style="margin-bottom:4px;">Physics 1 • Momentum & Collisions</div>
          <h2>1D Collisions Simulator</h2>
          <p style="color:var(--subtext-0); font-size:13.5px;">Compare elastic (e=1) and inelastic (e=0) collisions while watching total momentum p stay conserved</p>
        </div>
        <div style="display:flex; gap:8px; flex-wrap:wrap;">
          <button class="pill-btn" onclick="window.PhysicsExtra.toggleCol()">${colPlay ? "Pause" : "Play"}</button>
          <button class="pill-btn" onclick="window.PhysicsExtra.resetCol()">Reset Launch</button>
        </div>
      </div>

      <div class="proj-metrics animate-in">
        <div class="stat-box"><div class="stat-val" style="color:var(--green);" id="colP">0</div><div class="stat-lbl">Momentum p</div></div>
        <div class="stat-box"><div class="stat-val" style="color:var(--yellow);" id="colK">0</div><div class="stat-lbl">Kinetic Energy</div></div>
        <div class="stat-box"><div class="stat-val" style="color:var(--accent);" id="colV1">0</div><div class="stat-lbl">Velocity v₁</div></div>
        <div class="stat-box"><div class="stat-val" style="color:var(--teal);" id="colV2">0</div><div class="stat-lbl">Velocity v₂</div></div>
      </div>

      <div class="lab3d-card animate-in">
        <div class="lab3d-stage" style="height:300px; cursor:default;">
          <canvas id="colCanvas" style="width:100%; height:100%; display:block;"></canvas>
          <div class="lab3d-hud">
            <span class="lab3d-chip">p = m₁v₁ + m₂v₂</span>
            <span class="lab3d-formula">e = ${colE === 1 ? "1.0 (Elastic)" : colE === 0 ? "0.0 (Inelastic)" : colE.toFixed(1)}</span>
          </div>
        </div>
        <div class="proj-controls">
          <div class="proj-slider">
            <div class="proj-slider-head"><span>Mass m₁</span><strong>${b1.m} kg</strong></div>
            <input type="range" min="1" max="8" step="1" value="${b1.m}" oninput="window.PhysicsExtra.setCol('m1', this.value)" />
          </div>
          <div class="proj-slider">
            <div class="proj-slider-head"><span>Mass m₂</span><strong>${b2.m} kg</strong></div>
            <input type="range" min="1" max="8" step="1" value="${b2.m}" oninput="window.PhysicsExtra.setCol('m2', this.value)" />
          </div>
          <div class="proj-slider">
            <div class="proj-slider-head"><span>Restitution (e)</span><strong>${colE.toFixed(1)}</strong></div>
            <input type="range" min="0" max="1" step="0.1" value="${colE}" oninput="window.PhysicsExtra.setCol('e', this.value)" />
          </div>
        </div>
      </div>
    `;
    rafId = requestAnimationFrame(drawCollisions);
  }

  // -------------------------------------------------------------------------
  // 3. DOUBLE-SLIT WAVE INTERFERENCE LAB
  // -------------------------------------------------------------------------
  let slitLambda = 28;
  let slitDist = 64;
  let slitPhase = 0;

  function drawSlit() {
    if (active !== "slit") return;
    const canvas = document.getElementById("slitCanvas");
    if (!canvas) { rafId = null; return; }
    const w = 360, h = 210;
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    const ctx = canvas.getContext("2d");
    const img = ctx.createImageData(w, h);
    const data = img.data;

    const sx = 28;
    const s1y = h / 2 - slitDist / 2;
    const s2y = h / 2 + slitDist / 2;
    const k = (2 * Math.PI) / slitLambda;
    slitPhase += 0.14;

    for (let y = 0; y < h; y++) {
      const dy1 = y - s1y, dy2 = y - s2y;
      for (let x = 0; x < w; x++) {
        const idx = (y * w + x) * 4;
        if (x < sx) {
          const val = 0.5 + 0.5 * Math.sin(k * x - slitPhase);
          data[idx] = Math.round(val * 130 + 25);
          data[idx + 1] = Math.round(val * 175 + 25);
          data[idx + 2] = Math.round(val * 225 + 30);
          data[idx + 3] = 255;
        } else {
          const dx = x - sx;
          const r1 = Math.sqrt(dx * dx + dy1 * dy1);
          const r2 = Math.sqrt(dx * dx + dy2 * dy2);
          const w1 = Math.sin(k * r1 - slitPhase) / Math.sqrt(1 + r1 * 0.015);
          const w2 = Math.sin(k * r2 - slitPhase) / Math.sqrt(1 + r2 * 0.015);
          const amp = (w1 + w2) * 0.5;
          const norm = Math.max(0, Math.min(1, amp * 0.55 + 0.5));
          data[idx] = Math.round(30 + norm * 210);
          data[idx + 1] = Math.round(28 + norm * 165);
          data[idx + 2] = Math.round(45 + norm * 195);
          data[idx + 3] = 255;
        }
      }
    }
    ctx.putImageData(img, 0, 0);

    // Barrier wall with two slits
    ctx.fillStyle = "#11111b";
    ctx.fillRect(sx - 3, 0, 6, Math.max(0, s1y - 6));
    ctx.fillRect(sx - 3, s1y + 6, 6, Math.max(0, s2y - s1y - 12));
    ctx.fillRect(sx - 3, s2y + 6, 6, h - s2y);

    // Intensity fringe screen on right
    for (let y = 0; y < h; y++) {
      const dx = w - sx;
      const d = Math.abs(Math.sqrt(dx * dx + (y - s1y) ** 2) - Math.sqrt(dx * dx + (y - s2y) ** 2));
      const intensity = Math.cos((Math.PI * d) / slitLambda) ** 2;
      ctx.fillStyle = `rgba(246,193,119,${intensity.toFixed(2)})`;
      ctx.fillRect(w - 10, y, 10, 1);
    }

    rafId = requestAnimationFrame(drawSlit);
  }

  function mountSlit(container) {
    unmount();
    active = "slit";
    container.innerHTML = `
      <div class="subject-header animate-in">
        <div>
          <div class="hero-eyebrow" style="margin-bottom:4px;">Wave Physics • Interference</div>
          <h2>Double-Slit Wave Lab</h2>
          <p style="color:var(--subtext-0); font-size:13.5px;">Adjust wavelength (λ) and slit spacing (d) to explore constructive & destructive interference fringes</p>
        </div>
      </div>

      <div class="lab3d-card animate-in">
        <div class="lab3d-stage" style="height:380px; cursor:default; display:grid; place-items:center; padding:12px;">
          <canvas id="slitCanvas" style="width:100%; height:100%; object-fit:fill; border-radius:12px;"></canvas>
          <div class="lab3d-hud">
            <span class="lab3d-chip">Δr = d sinθ = mλ</span>
            <span class="lab3d-formula">λ=${slitLambda}px • d=${slitDist}px</span>
          </div>
        </div>
        <div class="proj-controls">
          <div class="proj-slider">
            <div class="proj-slider-head"><span>Wavelength (λ)</span><strong>${slitLambda}</strong></div>
            <input type="range" min="14" max="50" value="${slitLambda}" oninput="window.PhysicsExtra.setSlit('l', this.value)" />
          </div>
          <div class="proj-slider">
            <div class="proj-slider-head"><span>Slit Spacing (d)</span><strong>${slitDist}</strong></div>
            <input type="range" min="24" max="110" value="${slitDist}" oninput="window.PhysicsExtra.setSlit('d', this.value)" />
          </div>
        </div>
      </div>
    `;
    rafId = requestAnimationFrame(drawSlit);
  }

  function unmount() {
    active = null;
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  window.PhysicsExtra = {
    mountPendulum,
    mountCollisions,
    mountSlit,
    unmount,
    togglePend() { pPlay = !pPlay; const el = document.getElementById("mainContent"); if (el) mountPendulum(el); },
    resetPend() { pTheta = 0.87; pOmega = 0; },
    setPend(k, v) {
      v = Number(v);
      if (k === "L") pLen = v;
      if (k === "m") pMass = v;
      if (k === "g") pG = v;
      if (k === "d") pDamp = v;
      const el = document.getElementById("mainContent");
      if (el) mountPendulum(el);
    },
    toggleCol() { colPlay = !colPlay; const el = document.getElementById("mainContent"); if (el) mountCollisions(el); },
    resetCol() { b1.x = 0.22; b1.v = 4.5; b2.x = 0.72; b2.v = -2.0; },
    setCol(k, v) {
      v = Number(v);
      if (k === "m1") b1.m = v;
      if (k === "m2") b2.m = v;
      if (k === "e") colE = v;
      const el = document.getElementById("mainContent");
      if (el) mountCollisions(el);
    },
    setSlit(k, v) {
      v = Number(v);
      if (k === "l") slitLambda = v;
      if (k === "d") slitDist = v;
      const f = document.querySelector(".lab3d-formula");
      if (f) f.textContent = `λ=${slitLambda}px • d=${slitDist}px`;
    },
  };
})();
