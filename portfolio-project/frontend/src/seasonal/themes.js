/* ------------------------------------------------------------------ */
/* SEASONAL THEMES CONFIGURATION                                      */
/* ------------------------------------------------------------------ */
/*
 * Supports previewing any theme via URL query parameter, e.g.:
 *   ?theme=christmas | ?theme=newyear | ?theme=avurudu | ?theme=vesak | ?theme=poson
 *   ?theme=earth-day | ?theme=hacktoberfest | ?theme=telecom-day
 *   ?theme=photography-day | ?theme=design-day
 *   ?theme=march-equinox | ?theme=june-solstice
 *   ?theme=september-equinox | ?theme=december-solstice
 *   ?theme=perseids | ?theme=geminids | ?theme=default
 */

export const DEFAULT_THEME = {
  id: "default",
  name: "Default",
  effect: "particles",
  badge: "Open to Software Engineering & Data roles",
  badgeClass: "text-violet-300 bg-violet-500/10 border-violet-500/20",
  blobs: ["bg-indigo-600/25", "bg-violet-600/20", "bg-cyan-500/20"],
  palette: [],
};

export const SEASONAL_THEMES = {
  default: DEFAULT_THEME,

  christmas: {
    id: "christmas",
    name: "Christmas",
    effect: "snow",
    badge: "Merry Christmas & Happy Holidays \u00b7 Open to roles",
    badgeClass: "text-emerald-200 bg-emerald-500/10 border-emerald-400/25",
    blobs: ["bg-red-600/20", "bg-emerald-600/20", "bg-amber-400/15"],
    palette: ["#FFFFFF", "#E0F2FE", "#F87171", "#34D399", "#FBBF24"],
  },

  newyear: {
    id: "newyear",
    name: "New Year & Year-End Wrap",
    effect: "fireworks",
    badge: "Happy New Year \u00b7 Open to SWE & Data roles",
    badgeClass: "text-amber-200 bg-amber-500/10 border-amber-400/25",
    blobs: ["bg-amber-500/20", "bg-violet-600/25", "bg-cyan-500/20"],
    palette: ["#FBBF24", "#A78BFA", "#22D3EE", "#FDE68A", "#F472B6"],
  },

  avurudu: {
    id: "avurudu",
    name: "Sinhala & Tamil New Year",
    effect: "sparks",
    badge: "Suba Aluth Avuruddak \u00b7 Open to roles",
    badgeClass: "text-amber-200 bg-amber-500/10 border-amber-400/30",
    blobs: ["bg-amber-500/25", "bg-orange-500/20", "bg-red-600/15"],
    palette: ["#FBBF24", "#F59E0B", "#FB923C", "#FDE047", "#EF4444"],
  },

  vesak: {
    id: "vesak",
    name: "Vesak Poya",
    effect: "lanterns",
    badge: "Happy Vesak \u00b7 Open to SWE & Data roles",
    badgeClass: "text-amber-200 bg-amber-500/10 border-amber-400/25",
    blobs: ["bg-amber-500/15", "bg-indigo-600/20", "bg-rose-500/15"],
    palette: ["#3B82F6", "#FACC15", "#F43F5E", "#F8FAFC", "#FB923C"],
  },

  poson: {
    id: "poson",
    name: "Poson Poya",
    effect: "moon-glow",
    badge: "Poson Poya Blessings \u00b7 Open to roles",
    badgeClass: "text-sky-200 bg-sky-500/10 border-sky-400/25",
    blobs: ["bg-sky-400/15", "bg-indigo-600/20", "bg-amber-200/10"],
    palette: ["#F8FAFC", "#E2E8F0", "#BAE6FD", "#FEF08A"],
  },

  "earth-day": {
    id: "earth-day",
    name: "World Earth Day",
    effect: "leaves",
    badge: "World Earth Day \u00b7 Building sustainably",
    badgeClass: "text-emerald-300 bg-emerald-500/10 border-emerald-400/25",
    blobs: ["bg-emerald-600/20", "bg-teal-500/20", "bg-sky-500/15"],
    palette: ["#34D399", "#10B981", "#2DD4BF", "#A7F3D0", "#38BDF8"],
  },

  hacktoberfest: {
    id: "hacktoberfest",
    name: "Hacktoberfest",
    effect: "code-matrix",
    badge: "Hacktoberfest \u00b7 Open source season",
    badgeClass: "text-orange-200 bg-orange-500/10 border-orange-400/25",
    blobs: ["bg-orange-600/20", "bg-violet-600/20", "bg-teal-500/15"],
    palette: ["#FB923C", "#F43F5E", "#2DD4BF", "#A78BFA", "#FDBA74"],
  },

  "telecom-day": {
    id: "telecom-day",
    name: "World Telecom & Info Society Day",
    effect: "signals",
    badge: "World Telecom & Info Society Day",
    badgeClass: "text-cyan-300 bg-cyan-500/10 border-cyan-400/25",
    blobs: ["bg-cyan-500/25", "bg-blue-600/20", "bg-indigo-600/20"],
    palette: ["#22D3EE", "#38BDF8", "#60A5FA", "#818CF8"],
  },

  "photography-day": {
    id: "photography-day",
    name: "World Photography Day",
    effect: "bokeh",
    badge: "World Photography Day \u00b7 Capturing moments",
    badgeClass: "text-amber-100 bg-amber-400/10 border-amber-300/25",
    blobs: ["bg-amber-500/15", "bg-rose-500/15", "bg-cyan-500/15"],
    palette: ["#FDE68A", "#FBCFE8", "#BAE6FD", "#FED7AA", "#FFFFFF"],
  },

  "design-day": {
    id: "design-day",
    name: "World Design Day",
    effect: "geometry",
    badge: "World Design Day \u00b7 Crafting interfaces",
    badgeClass: "text-fuchsia-200 bg-fuchsia-500/10 border-fuchsia-400/25",
    blobs: ["bg-fuchsia-600/20", "bg-violet-600/20", "bg-cyan-500/20"],
    palette: ["#E879F9", "#38BDF8", "#A78BFA", "#FB7185", "#FCD34D"],
  },

  "march-equinox": {
    id: "march-equinox",
    name: "March Equinox",
    effect: "equinox",
    badge: "March Equinox \u00b7 Balance of day & night",
    badgeClass: "text-teal-200 bg-teal-500/10 border-teal-400/25",
    blobs: ["bg-teal-500/20", "bg-indigo-600/20", "bg-emerald-400/15"],
    palette: ["#2DD4BF", "#A78BFA", "#6EE7B7", "#FDE68A"],
  },

  "june-solstice": {
    id: "june-solstice",
    name: "June Solstice",
    effect: "sun-rays",
    badge: "June Solstice \u00b7 Longest light of the year",
    badgeClass: "text-amber-200 bg-amber-500/10 border-amber-400/25",
    blobs: ["bg-amber-500/25", "bg-yellow-500/15", "bg-orange-500/15"],
    palette: ["#FDE047", "#FBBF24", "#FB923C", "#FEF3C7"],
  },

  "september-equinox": {
    id: "september-equinox",
    name: "September Equinox",
    effect: "equinox",
    badge: "September Equinox \u00b7 Shift of seasons",
    badgeClass: "text-amber-200 bg-amber-500/10 border-amber-400/25",
    blobs: ["bg-amber-600/20", "bg-indigo-600/20", "bg-rose-500/15"],
    palette: ["#F59E0B", "#818CF8", "#FB7185", "#FDE68A"],
  },

  "december-solstice": {
    id: "december-solstice",
    name: "December Solstice",
    effect: "frost",
    badge: "December Solstice \u00b7 Quiet winter skies",
    badgeClass: "text-sky-200 bg-sky-500/10 border-sky-400/25",
    blobs: ["bg-sky-500/20", "bg-indigo-700/25", "bg-slate-400/15"],
    palette: ["#E0F2FE", "#BAE6FD", "#7DD3FC", "#FFFFFF"],
  },

  perseids: {
    id: "perseids",
    name: "Perseids Meteor Shower",
    effect: "meteors",
    badge: "Perseids Meteor Shower \u00b7 August night skies",
    badgeClass: "text-indigo-200 bg-indigo-500/10 border-indigo-400/25",
    blobs: ["bg-indigo-700/25", "bg-violet-700/25", "bg-fuchsia-600/15"],
    palette: ["#F8FAFC", "#C4B5FD", "#A5B4FC", "#FBCFE8"],
  },

  geminids: {
    id: "geminids",
    name: "Geminids Meteor Shower",
    effect: "meteors",
    badge: "Geminids Meteor Shower \u00b7 December skies",
    badgeClass: "text-cyan-200 bg-cyan-500/10 border-cyan-400/25",
    blobs: ["bg-indigo-700/25", "bg-cyan-600/20", "bg-blue-700/20"],
    palette: ["#F8FAFC", "#67E8F9", "#93C5FD", "#FDE68A"],
  },
};

