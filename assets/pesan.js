/* =========================================================================
   ES GABIN LUMER — LOGIKA HALAMAN PEMESANAN (PESAN.JS - DYNAMIC MENU)
   Fitur: Menu Dinamis dari Sheets + Cache Instan, Live Kuota, Stok & Jadwal,
          Odometer Harga, QRIS Laser, Anti-Dobel, Animasi Foil & Frost
   ========================================================================= */

const CONFIG = {
  whatsappAdmin: "62895321941934",
  googleScriptUrl: "https://script.google.com/macros/s/AKfycbwHQky25V78_AR-aWdyztt9Qtl-JXPv_j5nVtxx0reMJRu-i_UdX1jxZczZyyskRn40/exec",
  danaNumber: "0895321941934",
  gopayNumber: "0895321941934",
  storageProfileKey: "es_gabin_lumer_profile_v1",
  storageMenuCacheKey: "es_gabin_lumer_menu_cache_v1",
  pollIntervalMs: 15000,
  maxLen: { nama: 60, lokasi: 80, referensi: 80, catatan: 200 }
};

// Palet warna otomatis untuk kolom Tema_Warna di Google Sheets
const PALET_WARNA_PRESET = {
  kuning:  { fill: "#F7B538", deep: "#D97706", soft: "#FEF3C7", ink: "#92400E" },
  mangga:  { fill: "#F7B538", deep: "#D97706", soft: "#FEF3C7", ink: "#92400E" },
  mango:   { fill: "#F7B538", deep: "#D97706", soft: "#FEF3C7", ink: "#92400E" },
  emas:    { fill: "#F7B538", deep: "#D97706", soft: "#FEF3C7", ink: "#92400E" },

  coklat:  { fill: "#F5EFE6", deep: "#3B2A24", soft: "#E9DFD3", ink: "#291D18" },
  cokelat: { fill: "#F5EFE6", deep: "#3B2A24", soft: "#E9DFD3", ink: "#291D18" },
  oreo:    { fill: "#F5EFE6", deep: "#3B2A24", soft: "#E9DFD3", ink: "#291D18" },
  cookies: { fill: "#F5EFE6", deep: "#3B2A24", soft: "#E9DFD3", ink: "#291D18" },
  choco:   { fill: "#C68B59", deep: "#4A2C2A", soft: "#EEDCD2", ink: "#2D1A18" },

  hijau:   { fill: "#9DC265", deep: "#4D7C0F", soft: "#ECFCCB", ink: "#365314" },
  matcha:  { fill: "#9DC265", deep: "#4D7C0F", soft: "#ECFCCB", ink: "#365314" },
  greentea:{ fill: "#9DC265", deep: "#4D7C0F", soft: "#ECFCCB", ink: "#365314" },
  pandan:  { fill: "#6EE7B7", deep: "#047857", soft: "#D1FAE5", ink: "#064E3B" },

  pink:       { fill: "#F472B6", deep: "#DB2777", soft: "#FAD4E7", ink: "#9D174D" },
  strawberry: { fill: "#F472B6", deep: "#DB2777", soft: "#FAD4E7", ink: "#9D174D" },
  stroberi:   { fill: "#F472B6", deep: "#DB2777", soft: "#FAD4E7", ink: "#9D174D" },

  ungu:      { fill: "#C084FC", deep: "#7E22CE", soft: "#F3E8FF", ink: "#581C87" },
  taro:      { fill: "#C084FC", deep: "#7E22CE", soft: "#F3E8FF", ink: "#581C87" },
  blueberry: { fill: "#A78BFA", deep: "#5B21B6", soft: "#EDE9FE", ink: "#4C1D95" },

  biru:      { fill: "#60A5FA", deep: "#1D4ED8", soft: "#DBEAFE", ink: "#1E3A8A" },
  vanilla:   { fill: "#7DD3FC", deep: "#0369A1", soft: "#E0F2FE", ink: "#0C4A6E" },
  bubblegum: { fill: "#60A5FA", deep: "#1D4ED8", soft: "#DBEAFE", ink: "#1E3A8A" },

  oranye:  { fill: "#FB923C", deep: "#C2410C", soft: "#FFEDD5", ink: "#7C2D12" },
  jeruk:   { fill: "#FB923C", deep: "#C2410C", soft: "#FFEDD5", ink: "#7C2D12" },
  thaitea: { fill: "#FDBA74", deep: "#B45309", soft: "#FEF3C7", ink: "#78350F" },
  caramel: { fill: "#F59E0B", deep: "#B45309", soft: "#FEF3C7", ink: "#78350F" },

  merah:     { fill: "#DC2626", deep: "#991B1B", soft: "#FEE2E2", ink: "#7F1D1D" },
  redvelvet: { fill: "#BE123C", deep: "#881337", soft: "#FFE4E6", ink: "#881337" }
};

function paletDariHex(hex) {
  const clean = String(hex || "").trim().replace(/^#/, "");
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) return PALET_WARNA_PRESET.kuning;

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
    soft: `hsl(${hue}, ${Math.min(95, sat + 10)}%, 91%)`,
    ink:  `hsl(${hue}, ${sat}%, 22%)`
  };
}

function racikPaletWarna(warnaInput, idFallback = "") {
  const kunci = String(warnaInput || "").trim().toLowerCase().replace(/\s+/g, "");
  if (PALET_WARNA_PRESET[kunci]) return PALET_WARNA_PRESET[kunci];
  if (kunci.startsWith("#")) return paletDariHex(kunci);

  const kunciId = String(idFallback || "").trim().toLowerCase().replace(/[^a-z0-9]/g, "");
  for (const [presetKey, palet] of Object.entries(PALET_WARNA_PRESET)) {
    if (kunciId.includes(presetKey)) return palet;
  }
  return PALET_WARNA_PRESET.kuning;
}

// Menu cadangan awal (dipakai hanya saat kunjungan pertama sebelum cache/Sheets selesai dimuat)
const DEFAULT_MENU_ES_GABIN = [
  {
    id: "mangga",
    nama: "Es Gabin Milky Mango",
    pendek: "Milky Mango",
    deskripsi: "Lembutnya isian mangga dingin yang manis & segar. Sekali gigit bikin nagih!",
    harga: 10000,
    stok: null,
    tag: "Segar Tropis",
    fill: "#F7B538",
    deep: "#D97706",
    soft: "#FEF3C7",
    ink: "#92400E",
    crumbs: false
  },
  {
    id: "Cookies&Cream",
    nama: "Es Gabin Cookies & Cream",
    pendek: "Cookies & Cream",
    deskripsi: "Krim susu dingin dengan remahan biskuit cokelat hitam yang manis & gurih.",
    harga: 10000,
    stok: null,
    tag: "Best Seller",
    fill: "#F5EFE6",
    deep: "#3B2A24",
    soft: "#E9DFD3",
    ink: "#291D18",
    crumbs: true
  },
  {
    id: "matcha",
    nama: "Es Gabin Matcha Greentea",
    pendek: "Matcha Greentea",
    deskripsi: "Aroma matcha autentik dipadu susu dingin yang lembut dan manisnya pas.",
    harga: 10000,
    stok: null,
    tag: "Favorit",
    fill: "#9DC265",
    deep: "#4D7C0F",
    soft: "#ECFCCB",
    ink: "#365314",
    crumbs: false
  },
  {
    id: "Strawberry",
    nama: "Es Gabin Strawberry",
    pendek: "Strawberry",
    deskripsi: "Isian fla stroberi dingin yang manis, lembut, dan menyegarkan.",
    harga: 10000,
    stok: null,
    tag: "Manis Segar",
    fill: "#F472B6",
    deep: "#DB2777",
    soft: "#FAD4E7",
    ink: "#9D174D",
    crumbs: false
  }
];

const ALIAS_VARIAN_PESAN = {
  mangga: ["mangga", "mango", "milkymango", "milky_mango", "stokmango", "stokmangga"],
  "Cookies&Cream": ["cookies&cream", "cookiesandcream", "cookies", "oreo", "cookies_cream", "stokoreo", "stokcookies"],
  matcha: ["matcha", "greentea", "matchagreentea", "green_tea", "stokmatcha"],
  Strawberry: ["strawberry", "stroberi", "berry", "stokstrawberry", "stokstroberi"]
};

