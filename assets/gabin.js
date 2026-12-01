/* =========================================================================
   ES GABIN LUMER — data menu dinamis, ilustrasi, stok per varian & odometer
   Dipakai oleh index.html (beranda) dan pesan.html (form pemesanan).
   ========================================================================= */
(function (global) {
  const MENU_CACHE_KEY = "es_gabin_lumer_menu_cache_v1";

  // Palet warna & ikon otomatis dari kolom Tema_Warna di Google Sheets
  const PALET_TEMA_WARNA = {
    kuning:  { fill: "#F7B538", deep: "#D98512", tint: "#FFEFC9", ink: "#7A3F05", ikon: "mango" },
    mangga:  { fill: "#F7B538", deep: "#D98512", tint: "#FFEFC9", ink: "#7A3F05", ikon: "mango" },
    mango:   { fill: "#F7B538", deep: "#D98512", tint: "#FFEFC9", ink: "#7A3F05", ikon: "mango" },
    emas:    { fill: "#F7B538", deep: "#D98512", tint: "#FFEFC9", ink: "#7A3F05", ikon: "mango" },

    coklat:  { fill: "#F6F1EA", deep: "#3B2A24", tint: "#ECE5DE", ink: "#2E211C", ikon: "cookie", crumbs: true },
    cokelat: { fill: "#F6F1EA", deep: "#3B2A24", tint: "#ECE5DE", ink: "#2E211C", ikon: "cookie", crumbs: true },
    oreo:    { fill: "#F6F1EA", deep: "#3B2A24", tint: "#ECE5DE", ink: "#2E211C", ikon: "cookie", crumbs: true },
    cookies: { fill: "#F6F1EA", deep: "#3B2A24", tint: "#ECE5DE", ink: "#2E211C", ikon: "cookie", crumbs: true },
    choco:   { fill: "#C68B59", deep: "#4A2C2A", tint: "#F3E8E2", ink: "#2D1A18", ikon: "cookie" },

    hijau:   { fill: "#9DC265", deep: "#5F8A2A", tint: "#E6F1D3", ink: "#3D5C17", ikon: "leaf" },
    matcha:  { fill: "#9DC265", deep: "#5F8A2A", tint: "#E6F1D3", ink: "#3D5C17", ikon: "leaf" },
    greentea:{ fill: "#9DC265", deep: "#5F8A2A", tint: "#E6F1D3", ink: "#3D5C17", ikon: "leaf" },
    pandan:  { fill: "#6EE7B7", deep: "#047857", tint: "#D1FAE5", ink: "#064E3B", ikon: "leaf" },

    pink:       { fill: "#F38BA4", deep: "#D9506F", tint: "#FCE1E8", ink: "#8E1F3E", ikon: "berry" },
    strawberry: { fill: "#F38BA4", deep: "#D9506F", tint: "#FCE1E8", ink: "#8E1F3E", ikon: "berry" },
    stroberi:   { fill: "#F38BA4", deep: "#D9506F", tint: "#FCE1E8", ink: "#8E1F3E", ikon: "berry" },

    ungu:      { fill: "#C084FC", deep: "#7E22CE", tint: "#F3E8FF", ink: "#581C87", ikon: "berry" },
    taro:      { fill: "#C084FC", deep: "#7E22CE", tint: "#F3E8FF", ink: "#581C87", ikon: "spark" },
    blueberry: { fill: "#A78BFA", deep: "#5B21B6", tint: "#EDE9FE", ink: "#4C1D95", ikon: "berry" },

    biru:      { fill: "#60A5FA", deep: "#1D4ED8", tint: "#DBEAFE", ink: "#1E3A8A", ikon: "snow" },
    vanilla:   { fill: "#7DD3FC", deep: "#0369A1", tint: "#E0F2FE", ink: "#0C4A6E", ikon: "spark" },
    bubblegum: { fill: "#60A5FA", deep: "#1D4ED8", tint: "#DBEAFE", ink: "#1E3A8A", ikon: "spark" },

    oranye:  { fill: "#FB923C", deep: "#C2410C", tint: "#FFEDD5", ink: "#7C2D12", ikon: "mango" },
    jeruk:   { fill: "#FB923C", deep: "#C2410C", tint: "#FFEDD5", ink: "#7C2D12", ikon: "mango" },
    thaitea: { fill: "#FDBA74", deep: "#B45309", tint: "#FEF3C7", ink: "#78350F", ikon: "leaf" },
    caramel: { fill: "#F59E0B", deep: "#B45309", tint: "#FEF3C7", ink: "#78350F", ikon: "spark" },

    merah:     { fill: "#F87171", deep: "#B91C1C", tint: "#FEE2E2", ink: "#7F1D1D", ikon: "berry" },
    redvelvet: { fill: "#F87171", deep: "#B91C1C", tint: "#FEE2E2", ink: "#7F1D1D", ikon: "spark" }
  };

  function paletDariHex(hex) {
    const clean = String(hex || "").trim().replace(/^#/, "");
    if (!/^[0-9a-fA-F]{6}$/.test(clean)) return PALET_TEMA_WARNA.kuning;

    const r = parseInt(clean.slice(0, 2), 16) / 255;
    const g = parseInt(clean.slice(2, 4), 16) / 255;
    const b = parseInt(clean.slice(4, 6), 16) / 255;
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    let h = 0;
    let s = 0;
    const l = (max + min) / 2;

    if (max !== min) {
      const d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      switch (max) {
        case r: h = (g - b) / d + (g < b ? 6 : 0); break;
        case g: h = (b - r) / d + 2; break;
        case b: h = (r - g) / d + 4; break;
      }
      h *= 60;
    }

    const hue = Math.round(h);
    const sat = Math.round(Math.max(45, Math.min(90, s * 100)));
    return {
      fill: "#" + clean.toUpperCase(),
      deep: `hsl(${hue}, ${sat}%, 36%)`,
      tint: `hsl(${hue}, ${Math.min(95, sat + 10)}%, 92%)`,
      ink:  `hsl(${hue}, ${sat}%, 22%)`,
      ikon: "spark"
    };
  }

  function racikTemaVarian(warnaInput, idFallback = "", namaFallback = "") {
    const kunci = String(warnaInput || "").trim().toLowerCase().replace(/\s+/g, "");
    if (PALET_TEMA_WARNA[kunci]) return PALET_TEMA_WARNA[kunci];
    if (kunci.startsWith("#")) return paletDariHex(kunci);

    const gabungan = `${idFallback} ${namaFallback}`.toLowerCase().replace(/[^a-z0-9]/g, "");
    for (const [presetKey, palet] of Object.entries(PALET_TEMA_WARNA)) {
      if (gabungan.includes(presetKey)) return palet;
    }
    return PALET_TEMA_WARNA.kuning;
  }

  function buatLabelChipPendek(pendek, id) {
    const teks = String(pendek || id || "").trim();
    if (/cookies/i.test(teks)) return "Oreo";
    if (/strawberry/i.test(teks)) return "Berry";
    if (/mango|mangga/i.test(teks)) return "Mango";
    if (/matcha/i.test(teks)) return "Matcha";
    const kataPertama = teks.split(/\s+/)[0] || teks;
    return kataPertama.length > 10 ? kataPertama.slice(0, 9) + "…" : kataPertama;
  }

  function normalisasiMenuItem(raw) {
    const id = String(raw.id || "").trim();
    const nama = String(raw.nama || raw.pendek || id);
    const pendek = String(raw.pendek || raw.nama || id);
    const tema = racikTemaVarian(raw.warna, id, nama);

    const fill = raw.fill || tema.fill;
    const deep = raw.deep || tema.deep;
    const tint = raw.tint || raw.soft || tema.tint;
    const ink  = raw.ink  || tema.ink;
    const tagTeks = String(raw.tag || raw.badge || "Favorit");
    const badgeTeks = String(raw.badge || raw.tag || "Favorit");
    const hasCrumbs = typeof raw.remahan === "boolean"
      ? raw.remahan
      : typeof raw.crumbs === "boolean"
      ? raw.crumbs
      : Boolean(tema.crumbs || /cookies|oreo/i.test(`${id} ${nama}`));

    return {
      id,
      nama,
      pendek,
      chip: String(raw.chip || buatLabelChipPendek(pendek, id)),
      deskripsi: String(raw.deskripsi || "Isian fla es krim dingin yang lembut, manis, dan lumer di mulut."),
      harga: Number(raw.harga) > 0 ? Number(raw.harga) : 10000,
      stok: typeof raw.stok === "number" && !isNaN(raw.stok) ? Math.max(0, raw.stok) : null,
      tag: tagTeks,
      badge: badgeTeks,
      ikon: String(raw.ikon || tema.ikon || "spark"),
      fill,
      deep,
      tint,
      soft: tint,
      ink,
      crumbs: hasCrumbs
    };
  }

  const DEFAULT_MENU = [
    {
      id: "mangga",
      nama: "Es Gabin Milky Mango",
      pendek: "Milky Mango",
      chip: "Mango",
      deskripsi: "Lembutnya isian mangga dingin yang manis dan segar. Sekali gigit, langsung bikin nagih!",
      harga: 10000,
      stok: null,
      tag: "Segar",
      badge: "Segar Tropis",
      ikon: "mango",
      fill: "#F7B538",
      deep: "#D98512",
      tint: "#FFEFC9",
      soft: "#FFEFC9",
      ink: "#7A3F05",
      crumbs: false
    },
    {
      id: "Cookies&Cream",
      nama: "Es Gabin Cookies & Cream",
      pendek: "Cookies & Cream",
      chip: "Oreo",
      deskripsi: "Isian krim susu dingin dan remahan biskuit cokelat hitam yang manis serta gurih.",
      harga: 10000,
      stok: null,
      tag: "Terlaris",
      badge: "Best Seller",
      ikon: "cookie",
      fill: "#F6F1EA",
      deep: "#3B2A24",
      tint: "#ECE5DE",
      soft: "#ECE5DE",
      ink: "#2E211C",
      crumbs: true
    },
    {
      id: "matcha",
      nama: "Es Gabin Matcha Greentea",
      pendek: "Matcha Greentea",
      chip: "Matcha",
      deskripsi: "Rasa matcha wangi dipadu susu dingin yang lembut dan manisnya pas.",
      harga: 10000,
      stok: null,
      tag: "Favorit",
      badge: "Favorit Matcha",
      ikon: "leaf",
      fill: "#9DC265",
      deep: "#5F8A2A",
      tint: "#E6F1D3",
      soft: "#E6F1D3",
      ink: "#3D5C17",
      crumbs: false
    },
    {
      id: "Strawberry",
      nama: "Es Gabin Strawberry",
      pendek: "Strawberry",
      chip: "Berry",
      deskripsi: "Isian fla stroberi dingin yang lembut, manis, dan menyegarkan.",
      harga: 10000,
      stok: null,
      tag: "Manis Segar",
      badge: "Manis Segar",
      ikon: "berry",
      fill: "#F38BA4",
      deep: "#D9506F",
      tint: "#FCE1E8",
      soft: "#FCE1E8",
      ink: "#8E1F3E",
      crumbs: false
    }
  ];

  function muatCacheMenuAwal() {
    try {
      const raw = localStorage.getItem(MENU_CACHE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed) || parsed.length === 0) return null;
      return parsed
        .filter((item) => item && item.id)
        .map((item) => ({ ...normalisasiMenuItem(item), stok: null }));
    } catch (e) {
      return null;
    }
  }

  function simpanCacheMenuGabungan(menuArr) {
    try {
      if (!Array.isArray(menuArr) || menuArr.length === 0) return;
      const payload = menuArr.map((m) => ({
        id: m.id,
        nama: m.nama,
        pendek: m.pendek,
        chip: m.chip,
        deskripsi: m.deskripsi,
        harga: m.harga,
        tag: m.tag,
        badge: m.badge,
        ikon: m.ikon,
        fill: m.fill,
        deep: m.deep,
        tint: m.tint,
        soft: m.tint,
        ink: m.ink,
        crumbs: m.crumbs
      }));
      localStorage.setItem(MENU_CACHE_KEY, JSON.stringify(payload));
    } catch (e) {}
  }

  // Referensi array tunggal yang dimutasi in-place saat Sheets memperbarui menu
  const MENU = muatCacheMenuAwal() || DEFAULT_MENU.map((m) => ({ ...m }));

  // Ilustrasi gabin isi fla lumer
  function svg(opts = {}) {
    const { label = "Ilustrasi Es Gabin Lumer", drip = true, sparkle = true, cls = "" } = opts;

    let holes = "";
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 7; c++) {
        holes += `<circle cx="${(36 + c * 21.3).toFixed(1)}" cy="${52 + r * 12}" r="2.6"/>`;
      }
    }

    const drips = [[44, 16], [71, 26], [100, 12], [127, 24], [156, 18]]
      .map(([x, h], i) =>
        `<path class="drip" style="animation-delay:${(i * 0.37).toFixed(2)}s" d="M${x - 6} 116h12v${h}a6 6 0 0 1-12 0z"/>`
      ).join("");

    const crumbs = [[38, 104], [58, 110], [82, 103], [104, 111], [124, 104], [146, 110], [164, 103], [70, 116], [136, 116]]
      .map(([x, y], i) =>
        `<rect x="${x}" y="${y}" width="${i % 2 ? 5 : 6}" height="4" rx="1.3" transform="rotate(${(i * 23) % 50 - 25} ${x} ${y})"/>`
      ).join("");

    const sparks = sparkle
      ? `<g class="g-spark" fill="#fff">
          <path class="spark s1" d="M170 18c.6 4.6 2.4 7.4 10 10-7.6 2.6-9.4 5.4-10 10-.6-4.6-2.4-7.4-10-10 7.6-2.6 9.4-5.4 10-10z"/>
          <path class="spark s2" d="M22 14c.4 3 1.6 4.8 6.5 6.5-4.9 1.7-6.1 3.5-6.5 6.5-.4-3-1.6-4.8-6.5-6.5 4.9-1.7 6.1-3.5 6.5-6.5z"/>
        </g>`
      : "";

    return `<svg class="gabin ${cls}" viewBox="0 0 200 180" role="img" aria-label="${label}">
      <ellipse cx="100" cy="166" rx="82" ry="8" fill="#2A1C16" opacity=".13"/>
      <rect x="18" y="122" width="164" height="32" rx="9" fill="#BF7226"/>
      <rect x="18" y="122" width="164" height="9" rx="4.5" fill="#D58A36"/>
      <g class="g-fill">${drip ? drips : ""}<rect x="20" y="96" width="160" height="28" rx="10"/></g>
      <rect x="26" y="99" width="148" height="5" rx="2.5" fill="#fff" opacity=".32"/>
      <g class="g-crumb">${crumbs}</g>
      <rect x="18" y="74" width="164" height="28" rx="9" fill="#C77B2C"/>
      <rect x="18" y="38" width="164" height="50" rx="12" fill="#EDB463"/>
      <rect x="18" y="38" width="164" height="50" rx="12" fill="none" stroke="#F7CB86" stroke-width="2" opacity=".8"/>
      <g fill="#B5671E" opacity=".55">${holes}</g>
      <path d="M32 45h58" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".38"/>
      ${sparks}
    </svg>`;
  }

  const ICONS = {
    mango: '<path fill="currentColor" d="M6.5 8.5C9 5 15.5 4.5 18.6 8.2c2.6 3.1 1.6 9.3-3.4 11.3-4.4 1.8-9.6-.4-10.8-4.4-.7-2.3.4-4.7 2.1-6.6z"/><path fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" d="M12.5 6.5c.2-1.8 1.2-3.2 3-4"/><path fill="currentColor" opacity=".55" d="M14.8 3.1c2.4-.6 4.6.3 5.6 2-2.3.8-4.4.3-5.6-2z"/>',
    cookie: '<circle cx="12" cy="12" r="9" fill="currentColor"/><g fill="#fff" opacity=".85"><circle cx="9" cy="9" r="1.4"/><circle cx="14.5" cy="8.5" r="1.1"/><circle cx="15" cy="14" r="1.5"/><circle cx="9.5" cy="15" r="1.1"/><circle cx="12" cy="12" r=".9"/></g>',
    leaf: '<path fill="currentColor" d="M4 20c0-9.4 6.2-16 16-16 0 9.6-6.4 16-16 16z"/><path fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="1.6" stroke-linecap="round" d="M5.5 18.5 15 9"/>',
    berry: '<path fill="currentColor" d="M12 7.5c4.4 0 7.5 2 7.5 5.2 0 4.6-4.4 8.8-7.5 8.8s-7.5-4.2-7.5-8.8c0-3.2 3.1-5.2 7.5-5.2z"/><path fill="#5E8C2E" d="M12 8.6 9 4.8l2 .6L12 3l1 2.4 2-.6z"/><g fill="#fff" opacity=".85"><circle cx="9.5" cy="12" r=".8"/><circle cx="14.5" cy="12" r=".8"/><circle cx="12" cy="15" r=".8"/><circle cx="9.8" cy="17.4" r=".7"/><circle cx="14.2" cy="17.4" r=".7"/></g>',
    snow: '<g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2.5v19M3.8 7.25l16.4 9.5M3.8 16.75l16.4-9.5"/><path d="m9.5 4 2.5 2 2.5-2M9.5 20l2.5-2 2.5 2M4.2 10.6l3.1-.9-.8-3.1M19.8 13.4l-3.1.9.8 3.1M4.2 13.4l3.1.9-.8 3.1M19.8 10.6l-3.1-.9.8-3.1"/></g>',
    arrow: '<path fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" d="M5 12h14M13 6l6 6-6 6"/>',
    arrowLeft: '<path fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" d="M19 12H5M11 6l-6 6 6 6"/>',
    check: '<path fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" d="m5 12.5 4.5 4.5L19 7.5"/>',
    cart: '<g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 4h2.2l2.3 11.2a1.5 1.5 0 0 0 1.5 1.2h8.6a1.5 1.5 0 0 0 1.5-1.1L21 8H6.2"/><circle cx="10" cy="20" r="1.3"/><circle cx="17" cy="20" r="1.3"/></g>',
    chat: '<path fill="currentColor" d="M12 2.8a9.2 9.2 0 0 0-7.9 13.9L3 21l4.4-1.1A9.2 9.2 0 1 0 12 2.8zm4.6 12.6c-.2.6-1.2 1.2-1.7 1.2-.4.1-1 .1-1.6-.1-.4-.1-.9-.3-1.5-.6-2.6-1.1-4.3-3.8-4.4-4-.1-.2-1-1.4-1-2.7s.7-1.9.9-2.2c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.8 2c.1.1.1.3 0 .5l-.3.5-.4.4c-.1.1-.3.3-.1.6.2.3.7 1.2 1.6 1.9 1.1 1 2 1.3 2.3 1.4.3.1.4.1.6-.1l.8-1c.2-.3.4-.2.6-.1l1.9.9c.3.1.5.2.5.3.1.1.1.6-.1 1.2z"/>',
    cash: '<g fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"><rect x="2.5" y="6" width="19" height="12" rx="2.5"/><circle cx="12" cy="12" r="2.6"/><path d="M6 9.5v5M18 9.5v5" stroke-linecap="round"/></g>',
    qr: '<g fill="currentColor" fill-rule="evenodd"><path d="M3 3h7v7H3zm2 2v3h3V5zM14 3h7v7h-7zm2 2v3h3V5zM3 14h7v7H3zm2 2v3h3v-3z"/><path d="M14 14h3v3h-3zM18 17h3v4h-4v-2h1zM14 18h2v3h-2z"/></g>',
    wallet: '<g fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"><path d="M4 7.5A2.5 2.5 0 0 1 6.5 5H18v3"/><rect x="3.5" y="7.5" width="17" height="12" rx="2.5"/><path d="M16 13.5h2" stroke-linecap="round"/></g>',
    user: '<g fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><circle cx="12" cy="8" r="3.6"/><path d="M4.5 20c1.2-3.6 4-5.4 7.5-5.4s6.3 1.8 7.5 5.4"/></g>',
    pin: '<g fill="none" stroke="currentColor" stroke-width="1.9"><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z" stroke-linejoin="round"/><circle cx="12" cy="9.5" r="2.5"/></g>',
    users: '<g fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><circle cx="9" cy="8.5" r="3.2"/><path d="M3 19.5c.9-3 3.2-4.6 6-4.6s5.1 1.6 6 4.6"/><path d="M15.5 5.6a3.2 3.2 0 0 1 0 5.8M17.5 15.2c1.7.6 2.9 2 3.5 4.3"/></g>',
    note: '<g fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M14 3.5H7A2.5 2.5 0 0 0 4.5 6v12A2.5 2.5 0 0 0 7 20.5h10a2.5 2.5 0 0 0 2.5-2.5V9z"/><path d="M14 3.5V9h5.5M8.5 13h7M8.5 16.5h4.5"/></g>',
    coins: '<g fill="none" stroke="currentColor" stroke-width="1.9"><ellipse cx="12" cy="7" rx="7" ry="3"/><path d="M5 7v5c0 1.7 3.1 3 7 3s7-1.3 7-3V7M5 12v5c0 1.7 3.1 3 7 3s7-1.3 7-3v-5"/></g>',
    layers: '<g fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"><path d="m12 3 9 4.5-9 4.5-9-4.5z"/><path d="m3 12 9 4.5 9-4.5M3 16.5 12 21l9-4.5"/></g>',
    send: '<path fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" d="M21 3 10 14M21 3l-7 18-4-7-7-4z"/>',
    spark: '<path fill="currentColor" d="M12 2c.6 4.6 2.4 7.4 10 10-7.6 2.6-9.4 5.4-10 10-.6-4.6-2.4-7.4-10-10 7.6-2.6 9.4-5.4 10-10z"/>',
    clock: '<g fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></g>'
  };

  function icon(name, cls = "") {
    return `<svg class="ico ${cls}" viewBox="0 0 24 24" aria-hidden="true">${ICONS[name] || ""}</svg>`;
  }

  function vars(f) {
    return `--g-fill:${f.fill};--g-ink:${f.ink};--g-crumb:${f.crumbs ? 1 : 0};--tint:${f.tint};--deep:${f.deep};--ink:${f.ink}`;
  }

  function applyVars(el, f) {
    if (!el || !f) return;
    el.style.setProperty("--g-fill", f.fill);
    el.style.setProperty("--g-ink", f.ink);
    el.style.setProperty("--g-crumb", f.crumbs ? 1 : 0);
    el.style.setProperty("--tint", f.tint);
    el.style.setProperty("--deep", f.deep);
    el.style.setProperty("--ink", f.ink);
  }

  function rupiah(n) {
    return "Rp" + Math.round(n).toLocaleString("id-ID");
  }

  // =========================================================================
  // ANIMASI ANGKA BERPUTAR (VERTICAL ODOMETER DRUM ROLL)
  // =========================================================================
  function rollOdometerText(el, targetText, { suffix = "", animate = true } = {}) {
    if (!el) return;
    const prevText = el.dataset.odoText || "";
    el.dataset.odoText = targetText;

    if (el._odoTimer) {
      clearTimeout(el._odoTimer);
      el._odoTimer = null;
    }

    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!animate || reduced || !prevText || prevText === targetText) {
      el.innerHTML = `${targetText}${suffix}`;
      return;
    }

    const chars = Array.from(targetText);
    const prevChars = Array.from(prevText);
    const lenDiff = chars.length - prevChars.length;
    let hasRolling = false;

    const htmlParts = chars.map((ch, idx) => {
      if (!/[0-9]/.test(ch)) {
        const safeCh = ch === " " ? "&nbsp;" : ch;
        return `<span class="odo-static">${safeCh}</span>`;
      }

      const targetNum = Number(ch);
      const prevIdx = idx - lenDiff;
      const prevCh = prevIdx >= 0 && prevIdx < prevChars.length ? prevChars[prevIdx] : "0";
      const startNum = /[0-9]/.test(prevCh) ? Number(prevCh) : 0;

      if (startNum === targetNum) {
        return `<span class="odo-static">${targetNum}</span>`;
      }

      hasRolling = true;
      const steps = [];
      const totalSteps = 7;
      for (let s = 0; s < totalSteps; s++) {
        if (s === 0) {
          steps.push(startNum);
        } else if (s === totalSteps - 1) {
          steps.push(targetNum);
        } else {
          steps.push((startNum + s) % 10);
        }
      }

      const spans = steps.map((d) => `<span>${d}</span>`).join("");
      const delayMs = Math.min(idx * 22, 130);
      return `<span class="odo-digit-slot"><span class="odo-reel" data-steps="${steps.length}" style="transition-delay:${delayMs}ms">${spans}</span></span>`;
    });

    if (!hasRolling) {
      el.innerHTML = `${targetText}${suffix}`;
      return;
    }

    el.innerHTML = `<span class="odo-wrap">${htmlParts.join("")}</span>${suffix}`;

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        el.querySelectorAll(".odo-reel").forEach((reel) => {
          const count = Number(reel.dataset.steps || 1);
          reel.style.transform = `translate3d(0, -${(count - 1) * 1.18}em, 0)`;
        });
      });
    });

    el._odoTimer = setTimeout(() => {
      el.innerHTML = `${targetText}${suffix}`;
      el._odoTimer = null;
    }, 680);
  }

  function countTo(el, to, { duration = 520, format = rupiah } = {}) {
    const from = Number(el.dataset.val || 0);
    el.dataset.val = to;
    if (from === to || matchMedia("(prefers-reduced-motion: reduce)").matches) {
      el.textContent = format(to);
      return;
    }
    const start = performance.now();
    const tick = (now) => {
      const t = Math.min(1, (now - start) / duration);
      const e = 1 - Math.pow(1 - t, 3);
      el.textContent = format(from + (to - from) * e);
      if (t < 1 && Number(el.dataset.val) === to) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  function snow(container, count = 16) {
    if (!container || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    for (let i = 0; i < count; i++) {
      const f = document.createElement("span");
      const big = Math.random() < 0.28;
      f.className = big ? "flake flake-icon" : "flake";
      if (big) f.innerHTML = icon("snow");
      const size = big ? 12 + Math.random() * 10 : 4 + Math.random() * 6;
      f.style.width = f.style.height = size + "px";
      f.style.left = Math.random() * 100 + "%";
      f.style.setProperty("--sway", (Math.random() * 80 - 40).toFixed(0) + "px");
      f.style.animationDuration = (9 + Math.random() * 10).toFixed(1) + "s";
      f.style.animationDelay = (-Math.random() * 18).toFixed(1) + "s";
      f.style.opacity = (0.45 + Math.random() * 0.5).toFixed(2);
      container.appendChild(f);
    }
  }

  // =========================================================================
  // PERCIKAN REMAHAN GABIN & TETESAN FLA DENGAN FISIKA GRAVITASI
  // =========================================================================
  function burstCrumbs(originX, originY, flavorObj = null, count = 14) {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const x0 = originX || window.innerWidth / 2;
    const y0 = originY || window.innerHeight / 2;
    const fillHex = (flavorObj && flavorObj.fill) || "#F7B538";
    const isOreo = Boolean(flavorObj && (flavorObj.crumbs || flavorObj.id === "Cookies&Cream"));

    for (let i = 0; i < count; i++) {
      const el = document.createElement("span");
      const jenis = i % 3;
      if (jenis === 0) {
        el.className = "gabin-burst-piece gabin-burst-crumb" + (isOreo && i % 2 === 0 ? " is-oreo" : "");
      } else if (jenis === 1) {
        el.className = "gabin-burst-piece gabin-burst-drip";
        el.style.setProperty("--burst-color", fillHex);
      } else {
        el.className = "gabin-burst-piece gabin-burst-ice";
      }

      document.body.appendChild(el);

      const angle = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 1.45;
      const speed = 130 + Math.random() * 190;
      const vx = Math.cos(angle) * speed;
      const vy = Math.sin(angle) * speed - 40;
      const gravity = 560;
      const rotSpeed = (Math.random() - 0.5) * 720;
      const scaleStart = 0.75 + Math.random() * 0.55;
      const duration = 680 + Math.random() * 240;
      const startTime = performance.now();

      function animateParticle(now) {
        const dt = (now - startTime) / 1000;
        const progress = (now - startTime) / duration;
        if (progress >= 1) {
          el.remove();
          return;
        }
        const px = x0 + vx * dt;
        const py = y0 + vy * dt + 0.5 * gravity * dt * dt;
        const rot = rotSpeed * dt;
        const opacity = progress > 0.65 ? 1 - (progress - 0.65) / 0.35 : 1;
        const scale = scaleStart * (1 - progress * 0.25);

        el.style.transform = `translate3d(${px.toFixed(1)}px, ${py.toFixed(1)}px, 0) rotate(${rot.toFixed(0)}deg) scale(${scale.toFixed(2)})`;
        el.style.opacity = opacity.toFixed(2);
        requestAnimationFrame(animateParticle);
      }

      requestAnimationFrame(animateParticle);
    }
  }

  function reveal(selector = ".reveal") {
    const els = document.querySelectorAll(selector);
    if (!("IntersectionObserver" in window)) {
      els.forEach((el) => el.classList.add("in"));
      return;
    }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("in");
          entry.target.dispatchEvent(new CustomEvent("revealed"));
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.14, rootMargin: "0px 0px -40px 0px" });
    els.forEach((el) => io.observe(el));
  }

  global.GABIN = {
    MENU,
    normalisasiMenuItem,
    simpanCacheMenuGabungan,
    svg,
    icon,
    vars,
    applyVars,
    rupiah,
    rollOdometerText,
    countTo,
    snow,
    reveal,
    burstCrumbs,
    poState: { isOpen: true, maxKuota: 50, totalTerpesan: 0, sisaKuota: 50 }
  };
})(window);

