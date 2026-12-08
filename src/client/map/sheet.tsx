/* sheet.tsx — le panneau d'un lieu ou d'un voyage.
   Sur téléphone : il monte du bas à mi-hauteur (la carte reste visible au-dessus), on le tire vers le haut pour le
   plein écran, vers le bas pour le fermer. Sur grand écran : un panneau latéral à droite. */
import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from "react";
import type { CSSProperties, ReactNode } from "react";
import { Icon } from "./bits.tsx";

export type Snap = "half" | "full";
/** Hauteur du panneau à mi-hauteur, pour une zone haute de h pixels. */
export const halfHeight = (h: number): number => Math.round(Math.max(300, Math.min(h * 0.54, h - 140)));
export interface SheetHandle { scrollTop(): void; el(): HTMLDivElement | null }

interface Props {
  wide: boolean;
  /** hauteur disponible (px) : celle de la zone de la section, barre d'onglets exclue */
  height: number;
  /** quand cette clé change (autre lieu), le panneau revient à mi-hauteur et en haut */
  resetKey: string;
  label: string;
  onClose: () => void;
  onSnap?: (s: Snap) => void;
  /** contenu sans marge du haut (photo pleine largeur) : les boutons flottent dessus */
  bleed?: boolean;
  children: ReactNode;
}

export const Sheet = forwardRef<SheetHandle, Props>(function Sheet({ wide, height, resetKey, label, onClose, onSnap, bleed, children }, ref) {
  const [snap, setSnapState] = useState<Snap>("half");
  const root = useRef<HTMLElement>(null);
  const sc = useRef<HTMLDivElement>(null);
  const drag = useRef<{ y0: number; t0: number; base: number; dy: number; axis: "" | "x" | "y"; x0: number; on: boolean } | null>(null);
  const snapRef = useRef(snap);
  snapRef.current = snap;
  const half = halfHeight(height);
  /* hauteur réelle en plein écran (la feuille de style la fait commencer sous la zone sûre du haut) */
  const [full, setFull] = useState(height - 6);
  useEffect(() => {
    const el = root.current;
    if (!el || wide) return;
    const on = () => setFull(el.offsetHeight);
    on();
    const ro = new ResizeObserver(on);
    ro.observe(el);
    return () => ro.disconnect();
  }, [wide]);
  const offHalf = Math.max(0, full - half);

  const setSnap = (s: Snap) => { setSnapState(s); onSnap?.(s); };
  const setSnapRef = useRef(setSnap);
  setSnapRef.current = setSnap;
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  useImperativeHandle(ref, () => ({ scrollTop: () => sc.current?.scrollTo({ top: 0 }), el: () => sc.current }), []);
  useEffect(() => { setSnapState("half"); onSnap?.("half"); sc.current?.scrollTo({ top: 0 }); }, [resetKey]); // eslint-disable-line react-hooks/exhaustive-deps

  /* gestes tactiles (téléphone) : tirer le panneau, en laissant passer le défilement du contenu et du carrousel */
  useEffect(() => {
    const el = root.current, scroller = sc.current;
    if (!el || !scroller || wide) return;
    const offFor = (s: Snap) => (s === "half" ? offHalf : 0);
    const start = (e: TouchEvent) => {
      if (e.touches.length !== 1) { drag.current = null; return; }
      const t = e.touches[0]!;
      const onGrab = (e.target as HTMLElement).closest(".vy-grab") != null;
      drag.current = { y0: t.clientY, x0: t.clientX, t0: Date.now(), base: offFor(snapRef.current), dy: 0, axis: onGrab ? "y" : "", on: onGrab };
    };
    const move = (e: TouchEvent) => {
      const d = drag.current;
      if (!d) return;
      const t = e.touches[0]!;
      const dx = t.clientX - d.x0, dy = t.clientY - d.y0;
      if (!d.axis) {
        if (Math.abs(dx) < 4 && Math.abs(dy) < 4) return;
        d.axis = Math.abs(dy) > Math.abs(dx) ? "y" : "x";
        if (d.axis === "y") {
          /* à mi-hauteur : tout geste vertical déplace le panneau ; en plein écran : seulement si le contenu est
             tout en haut et qu'on tire vers le bas */
          d.on = snapRef.current === "half" || (scroller.scrollTop <= 0 && dy > 0);
        }
      }
      if (!d.on || d.axis !== "y") return;
      if (e.cancelable) e.preventDefault();
      d.dy = dy;
      const off = Math.max(-8, d.base + dy);
      el.style.transition = "none";
      el.style.transform = "translate3d(0," + off + "px,0)";
    };
    const end = () => {
      const d = drag.current;
      drag.current = null;
      if (!d || !d.on) return;
      el.style.transition = "";
      el.style.transform = "";
      const v = d.dy / Math.max(1, Date.now() - d.t0); // px/ms
      if (snapRef.current === "full") {
        if (d.dy > 90 || v > 0.6) setSnapRef.current("half");
      } else {
        if (d.dy < -50 || v < -0.4) setSnapRef.current("full");
        else if (d.dy > 110 || v > 0.7) closeRef.current();
      }
    };
    el.addEventListener("touchstart", start, { passive: true });
    el.addEventListener("touchmove", move, { passive: false });
    el.addEventListener("touchend", end);
    el.addEventListener("touchcancel", end);
    return () => {
      el.removeEventListener("touchstart", start);
      el.removeEventListener("touchmove", move);
      el.removeEventListener("touchend", end);
      el.removeEventListener("touchcancel", end);
    };
  }, [wide, offHalf]);

  /* Échap ferme */
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === "Escape" && !e.defaultPrevented && !document.querySelector(".vy-viewer")) closeRef.current(); };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, []);

  const style = wide ? undefined :  { "--off": (snap === "half" ? offHalf : 0) + "px" } as CSSProperties;
  return (
    <section ref={root} className={"vy-sheet" + (wide ? " wide" : "") + (bleed ? " bleed" : "")} data-snap={wide ? "full" : snap} style={style} aria-label={label} role="dialog" aria-modal="false">
      {!wide && (
        <button type="button" className="vy-grab" aria-label={snap === "half" ? "Agrandir le panneau" : "Réduire le panneau"}
          onClick={() => setSnap(snap === "half" ? "full" : "half")}><i /></button>
      )}
      <div className="vy-sheet-tools">
        {!wide && (
          <button type="button" className="vy-fab" onClick={() => setSnap(snap === "half" ? "full" : "half")} aria-label={snap === "half" ? "Plein écran" : "Réduire"}>
            <Icon name={snap === "half" ? "expand" : "collapse"} />
          </button>
        )}
        <button type="button" className="vy-fab" onClick={onClose} aria-label="Fermer"><Icon name="x" /></button>
      </div>
      <div className="vy-sheet-sc" ref={sc} onScroll={!wide && snap === "half" ? e => { if (e.currentTarget.scrollTop > 6) setSnap("full"); } : undefined}>
        {children}
      </div>
    </section>
  );
});
