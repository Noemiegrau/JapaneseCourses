/* state.ts — la progression (ce qui est enregistré dans la base) et tout ce qu'on en lit :
   étapes faites, tampons, série, paquet de cartes, révisions dues. Fonctions pures. */
import { CARDS, FIRST, N, addD } from "./core.ts";

export type Profile = "a" | "b";
export const PROFILES: readonly Profile[] = ["a", "b"];
export const other = (w: Profile): Profile => (w === "a" ? "b" : "a");

export type Step = "rev" | "lec" | "quiz" | "duo" | "eco";
export const STEPS: readonly Step[] = ["rev", "lec", "quiz", "duo", "eco"];
/** Étapes que chacun fait pour soi (les autres se font à deux et se valident une seule fois). */
export const SOLO: Record<Step, boolean> = { rev: true, lec: false, quiz: true, duo: false, eco: false };

/** Carte révisée : [boîte 0–6, prochaine révision, jour de la dernière révision]. */
export type CardEntry = [box: number, due: string, seen: string];
export type Score = [number, number];

export interface State {
  names: Record<Profile, string>;
  /** n° de jour (0–89) → date du tampon */
  stamps: Record<string, string>;
  /** clé d'étape (voir stepKey) → date de validation */
  steps: Record<string, string>;
  /** « jour.profil » → meilleur score au quiz [bonnes réponses, questions] */
  quiz: Record<string, Score>;
  cards: Record<Profile, Record<string, CardEntry>>;
  /** n° de jour → score du jeu à deux [a, b] */
  games: Record<string, Score>;
  /** section « Voyage » : pour chaque personne, identifiant du lieu visité → date de la visite */
  visits: Record<Profile, Record<string, string>>;
}

export const emptyState = (): State => ({
  names: { a: "", b: "" }, stamps: {}, steps: {}, quiz: {}, cards: { a: {}, b: {} }, games: {}, visits: { a: {}, b: {} },
});
/** Prénom affiché (tant qu'aucun prénom n'est enregistré : un nom neutre). */
export const nameOf = (st: State, w: Profile): string => st.names[w].trim() || (w === "a" ? "Personne 1" : "Personne 2");

/* ---------- étapes et tampons ---------- */
export const stepKey = (i: number, step: Step, who: Profile): string => i + "." + step + (SOLO[step] ? "." + who : "");
export const quizKey = (i: number, who: Profile): string => i + "." + who;
export const stampOf = (st: State, i: number): string | null => st.stamps[i] || null;
export const isStamped = (st: State, i: number): boolean => !!st.stamps[i];
/** Une étape est-elle faite ? Les révisions se refont chaque jour : tant que la journée n'est pas tamponnée,
    elles ne comptent que si elles ont été faites aujourd'hui. */
export function stepDone(st: State, i: number, step: Step, who: Profile, td: string): boolean {
  const d = st.steps[stepKey(i, step, who)];
  if (!d) return false;
  return step !== "rev" || d === td || isStamped(st, i);
}
export const quizScore = (st: State, i: number, who: Profile): Score | null => st.quiz[quizKey(i, who)] || null;
export const stampCount = (st: State): number => { let n = 0; for (let i = 0; i < N; i++) if (isStamped(st, i)) n++; return n; };
export const firstOpen = (st: State): number => { for (let i = 0; i < N; i++) if (!isStamped(st, i)) return i; return N - 1; };
/** Jour affiché à l'accueil : la journée tamponnée aujourd'hui s'il y en a une, sinon la première non tamponnée. */
export function homeDay(st: State, td: string): number {
  let last = -1;
  for (let i = 0; i < N; i++) if (stampOf(st, i) === td) last = i;
  return last >= 0 ? last : firstOpen(st);
}
export function streak(st: State, td: string): number {
  const days = new Set(Object.values(st.stamps));
  let d = days.has(td) ? td : addD(td, -1), n = 0;
  while (days.has(d)) { n++; d = addD(d, -1); }
  return n;
}

/* ---------- révisions espacées ---------- */
/** Jours avant la prochaine révision, selon la boîte. */
export const IV = [1, 1, 2, 4, 7, 15, 30];
/** Jamais plus de 30 cartes par jour. */
export const MAXR = 30;

export function deckIds(st: State): string[] {
  const ids = new Set<string>();
  for (let i = 0; i < N; i++) if (isStamped(st, i)) for (const c of CARDS[i]!) ids.add(c.id);
  return Array.from(ids);
}
export interface CardStatus { b: number; due: string; seen: boolean }
export function cardState(st: State, who: Profile, id: string): CardStatus {
  const e = st.cards[who][id];
  if (e) return { b: e[0], due: e[1], seen: true };
  /* jamais révisée : due le lendemain du tampon du jour où elle est apparue */
  let d = stampOf(st, FIRST[id] ?? -1);
  if (!d) for (let j = 0; j < N && !d; j++) if (isStamped(st, j) && CARDS[j]!.some(c => c.id === id)) d = stampOf(st, j);
  return { b: 0, due: d ? addD(d, 1) : "9999-12-31", seen: false };
}
/** Nombre de cartes différentes révisées aujourd'hui. */
export function reviewedToday(st: State, who: Profile, td: string): number {
  let n = 0;
  for (const id in st.cards[who]) if (st.cards[who][id]![2] === td) n++;
  return n;
}
export function dueAll(st: State, who: Profile, td: string): string[] {
  return deckIds(st).map(id => ({ id, s: cardState(st, who, id) })).filter(x => x.s.due <= td)
    .sort((x, y) => x.s.b - y.s.b || (x.s.due < y.s.due ? -1 : x.s.due > y.s.due ? 1 : 0)).map(x => x.id);
}
/** Cartes à faire maintenant : les moins sues d'abord, dans la limite du quota du jour. */
export const dueList = (st: State, who: Profile, td: string): string[] =>
  dueAll(st, who, td).slice(0, Math.max(0, MAXR - reviewedToday(st, who, td)));
/** Premier jour, à partir de « from », où il reste de la place sous le plafond. */
export function slot(st: State, who: Profile, from: string): string {
  const n: Record<string, number> = {};
  for (const id of deckIds(st)) { const d = cardState(st, who, id).due; n[d] = (n[d] || 0) + 1; }
  let d = from;
  for (let k = 0; k < 730 && (n[d] || 0) >= MAXR; k++) d = addD(d, 1);
  return d;
}
/** Nouvel état d'une carte après une réponse (à envoyer dans une action « card »). */
export function answer(st: State, who: Profile, id: string, ok: boolean, td: string): CardEntry {
  const s = cardState(st, who, id);
  if (!ok) return [0, addD(td, 1), td];
  const b = Math.min(s.b + 1, 6);
  return [b, slot(st, who, addD(td, IV[b]!)), td];
}
export interface DeckStats { total: number; fresh: number; learning: number; solid: number; due: number; dueAll: number }
export function deckStats(st: State, who: Profile, td: string): DeckStats {
  const ids = deckIds(st);
  let fresh = 0, learning = 0, solid = 0;
  for (const id of ids) { const s = cardState(st, who, id); if (!s.seen) fresh++; else if (s.b >= 4) solid++; else learning++; }
  return { total: ids.length, fresh, learning, solid, due: dueList(st, who, td).length, dueAll: dueAll(st, who, td).length };
}