// ==========================================================================
// SINKRONISASI REAL-TIME MENU, HARGA, STOK & JADWAL HARI DARI GOOGLE SHEETS
// ==========================================================================
(function initDynamicPOIndex() {
  const GOOGLE_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbwHQky25V78_AR-aWdyztt9Qtl-JXPv_j5nVtxx0reMJRu-i_UdX1jxZczZyyskRn40/exec";
  const WA_ADMIN = "62895321941934";

  const ALIAS_VARIAN = {
    mangga: ["mangga", "mango", "milkymango", "milky_mango", "stokmango", "stokmangga"],
    "Cookies&Cream": ["cookies&cream", "cookiesandcream", "cookies", "oreo", "cookies_cream", "stokoreo", "stokcookies"],
    matcha: ["matcha", "greentea", "matchagreentea", "green_tea", "stokmatcha"],
    Strawberry: ["strawberry", "stroberi", "berry", "stokstrawberry", "stokstroberi"]
  };

  function ekstrakHargaVarian(hargaRasaObj, itemId) {
    if (!hargaRasaObj || typeof hargaRasaObj !== "object") return null;
    const kandidat = ALIAS_VARIAN[itemId] || [itemId.toLowerCase()];
    for (const [k, v] of Object.entries(hargaRasaObj)) {
      const normKey = String(k).toLowerCase().replace(/\s+/g, "");
      if (kandidat.includes(normKey)) {
        const angkaBersih = Number(String(v).replace(/[^0-9]/g, ""));
        if (!isNaN(angkaBersih) && angkaBersih > 0) {
          return angkaBersih < 100 ? angkaBersih * 1000 : angkaBersih;
        }
      }
    }
    return null;
  }

  function ekstrakStokVarian(dataObj, itemId) {
    if (!dataObj || typeof dataObj !== "object") return null;
    const kandidat = ALIAS_VARIAN[itemId] || [itemId.toLowerCase()];
    const sumber = (dataObj.stokRasa && typeof dataObj.stokRasa === "object")
      ? dataObj.stokRasa
      : dataObj;

    for (const [k, v] of Object.entries(sumber)) {
      const normKey = String(k).toLowerCase().replace(/\s+/g, "");
      if (kandidat.includes(normKey) && v !== "" && v !== null && v !== undefined) {
        const parsed = Number(String(v).replace(/[^0-9-]/g, ""));
        if (!isNaN(parsed)) {
          return Math.max(0, parsed);
        }
      }
    }
    return null;
  }

  function injectDynamicStyles() {
    if (document.getElementById("gabin-dynamic-po-style")) return;
    const style = document.createElement("style");
    style.id = "gabin-dynamic-po-style";
    style.textContent = `
      @keyframes gabinRadarPing {
        0% { transform: scale(1); opacity: 0.75; }
        75%, 100% { transform: scale(2.4); opacity: 0; }
      }
      @keyframes gabinShimmer {
        0% { transform: translateX(-150%) skewX(-20deg); }
        100% { transform: translateX(280%) skewX(-20deg); }
      }
      @keyframes gabinFloatIn {
        from { opacity: 0; transform: translateY(20px) scale(0.96); }
        to { opacity: 1; transform: translateY(0) scale(1); }
      }
      @keyframes gabinPriceFlash {
        0% { transform: scale(1); }
        40% { transform: scale(1.12); color: #0284C7; }
        100% { transform: scale(1); }
      }

      .gabin-price-updated {
        display: inline-block;
        animation: gabinPriceFlash 0.65s cubic-bezier(0.34, 1.56, 0.64, 1);
      }

      .gabin-po-badge-enhanced {
        transition: background-color 0.4s ease, border-color 0.4s ease, color 0.4s ease !important;
        position: relative;
        overflow: hidden;
      }
      .gabin-po-badge-enhanced::after {
        content: "";
        position: absolute;
        top: 0; left: 0;
        width: 40%; height: 100%;
        background: linear-gradient(90deg, transparent, rgba(255,255,255,0.55), transparent);
        animation: gabinShimmer 3.5s infinite;
        pointer-events: none;
      }

      .gabin-live-dot {
        display: inline-block;
        width: 9px;
        height: 9px;
        border-radius: 50%;
        background-color: #16A34A;
        position: relative;
        margin-right: 7px;
        vertical-align: middle;
        flex-shrink: 0;
      }
      .gabin-live-dot::before {
        content: "";
        position: absolute;
        inset: 0;
        border-radius: 50%;
        background-color: inherit;
        animation: gabinRadarPing 1.8s cubic-bezier(0, 0, 0.2, 1) infinite;
      }
      .gabin-live-dot.is-closed {
        background-color: #DC2626;
      }
      .gabin-live-dot.is-closed::before {
        animation: none;
      }

      .gabin-closed-hero-card {
        margin-top: 22px;
        background: linear-gradient(135deg, rgba(255, 255, 255, 0.96) 0%, rgba(254, 242, 242, 0.97) 100%);
        border: 1.5px solid #FECACA;
        border-radius: 22px;
        padding: 16px 18px;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 14px;
        flex-wrap: wrap;
        max-width: 540px;
        box-shadow: 0 18px 36px -18px rgba(220, 38, 38, 0.35);
        backdrop-filter: blur(10px);
        animation: gabinFloatIn 0.4s cubic-bezier(0.22, 1, 0.36, 1);
      }
      .gabin-closed-hero-left {
        display: flex;
        align-items: center;
        gap: 12px;
        flex: 1;
        min-width: 220px;
        text-align: left;
      }
      .gabin-closed-lock-icon {
        width: 44px;
        height: 44px;
        border-radius: 14px;
        background: linear-gradient(135deg, #EF4444, #B91C1C);
        color: #FFFFFF;
        display: flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
        box-shadow: 0 8px 16px rgba(220, 38, 38, 0.28);
      }
      .gabin-closed-hero-left strong {
        display: block;
        font-size: 14.5px;
        font-weight: 800;
        color: #991B1B;
        margin-bottom: 2px;
      }
      .gabin-closed-hero-left span {
        display: block;
        font-size: 12.5px;
        color: #7F1D1D;
        line-height: 1.45;
      }
      .gabin-closed-wa-btn {
        background: #291D18;
        color: #FFFFFF !important;
        text-decoration: none;
        font-size: 12px;
        font-weight: 800;
        padding: 10px 14px;
        border-radius: 12px;
        white-space: nowrap;
        transition: transform 0.2s ease, background-color 0.2s ease;
      }
      .gabin-closed-wa-btn:hover {
        background: #16A34A;
        transform: translateY(-2px);
      }
      @media (max-width: 920px) {
        .gabin-closed-hero-card {
          margin-left: auto;
          margin-right: auto;
        }
      }

      .gabin-floating-po {
        position: fixed;
        bottom: 18px;
        right: 18px;
        z-index: 9990;
        background: rgba(255, 253, 248, 0.94);
        backdrop-filter: blur(14px);
        -webkit-backdrop-filter: blur(14px);
        border: 1.5px solid #BAE6FD;
        border-radius: 18px;
        padding: 12px 15px;
        box-shadow: 0 14px 32px rgba(41, 29, 24, 0.14);
        font-family: "Plus Jakarta Sans", sans-serif;
        color: #291D18;
        max-width: 315px;
        animation: gabinFloatIn 0.5s cubic-bezier(0.22, 1, 0.36, 1);
        transition: border-color 0.4s ease, background-color 0.4s ease;
      }
      .gabin-floating-po.is-closed {
        border-color: #FCA5A5;
        background: linear-gradient(145deg, rgba(255, 255, 255, 0.96), rgba(254, 242, 242, 0.96));
      }
      .gabin-fpo-top {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        font-size: 12px;
        font-weight: 800;
        margin-bottom: 6px;
      }
      .gabin-fpo-bar {
        width: 100%;
        height: 6px;
        background: #EFE6DD;
        border-radius: 99px;
        overflow: hidden;
        margin-bottom: 7px;
      }
      .gabin-fpo-fill {
        height: 100%;
        background: linear-gradient(90deg, #0284C7, #38BDF8);
        border-radius: 99px;
        transition: width 0.7s cubic-bezier(0.22, 1, 0.36, 1);
      }
      .gabin-floating-po.is-closed .gabin-fpo-fill {
        background: linear-gradient(90deg, #EF4444, #B91C1C);
      }
      .gabin-fpo-bottom {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        font-size: 11px;
        color: #6B5E57;
        font-weight: 600;
      }
      .gabin-fpo-cta {
        background: #0284C7;
        color: #FFFFFF !important;
        text-decoration: none;
        padding: 5px 11px;
        border-radius: 9px;
        font-weight: 800;
        font-size: 11px;
        white-space: nowrap;
        transition: transform 0.15s, background-color 0.2s;
      }
      .gabin-fpo-cta:hover {
        transform: scale(1.04);
      }
      .gabin-floating-po.is-closed .gabin-fpo-cta {
        background: #DC2626;
      }
      @media (max-width: 480px) {
        .gabin-floating-po {
          left: 14px;
          right: 14px;
          bottom: 14px;
          max-width: none;
        }
      }
    `;
    document.head.appendChild(style);
  }

  function formatRingkasRb(angka) {
    return angka % 1000 === 0 ? `${angka / 1000}rb` : window.GABIN.rupiah(angka);
  }

  function perbaruiSemuaHargaDanStokBeranda(animasiFlash = false, daftarMenuBerubah = false) {
    if (!window.GABIN || !Array.isArray(window.GABIN.MENU) || window.GABIN.MENU.length === 0) return;
    const MENU = window.GABIN.MENU;
    const rupiah = window.GABIN.rupiah;
    const icon = window.GABIN.icon;
    const rollOdometerText = window.GABIN.rollOdometerText;
    const isPoOpen = window.GABIN.poState ? window.GABIN.poState.isOpen : true;

    const daftarHarga = MENU.map((m) => Number(m.harga) || 10000);
    const hargaMin = Math.min(...daftarHarga);
    const hargaMax = Math.max(...daftarHarga);
    const semuaHargaSama = hargaMin === hargaMax;

    // 1. Perbarui teks tombol hero "Lihat X Varian Rasa"
    const heroMenuBtn = document.querySelector('.hero-cta a[href="#menu"]');
    if (heroMenuBtn) {
      heroMenuBtn.textContent = `Lihat ${MENU.length} Varian Rasa`;
    }

    // 2. Jika jumlah/daftar varian berubah dan helper chip tersedia, render ulang chips & dots
    if (daftarMenuBerubah) {
      if (typeof window.renderHeroChipsBeranda === "function") {
        window.renderHeroChipsBeranda();
      }
      const dots = document.getElementById("menuDots");
      if (dots) {
        dots.innerHTML = MENU.map((_, i) => `<span class="${i === 0 ? "on" : ""}"></span>`).join("");
      }
      if (typeof window.renderSwatchesLapisan === "function") {
        window.renderSwatchesLapisan();
      }
    }

    const chipAktif = document.querySelector("#flavorChips .chip.on");
    const idxAktif = chipAktif ? Math.min(MENU.length - 1, Number(chipAktif.dataset.i) || 0) : 0;
    const rasaAktif = MENU[idxAktif] || MENU[0];

    const previewLabel = document.getElementById("previewPriceLabel");
    const previewPrice = document.getElementById("previewPriceVal");
    if (previewLabel) {
      previewLabel.textContent = semuaHargaSama ? "Harga Semua Rasa" : `Harga ${rasaAktif.pendek}`;
    }
    if (previewPrice && rasaAktif) {
      rollOdometerText(previewPrice, rupiah(rasaAktif.harga), {
        suffix: " <span>/ pcs</span>",
        animate: animasiFlash
      });
    }

    if (typeof window.updatePreviewStockUI === "function" && rasaAktif) {
      window.updatePreviewStockUI(rasaAktif);
    }

    const rotorTextPath = document.getElementById("rotorTextPath");
    if (rotorTextPath && rasaAktif) {
      const segmen = `${rasaAktif.pendek.toUpperCase()} • ${rupiah(rasaAktif.harga).toUpperCase()} / PCS ✱ FRESH DIBUAT TIAP HARI ✱ `;
      rotorTextPath.textContent = segmen + segmen;
    }

    if (typeof window.renderMenuBeranda === "function") {
      window.renderMenuBeranda(animasiFlash);
    }

    // Pastikan badge stok di kartu & preview tidak tampil saat toko ditutup
    document.querySelectorAll(".m-stock-pill").forEach((pill) => {
      pill.style.display = isPoOpen ? "" : "none";
    });
    const previewStockPill = document.getElementById("previewStockPill");
    if (previewStockPill && !isPoOpen) {
      previewStockPill.textContent = "";
      previewStockPill.classList.remove("is-low", "is-out");
    }

    const leadWrap = document.getElementById("heroLeadPriceWrap");
    if (leadWrap) {
      leadWrap.innerHTML = semuaHargaSama
        ? `cuma <strong id="heroLeadPrice">${rupiah(hargaMin)}</strong>`
        : `harga mulai <strong id="heroLeadPrice">${rupiah(hargaMin)}</strong>`;
    }

    // 3. Perbarui kedua pita berjalan (nama varian & rentang harga)
    const flavorBandTrack = document.querySelector(".band-b .band-track");
    if (flavorBandTrack) {
      const itemsRasa = MENU.map((m) => m.pendek);
      const snowIco = icon("snow");
      const setRasa = itemsRasa.map((t, i) => `<span class="${i % 2 ? "o" : ""}">${t}</span>${snowIco}`).join("");
      const halfRasa = setRasa.repeat(Math.max(2, Math.ceil(12 / itemsRasa.length)));
      flavorBandTrack.innerHTML = halfRasa + halfRasa;
    }

    const marqueeTrack = document.getElementById("priceMarqueeTrack");
    if (marqueeTrack) {
      const labelHargaPita = semuaHargaSama
        ? `${rupiah(hargaMin)} / pcs`
        : `${rupiah(hargaMin)} – ${rupiah(hargaMax)} / pcs`;
      const items = ["Renyah", "Lumer", "Dingin", labelHargaPita, "COD sekitar Cibubur", "Support QRIS", "Fresh tiap hari"];
      const snowIco = icon("snow");
      const set = items.map((t, i) => `<span class="${i % 2 ? "o" : ""}">${t}</span>${snowIco}`).join("");
      const half = set.repeat(Math.max(2, Math.ceil(12 / items.length)));
      marqueeTrack.innerHTML = half + half;
    }

    // 4. Perbarui harga & keterangan di panggung Bedah 3 Lapisan
    const glPriceAmount = document.getElementById("glPriceAmount");
    const glPriceUnit = document.getElementById("glPriceUnit");
    const glPriceSubtitle = document.getElementById("glPriceSubtitle");
    const activeSwatch = document.querySelector("#glFlavorSwatches .gl-swatch.active");
    const activeSwatchKey = activeSwatch ? activeSwatch.getAttribute("data-flavor") : "original";

    if (activeSwatchKey === "original") {
      if (glPriceAmount) {
        const teks = semuaHargaSama
          ? rupiah(hargaMin)
          : `${formatRingkasRb(hargaMin)} – ${formatRingkasRb(hargaMax)}`;
        rollOdometerText(glPriceAmount, teks, { animate: animasiFlash });
      }
      if (glPriceUnit) {
        glPriceUnit.textContent = semuaHargaSama ? "PER PCS" : "SESUAI VARIAN";
      }
      if (glPriceSubtitle) {
        glPriceSubtitle.textContent = isPoOpen
          ? "Klik bulatan warna di kiri untuk cek harga & stok per varian rasa."
          : "Klik bulatan warna di kiri untuk cek detail & harga tiap varian rasa.";
      }
    } else {
      const itemSwatch = MENU.find((m) => m.id === activeSwatchKey);
      if (itemSwatch && glPriceAmount) {
        rollOdometerText(glPriceAmount, rupiah(itemSwatch.harga), { animate: animasiFlash });
      }
      if (itemSwatch && glPriceSubtitle) {
        if (!isPoOpen) {
          glPriceSubtitle.textContent = `Varian ${itemSwatch.pendek} — tersedia saat Pre-Order dibuka kembali.`;
        } else if (typeof itemSwatch.stok === "number") {
          glPriceSubtitle.textContent = itemSwatch.stok > 0
            ? `Sisa stok ${itemSwatch.pendek}: ${itemSwatch.stok} pcs tersedia.`
            : `Stok ${itemSwatch.pendek} sedang habis.`;
        } else {
          glPriceSubtitle.textContent = `Varian ${itemSwatch.pendek} — siap dipesan selama kuota tersedia.`;
        }
      }
    }
  }

  function temukanLencanaPO() {
    const heroPill = document.querySelector(".hero .pill");
    if (heroPill) return heroPill;
    return null;
  }

  function perbaruiKartuTutupHero(isOpen, sisaKuota, pesanTutup, infoJadwal) {
    const heroCta = document.querySelector(".hero-cta");
    if (!heroCta) return;

    let card = document.getElementById("gabinClosedHeroCard");
    if (isOpen) {
      if (card) card.remove();
      return;
    }

    if (!card) {
      card = document.createElement("div");
      card.id = "gabinClosedHeroCard";
      card.className = "gabin-closed-hero-card";
      heroCta.insertAdjacentElement("afterend", card);
    }

    const judul = sisaKuota === 0 ? "Kuota Kloter Ini Sudah Penuh!" : "Pre-Order Sementara Ditutup";
    const subAsli = String(pesanTutup || "Tunggu kloter berikutnya ya, atau chat admin untuk info jadwal buka PO.")
      .replace(/\n/g, "<br>");
    const butuhInfoJadwalTambahan = infoJadwal && infoJadwal.aktif && infoJadwal.jenisAktif === "BUKA" && infoJadwal.teksAktif && subAsli.indexOf(infoJadwal.teksAktif) === -1;
    const sub = butuhInfoJadwalTambahan
      ? `${subAsli}<br>📅 <strong>${infoJadwal.teksAktif}</strong>`
      : subAsli;

    const waLink = `https://wa.me/${WA_ADMIN}?text=${encodeURIComponent("Halo kak, mau tanya kapan Es Gabin Lumer buka PO kloter berikutnya ya? ❄️")}`;

    card.innerHTML = `
      <div class="gabin-closed-hero-left">
        <div class="gabin-closed-lock-icon" aria-hidden="true">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">
            <rect x="3" y="11" width="18" height="11" rx="2"/>
            <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
          </svg>
        </div>
        <div>
          <strong>${judul}</strong>
          <span>${sub}</span>
        </div>
      </div>
      <a href="${waLink}" target="_blank" class="gabin-closed-wa-btn">Tanya Kloter →</a>
    `;
  }

  function perbaruiTombolCTA(isOpen) {
    const lockSvg = `<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>`;

    document.querySelectorAll('a[href*="pesan.html"]').forEach((btn) => {
      if (!btn.dataset.origHtml) {
        btn.dataset.origHtml = btn.innerHTML;
      }

      if (!isOpen) {
        if (btn.classList.contains("btn")) {
          btn.style.setProperty("--b-bg", "#DC2626");
          btn.style.setProperty("--b-edge", "#991B1B");
          btn.style.setProperty("--b-glow", "rgba(220, 38, 38, 0.35)");
          btn.style.color = "#FFFFFF";
          btn.innerHTML = `${lockSvg}<span>PO Ditutup</span>`;
        } else if (btn.classList.contains("gl-delivery-cta")) {
          btn.style.backgroundColor = "#DC2626";
          btn.style.color = "#FFFFFF";
          btn.innerHTML = "🔒 PO Ditutup";
        } else if (btn.classList.contains("m-add")) {
          btn.style.backgroundColor = "#991B1B";
          btn.style.color = "#FFFFFF";
          btn.innerHTML = "🔒 Tutup";
        }
      } else {
        if (btn.classList.contains("m-add") && btn.dataset.soldOut === "true") {
          btn.style.backgroundColor = "#991B1B";
          btn.style.color = "#FFFFFF";
          btn.innerHTML = "Habis";
          return;
        }
        if (btn.id === "previewOrderLink" && btn.dataset.soldOut === "true") {
          btn.style.setProperty("--b-bg", "#991B1B");
          btn.style.setProperty("--b-edge", "#7F1D1D");
          btn.style.color = "#FFFFFF";
          btn.innerHTML = "Stok Habis";
          return;
        }
        btn.innerHTML = btn.dataset.origHtml;
        btn.style.removeProperty("--b-bg");
        btn.style.removeProperty("--b-edge");
        btn.style.removeProperty("--b-glow");
        btn.style.removeProperty("background-color");
        btn.style.removeProperty("color");
      }
    });
  }

  function renderFloatingWidget(isOpen, terpesan, maxKuota, sisaKuota, infoJadwal) {
    let box = document.getElementById("gabinFloatingPOWidget");
    if (!box) {
      box = document.createElement("div");
      box.id = "gabinFloatingPOWidget";
      box.className = "gabin-floating-po";
      document.body.appendChild(box);
    }

    box.classList.toggle("is-closed", !isOpen);

    // MODE TUTUP (Ide 1): Sembunyikan angka kuota & progress bar, ganti dengan jadwal buka berikutnya
    if (!isOpen) {
      const infoTutup = (infoJadwal && infoJadwal.aktif && infoJadwal.jenisAktif === "BUKA" && infoJadwal.tanggalIndo)
        ? `📅 Buka <b>${infoJadwal.tanggalIndo}</b> (${infoJadwal.teksHari})`
        : `Menunggu jadwal kloter berikutnya`;

      box.innerHTML = `
        <div class="gabin-fpo-top" style="margin-bottom: 8px;">
          <span style="color:#DC2626;"><span class="gabin-live-dot is-closed"></span>CLOSE PO</span>
          <span style="font-size:10.5px;font-weight:800;color:#991B1B;background:#FEE2E2;padding:2px 8px;border-radius:99px;">🔒 TUTUP</span>
        </div>
        <div class="gabin-fpo-bottom">
          <span>${infoTutup}</span>
          <a href="pesan.html" class="gabin-fpo-cta">Lihat Status</a>
        </div>
      `;
      return;
    }

    // MODE BUKA: Tampilkan kuota & progress bar normal
    const persen = maxKuota > 0 ? Math.min(100, Math.round((terpesan / maxKuota) * 100)) : 0;
    const judulStatus = `<span style="color:#0284C7;"><span class="gabin-live-dot"></span>OPEN PO KLOTER INI</span>`;
    const infoBawah = sisaKuota <= 10
      ? `🔥 Tinggal <b>${sisaKuota} pcs</b> lagi!`
      : `Tersedia <b>${sisaKuota}</b> dari ${maxKuota} pcs`;

    let jadwalHtml = "";
    if (infoJadwal && infoJadwal.aktif && infoJadwal.tanggalIndo && infoJadwal.jenisAktif === "TUTUP") {
      jadwalHtml = `
        <div id="gabinFpoSchedule" style="font-size:10.5px;font-weight:700;margin-top:6px;padding-top:6px;border-top:1px dashed rgba(41,29,24,0.12);display:flex;justify-content:space-between;align-items:center;gap:6px;color:#0369A1;">
          <span>📅 Sampai ${infoJadwal.tanggalIndo}</span>
          <strong>${infoJadwal.teksHari}</strong>
        </div>`;
    }

    box.innerHTML = `
      <div class="gabin-fpo-top">
        ${judulStatus}
        <span>${terpesan}/${maxKuota} pcs</span>
      </div>
      <div class="gabin-fpo-bar">
        <div class="gabin-fpo-fill" style="width: ${persen}%;"></div>
      </div>
      <div class="gabin-fpo-bottom">
        <span>${infoBawah}</span>
        <a href="pesan.html" class="gabin-fpo-cta">Pesan →</a>
      </div>
      ${jadwalHtml}
    `;
  }

  // =========================================================================
  // SINKRONISASI JADWAL BERBASIS TANGGAL & HARI DARI GOOGLE SHEETS (WIB)
  // =========================================================================
  function getTodayYmdWIB() {
    const wibNow = new Date(Date.now() + 7 * 3600 * 1000);
    const yyyy = wibNow.getUTCFullYear();
    const mo = String(wibNow.getUTCMonth() + 1).padStart(2, "0");
    const dd = String(wibNow.getUTCDate()).padStart(2, "0");
    return `${yyyy}-${mo}-${dd}`;
  }

  function hitungSelisihHariWIB(todayYmd, targetYmd) {
    const todayMs = Date.parse(`${todayYmd}T00:00:00+07:00`);
    const targetMs = Date.parse(`${targetYmd}T00:00:00+07:00`);
    if (!Number.isFinite(todayMs) || !Number.isFinite(targetMs)) return null;
    return Math.round((targetMs - todayMs) / 86400000);
  }

  function formatTanggalIndoClient(ymd) {
    if (!ymd) return "";
    const p = String(ymd).split("-");
    if (p.length !== 3) return ymd;
    const bulan = [
      "Januari", "Februari", "Maret", "April", "Mei", "Juni",
      "Juli", "Agustus", "September", "Oktober", "November", "Desember"
    ];
    const idx = parseInt(p[1], 10) - 1;
    if (idx < 0 || idx > 11) return ymd;
    return `${parseInt(p[2], 10)} ${bulan[idx]} ${p[0]}`;
  }

  function resolveJadwalDariSheets(data) {
    const kosong = {
      aktif: false,
      jenisAktif: "",
      tanggal: "",
      tanggalIndo: "",
      sisaHari: null,
      teksHari: "",
      teksAktif: "",
      lewatTanggalTutup: false
    };

    if (!data || !data.jadwalAktif || !data.jenisJadwal) return kosong;

    const jenis = String(data.jenisJadwal).trim().toUpperCase();
    const ymd = String(data.tanggalJadwal || "").trim();
    const todayYmd = getTodayYmdWIB();
    const diff = ymd ? hitungSelisihHariWIB(todayYmd, ymd) : (typeof data.sisaHari === "number" ? data.sisaHari : null);
    const tglIndo = data.tanggalJadwalIndo || formatTanggalIndoClient(ymd);

    if (jenis === "TUTUP") {
      if (diff !== null && diff < 0) {
        return { ...kosong, lewatTanggalTutup: true };
      }
      const sisaHari = diff !== null ? Math.max(0, diff) : 0;
      const teksHari = sisaHari >= 1 ? `${sisaHari} hari lagi` : "Hari ini terakhir";
      const teksAktif = sisaHari >= 1
        ? `Dibuka sampai ${tglIndo} (${sisaHari} hari lagi)`
        : `Dibuka sampai hari ini (${tglIndo})`;
      return {
        aktif: true,
        jenisAktif: "TUTUP",
        tanggal: ymd,
        tanggalIndo: tglIndo,
        sisaHari,
        teksHari,
        teksAktif,
        lewatTanggalTutup: false
      };
    }

    if (jenis === "BUKA") {
      const sisaHari = diff !== null ? Math.max(0, diff) : 0;
      const teksHari = sisaHari >= 1 ? `Dalam ${sisaHari} hari` : "Hari ini";
      const teksAktif = sisaHari >= 1
        ? `Dibuka dalam ${sisaHari} hari (${tglIndo})`
        : `Dibuka hari ini (${tglIndo})`;
      return {
        aktif: true,
        jenisAktif: "BUKA",
        tanggal: ymd,
        tanggalIndo: tglIndo,
        sisaHari,
        teksHari,
        teksAktif,
        lewatTanggalTutup: false
      };
    }

    return kosong;
  }

  function perbaruiBadgeHero(rawOpen, isOpen, maxKuota, sisaKuota, infoJadwal) {
    if (!badgeEl) return;
    badgeEl.classList.add("gabin-po-badge-enhanced");
    badgeEl.style.display = "inline-flex";
    badgeEl.style.alignItems = "center";

    if (!isOpen) {
      let alasan = "CLOSE PO • SEMENTARA DITUTUP";
      if (rawOpen && sisaKuota <= 0) {
        alasan = "CLOSE PO • KUOTA KLOTER PENUH";
      } else if (infoJadwal && infoJadwal.aktif && infoJadwal.jenisAktif === "BUKA" && infoJadwal.teksHari) {
        alasan = `CLOSE PO • ${infoJadwal.teksHari.toUpperCase()}`;
      }
      badgeEl.style.backgroundColor = "#FEF2F2";
      badgeEl.style.borderColor = "#FCA5A5";
      badgeEl.style.color = "#DC2626";
      badgeEl.innerHTML = `<span class="gabin-live-dot is-closed"></span><span>${alasan}</span>`;
    } else {
      const infoHari = (infoJadwal && infoJadwal.aktif && infoJadwal.jenisAktif === "TUTUP" && infoJadwal.teksHari)
        ? ` • ${infoJadwal.teksHari.toUpperCase()}`
        : "";
      badgeEl.style.backgroundColor = "#FFFFFF";
      badgeEl.style.borderColor = "#BAE6FD";
      badgeEl.style.color = "#0369A1";
      badgeEl.innerHTML = `<span class="gabin-live-dot"></span><span>OPEN PO • SISA ${sisaKuota} PCS${infoHari}</span>`;
    }
  }

  let badgeEl = null;
  let sedangSinkron = false;
  let sudahSinkronAwal = false;

  async function jalankanSinkronisasi() {
    if (sedangSinkron) return;
    sedangSinkron = true;
    injectDynamicStyles();
    if (!badgeEl) badgeEl = temukanLencanaPO();

    try {
      const res = await fetch(`${GOOGLE_SCRIPT_URL}?t=${Date.now()}`);
      const data = await res.json();

      let adaPerubahanMenu = false;
      let daftarVarianBerubah = false;

      if (window.GABIN && Array.isArray(window.GABIN.MENU)) {
        // 1. Jika server mengirim menuList dinamis dari tab "Menu"
        if (Array.isArray(data.menuList) && data.menuList.length > 0) {
          const menuBaru = data.menuList
            .filter((m) => m && m.id)
            .map((m) => window.GABIN.normalisasiMenuItem(m));

          const idLama = window.GABIN.MENU.map((m) => m.id).join("|");
          const idBaru = menuBaru.map((m) => m.id).join("|");
          const sigLama = JSON.stringify(window.GABIN.MENU);
          const sigBaru = JSON.stringify(menuBaru);

          if (sigLama !== sigBaru) {
            window.GABIN.MENU.splice(0, window.GABIN.MENU.length, ...menuBaru);
            adaPerubahanMenu = true;
            daftarVarianBerubah = idLama !== idBaru;
          }
          window.GABIN.simpanCacheMenuGabungan(window.GABIN.MENU);
        } else {
          // 2. Fallback kompatibilitas jika server belum mengirim menuList
          window.GABIN.MENU.forEach((item) => {
            if (data.hargaRasa && typeof data.hargaRasa === "object") {
              const hargaBaru = ekstrakHargaVarian(data.hargaRasa, item.id);
              if (hargaBaru !== null && item.harga !== hargaBaru) {
                item.harga = hargaBaru;
                adaPerubahanMenu = true;
              }
            }
            const stokBaru = ekstrakStokVarian(data, item.id);
            if (stokBaru !== null && item.stok !== stokBaru) {
              item.stok = stokBaru;
              adaPerubahanMenu = true;
            }
          });
        }
      }

      const rawOpen = data.isOpen === true || ["true", "open", "buka"].includes(String(data.isOpen).trim().toLowerCase());
      const maxKuota = Number(data.maxKuota) || 50;
      const terpesan = Math.min(maxKuota, Number(data.totalTerpesan) || 0);
      let sisaKuota = Math.max(0, Number(data.sisaKuota));

      const varianDenganStok = window.GABIN.MENU.filter((m) => typeof m.stok === "number");
      if (varianDenganStok.length > 0) {
        const totalStokVarian = varianDenganStok.reduce((sum, m) => sum + m.stok, 0);
        sisaKuota = Math.min(sisaKuota, totalStokVarian);
      }

      const infoJadwal = resolveJadwalDariSheets(data);
      const isOpen = rawOpen && sisaKuota > 0 && !infoJadwal.lewatTanggalTutup;
      const stateSebelumnya = window.GABIN.poState ? window.GABIN.poState.isOpen : true;
      window.GABIN.poState = { isOpen, maxKuota, totalTerpesan: terpesan, sisaKuota, infoJadwal };

      if (!sudahSinkronAwal || adaPerubahanMenu || stateSebelumnya !== isOpen) {
        perbaruiSemuaHargaDanStokBeranda(sudahSinkronAwal && adaPerubahanMenu, daftarVarianBerubah);
      }

      perbaruiBadgeHero(rawOpen, isOpen, maxKuota, sisaKuota, infoJadwal);
      perbaruiKartuTutupHero(isOpen, sisaKuota, data.pesanTutup, infoJadwal);
      perbaruiTombolCTA(isOpen);
      renderFloatingWidget(isOpen, terpesan, maxKuota, sisaKuota, infoJadwal);
      sudahSinkronAwal = true;
    } catch (err) {
      console.error("Gagal menyinkronkan data dari Sheets di beranda:", err);
      if (!sudahSinkronAwal) perbaruiSemuaHargaDanStokBeranda(false, false);
    } finally {
      sedangSinkron = false;
    }
  }

  function mulaiLiveSync() {
    perbaruiSemuaHargaDanStokBeranda(false, false);

    const chipsWrap = document.getElementById("flavorChips");
    if (chipsWrap) {
      chipsWrap.addEventListener("click", () => {
        setTimeout(() => perbaruiSemuaHargaDanStokBeranda(false, false), 10);
      });
    }

    jalankanSinkronisasi();
    setInterval(() => {
      if (!document.hidden) jalankanSinkronisasi();
    }, 6000);
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "visible") jalankanSinkronisasi();
    });
    window.addEventListener("focus", jalankanSinkronisasi);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mulaiLiveSync);
  } else {
    mulaiLiveSync();
  }
})();

