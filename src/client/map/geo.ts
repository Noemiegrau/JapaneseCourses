/* geo.ts — ce que la section « Voyage » sait de la géographie : régions, genres de lieux, distances, recherche,
   escale du jour, rangs du passeport. Rien ici ne dépend de Leaflet ni de React. */
import type { Place, PlaceKind, RegionId, Ruby } from "../../shared/places/index.ts";
import { rubyKana, rubyPlain } from "../../shared/places/index.ts";

export type LatLngTuple = [number, number];
export type BoundsTuple = [LatLngTuple, LatLngTuple];

/** Le Japon, de Yonaguni (122,9° E) à l'est de Hokkaidō, du sud des Yaeyama au cap Sōya. */
export const JAPAN: BoundsTuple = [[24.0, 122.9], [45.55, 145.85]];
/** Un peu de mer autour, pour que la carte ne se bloque pas pile au bord. */
export const JAPAN_MAX: BoundsTuple = [[19.5, 117.5], [49.5, 151]];

export interface RegionInfo { id: RegionId; jp: string; kana: string; fr: string; bounds: BoundsTuple; label: LatLngTuple }
/* Cadres saisis à la main : ceux calculés depuis les contours engloberaient les îles lointaines (Ogasawara, Daitō). */
export const REGIONS: RegionInfo[] = [
  { id: "hokkaido", jp: "北海道", kana: "ほっかいどう", fr: "Hokkaidō", bounds: [[41.35, 139.3], [45.55, 145.85]], label: [43.55, 142.9] },
  { id: "tohoku", jp: "東北", kana: "とうほく", fr: "Tōhoku", bounds: [[36.8, 139.2], [41.6, 142.1]], label: [39.35, 140.75] },
  { id: "kanto", jp: "関東", kana: "かんとう", fr: "Kantō", bounds: [[34.85, 138.45], [37.2, 140.9]], label: [36.25, 139.75] },
  { id: "chubu", jp: "中部", kana: "ちゅうぶ", fr: "Chūbu", bounds: [[34.6, 135.95], [38.6, 139.9]], label: [36.2, 137.6] },
  { id: "kansai", jp: "関西", kana: "かんさい", fr: "Kansai", bounds: [[33.4, 134.25], [35.8, 136.95]], label: [34.55, 135.65] },
  { id: "chugoku", jp: "中国", kana: "ちゅうごく", fr: "Chūgoku", bounds: [[33.7, 130.8], [35.7, 134.5]], label: [35.0, 132.9] },
  { id: "shikoku", jp: "四国", kana: "しこく", fr: "Shikoku", bounds: [[32.7, 132.0], [34.5, 134.8]], label: [33.65, 133.45] },
  { id: "kyushu", jp: "九州", kana: "きゅうしゅう", fr: "Kyūshū", bounds: [[30.9, 129.5], [34.0, 132.1]], label: [32.55, 130.95] },
  { id: "okinawa", jp: "沖縄", kana: "おきなわ", fr: "Okinawa", bounds: [[24.0, 122.9], [27.0, 128.4]], label: [26.3, 126.2] },
];
export const REGION_BY_ID = Object.fromEntries(REGIONS.map(r => [r.id, r])) as Record<RegionId, RegionInfo>;

