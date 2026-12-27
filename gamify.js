/* ==========================================================================
   1st HNS-RE2SD — XP, Levels, Ranks & Badges System (Offline)
   Live-computed from completed files, bookmarks & Pomodoro sessions
   ========================================================================== */

(function () {
  const XP_BY_CAT = {
    Courses: 20,
    "Tutorial Works": 30,
    "Practical Works": 30,
    "Exams & Quizzes": 50,
    References: 25,
  };

  const RANKS = [
    { lv: 1, title: "Curious Freshman", min: 0 },
    { lv: 2, title: "Lab Apprentice", min: 100 },
    { lv: 3, title: "Formula Seeker", min: 250 },
    { lv: 4, title: "TD Warrior", min: 450 },
    { lv: 5, title: "Quantum Explorer", min: 700 },
    { lv: 6, title: "Energy Architect", min: 1050 },
    { lv: 7, title: "Senior Solver", min: 1500 },
    { lv: 8, title: "Exam Strategist", min: 2100 },
    { lv: 9, title: "Honors Engineer", min: 2900 },
    { lv: 10, title: "HNS-RE2SD Legend", min: 4000 },
  ];

  function compute() {
    const all = typeof getAllFiles === "function" ? getAllFiles() : [];
    const doneFiles = all.filter((f) => state.completed.has(f.id));
    let fileXP = 0;
    let tdDone = 0;
    let examDone = 0;
    let pwDone = 0;
    let courseDone = 0;

    for (const f of doneFiles) {
      fileXP += XP_BY_CAT[f.category] || 20;
      if (f.category === "Tutorial Works") tdDone++;
      if (f.category === "Exams & Quizzes") examDone++;
      if (f.category === "Practical Works") pwDone++;
      if (f.category === "Courses") courseDone++;
    }

    const pomoXP = (state.pomodoroCount || 0) * 40;
    const starXP = Math.min(state.bookmarks.size, 10) * 5;
    const totalXP = fileXP + pomoXP + starXP;

    let rank = RANKS[0];
    let nextRank = RANKS[1];
    for (let i = 0; i < RANKS.length; i++) {
      if (totalXP >= RANKS[i].min) {
        rank = RANKS[i];
        nextRank = RANKS[i + 1] || null;
      }
    }

    const pctToNext = nextRank
      ? Math.min(100, Math.round(((totalXP - rank.min) / (nextRank.min - rank.min)) * 100))
      : 100;

    let bestSubjPct = 0;
    let conquered = 0;
    for (const s of DATA.subjects || []) {
      const p = getSubjectProgress(s).pct;
      if (p > bestSubjPct) bestSubjPct = p;
      if (p >= 100 && s.totalFiles > 0) conquered++;
    }

    const badges = [
      { id: "first", icon: "sparkles", title: "First Step", desc: "Complete your first file", unlocked: doneFiles.length >= 1, prog: `${Math.min(doneFiles.length, 1)}/1` },
      { id: "pomo1", icon: "timer", title: "Focused Mind", desc: "Finish 1 Pomodoro session", unlocked: state.pomodoroCount >= 1, prog: `${Math.min(state.pomodoroCount, 1)}/1` },
      { id: "pomo5", icon: "atom", title: "Deep Diver", desc: "Finish 5 Pomodoro sessions", unlocked: state.pomodoroCount >= 5, prog: `${Math.min(state.pomodoroCount, 5)}/5` },
      { id: "exam3", icon: "graduation-cap", title: "Exam Hunter", desc: "Study 3 Exams or Quizzes", unlocked: examDone >= 3, prog: `${Math.min(examDone, 3)}/3` },
      { id: "td10", icon: "check-square", title: "TD Master", desc: "Complete 10 Tutorial Works", unlocked: tdDone >= 10, prog: `${Math.min(tdDone, 10)}/10` },
      { id: "star5", icon: "star", title: "Curator", desc: "Bookmark 5 favorite files", unlocked: state.bookmarks.size >= 5, prog: `${Math.min(state.bookmarks.size, 5)}/5` },
      { id: "half", icon: "trending-up", title: "Halfway Hero", desc: "Reach 50% in any subject", unlocked: bestSubjPct >= 50, prog: `${Math.min(bestSubjPct, 50)}%` },
      { id: "conq", icon: "compass", title: "Subject Conqueror", desc: "Complete 100% of a subject", unlocked: conquered >= 1, prog: `${Math.min(conquered, 1)}/1` },
    ];

    return {
      totalXP,
      fileXP,
      pomoXP,
      starXP,
      rank,
      nextRank,
      pctToNext,
      courseDone,
      tdDone,
      pwDone,
      examDone,
      badges,
      unlockedCount: badges.filter((b) => b.unlocked).length,
    };
  }

  let prevXP = null;
  let prevRankLv = null;
  let toastTimer = null;

  function showToast(msg, accentColor = "var(--accent)") {
    let el = document.getElementById("xpToast");
    if (!el) {
      el = document.createElement("div");
      el.id = "xpToast";
      el.className = "xp-toast";
      document.body.appendChild(el);
    }
    el.style.borderColor = accentColor;
    el.innerHTML = msg;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("show"), 2600);
  }

  function updateHeader() {
    const info = compute();
    const pill = document.getElementById("xpTopLabel");
    if (pill) pill.textContent = `Lv.${info.rank.lv} • ${info.totalXP} XP`;
    const badge = document.getElementById("ranksBadge");
    if (badge) badge.textContent = `${info.unlockedCount}/${info.badges.length}`;

    if (prevXP !== null && info.totalXP > prevXP) {
      const diff = info.totalXP - prevXP;
      if (prevRankLv !== null && info.rank.lv > prevRankLv) {
        showToast(`<strong>Level Up!</strong> Lv.${info.rank.lv} — ${info.rank.title} (+${diff} XP)`, "var(--yellow)");
      } else {
        showToast(`<strong style="color:var(--green);">+${diff} XP</strong> earned! Keep going!`, "var(--green)");
      }
    }
    prevXP = info.totalXP;
    prevRankLv = info.rank.lv;
  }

  function mount(container) {
    const info = compute();
    const xpNeeded = info.nextRank ? info.nextRank.min - info.totalXP : 0;

    container.innerHTML = `
      <div class="subject-header animate-in">
        <div>
          <div class="hero-eyebrow" style="margin-bottom:4px;">Gamified Study Progress</div>
          <h2>Ranks, XP & Achievements</h2>
          <p style="color:var(--subtext-0); font-size:13.5px;">Earn XP automatically whenever you complete courses, TDs, PWs, exams, or Pomodoro sessions</p>
        </div>
      </div>

      <div class="xp-hero animate-in">
        <div class="xp-hero-left">
          <div class="xp-level-orb">
            <span>LV</span>
            <strong>${info.rank.lv}</strong>
          </div>
          <div>
            <div style="font-size:11px; text-transform:uppercase; letter-spacing:0.12em; color:var(--accent); font-weight:700;">Current Rank</div>
            <h3 style="font-size:24px; margin:2px 0 6px;">${info.rank.title}</h3>
            <p style="font-size:13px; color:var(--subtext-0);">
              ${info.nextRank ? `<strong>${xpNeeded} XP</strong> to reach <strong>Lv.${info.nextRank.lv} ${info.nextRank.title}</strong>` : "Maximum rank achieved!"}
            </p>
          </div>
        </div>
        <div class="xp-hero-total">
          <div class="stat-val" style="font-size:30px;">${info.totalXP}</div>
          <div class="stat-lbl">Total XP</div>
        </div>
        <div class="xp-bar-full">
          <div class="progress-bar" style="height:10px;">
            <div class="progress-fill" style="width:${info.pctToNext}%; --card-accent:var(--accent);"></div>
          </div>
          <div class="progress-meta" style="margin-top:6px;">
            <span>${info.rank.min} XP</span>
            <strong>${info.pctToNext}%</strong>
            <span>${info.nextRank ? info.nextRank.min + " XP" : "MAX"}</span>
          </div>
        </div>
      </div>

      <div class="xp-breakdown animate-in">
        <div class="stat-box"><div class="stat-val" style="color:var(--teal);">${info.courseDone}</div><div class="stat-lbl">Courses (+20 XP)</div></div>
        <div class="stat-box"><div class="stat-val" style="color:var(--green);">${info.tdDone + info.pwDone}</div><div class="stat-lbl">TD / PW (+30 XP)</div></div>
        <div class="stat-box"><div class="stat-val" style="color:var(--yellow);">${info.examDone}</div><div class="stat-lbl">Exams (+50 XP)</div></div>
        <div class="stat-box"><div class="stat-val" style="color:var(--accent-2);">${state.pomodoroCount}</div><div class="stat-lbl">Pomodoro (+40 XP)</div></div>
      </div>

      <h3 style="margin:24px 0 12px; font-size:18px;">Achievement Badges (${info.unlockedCount}/${info.badges.length})</h3>
      <div class="badge-grid animate-in">
        ${info.badges.map((b) => `
          <div class="badge-card ${b.unlocked ? "unlocked" : "locked"}">
            <div class="badge-icon">
              <i data-lucide="${b.icon}" width="20" height="20"></i>
            </div>
            <div style="flex:1; min-width:0;">
              <strong>${b.title}</strong>
              <p>${b.desc}</p>
            </div>
            <span class="nav-badge">${b.unlocked ? "✓" : b.prog}</span>
          </div>`).join("")}
      </div>

      <h3 style="margin:26px 0 12px; font-size:18px;">Engineering Rank Roadmap</h3>
      <div class="rank-list animate-in">
        ${RANKS.map((r) => {
          const reached = info.totalXP >= r.min;
          const isCur = info.rank.lv === r.lv;
          return `
            <div class="rank-row ${isCur ? "current" : ""} ${reached ? "reached" : ""}">
              <span class="rank-lv">Lv.${r.lv}</span>
              <span class="rank-name">${r.title}</span>
              <span class="rank-xp">${r.min} XP</span>
            </div>`;
        }).join("")}
      </div>
    `;
    lucide.createIcons();
  }

  window.Gamify = { compute, updateHeader, mount };
})();
