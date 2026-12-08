/* Sheet.tsx — la feuille du bas (#sheet), et les raccourcis clavier.

   Deux façons de l'utiliser :
   1. déclarative : la feuille est ouverte tant qu'elle est rendue
        {open && <Sheet title="Chrono" cls="m-duo" onClose={() => setOpen(false)}>…</Sheet>}
      Props : title (titre et nom accessible), onClose (fermeture demandée : croix, fond, Échap, bouton Retour),
              modal (ni croix, ni fond, ni Échap, ni Retour : il faut un bouton dans le contenu), cls (classe du panneau,
              ex. « m-lec » pour la couleur), children.
   2. impérative (une seule à la fois, fermée automatiquement au changement d'écran) :
        const close = openSheet({ title, cls, modal, onClose, render: close => <Contenu onDone={close} /> });
        closeSheet();
      Le contenu est rendu dans l'arbre de l'application : il peut utiliser useStore(), useNavigate(), etc.

   Pendant qu'une feuille est ouverte : le défilement de la page est bloqué, le focus va dans la feuille (et y reste
   avec Tab), puis revient où il était à la fermeture. Le bouton Retour du navigateur (ou le geste de retour) ferme la
   feuille au lieu de quitter l'écran. Pour changer d'écran depuis une feuille, fermez-la d'abord ou naviguez avec
   « replace ».

   useKeys(handler, { inSheet? }) : raccourcis clavier d'un écran. Le gestionnaire reçoit l'événement et renvoie true
   s'il l'a traité. Ignorés : répétition automatique, touches avec Cmd/Ctrl/Alt, focus sur un champ, un bouton ou un
   lien (Entrée y fait déjà son travail), et tant qu'une feuille est ouverte (sauf inSheet: true). */
import { useEffect, useId, useLayoutEffect, useRef, useSyncExternalStore } from "react";
import type { KeyboardEvent as ReactKeyboardEvent, ReactNode } from "react";
import { createPortal } from "react-dom";
import { Icon } from "./Icon.tsx";

/* ---------- pile des feuilles ouvertes ---------- */
interface Entry { id: string; modal: boolean; close: () => void }
const stack: Entry[] = [];
const stackListeners = new Set<() => void>();
const stackChanged = () => {
  document.documentElement.style.overflow = stack.length ? "hidden" : "";
  stackListeners.forEach(l => l());
};
export const sheetOpen = (): boolean => stack.length > 0;

/* ---------- bouton Retour : une entrée d'historique tant qu'une feuille (non modale) est ouverte ---------- */
const MARK = "jpSheet";
let histCount = 0, backTimer = 0, popInstalled = false;
const marked = (): boolean => { const s: unknown = history.state; return !!s && typeof s === "object" && (s as Record<string, unknown>)[MARK] === 1; };
function histOpen(): void {
  installPop();
  histCount++;
  if (histCount === 1) {
    /* une feuille fermée puis rouverte aussitôt (ou remplacée par une autre) garde la même entrée */
    if (backTimer) { clearTimeout(backTimer); backTimer = 0; }
    if (!marked()) {
      const s: unknown = history.state;
      try { history.pushState({ ...(s && typeof s === "object" ? s : {}), [MARK]: 1 }, ""); } catch { /* navigateur qui refuse : tant pis */ }
    }
  }
}
function histClose(): void {
  histCount = Math.max(0, histCount - 1);
  if (histCount === 0 && !backTimer) {
    backTimer = window.setTimeout(() => {
      backTimer = 0;
      /* fermée par la croix, le fond ou Échap : on retire l'entrée ajoutée (sauf si l'on a changé d'écran entre-temps) */
      if (histCount === 0 && marked()) history.back();
    }, 0);
  }
}
function installPop(): void {
  if (popInstalled) return;
  popInstalled = true;
  window.addEventListener("popstate", () => {
    if (histCount > 0 && !marked()) {
      for (let k = stack.length - 1; k >= 0; k--) { const e = stack[k]!; if (!e.modal) e.close(); }
    }
  });
}

/* ---------- Échap ---------- */
let escInstalled = false;
function installEsc(): void {
  if (escInstalled) return;
  escInstalled = true;
  document.addEventListener("keydown", e => {
    if (e.key !== "Escape" || !stack.length) return;
    const top = stack[stack.length - 1]!;
    if (!top.modal) { e.preventDefault(); top.close(); }
  });
}

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

export interface SheetProps {
  title: string;
  onClose?: () => void;
  modal?: boolean;
  cls?: string;
  children?: ReactNode;
}