/* ==========================================================================
   INTERAKSI DINAMIS: BEDAH 3 LAPISAN ES GABIN LUMER
   ========================================================================== */
(function initBedahLapisanGabin() {
  function mulaiBedahLapisan() {
    const stageCard = document.getElementById("glStageCard");
    if (!stageCard) return;

    const elSnowLayer = document.getElementById("glSnowLayer");
    if (elSnowLayer && window.GABIN && typeof window.GABIN.snow === "function") {
      window.GABIN.snow(elSnowLayer, 26);
    }

    const DATA_TAHAP = {
      1: {
        stepText: "LAPISAN 01 / 03",
        chipText: "❄️ Daleman Lumer",
        pillIcon: "🍦",
        pillText: "Lapisan Inti • Tebal & Lembut",
        title: "Daleman Ice Gabin Tebal & Lumer",
        desc: "Isian fla es krim dingin yang padat dan melimpah di bagian dalam—langsung lumer lembut saat menyentuh lidah.",
        particles: ["❄️", "💧", "✨", "❄️"]
      },
      2: {
        stepText: "LAPISAN 02 / 03",
        chipText: "🥪 Renyah Pecah di Mulut",
        pillIcon: "✨",
        pillText: "Balutan Biskuit • Gurih & Crunchy",
        title: "Dilapisi Gabin Renyah & Pecah di Mulut",
        desc: "Isian es lumer diapit dua lapis biskuit gabin renyah yang pecah di mulut—menciptakan perpaduan dingin manis dan gurih yang pas.",
        particles: ["🥠", "✨", "🔸", "⭐"]
      },
      3: {
        stepText: "LAPISAN 03 / 03",
        chipText: "🛡️ Dingin Terjaga",
        pillIcon: "🛵",
        pillText: "Aluminium Foil • Antar Cibubur",
        title: "Dilapisi Aluminium Foil Sebelum Pengantaran",
        desc: "Sebelum dikirim, setiap Es Gabin dilapisi aluminium foil penahan dingin agar tetap beku segar selama perjalanan ke rumahmu (area Cibubur & COD).",
        particles: ["🛡️", "❄️", "✨", "🛵"]
      }
    };

    const elBadgeStep = document.getElementById("glStageBadgeStep");
    const elBadgeTemp = document.getElementById("glStageBadgeTemp");
    const elPillIcon = document.getElementById("glStagePillIcon");
    const elPillText = document.getElementById("glStagePillText");
    const elTitle = document.getElementById("glStageTitle");
    const elDesc = document.getElementById("glStageDesc");
    const segButtons = document.querySelectorAll("#glStageSegments .gl-seg");
    const segFills = [
      document.getElementById("glSegFill1"),
      document.getElementById("glSegFill2"),
      document.getElementById("glSegFill3")
    ];
    const elParticleLayer = document.getElementById("glParticleLayer");
    const stepButtons = document.querySelectorAll(".gl-step-item");
    const swatchContainer = document.getElementById("glFlavorSwatches");

    let currentStep = 1;
    let isPaused = false;
    let progressVal = 0;
    let lastFrameTime = performance.now();
    const DURASI_SLIDE_MS = 4400;

    function ledakkanPartikel(simbolList) {
      if (!elParticleLayer || !simbolList || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      for (let i = 0; i < 12; i++) {
        const p = document.createElement("span");
        p.className = "gl-burst-particle";
        p.textContent = simbolList[i % simbolList.length];
        p.style.fontSize = (13 + Math.random() * 9) + "px";

        const angle = (Math.PI * 2 * i) / 12 + (Math.random() * 0.4);
        const distance = 65 + Math.random() * 75;
        p.style.setProperty("--tx", `${Math.cos(angle) * distance}px`);
        p.style.setProperty("--ty", `${Math.sin(angle) * distance}px`);
        p.style.setProperty("--rot", `${(Math.random() - 0.5) * 320}deg`);

        elParticleLayer.appendChild(p);
        setTimeout(() => p.remove(), 900);
      }
    }

    function setTahapAktif(nomor, denganPartikel = true) {
      const data = DATA_TAHAP[nomor];
      if (!data) return;

      currentStep = nomor;
      progressVal = 0;
      stageCard.setAttribute("data-active-step", String(nomor));

      if (elBadgeStep) elBadgeStep.textContent = data.stepText;
      if (elBadgeTemp) elBadgeTemp.textContent = data.chipText;
      if (elPillIcon) elPillIcon.textContent = data.pillIcon;
      if (elPillText) elPillText.textContent = data.pillText;
      if (elTitle) elTitle.textContent = data.title;
      if (elDesc) elDesc.textContent = data.desc;

      segButtons.forEach((seg, idx) => {
        seg.classList.toggle("active", idx + 1 === nomor);
      });
      segFills.forEach((fillEl, idx) => {
        if (!fillEl) return;
        if (idx + 1 < nomor) fillEl.style.width = "100%";
        else fillEl.style.width = "0%";
      });

      stepButtons.forEach((btn) => {
        const isMatch = Number(btn.getAttribute("data-step")) === nomor;
        btn.classList.toggle("active", isMatch);
        btn.setAttribute("aria-pressed", String(isMatch));
      });

      if (denganPartikel) {
        ledakkanPartikel(data.particles);
      }
    }

    function terapkanSwatchRasa(rasaKey, btnEl, klikEvent = null) {
      if (!swatchContainer) return;
      swatchContainer.querySelectorAll(".gl-swatch").forEach((s) => s.classList.remove("active"));
      if (btnEl) btnEl.classList.add("active");

      const menuMatch = window.GABIN && window.GABIN.MENU.find((m) => m.id === rasaKey);
      const palet = menuMatch
        ? { s1: menuMatch.tint || "#FFFFFF", s2: menuMatch.fill, s3: menuMatch.deep, crumbs: menuMatch.crumbs }
        : { s1: "#FFFFFF", s2: "#F0F9FF", s3: "#BAE6FD", crumbs: false };

      const stop1 = document.getElementById("glIceStop1");
      const stop2 = document.getElementById("glIceStop2");
      const stop3 = document.getElementById("glIceStop3");
      const crumbsEl = document.getElementById("glSvgCrumbs");

      if (stop1) stop1.setAttribute("stop-color", palet.s1);
      if (stop2) stop2.setAttribute("stop-color", palet.s2);
      if (stop3) stop3.setAttribute("stop-color", palet.s3);
      if (crumbsEl) crumbsEl.setAttribute("opacity", palet.crumbs ? "0.9" : "0");

      const glPriceAmount = document.getElementById("glPriceAmount");
      const glPriceUnit = document.getElementById("glPriceUnit");
      const glPriceSubtitle = document.getElementById("glPriceSubtitle");
      const isPoOpen = window.GABIN && window.GABIN.poState ? window.GABIN.poState.isOpen : true;

      if (menuMatch && glPriceAmount && glPriceUnit) {
        window.GABIN.rollOdometerText(glPriceAmount, window.GABIN.rupiah(menuMatch.harga), { animate: true });
        glPriceUnit.textContent = menuMatch.pendek.toUpperCase();
        if (glPriceSubtitle) {
          if (!isPoOpen) {
            glPriceSubtitle.textContent = `Varian ${menuMatch.pendek} — tersedia saat Pre-Order dibuka kembali.`;
          } else if (typeof menuMatch.stok === "number") {
            glPriceSubtitle.textContent = menuMatch.stok > 0
              ? `Sisa stok ${menuMatch.pendek}: ${menuMatch.stok} pcs tersedia.`
              : `Stok ${menuMatch.pendek} sedang habis.`;
          } else {
            glPriceSubtitle.textContent = `Varian ${menuMatch.pendek} — siap dipesan selama kuota tersedia.`;
          }
        }
      } else if (rasaKey === "original" && window.GABIN && glPriceAmount && glPriceUnit) {
        const daftar = window.GABIN.MENU.map((m) => Number(m.harga));
        const minH = Math.min(...daftar);
        const maxH = Math.max(...daftar);
        const teks = minH === maxH
          ? window.GABIN.rupiah(minH)
          : `${minH / 1000}rb – ${maxH / 1000}rb`;
        window.GABIN.rollOdometerText(glPriceAmount, teks, { animate: true });
        glPriceUnit.textContent = minH === maxH ? "PER PCS" : "SESUAI VARIAN";
        if (glPriceSubtitle) {
          glPriceSubtitle.textContent = isPoOpen
            ? "Klik bulatan warna di kiri untuk cek harga & stok per varian rasa."
            : "Klik bulatan warna di kiri untuk cek detail & harga tiap varian rasa.";
        }
      }

      if (klikEvent && window.GABIN && typeof window.GABIN.burstCrumbs === "function") {
        window.GABIN.burstCrumbs(klikEvent.clientX, klikEvent.clientY, menuMatch || { fill: palet.s2 }, 10);
      }
      if (klikEvent) ledakkanPartikel(["❄️", "✨"]);
    }

    // Render bulatan warna secara dinamis mengikuti tab Menu Google Sheets
    window.renderSwatchesLapisan = function () {
      if (!swatchContainer || !window.GABIN) return;
      const activeBefore = swatchContainer.querySelector(".gl-swatch.active")?.getAttribute("data-flavor") || "original";
      const itemsHtml = window.GABIN.MENU.map((m) => {
        const warnaDot = m.id === "Cookies&Cream" ? m.deep : m.fill;
        return `<button type="button" class="gl-swatch ${activeBefore === m.id ? "active" : ""}" data-flavor="${m.id}" style="--sw-color:${warnaDot};" aria-label="${m.pendek}"></button>`;
      }).join("");

      swatchContainer.innerHTML = `
        <button type="button" class="gl-swatch ${activeBefore === "original" ? "active" : ""}" data-flavor="original" style="--sw-color:#FFFFFF;" aria-label="Semua Varian"></button>
        ${itemsHtml}
      `;
    };

    window.renderSwatchesLapisan();

    if (swatchContainer) {
      swatchContainer.addEventListener("click", (e) => {
        const btn = e.target.closest(".gl-swatch");
        if (!btn) return;
        e.stopPropagation();
        terapkanSwatchRasa(btn.getAttribute("data-flavor"), btn, e);
      });
    }

    segButtons.forEach((seg) => {
      seg.addEventListener("click", (e) => {
        e.stopPropagation();
        const targetStep = Number(seg.getAttribute("data-step"));
        setTahapAktif(targetStep, true);
      });
    });

    stepButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const targetStep = Number(btn.getAttribute("data-step"));
        setTahapAktif(targetStep, true);
      });
    });

    let touchStartX = 0;
    stageCard.addEventListener("touchstart", (e) => {
      touchStartX = e.changedTouches[0].screenX;
      isPaused = true;
    }, { passive: true });

    stageCard.addEventListener("touchend", (e) => {
      const diffX = e.changedTouches[0].screenX - touchStartX;
      if (Math.abs(diffX) > 40) {
        const next = diffX < 0
          ? (currentStep >= 3 ? 1 : currentStep + 1)
          : (currentStep <= 1 ? 3 : currentStep - 1);
        setTahapAktif(next, true);
      }
      isPaused = false;
    }, { passive: true });

    stageCard.addEventListener("click", () => {
      const next = currentStep >= 3 ? 1 : currentStep + 1;
      setTahapAktif(next, true);
    });

    stageCard.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight") {
        setTahapAktif(currentStep >= 3 ? 1 : currentStep + 1, true);
      } else if (e.key === "ArrowLeft") {
        setTahapAktif(currentStep <= 1 ? 3 : currentStep - 1, true);
      }
    });

    stageCard.addEventListener("mousemove", (e) => {
      if (window.innerWidth < 900) return;
      const rect = stageCard.getBoundingClientRect();
      const relX = e.clientX - rect.left;
      const relY = e.clientY - rect.top;

      stageCard.style.setProperty("--mx", `${relX}px`);
      stageCard.style.setProperty("--my", `${relY}px`);

      const normX = relX / rect.width - 0.5;
      const normY = relY / rect.height - 0.5;
      stageCard.style.transform = `rotateY(${normX * 8}deg) rotateX(${-normY * 8}deg)`;
    });

    stageCard.addEventListener("mouseleave", () => {
      stageCard.style.transform = "";
      isPaused = false;
    });

    stageCard.addEventListener("mouseenter", () => {
      isPaused = true;
    });

    const stepsContainer = document.querySelector(".gl-steps-list");
    if (stepsContainer) {
      stepsContainer.addEventListener("mouseenter", () => { isPaused = true; });
      stepsContainer.addEventListener("mouseleave", () => { isPaused = false; });
    }

    function jalankanTimerHalus(now) {
      const dt = now - lastFrameTime;
      lastFrameTime = now;

      if (!isPaused) {
        progressVal += (dt / DURASI_SLIDE_MS) * 100;
        const activeFill = segFills[currentStep - 1];
        if (activeFill) {
          activeFill.style.width = `${Math.min(100, progressVal)}%`;
        }
        if (progressVal >= 100) {
          const nextStep = currentStep >= 3 ? 1 : currentStep + 1;
          setTahapAktif(nextStep, true);
        }
      }

      requestAnimationFrame(jalankanTimerHalus);
    }
    requestAnimationFrame(jalankanTimerHalus);

    const revealEls = document.querySelectorAll(".gl-anim-reveal");
    if ("IntersectionObserver" in window) {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-revealed");
              observer.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.14 }
      );
      revealEls.forEach((el) => observer.observe(el));
    } else {
      revealEls.forEach((el) => el.classList.add("is-revealed"));
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mulaiBedahLapisan);
  } else {
    mulaiBedahLapisan();
  }
})();