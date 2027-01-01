/* Mobile PDF viewer (PDF.js)
 * Android Chrome / Android WebView (and iOS Safari for multi-page files) cannot
 * display a PDF inside an <iframe>, so on phones/tablets and inside the Android app
 * we render pages to <canvas> ourselves. Desktop keeps the normal iframe viewer.
 *
 * The scroll area uses the existing `.viewer-frame` class so the existing
 * Normal / Dark / Sepia / Full buttons keep working with no changes.
 */
(function () {
  "use strict";

  const LIB = "pdf.min.js?v=3.11.174";
  const WORKER = "pdf.worker.min.js?v=3.11.174";
  const MIN_ZOOM = 0.6;
  const MAX_ZOOM = 4;

  function shouldUse() {
    const ua = navigator.userAgent || "";
    const native = !!(window.Capacitor && typeof window.Capacitor.isNativePlatform === "function" && window.Capacitor.isNativePlatform());
    return native || /Android|iPhone|iPad|iPod/i.test(ua);
  }

  let libPromise = null;
  function loadLib() {
    if (window.pdfjsLib) return Promise.resolve(window.pdfjsLib);
    if (libPromise) return libPromise;
    libPromise = new Promise((resolve, reject) => {
      const s = document.createElement("script");
      s.src = LIB;
      s.onload = () => {
        if (!window.pdfjsLib) return reject(new Error("pdf.js missing"));
        window.pdfjsLib.GlobalWorkerOptions.workerSrc = WORKER;
        resolve(window.pdfjsLib);
      };
      s.onerror = () => { libPromise = null; reject(new Error("pdf.js failed to load")); };
      document.head.appendChild(s);
    });
    return libPromise;
  }

  let current = null; // active viewer, so we can clean up when another file opens

  function destroyCurrent() {
    if (!current) return;
    try { current.destroy(); } catch (e) { /* ignore */ }
    current = null;
  }

  function render(container, url, file) {
    destroyCurrent();
    container.innerHTML = "";

    const wrap = document.createElement("div");
    wrap.className = "pdfjs-wrap";
    const scroll = document.createElement("div");
    scroll.className = "viewer-frame pdfjs-scroll";
    scroll.setAttribute("tabindex", "0");
    const pagesEl = document.createElement("div");
    pagesEl.className = "pdfjs-pages";
    const status = document.createElement("div");
    status.className = "pdfjs-status";
    status.textContent = "Loading PDF…";
    scroll.appendChild(status);
    scroll.appendChild(pagesEl);

    const bar = document.createElement("div");
    bar.className = "pdfjs-bar";
    bar.innerHTML =
      '<button type="button" class="pdfjs-btn" data-act="out" aria-label="Zoom out">−</button>' +
      '<span class="pdfjs-zoom">100%</span>' +
      '<button type="button" class="pdfjs-btn" data-act="in" aria-label="Zoom in">+</button>' +
      '<span class="pdfjs-sep"></span>' +
      '<span class="pdfjs-page">–</span>';
    wrap.appendChild(scroll);
    wrap.appendChild(bar);
    container.appendChild(wrap);

    const zoomLabel = bar.querySelector(".pdfjs-zoom");
    const pageLabel = bar.querySelector(".pdfjs-page");

    const viewer = {
      doc: null,
      zoom: 1,
      pages: [], // {num, wrap, canvas, baseW, baseH, task, rendered}
      observer: null,
      destroyed: false,
      destroy() {
        this.destroyed = true;
        if (this.observer) this.observer.disconnect();
        this.pages.forEach((p) => { if (p.task) try { p.task.cancel(); } catch (e) {} });
        if (this.doc) try { this.doc.destroy(); } catch (e) {}
        scroll.removeEventListener("scroll", onScroll);
        window.removeEventListener("resize", onResize);
      },
    };
    current = viewer;

    function fitWidth() {
      // usable width inside the scroll box
      return Math.max(200, scroll.clientWidth - 16);
    }

    function layoutPage(p) {
      const scale = (fitWidth() / p.baseW) * viewer.zoom;
      p.scale = scale;
      p.wrap.style.width = Math.floor(p.baseW * scale) + "px";
      p.wrap.style.height = Math.floor(p.baseH * scale) + "px";
    }

    function releasePage(p) {
      if (p.task) { try { p.task.cancel(); } catch (e) {} p.task = null; }
      if (p.canvas) { p.canvas.width = 0; p.canvas.height = 0; p.canvas.remove(); p.canvas = null; }
      p.rendered = false;
    }

    async function renderPage(p) {
      if (viewer.destroyed || p.rendered || p.task) return;
      try {
        const page = await viewer.doc.getPage(p.num);
        if (viewer.destroyed) return;
        const nat = page.getViewport({ scale: 1 });
        if (Math.abs(nat.width - p.baseW) > 1 || Math.abs(nat.height - p.baseH) > 1) {
          p.baseW = nat.width;
          p.baseH = nat.height;
          layoutPage(p);
        }
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const vp = page.getViewport({ scale: p.scale * dpr });
        const canvas = document.createElement("canvas");
        canvas.width = Math.floor(vp.width);
        canvas.height = Math.floor(vp.height);
        canvas.style.width = "100%";
        canvas.style.height = "100%";
        const ctx = canvas.getContext("2d", { alpha: false });
        ctx.fillStyle = "#fff";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        p.task = page.render({ canvasContext: ctx, viewport: vp });
        await p.task.promise;
        p.task = null;
        if (viewer.destroyed) return;
        if (p.canvas) p.canvas.remove();
        p.canvas = canvas;
        p.rendered = true;
        p.wrap.appendChild(canvas);
      } catch (err) {
        p.task = null;
        if (err && err.name === "RenderingCancelledException") return;
        console.warn("PDF page render failed", p.num, err);
      }
    }

    function setupObserver() {
      if (viewer.observer) viewer.observer.disconnect();
      viewer.observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((e) => {
            const p = viewer.pages[Number(e.target.dataset.idx)];
            if (!p) return;
            if (e.isIntersecting) renderPage(p);
            else releasePage(p); // free memory for pages far from view
          });
        },
        { root: scroll, rootMargin: "700px 0px" }
      );
      viewer.pages.forEach((p) => viewer.observer.observe(p.wrap));
    }

    function applyZoom(newZoom, keepCenter) {
      newZoom = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, newZoom));
      if (Math.abs(newZoom - viewer.zoom) < 0.001) return;
      const ratio = scroll.scrollHeight ? scroll.scrollTop / scroll.scrollHeight : 0;
      const ratioX = scroll.scrollWidth ? scroll.scrollLeft / scroll.scrollWidth : 0;
      viewer.zoom = newZoom;
      viewer.pages.forEach((p) => { releasePage(p); layoutPage(p); });
      zoomLabel.textContent = Math.round(newZoom * 100) + "%";
      scroll.scrollTop = ratio * scroll.scrollHeight;
      if (keepCenter) scroll.scrollLeft = ratioX * scroll.scrollWidth;
      setupObserver();
    }

    function onScroll() {
      if (!viewer.pages.length) return;
      const mid = scroll.scrollTop + scroll.clientHeight / 3;
      let cur = 1;
      for (const p of viewer.pages) {
        if (p.wrap.offsetTop <= mid) cur = p.num; else break;
      }
      pageLabel.textContent = cur + " / " + viewer.pages.length;
    }
    scroll.addEventListener("scroll", onScroll, { passive: true });

    let resizeTimer = null;
    function onResize() {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        if (viewer.destroyed || !viewer.pages.length) return;
        viewer.pages.forEach((p) => { releasePage(p); layoutPage(p); });
        setupObserver();
      }, 200);
    }
    window.addEventListener("resize", onResize);

    bar.addEventListener("click", (e) => {
      const b = e.target.closest("button[data-act]");
      if (!b) return;
      applyZoom(viewer.zoom * (b.dataset.act === "in" ? 1.25 : 0.8), true);
    });

    // Two-finger pinch to zoom (live preview with CSS, real re-render on release)
    let pinch = null;
    const dist = (t) => Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY);
    scroll.addEventListener("touchstart", (e) => {
      if (e.touches.length === 2) pinch = { d0: dist(e.touches), ratio: 1 };
    }, { passive: true });
    scroll.addEventListener("touchmove", (e) => {
      if (pinch && e.touches.length === 2) {
        pinch.ratio = dist(e.touches) / pinch.d0;
        const r = Math.min(MAX_ZOOM / viewer.zoom, Math.max(MIN_ZOOM / viewer.zoom, pinch.ratio));
        pagesEl.style.transformOrigin = "50% 0";
        pagesEl.style.transform = "scale(" + r + ")";
        e.preventDefault();
      }
    }, { passive: false });
    scroll.addEventListener("touchend", () => {
      if (!pinch) return;
      const r = pinch.ratio;
      pinch = null;
      pagesEl.style.transform = "";
      pagesEl.style.transformOrigin = "";
      if (Math.abs(r - 1) > 0.03) applyZoom(viewer.zoom * r, true);
    }, { passive: true });

    function showError(msg) {
      status.innerHTML = "";
      const p = document.createElement("p");
      p.textContent = msg;
      const a = document.createElement("a");
      a.href = url;
      a.target = "_blank";
      a.rel = "noopener";
      a.className = "pill-btn";
      a.style.textDecoration = "none";
      a.textContent = "Open file";
      status.appendChild(p);
      status.appendChild(a);
    }

    loadLib()
      .then((lib) => lib.getDocument({
        url: url,
        isEvalSupported: false,
        disableAutoFetch: true,
        disableStream: false,
      }).promise)
      .then(async (doc) => {
        if (viewer.destroyed) { doc.destroy(); return; }
        viewer.doc = doc;
        status.remove();
        // Fast path: read only page 1 first so it displays immediately
        const firstPage = await doc.getPage(1);
        if (viewer.destroyed) return;
        const firstVp = firstPage.getViewport({ scale: 1 });
        firstPage.cleanup();

        for (let i = 1; i <= doc.numPages; i++) {
          const w = document.createElement("div");
          w.className = "pdfjs-page-box";
          w.dataset.idx = String(i - 1);
          const p = { num: i, wrap: w, canvas: null, baseW: firstVp.width, baseH: firstVp.height, task: null, rendered: false, scale: 1 };
          viewer.pages.push(p);
          layoutPage(p);
          pagesEl.appendChild(w);
        }
        pageLabel.textContent = "1 / " + doc.numPages;
        setupObserver();
      })
      .catch((err) => {
        console.warn("PDF load failed", err);
        if (!viewer.destroyed) showError("Couldn't load this PDF. Check your connection and try again.");
      });
  }

  window.PdfMobile = { shouldUse, render, destroy: destroyCurrent };
})();
