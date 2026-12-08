/* trip.tsx — les voyages : petite carte du parcours, présentation d'un voyage avec ses étapes, bandeau « Étape 3 / 9 ».
   Les distances sont calculées à vol d'oiseau ; aucun temps de trajet n'est inventé. */
import type { Place, Trip } from "../../shared/places/index.ts";
import { rubyPlain } from "../../shared/places/index.ts";
import { Hanko, Icon, Ruby, Say, Txt } from "./bits.tsx";
import { kindOf, km, kmLabel } from "./geo.ts";
import { proj, viewBoxFor } from "./outline.ts";
import { Thumb } from "./place.tsx";

export const tripLength = (stops: Place[]): number => stops.reduce((s, p, i) => (i ? s + km(stops[i - 1]!, p) : 0), 0);

/** Petite carte : la silhouette du Japon (définie une fois, #vy-ol) et le parcours. */
export function TripMini({ stops, visited, className }: { stops: Place[]; visited: Record<string, string>; className?: string }) {
  const pts = stops.map(p => proj(p.lat, p.lng));
  const vb = viewBoxFor(pts, 0.5, 1.5);
  const w = Number(vb.split(" ")[2]);
  const r = w / 70;
  return (
    <svg className={"vy-mini " + (className || "")} viewBox={vb} aria-hidden="true" preserveAspectRatio="xMidYMid slice">
      <use href="#vy-ol" className="vy-mini-land" style={{ strokeWidth: w / 260 }} />
      {pts.length > 1 && <polyline className="vy-mini-route" points={pts.map(p => p.join(",")).join(" ")} style={{ strokeWidth: r * 0.9 }} />}
      {pts.map((p, i) => (
        <circle key={i} cx={p[0]} cy={p[1]} r={r * (i === 0 ? 1.9 : 1.45)} className={visited[stops[i]!.id] ? "v" : i === 0 ? "s" : ""}
          style={{ strokeWidth: r * 0.6, fill: visited[stops[i]!.id] ? undefined : kindOf(stops[i]!.kind).color }} />
      ))}
    </svg>
  );
}

export function TripBody({ trip, stops, visited, onStop }: { trip: Trip; stops: Place[]; visited: Record<string, string>; onStop: (id: string) => void }) {
  const done = stops.filter(p => visited[p.id]).length;
  const firstTodo = stops.find(p => !visited[p.id]);
  const total = tripLength(stops);
  return (
    <div className="vy-trip">
      <TripMini stops={stops} visited={visited} className="hero" />
      <header className="vy-trip-hd">
        <p className="vy-eyebrow">Voyage · {stops.length} étape{stops.length > 1 ? "s" : ""}{trip.places.length > stops.length ? " (d'autres arrivent bientôt)" : ""}</p>
        <h1><Say text={trip.jp} /></h1>
        <p className="vy-trip-fr">{trip.title}</p>
        <p className="vy-trip-in"><Txt s={trip.intro} /></p>
        <div className="vy-trip-st">
          <span><b>{stops.length}</b> étapes</span>
          <span><b>{kmLabel(total)}</b> à vol d'oiseau</span>
          <span><b>{done}</b> / {stops.length} tamponnées</span>
        </div>
        {stops.length > 0 && (
          <button type="button" className="btn pri big m-stamp" onClick={() => onStop((firstTodo || stops[0]!).id)}>
            <Icon name="flag" />{!done ? "Commencer le voyage" : firstTodo ? "Reprendre : étape " + (stops.indexOf(firstTodo) + 1) : "Refaire le voyage"}
          </button>
        )}
      </header>
      {stops.length === 0 && <p className="vy-empty-s">Les étapes de ce voyage sont en cours de préparation.</p>}
      <ol className="vy-stops">
        {stops.map((p, i) => (
          <li key={p.id}>
            {i > 0 && <span className="vy-leg"><Icon name="down" />{kmLabel(km(stops[i - 1]!, p))}</span>}
            <button type="button" className={"vy-stop" + (visited[p.id] ? " vis" : "")} onClick={() => onStop(p.id)}>
              <span className="vy-stop-n">{visited[p.id] ? <Hanko /> : i + 1}</span>
              <Thumb place={p} />
              <span className="vy-stop-t">
                <b lang="ja">{rubyPlain(p.name.jp)}</b>
                <span>{p.name.fr}</span>
                <small>{p.city.fr}</small>
              </span>
              <Icon name="right" />
            </button>
          </li>
        ))}
      </ol>
    </div>
  );
}

/** Bandeau du voyage en cours, au-dessus de la carte. */
export function StageBanner({ trip, stops, idx, onGo, onQuit, onOverview }: {
  trip: Trip; stops: Place[]; idx: number; onGo: (id: string) => void; onQuit: () => void; onOverview: () => void;
}) {
  const prev = stops[idx - 1], next = stops[idx + 1];
  return (
    <div className="vy-stage" role="navigation" aria-label={"Voyage : " + trip.title}>
      <button type="button" className="vy-stage-a" disabled={!prev} onClick={() => prev && onGo(prev.id)} aria-label={prev ? "Étape précédente : " + prev.name.fr : "Pas d'étape précédente"}>
        <Icon name="left" />
      </button>
      <button type="button" className="vy-stage-c" onClick={onOverview} aria-label="Voir toutes les étapes">
        <span className="vy-stage-n">Étape <b>{idx + 1}</b> / {stops.length}</span>
        <span className="vy-stage-t" lang="ja"><Ruby text={trip.jp} /></span>
        {next ? <small>Ensuite : {next.name.fr} · {kmLabel(km(stops[idx]!, next))}</small> : <small>Dernière étape du voyage</small>}
      </button>
      <button type="button" className="vy-stage-a pri" disabled={!next} onClick={() => next && onGo(next.id)} aria-label={next ? "Étape suivante : " + next.name.fr : "Pas d'étape suivante"}>
        <Icon name="right" />
      </button>
      <button type="button" className="vy-stage-x" onClick={onQuit} aria-label="Quitter le voyage"><Icon name="x" /></button>
    </div>
  );
}
