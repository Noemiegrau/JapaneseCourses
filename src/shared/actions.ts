/* actions.ts — tout ce qui modifie la progression passe par une « action ».
   La même fonction (plan) sert au serveur, qui fait foi et enregistre chaque action dans son journal,
   et à l'interface, qui l'applique tout de suite en attendant la réponse du serveur.
   Une action produit une liste de changements « avant → après » : c'est ce qui permet de l'annuler. */
import { ALL, N, addD, isDate } from "./core.ts";
import { PROFILES, STEPS, emptyState, quizKey, stepKey } from "./state.ts";
import type { CardEntry, Profile, Score, State, Step } from "./state.ts";

export type Action =
  | { type: "name"; who: Profile; name: string }
  | { type: "step"; day: number; step: Step; who: Profile; done: boolean; date: string }
  | { type: "quiz"; day: number; who: Profile; score: number; total: number; date: string }
  | { type: "stamp"; day: number; date: string | null }
  | { type: "card"; who: Profile; id: string; entry: CardEntry }
  | { type: "game"; day: number; score: Score }
  /* section « Voyage » : un lieu visité (date) ou retiré du passeport (null) */
  | { type: "visit"; who: Profile; place: string; date: string | null }
  | { type: "reset" }
  | { type: "import"; state: State }
  | { type: "undo"; target: string };

/** Une action telle qu'elle voyage : identifiant unique (pour ne jamais l'appliquer deux fois), auteur, appareil. */
export interface Envelope { uid: string; by: Profile; device: string; action: Action }

export type Change =
  | { k: "name"; who: Profile; from: string; to: string }
  | { k: "stamp"; day: number; from: string | null; to: string | null }
  | { k: "step"; key: string; from: string | null; to: string | null }
  | { k: "quiz"; key: string; from: Score | null; to: Score | null }
  | { k: "card"; who: Profile; id: string; from: CardEntry | null; to: CardEntry | null }
  | { k: "game"; day: number; from: Score | null; to: Score | null }
  | { k: "visit"; who: Profile; place: string; from: string | null; to: string | null };

/** Ce que le journal garde d'une action déjà appliquée. */
export interface Logged { type: Action["type"]; changes: Change[]; undone: boolean; target?: string }

/** Une ligne de l'historique montré à l'écran. */
export interface HistoryEntry {
  uid: string;
  type: "step" | "quiz" | "stamp" | "visit" | "reset" | "import";
  by: Profile;
  at: number;
  day: number | null;
  /** lieu de la section « Voyage » (type « visit ») */
  place: string | null;
  step: Step | null;
  /** étape cochée / tampon posé (true) ou retiré (false) */
  on: boolean;
  score: Score | null;
  undone: boolean;
  /** identifiant de l'annulation, s'il est possible de la défaire (« Rétablir ») */
  redo: string | null;
  /** peut-on l'annuler maintenant ? */
  undoable: boolean;
}

/** Les actions montrées dans l'historique, et combien de lignes on en garde à l'écran. */
export const HISTORY_TYPES: readonly Action["type"][] = ["step", "quiz", "stamp", "visit", "reset", "import"];
export const HISTORY_SIZE = 80;
/** Ce que le journal retient d'une action pour pouvoir la décrire plus tard. */
export interface EventInfo { step?: Step; on?: boolean; score?: Score; place?: string }
export function eventInfo(a: Action): EventInfo {
  return a.type === "step" ? { step: a.step, on: a.done }
    : a.type === "quiz" ? { step: "quiz", on: true, score: [a.score, a.total] }
      : a.type === "stamp" ? { on: a.date !== null }
        : a.type === "visit" ? { place: a.place, on: a.date !== null } : {};
}
/** Une ligne d'historique d'après un événement du journal. `redo` : l'annulation qui peut encore être défaite, s'il y en a une. */
export function historyEntry(st: State, ev: { uid: string; type: Action["type"]; by: Profile; at: number; day: number | null; info: EventInfo; changes: Change[]; undone: boolean }, redo: string | null): HistoryEntry {
  return {
    uid: ev.uid, type: ev.type as HistoryEntry["type"], by: ev.by, at: ev.at, day: ev.day,
    step: ev.info.step ?? null, on: ev.info.on !== false, score: ev.info.score ?? null, place: ev.info.place ?? null,
    undone: ev.undone, redo, undoable: canUndo(st, { type: ev.type, changes: ev.changes, undone: ev.undone }),
  };
}