/*
 * Sri Lanka Poya dates (MM-DD ranges [start, end]).
 * Full moon Poya dates shift each year; update yearly from the official
 * Sri Lanka Government Gazette.
 */
const VESAK_DATES = {
  2026: [[5, 29], [6, 1]],
  2027: [[5, 19], [5, 20]],
  2028: [[5, 23], [5, 24]],
  2029: [[5, 13], [5, 14]],
  2030: [[5, 3], [5, 4]],
};

const POSON_DATES = {
  2026: [[6, 29], [6, 29]],
  2027: [[6, 18], [6, 18]],
  2028: [[6, 22], [6, 22]],
  2029: [[6, 11], [6, 11]],
  2030: [[6, 1], [6, 1]],
};

function toMonthDay(month, day) {
  return month * 100 + day;
}

function isInYearRange(table, year, md) {
  const range = table[year];
  if (!range) return false;
  const [[sm, sd], [em, ed]] = range;
  return md >= toMonthDay(sm, sd) && md <= toMonthDay(em, ed);
}

function getColomboDateParts() {
  try {
    const parts = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Colombo",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).formatToParts(new Date());

    const get = (type) => Number(parts.find((p) => p.type === type)?.value);
    return { year: get("year"), month: get("month"), day: get("day") };
  } catch {
    const now = new Date();
    return { year: now.getFullYear(), month: now.getMonth() + 1, day: now.getDate() };
  }
}

