/* prefs.ts — réglages de lecture de la section « Voyage », gardés sur cet appareil :
   furigana affichés ou non, traductions visibles d'emblée ou cachées, vue aérienne. */
import { useSyncExternalStore } from "react";

export interface ReadPrefs { furi: boolean; trad: boolean; aerial: boolean }
const KEY = "japonais90.voyage";
const DEFAULT: ReadPrefs = { furi: true, trad: false, aerial: false };

function load(): ReadPrefs {
  try {
    const p = JSON.parse(localStorage.getItem(KEY) || "null") as Partial<ReadPrefs> | null;
    if (p && typeof p === "object") return { furi: p.furi !== false, trad: p.trad === true, aerial: p.aerial === true };
  } catch { /* stockage illisible : réglages par défaut */ }
  return { ...DEFAULT };
}
let cur = load();
const ls = new Set<() => void>();

export function setReadPrefs(p: Partial<ReadPrefs>): void {
  cur = { ...cur, ...p };
  try { localStorage.setItem(KEY, JSON.stringify(cur)); } catch { /* stockage plein ou interdit */ }
  for (const l of ls) l();
}
export const useReadPrefs = (): ReadPrefs => useSyncExternalStore(l => { ls.add(l); return () => { ls.delete(l); }; }, () => cur);