/** Photographie complète envoyée par le serveur. */
export interface Snapshot { instance: string; version: number; state: State; history: HistoryEntry[] }

export type Planned = { ok: true; changes: Change[] } | { ok: false; error: PlanError };
export type PlanError = "invalid" | "unknown" | "already" | "conflict";

/* ---------- petites vérifications ---------- */
const isObj = (x: unknown): x is Record<string, unknown> => typeof x === "object" && x !== null && !Array.isArray(x);
const isProfile = (x: unknown): x is Profile => x === "a" || x === "b";
const isStep = (x: unknown): x is Step => typeof x === "string" && (STEPS as readonly string[]).includes(x);
const isDay = (x: unknown): x is number => Number.isInteger(x) && (x as number) >= 0 && (x as number) < N;
const isCount = (x: unknown, max: number): x is number => Number.isInteger(x) && (x as number) >= 0 && (x as number) <= max;
const isScore = (x: unknown, max: number): x is Score => Array.isArray(x) && x.length === 2 && isCount(x[0], max) && isCount(x[1], max);
const isEntry = (x: unknown): x is CardEntry =>
  Array.isArray(x) && x.length === 3 && isCount(x[0], 6) && isDate(x[1]) && (x[2] === "" || isDate(x[2]));
/** Identifiant d'un lieu de la section « Voyage » : « kyoto-fushimi-inari ». */
export const isPlaceId = (x: unknown): x is string => typeof x === "string" && x.length >= 3 && x.length <= 60 && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(x);
export const isUid = (x: unknown): x is string => typeof x === "string" && /^[A-Za-z0-9_-]{8,40}$/.test(x);
const wellFormed = (s: string): boolean => !/[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?:[^\uD800-\uDBFF]|^)[\uDC00-\uDFFF]/.test(s);
/** Prénom nettoyé : 20 caractères au plus (comptés en caractères entiers, jamais un demi-emoji). */
export const cleanName = (s: string): string => Array.from(s.replace(/[\u0000-\u001f\u007f]/g, " ").trim()).slice(0, 20).join("").trim();

/** Vérifie une action reçue du réseau. Renvoie l'action nettoyée, ou null si elle n'est pas valable. */
export function checkAction(a: unknown): Action | null {
  if (!isObj(a)) return null;
  switch (a.type) {
    case "name":
      if (!isProfile(a.who) || typeof a.name !== "string" || a.name.length > 200 || !wellFormed(a.name)) return null;
      return { type: "name", who: a.who, name: cleanName(a.name) };
    case "step":
      if (!isDay(a.day) || !isStep(a.step) || !isProfile(a.who) || typeof a.done !== "boolean" || !isDate(a.date)) return null;
      return { type: "step", day: a.day, step: a.step, who: a.who, done: a.done, date: a.date };
    case "quiz":
      if (!isDay(a.day) || !isProfile(a.who) || !isCount(a.total, 50) || !isCount(a.score, a.total as number) || !isDate(a.date)) return null;
      return { type: "quiz", day: a.day, who: a.who, score: a.score, total: a.total, date: a.date };
    case "stamp":
      if (!isDay(a.day) || !(a.date === null || isDate(a.date))) return null;
      return { type: "stamp", day: a.day, date: a.date };
    case "card":
      if (!isProfile(a.who) || typeof a.id !== "string" || !ALL[a.id] || !isEntry(a.entry)) return null;
      return { type: "card", who: a.who, id: a.id, entry: [a.entry[0], a.entry[1], a.entry[2]] };
    case "game":
      if (!isDay(a.day) || !isScore(a.score, 999)) return null;
      return { type: "game", day: a.day, score: [a.score[0], a.score[1]] };
    case "visit":
      if (!isProfile(a.who) || !isPlaceId(a.place) || !(a.date === null || isDate(a.date))) return null;
      return { type: "visit", who: a.who, place: a.place, date: a.date };
    case "reset":
      return { type: "reset" };
    case "import": {
      const s = checkState(a.state);
      return s ? { type: "import", state: s } : null;
    }
    case "undo":
      return isUid(a.target) ? { type: "undo", target: a.target } : null;
    default:
      return null;
  }
}
export function checkEnvelope(e: unknown): Envelope | null {
  if (!isObj(e) || !isUid(e.uid) || !isProfile(e.by)) return null;
  const action = checkAction(e.action);
  if (!action) return null;
  const device = typeof e.device === "string" && wellFormed(e.device) ? e.device.slice(0, 40) : "";
  return { uid: e.uid, by: e.by, device, action };
}

