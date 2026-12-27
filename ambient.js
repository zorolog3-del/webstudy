/* ==========================================================================
   1st HNS-RE2SD — Optional Ambient Artistic Backgrounds (Offline Canvas)
   Modes: "off" | "stars" | "grid"
   ========================================================================== */

(function () {
  const KEY = "hns_ambient_mode";
  let mode = localStorage.getItem(KEY) || "stars";
  let rafId = null;
  let canvas = null;
  let stars = [];
  let t = 0;

  const LABELS = {
    off: "BG: Off",
    stars: "BG: Stars",
    grid: "BG: Grid",
  };

  function getColors() {
    const cs = getComputedStyle(document.documentElement);
    return {
      accent: cs.getPropertyValue("--accent").trim() || "#ebbcba",
      accent2: cs.getPropertyValue("--accent-2").trim() || "#c4a7e7",
      teal: cs.getPropertyValue("--teal").trim() || "#9ccfd8",
    };
  }

  function initStars(w, h) {
    const count = Math.min(72, Math.max(28, Math.floor((w * h) / 19000)));
    stars = Array.from({ length: count }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: 0.9 + Math.random() * 1.9,
      vx: (Math.random() - 0.5) * 0.22,
      vy: (Math.random() - 0.5) * 0.22,
      tw: Math.random() * Math.PI * 2,
    }));
  }

  function ensureCanvas() {
    if (canvas) return canvas;
    canvas = document.createElement("canvas");
    canvas.id = "ambientCanvas";
    canvas.className = "ambient-canvas";
    document.body.prepend(canvas);
    window.addEventListener("resize", () => {
      if (!canvas) return;
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      initStars(canvas.width, canvas.height);
    });
    return canvas;
  }

  function draw() {
    if (mode === "off") {
      if (canvas) {
        const ctx = canvas.getContext("2d");
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
      rafId = null;
      return;
    }

    const c = ensureCanvas();
    if (c.width !== window.innerWidth || c.height !== window.innerHeight) {
      c.width = window.innerWidth;
      c.height = window.innerHeight;
      initStars(c.width, c.height);
    }

    const ctx = c.getContext("2d");
    const w = c.width, h = c.height;
    const cols = getColors();
    ctx.clearRect(0, 0, w, h);
    t += 0.015;

    if (mode === "stars") {
      for (const s of stars) {
        s.x += s.vx;
        s.y += s.vy;
        if (s.x < 0) s.x = w;
        if (s.x > w) s.x = 0;
        if (s.y < 0) s.y = h;
        if (s.y > h) s.y = 0;
        const alpha = 0.22 + 0.28 * Math.sin(t * 2 + s.tw);
        ctx.globalAlpha = alpha;
        ctx.fillStyle = s.r > 2 ? cols.accent : cols.teal;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
      // Subtle constellation lines between close stars
      ctx.strokeStyle = cols.accent2;
      ctx.lineWidth = 0.7;
      for (let i = 0; i < stars.length; i++) {
        for (let j = i + 1; j < stars.length; j++) {
          const dx = stars[i].x - stars[j].x;
          const dy = stars[i].y - stars[j].y;
          const d2 = dx * dx + dy * dy;
          if (d2 < 12000) {
            ctx.globalAlpha = (1 - d2 / 12000) * 0.14;
            ctx.beginPath();
            ctx.moveTo(stars[i].x, stars[i].y);
            ctx.lineTo(stars[j].x, stars[j].y);
            ctx.stroke();
          }
        }
      }
      ctx.globalAlpha = 1;
    } else if (mode === "grid") {
      const gap = 48;
      const offsetX = (t * 14) % gap;
      const offsetY = (t * 10) % gap;
      ctx.fillStyle = cols.accent;
      for (let x = -gap + offsetX; x < w + gap; x += gap) {
        for (let y = -gap + offsetY; y < h + gap; y += gap) {
          const wave = Math.sin(x * 0.008 + y * 0.008 + t);
          ctx.globalAlpha = 0.07 + 0.1 * Math.max(0, wave);
          ctx.beginPath();
          ctx.arc(x, y, 1.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
    }

    rafId = requestAnimationFrame(draw);
  }

  function updateBtn() {
    const btn = document.getElementById("ambientBtnLabel");
    if (btn) btn.textContent = LABELS[mode] || LABELS.off;
  }

  function cycle() {
    const order = ["stars", "grid", "off"];
    mode = order[(order.indexOf(mode) + 1) % order.length];
    localStorage.setItem(KEY, mode);
    updateBtn();
    if (mode !== "off" && !rafId) rafId = requestAnimationFrame(draw);
  }

  function start() {
    updateBtn();
    if (mode !== "off" && !rafId) rafId = requestAnimationFrame(draw);
  }

  window.AmbientBG = { cycle, start };
  document.addEventListener("DOMContentLoaded", start);
})();