export function Sheet({ title, onClose, modal = false, cls = "", children }: SheetProps) {
  const id = useId();
  const pn = useRef<HTMLDivElement>(null);
  const closeRef = useRef(onClose);
  useLayoutEffect(() => { closeRef.current = onClose; });

  useEffect(() => {
    installEsc();
    const entry: Entry = { id, modal, close: () => closeRef.current?.() };
    stack.push(entry);
    stackChanged();
    if (!modal) histOpen();
    const prev = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const p = pn.current;
    if (p) {
      const first = p.querySelector<HTMLElement>("[autofocus]");
      (first || p).focus({ preventScroll: true });
    }
    return () => {
      const k = stack.indexOf(entry);
      if (k >= 0) stack.splice(k, 1);
      stackChanged();
      if (!modal) histClose();
      if (prev && prev.isConnected && !stack.length) prev.focus({ preventScroll: true });
    };
  }, [id, modal]);

  /* le focus reste dans la feuille */
  const onKeyDown = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    if (e.key !== "Tab" || !pn.current) return;
    const list = Array.from(pn.current.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(x => x.offsetParent !== null || x === document.activeElement);
    if (!list.length) { e.preventDefault(); return; }
    const first = list[0]!, last = list[list.length - 1]!;
    if (e.shiftKey && (document.activeElement === first || document.activeElement === pn.current)) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  };

  return createPortal(
    <div id="sheet" className="on">
      <div className="bk" onClick={modal ? undefined : () => closeRef.current?.()} />
      <div ref={pn} className={"pn " + cls} role="dialog" aria-modal="true" aria-label={title} tabIndex={-1} onKeyDown={onKeyDown}>
        <div className="grab" />
        <div className="hd">
          <h2>{title}</h2>
          {modal ? null : <button type="button" className="ib" aria-label="Fermer" onClick={() => closeRef.current?.()}><Icon name="x" /></button>}
        </div>
        <div className="sb">{children}</div>
      </div>
    </div>,
    document.body,
  );
}

/* ---------- feuille impérative ---------- */
export interface OpenSheetOptions {
  title: string;
  cls?: string;
  modal?: boolean;
  onClose?: () => void;
  render: (close: () => void) => ReactNode;
}
interface Slot extends OpenSheetOptions { key: number }
let slot: Slot | null = null, slotSeq = 0;
const slotListeners = new Set<() => void>();
const slotChanged = () => slotListeners.forEach(l => l());

/** Ouvre une feuille (en remplaçant celle qui serait déjà ouverte par openSheet). Renvoie la fonction qui la ferme. */
export function openSheet(opt: OpenSheetOptions): () => void {
  const key = ++slotSeq;
  slot = { ...opt, key };
  slotChanged();
  return () => { if (slot && slot.key === key) closeSheet(); };
}
/** Ferme la feuille ouverte par openSheet (s'il y en a une). */
export function closeSheet(): void {
  if (!slot) return;
  const s = slot;
  slot = null;
  slotChanged();
  s.onClose?.();
}
const subscribeSlot = (l: () => void): (() => void) => { slotListeners.add(l); return () => { slotListeners.delete(l); }; };

/** À placer une fois dans l'application. */
export function SheetHost() {
  const s = useSyncExternalStore(subscribeSlot, () => slot);
  if (!s) return null;
  return (
    <Sheet key={s.key} title={s.title} cls={s.cls} modal={s.modal} onClose={closeSheet}>
      {s.render(closeSheet)}
    </Sheet>
  );
}

/* ---------- raccourcis clavier ---------- */
const subscribeStack = (l: () => void): (() => void) => { stackListeners.add(l); return () => { stackListeners.delete(l); }; };
/** Nombre de feuilles ouvertes (pour un rendu qui en dépend). */
export const useSheetCount = (): number => useSyncExternalStore(subscribeStack, () => stack.length);

export function useKeys(handler: (e: KeyboardEvent) => boolean | void, opt: { inSheet?: boolean } = {}): void {
  const h = useRef(handler);
  useLayoutEffect(() => { h.current = handler; });
  const inSheet = !!opt.inSheet;
  useEffect(() => {
    const f = (e: KeyboardEvent) => {
      if (e.repeat || e.metaKey || e.ctrlKey || e.altKey || e.defaultPrevented) return;
      if (stack.length && !inSheet) return;
      const t = e.target;
      if (t instanceof Element && t.closest('input, textarea, select, button, a[href], [contenteditable=""], [contenteditable="true"], [role=button]')) return;
      if (h.current(e) === true) e.preventDefault();
    };
    document.addEventListener("keydown", f);
    return () => document.removeEventListener("keydown", f);
  }, [inSheet]);
}
