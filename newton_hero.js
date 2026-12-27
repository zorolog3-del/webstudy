/* ==========================================================================
   1st HNS-RE2SD — Animated Historical & Scientific Hero Banners
   Supports all 7 animated themes:
     - newton-midnight & newton-parchment (Newton & the Apple)
     - archimedes-bath (Buoyant Golden Crown & Aegean Waves)
     - einstein-spacetime (Warped Spacetime Gravity Grid)
     - tesla-coil (Copper Tesla Coil & Soft Electric Arcs)
     - galileo-observatory (Brass Astrolabe & Orbiting Planets)
     - davinci-sketch (Interlocking Meshing Gears & Drafting Arcs)
   ========================================================================== */

(function () {
  const ANIM_THEMES = new Set([
    "newton-midnight",
    "newton-parchment",
    "archimedes-bath",
    "einstein-spacetime",
    "tesla-coil",
    "galileo-observatory",
    "davinci-sketch",
  ]);

  let rafId = null;
  let lastTs = 0;
  let t = 0;

  // Newton state
  let apple = { phase: "hang", timer: 0, dx: 0, dy: 0, vx: 0, vy: 0, rot: 0, sx: 1, sy: 1, alpha: 1, ideaGlow: 0, trail: [] };
  let ripples = [];
  let leaves = Array.from({ length: 12 }, () => ({
    x: Math.random(), y: Math.random() * 0.85, s: 0.45 + Math.random() * 0.65,
    vx: 0.01 + Math.random() * 0.012, vy: 0.014 + Math.random() * 0.014, ph: Math.random() * Math.PI * 2,
  }));

  // Tesla lightning arc refresh timer
  let arcTimer = 0;
  let bolts = [];

  function resetApple(startFalling = false) {
    apple = { phase: startFalling ? "shake" : "hang", timer: 0, dx: 0, dy: 0, vx: 0, vy: 0, rot: 0, sx: 1, sy: 1, alpha: 1, ideaGlow: 0, trail: [] };
  }

  function drawNewtonScene(ctx, w, h, dt, dark) {
    const th = dark
      ? { skyTop: "#0d111a", skyBot: "#1c2433", moon: "#f3dcab", hill1: "#182321", hill2: "#131b1a", trunk: "#3b2c25", leaf1: "#2d4c41", leaf2: "#3f6a58", leaf3: "#517e69", apple: "#d64550", appleHi: "#f59ca3", ink: "#e8c07d", newton: "#0f131c", rim: "rgba(243,220,171,0.36)", glow: "rgba(232,192,125,0.2)", ripple: "#e8c07d" }
      : { skyTop: "#f7efe0", skyBot: "#e8d7b9", moon: "#d8b46d", hill1: "#c6b793", hill2: "#b2a078", trunk: "#594132", leaf1: "#4d5d3b", leaf2: "#63754d", leaf3: "#7c8d64", apple: "#b33939", appleHi: "#e8928c", ink: "#4a3728", newton: "#2c2219", rim: "rgba(255,248,230,0.45)", glow: "rgba(179,57,57,0.16)", ripple: "#b33939" };

    const sky = ctx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, th.skyTop); sky.addColorStop(1, th.skyBot);
    ctx.fillStyle = sky; ctx.fillRect(0, 0, w, h);

    ctx.save();
    ctx.strokeStyle = th.ink; ctx.globalAlpha = 0.14; ctx.setLineDash([5, 6]); ctx.lineWidth = 1.1;
    ctx.beginPath(); ctx.ellipse(w * 0.68, h * 0.36, w * 0.28, h * 0.32, -0.15, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();

    if (dark) {
      for (let i = 0; i < 24; i++) {
        ctx.fillStyle = th.moon; ctx.globalAlpha = 0.22 + 0.3 * Math.sin(t * 1.5 + i);
        ctx.beginPath(); ctx.arc(((i * 197) % 100) / 100 * w, ((i * 131) % 62) / 100 * h, 1 + (i % 2) * 0.6, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;
    }

    const mx = w * 0.88, my = h * 0.28;
    const mg = ctx.createRadialGradient(mx, my, 10, mx, my, 74);
    mg.addColorStop(0, dark ? "rgba(243,220,171,0.28)" : "rgba(216,180,109,0.26)"); mg.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = mg; ctx.beginPath(); ctx.arc(mx, my, 74, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = th.moon; ctx.globalAlpha = dark ? 0.88 : 0.42;
    ctx.beginPath(); ctx.arc(mx, my, 20, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1;

    ctx.fillStyle = th.hill1;
    ctx.beginPath(); ctx.moveTo(0, h * 0.8); ctx.quadraticCurveTo(w * 0.35, h * 0.66, w, h * 0.84); ctx.lineTo(w, h); ctx.lineTo(0, h); ctx.closePath(); ctx.fill();
    ctx.fillStyle = th.hill2;
    ctx.beginPath(); ctx.moveTo(0, h * 0.88); ctx.quadraticCurveTo(w * 0.55, h * 0.8, w, h * 0.9); ctx.lineTo(w, h); ctx.lineTo(0, h); ctx.closePath(); ctx.fill();

    const tx = w > 640 ? w * 0.72 : w * 0.78;
    const groundY = h * 0.84;
    ctx.fillStyle = th.trunk;
    ctx.beginPath(); ctx.moveTo(tx - 14, groundY + 6); ctx.quadraticCurveTo(tx - 8, h * 0.56, tx - 11, h * 0.34);
    ctx.lineTo(tx + 11, h * 0.34); ctx.quadraticCurveTo(tx + 9, h * 0.56, tx + 16, groundY + 6); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = th.trunk; ctx.lineWidth = 8; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(tx + 2, h * 0.38); ctx.quadraticCurveTo(tx + 46, h * 0.31, tx + 92, h * 0.36); ctx.stroke();

    const sway = Math.sin(t * 0.95) * 3;
    [[tx - 24, h * 0.27, 56, 36, th.leaf1], [tx + 38, h * 0.25, 62, 38, th.leaf1], [tx + 6, h * 0.16, 60, 36, th.leaf2], [tx + 66, h * 0.3, 40, 26, th.leaf2], [tx - 6, h * 0.2, 36, 22, th.leaf3]].forEach(([cx, cy, rx, ry, col]) => {
      ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(cx + sway, cy, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
    });

    leaves.forEach((lf) => {
      lf.x += lf.vx * dt * 1.2; lf.y += lf.vy * dt * 1.2;
      if (lf.y > 0.92 || lf.x > 1.05) { lf.x = 0.6 + Math.random() * 0.28; lf.y = 0.14; }
      ctx.save(); ctx.translate(lf.x * w, lf.y * h); ctx.rotate(t * 1.2 + lf.ph);
      ctx.fillStyle = th.leaf3; ctx.globalAlpha = 0.55; ctx.beginPath(); ctx.ellipse(0, 0, 4.2 * lf.s, 2 * lf.s, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    });

    const anchorX = tx + 82 + sway * 0.35, anchorY = h * 0.39, floorY = groundY - 4, maxDrop = Math.max(20, floorY - anchorY);
    apple.timer += dt;
    apple.sx += (1 - apple.sx) * Math.min(1, dt * 10);
    apple.sy += (1 - apple.sy) * Math.min(1, dt * 10);
    apple.ideaGlow = Math.max(0, apple.ideaGlow - dt * 0.36);

    if (apple.phase === "hang") {
      apple.rot = Math.sin(t * 1.3) * 0.09; apple.dx = 0; apple.dy = 0; apple.alpha = 1;
      if (apple.timer > 2.8) { apple.phase = "shake"; apple.timer = 0; }
    } else if (apple.phase === "shake") {
      apple.rot = Math.sin(apple.timer * 24) * 0.22 * (1 - apple.timer / 0.55);
      if (apple.timer > 0.55) { apple.phase = "fall"; apple.timer = 0; apple.vx = 18; apple.vy = 10; apple.trail = []; }
    } else if (apple.phase === "fall") {
      apple.vy += 380 * dt; apple.dx += apple.vx * dt; apple.dy += apple.vy * dt; apple.rot += 1.9 * dt;
      apple.trail.push({ x: anchorX + apple.dx, y: anchorY + apple.dy }); if (apple.trail.length > 14) apple.trail.shift();
      if (apple.dy >= maxDrop) {
        apple.dy = maxDrop; apple.phase = "roll"; apple.timer = 0; apple.sx = 1.24; apple.sy = 0.78; apple.vx = 22; apple.ideaGlow = 1;
        ripples.push({ x: anchorX + apple.dx, y: floorY + 5, r: 5, a: 0.6 });
      }
    } else if (apple.phase === "roll") {
      apple.vx *= Math.pow(0.2, dt); apple.dx += apple.vx * dt; apple.rot += (apple.vx / 9) * dt; apple.trail = [];
      if (apple.timer > 1.8) { apple.phase = "fade"; apple.timer = 0; }
    } else {
      apple.alpha = Math.max(0, 1 - apple.timer / 0.9); if (apple.timer > 1.1) resetApple(false);
    }

    // Newton silhouette
    ctx.save(); ctx.translate(tx + 44, groundY + 4);
    if (apple.ideaGlow > 0.02) {
      const ig = ctx.createRadialGradient(4, -56, 2, 4, -56, 36);
      ig.addColorStop(0, `rgba(243,220,171,${(apple.ideaGlow * 0.45).toFixed(3)})`); ig.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = ig; ctx.beginPath(); ctx.arc(4, -56, 36, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = th.newton; ctx.strokeStyle = th.rim; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(-18, 0); ctx.quadraticCurveTo(-16, -28, -7, -39); ctx.quadraticCurveTo(2, -42, 10, -39);
    ctx.quadraticCurveTo(18, -22, 24, -4); ctx.lineTo(34, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(2, -50, 9, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(-5, -46, 5.5, 8.5, 0.22, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = dark ? "#efe7d6" : "#fff9ec"; ctx.strokeStyle = th.ink;
    ctx.beginPath(); ctx.moveTo(11, -23); ctx.lineTo(27, -27); ctx.lineTo(30, -18); ctx.lineTo(14, -14); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.restore();

    if (apple.trail.length > 2) {
      ctx.save(); ctx.strokeStyle = th.ink; ctx.lineWidth = 1.4;
      for (let i = 1; i < apple.trail.length; i++) {
        ctx.globalAlpha = (i / apple.trail.length) * 0.28;
        ctx.beginPath(); ctx.moveTo(apple.trail[i - 1].x, apple.trail[i - 1].y); ctx.lineTo(apple.trail[i].x, apple.trail[i].y); ctx.stroke();
      }
      ctx.restore();
    }

    for (let i = ripples.length - 1; i >= 0; i--) {
      const rp = ripples[i]; rp.r += 42 * dt; rp.a -= 0.55 * dt;
      if (rp.a <= 0) { ripples.splice(i, 1); continue; }
      ctx.save(); ctx.strokeStyle = th.ripple; ctx.globalAlpha = rp.a; ctx.lineWidth = 1.3;
      ctx.beginPath(); ctx.ellipse(rp.x, rp.y, rp.r, rp.r * 0.26, 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
    }

    // Apple
    ctx.save(); ctx.globalAlpha = apple.alpha; ctx.translate(anchorX + apple.dx, anchorY + apple.dy); ctx.rotate(apple.rot); ctx.scale(apple.sx, apple.sy);
    const r = 8.5;
    const g = ctx.createRadialGradient(0, 0, r * 0.25, 0, 0, r * 2.4);
    g.addColorStop(0, th.glow); g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, r * 2.4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = th.apple;
    ctx.beginPath(); ctx.arc(-r * 0.3, 0, r * 0.72, 0, Math.PI * 2); ctx.arc(r * 0.3, 0, r * 0.72, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = th.appleHi; ctx.globalAlpha = apple.alpha * 0.7;
    ctx.beginPath(); ctx.ellipse(-r * 0.4, -r * 0.25, r * 0.16, r * 0.28, -0.4, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = apple.alpha; ctx.strokeStyle = th.trunk; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.moveTo(0, -r * 0.55); ctx.quadraticCurveTo(2, -r * 1.1, 4, -r * 1.25); ctx.stroke();
    ctx.fillStyle = th.leaf3; ctx.beginPath(); ctx.ellipse(7, -r * 0.92, r * 0.42, r * 0.19, -0.42, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  function drawArchimedes(ctx, w, h) {
    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, "#0a141c"); bg.addColorStop(1, "#122636");
    ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);

    // Subtle marble arches on right
    ctx.save();
    ctx.strokeStyle = "rgba(228,194,111,0.14)";
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.arc(w * 0.78 + i * 38 - 38, h * 0.62, 54, Math.PI, 0);
      ctx.stroke();
    }
    ctx.restore();

    // Floating Golden Crown
    const cx = w * 0.78;
    const cy = h * 0.56 + Math.sin(t * 1.7) * 8;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(Math.sin(t * 1.1) * 0.08);
    const glow = ctx.createRadialGradient(0, 0, 6, 0, 0, 56);
    glow.addColorStop(0, "rgba(228,194,111,0.34)"); glow.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(0, 0, 56, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#e4c26f"; ctx.strokeStyle = "#f7e6b2"; ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-24, 10); ctx.lineTo(-28, -14); ctx.lineTo(-12, -2); ctx.lineTo(0, -20);
    ctx.lineTo(12, -2); ctx.lineTo(28, -14); ctx.lineTo(24, 10); ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.restore();

    // Buoyant Aegean water layers
    const waveLayer = (yOff, amp, freq, spd, col) => {
      ctx.fillStyle = col;
      ctx.beginPath(); ctx.moveTo(0, h);
      for (let x = 0; x <= w; x += 12) {
        ctx.lineTo(x, yOff + Math.sin(x * freq + t * spd) * amp);
      }
      ctx.lineTo(w, h); ctx.closePath(); ctx.fill();
    };
    waveLayer(h * 0.61, 7, 0.014, 1.3, "rgba(72,178,196,0.22)");
    waveLayer(h * 0.69, 9, 0.011, -1.0, "rgba(45,130,158,0.28)");
    waveLayer(h * 0.79, 6, 0.018, 1.6, "rgba(20,70,94,0.42)");

    // Rising bubbles
    for (let i = 0; i < 12; i++) {
      const bx = w * 0.6 + ((i * 53) % (w * 0.36));
      const by = h - ((t * (18 + (i % 4) * 7) + i * 40) % (h * 0.45));
      ctx.strokeStyle = "rgba(180,235,245,0.35)"; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.arc(bx, by, 2 + (i % 3) * 1.4, 0, Math.PI * 2); ctx.stroke();
    }
  }

  function drawEinstein(ctx, w, h) {
    const bg = ctx.createLinearGradient(0, 0, w, h);
    bg.addColorStop(0, "#090a13"); bg.addColorStop(1, "#14182e");
    ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);

    // Stars
    for (let i = 0; i < 32; i++) {
      ctx.fillStyle = "#eaeaf8"; ctx.globalAlpha = 0.2 + 0.35 * Math.sin(t * 1.4 + i);
      ctx.beginPath(); ctx.arc(((i * 173) % 100) / 100 * w, ((i * 97) % 100) / 100 * h, 0.9 + (i % 2) * 0.7, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Warped spacetime mesh around gravity well
    const gx = w * 0.78, gy = h * 0.56;
    const cols = 18, rows = 8;
    const startX = w * 0.42, endX = w * 1.02;
    const startY = h * 0.24, endY = h * 0.94;
    const warp = (x, y) => {
      const dx = x - gx, dy = (y - gy) * 1.6;
      const d = Math.sqrt(dx * dx + dy * dy);
      const pull = 46 * Math.exp(-(d * d) / 6800) * (1 + 0.08 * Math.sin(t * 2.2 - d * 0.05));
      return [x, y + pull];
    };

    ctx.strokeStyle = "rgba(169,159,248,0.34)"; ctx.lineWidth = 1.05;
    for (let r = 0; r <= rows; r++) {
      ctx.beginPath();
      for (let c = 0; c <= cols * 2; c++) {
        const x = startX + ((endX - startX) * c) / (cols * 2);
        const y = startY + ((endY - startY) * r) / rows;
        const [wx, wy] = warp(x, y);
        if (c === 0) ctx.moveTo(wx, wy); else ctx.lineTo(wx, wy);
      }
      ctx.stroke();
    }
    ctx.strokeStyle = "rgba(99,197,232,0.28)";
    for (let c = 0; c <= cols; c++) {
      ctx.beginPath();
      for (let r = 0; r <= rows * 2; r++) {
        const x = startX + ((endX - startX) * c) / cols;
        const y = startY + ((endY - startY) * r) / (rows * 2);
        const [wx, wy] = warp(x, y);
        if (r === 0) ctx.moveTo(wx, wy); else ctx.lineTo(wx, wy);
      }
      ctx.stroke();
    }

    // Luminous mass curving spacetime
    const glow = ctx.createRadialGradient(gx, gy + 12, 4, gx, gy + 12, 48);
    glow.addColorStop(0, "rgba(240,201,117,0.9)");
    glow.addColorStop(0.35, "rgba(169,159,248,0.45)");
    glow.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(gx, gy + 12, 48, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#f0c975"; ctx.beginPath(); ctx.arc(gx, gy + 12, 13, 0, Math.PI * 2); ctx.fill();
  }

  function makeBolt(x1, y1, x2, y2) {
    const pts = [[x1, y1]];
    const segs = 7;
    for (let i = 1; i < segs; i++) {
      const u = i / segs;
      pts.push([x1 + (x2 - x1) * u + (Math.random() - 0.5) * 26, y1 + (y2 - y1) * u + (Math.random() - 0.5) * 22]);
    }
    pts.push([x2, y2]);
    return pts;
  }

  function drawTesla(ctx, w, h, dt) {
    const bg = ctx.createLinearGradient(0, 0, w, h);
    bg.addColorStop(0, "#080c14"); bg.addColorStop(1, "#111b2e");
    ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);

    const cx = w * 0.78, topY = h * 0.34, botY = h * 0.92;

    // Electric glow aura
    const aura = ctx.createRadialGradient(cx, topY, 8, cx, topY, 110);
    aura.addColorStop(0, "rgba(74,216,245,0.28)");
    aura.addColorStop(0.5, "rgba(158,142,245,0.12)");
    aura.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = aura; ctx.beginPath(); ctx.arc(cx, topY, 110, 0, Math.PI * 2); ctx.fill();

    // Copper coil pillar
    ctx.strokeStyle = "#e0915a"; ctx.lineWidth = 2.4;
    for (let y = topY + 22; y < botY; y += 7) {
      ctx.beginPath(); ctx.moveTo(cx - 16, y); ctx.lineTo(cx + 16, y); ctx.stroke();
    }
    // Toroid top
    ctx.fillStyle = "#2d3e5e"; ctx.strokeStyle = "#7fd6f5"; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.ellipse(cx, topY + 8, 30, 12, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    // Periodic lightning arcs
    arcTimer -= dt;
    if (arcTimer <= 0) {
      arcTimer = 0.14 + Math.random() * 0.22;
      bolts = [];
      for (let b = 0; b < 3; b++) {
        const ang = Math.random() * Math.PI * 2;
        const len = 55 + Math.random() * 65;
        bolts.push(makeBolt(cx + Math.cos(ang) * 24, topY + 8, cx + Math.cos(ang) * (24 + len), topY + Math.sin(ang) * len * 0.7));
      }
    }
    bolts.forEach((pts, idx) => {
      ctx.save();
      ctx.strokeStyle = idx === 0 ? "#4ad8f5" : "#a898f7";
      ctx.lineWidth = idx === 0 ? 2 : 1.2;
      ctx.globalAlpha = idx === 0 ? 0.85 : 0.55;
      ctx.beginPath();
      pts.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
      ctx.stroke();
      ctx.restore();
    });
  }

  function drawGalileo(ctx, w, h) {
    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, "#0b0e17"); bg.addColorStop(1, "#182033");
    ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);

    for (let i = 0; i < 34; i++) {
      ctx.fillStyle = "#f0e8d5"; ctx.globalAlpha = 0.2 + 0.35 * Math.sin(t * 1.4 + i);
      ctx.beginPath(); ctx.arc(((i * 151) % 100) / 100 * w, ((i * 89) % 100) / 100 * h, 0.9 + (i % 2) * 0.6, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;

    const sx = w * 0.78, sy = h * 0.5;
    // Brass astrolabe & orbital rings
    [42, 74, 108].forEach((r, idx) => {
      ctx.save();
      ctx.strokeStyle = "rgba(223,186,105,0.28)"; ctx.lineWidth = idx === 1 ? 1.5 : 1;
      ctx.beginPath(); ctx.ellipse(sx, sy, r, r * 0.52, -0.18, 0, Math.PI * 2); ctx.stroke();
      // Orbiting planet
      const a = t * (0.85 / (idx + 1)) + idx * 2.1;
      const px = sx + r * Math.cos(a) * Math.cos(-0.18) - r * 0.52 * Math.sin(a) * Math.sin(-0.18);
      const py = sy + r * Math.cos(a) * Math.sin(-0.18) + r * 0.52 * Math.sin(a) * Math.cos(-0.18);
      ctx.fillStyle = ["#6e9ec9", "#dfba69", "#8bb07c"][idx];
      ctx.beginPath(); ctx.arc(px, py, 5.5 + idx * 1.2, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    });

    // Warm sun center
    const glow = ctx.createRadialGradient(sx, sy, 4, sx, sy, 42);
    glow.addColorStop(0, "rgba(223,186,105,0.95)"); glow.addColorStop(0.5, "rgba(217,149,89,0.3)"); glow.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(sx, sy, 42, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#f2d388"; ctx.beginPath(); ctx.arc(sx, sy, 13, 0, Math.PI * 2); ctx.fill();
  }

  function drawGear(ctx, cx, cy, outerR, teeth, rot, col) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rot);
    ctx.strokeStyle = col;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    const innerR = outerR - 8;
    for (let i = 0; i < teeth; i++) {
      const a0 = (i / teeth) * Math.PI * 2;
      const a1 = a0 + (Math.PI * 2) / (teeth * 4);
      const a2 = a0 + (Math.PI * 2) / (teeth * 2);
      const a3 = a0 + (3 * Math.PI * 2) / (teeth * 4);
      if (i === 0) ctx.moveTo(Math.cos(a0) * innerR, Math.sin(a0) * innerR);
      else ctx.lineTo(Math.cos(a0) * innerR, Math.sin(a0) * innerR);
      ctx.lineTo(Math.cos(a1) * outerR, Math.sin(a1) * outerR);
      ctx.lineTo(Math.cos(a2) * outerR, Math.sin(a2) * outerR);
      ctx.lineTo(Math.cos(a3) * innerR, Math.sin(a3) * innerR);
    }
    ctx.closePath();
    ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, innerR * 0.45, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
  }

  function drawDaVinci(ctx, w, h) {
    const bg = ctx.createLinearGradient(0, 0, w, h);
    bg.addColorStop(0, "#f2e7d0"); bg.addColorStop(1, "#e2d0b0");
    ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);

    // Drafting construction lines
    ctx.save();
    ctx.strokeStyle = "rgba(110,85,64,0.22)";
    ctx.setLineDash([4, 5]); ctx.lineWidth = 1;
    ctx.beginPath(); ctx.arc(w * 0.78, h * 0.5, 86, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(w * 0.58, h * 0.5); ctx.lineTo(w * 0.98, h * 0.5); ctx.stroke();
    ctx.restore();

    // Meshing rotating sepia gears
    drawGear(ctx, w * 0.76, h * 0.48, 52, 12, t * 0.4, "rgba(143,74,36,0.58)");
    drawGear(ctx, w * 0.76 + 74, h * 0.48 + 38, 36, 8, -t * 0.6 + 0.2, "rgba(70,101,120,0.55)");
    drawGear(ctx, w * 0.76 - 68, h * 0.48 + 34, 28, 7, -t * 0.68, "rgba(95,111,66,0.5)");
  }

  function frame(ts) {
    const canvas = document.getElementById("newtonHeroCanvas");
    if (!canvas) { rafId = null; return; }
    const dt = lastTs ? Math.min(0.04, (ts - lastTs) / 1000) : 0.016;
    lastTs = ts;
    t += dt;

    const rect = canvas.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    if (canvas.width !== Math.round(rect.width * dpr) || canvas.height !== Math.round(rect.height * dpr)) {
      canvas.width = Math.round(rect.width * dpr);
      canvas.height = Math.round(rect.height * dpr);
    }
    const ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const w = rect.width, h = rect.height;
    const th = document.documentElement.getAttribute("data-theme") || "newton-midnight";

    if (th === "newton-midnight") drawNewtonScene(ctx, w, h, dt, true);
    else if (th === "newton-parchment") drawNewtonScene(ctx, w, h, dt, false);
    else if (th === "archimedes-bath") drawArchimedes(ctx, w, h);
    else if (th === "einstein-spacetime") drawEinstein(ctx, w, h);
    else if (th === "tesla-coil") drawTesla(ctx, w, h, dt);
    else if (th === "galileo-observatory") drawGalileo(ctx, w, h);
    else if (th === "davinci-sketch") drawDaVinci(ctx, w, h);

    rafId = requestAnimationFrame(frame);
  }

  window.NewtonHero = {
    isAnimatedTheme(themeName) { return ANIM_THEMES.has(themeName); },
    start() {
      const canvas = document.getElementById("newtonHeroCanvas");
      if (!canvas) return;
      if (rafId) cancelAnimationFrame(rafId);
      lastTs = 0;
      rafId = requestAnimationFrame(frame);
    },
    stop() { if (rafId) { cancelAnimationFrame(rafId); rafId = null; } },
    replay() { resetApple(true); },
  };
})();
