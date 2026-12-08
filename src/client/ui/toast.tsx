/* toast.tsx — message bref en bas de l'écran (#toast), avec un bouton d'action facultatif (« Annuler »).

   toast("Texte")                                                2,6 s
   toast("Étape validée", { action: { label: "Annuler", run } }) 5 s ; le bouton reste touchable pendant ce temps
   <ToastHost /> est placé une fois par App. */
import { useEffect, useSyncExternalStore } from "react";

export interface ToastAction { label: string; run: () => void }
export interface ToastOptions { action?: ToastAction; ms?: number }
interface Current { id: number; msg: string; action: ToastAction | null; ms: number; on: boolean }

let cur: Current = { id: 0, msg: "", action: null, ms: 0, on: false }, seq = 0;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach(l => l());

export function toast(msg: string, opt: ToastOptions = {}): void {
  cur = { id: ++seq, msg, action: opt.action || null, ms: opt.ms || (opt.action ? 5000 : 2600), on: true };
  emit();
}
/** Cache le message (le texte reste en place pendant le fondu de sortie). */
export function hideToast(): void { if (cur.on) { cur = { ...cur, on: false }; emit(); } }

const subscribe = (l: () => void): (() => void) => { listeners.add(l); return () => { listeners.delete(l); }; };

export function ToastHost() {
  const t = useSyncExternalStore(subscribe, () => cur);
  useEffect(() => {
    if (!t.on) return;
    const id = t.id, timer = window.setTimeout(() => { if (cur.id === id) hideToast(); }, t.ms);
    return () => clearTimeout(timer);
  }, [t]);
  return (
    <div id="toast" role="status" aria-live="polite" className={(t.on ? "on" : "") + (t.action ? " act" : "")}>
      {t.msg}
      {t.action ? (
        <button type="button" className="ta" tabIndex={t.on ? 0 : -1}
          onClick={() => { const a = t.action; if (!cur.on || !a) return; hideToast(); a.run(); }}>{t.action.label}</button>
      ) : null}
    </div>
  );
}
