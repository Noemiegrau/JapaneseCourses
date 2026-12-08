/* util.ts — petites aides partagées par les écrans : date du jour qui se met à jour, textes, étapes.

   useToday()            date du jour « AAAA-MM-JJ » (bascule à 4 h) ; se met à jour toutes les minutes et au retour sur la page
   useTitle(t)           titre de l'onglet : « t · 日本語 90 jours »
   STEP, stepTitle, …    nom, méthode, durée et icône de chaque étape (mêmes couleurs partout : classe m-<étape>)
   dayPath(st, i, td)    adresse d'un jour : « / » si c'est la journée de l'accueil, sinon « /jour/<n> » */
import { useEffect, useSyncExternalStore } from "react";
import { EC, today } from "../shared/core.ts";
import { homeDay } from "../shared/state.ts";
import type { State, Step } from "../shared/state.ts";
import type { IconName } from "./ui/Icon.tsx";

/* ---------- date du jour ---------- */
let td = today();
const dayListeners = new Set<() => void>();
let dayTimer = 0;
function checkDay(): void {
  const t = today();
  if (t !== td) { td = t; dayListeners.forEach(l => l()); }
}
function subscribeDay(l: () => void): () => void {
  dayListeners.add(l);
  if (dayListeners.size === 1) {
    dayTimer = window.setInterval(checkDay, 60000);
    document.addEventListener("visibilitychange", checkDay);
    window.addEventListener("pageshow", checkDay);
  }
  checkDay();
  return () => {
    dayListeners.delete(l);
    if (!dayListeners.size) {
      clearInterval(dayTimer);
      document.removeEventListener("visibilitychange", checkDay);
      window.removeEventListener("pageshow", checkDay);
    }
  };
}
/** Date du jour, qui provoque un nouveau rendu quand la journée change (4 h du matin). */
export const useToday = (): string => useSyncExternalStore(subscribeDay, () => td);

export function useTitle(title: string): void {
  useEffect(() => { document.title = (title ? title + " · " : "") + "日本語 90 jours"; }, [title]);
}

/* ---------- textes ---------- */
export const plural = (n: number, w: string, ws?: string): string => n + " " + (n > 1 ? (ws || w + "s") : w);
export const cap = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1);
export const dateFr = (s: string, o?: Intl.DateTimeFormatOptions): string => {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(y!, m! - 1, d!).toLocaleDateString("fr-FR", o || { weekday: "long", day: "numeric", month: "long" });
};
export const sleep = (ms: number): Promise<void> => new Promise(r => setTimeout(r, ms));

/* ---------- étapes ---------- */
export interface StepMeta { t: string; m: string; min: number; ico: IconName }
/** Une couleur et un nom par méthode : les mêmes partout dans l'application. */
export const STEP: Record<Step, StepMeta> = {
  rev: { t: "Révisions", m: "Mémoire", min: 10, ico: "loop" },
  lec: { t: "Leçon", m: "Comprendre", min: 15, ico: "book" },
  quiz: { t: "Quiz", m: "Se tester", min: 5, ico: "bolt" },
  duo: { t: "À deux", m: "Parler", min: 20, ico: "chat" },
  eco: { t: "Écoute", m: "Écouter", min: 10, ico: "head" },
};
export const isReading = (i: number): boolean => /^Lecture/.test(EC[i] || "");
export const stepTitle = (i: number, id: Step): string => (id === "eco" && isReading(i) ? "Lecture" : STEP[id].t);
export function ecoTitle(i: number): string {
  const t = EC[i] || "", m = t.match(/leçon (\d+)/);
  if (/^Lecture facile/.test(t)) return "Un petit livre sur Tadoku";
  if (/^Shadowing/.test(t)) return m ? "Shadowing · leçon NHK " + m[1] : "Shadowing de la semaine";
  if (m) return "NHK · leçon " + m[1];
  if (/kana du jour/.test(t)) return "Écouter et répéter les kana";
  if (/Teppei/.test(t)) return "Podcast Nihongo con Teppei";
  if (/Comprehensible/.test(t)) return "Vidéo Comprehensible Japanese";
  if (/jlpt/i.test(t)) return "Écoute des exemples du JLPT";
  if (/enregistrement/.test(t)) return "Réécouter vos enregistrements";
  return "Écoute du jour";
}
export const dayPath = (st: State, i: number, day: string): string => (i === homeDay(st, day) ? "/" : "/jour/" + (i + 1));
