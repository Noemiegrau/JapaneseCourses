/* pages.tsx — les écrans de la section « Voyage » qui ne sont pas la carte : Liste, Voyages, Frise, Passeport. */
import { useMemo, useState } from "react";
import type { CSSProperties, ReactNode } from "react";
import type { Place, Trip } from "../../shared/places/index.ts";
import { rubyPlain } from "../../shared/places/index.ts";
import type { Profile, State } from "../../shared/state.ts";
import { PROFILES, nameOf, other } from "../../shared/state.ts";
import { Hanko, Icon, KindIcon, RubyRo, Txt } from "./bits.tsx";
import { Ro, roOf } from "../ui/Ro.tsx";
import { REGIONS, kindOf, kmLabel, rankOf } from "./geo.ts";
import { dateFr, Thumb } from "./place.tsx";
import { TripMini, tripLength } from "./trip.tsx";

function Empty({ title, children }: { title: string; children?: ReactNode }) {
  return <div className="vy-empty"><span lang="ja">旅</span><b>{title}</b>{children && <p>{children}</p>}</div>;
}

/* ---------- Liste ---------- */
export function ListPage({ places, total, visited, onOpen, head }: { places: Place[]; total: number; visited: Record<string, string>; onOpen: (id: string) => void; head: ReactNode }) {
  const byRegion = REGIONS.map(r => ({ r, list: places.filter(p => p.region === r.id) })).filter(x => x.list.length);
  return (
    <div className="vy-pg">
      <div className="vy-pg-hd">
        <h1>Tous les lieux</h1>
        <p className="mut">{places.length === total ? total + " lieux, du nord au sud." : places.length + " lieux sur " + total + "."}</p>
      </div>
      {head}
      {!total && <Empty title="Les lieux arrivent bientôt">La carte se remplira au fur et à mesure.</Empty>}
      {total > 0 && !places.length && <Empty title="Aucun lieu ne correspond">Essayez une autre recherche ou retirez des filtres.</Empty>}
      {byRegion.map(({ r, list }) => (
        <section key={r.id} className="vy-lsec">
          <h2><span lang="ja"><ruby>{r.jp}<rt>{r.kana}</rt></ruby></span><span>{r.fr}</span><small>{list.filter(p => visited[p.id]).length} / {list.length}</small></h2>
          <ul className="vy-list">
            {list.map(p => {
              const k = kindOf(p.kind);
              return (
                <li key={p.id}>
                  <button type="button" onClick={() => onOpen(p.id)}>
                    <Thumb place={p} />
                    <span className="vy-li-t">
                      <b lang="ja"><RubyRo text={p.name.jp} /></b>
                      <span className="vy-li-fr">{p.name.fr}</span>
                      <small><span className="vy-dot" style={{ background: k.color }} />{k.fr} · {p.city.fr} · niveau {p.level}</small>
                    </span>
                    {visited[p.id] ? <Hanko /> : <Icon name="right" />}
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}

/* ---------- Voyages ---------- */
export function TripsPage({ trips, byId, visited, onOpen }: { trips: Trip[]; byId: Record<string, Place>; visited: Record<string, string>; onOpen: (id: string) => void }) {
  return (
    <div className="vy-pg">
      <div className="vy-pg-hd">
        <h1>Voyages</h1>
        <p className="mut">Des itinéraires à parcourir étape par étape : la carte vous emmène d'un lieu à l'autre.</p>
      </div>
      <div className="vy-trips">
        {trips.map(t => {
          const stops = t.places.map(id => byId[id]).filter((p): p is Place => !!p);
          const done = stops.filter(p => visited[p.id]).length;
          return (
            <button type="button" key={t.id} className="vy-tc" onClick={() => onOpen(t.id)}>
              <TripMini stops={stops} visited={visited} />
              <span className="vy-tc-b">
                <b className="vy-tc-jp" lang="ja"><RubyRo text={t.jp} /></b>
                <span className="vy-tc-fr">{t.title}</span>
                <span className="vy-tc-in"><Txt s={t.intro} /></span>
                <span className="vy-tc-m">
                  <span>{stops.length ? stops.length + " étapes" : "Bientôt"}</span>
                  {stops.length > 1 && <span>{kmLabel(tripLength(stops))}</span>}
                  {done > 0 && <span className="vy-tc-d"><Hanko />{done} / {stops.length}</span>}
                </span>
                {stops.length > 0 && <span className="vy-tc-p" aria-hidden="true"><i style={{ width: (done / stops.length) * 100 + "%" }} /></span>}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* ---------- Frise ---------- */
export function FrisePage({ places, visited, onOpen }: { places: Place[]; visited: Record<string, string>; onOpen: (id: string) => void }) {
  const groups = useMemo(() => {
    const items = places.filter(p => p.story).sort((a, b) => a.story!.year - b.story!.year || (a.id < b.id ? -1 : 1));
    const out: { era: string; eraFr: string; items: Place[] }[] = [];
    for (const p of items) {
      const key = rubyPlain(p.story!.era);
      const last = out[out.length - 1];
      if (last && rubyPlain(last.era) === key) last.items.push(p);
      else out.push({ era: p.story!.era, eraFr: p.story!.eraFr, items: [p] });
    }
    return out;
  }, [places]);
  const yr = (y: number) => (y < 0 ? -y + " av. J.-C." : String(y));
  return (
    <div className="vy-pg">
      <div className="vy-pg-hd">
        <h1>Frise de l'histoire</h1>
        <p className="mut">Les récits des lieux, du plus ancien au plus récent. Touchez un récit pour aller sur place.</p>
      </div>
      {!groups.length && <Empty title="Pas encore de récit">Les histoires des lieux apparaîtront ici, dans l'ordre du temps.</Empty>}
      <div className="vy-frise">
        {groups.map((g, gi) => (
          <section key={gi} className="vy-era">
            <h2>
              <span lang="ja" className="vy-era-jp"><RubyRo text={g.era} /></span>
              <span className="vy-era-fr"><Txt s={g.eraFr} /></span>
              <small>{g.items.length > 1 ? yr(g.items[0]!.story!.year) + " – " + yr(g.items[g.items.length - 1]!.story!.year) : yr(g.items[0]!.story!.year)}</small>
            </h2>
            <ol>
              {g.items.map(p => (
                <li key={p.id}>
                  <button type="button" className="vy-ev" onClick={() => onOpen(p.id)}>
                    <span className="vy-ev-y">{p.story!.when}</span>
                    <span className="vy-ev-b">
                      <b><Txt s={p.story!.title} /></b>
                      <span><span lang="ja">{rubyPlain(p.name.jp)}</span> · {p.name.fr}<Ro t={p.name.jp} mode="ruby" /></span>
                    </span>
                    <Thumb place={p} />
                    {visited[p.id] && <Hanko className="vy-ev-h" />}
                  </button>
                </li>
              ))}
            </ol>
          </section>
        ))}
      </div>
    </div>
  );
}

/* ---------- Passeport ---------- */
function RankLine({ n, total }: { n: number; total: number }) {
  const { cur, next, nextAt } = rankOf(n, total);
  return (
    <span className="vy-rank">
      {cur ? <b lang="ja"><RubyRo text={cur.jp} /></b> : <b className="mut">—</b>}
      <span>{cur ? cur.fr : "Pas encore de tampon"}</span>
      {next && total > 0 && <small>{nextAt - n} lieu{nextAt - n > 1 ? "x" : ""} avant <span lang="ja">{rubyPlain(next.jp)}</span> ({roOf(next.jp, "ruby") ? <span className="vy-ro-in">{roOf(next.jp, "ruby")}, </span> : null}{next.fr.toLowerCase()})</small>}
    </span>
  );
}

export function PassportPage({ places, state, me, onOpen }: { places: Place[]; state: State; me: Profile; onOpen: (id: string) => void }) {
  const [who, setWho] = useState<Profile>(me);
  const total = places.length;
  const visits = state.visits[who] || {};
  const count = (w: Profile) => places.filter(p => state.visits[w]?.[p.id]).length;
  return (
    <div className="vy-pg">
      <div className="vy-pg-hd">
        <h1>Passeport</h1>
        <p className="mut">Un tampon 済 pour chaque lieu compris : réussissez son quiz pour l'obtenir.</p>
      </div>
      <div className="vy-pp-duo">
        {PROFILES.map(w => {
          const n = count(w);
          return (
            <button type="button" key={w} className={"vy-pp" + (w === who ? " on" : "")} aria-pressed={w === who} onClick={() => setWho(w)}>
              <span className="vy-pp-top"><span className={"av " + w}>{nameOf(state, w).slice(0, 1)}</span><span className="vy-pp-nm">{nameOf(state, w)}{w === me && <small> (vous)</small>}</span></span>
              <span className="vy-pp-n"><b>{n}</b><span>/ {total} lieux</span></span>
              <RankLine n={n} total={total} />
              <span className="vy-tc-p" aria-hidden="true"><i style={{ width: (total ? (n / total) * 100 : 0) + "%" }} /></span>
            </button>
          );
        })}
      </div>
      {!total && <Empty title="Les lieux arrivent bientôt" />}
      {REGIONS.map(r => {
        const list = places.filter(p => p.region === r.id);
        if (!list.length) return null;
        const n = list.filter(p => visits[p.id]).length;
        return (
          <section key={r.id} className="vy-lsec vy-pp-reg">
            <h2><span lang="ja"><ruby>{r.jp}<rt>{r.kana}</rt></ruby></span><span>{r.fr}</span><small>{n} / {list.length}</small></h2>
            <ul className="vy-stamps">
              {list.map((p, i) => {
                const d = visits[p.id], o = state.visits[other(who)]?.[p.id];
                return (
                  <li key={p.id}>
                    <button type="button" className={"vy-st" + (d ? " on" : "")} onClick={() => onOpen(p.id)}
                      aria-label={p.name.fr + (d ? ", tamponné le " + dateFr(d) : ", pas encore visité")}
                      style={{ "--k": kindOf(p.kind).color, "--rot": ((i * 37) % 17) - 8 + "deg" } as CSSProperties}>
                      <span className="vy-st-c">
                        <KindIcon kind={p.kind} bare />
                        <span lang="ja">{d ? "済" : ""}</span>
                      </span>
                      <span className="vy-st-n" lang="ja">{rubyPlain(p.name.jp)}</span>
                      <Ro t={p.name.jp} mode="ruby" />
                      <small>{d ? dateFr(d) : p.city.fr}</small>
                      {o && <span className={"av s " + other(who)} title={nameOf(state, other(who)) + " y est allé·e"}>{nameOf(state, other(who)).slice(0, 1)}</span>}
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
