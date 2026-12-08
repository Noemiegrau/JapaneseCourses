/* History.tsx — l'historique : ce qui a été fait, par qui et quand (store : history), du plus récent au plus ancien,
   regroupé par jour. « Annuler » / « Rétablir » passent par undoAction (act.ts). */
import { useEffect, useState } from "react";
import { nameOf } from "../../shared/state.ts";
import type { HistoryEntry } from "../../shared/actions.ts";
import { useStore } from "../store.ts";
import { undoAction } from "../act.ts";
import { STEP, cap, dateFr, useTitle, useToday } from "../util.ts";
import { Avatar } from "../ui/Avatar.tsx";
import { Icon } from "../ui/Icon.tsx";
import type { IconName } from "../ui/Icon.tsx";
import { useBack } from "../ui/Flow.tsx";
import "./History.css";
import { asset } from "../env.ts";

type Places = Record<string, { name: { fr: string } }>;

const ymd = (ms: number): string => {
  const d = new Date(ms);
  return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
};
/** date du calendrier (minuit à minuit), à « décalage » jours d'aujourd'hui */
const calendarDay = (decalage: number): string => { const d = new Date(); d.setDate(d.getDate() + decalage); return ymd(d.getTime()); };
const hour = (ms: number): string => new Date(ms).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });

function sentence(e: HistoryEntry, places: Places | null): string {
  const j = e.day != null ? "du jour " + (e.day + 1) : "";
  switch (e.type) {
    case "step": {
      const s = e.step ? STEP[e.step].t : "";
      return e.on ? s + " " + j + " validée" : "Étape " + s + " " + j + " décochée";
    }
    case "quiz": return "Quiz " + j + (e.score ? " : " + e.score[0] + " / " + e.score[1] : "");
    case "stamp": return e.on ? "Journée " + (e.day != null ? e.day + 1 : "") + " tamponnée" : "Tampon " + j + " retiré";
    case "visit": {
      const p = e.place ? (places?.[e.place]?.name.fr ?? e.place) : "";
      return e.on ? "Lieu visité : " + p : "Lieu retiré des visites : " + p;
    }
    case "reset": return "Progression remise à zéro";
    case "import": return "Sauvegarde importée";
  }
}

function look(e: HistoryEntry): { m: string; icon: IconName | null } {
  switch (e.type) {
    case "step": return { m: e.step ? "m-" + e.step : "", icon: e.step ? STEP[e.step].ico : "check" };
    case "quiz": return { m: "m-quiz", icon: "bolt" };
    case "stamp": return { m: "m-stamp", icon: null };
    case "visit": return { m: "m-eco", icon: "map" };
    case "reset": return { m: "", icon: "trash" };
    case "import": return { m: "", icon: "swap" };
  }
}

function Line({ e, places }: { e: HistoryEntry; places: Places | null }) {
  const { state } = useStore();
  const [busy, setBusy] = useState(false);
  const { m, icon } = look(e);
  const go = (uid: string, msg: string) => {
    if (busy) return;
    setBusy(true);
    void undoAction(uid, msg).finally(() => setBusy(false));
  };
  let side;
  if (e.undone && e.redo) {
    const redo = e.redo;
    side = <button type="button" className="btn sm" disabled={busy} onClick={() => go(redo, "Rétabli")}><Icon name="redo" />Rétablir</button>;
  } else if (e.undoable && !e.undone) {
    side = <button type="button" className="btn sm" disabled={busy} onClick={() => go(e.uid, "Annulé")}>Annuler</button>;
  } else side = <span className="hnote">{e.undone ? "annulée" : "modifiée depuis"}</span>;
  return (
    <div className={"row hrow " + m + (e.undone ? " undone" : "")}>
      <span className="hi">{icon ? <Icon name={icon} /> : <span lang="ja">済</span>}</span>
      <span className="hx">
        <span className="ht">{sentence(e, places)}</span>
        <small><Avatar who={e.by} cls="s" />{nameOf(state, e.by)} · {hour(e.at)}</small>
      </span>
      {side}
    </div>
  );
}

export function History() {
  const back = useBack();
  const { history } = useStore();
  const [places, setPlaces] = useState<Places | null>(null);
  useTitle("Historique");
  const needPlaces = history.some(e => e.type === "visit");
  useEffect(() => {
    if (!needPlaces || places) return;
    let alive = true;
    import("../../shared/places/index.ts").then(m => { if (alive) setPlaces(m.PLACE_BY_ID); }, () => { /* identifiants affichés */ });
    return () => { alive = false; };
  }, [needPlaces, places]);

  const list = [...history].sort((a, b) => b.at - a.at);
  const groups: { key: string; items: HistoryEntry[] }[] = [];
  for (const e of list) {
    const k = ymd(e.at), g = groups[groups.length - 1];
    if (g && g.key === k) g.items.push(e); else groups.push({ key: k, items: [e] });
  }
  useToday();                                   // se redessine quand la journée change
  const today = calendarDay(0), yesterday = calendarDay(-1);
  return (
    <div className="enter">
      <a className="back" href={asset("nous")} onClick={e => { e.preventDefault(); back("/nous"); }}><Icon name="left" />Nous deux</a>
      <div className="pagehd" style={{ marginTop: 6 }}><h1>Historique</h1></div>
      <p className="mut hintro">Tout ce que vous avez validé, du plus récent au plus ancien. Une erreur ? « Annuler » défait l'action, « Rétablir » la remet.</p>
      {!groups.length && <div className="empty"><b>Rien pour l'instant</b>Les étapes validées, les quiz et les tampons apparaîtront ici.</div>}
      {groups.map(g => (
        <section key={g.key}>
          <div className="sech"><h2>{g.key === today ? "Aujourd'hui" : g.key === yesterday ? "Hier" : cap(dateFr(g.key))}</h2></div>
          <div className="rows">{g.items.map(e => <Line key={e.uid} e={e} places={places} />)}</div>
        </section>
      ))}
    </div>
  );
}