export interface KindInfo { fr: string; jp: Ruby; color: string; icon: string }
/* Une couleur par genre (lisible avec une icône blanche, dans les deux thèmes) et une icône dessinée sur 24 × 24. */
export const KINDS: Record<PlaceKind, KindInfo> = {
  temple: { fr: "Temple", jp: "お{寺|てら}", color: "#b5602b",
    icon: "M12 2.5v2.4M5.5 8.2 12 5l6.5 3.2M7.8 8.4v3M16.2 8.4v3M4.5 13.6 12 10.8l7.5 2.8M7.5 13.9v3.3M16.5 13.9v3.3M3.5 19.2 12 16.6l8.5 2.6M10 19v2.5h4V19" },
  sanctuaire: { fr: "Sanctuaire", jp: "{神社|じんじゃ}", color: "#d4372a",
    icon: "M3 5.2c4 1.2 14 1.2 18 0M4.8 9.4h14.4M7 6.1V21M17 6.1V21M12 6.6v2.8" },
  chateau: { fr: "Château", jp: "お{城|しろ}", color: "#3d4f8f",
    icon: "M3.5 21h17M6 21v-5.5h12V21M4.5 15.5 12 11.3l7.5 4.2M8 11.6V8.5h8v3.1M6.8 8.6 12 5.2l5.2 3.4M12 5.2V3M10.4 21v-3h3.2v3" },
  nature: { fr: "Nature", jp: "{自然|しぜん}", color: "#2e8a4d",
    icon: "M2.5 19.5 9.2 7.8l4 6.4 2.6-3.6 5.7 8.9zM6.9 11.8l2.3 1.4 2-1.5" },
  ville: { fr: "Ville", jp: "{町|まち}", color: "#56658a",
    icon: "M3 21h18M4.5 21V9.5h5.5V21M10 21V4h7.5v17M17.5 12h2.5v9M6.8 12.5h1M6.8 15.5h1M13 7.5h1.5M13 11h1.5M13 14.5h1.5" },
  gare: { fr: "Gare", jp: "{駅|えき}", color: "#1f62d6",
    icon: "M8 3h8a3.5 3.5 0 0 1 3.5 3.5v7A3.5 3.5 0 0 1 16 17H8a3.5 3.5 0 0 1-3.5-3.5v-7A3.5 3.5 0 0 1 8 3zM4.5 10h15M8.5 13.6h.01M15.5 13.6h.01M8.5 17 6.5 21M15.5 17l2 4" },
  restaurant: { fr: "Restaurant", jp: "{食堂|しょくどう}", color: "#d9800d",
    icon: "M3 11.5h18a9 9 0 0 1-18 0zM8.5 20.5h7M13 3.2l-2.4 8.1M19.5 4.2l-6 7.1" },
  marche: { fr: "Marché", jp: "{市場|いちば}", color: "#bb5730",
    icon: "M2.5 12c3-4.8 9-6 13.8-2.9L21 6v12l-4.7-3.1C11.5 18 5.5 16.8 2.5 12zM7.5 11.3h.01" },
  musee: { fr: "Musée", jp: "{博物館|はくぶつかん}", color: "#6d55c9",
    icon: "M3 9 12 4l9 5M5.2 9.5v8.5M9.7 9.5v8.5M14.3 9.5v8.5M18.8 9.5v8.5M3 20.5h18" },
  onsen: { fr: "Onsen", jp: "{温泉|おんせん}", color: "#0d8a99",
    icon: "M8 3.5c-1.6 2 1.6 3.6 0 6M12 2.8c-1.6 2 1.6 3.6 0 6M16 3.5c-1.6 2 1.6 3.6 0 6M4 13.5c0 4.2 3.6 6.8 8 6.8s8-2.6 8-6.8M6.6 12.8c1.4 1 3.2 1.6 5.4 1.6s4-.6 5.4-1.6" },
  histoire: { fr: "Histoire", jp: "{歴史|れきし}", color: "#86683a",
    icon: "M7 3.5h10.5a2 2 0 0 1 2 2V17M7 3.5a2 2 0 0 0-2 2V8h4M7 3.5a2 2 0 0 1 2 2v12.8a2.2 2.2 0 0 0 2.2 2.2h8a2 2 0 0 0 2-2v-.8H11M12 8.5h4.5M12 11.8h4.5" },
  festival: { fr: "Fête", jp: "お{祭|まつ}り", color: "#d93a73",
    icon: "M12 2v2M9 4h6M9 20h6M12 20v2M8.2 4.5c-3.2 2.2-3.2 12.8 0 15h7.6c3.2-2.2 3.2-12.8 0-15zM5.9 9h12.2M5.9 15h12.2" },
  quartier: { fr: "Quartier", jp: "{町並|まちな}み", color: "#8d4fb8",
    icon: "M2.8 5h18.4M4 5v15.5h16V5M4 9h16M8 9v4.2M12 9v4.2M16 9v4.2M9.6 20.5v-4.3h4.8v4.3" },
};
export const KIND_ORDER = Object.keys(KINDS) as PlaceKind[];
export const kindOf = (k: string): KindInfo => KINDS[k as PlaceKind] || KINDS.ville;

export const LEVELS: Record<1 | 2 | 3, string> = { 1: "Presque tout en kana", 2: "Kanji simples", 3: "Phrases plus longues" };

/** Distance à vol d'oiseau, en kilomètres. */
export function km(a: { lat: number; lng: number }, b: { lat: number; lng: number }): number {
  const R = 6371, rad = Math.PI / 180;
  const dLat = (b.lat - a.lat) * rad, dLng = (b.lng - a.lng) * rad;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(h)));
}
export function kmLabel(d: number): string {
  if (d < 1) return Math.max(50, Math.round(d * 20) * 50) + " m";
  if (d < 10) return d.toFixed(1).replace(".", ",") + " km";
  return Math.round(d).toLocaleString("fr-FR") + " km";
}

