/* photos.tsx — les photos d'un lieu : carrousel à glisser (place réservée, chargement différé) et visionneuse
   plein écran. Sous chaque photo, le crédit obligatoire : auteur, licence, lien vers la page d'origine. */
import { useCallback, useEffect, useRef, useState } from "react";
import type { CSSProperties, RefObject } from "react";
import { createPortal } from "react-dom";
import type { Photo, PlaceKind } from "../../shared/places/index.ts";
import { Icon, KindIcon, photoUrl } from "./bits.tsx";
import { kindOf } from "./geo.ts";

function Credit({ p }: { p: Photo }) {
  return (
    <p className="vy-credit">
      <span>{p.credit}</span> · <span>{p.license}</span>
      {p.source && <> · <a href={p.source} target="_blank" rel="noopener noreferrer">Source<Icon name="ext" /></a></>}
    </p>
  );
}

/** Suit la photo visible d'un défilement horizontal. */
function useSlide(ref: RefObject<HTMLDivElement | null>, n: number): [number, (i: number, smooth?: boolean) => void] {
  const [cur, setCur] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let raf = 0;
    const on = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => setCur(Math.max(0, Math.min(n - 1, Math.round(el.scrollLeft / Math.max(1, el.clientWidth)))))); };
    el.addEventListener("scroll", on, { passive: true });
    return () => { el.removeEventListener("scroll", on); cancelAnimationFrame(raf); };
  }, [ref, n]);
  const go = useCallback((i: number, smooth = true) => {
    const el = ref.current;
    if (!el) return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollTo({ left: i * el.clientWidth, behavior: smooth && !reduce ? "smooth" : "auto" });
  }, [ref]);
  return [cur, go];
}

export function Carousel({ photos, kind, onOpen }: { photos: Photo[]; kind: PlaceKind; onOpen: (i: number) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const [cur, go] = useSlide(ref, photos.length);
  if (!photos.length) {
    /* pas encore de photo : une illustration aux couleurs du genre du lieu */
    return (
      <div className="vy-car vy-car-none" style={{ "--k": kindOf(kind).color } as CSSProperties}>
        <KindIcon kind={kind} bare />
      </div>
    );
  }
  return (
    <div className="vy-carw">
      <div className="vy-car" ref={ref} tabIndex={-1} aria-roledescription="carrousel" aria-label="Photos du lieu">
        {photos.map((p, i) => (
          <figure key={p.file + i} className="vy-slide" aria-label={"Photo " + (i + 1) + " sur " + photos.length}>
            <button type="button" className="vy-ph" onClick={() => onOpen(i)} aria-label={"Agrandir : " + p.alt}>
              <img src={photoUrl(p.file)} alt={p.alt} loading={i === 0 ? "eager" : "lazy"} decoding="async" width={800} height={600} draggable={false}
                onError={e => { e.currentTarget.style.visibility = "hidden"; }} />
            </button>
            <figcaption><Credit p={p} /></figcaption>
          </figure>
        ))}
      </div>
      {photos.length > 1 && (
        <>
          <div className="vy-dots" aria-hidden="true">{photos.map((_, i) => <i key={i} className={i === cur ? "on" : ""} />)}</div>
          <button type="button" className="vy-car-nav l" onClick={() => go(cur - 1)} disabled={cur === 0} aria-label="Photo précédente"><Icon name="left" /></button>
          <button type="button" className="vy-car-nav r" onClick={() => go(cur + 1)} disabled={cur >= photos.length - 1} aria-label="Photo suivante"><Icon name="right" /></button>
          <span className="vy-car-n">{cur + 1} / {photos.length}</span>
        </>
      )}
    </div>
  );
}

/** Visionneuse plein écran (au-dessus de tout, barre d'onglets comprise). */
export function Viewer({ photos, start, onClose }: { photos: Photo[]; start: number; onClose: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const [cur, go] = useSlide(ref, photos.length);
  const closeRef = useRef<HTMLButtonElement>(null);
  useEffect(() => { go(start, false); closeRef.current?.focus({ preventScroll: true }); }, [go, start]);
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (e.key === "Escape") { e.stopPropagation(); onClose(); }
      else if (e.key === "ArrowRight") go(Math.min(photos.length - 1, cur + 1));
      else if (e.key === "ArrowLeft") go(Math.max(0, cur - 1));
    };
    window.addEventListener("keydown", k, true);
    return () => window.removeEventListener("keydown", k, true);
  }, [cur, go, onClose, photos.length]);
  const p = photos[cur] || photos[0]!;
  return createPortal(
    <div className="vy-viewer" role="dialog" aria-modal="true" aria-label="Photos en plein écran">
      <div className="vy-vw-sc" ref={ref}>
        {photos.map((ph, i) => (
          <div key={ph.file + i} className="vy-vw-sl">
            <img src={photoUrl(ph.file)} alt={ph.alt} loading={Math.abs(i - start) <= 1 ? "eager" : "lazy"} decoding="async" draggable={false} />
          </div>
        ))}
      </div>
      <div className="vy-vw-top">
        <span>{cur + 1} / {photos.length}</span>
        <button type="button" ref={closeRef} className="vy-vw-x" onClick={onClose} aria-label="Fermer les photos"><Icon name="x" /></button>
      </div>
      {photos.length > 1 && (
        <>
          <button type="button" className="vy-vw-nav l" onClick={() => go(cur - 1)} disabled={cur === 0} aria-label="Photo précédente"><Icon name="left" /></button>
          <button type="button" className="vy-vw-nav r" onClick={() => go(cur + 1)} disabled={cur >= photos.length - 1} aria-label="Photo suivante"><Icon name="right" /></button>
        </>
      )}
      <div className="vy-vw-cap"><p>{p.alt}</p><Credit p={p} /></div>
    </div>,
    document.body,
  );
}