/** Vérifie une progression complète (import). Ignore ce qui n'est pas valable plutôt que de tout refuser. */
export function checkState(x: unknown): State | null {
  if (!isObj(x)) return null;
  const st = emptyState();
  if (isObj(x.names)) for (const w of PROFILES) { const n = x.names[w]; if (typeof n === "string" && wellFormed(n)) st.names[w] = cleanName(n); }
  if (isObj(x.stamps)) for (const k in x.stamps) { const d = x.stamps[k]; if (isDay(+k) && String(+k) === k && isDate(d)) st.stamps[k] = d; }
  if (isObj(x.steps)) for (const k in x.steps) { const d = x.steps[k]; if (parseStepKey(k) && isDate(d)) st.steps[k] = d; }
  if (isObj(x.quiz)) for (const k in x.quiz) {
    const m = k.match(/^(\d+)\.([ab])$/), s = x.quiz[k];
    if (m && String(+m[1]!) === m[1] && isDay(+m[1]!) && isScore(s, 50) && s[0] <= s[1]) st.quiz[k] = [s[0], s[1]];
  }
  if (isObj(x.cards)) for (const w of PROFILES) {
    const c = x.cards[w];
    if (isObj(c)) for (const id in c) { const e = c[id]; if (ALL[id] && isEntry(e)) st.cards[w][id] = [e[0], e[1], e[2]]; }
  }
  if (isObj(x.games)) for (const k in x.games) { const s = x.games[k]; if (isDay(+k) && String(+k) === k && isScore(s, 999)) st.games[k] = [s[0], s[1]]; }
  if (isObj(x.visits)) for (const w of PROFILES) {
    const v = x.visits[w];
    if (isObj(v)) for (const id in v) { const d = v[id]; if (isPlaceId(id) && isDate(d)) st.visits[w][id] = d; }
  }
  return st;
}
export function parseStepKey(k: string): { day: number; step: Step; who: Profile | "" } | null {
  const m = k.match(/^(\d+)\.([a-z]+)(?:\.([ab]))?$/);
  if (!m || !isDay(+m[1]!) || !isStep(m[2])) return null;
  const who = (m[3] || "") as Profile | "";
  if (stepKey(+m[1]!, m[2], who || "a") !== k) return null; // une étape solo porte un profil, une étape commune non
  return { day: +m[1]!, step: m[2], who };
}

/* ---------- lire / écrire l'emplacement visé par un changement ---------- */
type Value = string | Score | CardEntry | null;
function read(st: State, c: Change): Value {
  switch (c.k) {
    case "name": return st.names[c.who];
    case "stamp": return st.stamps[c.day] ?? null;
    case "step": return st.steps[c.key] ?? null;
    case "quiz": return st.quiz[c.key] ?? null;
    case "card": return st.cards[c.who][c.id] ?? null;
    case "game": return st.games[c.day] ?? null;
    case "visit": return st.visits[c.who][c.place] ?? null;
  }
}
function put<T>(rec: Record<string, T>, key: string | number, v: T | null): void {
  if (v === null) delete rec[key]; else rec[key] = v;
}
function write(st: State, c: Change, v: Value): void {
  switch (c.k) {
    case "name": st.names[c.who] = (v as string) || ""; break;
    case "stamp": put(st.stamps, c.day, v as string | null); break;
    case "step": put(st.steps, c.key, v as string | null); break;
    case "quiz": put(st.quiz, c.key, v as Score | null); break;
    case "card": put(st.cards[c.who], c.id, v as CardEntry | null); break;
    case "game": put(st.games, c.day, v as Score | null); break;
    case "visit": put(st.visits[c.who], c.place, v as string | null); break;
  }
}
const same = (a: Value, b: Value): boolean => JSON.stringify(a) === JSON.stringify(b);

/** Applique des changements à une progression (modifie l'objet reçu). */
export function applyChanges(st: State, changes: readonly Change[]): void {
  for (const c of changes) write(st, c, c.to);
}