/* ---------- recherche ---------- */
/** Minuscules, sans accents ni macrons, katakana → hiragana, sans espaces ni tirets. */
export function norm(s: string): string {
  let out = "";
  for (const ch of s.normalize("NFKD").toLowerCase()) {
    const c = ch.charCodeAt(0);
    if (c >= 0x300 && c <= 0x36f) continue;
    if (c >= 0x30a1 && c <= 0x30f6) { out += String.fromCharCode(c - 0x60); continue; }
    if (/[\s\-'’・·.,()「」『』\u3000]/.test(ch)) continue;
    out += ch;
  }
  return out;
}
const HAY = new WeakMap<Place, string>();
function hay(p: Place): string {
  let h = HAY.get(p);
  if (h === undefined) {
    h = [p.name.fr, rubyPlain(p.name.jp), rubyKana(p.name.jp), p.city.fr, rubyPlain(p.city.jp), rubyKana(p.city.jp),
      rubyPlain(p.pref), rubyKana(p.pref), REGION_BY_ID[p.region]?.fr || "", p.id].map(norm).join("|");
    HAY.set(p, h);
  }
  return h;
}
/** Lieux qui correspondent à la recherche, les noms qui commencent par le texte d'abord. */
export function search(places: Place[], q: string): Place[] {
  const n = norm(q);
  if (!n) return places;
  const scored: [Place, number][] = [];
  for (const p of places) {
    const h = hay(p), i = h.indexOf(n);
    if (i < 0) continue;
    scored.push([p, i === 0 || h[i - 1] === "|" ? 0 : 1]);
  }
  return scored.sort((a, b) => a[1] - b[1]).map(x => x[0]);
}

/* ---------- filtres ---------- */
export interface Filters { kinds: PlaceKind[]; levels: (1 | 2 | 3)[]; todo: boolean }
export const NO_FILTERS: Filters = { kinds: [], levels: [], todo: false };
export const filterCount = (f: Filters): number => f.kinds.length + f.levels.length + (f.todo ? 1 : 0);
export function applyFilters(places: Place[], f: Filters, visited: Record<string, string>): Place[] {
  if (!filterCount(f)) return places;
  return places.filter(p => (!f.kinds.length || f.kinds.includes(p.kind)) && (!f.levels.length || f.levels.includes(p.level)) && (!f.todo || !visited[p.id]));
}

/* ---------- escale du jour, lieu suivant ---------- */
function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
/** Un lieu choisi d'après la date, de préférence pas encore visité. Le même toute la journée. */
export function dailyPick(places: Place[], visited: Record<string, string>, day: string): Place | null {
  if (!places.length) return null;
  const todo = places.filter(p => !visited[p.id]);
  const pool = (todo.length ? todo : places).slice().sort((a, b) => (a.id < b.id ? -1 : 1));
  return pool[hash(day) % pool.length]!;
}
/** Le lieu non visité le plus proche (à défaut, le plus proche tout court). */
export function nearest(places: Place[], from: Place, visited: Record<string, string>): Place | null {
  let best: Place | null = null, bestD = Infinity, any: Place | null = null, anyD = Infinity;
  for (const p of places) {
    if (p.id === from.id) continue;
    const d = km(from, p);
    if (d < anyD) { anyD = d; any = p; }
    if (!visited[p.id] && d < bestD) { bestD = d; best = p; }
  }
  return best || any;
}

/* ---------- passeport ---------- */
export interface Rank { min: number; jp: Ruby; fr: string }
export const RANKS: Rank[] = [
  { min: 1, jp: "{旅人|たびびと}", fr: "Voyageur" },
  { min: 10, jp: "{冒険家|ぼうけんか}", fr: "Aventurier" },
  { min: 25, jp: "{案内人|あんないにん}", fr: "Guide" },
  { min: 50, jp: "{達人|たつじん}", fr: "Expert" },
];
export const MASTER: Rank = { min: Infinity, jp: "{日本通|にほんつう}", fr: "Connaisseur du Japon" };
/** Rang atteint (null avant le premier tampon) et le suivant, avec le nombre de lieux qu'il demande. */
export function rankOf(n: number, total: number): { cur: Rank | null; next: Rank | null; nextAt: number } {
  const ladder = RANKS.filter(r => r.min < total).concat({ ...MASTER, min: Math.max(1, total) });
  let cur: Rank | null = null, next: Rank | null = null;
  for (const r of ladder) { if (total > 0 && n >= r.min) cur = r; else { next = r; break; } }
  return { cur, next, nextAt: next ? next.min : 0 };
}

/** Projection de Mercator simplifiée (en degrés), pour dessiner de petites cartes en SVG. */
export const merc = (lat: number): number => (180 / Math.PI) * Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360));
