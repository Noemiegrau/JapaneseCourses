/* Pad.tsx — zone d'écriture au doigt (kana, kanji), avec le modèle caché derrière.

   const pad = useRef<PadHandle>(null);
   <Pad ref={pad} target="あ" ghost={montrerModèle} check={vérifié} />
   pad.current?.clear()   pad.current?.empty()
   ghost : modèle en filigrane ; check : modèle affiché par-dessus le tracé (correction).

   Le tracé est gardé en coordonnées relatives : il est redessiné quand la zone change de taille (ResizeObserver,
   rotation de l'écran). Seul le doigt / bouton principal dessine ; une capture perdue termine le trait. */
import { useEffect, useImperativeHandle, useRef } from "react";
import type { Ref } from "react";

export interface PadHandle { clear(): void; empty(): boolean }
type Pt = { x: number; y: number };

export function Pad({ target, ghost = false, check = false, ref }: { target: string; ghost?: boolean; check?: boolean; ref?: Ref<PadHandle> }) {
  const cv = useRef<HTMLCanvasElement>(null);
  const strokes = useRef<Pt[][]>([]);
  const api = useRef<{ clear: () => void } | null>(null);

  useImperativeHandle(ref, () => ({
    clear: () => api.current?.clear(),
    empty: () => strokes.current.length === 0,
  }), []);

  useEffect(() => {
    const c = cv.current;
    if (!c) return;
    const ctx = c.getContext("2d");
    if (!ctx) return;
    let w = 0, h = 0, id: number | null = null, cur: Pt[] | null = null;
    const setup = () => {
      ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.lineWidth = Math.max(6, w * 0.036);
      const col = getComputedStyle(document.body).color;
      ctx.strokeStyle = col; ctx.fillStyle = col;
    };
    const P = (p: Pt): Pt => ({ x: p.x * w, y: p.y * h });
    /* un trait : point de départ, puis courbes passant par les milieux (tracé lisse) */
    const dot = (p: Pt) => { const q = P(p); ctx.beginPath(); ctx.arc(q.x, q.y, ctx.lineWidth / 2, 0, 7); ctx.fill(); };
    const seg = (a: Pt, b: Pt, m0: Pt) => {
      const A = P(a), B = P(b), M0 = P(m0), m = { x: (A.x + B.x) / 2, y: (A.y + B.y) / 2 };
      ctx.beginPath(); ctx.moveTo(M0.x, M0.y); ctx.quadraticCurveTo(A.x, A.y, m.x, m.y); ctx.stroke();
    };
    const mid = (a: Pt, b: Pt): Pt => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
    const tail = (s: Pt[]) => {
      if (s.length < 2) return;
      const a = s[s.length - 1]!, m = mid(s[s.length - 2]!, a);
      const A = P(a), M = P(m);
      ctx.beginPath(); ctx.moveTo(M.x, M.y); ctx.lineTo(A.x, A.y); ctx.stroke();
    };
    const drawStroke = (s: Pt[]) => {
      dot(s[0]!);
      let m0 = s[0]!;
      for (let k = 1; k < s.length; k++) { seg(s[k - 1]!, s[k]!, m0); m0 = mid(s[k - 1]!, s[k]!); }
      tail(s);
    };
    const fit = () => {
      const r = c.getBoundingClientRect(), d = Math.min(3, window.devicePixelRatio || 1);
      if (Math.round(r.width) === Math.round(w) && Math.round(r.height) === Math.round(h) && c.width > 1) return;
      w = Math.max(1, r.width); h = Math.max(1, r.height);
      c.width = Math.max(1, Math.round(w * d)); c.height = Math.max(1, Math.round(h * d));
      ctx.setTransform(d, 0, 0, d, 0, 0);
      setup();
      for (const s of strokes.current) drawStroke(s);
    };
    const pt = (e: PointerEvent): Pt => { const r = c.getBoundingClientRect(); return { x: (e.clientX - r.left) / (w || 1), y: (e.clientY - r.top) / (h || 1) }; };

    const down = (e: PointerEvent) => {
      if (id !== null || !e.isPrimary || (e.pointerType === "mouse" && e.button !== 0)) return;
      e.preventDefault();
      id = e.pointerId;
      try { c.setPointerCapture(id); } catch { /* pas de capture : le trait s'arrêtera en sortant */ }
      setup();
      const p = pt(e);
      cur = [p];
      strokes.current.push(cur);
      dot(p);
    };
    const move = (e: PointerEvent) => {
      if (e.pointerId !== id || !cur) return;
      e.preventDefault();
      const p = pt(e), prev = cur[cur.length - 1]!;
      const m0 = cur.length > 1 ? mid(cur[cur.length - 2]!, prev) : prev;
      cur.push(p);
      seg(prev, p, m0);
    };
    const up = (e: PointerEvent) => {
      if (e.pointerId !== id) return;
      if (cur) tail(cur);
      id = null; cur = null;
    };
    const noTouch = (e: TouchEvent) => e.preventDefault();
    c.addEventListener("pointerdown", down);
    c.addEventListener("pointermove", move);
    c.addEventListener("pointerup", up);
    c.addEventListener("pointercancel", up);
    c.addEventListener("lostpointercapture", up);
    c.addEventListener("touchstart", noTouch, { passive: false });
    api.current = {
      clear: () => {
        strokes.current = []; id = null; cur = null;
        ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, c.width, c.height); ctx.restore();
      },
    };
    fit();
    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== "undefined") { ro = new ResizeObserver(() => fit()); ro.observe(c); }
    else window.addEventListener("resize", fit);
    return () => {
      c.removeEventListener("pointerdown", down);
      c.removeEventListener("pointermove", move);
      c.removeEventListener("pointerup", up);
      c.removeEventListener("pointercancel", up);
      c.removeEventListener("lostpointercapture", up);
      c.removeEventListener("touchstart", noTouch);
      if (ro) ro.disconnect(); else window.removeEventListener("resize", fit);
      api.current = null;
    };
  }, []);

  /* nouveau modèle : on efface */
  useEffect(() => { api.current?.clear(); }, [target]);

  return (
    <div className={"pad" + (ghost ? " ghost" : "") + (check ? " check" : "")}>
      <div className={"model" + (Array.from(target).length > 1 ? " two" : "")} lang="ja"><span>{target}</span></div>
      <canvas ref={cv} aria-label="Zone d'écriture" />
    </div>
  );
}
