/* core.ts — le contenu du programme et tout ce qu'on en déduit : cartes, quiz, phrases d'écoute, clés audio, dates.
   Sans DOM ni réseau : utilisé par l'interface, par le serveur, par les tests et par outils/generer-audio.mjs. */
import { D, EX, K, WK } from "./data.ts";

export { D, EX, K, WK };
export const N = D.length; // 90

/* ---------- types ---------- */
export interface Voc { jp: string; fr: string }
export interface Kana { jp: string; r: string }
export interface Reading { disp: string; say: string }
export interface KanjiInfo { c: string; fr: string; readings: Reading[] }
export type CardType = "kana" | "kanji" | "mot";
export interface Card { id: string; t: CardType; f: string; b: string }
export type Example = [jp: string, fr: string];

/* ---------- contenu ---------- */
export const pV = (s?: string): Voc[] =>
  s ? s.split(";").map(p => { const i = p.indexOf("="); return { jp: p.slice(0, i), fr: p.slice(i + 1) }; }) : [];
export const pKana = (s?: string): Kana[] =>
  s ? s.split(" ").map(t => { const m = t.match(/^([^a-z]+)([a-z]+)$/)!; return { jp: m[1]!, r: m[2]! }; }) : [];
export const kanjiOf = (i: number): string[] => Array.from(D[i]!.k || "");
export const isBilan = (i: number): boolean => (i + 1) % 7 === 0 && i < 84;
export const weekOf = (i: number): number => Math.floor(i / 7);
export const profOf = (i: number): "a" | "b" => (i % 2 === 0 ? "a" : "b");
export const exOf = (v: Voc): Example | null => EX[v.jp + "|" + v.fr] || EX[v.jp] || null;
export const isKatakana = (s: string): boolean => /^[゠-ヿ]+$/.test(s);

export function kanjiInfo(c: string): KanjiInfo {
  const s = K[c] || "";
  const i = s.indexOf(" — ");
  const fr = i < 0 ? s : s.slice(0, i);
  const readings = (i < 0 ? "" : s.slice(i + 3)).split("・").filter(Boolean)
    .map(r => ({ disp: r, say: r.replace(/[()（）]/g, "") }));
  return { c, fr, readings };
}
/** Première lecture d'un kanji, telle qu'on la prononce. */
export const kanjiSay = (c: string): string => kanjiInfo(c).readings[0]?.say || c;

/* Découpe un paragraphe en phrases (pour l'afficher ligne par ligne).
   Sans « lookbehind » dans l'expression : Safari ne le comprend que depuis iOS 16.4. */