export function getThemeOverrideFromUrl() {
  if (typeof window === "undefined") return null;
  const param = new URLSearchParams(window.location.search).get("theme");
  if (!param) return null;
  const key = param.trim().toLowerCase();
  return SEASONAL_THEMES[key] || null;
}

export function getActiveSeasonalTheme() {
  const override = getThemeOverrideFromUrl();
  if (override) return override;

  const { year, month, day } = getColomboDateParts();
  const md = toMonthDay(month, day);

  // Highest priority: major cultural / year-end holidays & Poya days
  // Christmas runs across the whole month of December (Dec 1-31)
  if (month === 12) return SEASONAL_THEMES.christmas;
  // New Year takes over Jan 1-5 (and Dec 26-31 can be previewed via ?theme=newyear)
  if (md >= 101 && md <= 105) return SEASONAL_THEMES.newyear;
  if (md >= 413 && md <= 414) return SEASONAL_THEMES.avurudu;
  if (isInYearRange(VESAK_DATES, year, md)) return SEASONAL_THEMES.vesak;
  if (isInYearRange(POSON_DATES, year, md)) return SEASONAL_THEMES.poson;

  // Single-day international & astronomical events
  // Note: December Solstice (Dec 21) and Geminids (Dec) are kept in SEASONAL_THEMES
  // for ?theme= preview, while Christmas runs automatically across all of December.
  if (md === 320) return SEASONAL_THEMES["march-equinox"];
  if (md === 422) return SEASONAL_THEMES["earth-day"];
  if (md === 427) return SEASONAL_THEMES["design-day"];
  if (md === 517) return SEASONAL_THEMES["telecom-day"];
  if (md === 621) return SEASONAL_THEMES["june-solstice"];
  if (md === 819) return SEASONAL_THEMES["photography-day"];
  if (md === 922) return SEASONAL_THEMES["september-equinox"];

  // Month-long events & meteor showers
  if (month === 10) return SEASONAL_THEMES.hacktoberfest;
  if (month === 8) return SEASONAL_THEMES.perseids;

  return DEFAULT_THEME;
}
