/* ==========================================================================
   1st HNS-RE2SD — Interactive Periodic Table (All 118 Elements, Offline)
   Syncs with active theme, includes electron config & Bohr shell canvas
   ========================================================================== */

(function () {
  // Compact tuple: [Z, symbol, name, mass, group, period, category, phase]
  // Categories: am(alkali), ae(alkaline), tm(transition), pt(post-trans), ml(metalloid), nm(nonmetal), hl(halogen), ng(noble), ln(lanthanide), ac(actinide)
  const ELEMENTS = [
    [1,"H","Hydrogen","1.008",1,1,"nm","Gas"],
    [2,"He","Helium","4.0026",18,1,"ng","Gas"],
    [3,"Li","Lithium","6.94",1,2,"am","Solid"],
    [4,"Be","Beryllium","9.0122",2,2,"ae","Solid"],
    [5,"B","Boron","10.81",13,2,"ml","Solid"],
    [6,"C","Carbon","12.011",14,2,"nm","Solid"],
    [7,"N","Nitrogen","14.007",15,2,"nm","Gas"],
    [8,"O","Oxygen","15.999",16,2,"nm","Gas"],
    [9,"F","Fluorine","18.998",17,2,"hl","Gas"],
    [10,"Ne","Neon","20.180",18,2,"ng","Gas"],
    [11,"Na","Sodium","22.990",1,3,"am","Solid"],
    [12,"Mg","Magnesium","24.305",2,3,"ae","Solid"],
    [13,"Al","Aluminium","26.982",13,3,"pt","Solid"],
    [14,"Si","Silicon","28.085",14,3,"ml","Solid"],
    [15,"P","Phosphorus","30.974",15,3,"nm","Solid"],
    [16,"S","Sulfur","32.06",16,3,"nm","Solid"],
    [17,"Cl","Chlorine","35.45",17,3,"hl","Gas"],
    [18,"Ar","Argon","39.948",18,3,"ng","Gas"],
    [19,"K","Potassium","39.098",1,4,"am","Solid"],
    [20,"Ca","Calcium","40.078",2,4,"ae","Solid"],
    [21,"Sc","Scandium","44.956",3,4,"tm","Solid"],
    [22,"Ti","Titanium","47.867",4,4,"tm","Solid"],
    [23,"V","Vanadium","50.942",5,4,"tm","Solid"],
    [24,"Cr","Chromium","51.996",6,4,"tm","Solid"],
    [25,"Mn","Manganese","54.938",7,4,"tm","Solid"],
    [26,"Fe","Iron","55.845",8,4,"tm","Solid"],
    [27,"Co","Cobalt","58.933",9,4,"tm","Solid"],
    [28,"Ni","Nickel","58.693",10,4,"tm","Solid"],
    [29,"Cu","Copper","63.546",11,4,"tm","Solid"],
    [30,"Zn","Zinc","65.38",12,4,"tm","Solid"],
    [31,"Ga","Gallium","69.723",13,4,"pt","Solid"],
    [32,"Ge","Germanium","72.630",14,4,"ml","Solid"],
    [33,"As","Arsenic","74.922",15,4,"ml","Solid"],
    [34,"Se","Selenium","78.971",16,4,"nm","Solid"],
    [35,"Br","Bromine","79.904",17,4,"hl","Liquid"],
    [36,"Kr","Krypton","83.798",18,4,"ng","Gas"],
    [37,"Rb","Rubidium","85.468",1,5,"am","Solid"],
    [38,"Sr","Strontium","87.62",2,5,"ae","Solid"],
    [39,"Y","Yttrium","88.906",3,5,"tm","Solid"],
    [40,"Zr","Zirconium","91.224",4,5,"tm","Solid"],
    [41,"Nb","Niobium","92.906",5,5,"tm","Solid"],
    [42,"Mo","Molybdenum","95.95",6,5,"tm","Solid"],
    [43,"Tc","Technetium","(98)",7,5,"tm","Solid"],
    [44,"Ru","Ruthenium","101.07",8,5,"tm","Solid"],
    [45,"Rh","Rhodium","102.91",9,5,"tm","Solid"],
    [46,"Pd","Palladium","106.42",10,5,"tm","Solid"],
    [47,"Ag","Silver","107.87",11,5,"tm","Solid"],
    [48,"Cd","Cadmium","112.41",12,5,"tm","Solid"],
    [49,"In","Indium","114.82",13,5,"pt","Solid"],
    [50,"Sn","Tin","118.71",14,5,"pt","Solid"],
    [51,"Sb","Antimony","121.76",15,5,"ml","Solid"],
    [52,"Te","Tellurium","127.60",16,5,"ml","Solid"],
    [53,"I","Iodine","126.90",17,5,"hl","Solid"],
    [54,"Xe","Xenon","131.29",18,5,"ng","Gas"],
    [55,"Cs","Caesium","132.91",1,6,"am","Solid"],
    [56,"Ba","Barium","137.33",2,6,"ae","Solid"],
    [57,"La","Lanthanum","138.91",3,8,"ln","Solid"],
    [58,"Ce","Cerium","140.12",4,8,"ln","Solid"],
    [59,"Pr","Praseodymium","140.91",5,8,"ln","Solid"],
    [60,"Nd","Neodymium","144.24",6,8,"ln","Solid"],
    [61,"Pm","Promethium","(145)",7,8,"ln","Solid"],
    [62,"Sm","Samarium","150.36",8,8,"ln","Solid"],
    [63,"Eu","Europium","151.96",9,8,"ln","Solid"],
    [64,"Gd","Gadolinium","157.25",10,8,"ln","Solid"],
    [65,"Tb","Terbium","158.93",11,8,"ln","Solid"],
    [66,"Dy","Dysprosium","162.50",12,8,"ln","Solid"],
    [67,"Ho","Holmium","164.93",13,8,"ln","Solid"],
    [68,"Er","Erbium","167.26",14,8,"ln","Solid"],
    [69,"Tm","Thulium","168.93",15,8,"ln","Solid"],
    [70,"Yb","Ytterbium","173.05",16,8,"ln","Solid"],
    [71,"Lu","Lutetium","174.97",17,8,"ln","Solid"],
    [72,"Hf","Hafnium","178.49",4,6,"tm","Solid"],
    [73,"Ta","Tantalum","180.95",5,6,"tm","Solid"],
    [74,"W","Tungsten","183.84",6,6,"tm","Solid"],
    [75,"Re","Rhenium","186.21",7,6,"tm","Solid"],
    [76,"Os","Osmium","190.23",8,6,"tm","Solid"],
    [77,"Ir","Iridium","192.22",9,6,"tm","Solid"],
    [78,"Pt","Platinum","195.08",10,6,"tm","Solid"],
    [79,"Au","Gold","196.97",11,6,"tm","Solid"],
    [80,"Hg","Mercury","200.59",12,6,"tm","Liquid"],
    [81,"Tl","Thallium","204.38",13,6,"pt","Solid"],
    [82,"Pb","Lead","207.2",14,6,"pt","Solid"],
    [83,"Bi","Bismuth","208.98",15,6,"pt","Solid"],
    [84,"Po","Polonium","(209)",16,6,"pt","Solid"],
    [85,"At","Astatine","(210)",17,6,"hl","Solid"],
    [86,"Rn","Radon","(222)",18,6,"ng","Gas"],
    [87,"Fr","Francium","(223)",1,7,"am","Solid"],
    [88,"Ra","Radium","(226)",2,7,"ae","Solid"],
    [89,"Ac","Actinium","(227)",3,9,"ac","Solid"],
    [90,"Th","Thorium","232.04",4,9,"ac","Solid"],
    [91,"Pa","Protactinium","231.04",5,9,"ac","Solid"],
    [92,"U","Uranium","238.03",6,9,"ac","Solid"],
    [93,"Np","Neptunium","(237)",7,9,"ac","Solid"],
    [94,"Pu","Plutonium","(244)",8,9,"ac","Solid"],
    [95,"Am","Americium","(243)",9,9,"ac","Solid"],
    [96,"Cm","Curium","(247)",10,9,"ac","Solid"],
    [97,"Bk","Berkelium","(247)",11,9,"ac","Solid"],
    [98,"Cf","Californium","(251)",12,9,"ac","Solid"],
    [99,"Es","Einsteinium","(252)",13,9,"ac","Solid"],
    [100,"Fm","Fermium","(257)",14,9,"ac","Solid"],
    [101,"Md","Mendelevium","(258)",15,9,"ac","Solid"],
    [102,"No","Nobelium","(259)",16,9,"ac","Solid"],
    [103,"Lr","Lawrencium","(266)",17,9,"ac","Solid"],
    [104,"Rf","Rutherfordium","(267)",4,7,"tm","Unknown"],
    [105,"Db","Dubnium","(268)",5,7,"tm","Unknown"],
    [106,"Sg","Seaborgium","(269)",6,7,"tm","Unknown"],
    [107,"Bh","Bohrium","(270)",7,7,"tm","Unknown"],
    [108,"Hs","Hassium","(277)",8,7,"tm","Unknown"],
    [109,"Mt","Meitnerium","(278)",9,7,"tm","Unknown"],
    [110,"Ds","Darmstadtium","(281)",10,7,"tm","Unknown"],
    [111,"Rg","Roentgenium","(282)",11,7,"tm","Unknown"],
    [112,"Cn","Copernicium","(285)",12,7,"tm","Unknown"],
    [113,"Nh","Nihonium","(286)",13,7,"pt","Unknown"],
    [114,"Fl","Flerovium","(289)",14,7,"pt","Unknown"],
    [115,"Mc","Moscovium","(290)",15,7,"pt","Unknown"],
    [116,"Lv","Livermorium","(293)",16,7,"pt","Unknown"],
    [117,"Ts","Tennessine","(294)",17,7,"hl","Unknown"],
    [118,"Og","Oganesson","(294)",18,7,"ng","Unknown"],
  ];

  const CAT_META = {
    am: { label: "Alkali Metal", color: "var(--red)" },
    ae: { label: "Alkaline Earth", color: "var(--peach)" },
    tm: { label: "Transition Metal", color: "var(--yellow)" },
    pt: { label: "Post-Transition", color: "var(--green)" },
    ml: { label: "Metalloid", color: "var(--teal)" },
    nm: { label: "Nonmetal", color: "var(--sapphire)" },
    hl: { label: "Halogen", color: "var(--blue)" },
    ng: { label: "Noble Gas", color: "var(--lavender)" },
    ln: { label: "Lanthanide", color: "var(--mauve)" },
    ac: { label: "Actinide", color: "var(--pink)" },
  };

  const AUFBAU = [
    ["1s",2,1],["2s",2,2],["2p",6,2],["3s",2,3],["3p",6,3],["4s",2,4],
    ["3d",10,3],["4p",6,4],["5s",2,5],["4d",10,4],["5p",6,5],["6s",2,6],
    ["4f",14,4],["5d",10,5],["6p",6,6],["7s",2,7],["5f",14,5],["6d",10,6],["7p",6,7],
  ];

  const EXCEPTIONS = {
    24: { "4s": 1, "3d": 5 },
    29: { "4s": 1, "3d": 10 },
    41: { "5s": 1, "4d": 4 },
    42: { "5s": 1, "4d": 5 },
    46: { "5s": 0, "4d": 10 },
    47: { "5s": 1, "4d": 10 },
    78: { "6s": 1, "5d": 9 },
    79: { "6s": 1, "5d": 10 },
  };

  const SUP = { "0":"⁰","1":"¹","2":"²","3":"³","4":"⁴","5":"⁵","6":"⁶","7":"⁷","8":"⁸","9":"⁹" };
  const toSup = (n) => String(n).split("").map((c) => SUP[c] || c).join("");

  function getElectronData(Z) {
    let rem = Z;
    const map = {};
    const shells = [0,0,0,0,0,0,0];
    for (const [sub, cap] of AUFBAU) {
      if (rem <= 0) break;
      const take = Math.min(rem, cap);
      map[sub] = take;
      rem -= take;
    }
    if (EXCEPTIONS[Z]) {
      for (const [sub, val] of Object.entries(EXCEPTIONS[Z])) {
        map[sub] = val;
      }
    }
    const parts = [];
    for (const [sub, , n] of AUFBAU) {
      if (map[sub]) {
        parts.push(`${sub}${toSup(map[sub])}`);
        shells[n - 1] += map[sub];
      }
    }
    return {
      config: parts.join(" "),
      shells: shells.filter((s) => s > 0),
    };
  }

  let selectedZ = 6; // Carbon default
  let filterCat = "all";
  let query = "";
  let bohrRaf = null;
  let bohrAngle = 0;

  function drawBohr(Z) {
    const canvas = document.getElementById("bohrCanvas");
    if (!canvas) { bohrRaf = null; return; }
    const ctx = canvas.getContext("2d");
    const w = canvas.width, h = canvas.height;
    const cx = w / 2, cy = h / 2;
    const { shells } = getElectronData(Z);
    const cs = getComputedStyle(document.documentElement);
    const accent = cs.getPropertyValue("--accent").trim() || "#ebbcba";
    const teal = cs.getPropertyValue("--teal").trim() || "#9ccfd8";
    const text = cs.getPropertyValue("--text").trim() || "#e0def4";
    const surface = cs.getPropertyValue("--surface-2").trim() || "#403d52";

    ctx.clearRect(0, 0, w, h);
    bohrAngle += 0.018;

    const maxR = Math.min(cx, cy) - 12;
    const minR = 22;
    const step = shells.length > 1 ? (maxR - minR) / (shells.length - 1) : 0;

    // Nucleus
    ctx.beginPath();
    ctx.arc(cx, cy, 11, 0, Math.PI * 2);
    ctx.fillStyle = accent;
    ctx.fill();
    ctx.font = "700 9px 'Cascadia Code', monospace";
    ctx.fillStyle = cs.getPropertyValue("--accent-contrast").trim() || "#191724";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(Z, cx, cy);

    // Shells & electrons
    shells.forEach((count, i) => {
      const r = minR + i * step;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.strokeStyle = surface;
      ctx.lineWidth = 1.2;
      ctx.stroke();

      const dir = i % 2 === 0 ? 1 : -1;
      const spd = 1 / (1 + i * 0.45);
      for (let e = 0; e < count; e++) {
        const a = (e / count) * Math.PI * 2 + bohrAngle * dir * spd;
        const ex = cx + r * Math.cos(a);
        const ey = cy + r * Math.sin(a);
        ctx.beginPath();
        ctx.arc(ex, ey, 3.2, 0, Math.PI * 2);
        ctx.fillStyle = i === shells.length - 1 ? teal : text;
        ctx.fill();
      }
    });

    bohrRaf = requestAnimationFrame(() => drawBohr(selectedZ));
  }

  function renderInspector(el) {
    const [Z, sym, name, mass, group, period, cat, phase] = el;
    const meta = CAT_META[cat];
    const { config, shells } = getElectronData(Z);
    const displayPeriod = period >= 8 ? period - 2 : period;
    const displayGroup = period >= 8 ? "f-block" : group;

    return `
      <div class="pt-inspector" style="--el-color:${meta.color}">
        <div class="pt-insp-left">
          <div class="pt-big-tile">
            <span class="pt-big-z">${Z}</span>
            <strong class="pt-big-sym">${sym}</strong>
            <span class="pt-big-mass">${mass}</span>
          </div>
          <div class="pt-insp-details">
            <span class="pt-cat-tag">${meta.label}</span>
            <h3>${name}</h3>
            <div class="pt-meta-row">
              <span><strong>Period:</strong> ${displayPeriod}</span>
              <span><strong>Group:</strong> ${displayGroup}</span>
              <span><strong>Phase:</strong> ${phase}</span>
            </div>
            <div class="pt-config">
              <span class="pt-config-lbl">Electron Configuration</span>
              <code>${config}</code>
            </div>
            <div class="pt-shells-text">Shells: ${shells.join(" • ")}</div>
          </div>
        </div>
        <div class="pt-bohr-wrap">
          <canvas id="bohrCanvas" width="150" height="150"></canvas>
        </div>
      </div>
    `;
  }

  function renderGrid() {
    const q = query.trim().toLowerCase();
    return ELEMENTS.map((el) => {
      const [Z, sym, name, mass, group, period, cat] = el;
      const meta = CAT_META[cat];
      const matchCat = filterCat === "all" || filterCat === cat;
      const matchQ = !q || name.toLowerCase().includes(q) || sym.toLowerCase().includes(q) || String(Z) === q;
      const dimmed = !(matchCat && matchQ);
      const active = Z === selectedZ;
      return `
        <button class="pt-cell ${dimmed ? "dimmed" : ""} ${active ? "active" : ""}"
                style="grid-column:${group}; grid-row:${period}; --el-color:${meta.color};"
                onclick="window.PeriodicLab.select(${Z})"
                title="${Z} — ${name} (${mass})">
          <span class="pt-z">${Z}</span>
          <span class="pt-sym">${sym}</span>
          <span class="pt-name">${name}</span>
        </button>`;
    }).join("") + `
      <div class="pt-marker" style="grid-column:3; grid-row:6;">57–71</div>
      <div class="pt-marker" style="grid-column:3; grid-row:7;">89–103</div>
    `;
  }

  function mount(container) {
    const current = ELEMENTS.find((e) => e[0] === selectedZ) || ELEMENTS[5];
    container.innerHTML = `
      <div class="subject-header animate-in">
        <div>
          <div class="hero-eyebrow" style="margin-bottom:4px;">Chemistry 1 • Atomic Structure</div>
          <h2>Interactive Periodic Table</h2>
          <p style="color:var(--subtext-0); font-size:13.5px;">Click any of the 118 elements to inspect its electron configuration and live Bohr shells</p>
        </div>
        <div style="display:flex; gap:10px; align-items:center;">
          <input id="ptSearch" type="text" placeholder="Search element (Fe, Oxygen, 26)..." value="${query}"
                 style="background:var(--bg-base); border:1px solid var(--surface-1); color:var(--text); padding:8px 12px; border-radius:10px; font-size:13px; width:240px; outline:none;" />
        </div>
      </div>

      <div id="ptInspectorWrap" class="animate-in">${renderInspector(current)}</div>

      <div class="pt-filters animate-in">
        <button class="tab-btn ${filterCat === "all" ? "active" : ""}" onclick="window.PeriodicLab.setFilter('all')">All (118)</button>
        ${Object.entries(CAT_META).map(([k, v]) => `
          <button class="pt-chip ${filterCat === k ? "active" : ""}" style="--el-color:${v.color}" onclick="window.PeriodicLab.setFilter('${k}')">
            <span class="pt-dot"></span>${v.label}
          </button>`).join("")}
      </div>

      <div class="pt-scroll animate-in">
        <div class="pt-grid" id="ptGrid">${renderGrid()}</div>
      </div>
    `;

    const input = document.getElementById("ptSearch");
    input.addEventListener("input", (e) => {
      query = e.target.value;
      document.getElementById("ptGrid").innerHTML = renderGrid();
    });

    if (bohrRaf) cancelAnimationFrame(bohrRaf);
    bohrRaf = requestAnimationFrame(() => drawBohr(selectedZ));
  }

  function unmount() {
    if (bohrRaf) {
      cancelAnimationFrame(bohrRaf);
      bohrRaf = null;
    }
  }

  window.PeriodicLab = {
    mount,
    unmount,
    select(Z) {
      selectedZ = Z;
      const el = ELEMENTS.find((e) => e[0] === Z);
      if (!el) return;
      const wrap = document.getElementById("ptInspectorWrap");
      if (wrap) wrap.innerHTML = renderInspector(el);
      const grid = document.getElementById("ptGrid");
      if (grid) grid.innerHTML = renderGrid();
      if (bohrRaf) cancelAnimationFrame(bohrRaf);
      bohrRaf = requestAnimationFrame(() => drawBohr(selectedZ));
    },
    setFilter(cat) {
      filterCat = cat;
      const el = document.getElementById("mainContent");
      if (el) mount(el);
    },
  };
})();