function normalisasiItemMenu(raw) {
  const id = String(raw.id || "").trim();
  const palet = raw.fill && raw.deep && raw.soft && raw.ink
    ? { fill: raw.fill, deep: raw.deep, soft: raw.soft, ink: raw.ink }
    : racikPaletWarna(raw.warna, id);

  return {
    id,
    nama: String(raw.nama || raw.pendek || id),
    pendek: String(raw.pendek || raw.nama || id),
    deskripsi: String(raw.deskripsi || "Biskuit gabin renyah dengan isian fla dingin yang lembut & lumer."),
    harga: Number(raw.harga) > 0 ? Number(raw.harga) : 10000,
    stok: typeof raw.stok === "number" && !isNaN(raw.stok) ? Math.max(0, raw.stok) : null,
    tag: String(raw.badge || raw.tag || "Favorit"),
    fill: palet.fill,
    deep: palet.deep,
    soft: palet.soft,
    ink: palet.ink,
    crumbs: Boolean(raw.remahan ?? raw.crumbs)
  };
}

function muatCacheMenuLokal() {
  try {
    const raw = localStorage.getItem(CONFIG.storageMenuCacheKey);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) return null;
    return parsed
      .filter((item) => item && item.id)
      .map((item) => ({ ...normalisasiItemMenu(item), stok: null }));
  } catch (e) {
    return null;
  }
}

function simpanCacheMenuLokal(menuArr) {
  try {
    if (!Array.isArray(menuArr) || menuArr.length === 0) return;
    const ringkas = menuArr.map((m) => ({
      id: m.id,
      nama: m.nama,
      pendek: m.pendek,
      deskripsi: m.deskripsi,
      harga: m.harga,
      tag: m.tag,
      fill: m.fill,
      deep: m.deep,
      soft: m.soft,
      ink: m.ink,
      crumbs: m.crumbs
    }));
    localStorage.setItem(CONFIG.storageMenuCacheKey, JSON.stringify(ringkas));
  } catch (e) {}
}

let MENU_ES_GABIN = muatCacheMenuLokal() || DEFAULT_MENU_ES_GABIN.map((m) => ({ ...m }));

function ekstrakHargaVarianPesan(hargaRasaObj, itemId) {
  if (!hargaRasaObj || typeof hargaRasaObj !== "object") return null;
  const kandidat = ALIAS_VARIAN_PESAN[itemId] || [itemId.toLowerCase()];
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

function ekstrakStokVarianPesan(dataObj, itemId) {
  if (!dataObj || typeof dataObj !== "object") return null;
  const kandidat = ALIAS_VARIAN_PESAN[itemId] || [itemId.toLowerCase()];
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

let keranjang = {};
let pendingRasaParam = null;

function sinkronkanKeyKeranjang() {
  const validIds = new Set(MENU_ES_GABIN.map((m) => m.id));
  for (const key of Object.keys(keranjang)) {
    if (!validIds.has(key)) {
      delete keranjang[key];
    }
  }
  MENU_ES_GABIN.forEach((m) => {
    if (typeof keranjang[m.id] !== "number" || keranjang[m.id] < 0) {
      keranjang[m.id] = 0;
    }
  });
}

function cariItemMenuByParam(paramVal) {
  if (!paramVal) return null;
  const target = String(paramVal).trim().toLowerCase();
  const exact = MENU_ES_GABIN.find((m) => m.id.toLowerCase() === target);
  if (exact) return exact;

  for (const [canonId, aliases] of Object.entries(ALIAS_VARIAN_PESAN)) {
    if (aliases.includes(target.replace(/\s+/g, ""))) {
      const found = MENU_ES_GABIN.find((m) => m.id.toLowerCase() === canonId.toLowerCase());
      if (found) return found;
    }
  }
  return null;
}

sinkronkanKeyKeranjang();

// =========================================================================
// SINKRONISASI JADWAL BERBASIS TANGGAL & HARI DARI GOOGLE SHEETS (WIB)
// =========================================================================
function getTodayYmdWIBPesan() {
  const wibNow = new Date(Date.now() + 7 * 3600 * 1000);
  const yyyy = wibNow.getUTCFullYear();
  const mo = String(wibNow.getUTCMonth() + 1).padStart(2, "0");
  const dd = String(wibNow.getUTCDate()).padStart(2, "0");
  return `${yyyy}-${mo}-${dd}`;
}

function hitungSelisihHariWIBPesan(todayYmd, targetYmd) {
  const todayMs = Date.parse(`${todayYmd}T00:00:00+07:00`);
  const targetMs = Date.parse(`${targetYmd}T00:00:00+07:00`);
  if (!Number.isFinite(todayMs) || !Number.isFinite(targetMs)) return null;
  return Math.round((targetMs - todayMs) / 86400000);
}

function formatTanggalIndoPesan(ymd) {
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

function resolveJadwalDariSheetsPesan(data) {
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
  const todayYmd = getTodayYmdWIBPesan();
  const diff = ymd
    ? hitungSelisihHariWIBPesan(todayYmd, ymd)
    : (typeof data.sisaHari === "number" ? data.sisaHari : null);
  const tglIndo = data.tanggalJadwalIndo || formatTanggalIndoPesan(ymd);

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

let statusPO = {
  loaded: false,
  rawOpen: false,
  isOpen: false,
  lewatJadwalTutup: false,
  maxKuota: 0,
  totalTerpesan: 0,
  sisaKuota: 0,
  infoJadwal: null,
  pesanTutup: ""
};

let teksStrukTerakhir = "";
let sedangCekKuota = false;
let sedangKirimPesanan = false;
let clientIdPesanan = null;

// ---- Helper keamanan & jaringan ----------------------------------------
function escapeHtml(v) {
  return String(v == null ? "" : v).replace(/[&<>"']/g, (c) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  }[c]));
}

function bersihkanTeks(v, maks) {
  return String(v == null ? "" : v)
    .replace(/[\u0000-\u001F\u007F]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, maks);
}

function buatClientId() {
  if (window.crypto && typeof window.crypto.randomUUID === "function") {
    return window.crypto.randomUUID();
  }
  return "o" + Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
}

async function fetchDenganTimeout(url, opsi = {}, ms = 10000) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), ms);
  try {
    return await fetch(url, { ...opsi, signal: ctrl.signal });
  } finally {
    clearTimeout(timer);
  }
}

// =========================================================================
// 1. GENERATOR ILUSTRASI SVG ES GABIN LUMER (UNTUK LOGO & KARTU)
// =========================================================================
function buatSvgGabin(opts = {}) {
  const { fill = "#F7B538", crumbs = false, drip = true } = opts;

  let holes = "";
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 7; c++) {
      holes += `<circle cx="${(36 + c * 21.3).toFixed(1)}" cy="${52 + r * 12}" r="2.6"/>`;
    }
  }

  const drips = drip
    ? `<path d="M38 116h12v14a6 6 0 0 1-12 0z" fill="${fill}"/>
       <path d="M65 116h12v22a6 6 0 0 1-12 0z" fill="${fill}"/>
       <path d="M121 116h12v20a6 6 0 0 1-12 0z" fill="${fill}"/>
       <path d="M150 116h12v15a6 6 0 0 1-12 0z" fill="${fill}"/>`
    : "";

  const crumbSvg = crumbs
    ? `<g fill="#2E211C">
        <rect x="42" y="103" width="6" height="4" rx="1.2" transform="rotate(-15 42 103)"/>
        <rect x="78" y="109" width="7" height="4.5" rx="1.2" transform="rotate(18 78 109)"/>
        <rect x="115" y="102" width="6" height="4" rx="1.2" transform="rotate(-10 115 102)"/>
        <rect x="148" y="108" width="6.5" height="4" rx="1.2" transform="rotate(22 148 108)"/>
       </g>`
    : "";

  return `
    <svg viewBox="0 0 200 175" width="100%" height="100%" aria-hidden="true">
      <ellipse cx="100" cy="162" rx="78" ry="8" fill="#2A1C16" opacity="0.14"/>
      <rect x="18" y="120" width="164" height="32" rx="9" fill="#BF7226"/>
      <rect x="18" y="120" width="164" height="9" rx="4.5" fill="#D58A36"/>
      ${drips}
      <rect x="20" y="95" width="160" height="28" rx="10" fill="${fill}"/>
      <rect x="26" y="98" width="148" height="5" rx="2.5" fill="#FFFFFF" opacity="0.38"/>
      ${crumbSvg}
      <rect x="18" y="73" width="164" height="28" rx="9" fill="#C77B2C"/>
      <rect x="18" y="38" width="164" height="50" rx="12" fill="#EDB463"/>
      <rect x="18" y="38" width="164" height="50" rx="12" fill="none" stroke="#F7CB86" stroke-width="2"/>
      <g fill="#B5671E" opacity="0.58">${holes}</g>
      <path d="M32 45h56" stroke="#FFFFFF" stroke-width="4" stroke-linecap="round" opacity="0.4"/>
    </svg>
  `;
}

function buatHtmlFrostKristal(mode = "card") {
  const cornerSvg = `
    viewBox="0 0 120 120" aria-hidden="true">
      <polygon class="frost-shard s1" points="0,0 34,0 19,19 0,34"/>
      <polygon class="frost-shard s2" points="0,0 56,0 38,11 19,19"/>
      <polygon class="frost-shard s3" points="0,0 19,19 11,38 0,56"/>

      <path class="frost-vein main" pathLength="100" d="M0,0 L22,22 L44,41 L68,65"/>
      <path class="frost-vein edge" pathLength="100" d="M0,1.5 L38,3 L74,1.5 L112,1"/>
      <path class="frost-vein edge" pathLength="100" d="M1.5,0 L3,38 L1.5,74 L1,112"/>

      <path class="frost-vein branch-a" pathLength="100" d="M18,18 L39,11 L53,13"/>
      <path class="frost-vein branch-a" pathLength="100" d="M18,18 L11,39 L13,53"/>
      <path class="frost-vein branch-a" pathLength="100" d="M36,34 L60,25 L75,27"/>
      <path class="frost-vein branch-a" pathLength="100" d="M36,34 L25,60 L27,75"/>

      <path class="frost-vein branch-b" pathLength="100" d="M30,2.5 L44,14 L56,16"/>
      <path class="frost-vein branch-b" pathLength="100" d="M2.5,30 L14,44 L16,56"/>
      <path class="frost-vein branch-b" pathLength="100" d="M52,48 L74,41 L86,43"/>
      <path class="frost-vein branch-b" pathLength="100" d="M52,48 L41,74 L43,86"/>
      <path class="frost-vein branch-b" pathLength="100" d="M66,2 L80,12"/>
      <path class="frost-vein branch-b" pathLength="100" d="M2,66 L12,80"/>

      <path class="frost-glint" d="M68,59 L69.8,63.2 L74,65 L69.8,66.8 L68,71 L66.2,66.8 L62,65 L66.2,63.2 Z"/>
      <path class="frost-glint" d="M86,38 L87.3,41.2 L90.5,42.5 L87.3,43.8 L86,47 L84.7,43.8 L81.5,42.5 L84.7,41.2 Z"/>
      <path class="frost-glint" d="M43,81 L44.3,84.2 L47.5,85.5 L44.3,86.8 L43,90 L41.7,86.8 L38.5,85.5 L41.7,84.2 Z"/>
    </svg>
  `;

  return `
    <div class="frost-crystal-layer ${mode === "stage" ? "is-stage" : ""}" aria-hidden="true">
      <div class="frost-creep-vignette"></div>
      <svg class="frost-corner-svg is-tl" ${cornerSvg}
      <svg class="frost-corner-svg is-tr" ${cornerSvg}
      <svg class="frost-corner-svg is-bl" ${cornerSvg}
      <svg class="frost-corner-svg is-br" ${cornerSvg}
    </div>
  `;
}

// =========================================================================
// 2. INISIALISASI HALAMAN
// =========================================================================
document.addEventListener("DOMContentLoaded", () => {
  const navLogo = document.getElementById("navLogoSvg");
  const receiptLogo = document.getElementById("receiptMiniLogo");
  const ghostLogo = document.getElementById("emptyGhostLogo");

  if (navLogo) navLogo.innerHTML = buatSvgGabin({ fill: "#F7B538", drip: true });
  if (receiptLogo) receiptLogo.innerHTML = buatSvgGabin({ fill: "#38BDF8", drip: false });
  if (ghostLogo) ghostLogo.innerHTML = buatSvgGabin({ fill: "#F38BA4", drip: true });

  muatProfilTersimpan();

  const params = new URLSearchParams(window.location.search);
  const rasaParam = params.get("rasa");
  if (rasaParam) {
    const item = cariItemMenuByParam(rasaParam);
    if (item) {
      keranjang[item.id] = 1;
      ubahAuraLatar(item);
    } else {
      pendingRasaParam = rasaParam;
    }
  }

  renderMenu();
  sinkronkanStruk();

  cekStatusDanKuotaPO(false);
  setInterval(() => {
    if (!document.hidden) cekStatusDanKuotaPO(false);
  }, CONFIG.pollIntervalMs);
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) cekStatusDanKuotaPO(false);
  });
});

