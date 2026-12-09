/* Cards.tsx — l'onglet Cartes : état du paquet de la personne, accès aux révisions, bibliothèque des cartes vues. */
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ALL, cardSay, kanjiInfo } from "../../shared/core.ts";
import type { Card, CardType } from "../../shared/core.ts";
import { deckIds, deckStats, homeDay, nameOf } from "../../shared/state.ts";
import { useStore } from "../store.ts";
import { useTitle, useToday } from "../util.ts";
import { Icon } from "../ui/Icon.tsx";
import { Seg } from "../ui/Seg.tsx";
import { WhoButton } from "../ui/Flow.tsx";
import { Ro } from "../ui/Ro.tsx";

let lastTab: CardType = "kana";

export function Cards() {
  const { state: st, prefs } = useStore();
  const td = useToday();
  useTitle("Cartes");
  const [tab, setTab] = useState<CardType>(lastTab);
  useEffect(() => { lastTab = tab; }, [tab]);
  const who = prefs.who, s = deckStats(st, who, td), home = homeDay(st, td);
  const head = <div className="pagehd"><h1>Cartes</h1><WhoButton label="Changer de personne" /></div>;
  if (!s.total) {
    return (
      <div className="enter">
        {head}
        <div className="empty"><b>Pas encore de cartes</b>Les kana, kanji et mots d'une journée arrivent ici quand vous la tamponnez. Chaque carte revient ensuite juste avant l'oubli.</div>
      </div>
    );
  }
  const pc = (v: number) => (v / s.total * 100).toFixed(1) + "%";
  const by: Record<CardType, Card[]> = { kana: [], kanji: [], mot: [] };
  for (const id of deckIds(st)) { const c = ALL[id]; if (c) by[c.t].push(c); }
  const list = by[tab];
  return (
    <div className="enter">
      {head}
      <div className="tiles m-rev">
        <div className="tl"><b>{s.due}</b><span>à revoir aujourd'hui</span></div>
        <div className="tl"><b>{s.total}</b><span>dans le paquet de {nameOf(st, who)}</span></div>
        <div className="tl"><b>{s.solid}</b><span>bien ancrées</span></div>
      </div>
      <div className="card">
        <div className="lvl"><i className="s" style={{ width: pc(s.solid) }} /><i className="l" style={{ width: pc(s.learning) }} /><i className="n" style={{ width: pc(s.fresh) }} /></div>
        <div className="lgd">
          <span><i style={{ background: "var(--ok)" }} />{s.solid} ancrées</span>
          <span><i style={{ background: "var(--quiz)" }} />{s.learning} en cours</span>
          <span><i style={{ background: "var(--line)" }} />{s.fresh} nouvelles</span>
        </div>
      </div>
      <div className="m-rev" style={{ display: "grid", gap: 10, marginTop: 14 }}>
        {s.due ? <Link className="btn pri big" to={"/jour/" + (home + 1) + "/rev"}><Icon name="loop" />Réviser maintenant · {s.due}</Link> : null}
        <Link className="btn big" to="/libre"><Icon name="cards" />Révision libre · 20 cartes au hasard</Link>
      </div>
      <div className="lib m-rev">
        <div style={{ display: "flex", justifyContent: "center", marginTop: 24 }}>
          <Seg label="Bibliothèque" value={tab} onChange={setTab}
            options={[{ value: "kana", label: "Kana · " + by.kana.length }, { value: "kanji", label: "Kanji · " + by.kanji.length }, { value: "mot", label: "Mots · " + by.mot.length }]} />
        </div>
        {!list.length ? <p className="mut" style={{ textAlign: "center", marginTop: 18 }}>Rien encore dans cette catégorie.</p>
          : tab === "kana" ? (
            <div className="kgrid" style={{ marginTop: 14 }}>
              {list.map(c => <button key={c.id} type="button" className="kt" data-say={c.f}><b lang="ja">{c.f}</b><small>{c.b}</small></button>)}
            </div>
          ) : (
            <div style={{ marginTop: 8 }}>
              {list.map(c => {
                const ki = c.t === "kanji" ? kanjiInfo(c.f) : null;
                return (
                  <button key={c.id} type="button" className="lrow" data-say={cardSay(c)}>
                    <span lang="ja">{c.f}{ki ? <> <small className="mut">{ki.readings.map(r => r.disp).join("・")}</small></> : null}
                      <Ro t={ki ? ki.readings.map(r => r.disp).join("・") : c.f} /></span>
                    <span>{ki ? ki.fr : c.b}</span>
                  </button>
                );
              })}
            </div>
          )}
      </div>
    </div>
  );
}