export const splitSentences = (s: string): string[] =>
  String(s || "").replace(/([.!?。？！])\s+(?=[A-ZÀ-Ý0-9「«(])/g, "$1\u0001").split("\u0001").filter(Boolean);

/* Programme d'écoute : calculé une fois. */
export const EC: string[] = [];
{
  let L = 0, k = 0;
  for (let i = 0; i < N; i++) {
    const e = D[i]!.e;
    if (e) { EC[i] = e; continue; }
    if (isBilan(i)) { EC[i] = "Shadowing : reprenez la leçon NHK de la semaine qui vous a plu le plus et répétez en même temps que l'audio, une demi-seconde derrière."; continue; }
    if (i >= 21 && k % 4 === 1) {
      EC[i] = i < 55
        ? "Lecture facile : un petit livre gratuit de niveau 0 sur Tadoku (tout en hiragana, avec des images). Lisez-le à deux, à voix haute, sans dictionnaire : devinez le sens grâce aux images. Trop dur ? Prenez-en un plus court."
        : "Lecture facile : un petit livre gratuit de niveau 1 sur Tadoku. Lisez-le chacun dans sa tête, puis racontez-le à l'autre en japonais.";
    } else if (k % 4 === 3 && L > 0) {
      EC[i] = "Shadowing sur la leçon " + L + " de « Le japonais en douceur » : réécoutez-la et répétez chaque réplique.";
    } else if (L < 48) {
      L++; EC[i] = "« Le japonais en douceur » (NHK), leçon " + L + ". Écoutez une fois, puis rejouez le dialogue à deux.";
    } else EC[i] = "Un épisode de « Nihongo con Teppei for beginners ». Notez 3 mots reconnus.";
    k++;
  }
}

/* ---------- cartes ---------- */
export function cardsOf(i: number): Card[] {
  const x = D[i]!, o: Card[] = [];
  pKana(x.kana).forEach(c => o.push({ id: "h" + c.jp, t: "kana", f: c.jp, b: c.r }));
  kanjiOf(i).forEach(c => o.push({ id: "k" + c, t: "kanji", f: c, b: K[c] || "" }));
  pV(x.v).forEach(v => o.push({ id: "v" + v.jp + "|" + v.fr, t: "mot", f: v.jp, b: v.fr }));
  return o;
}
/** Toutes les cartes par identifiant, le premier jour où chacune apparaît, et les cartes de chaque jour. */
export const ALL: Record<string, Card> = {};
export const FIRST: Record<string, number> = {};
export const CARDS: Card[][] = [];
for (let i = 0; i < N; i++) {
  CARDS[i] = cardsOf(i);
  CARDS[i]!.forEach(c => { if (!ALL[c.id]) { ALL[c.id] = c; FIRST[c.id] = i; } });
}
export const cardLabel = (c: Card): string =>
  c.t === "kana" ? (isKatakana(c.f) ? "Katakana" : "Hiragana") : c.t === "kanji" ? "Kanji" : "Mot";
/** Ce qu'on prononce pour une carte. */
export const cardSay = (c: Card): string => (c.t === "kanji" ? kanjiSay(c.f) : c.f);
export const cardExample = (c: Card): Example | null => (c.t === "mot" ? EX[c.f + "|" + c.b] || EX[c.f] || null : null);

/* ---------- audio : texte → clé → fichier ---------- */
const SMALL: Record<string, string> = { "ゃ": "や", "ゅ": "ゆ", "ょ": "よ", "っ": "つ", "ャ": "ヤ", "ュ": "ユ", "ョ": "ヨ", "ッ": "ツ" };
/** Nettoie un texte affiché pour obtenir ce qui se prononce. Renvoie null s'il n'y a rien à dire. */
export function sayKey(raw: unknown): string | null {
  if (raw == null) return null;
  let t = String(raw);
  t = t.replace(/[（(][^）)]*[A-Za-zÀ-ÿ][^）)]*[）)]/g, "");      // (prénom)
  t = t.replace(/[〜~（）()…「」『』]/g, "");
  t = t.replace(/\s*\/\s*/g, "、");                                 // A / B → A、B
  t = t.replace(/\s*[—–]\s*/g, " ");                               // dialogues
  t = t.replace(/\s+/g, " ").trim();
  t = t.replace(/^[、。・\s]+|[、・\s]+$/g, "");
  if (SMALL[t]) t = SMALL[t]!;
  if (!/[ぁ-ゖァ-ヺ一-鿿]/.test(t)) return null;
  return t;
}
/** Identifiant de fichier : FNV-1a 32 bits sur les unités UTF-16, en hexadécimal. */
export function audioId(key: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < key.length; i++) { h ^= key.charCodeAt(i); h = Math.imul(h, 0x01000193); }
  return (h >>> 0).toString(16).padStart(8, "0");
}
/** Tous les textes que l'application peut faire entendre. */
export function allSayKeys(): string[] {
  const set = new Set<string>();
  const add = (t: unknown) => { const k = sayKey(t); if (k) set.add(k); };
  for (let i = 0; i < N; i++) {
    const x = D[i]!;
    pKana(x.kana).forEach(c => add(c.jp));
    pV(x.v).forEach(v => add(v.jp));
    for (const txt of [x.n, x.d, EC[i]]) for (const m of String(txt || "").matchAll(/「([^」]+)」/g)) add(m[1]);
  }
  Object.values(EX).forEach(e => add(e[0]));
  Object.keys(K).forEach(c => kanjiInfo(c).readings.forEach(r => add(r.say)));
  return Array.from(set);
}

/* ---------- dates (la journée change à 4 h du matin) ---------- */
export const d2s = (d: Date): string =>
  d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
