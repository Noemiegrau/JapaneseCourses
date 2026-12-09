/* Escale.tsx — la carte « Escale du jour » de l'écran « Aujourd'hui » : un lieu de la section « Voyage » à découvrir.
   Chargée en différé, car elle embarque les fiches des lieux. */
import { Link } from "react-router-dom";
import { PLACES, rubyPlain } from "../../shared/places/index.ts";
import { asset } from "../env.ts";
import { useStore } from "../store.ts";
import { Ro } from "../ui/Ro.tsx";
import { useToday } from "../util.ts";
import { dailyPick } from "./geo.ts";

export default function Escale() {
  const { state, prefs } = useStore();
  const day = useToday();
  const visited = state.visits[prefs.who];
  const p = dailyPick(PLACES, visited, day);
  if (!p) return null;
  const ph = p.photos[0];
  return (
    <>
      <div className="sech"><h2>Escale du jour</h2><span>Voyage</span></div>
      <Link className="escale" to={"/voyage/lieu/" + p.id}>
        {ph ? <img src={asset("photos/" + encodeURIComponent(ph.file))} alt="" loading="lazy" decoding="async" onError={e => { e.currentTarget.style.display = "none"; }} /> : null}
        <span className="t">
          <b lang="ja">{rubyPlain(p.name.jp)}<Ro t={p.name.jp} mode="ruby" /></b>
          <span>{p.name.fr} · {p.city.fr}</span>
          <small>{p.tagline}</small>
        </span>
        {visited[p.id] ? <span className="hk" lang="ja" aria-label="Déjà dans le passeport">済</span> : null}
      </Link>
    </>
  );
}
