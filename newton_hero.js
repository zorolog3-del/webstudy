/* ==========================================================================
   1st HNS-RE2SD — Newton & the Apple Animated Hero Banner
   Automatically syncs with "newton-midnight" & "newton-parchment" themes
   ========================================================================== */

(function () {
  let rafId = null;
  let lastTs = 0;
  let t = 0;
  let apple = {
    phase: "hang",
    timer: 0,
    dx: 0,
    dy: 0,
    vx: 0,
    vy: 0,
    rot: 0,
    sx: 1,
    sy: 1,
    alpha: 1,
    ideaGlow: 0,
    trail: [],
  };
  let ripples = [];
  let leaves = Array.from({ length: 12 }, () => ({
    x: Math.random(),
    y: Math.random() * 0.85,
    s: 0.45 + Math.random() * 0.65,
    vx: 0.01 + Math.random() * 0.012,
    vy: 0.014 + Math.random() * 0.014,
    ph: Math.random() * Math.PI * 2,
  }));

  function resetApple(startFalling = false) {
    apple = {
      phase: startFalling ? "shake" : "hang",
      timer: 0,
      dx: 0,
      dy: 0,
      vx: 0,
      vy: 0,
      rot: 0,
      sx: 1,
      sy: 1,
      alpha: 1,
      ideaGlow: 0,
      trail: [],
    };
  }

  function paletteFor(themeName) {
    if (themeName === "newton-parchment") {
      return {
        dark: false,
        skyTop: "#f7efe0",
        skyBot: "#e8d7b9",
        moon: "#d8b46d",
        hill1: "#c6b793",
        hill2: "#b2a078",
        trunk: "#594132",
        leaf1: "#4d5d3b",
        leaf2: "#63754d",
        leaf3: "#7c8d64",
        apple: "#b33939",
        appleHi: "#e8928c",
        ink: "#4a3728",
        newton: "#2c2219",
        rim: "rgba(255,248,230,0.45)",
        glow: "rgba(179,57,57,0.16)",
        ripple: "#b33939",
      };
    }
    return {
      dark: true,
      skyTop: "#0d111a",
      skyBot: "#1c2433",
      moon: "#f3dcab",
      hill1: "#182321",
      hill2: "#131b1a",
      trunk: "#3b2c25",
      leaf1: "#2d4c41",
      leaf2: "#3f6a58",
      leaf3: "#517e69",
      apple: "#d64550",
      appleHi: "#f59ca3",
      ink: "#e8c07d",
      newton: "#0f131c",
      rim: "rgba(243,220,171,0.36)",
      glow: "rgba(232,192,125,0.2)",
      ripple: "#e8c07d",
    };
  }

  function drawApple(ctx, x, y, r, rot, sx, sy, alpha, th) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.scale(sx, sy);

    const g = ctx.createRadialGradient(0, 0, r * 0.25, 0, 0, r * 2.4);
    g.addColorStop(0, th.glow);
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(0, 0, r * 2.4, 0, Math.PI * 2); ctx.fill();

    ctx.fillStyle = th.apple;
    ctx.beginPath();
    ctx.arc(-r * 0.3, 0, r * 0.72, 0, Math.PI * 2);
    ctx.arc(r * 0.3, 0, r * 0.72, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = th.appleHi;
    ctx.globalAlpha = alpha * 0.7;
    ctx.beginPath(); ctx.ellipse(-r * 0.4, -r * 0.25, r * 0.16, r * 0.28, -0.4, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = alpha;

    ctx.strokeStyle = th.trunk;
    ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.moveTo(0, -r * 0.55); ctx.quadraticCurveTo(2, -r * 1.1, 4, -r * 1.25); ctx.stroke();

    ctx.fillStyle = th.leaf3;
    ctx.beginPath(); ctx.ellipse(7, -r * 0.92, r * 0.42, r * 0.19, -0.42, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  function drawNewton(ctx, x, y, th, ideaGlow) {
    ctx.save();
    ctx.translate(x, y);
    if (ideaGlow > 0.02) {
      const ig = ctx.createRadialGradient(4, -56, 2, 4, -56, 36);
      ig.addColorStop(0, `rgba(243,220,171,${(ideaGlow * 0.45).toFixed(3)})`);
      ig.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = ig;
      ctx.beginPath(); ctx.arc(4, -56, 36, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = th.newton;
    ctx.strokeStyle = th.rim;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(-18, 0);
    ctx.quadraticCurveTo(-16, -28, -7, -39);
    ctx.quadraticCurveTo(2, -42, 10, -39);
    ctx.quadraticCurveTo(18, -22, 24, -4);
    ctx.lineTo(34, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.beginPath(); ctx.arc(2, -50, 9, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(-5, -46, 5.5, 8.5, 0.22, 0, Math.PI * 2); ctx.fill();

    ctx.fillStyle = th.dark ? "#efe7d6" : "#fff9ec";
    ctx.strokeStyle = th.ink;
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(11, -23); ctx.lineTo(27, -27); ctx.lineTo(30, -18); ctx.lineTo(14, -14);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.restore();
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
    const themeName = document.documentElement.getAttribute("data-theme") || "newton-midnight";
    const th = paletteFor(themeName);

    const sky = ctx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, th.skyTop);
    sky.addColorStop(1, th.skyBot);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);

    // Subtle orbital arcs
    ctx.save();
    ctx.strokeStyle = th.ink;
    ctx.globalAlpha = th.dark ? 0.14 : 0.16;
    ctx.setLineDash([5, 6]);
    ctx.lineWidth = 1.1;
    ctx.beginPath(); ctx.ellipse(w * 0.68, h * 0.36, w * 0.28, h * 0.32, -0.15, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();

    if (th.dark) {
      for (let i = 0; i < 24; i++) {
        const sx = ((i * 197) % 100) / 100 * w;
        const sy = ((i * 131) % 62) / 100 * h;
        ctx.fillStyle = th.moon;
        ctx.globalAlpha = 0.22 + 0.3 * Math.sin(t * 1.5 + i);
        ctx.beginPath(); ctx.arc(sx, sy, 1 + (i % 2) * 0.6, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;
    }

    // Moon disc on right side
    const mx = w * 0.88, my = h * 0.28;
    const mg = ctx.createRadialGradient(mx, my, 10, mx, my, 74);
    mg.addColorStop(0, th.dark ? "rgba(243,220,171,0.28)" : "rgba(216,180,109,0.26)");
    mg.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = mg;
    ctx.beginPath(); ctx.arc(mx, my, 74, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = th.moon;
    ctx.globalAlpha = th.dark ? 0.88 : 0.42;
    ctx.beginPath(); ctx.arc(mx, my, 20, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 1;

    // Gentle hills
    ctx.fillStyle = th.hill1;
    ctx.beginPath(); ctx.moveTo(0, h * 0.8); ctx.quadraticCurveTo(w * 0.35, h * 0.66, w, h * 0.84); ctx.lineTo(w, h); ctx.lineTo(0, h); ctx.closePath(); ctx.fill();
    ctx.fillStyle = th.hill2;
    ctx.beginPath(); ctx.moveTo(0, h * 0.88); ctx.quadraticCurveTo(w * 0.55, h * 0.8, w, h * 0.9); ctx.lineTo(w, h); ctx.lineTo(0, h); ctx.closePath(); ctx.fill();

    // Tree positioned cleanly on the right-center so dashboard text stays legible on the left
    const tx = w > 640 ? w * 0.72 : w * 0.78;
    const groundY = h * 0.84;
    ctx.fillStyle = th.trunk;
    ctx.beginPath();
    ctx.moveTo(tx - 14, groundY + 6);
    ctx.quadraticCurveTo(tx - 8, h * 0.56, tx - 11, h * 0.34);
    ctx.lineTo(tx + 11, h * 0.34);
    ctx.quadraticCurveTo(tx + 9, h * 0.56, tx + 16, groundY + 6);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = th.trunk;
    ctx.lineWidth = 8;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(tx + 2, h * 0.38);
    ctx.quadraticCurveTo(tx + 46, h * 0.31, tx + 92, h * 0.36);
    ctx.stroke();

    const sway = Math.sin(t * 0.95) * 3;
    const drawCanopy = (cx, cy, rx, ry, col) => {
      ctx.fillStyle = col;
      ctx.beginPath(); ctx.ellipse(cx + sway, cy, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
    };
    drawCanopy(tx - 24, h * 0.27, 56, 36, th.leaf1);
    drawCanopy(tx + 38, h * 0.25, 62, 38, th.leaf1);
    drawCanopy(tx + 6, h * 0.16, 60, 36, th.leaf2);
    drawCanopy(tx + 66, h * 0.3, 40, 26, th.leaf2);
    drawCanopy(tx - 6, h * 0.2, 36, 22, th.leaf3);

    // Drifting leaves
    leaves.forEach((lf) => {
      lf.x += lf.vx * dt * 1.2;
      lf.y += lf.vy * dt * 1.2;
      if (lf.y > 0.92 || lf.x > 1.05) { lf.x = 0.6 + Math.random() * 0.28; lf.y = 0.14; }
      ctx.save();
      ctx.translate(lf.x * w, lf.y * h);
      ctx.rotate(t * 1.2 + lf.ph);
      ctx.fillStyle = th.leaf3;
      ctx.globalAlpha = 0.55;
      ctx.beginPath(); ctx.ellipse(0, 0, 4.2 * lf.s, 2 * lf.s, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    });

    // Refined natural apple physics
    const anchorX = tx + 82 + sway * 0.35;
    const anchorY = h * 0.39;
    const floorY = groundY - 4;
    const maxDrop = Math.max(20, floorY - anchorY);

    apple.timer += dt;
    apple.sx += (1 - apple.sx) * Math.min(1, dt * 10);
    apple.sy += (1 - apple.sy) * Math.min(1, dt * 10);
    apple.ideaGlow = Math.max(0, apple.ideaGlow - dt * 0.36);

    if (apple.phase === "hang") {
      apple.rot = Math.sin(t * 1.3) * 0.09;
      apple.dx = 0; apple.dy = 0; apple.alpha = 1;
      if (apple.timer > 2.8) { apple.phase = "shake"; apple.timer = 0; }
    } else if (apple.phase === "shake") {
      apple.rot = Math.sin(apple.timer * 24) * 0.22 * (1 - apple.timer / 0.55);
      if (apple.timer > 0.55) {
        apple.phase = "fall"; apple.timer = 0;
        apple.vx = 18; apple.vy = 10; apple.trail = [];
      }
    } else if (apple.phase === "fall") {
      apple.vy += 380 * dt;
      apple.dx += apple.vx * dt;
      apple.dy += apple.vy * dt;
      apple.rot += 1.9 * dt;
      apple.trail.push({ x: anchorX + apple.dx, y: anchorY + apple.dy });
      if (apple.trail.length > 14) apple.trail.shift();
      if (apple.dy >= maxDrop) {
        apple.dy = maxDrop; apple.phase = "roll"; apple.timer = 0;
        apple.sx = 1.24; apple.sy = 0.78; apple.vx = 22; apple.ideaGlow = 1;
        ripples.push({ x: anchorX + apple.dx, y: floorY + 5, r: 5, a: 0.6 });
      }
    } else if (apple.phase === "roll") {
      apple.vx *= Math.pow(0.2, dt);
      apple.dx += apple.vx * dt;
      apple.rot += (apple.vx / 9) * dt;
      apple.trail = [];
      if (apple.timer > 1.8) { apple.phase = "fade"; apple.timer = 0; }
    } else {
      apple.alpha = Math.max(0, 1 - apple.timer / 0.9);
      if (apple.timer > 1.1) resetApple(false);
    }

    drawNewton(ctx, tx + 44, groundY + 4, th, apple.ideaGlow);

    if (apple.trail.length > 2) {
      ctx.save();
      ctx.strokeStyle = th.ink;
      ctx.lineWidth = 1.4;
      for (let i = 1; i < apple.trail.length; i++) {
        ctx.globalAlpha = (i / apple.trail.length) * 0.28;
        ctx.beginPath(); ctx.moveTo(apple.trail[i - 1].x, apple.trail[i - 1].y); ctx.lineTo(apple.trail[i].x, apple.trail[i].y); ctx.stroke();
      }
      ctx.restore();
    }

    for (let i = ripples.length - 1; i >= 0; i--) {
      const rp = ripples[i];
      rp.r += 42 * dt;
      rp.a -= 0.55 * dt;
      if (rp.a <= 0) { ripples.splice(i, 1); continue; }
      ctx.save();
      ctx.strokeStyle = th.ripple;
      ctx.globalAlpha = rp.a;
      ctx.lineWidth = 1.3;
      ctx.beginPath(); ctx.ellipse(rp.x, rp.y, rp.r, rp.r * 0.26, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
    }

    drawApple(ctx, anchorX + apple.dx, anchorY + apple.dy, 8.5, apple.rot, apple.sx, apple.sy, apple.alpha, th);

    rafId = requestAnimationFrame(frame);
  }

  window.NewtonHero = {
    start() {
      const canvas = document.getElementById("newtonHeroCanvas");
      if (!canvas) return;
      if (rafId) cancelAnimationFrame(rafId);
      lastTs = 0;
      rafId = requestAnimationFrame(frame);
    },
    stop() {
      if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
    },
    replay() { resetApple(true); },
  };
})();