// =========================================================================
// 3. HELPER FORMAT, ODOMETER ANGKA BERPUTAR & TOAST
// =========================================================================
function formatRupiah(angka) {
  return "Rp" + Math.round(angka).toLocaleString("id-ID");
}

function rollOdometerPrice(el, targetHarga) {
  if (!el) return;
  const targetText = formatRupiah(targetHarga);
  const prevText = el.dataset.odoText || "";
  el.dataset.odoText = targetText;

  if (el._odoTimer) {
    clearTimeout(el._odoTimer);
    el._odoTimer = null;
  }

  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduced || !prevText || prevText === targetText) {
    el.textContent = targetText;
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
    const delayMs = Math.min(idx * 20, 120);
    return `<span class="odo-digit-slot"><span class="odo-reel" data-steps="${steps.length}" style="transition-delay:${delayMs}ms">${spans}</span></span>`;
  });

  if (!hasRolling) {
    el.textContent = targetText;
    return;
  }

  el.innerHTML = `<span class="odo-wrap">${htmlParts.join("")}</span>`;

  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      el.querySelectorAll(".odo-reel").forEach((reel) => {
        const count = Number(reel.dataset.steps || 1);
        reel.style.transform = `translate3d(0, -${(count - 1) * 1.18}em, 0)`;
      });
    });
  });

  el._odoTimer = setTimeout(() => {
    el.textContent = targetText;
    el._odoTimer = null;
  }, 640);
}

function tampilkanToast(pesan, durasi = 2700) {
  let toast = document.getElementById("toastMsg");
  if (!toast) {
    toast = document.createElement("div");
    toast.id = "toastMsg";
    toast.className = "toast-msg";
    document.body.appendChild(toast);
  }
  toast.textContent = pesan;
  toast.classList.add("show");
  clearTimeout(window._toastTimer);
  window._toastTimer = setTimeout(() => toast.classList.remove("show"), durasi);
}

function ubahAuraLatar(itemObj) {
  if (!itemObj) return;
  document.body.style.setProperty("--page-tint", itemObj.soft);

  const orb1 = document.getElementById("ambientOrb1");
  const orb2 = document.getElementById("ambientOrb2");
  if (orb1 && itemObj.soft) {
    orb1.style.backgroundColor = itemObj.soft;
  }
  if (orb2 && itemObj.fill) {
    orb2.style.backgroundColor = itemObj.soft;
  }

  const receiptCard = document.querySelector(".live-receipt-card");
  if (receiptCard && itemObj.deep) {
    receiptCard.style.setProperty("--receipt-accent", itemObj.deep);
  }
}