export const today = (now?: number): string => d2s(new Date((now == null ? Date.now() : now) - 4 * 3600e3));
const ymd = (s: string): [number, number, number] => { const p = s.split("-").map(Number); return [p[0]!, p[1]!, p[2]!]; };
export const addD = (s: string, n: number): string => { const [y, m, d] = ymd(s); return d2s(new Date(y, m - 1, d + n)); };
export const diffD = (a: string, b: string): number => {
  const p = (s: string) => { const [y, m, d] = ymd(s); return Date.UTC(y, m - 1, d); };
  return Math.round((p(a) - p(b)) / 864e5);
};
/** Vrai pour une date « AAAA-MM-JJ » qui existe. */
export const isDate = (s: unknown): s is string => {
  if (typeof s !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  const [y, m, d] = ymd(s);
  const t = new Date(y, m - 1, d);
  return t.getFullYear() === y && t.getMonth() === m - 1 && t.getDate() === d;
};

/* ---------- hasard reproductible (même quiz pour les deux) ---------- */
export function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export function shuffle<T>(arr: readonly T[], r?: () => number): T[] {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor((r || Math.random)() * (i + 1));
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  return a;
}

/* ---------- matière d'une journée ---------- */
export interface MKana { jp: string; r: string; day: number }
export interface MVoc { jp: string; fr: string; day: number }
export interface MKanji { jp: string; fr: string; day: number }
export interface Material { kana: MKana[]; voc: MVoc[]; kj: MKanji[] }
type Fam = keyof Material;

function rawMaterial(i: number): Material {
  return {
    kana: pKana(D[i]!.kana).map(c => ({ jp: c.jp, r: c.r, day: i })),
    voc: pV(D[i]!.v).map(v => ({ jp: v.jp, fr: v.fr, day: i })),
    kj: kanjiOf(i).map(c => ({ jp: c, fr: kanjiInfo(c).fr, day: i })),
  };
}
function uniqBy<T>(arr: T[], f: (x: T) => string): T[] {
  const s = new Set<string>();
  return arr.filter(x => { const k = f(x); if (s.has(k)) return false; s.add(k); return true; });
}
export function gather(from: number, to: number): Material {
  const M: Material = { kana: [], voc: [], kj: [] };
  for (let d = Math.max(0, from); d <= to; d++) { const m = rawMaterial(d); M.kana.push(...m.kana); M.voc.push(...m.voc); M.kj.push(...m.kj); }
  M.kana = uniqBy(M.kana, x => x.jp); M.voc = uniqBy(M.voc, x => x.jp + "|" + x.fr); M.kj = uniqBy(M.kj, x => x.jp);
  return M;
}
/** Matière du jour ; les jours sans nouveauté (bilans, révisions) reprennent la semaine, ou tout le programme à la fin. */
export function material(i: number): Material & { review: boolean } {
  const m = rawMaterial(i);
  if (!isBilan(i) && m.kana.length + m.voc.length + m.kj.length >= 4) return Object.assign(m, { review: false });
  return Object.assign(gather(i >= 84 ? 0 : i - 6, i), { review: true });
}

/* ---------- quiz ---------- */
export interface Shown { jp?: string; text?: string; audio?: string; big?: 1 }
export interface Opt { t: string; jp?: 1 }
export interface Pair { l: string; r: string; say: string }
interface QBase { kind: string; q: string }
export interface QMcq extends QBase { type: "mcq"; show: Shown; say: string; sol: string; options: Opt[]; answer: number }
export interface QPairs extends QBase { type: "pairs"; /** ce qu'on associe : kana ↔ lecture, mot ↔ sens, kanji ↔ sens */ fam: "kana" | "voc" | "kj"; pairs: Pair[]; right: number[] }
export interface QOrder extends QBase { type: "order"; fr: string; tokens: string[]; shuffled: number[]; say: string; sol: string }
export interface QWrite extends QBase { type: "write"; hint: string; target: string; say: string; sol: string }
export type Question = QMcq | QPairs | QOrder | QWrite;
type Draft<T extends Question> = Omit<T, "kind">;
type AnyDraft = Draft<QMcq> | Draft<QPairs> | Draft<QOrder> | Draft<QWrite>;
type AnyItem = MKana | MVoc | MKanji;

export function buildQuiz(i: number, attempt = 0): Question[] {
  const r = rng(7919 * (i + 1) + 104729 * attempt);
  const M = material(i), before = gather(0, i), whole = gather(0, N - 1);
  const pools: Material = { kana: shuffle(M.kana, r), voc: shuffle(M.voc, r), kj: shuffle(M.kj, r) };
  const cur: Record<Fam, number> = { kana: 0, voc: 0, kj: 0 };
  function next(fam: "kana"): MKana | null;
  function next(fam: "voc"): MVoc | null;
  function next(fam: "kj"): MKanji | null;
  function next(fam: Fam): AnyItem | null {
    const p = pools[fam] as AnyItem[]; if (!p.length) return null;
    const it = p[cur[fam] % p.length]!; cur[fam]++; return it;
  }
  /* 3 leurres du même type, d'abord parmi la matière du jour puis parmi tout ce qui a été vu */
  function others<T extends AnyItem>(fam: Fam, it: T, keyOf: (x: T) => string): T[] {
    const seen = new Set([keyOf(it)]), out: T[] = [];
    const same = (x: T) => fam !== "kana" || isKatakana(x.jp) === isKatakana(it.jp);
    for (const src of [shuffle(M[fam] as T[], r), shuffle(before[fam] as T[], r), shuffle(whole[fam] as T[], r)]) {
      for (const x of src) {
        if (out.length >= 3) break;
        const k = keyOf(x); if (seen.has(k) || !same(x)) continue;
        if (fam === "voc" && (x.jp === it.jp || (x as MVoc).fr === (it as MVoc).fr)) continue;
        seen.add(k); out.push(x);
      }
      if (out.length >= 3) break;
    }
    return out;
  }
  function mcq<T extends AnyItem>(o: Pick<QMcq, "q" | "show" | "say" | "sol">, it: T, opts: T[], lab: (x: T) => Opt): Draft<QMcq> {
    const all = shuffle([it, ...opts], r);
    return { type: "mcq", options: all.map(lab), answer: all.indexOf(it), ...o };
  }
  const exs = uniqBy(
    shuffle(M.voc, r).map(v => exOf(v)).filter((e): e is Example => {
      if (!e || /[—–]/.test(e[0])) return false;
      const n = e[0].trim().split(/\s+/).length; return n >= 3 && n <= 5;
    }),
    e => e[0]);
  let exI = 0;
  const vKey = (x: MVoc) => x.jp + "|" + x.fr;
  const make: Record<string, () => AnyDraft | null> = {
    "kana-r": () => { const it = next("kana"); return it && mcq({ q: "Quel son ?", show: { jp: it.jp, big: 1 }, say: it.jp, sol: it.jp + " = " + it.r }, it, others("kana", it, x => x.r), x => ({ t: x.r })); },
    "kana-l": () => { const it = next("kana"); return it && mcq({ q: "Écoute : quel kana ?", show: { audio: it.jp }, say: it.jp, sol: it.jp + " = " + it.r }, it, others("kana", it, x => x.r), x => ({ t: x.jp, jp: 1 })); },
    "r-kana": () => { const it = next("kana"); return it && mcq({ q: "Quel kana ?", show: { text: it.r, big: 1 }, say: it.jp, sol: it.r + " = " + it.jp }, it, others("kana", it, x => x.r), x => ({ t: x.jp, jp: 1 })); },
    "v-fr": () => { const it = next("voc"); return it && mcq({ q: "Que veut dire… ?", show: { jp: it.jp }, say: it.jp, sol: it.jp + " = " + it.fr }, it, others("voc", it, vKey), x => ({ t: x.fr })); },
    "fr-v": () => { const it = next("voc"); return it && mcq({ q: "Comment dit-on… ?", show: { text: it.fr }, say: it.jp, sol: it.fr + " = " + it.jp }, it, others("voc", it, vKey), x => ({ t: x.jp, jp: 1 })); },
    "v-l": () => { const it = next("voc"); return it && mcq({ q: "Écoute : que veut dire ce mot ?", show: { audio: it.jp }, say: it.jp, sol: it.jp + " = " + it.fr }, it, others("voc", it, vKey), x => ({ t: x.fr })); },
    "kj-m": () => { const it = next("kj"); return it && mcq({ q: "Que signifie ce kanji ?", show: { jp: it.jp, big: 1 }, say: kanjiSay(it.jp), sol: it.jp + " = " + it.fr }, it, others("kj", it, x => x.jp), x => ({ t: x.fr })); },
    "m-kj": () => { const it = next("kj"); return it && mcq({ q: "Quel kanji ?", show: { text: it.fr }, say: kanjiSay(it.jp), sol: it.fr + " = " + it.jp }, it, others("kj", it, x => x.jp), x => ({ t: x.jp, jp: 1 })); },
    "pairs": () => {
      const fam: Fam | null = M.kana.length >= 4 && !M.review ? "kana" : M.voc.length >= 4 ? "voc" : M.kana.length >= 4 ? "kana" : M.kj.length >= 4 ? "kj" : null;
      if (!fam) return null;
      const right = (x: AnyItem) => (fam === "kana" ? (x as MKana).r : (x as MVoc | MKanji).fr);
      const items = uniqBy(uniqBy(shuffle(M[fam] as AnyItem[], r), right), x => x.jp).slice(0, 4);
      if (items.length < 3) return null;
      const pairs = items.map(x => ({ l: x.jp, r: right(x), say: fam === "kj" ? kanjiSay(x.jp) : x.jp }));
      return { type: "pairs", q: "Associe les paires", fam, pairs, right: shuffle(pairs.map((_, k) => k), r) };
    },
    "order": () => {
      const e = exs[exI++]; if (!e) return null;
      const tokens = e[0].trim().split(/\s+/);
      let sh = shuffle(tokens.map((_, k) => k), r);
      if (sh.every((v, k) => v === k)) sh = sh.slice(1).concat(sh[0]!);
      return { type: "order", q: "Remets la phrase dans l'ordre", fr: e[1], tokens, shuffled: sh, say: e[0], sol: e[0] };
    },
    "write": () => {
      const fam = M.kj.length && (!M.kana.length || M.review) ? "kj" : M.kana.length ? "kana" : null;
      if (fam === "kana") {
        const it = next("kana"); if (!it) return null;
        return { type: "write", q: "Écris de mémoire", hint: it.r, target: it.jp, say: it.jp, sol: it.r + " = " + it.jp };
      }
      if (fam === "kj") {
        const it = next("kj"); if (!it) return null;
        return { type: "write", q: "Écris ce kanji de mémoire", hint: it.fr, target: it.jp, say: kanjiSay(it.jp), sol: it.fr + " = " + it.jp };
      }
      return null;
    },
  };
  const nk = M.kana.length, nv = M.voc.length, nj = M.kj.length;
  const seq = nk >= 5 && nk >= nv ? ["kana-r", "kana-l", "kana-r", "r-kana", "kana-l", "pairs", "kana-r", "v-fr", "v-l", "write"]
    : nj ? ["v-fr", "kj-m", "fr-v", "v-l", "pairs", "m-kj", "v-fr", "order", "fr-v", "write"]
      : ["v-fr", "fr-v", "v-l", "v-fr", "pairs", "fr-v", "v-l", "order", "v-fr", "order"];
  const fallback = ["v-fr", "fr-v", "kana-r", "kj-m", "v-l", "kana-l", "m-kj", "r-kana"];
  const out: Question[] = [];
  for (const type of seq) {
    let q = make[type]!(), kind = type;
    for (let k = 0; !q && k < fallback.length; k++) { kind = fallback[(out.length + k) % fallback.length]!; q = make[kind]!(); }
    if (q) out.push({ ...q, kind } as Question);
  }
  return out;
}

/* ---------- écoute active : phrases du jour ---------- */
export interface Phrase { jp: string; fr: string; kana?: 1 }
export function phrasesOf(i: number): Phrase[] {
  const x = D[i]!, out: Phrase[] = [], kana = pKana(x.kana), voc = pV(x.v);
  kana.forEach(c => out.push({ jp: c.jp, fr: c.r, kana: 1 }));
  if (kana.length) voc.forEach(v => out.push({ jp: v.jp, fr: v.fr }));
  else voc.forEach(v => { const e = exOf(v); if (e) out.push({ jp: e[0], fr: e[1] }); });
  if (out.length >= 3) return uniqBy(out, p => p.jp);
  const M = material(i), r = rng(31337 + i);
  const ex = shuffle(M.voc, r).map(v => exOf(v)).filter((e): e is Example => !!e).slice(0, 10).map(e => ({ jp: e[0], fr: e[1] }));
  return uniqBy(out.concat(ex), p => p.jp);
}

/* ---------- tirage au sort (activités à deux) : tout ce qui a été vu jusqu'au jour i ---------- */
export interface Draw { jp?: string; text?: string; sub: string; subJp?: 1; say: string }
export function drawPools(i: number): Record<"kana" | "mots" | "kanji" | "fr", Draw[]> {
  const M = gather(0, i);
  return {
    kana: M.kana.map(x => ({ jp: x.jp, sub: x.r, say: x.jp })),
    mots: M.voc.map(x => ({ jp: x.jp, sub: x.fr, say: x.jp })),
    kanji: M.kj.map(x => ({ jp: x.jp, sub: kanjiInfo(x.jp).fr + " · " + kanjiInfo(x.jp).readings.map(q => q.disp).join("・"), say: kanjiSay(x.jp) })),
    fr: M.voc.map(x => ({ text: x.fr, sub: x.jp, subJp: 1, say: x.jp })),
  };
}

export const totals = (() => {
  let kana = 0, voc = 0, kj = 0;
  D.forEach((x, i) => { kana += pKana(x.kana).length; voc += pV(x.v).length; kj += kanjiOf(i).length; });
  return { kana, voc, kj };
})();