/** Différence entre deux progressions, sous forme de changements. */
function diff(cur: State, next: State): Change[] {
  const out: Change[] = [];
  const keys = (a: object, b: object) => Array.from(new Set([...Object.keys(a), ...Object.keys(b)]));
  const add = (c: Change) => { if (!same(c.from, c.to)) out.push(c); };
  for (const who of PROFILES) add({ k: "name", who, from: cur.names[who], to: next.names[who] });
  for (const k of keys(cur.stamps, next.stamps)) add({ k: "stamp", day: +k, from: cur.stamps[k] ?? null, to: next.stamps[k] ?? null });
  for (const k of keys(cur.steps, next.steps)) add({ k: "step", key: k, from: cur.steps[k] ?? null, to: next.steps[k] ?? null });
  for (const k of keys(cur.quiz, next.quiz)) add({ k: "quiz", key: k, from: cur.quiz[k] ?? null, to: next.quiz[k] ?? null });
  for (const who of PROFILES) for (const id of keys(cur.cards[who], next.cards[who])) add({ k: "card", who, id, from: cur.cards[who][id] ?? null, to: next.cards[who][id] ?? null });
  for (const k of keys(cur.games, next.games)) add({ k: "game", day: +k, from: cur.games[k] ?? null, to: next.games[k] ?? null });
  for (const who of PROFILES) for (const id of keys(cur.visits[who], next.visits[who])) add({ k: "visit", who, place: id, from: cur.visits[who][id] ?? null, to: next.visits[who][id] ?? null });
  return out;
}

/** Une action déjà appliquée peut-elle être annulée maintenant ? Oui si rien d'autre n'a touché aux mêmes éléments depuis. */
export const canUndo = (st: State, ev: Logged): boolean => !ev.undone && ev.changes.length > 0 && ev.changes.every(c => same(read(st, c), c.to));

/** Calcule ce qu'une action change, sans rien modifier. `find` retrouve une action du journal (pour « undo »). */
export function plan(st: State, a: Action, find?: (uid: string) => Logged | undefined): Planned {
  const out: Change[] = [];
  const add = (c: Change) => { if (!same(c.from, c.to)) out.push(c); };
  switch (a.type) {
    case "name":
      if (!a.name) return { ok: false, error: "invalid" };
      add({ k: "name", who: a.who, from: st.names[a.who], to: a.name });
      break;
    case "step": {
      const key = stepKey(a.day, a.step, a.who);
      add({ k: "step", key, from: st.steps[key] ?? null, to: a.done ? a.date : null });
      break;
    }
    case "quiz": {
      /* on garde le meilleur score, et l'étape est validée */
      const qk = quizKey(a.day, a.who), cur = st.quiz[qk] ?? null;
      if (!cur || a.score / (a.total || 1) > cur[0] / (cur[1] || 1)) add({ k: "quiz", key: qk, from: cur, to: [a.score, a.total] });
      const key = stepKey(a.day, "quiz", a.who);
      if (!st.steps[key]) add({ k: "step", key, from: null, to: a.date });
      break;
    }
    case "stamp":
      add({ k: "stamp", day: a.day, from: st.stamps[a.day] ?? null, to: a.date });
      break;
    case "card":
      add({ k: "card", who: a.who, id: a.id, from: st.cards[a.who][a.id] ?? null, to: a.entry });
      break;
    case "game":
      add({ k: "game", day: a.day, from: st.games[a.day] ?? null, to: a.score[0] || a.score[1] ? a.score : null });
      break;
    case "visit":
      add({ k: "visit", who: a.who, place: a.place, from: st.visits[a.who][a.place] ?? null, to: a.date });
      break;
    case "reset": {
      const blank = emptyState(); blank.names = { ...st.names };
      out.push(...diff(st, blank));
      break;
    }
    case "import": {
      const next = structuredClone(a.state);
      for (const w of PROFILES) if (!next.names[w]) next.names[w] = st.names[w];
      out.push(...diff(st, next));
      break;
    }
    case "undo": {
      const ev = find?.(a.target);
      if (!ev) return { ok: false, error: "unknown" };
      if (ev.undone) return { ok: false, error: "already" };
      if (!canUndo(st, ev)) return { ok: false, error: "conflict" };
      for (let i = ev.changes.length - 1; i >= 0; i--) {
        const c = ev.changes[i]!;
        out.push({ ...c, from: c.to, to: c.from } as Change);
      }
      break;
    }
  }
  return { ok: true, changes: out };
}