function percikRemahanGabin(originX, originY, itemObj) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const x0 = originX || window.innerWidth / 2;
  const y0 = originY || window.innerHeight / 2;
  const fillHex = (itemObj && itemObj.fill) || "#F7B538";
  const isOreo = Boolean(itemObj && (itemObj.crumbs || itemObj.id === "Cookies&Cream"));

  for (let i = 0; i < 12; i++) {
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

    const angle = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 1.4;
    const speed = 120 + Math.random() * 170;
    const vx = Math.cos(angle) * speed;
    const vy = Math.sin(angle) * speed - 35;
    const gravity = 540;
    const rotSpeed = (Math.random() - 0.5) * 680;
    const duration = 640 + Math.random() * 200;
    const startTime = performance.now();

    function step(now) {
      const dt = (now - startTime) / 1000;
      const prog = (now - startTime) / duration;
      if (prog >= 1) {
        el.remove();
        return;
      }
      const px = x0 + vx * dt;
      const py = y0 + vy * dt + 0.5 * gravity * dt * dt;
      const rot = rotSpeed * dt;
      const op = prog > 0.65 ? 1 - (prog - 0.65) / 0.35 : 1;
      el.style.transform = `translate3d(${px.toFixed(1)}px, ${py.toFixed(1)}px, 0) rotate(${rot.toFixed(0)}deg)`;
      el.style.opacity = op.toFixed(2);
      requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
}

// =========================================================================
// 4. CEK KUOTA, MENU DINAMIS, HARGA & STOK REAL-TIME DARI GOOGLE SHEETS
// =========================================================================
async function cekStatusDanKuotaPO(tampilkanNotif = false) {
  if (sedangCekKuota) return;
  sedangCekKuota = true;

  const pill = document.getElementById("navStatusPill");
  const navText = document.getElementById("navStatusText");
  const quotaNumbers = document.getElementById("quotaNumbers");
  const quotaFill = document.getElementById("quotaFill");
  const quotaSub = document.getElementById("quotaSub");
  const closedBanner = document.getElementById("poClosedBanner");

  try {
    const res = await fetchDenganTimeout(`${CONFIG.googleScriptUrl}?t=${Date.now()}`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();

    if (Array.isArray(data.menuList) && data.menuList.length > 0) {
      const menuBaru = data.menuList
        .filter((m) => m && m.id)
        .map((m) => normalisasiItemMenu(m));

      const signatureLama = JSON.stringify(MENU_ES_GABIN);
      const signatureBaru = JSON.stringify(menuBaru);

      if (signatureLama !== signatureBaru) {
        MENU_ES_GABIN = menuBaru;
      }
      simpanCacheMenuLokal(MENU_ES_GABIN);
      sinkronkanKeyKeranjang();

      if (pendingRasaParam) {
        const itemTertunda = cariItemMenuByParam(pendingRasaParam);
        pendingRasaParam = null;
        if (itemTertunda && (itemTertunda.stok === null || itemTertunda.stok > 0)) {
          keranjang[itemTertunda.id] = 1;
          ubahAuraLatar(itemTertunda);
        }
      }
    } else {
      MENU_ES_GABIN.forEach((item) => {
        if (data.hargaRasa && typeof data.hargaRasa === "object") {
          const hargaBaru = ekstrakHargaVarianPesan(data.hargaRasa, item.id);
          if (hargaBaru !== null && item.harga !== hargaBaru) {
            item.harga = hargaBaru;
          }
        }
        const stokBaru = ekstrakStokVarianPesan(data, item.id);
        if (stokBaru !== null && item.stok !== stokBaru) {
          item.stok = stokBaru;
        }
      });
    }

    const maxKuota = Number(data.maxKuota) || statusPO.maxKuota || 0;
    const terpesan = Math.min(maxKuota, Number(data.totalTerpesan) || 0);
    let sisa = Number(data.sisaKuota);
    sisa = Number.isFinite(sisa) ? Math.max(0, sisa) : 0;

    const varianDenganStok = MENU_ES_GABIN.filter((m) => typeof m.stok === "number");
    if (varianDenganStok.length > 0) {
      const totalStokVarian = varianDenganStok.reduce((sum, m) => sum + m.stok, 0);
      sisa = Math.min(sisa, totalStokVarian);
    }

    const infoJadwal = resolveJadwalDariSheetsPesan(data);
    const rawOpen = data.isOpen === true || ["true", "open", "buka"].includes(String(data.isOpen).trim().toLowerCase());
    const lewatJadwalTutup = rawOpen && infoJadwal.lewatTanggalTutup;
    const isOpen = rawOpen && sisa > 0 && !lewatJadwalTutup;

    statusPO = {
      loaded: true,
      rawOpen,
      isOpen,
      lewatJadwalTutup,
      maxKuota,
      totalTerpesan: terpesan,
      sisaKuota: sisa,
      infoJadwal,
      pesanTutup: lewatJadwalTutup
        ? (String(data.pesanTutup || "") || "Masa Pre-Order kloter ini sudah berakhir. Nantikan kloter berikutnya ya! 🙏")
        : String(data.pesanTutup || "")
    };

    if (!isOpen && hitungTotalQty() > 0) {
      keranjang = {};
      sinkronkanKeyKeranjang();
    }

    let adaKeranjangDikurangi = false;
    if (isOpen) {
      MENU_ES_GABIN.forEach((item) => {
        const qty = keranjang[item.id] || 0;
        if (qty > 0 && typeof item.stok === "number" && qty > item.stok) {
          keranjang[item.id] = item.stok;
          adaKeranjangDikurangi = true;
        }
      });

      const totalSekarang = hitungTotalQty();
      if (totalSekarang > sisa && sisa >= 0) {
        let kelebihan = totalSekarang - sisa;
        for (let i = MENU_ES_GABIN.length - 1; i >= 0 && kelebihan > 0; i--) {
          const id = MENU_ES_GABIN[i].id;
          const potong = Math.min(keranjang[id] || 0, kelebihan);
          if (potong > 0) {
            keranjang[id] -= potong;
            kelebihan -= potong;
            adaKeranjangDikurangi = true;
          }
        }
      }
    }

    if (adaKeranjangDikurangi) {
      tampilkanToast("⚠️ Stok baru saja diperbarui, jumlah di keranjangmu disesuaikan.");
    }

    renderMenu();

    const quotaTrack = quotaFill ? quotaFill.parentElement : null;

    if (!isOpen) {
      if (quotaNumbers) {
        quotaNumbers.innerHTML = `<span style="display:inline-flex;align-items:center;gap:4px;font-size:11.5px;font-weight:800;color:#DC2626;background:#FEE2E2;padding:3px 10px;border-radius:999px;">🔒 TUTUP</span>`;
      }
      if (quotaTrack) {
        quotaTrack.style.display = "none";
      }

      if (pill) pill.classList.add("is-closed");
      if (navText) {
        if (!rawOpen) {
          navText.textContent = (infoJadwal.aktif && infoJadwal.jenisAktif === "BUKA" && infoJadwal.teksHari)
            ? `PO Ditutup • ${infoJadwal.teksHari}`
            : "PO Ditutup";
        } else if (lewatJadwalTutup) {
          navText.textContent = "Masa PO Berakhir";
        } else {
          navText.textContent = "Kuota Penuh";
        }
      }

      if (quotaSub) {
        if (!rawOpen) {
          if (infoJadwal.aktif && infoJadwal.jenisAktif === "BUKA" && infoJadwal.tanggalIndo) {
            quotaSub.innerHTML = `📅 Buka kembali: <strong>${escapeHtml(infoJadwal.tanggalIndo)}</strong> (${escapeHtml(infoJadwal.teksHari)})`;
          } else {
            quotaSub.textContent = "Menunggu jadwal kloter berikutnya. Pantau terus ya!";
          }
        } else if (lewatJadwalTutup) {
          quotaSub.textContent = "Masa Pre-Order kloter ini sudah berakhir. Nantikan kloter berikutnya ya!";
        } else {
          quotaSub.textContent = "Kuota kloter ini sudah penuh terpesan. Nantikan kloter berikutnya ya!";
        }
      }

      if (closedBanner) {
        closedBanner.classList.add("show");
        const judulBanner = lewatJadwalTutup ? "🔒 Masa PO Sudah Berakhir:" : "🔒 Pemesanan Ditutup:";
        let isiBanner = "";
        if (!rawOpen) {
          const pesanAsli = escapeHtml(statusPO.pesanTutup || "Pre-Order sedang ditutup sementara. Pantau info kloter berikutnya ya!");
          const butuhInfoJadwal = infoJadwal.aktif && infoJadwal.jenisAktif === "BUKA" && infoJadwal.teksAktif && pesanAsli.indexOf(escapeHtml(infoJadwal.teksAktif)) === -1;
          isiBanner = butuhInfoJadwal
            ? `${pesanAsli}<br>📅 <strong>${escapeHtml(infoJadwal.teksAktif)}</strong>`
            : pesanAsli;
        } else if (lewatJadwalTutup) {
          isiBanner = escapeHtml(statusPO.pesanTutup || "Masa Pre-Order kloter ini sudah berakhir. Nantikan kloter berikutnya ya!");
        } else {
          isiBanner = "Maaf, seluruh kuota pada kloter ini sudah penuh. Tunggu kloter berikutnya ya 🙏";
        }
        closedBanner.innerHTML = `<strong>${judulBanner}</strong> ${isiBanner}`;
      }
    } else {
      if (quotaNumbers) {
        quotaNumbers.textContent = `${terpesan} / ${maxKuota} pcs`;
      }
      if (quotaTrack) {
        quotaTrack.style.display = "";
      }
      const persen = maxKuota > 0 ? Math.min(100, Math.round((terpesan / maxKuota) * 100)) : 0;
      if (quotaFill) {
        quotaFill.style.width = `${persen}%`;
        quotaFill.className = "quota-fill";
        if (sisa <= 10) quotaFill.classList.add("warning");
      }

      if (pill) pill.classList.remove("is-closed");
      if (navText) {
        const infoHari = (infoJadwal.aktif && infoJadwal.jenisAktif === "TUTUP" && infoJadwal.teksHari)
          ? ` • ${infoJadwal.teksHari}`
          : "";
        navText.textContent = `Open PO • Sisa ${sisa}${infoHari}`;
      }
      if (quotaSub) {
        quotaSub.textContent = sisa <= 10
          ? `🔥 Kuota menipis! Tinggal ${sisa} pcs lagi sebelum kloter ditutup.`
          : `Tersedia ${sisa} pcs lagi dari total kuota ${maxKuota} pcs kloter ini.`;
      }
      if (closedBanner) closedBanner.classList.remove("show");
    }

    perbaruiBarJadwalCheckout();
    sinkronkanStruk();
    if (tampilkanNotif) tampilkanToast("✓ Status toko & menu diperbarui!");
  } catch (err) {
    console.warn("Gagal memuat kuota dari Google Sheets:", err);

    if (!statusPO.loaded) {
      if (pill) pill.classList.add("is-closed");
      if (navText) navText.textContent = "Tidak terhubung";
      if (quotaSub) quotaSub.textContent = "Gagal memuat kuota & stok dari toko. Periksa koneksi, lalu tekan tombol ↻.";
      if (closedBanner) {
        closedBanner.classList.add("show");
        closedBanner.innerHTML = "<strong>⚠️ Belum terhubung ke toko:</strong> data kuota belum bisa dimuat. Coba muat ulang halaman ini.";
      }
    } else if (tampilkanNotif) {
      tampilkanToast("⚠️ Gagal memperbarui, menampilkan data terakhir.");
    }
    sinkronkanStruk();
  } finally {
    sedangCekKuota = false;
  }
}

function perbaruiBarJadwalCheckout() {
  const quotaCard = document.querySelector(".quota-card");
  if (!quotaCard) return;

  let barJadwal = document.getElementById("quotaScheduleBar");
  const infoJadwal = statusPO.infoJadwal;

  const tampilkanTutup = statusPO.isOpen && infoJadwal && infoJadwal.aktif && infoJadwal.jenisAktif === "TUTUP" && infoJadwal.tanggalIndo;

  if (!tampilkanTutup) {
    if (barJadwal) barJadwal.remove();
    return;
  }

  if (!barJadwal) {
    barJadwal = document.createElement("div");
    barJadwal.id = "quotaScheduleBar";
    barJadwal.style.cssText = "margin-top:8px;padding-top:8px;border-top:1px dashed var(--border);display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;font-size:12px;font-weight:700;";
    quotaCard.appendChild(barJadwal);
  }

  barJadwal.innerHTML = `
    <span style="color:var(--choco);">📅 Dibuka sampai <strong>${escapeHtml(infoJadwal.tanggalIndo)}</strong></span>
    <span style="background:var(--ice-soft);color:var(--ice-dark);padding:3px 9px;border-radius:999px;font-weight:800;">${escapeHtml(infoJadwal.teksHari)}</span>
  `;
}

// =========================================================================
// 5. RENDER MENU RASA & INTERAKSI KERANJANG (DINAMIS DARI TAB MENU)
// =========================================================================
function renderMenu() {
  const container = document.getElementById("menuContainer");
  if (!container) return;

  container.innerHTML = MENU_ES_GABIN.map((item) => {
    const qty = statusPO.isOpen ? (keranjang[item.id] || 0) : 0;
    const isSelected = qty > 0;
    const habis = typeof item.stok === "number" && item.stok <= 0;
    const maxVarian = typeof item.stok === "number" ? item.stok : Infinity;
    const tidakBisaTambah = habis || !statusPO.isOpen || qty >= maxVarian || hitungTotalQty() >= statusPO.sisaKuota;
    const safeIdAttr = escapeHtml(item.id);
    const safeNama = escapeHtml(item.nama);

    let stockBadgeHtml = "";
    if (statusPO.isOpen && typeof item.stok === "number") {
      if (item.stok <= 0) {
        stockBadgeHtml = `<span class="flavor-stock-pill out">Habis</span>`;
      } else if (item.stok <= 5) {
        stockBadgeHtml = `<span class="flavor-stock-pill low">🔥 Sisa ${item.stok} pcs</span>`;
      } else {
        stockBadgeHtml = `<span class="flavor-stock-pill">Stok: ${item.stok} pcs</span>`;
      }
    }

    const labelTombolAwal = !statusPO.isOpen
      ? "Tutup"
      : (habis ? "Habis" : "+ Tambah");

    const kontrolHtml = qty === 0
      ? `<button type="button" class="btn-add-initial" ${habis || !statusPO.isOpen ? "disabled" : ""} onclick="ubahJumlah('${safeIdAttr}', 1, event)">${labelTombolAwal}</button>`
      : `<div class="qty-stepper">
           <button type="button" class="btn-qty minus" onclick="ubahJumlah('${safeIdAttr}', -1, event)" aria-label="Kurangi ${safeNama}">−</button>
           <span class="qty-val">${qty}</span>
           <button type="button" class="btn-qty plus" ${tidakBisaTambah ? "disabled" : ""} onclick="ubahJumlah('${safeIdAttr}', 1, event)" aria-label="Tambah ${safeNama}">+</button>
         </div>`;

    const cardBg = isSelected
      ? `linear-gradient(145deg, #FFFFFF 10%, ${escapeHtml(item.soft)} 100%)`
      : `linear-gradient(145deg, #FFFFFF 28%, ${escapeHtml(item.soft)} 100%)`;

    return `
      <article class="flavor-card frost-card ${isSelected ? "selected" : ""} ${statusPO.isOpen && habis ? "is-sold-out" : ""}"
               style="--card-accent:${escapeHtml(item.deep)}; --card-soft:${escapeHtml(item.soft)}; --card-ink:${escapeHtml(item.ink)}; background:${cardBg}; display:flex; flex-direction:column; justify-content:space-between; height:100%;">
        <div class="frost-rim" aria-hidden="true"></div>
        ${buatHtmlFrostKristal("card")}
        <div class="frost-mist-aura" aria-hidden="true">
          <span class="mist-cloud m1"></span>
          <span class="mist-cloud m2"></span>
        </div>
        <div class="flavor-top" style="flex:1;">
          <div class="flavor-info">
            <div class="flavor-tag-row" style="margin-bottom:6px; display:flex; flex-wrap:wrap; gap:5px;">
              <span class="flavor-tag">${escapeHtml(item.tag)}</span>
              ${stockBadgeHtml}
            </div>
            <h3>${safeNama}</h3>
            <p>${escapeHtml(item.deskripsi)}</p>
          </div>
          <div class="flavor-art-box">
            ${buatSvgGabin({ fill: item.fill, crumbs: item.crumbs, drip: true })}
          </div>
        </div>
        <div class="flavor-footer" style="margin-top:auto;">
          <div class="flavor-price">${formatRupiah(item.harga)} <small>/ pcs</small></div>
          ${kontrolHtml}
        </div>
      </article>
    `;
  }).join("");
}

function hitungTotalQty() {
  return Object.values(keranjang).reduce((sum, n) => sum + (Number(n) || 0), 0);
}

function hitungTotalHarga() {
  return MENU_ES_GABIN.reduce((sum, item) => sum + (keranjang[item.id] || 0) * item.harga, 0);
}

function ubahJumlah(id, delta, ev = null) {
  const item = MENU_ES_GABIN.find((m) => m.id === id);
  if (!item) return;

  if (delta > 0) {
    if (!statusPO.isOpen) {
      tampilkanToast("🔒 Maaf, Pre-Order sedang ditutup!");
      return;
    }
    if (typeof item.stok === "number" && item.stok <= 0) {
      tampilkanToast(`❌ Maaf, stok ${item.nama} sudah habis!`);
      return;
    }
    if (typeof item.stok === "number" && (keranjang[id] || 0) >= item.stok) {
      tampilkanToast(`⚠️ Stok ${item.nama} hanya tersisa ${item.stok} pcs!`);
      return;
    }
    if (hitungTotalQty() + 1 > statusPO.sisaKuota) {
      tampilkanToast(`⚠️ Sisa kuota PO tinggal ${statusPO.sisaKuota} pcs!`);
      return;
    }
    ubahAuraLatar(item);

    if (ev && ev.clientX) {
      percikRemahanGabin(ev.clientX, ev.clientY, item);
    }
  }

  keranjang[id] = Math.max(0, (keranjang[id] || 0) + delta);
  renderMenu();
  sinkronkanStruk();
}

function terapkanPaket(jenis) {
  if (!statusPO.isOpen) {
    tampilkanToast("🔒 Maaf, Pre-Order sedang ditutup!");
    return;
  }

  const tersedia = MENU_ES_GABIN.filter((m) => m.stok === null || m.stok >= 1);
  if (tersedia.length === 0) {
    tampilkanToast("⚠️ Semua varian sedang habis!");
    return;
  }

  let pilihan = [];
  if (jenis === "semua") {
    pilihan = tersedia.slice(0, statusPO.sisaKuota);
  } else if (jenis === "favorit") {
    pilihan = tersedia.slice(0, 2);
  } else if (jenis === "segar") {
    const segarItems = tersedia.filter((m) => /segar|buah|mangga|mango|strawberry|stroberi|matcha|jeruk/i.test(`${m.tag} ${m.nama} ${m.deskripsi}`));
    pilihan = (segarItems.length >= 2 ? segarItems : tersedia.slice(2).concat(tersedia)).slice(0, 2);
  }

  if (pilihan.length === 0 || pilihan.length > statusPO.sisaKuota) {
    tampilkanToast(`⚠️ Sisa kuota hanya ${statusPO.sisaKuota} pcs, tidak cukup untuk paket ini.`);
    return;
  }

  keranjang = {};
  sinkronkanKeyKeranjang();
  pilihan.forEach((item) => {
    keranjang[item.id] = 1;
  });

  if (pilihan[0]) ubahAuraLatar(pilihan[0]);

  renderMenu();
  sinkronkanStruk();
  tampilkanToast("✨ Paket varian berhasil diterapkan!");
}

function resetKeranjang() {
  keranjang = {};
  sinkronkanKeyKeranjang();
  renderMenu();
  sinkronkanStruk();
  tampilkanToast("Pilihan rasa direset.");
}

// =========================================================================
// 6. SINKRONISASI LIVE STRUK DIGITAL & VALIDASI TOMBOL
// =========================================================================
function sinkronkanStruk() {
  const totalQty = hitungTotalQty();
  const totalHarga = hitungTotalHarga();

  const listEl = document.getElementById("receiptItemsList");
  const qtyEl = document.getElementById("receiptTotalQty");
  const priceEl = document.getElementById("receiptTotalPrice");
  const btnClear = document.getElementById("btnClearCart");

  const mBarQty = document.getElementById("mBarQty");
  const mBarPrice = document.getElementById("mBarPrice");
  const btnMobileProceed = document.getElementById("btnMobileProceed");
  const btnNextStep2 = document.getElementById("btnNextToStep2");

  if (btnClear) btnClear.classList.toggle("show", totalQty > 0);
  if (qtyEl) qtyEl.textContent = `${totalQty} pcs`;
  if (mBarQty) mBarQty.textContent = `${totalQty} Es Gabin dipilih`;

  rollOdometerPrice(priceEl, totalHarga);
  rollOdometerPrice(mBarPrice, totalHarga);

  if (listEl) {
    if (totalQty === 0) {
      listEl.innerHTML = `
        <div class="receipt-empty">
          <div class="empty-logo-ghost">${buatSvgGabin({ fill: "#F38BA4", drip: true })}</div>
          <p>Belum ada Es Gabin dipilih.<br>Klik <strong>+ Tambah</strong> pada varian rasa!</p>
        </div>
      `;
    } else {
      listEl.innerHTML = MENU_ES_GABIN.filter((m) => (keranjang[m.id] || 0) > 0)
        .map((m) => {
          const q = keranjang[m.id];
          const sub = q * m.harga;
          return `
            <div class="receipt-line">
              <div class="receipt-line-left">
                <span class="receipt-dot" style="background:${escapeHtml(m.deep)};"></span>
                <span>${escapeHtml(m.pendek)} <strong>×${q}</strong></span>
              </div>
              <strong>${formatRupiah(sub)}</strong>
            </div>
          `;
        })
        .join("");
    }
  }

  const bolehLanjut = statusPO.isOpen && totalQty > 0;
  if (btnMobileProceed) {
    btnMobileProceed.disabled = !bolehLanjut;
    btnMobileProceed.textContent = !statusPO.isOpen
      ? (statusPO.loaded ? "PO Ditutup" : "Memuat...")
      : totalQty > 0
      ? "Lanjut Checkout →"
      : "Pilih Rasa";
  }
  if (btnNextStep2) {
    btnNextStep2.disabled = !bolehLanjut;
    btnNextStep2.textContent = !statusPO.isOpen
      ? (statusPO.loaded ? "🔒 Pemesanan Ditutup" : "⏳ Memuat data toko...")
      : totalQty > 0
      ? `Lanjut Isi Data (${totalQty} pcs) →`
      : "Pilih Varian Rasa Dulu";
  }

  const btnSubmit = document.getElementById("btnSubmitOrder");
  if (btnSubmit) {
    if (!statusPO.isOpen) {
      btnSubmit.disabled = true;
      btnSubmit.textContent = statusPO.loaded ? "🔒 Pre-Order Ditutup" : "⏳ Memuat data toko...";
    } else if (totalQty === 0) {
      btnSubmit.disabled = true;
      btnSubmit.textContent = "Pilih Varian Rasa Dulu";
    } else {
      btnSubmit.disabled = false;
      btnSubmit.textContent = `🚀 Pesan Sekarang (${formatRupiah(totalHarga)})`;
    }
  }
}

// =========================================================================
// 7. NAVIGASI STEPPER MOBILE (LANGKAH 1 <-> LANGKAH 2)
// =========================================================================
function pindahLangkahMobile(step) {
  const p1 = document.getElementById("panelStep1");
  const p2 = document.getElementById("panelStep2");
  const b1 = document.getElementById("mStepBtn1");
  const b2 = document.getElementById("mStepBtn2");
  const floatBar = document.getElementById("mobileFloatingBar");

  if (step === 2 && hitungTotalQty() === 0) {
    tampilkanToast("Pilih minimal 1 Es Gabin dulu ya!");
    return;
  }

  if (p1) p1.classList.toggle("active-panel", step === 1);
  if (p2) p2.classList.toggle("active-panel", step === 2);
  if (b1) b1.classList.toggle("active", step === 1);
  if (b2) b2.classList.toggle("active", step === 2);

  if (floatBar && window.innerWidth < 920) {
    floatBar.style.display = step === 1 ? "flex" : "none";
  }

  window.scrollTo({ top: 0, behavior: "smooth" });
}

// =========================================================================
// 8. PEMILIH METODE PEMBAYARAN (COD / QRIS / TRANSFER)
// =========================================================================
function pilihMetodeBayar(btnEl) {
  document.querySelectorAll(".pay-tile").forEach((t) => t.classList.remove("active"));
  btnEl.classList.add("active");

  const val = btnEl.getAttribute("data-val");
  const stamp = btnEl.getAttribute("data-stamp");
  document.getElementById("inputBayar").value = val;

  const stampEl = document.getElementById("receiptStamp");
  if (stampEl) stampEl.textContent = stamp;

  const panel = document.getElementById("paymentDetailPanel");
  if (!panel) return;

  if (val === "QRIS") {
    panel.classList.add("show");
    panel.innerHTML = `
      <strong style="font-size:13.5px; display:block;">Scan Kode QRIS di Bawah Ini</strong>
      <span style="font-size:11.5px; color:var(--choco-muted);">Klik gambar QRIS untuk memperbesar atau simpan</span>
      <div class="qris-scanner-card" onclick="bukaZoomQris()">
        <div class="laser-beam"></div>
        <img src="qris.jpg" alt="QRIS Es Gabin Lumer" />
      </div>
      <a href="qris.jpg" download="QRIS-Es-Gabin-Lumer.jpg" class="btn-copy-pill">⬇️ Simpan Gambar QRIS</a>
    `;
  } else if (val === "Transfer / E-Wallet") {
    panel.classList.add("show");
    panel.innerHTML = `
      <strong style="font-size:13.5px; display:block; margin-bottom:4px;">Transfer DANA / GoPay</strong>
      <div style="font-size:18px; font-weight:800; color:var(--ice); letter-spacing:0.03em;">${CONFIG.danaNumber}</div>
      <span style="font-size:11.5px; color:var(--choco-muted); display:block;">Kirim bukti transfer saat konfirmasi WhatsApp ya!</span>
      <button type="button" class="btn-copy-pill" onclick="salinNomor('${CONFIG.danaNumber}')">📋 Salin Nomor</button>
    `;
  } else {
    panel.classList.remove("show");
    panel.innerHTML = "";
  }
}

function salinNomor(nomor) {
  navigator.clipboard.writeText(nomor).then(() => {
    tampilkanToast(`✓ Nomor ${nomor} disalin!`);
  });
}

function bukaZoomQris() {
  document.getElementById("modalQrisZoom")?.classList.add("open");
}

function tutupZoomQris() {
  document.getElementById("modalQrisZoom")?.classList.remove("open");
}

// =========================================================================
// 9. AUTO-SAVE PROFIL PEMBELI (LOCALSTORAGE)
// =========================================================================
function simpanProfilPembeli(nama, lokasi, referensi) {
  try {
    localStorage.setItem(CONFIG.storageProfileKey, JSON.stringify({ nama, lokasi, referensi }));
  } catch (e) {}
}

function muatProfilTersimpan() {
  try {
    const raw = localStorage.getItem(CONFIG.storageProfileKey);
    if (!raw) return;
    const data = JSON.parse(raw);
    if (data.nama) document.getElementById("inputNama").value = data.nama;
    if (data.lokasi) document.getElementById("inputLokasi").value = data.lokasi;
    if (data.referensi) document.getElementById("inputReferensi").value = data.referensi;
    if (data.nama || data.lokasi) {
      document.getElementById("savedProfileBadge")?.classList.add("show");
    }
  } catch (e) {}
}

// =========================================================================
// 10. PROSES CHECKOUT -> GOOGLE SHEETS & WHATSAPP
// =========================================================================
const PESAN_STATUS_SERVER = {
  closed: "Maaf, Pre-Order baru saja ditutup.",
  full: "Maaf, kuota PO baru saja penuh.",
  stock_insufficient: "Stok salah satu varian baru saja berubah. Cek ulang pilihanmu ya."
};

async function kirimPesananKeServer(payload) {
  let errTerakhir = null;
  for (let percobaan = 0; percobaan < 2; percobaan++) {
    try {
      const res = await fetchDenganTimeout(CONFIG.googleScriptUrl, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify(payload)
      }, 15000);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return await res.json();
    } catch (err) {
      errTerakhir = err;
    }
  }
  throw errTerakhir;
}

async function prosesPesanan(e) {
  e.preventDefault();
  if (sedangKirimPesanan) return;

  const totalQty = hitungTotalQty();
  const totalHarga = hitungTotalHarga();

  if (!statusPO.loaded) {
    tampilkanToast("⏳ Data toko belum termuat, tunggu sebentar ya.");
    return;
  }
  if (!statusPO.isOpen) {
    tampilkanToast("🔒 Maaf, Pre-Order sudah ditutup!");
    return;
  }
  if (totalQty === 0) {
    tampilkanToast("Pilih minimal 1 varian rasa terlebih dahulu!");
    return;
  }
  if (totalQty > statusPO.sisaKuota) {
    tampilkanToast(`⚠️ Maaf, sisa kuota PO tinggal ${statusPO.sisaKuota} pcs!`);
    return;
  }

  for (const item of MENU_ES_GABIN) {
    const q = keranjang[item.id] || 0;
    if (q > 0 && typeof item.stok === "number" && q > item.stok) {
      tampilkanToast(`⚠️ Maaf, stok ${item.nama} tersisa ${item.stok} pcs!`);
      return;
    }
  }

  const nama = bersihkanTeks(document.getElementById("inputNama").value, CONFIG.maxLen.nama);
  const lokasi = bersihkanTeks(document.getElementById("inputLokasi").value, CONFIG.maxLen.lokasi);
  const referensi = bersihkanTeks(document.getElementById("inputReferensi").value, CONFIG.maxLen.referensi);
  const metodeBayar = document.getElementById("inputBayar").value;
  const catatan = bersihkanTeks(document.getElementById("inputCatatan").value, CONFIG.maxLen.catatan);

  if (!nama || !lokasi || !referensi) {
    tampilkanToast("Lengkapi Nama, Lokasi, dan Kenal dari Siapa dulu ya!");
    return;
  }

  simpanProfilPembeli(nama, lokasi, referensi);

  sedangKirimPesanan = true;
  const btnSubmit = document.getElementById("btnSubmitOrder");
  btnSubmit.disabled = true;
  btnSubmit.textContent = "⏳ Mencatat Pesanan...";

  const daftarItemTeks = [];
  const daftarItemHtml = [];

  MENU_ES_GABIN.forEach((m) => {
    const q = keranjang[m.id] || 0;
    if (q > 0) {
      daftarItemTeks.push(`• ${m.nama} (${q} pcs) = ${formatRupiah(q * m.harga)}`);
      daftarItemHtml.push(`<div>• ${escapeHtml(m.nama)} <strong>(${q} pcs)</strong> = ${formatRupiah(q * m.harga)}</div>`);
    }
  });

  if (!clientIdPesanan) clientIdPesanan = buatClientId();

  const payload = {
    action: "tambahPesanan",
    clientId: clientIdPesanan,
    nama,
    lokasi,
    referensi,
    items: { ...keranjang },
    mango: keranjang["mangga"] || 0,
    oreo: keranjang["Cookies&Cream"] || 0,
    matcha: keranjang["matcha"] || 0,
    strawberry: keranjang["Strawberry"] || 0,
    rincian: daftarItemTeks.join(", "),
    totalQty,
    totalHarga,
    metodeBayar,
    catatan
  };

  let hasil = null;
  try {
    hasil = await kirimPesananKeServer(payload);
  } catch (err) {
    console.error("Gagal mengirim ke Google Sheets:", err);
    sedangKirimPesanan = false;
    sinkronkanStruk();
    tampilkanToast("❌ Pesanan belum bisa dipastikan tercatat. Periksa koneksi lalu tekan tombol lagi (aman, tidak akan dobel).", 6000);
    return;
  }

  if (!hasil || hasil.status !== "success") {
    clientIdPesanan = null;
    sedangKirimPesanan = false;
    const alasan = (hasil && (hasil.message || PESAN_STATUS_SERVER[hasil.status])) || "Pesanan gagal dicatat. Coba lagi ya.";
    tampilkanToast("⚠️ " + alasan, 6000);
    await cekStatusDanKuotaPO(false);
    sinkronkanStruk();
    return;
  }

  clientIdPesanan = null;
  sedangKirimPesanan = false;

  const daftarItemVisual = [];
  MENU_ES_GABIN.forEach((m) => {
    const q = keranjang[m.id] || 0;
    if (q > 0) {
      daftarItemVisual.push({ ...m, qty: q });
    }
  });

  teksStrukTerakhir = [
    "Halo Kak! Saya mau pesan *Es Gabin Lumer* ❄️🥪",
    "",
    `*Nama:* ${nama}`,
    `*Lokasi Ketemuan:* ${lokasi}`,
    `*Kenal dari:* ${referensi}`,
    "",
    "*Rincian Pesanan:*",
    ...daftarItemTeks,
    "",
    `*Total Jumlah:* ${totalQty} pcs`,
    `*Total Bayar:* ${formatRupiah(totalHarga)}`,
    `*Pembayaran:* ${metodeBayar}`,
    catatan ? `*Catatan:* ${catatan}` : "",
    "",
    "Terima kasih! 🙏"
  ]
    .filter(Boolean)
    .join("\n");

  const waUrl = `https://wa.me/${CONFIG.whatsappAdmin}?text=${encodeURIComponent(teksStrukTerakhir)}`;

  const summaryEl = document.getElementById("finalTicketSummary");
  if (summaryEl) {
    summaryEl.innerHTML = `
      <div><strong>Pemesan:</strong> ${escapeHtml(nama)}</div>
      <div><strong>Lokasi:</strong> ${escapeHtml(lokasi)}</div>
      <div><strong>Kenal dari:</strong> ${escapeHtml(referensi)}</div>
      <hr style="border:none; border-top:1px dashed #D6CCC2; margin:8px 0;">
      ${daftarItemHtml.join("")}
      <hr style="border:none; border-top:1px dashed #D6CCC2; margin:8px 0;">
      <div><strong>Total (${totalQty} pcs):</strong> <span style="color:var(--ice); font-weight:800;">${formatRupiah(totalHarga)}</span></div>
      <div><strong>Pembayaran:</strong> ${escapeHtml(metodeBayar)}</div>
      ${catatan ? `<div><strong>Catatan:</strong> ${escapeHtml(catatan)}</div>` : ""}
    `;
  }

  const linkWaManual = document.getElementById("linkWaManual");
  if (linkWaManual) linkWaManual.href = waUrl;

  keranjang = {};
  sinkronkanKeyKeranjang();
  renderMenu();
  sinkronkanStruk();
  setTimeout(() => cekStatusDanKuotaPO(false), 600);

  try {
    await jalankanAnimasiPackingGabin(daftarItemVisual, totalQty);
  } catch (errAnim) {
    console.warn("Animasi packing gagal, lanjut ke WhatsApp:", errAnim);
  }

  document.getElementById("modalSukses")?.classList.add("open");
  window.location.href = waUrl;
}

// =========================================================================
// 11. ANIMASI PACKING ALUMINIUM FOIL & MODAL STRUK
// =========================================================================
function tungguJeda(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function pastikanOverlayPackingAda() {
  let overlay = document.getElementById("modalPackingAnim");
  if (overlay) return overlay;

  const wrapper = document.createElement("div");
  wrapper.innerHTML = `
    <div class="packing-overlay" id="modalPackingAnim" data-phase="1" aria-live="polite" role="dialog" aria-modal="true" aria-label="Proses Pengemasan Es Gabin Lumer">
      <div class="packing-card">
        <div class="packing-mist" aria-hidden="true">
          <span class="mist-cloud m1"></span>
          <span class="mist-cloud m2"></span>
        </div>
        <div class="packing-top-bar">
          <span class="packing-badge" id="packingStepBadge">❄️ TAHAP 1 / 3</span>
          <span class="packing-qty-pill" id="packingQtyPill">0 pcs</span>
        </div>
        <div class="packing-stage" id="packingStage"></div>
        <div class="packing-recorded-stamp" id="packingRecordedStamp">
          <span class="stamp-check">✅</span>
          <div>
            <strong>PESANAN TERCATAT!</strong>
            <small>Kuota &amp; stok varian otomatis diperbarui</small>
          </div>
        </div>
        <div class="packing-status-copy">
          <h3 id="packingTitle">Menyiapkan Es Gabin Pilihanmu...</h3>
          <p id="packingDesc">Meracik varian rasa sesuai pesananmu</p>
        </div>
        <div class="packing-progress-steps">
          <div class="p-step active" id="pStep1">
            <span class="p-step-dot">1</span>
            <span>Siapkan Rasa</span>
          </div>
          <div class="p-step-line" id="pLine1"></div>
          <div class="p-step" id="pStep2">
            <span class="p-step-dot">2</span>
            <span>Bungkus Foil</span>
          </div>
          <div class="p-step-line" id="pLine2"></div>
          <div class="p-step" id="pStep3">
            <span class="p-step-dot">3</span>
            <span>Tercatat &amp; WA</span>
          </div>
        </div>
      </div>
    </div>
  `;
  overlay = wrapper.firstElementChild;
  document.body.appendChild(overlay);
  return overlay;
}

async function jalankanAnimasiPackingGabin(daftarItemVisual, totalQty) {
  const overlay = pastikanOverlayPackingAda();
  const stage = document.getElementById("packingStage");
  const badge = document.getElementById("packingStepBadge");
  const qtyPill = document.getElementById("packingQtyPill");
  const titleEl = document.getElementById("packingTitle");
  const descEl = document.getElementById("packingDesc");
  const s1 = document.getElementById("pStep1");
  const s2 = document.getElementById("pStep2");
  const s3 = document.getElementById("pStep3");
  const l1 = document.getElementById("pLine1");
  const l2 = document.getElementById("pLine2");

  if (!overlay || !stage) return;

  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const tTahap1 = reduced ? 400 : 1600;
  const tTahap2 = reduced ? 450 : 2100;
  const tTahap3 = reduced ? 500 : 2100;

  let unitVisual = [];
  if (totalQty <= 4) {
    daftarItemVisual.forEach((item) => {
      for (let i = 0; i < item.qty; i++) {
        unitVisual.push({ ...item, showCount: false });
      }
    });
  } else {
    unitVisual = daftarItemVisual.map((item) => ({ ...item, showCount: true }));
  }

  const itemsHtml = unitVisual
    .map((item, idx) => {
      const countBadge = item.showCount
        ? `<span class="pack-count-pill">×${item.qty}</span>`
        : "";
      return `
        <div class="pack-item" style="--delay:${idx * 130}ms; --flavor-fill:${escapeHtml(item.fill)}; --flavor-deep:${escapeHtml(item.deep)};">
          <div class="pack-gabin-wrap">
            <div class="pack-gabin-art">
              ${buatSvgGabin({ fill: item.fill, crumbs: item.crumbs, drip: true })}
            </div>
            <div class="pack-foil-wrapper">
              <div class="pack-foil-crimp top"></div>
              <div class="pack-foil-body">
                <div class="pack-foil-sheen"></div>
                <div class="pack-foil-label">
                  <span class="foil-brand">ES GABIN LUMER</span>
                  <span class="foil-flavor">${escapeHtml(item.pendek.toUpperCase())}</span>
                  <span class="foil-seal">❄️ FOIL SEALED</span>
                </div>
              </div>
              <div class="pack-foil-crimp bottom"></div>
            </div>
          </div>
          <div class="pack-item-caption">
            <span class="pack-dot" style="background:${escapeHtml(item.deep)};"></span>
            <span>${escapeHtml(item.pendek)}</span>
            ${countBadge}
          </div>
        </div>
      `;
    })
    .join("");

  stage.innerHTML = `${buatHtmlFrostKristal("stage")}${itemsHtml}`;

  overlay.setAttribute("data-phase", "1");
  if (qtyPill) qtyPill.textContent = `${totalQty} pcs`;
  if (badge) badge.textContent = "❄️ TAHAP 1 / 3";
  if (titleEl) titleEl.textContent = `Menyiapkan ${totalQty} Es Gabin Pilihanmu...`;
  if (descEl) {
    const namaRasaGabung = daftarItemVisual.map((i) => i.pendek).join(" & ");
    descEl.textContent = `Varian ${namaRasaGabung} siap dikemas dingin!`;
  }

  [s1, s2, s3].forEach((el) => el && el.classList.remove("active", "done"));
  [l1, l2].forEach((el) => el && el.classList.remove("active", "done"));
  if (s1) s1.classList.add("active");

  document.body.classList.add("is-packing-active");
  overlay.classList.add("open");

  try {
    await tungguJeda(tTahap1);

    overlay.setAttribute("data-phase", "2");
    if (badge) badge.textContent = "🛡️ TAHAP 2 / 3";
    if (titleEl) titleEl.textContent = "Membungkus dengan Aluminium Foil...";
    if (descEl) descEl.textContent = "Menjaga sensasi dingin & lumer tetap maksimal sampai tujuan";
    if (s1) {
      s1.classList.remove("active");
      s1.classList.add("done");
    }
    if (l1) l1.classList.add("active");
    if (s2) s2.classList.add("active");

    const stageRect = stage.getBoundingClientRect();
    percikRemahanGabin(
      stageRect.left + stageRect.width / 2,
      stageRect.top + stageRect.height / 2,
      daftarItemVisual[0]
    );

    await tungguJeda(tTahap2);

    overlay.setAttribute("data-phase", "3");
    if (badge) badge.textContent = "✅ TAHAP 3 / 3";
    if (titleEl) titleEl.textContent = "Pesanan Tercatat! Membuka WhatsApp...";
    if (descEl) descEl.textContent = "Mengarahkan langsung ke chat WhatsApp penjual sekarang";
    if (s2) {
      s2.classList.remove("active");
      s2.classList.add("done");
    }
    if (l1) {
      l1.classList.remove("active");
      l1.classList.add("done");
    }
    if (l2) l2.classList.add("done");
    if (s3) s3.classList.add("done");

    percikRemahanGabin(
      stageRect.left + stageRect.width / 2,
      stageRect.top + stageRect.height / 2,
      daftarItemVisual[daftarItemVisual.length - 1]
    );

    await tungguJeda(tTahap3);
  } finally {
    overlay.classList.remove("open");
    document.body.classList.remove("is-packing-active");
  }
}

function tutupModalSukses() {
  document.getElementById("modalSukses")?.classList.remove("open");
  pindahLangkahMobile(1);
}

function salinStrukWA() {
  if (!teksStrukTerakhir) return;
  navigator.clipboard.writeText(teksStrukTerakhir).then(() => {
    tampilkanToast("✓ Format pesanan disalin! Tinggal tempel di WhatsApp.");
  });
}

function salinTeksPesanan() {
  salinStrukWA();
}