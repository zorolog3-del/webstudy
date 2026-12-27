/* ==========================================================================
   1st HNS-RE2SD — Study Utilities (100% Offline)
   1. Split Viewer (open 2 PDFs/files side-by-side)
   2. Quick Voice Notes (MediaRecorder + IndexedDB local storage)
   3. Share QR Card (displays scannable link + copy button)
   ========================================================================== */

(function () {
  // -------------------------------------------------------------------------
  // 1. SPLIT VIEWER
  // -------------------------------------------------------------------------
  let leftPath = "";
  let rightPath = "";

  function mountSplit(container) {
    const all = (typeof getAllFiles === "function" ? getAllFiles() : []).filter((f) => f.ext === "pdf" || f.ext === "png" || f.ext === "jpg");
    if (!leftPath && all[0]) leftPath = all[0].path;
    if (!rightPath && all[1]) rightPath = all[1].path;

    const opts = (sel) =>
      all.map((f) => `<option value="${f.path}" ${f.path === sel ? "selected" : ""}>[${f.subject}] ${f.title}</option>`).join("");

    container.innerHTML = `
      <div class="subject-header animate-in">
        <div>
          <div class="hero-eyebrow" style="margin-bottom:4px;">Side-by-Side Workspace</div>
          <h2>Split Viewer</h2>
          <p style="color:var(--subtext-0); font-size:13.5px;">Open a TD sheet on one side and the Course or Solution on the other</p>
        </div>
      </div>

      <div class="split-grid animate-in">
        <div class="split-pane">
          <select id="splitLeftSel" class="theme-select" style="width:100%;" onchange="window.StudyTools.setSplit('left', this.value)">${opts(leftPath)}</select>
          <iframe id="splitLeftFrame" class="split-frame" src="${leftPath}"></iframe>
        </div>
        <div class="split-pane">
          <select id="splitRightSel" class="theme-select" style="width:100%;" onchange="window.StudyTools.setSplit('right', this.value)">${opts(rightPath)}</select>
          <iframe id="splitRightFrame" class="split-frame" src="${rightPath}"></iframe>
        </div>
      </div>
    `;
  }

  // -------------------------------------------------------------------------
  // 2. QUICK VOICE NOTES (IndexedDB persistence)
  // -------------------------------------------------------------------------
  let recorder = null;
  let chunks = [];
  let recording = false;
  let notesDb = null;

  function openDb() {
    return new Promise((resolve, reject) => {
      if (notesDb) return resolve(notesDb);
      const req = indexedDB.open("hns_voice_notes", 1);
      req.onupgradeneeded = () => { req.result.createObjectStore("notes", { keyPath: "id" }); };
      req.onsuccess = () => { notesDb = req.result; resolve(notesDb); };
      req.onerror = () => reject(req.error);
    });
  }

  async function getAllNotes() {
    const db = await openDb();
    return new Promise((resolve) => {
      const tx = db.transaction("notes", "readonly");
      const req = tx.objectStore("notes").getAll();
      req.onsuccess = () => resolve((req.result || []).sort((a, b) => b.id - a.id));
      req.onerror = () => resolve([]);
    });
  }

  async function saveNote(note) {
    const db = await openDb();
    return new Promise((resolve) => {
      const tx = db.transaction("notes", "readwrite");
      tx.objectStore("notes").put(note);
      tx.oncomplete = () => resolve();
    });
  }

  async function removeNote(id) {
    const db = await openDb();
    return new Promise((resolve) => {
      const tx = db.transaction("notes", "readwrite");
      tx.objectStore("notes").delete(id);
      tx.oncomplete = () => resolve();
    });
  }

  async function renderVoiceList() {
    const listEl = document.getElementById("voiceNotesList");
    if (!listEl) return;
    const notes = await getAllNotes();
    if (!notes.length) {
      listEl.innerHTML = `<div style="padding:28px; text-align:center; color:var(--subtext-0); background:var(--bg-mantle); border:1px dashed var(--surface-1); border-radius:14px;">No voice notes yet. Press Record to save a quick reminder!</div>`;
      return;
    }
    listEl.innerHTML = notes.map((n) => {
      const url = URL.createObjectURL(n.blob);
      const dateStr = new Date(n.id).toLocaleString();
      return `
        <div class="file-row">
          <div style="flex:1; min-width:0;">
            <div style="font-weight:600; font-size:14px; margin-bottom:6px;">${n.title} <span style="font-size:11px; color:var(--subtext-0); font-weight:400;">• ${dateStr}</span></div>
            <audio controls src="${url}" style="width:100%; max-width:420px; height:36px;"></audio>
          </div>
          <button class="icon-btn" onclick="window.StudyTools.deleteVoice(${n.id})">Delete</button>
        </div>`;
    }).join("");
  }

  function mountVoice(container) {
    container.innerHTML = `
      <div class="subject-header animate-in">
        <div>
          <div class="hero-eyebrow" style="margin-bottom:4px;">Local Browser Recording</div>
          <h2>Quick Voice Notes</h2>
          <p style="color:var(--subtext-0); font-size:13.5px;">Record short explanations or reminders saved privately in your browser</p>
        </div>
      </div>

      <div class="lab3d-card animate-in" style="padding:20px; margin-bottom:16px;">
        <div style="display:flex; gap:10px; flex-wrap:wrap; align-items:center;">
          <input id="voiceTitleInput" class="ana-input" type="text" placeholder="Note title (e.g., Taylor expansion tip)" />
          <button id="voiceRecBtn" class="pill-btn" style="background:var(--red); color:var(--accent-contrast); border-color:var(--red);" onclick="window.StudyTools.toggleRecord()">
            ${recording ? "Stop & Save" : "Record"}
          </button>
        </div>
        <div id="voiceStatus" style="font-size:12.5px; color:var(--subtext-0); margin-top:8px;">Ready to record. Microphone permission is requested only when you click Record.</div>
      </div>

      <div id="voiceNotesList" class="file-list"></div>
    `;
    renderVoiceList();
  }

  // -------------------------------------------------------------------------
  // 3. SHARE QR CARD
  // -------------------------------------------------------------------------
  const SITE_URL = "https://zorolog3-del.github.io/webstudy/";

  function openQR() {
    openModal("qrModal");
    const box = document.getElementById("qrBox");
    if (!box) return;
    // Generate scannable QR via public API with graceful offline fallback
    const encoded = encodeURIComponent(SITE_URL);
    box.innerHTML = `
      <img src="https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=${encoded}&bgcolor=ffffff&color=191724"
           alt="QR Code for ${SITE_URL}"
           style="width:220px; height:220px; border-radius:14px; border:6px solid #fff; background:#fff;"
           onerror="this.outerHTML='<div style=&quot;padding:18px;background:var(--bg-base);border-radius:12px;font-size:12.5px;color:var(--subtext-0);&quot;>Connect to internet to render QR image, or copy the link below.</div>'" />
    `;
  }

  function copyLink() {
    navigator.clipboard?.writeText(SITE_URL).then(() => {
      const btn = document.getElementById("qrCopyBtn");
      if (btn) { btn.textContent = "Copied!"; setTimeout(() => (btn.textContent = "Copy Link"), 1800); }
    }).catch(() => {});
  }

  window.StudyTools = {
    mountSplit,
    setSplit(side, path) {
      if (side === "left") { leftPath = path; document.getElementById("splitLeftFrame").src = path; }
      else { rightPath = path; document.getElementById("splitRightFrame").src = path; }
    },
    mountVoice,
    async toggleRecord() {
      const status = document.getElementById("voiceStatus");
      const btn = document.getElementById("voiceRecBtn");
      if (!recording) {
        try {
          const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
          chunks = [];
          recorder = new MediaRecorder(stream);
          recorder.ondataavailable = (e) => { if (e.data.size > 0) chunks.push(e.data); };
          recorder.onstop = async () => {
            const blob = new Blob(chunks, { type: "audio/webm" });
            const title = (document.getElementById("voiceTitleInput")?.value || "").trim() || "Voice Note";
            await saveNote({ id: Date.now(), title, blob });
            stream.getTracks().forEach((t) => t.stop());
            if (status) status.textContent = "Saved locally!";
            if (document.getElementById("voiceTitleInput")) document.getElementById("voiceTitleInput").value = "";
            renderVoiceList();
          };
          recorder.start();
          recording = true;
          if (btn) btn.textContent = "Stop & Save";
          if (status) status.textContent = "Recording... click Stop & Save when finished.";
        } catch (err) {
          if (status) status.textContent = `Microphone error: ${err.message}`;
        }
      } else {
        recording = false;
        if (btn) btn.textContent = "Record";
        if (recorder && recorder.state !== "inactive") recorder.stop();
      }
    },
    async deleteVoice(id) {
      await removeNote(id);
      renderVoiceList();
    },
    openQR,
    copyLink,
  };
})();