/* ---------- sauvegardes ---------- */
export const EXPORT_APP = "japonais-90-jours";
export interface ExportFile { app: typeof EXPORT_APP; format: 2; date: string; state: State }

/** Lit un fichier de sauvegarde : format actuel, ou ceux des versions précédentes du site.
    `who` et `td` servent aux anciens formats, qui ne connaissaient qu'une personne et pas les dates. */
export function readBackup(j: unknown, who: Profile, td: string): State | null {
  if (!isObj(j)) return null;
  if (j.app === EXPORT_APP && isObj(j.state)) return checkState(j.state);
  if (j.app === "JapaneseCourses" && isObj(j.kv)) return fromKv(j.kv);
  if (isObj(j.kv) && Object.keys(j).every(k => k === "kv" || k === "dirty")) return fromKv(j.kv);
  if (isObj(j.done) || isObj(j.cards) || Array.isArray(j.names)) return fromFirstVersion(j, who, td);
  return null;
}
/* version intermédiaire : dictionnaire clé → [horodatage, valeur] */
function fromKv(kv: Record<string, unknown>): State | null {
  const raw: Record<string, unknown> = { names: {}, stamps: {}, steps: {}, quiz: {}, cards: { a: {}, b: {} }, games: {} };
  const R = raw as { names: Record<string, unknown>; stamps: Record<string, unknown>; steps: Record<string, unknown>; quiz: Record<string, unknown>; cards: Record<string, Record<string, unknown>>; games: Record<string, unknown> };
  const reset = Array.isArray(kv.reset) ? +kv.reset[1] || 0 : 0;
  const seen: Record<string, string> = {};
  for (const k in kv) {
    const e = kv[k];
    if (!Array.isArray(e) || e.length !== 2 || typeof e[0] !== "number") continue;
    const v: unknown = e[1];
    let m: RegExpMatchArray | null;
    if ((m = k.match(/^name\.([ab])$/))) { R.names[m[1]!] = v; continue; }
    if (reset && e[0] <= reset) continue;
    if ((m = k.match(/^day\.(\d+)$/))) { if (v) R.stamps[m[1]!] = v; }
    else if ((m = k.match(/^st\.(\d+\.[a-z]+(?:\.[ab])?)$/))) { if (v) R.steps[m[1]!] = d2(e[0]); }
    else if ((m = k.match(/^qz\.(\d+\.[ab])$/))) R.quiz[m[1]!] = v;
    else if ((m = k.match(/^rv\.([ab])$/))) { if (Array.isArray(v) && isDate(v[0])) seen[m[1]!] = v[0]; }
    else if ((m = k.match(/^c\.([ab])\.(.+)$/))) { if (Array.isArray(v) && v.length === 2) R.cards[m[1]!]![m[2]!] = [v[0], v[1], ""]; }
    else if ((m = k.match(/^sc\.(\d+)$/))) R.games[m[1]!] = v;
  }
  return checkState(raw);
}
const d2 = (ms: number): string => { const d = new Date(ms - 4 * 3600e3); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
/* toute première version : une seule personne, pas de dates */
function fromFirstVersion(o: Record<string, unknown>, who: Profile, td: string): State | null {
  const st = emptyState(), y = addD(td, -1);
  if (Array.isArray(o.names)) {
    if (typeof o.names[0] === "string" && wellFormed(o.names[0])) st.names.a = cleanName(o.names[0]);
    if (typeof o.names[1] === "string" && wellFormed(o.names[1]) && o.names[1] !== "Partenaire") st.names.b = cleanName(o.names[1]);
  }
  if (isObj(o.done)) for (const i in o.done) if (o.done[i] && isDay(+i)) st.stamps[+i] = y;
  if (isObj(o.blk)) for (const k in o.blk) {
    const m = k.match(/^(\d+)-(\d)$/);
    if (!m || !o.blk[k] || !isDay(+m[1]!)) continue;
    const step = (["rev", "lec", "duo", "eco"] as const)[+m[2]!];
    if (step) st.steps[stepKey(+m[1]!, step, who)] = y;
  }
  if (isObj(o.cards)) for (const id in o.cards) {
    const c = o.cards[id];
    if (ALL[id] && isObj(c) && isDate(c.due)) st.cards[who][id] = [Math.max(0, Math.min(6, Number(c.b) | 0)), c.due, ""];
  }
  return st;
}
