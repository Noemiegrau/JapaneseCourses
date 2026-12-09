/* Day.tsx — l'accueil (« Aujourd'hui », la journée en cours) et la page d'un jour (/jour/<n>) :
   les cinq étapes, les tampons de la semaine, la série, et le tampon de la journée. */
import { Suspense, lazy } from "react";
import { Link } from "react-router-dom";
import { D, N, WK, kanjiOf, pKana, pV, profOf, weekOf } from "../../shared/core.ts";
import { SOLO, deckStats, homeDay, isStamped, nameOf, quizScore, stampOf, streak } from "../../shared/state.ts";
import type { Profile, State } from "../../shared/state.ts";
import { useStore } from "../store.ts";
import { validate } from "../act.ts";
import { cap, dateFr, ecoTitle, plural, useTitle, useToday } from "../util.ts";
import { Avatar } from "../ui/Avatar.tsx";
import { Icon } from "../ui/Icon.tsx";
import { WhoButton, askStamp, stepsOf, useBack } from "../ui/Flow.tsx";
import type { StepInfo } from "../ui/Flow.tsx";
import { openSheet } from "../ui/Sheet.tsx";
import { asset } from "../env.ts";
import { mix } from "../ui/Jp.tsx";

const Escale = lazy(() => import("../map/Escale.tsx"));

function stepSub(st: State, i: number, s: StepInfo, who: Profile, td: string): string {
  const x = D[i]!;
  if (s.id === "rev") {
    if (s.done) return "Fait pour aujourd'hui";
    const d = deckStats(st, who, td);
    if (!d.total) return "Premières cartes après le 1er tampon";
    return d.due ? plural(d.due, "carte") + " à revoir" : "Tout est à jour";
  }
  if (s.id === "lec") {
    const k = pKana(x.kana).length, v = pV(x.v).length, kj = kanjiOf(i).length, parts: string[] = [];
    if (k) parts.push(k + " kana");
    if (kj) parts.push(kj + " kanji");
    if (v) parts.push(plural(v, "mot"));
    return "Prof : " + nameOf(st, profOf(i)) + (parts.length ? " · " + parts.join(", ") : "");
  }
  if (s.id === "quiz") { const q = quizScore(st, i, who); return q ? "Score : " + q[0] + " / " + q[1] : "10 questions sur la leçon"; }
  if (s.id === "duo") { const m = x.d.match(/^([^:.]{3,40}?) :/); return m ? m[1]! : "Activité à deux"; }
  return ecoTitle(i);
}

function unstampSheet(d: number): void {
  openSheet({
    title: "Retirer le tampon ?",
    render: close => (
      <>
        <p className="lead">Les cartes du jour {d + 1} sortiront de vos révisions. Vos réponses déjà données sont conservées.</p>
        <div style={{ display: "grid", gap: 10 }}>
          <button type="button" className="btn big danger" onClick={() => {
            validate({ type: "stamp", day: d, date: null }, "Tampon du jour " + (d + 1) + " retiré", { undoMsg: "Tampon remis" });
            close();
          }}>Retirer le tampon</button>
          <button type="button" className="btn big" onClick={close}>Annuler</button>
        </div>
      </>
    ),
  });
}

/** home : l'accueil (le jour affiché est calculé) ; sinon « day » (0–89). */
export function Day({ day, home = false }: { day?: number; home?: boolean }) {
  const { state: st, prefs } = useStore();
  const td = useToday();
  const back = useBack();
  const i = home ? homeDay(st, td) : Math.max(0, Math.min(N - 1, day ?? 0));
  useTitle(home ? "" : "Jour " + (i + 1));
  const x = D[i]!, w = weekOf(i), who = prefs.who, steps = stepsOf(st, i, who, td), stamped = isStamped(st, i);
  const nextIdx = stamped ? -1 : steps.findIndex(s => !s.done), doneN = steps.filter(s => s.done).length;
  const left = steps.filter(s => !s.done).reduce((a, s) => a + s.min, 0), sk = streak(st, td);
  const weekDays: number[] = [];
  for (let d = w * 7; d < Math.min(N, w * 7 + 7); d++) weekDays.push(d);
  const st0 = stampOf(st, i);

  return (
    <div className="enter">
      <header className="hero">
        <div>
          {home
            ? <p className="eyebrow">{cap(dateFr(td))}</p>
            : <a className="back" href={asset("parcours")} onClick={e => { e.preventDefault(); back("/parcours"); }}><Icon name="left" />Parcours</a>}
          <h1>Jour {i + 1}<small>/ 90</small></h1>
          <p className="ttl">{mix(x.t)}</p>
          <p className="eyebrow" style={{ marginTop: 5 }}>Semaine {w + 1} · {WK[w]}</p>
        </div>
        <WhoButton sync />
      </header>
      <div className="wk" aria-label="Tampons de la semaine">
        {weekDays.map(d => {
          const on = isStamped(st, d);
          return (
            <Link key={d} className={"d" + (on ? " on" : "") + (d === i && !on ? " cur" : "")} to={"/jour/" + (d + 1)}
              aria-label={"Jour " + (d + 1) + (on ? ", tamponné" : "")} lang={on ? "ja" : undefined}>{on ? "済" : d + 1}</Link>
          );
        })}
        {sk > 1 ? <span className="fl" title="Jours d'affilée"><Icon name="flame" />{sk} jours</span> : null}
      </div>
      <div className="sech"><h2>Programme du jour</h2><span>{stamped || doneN === 5 ? "5 / 5" : doneN + " / 5 · " + left + " min"}</span></div>
      <ol className="steps">
        {steps.map((s, k) => {
          const pd = SOLO[s.id] && (s.done || s.odone)
            ? <span className="pd">{(["a", "b"] as const).map(p => <Avatar key={p} who={p} cls={(p === who ? s.done : s.odone) ? "" : "off"} />)}</span>
            : null;
          return (
            <li key={s.id}>
              <Link className={"step m-" + s.id + (k === nextIdx ? " next" : "") + (s.done ? " done" : "")} to={"/jour/" + (i + 1) + "/" + s.id}>
                <span className="bd"><Icon name={s.done ? "check" : s.ico} /></span>
                <div>
                  <div className="lb">{s.m} <i>· {s.min} min</i></div>
                  <div className="t">{s.t} {pd}</div>
                  <div className="s">{stepSub(st, i, s, who, td)}</div>
                </div>
                <span className="go">{k === nextIdx ? (doneN ? "Continuer" : "Commencer") : ""}<Icon name="right" /></span>
              </Link>
            </li>
          );
        })}
      </ol>
      <div className="stampbox">
        {stamped && st0 ? (
          <>
            <div className="stamped">
              <span className="hanko" lang="ja">済</span>
              <div><b>Jour {i + 1} tamponné</b><span>{cap(dateFr(st0))}{home && i < N - 1 ? " · à demain !" : ""}</span></div>
            </div>
            {i < N - 1 && !isStamped(st, i + 1)
              ? <Link className="btn" to={"/jour/" + (i + 2)}>Prendre de l'avance : jour {i + 2}<Icon name="right" /></Link>
              : null}
            <button type="button" className="linkbtn" onClick={() => unstampSheet(i)}>Retirer le tampon</button>
          </>
        ) : (
          <>
            <button type="button" className={"btn big m-stamp" + (doneN === 5 ? " pri" : "")} onClick={() => askStamp(i)}><span lang="ja">済</span> Tamponner la journée</button>
            {doneN < 5 ? <p className="mut" style={{ fontSize: 13.5 }}>Le tampon ajoute les cartes du jour à vos révisions.</p> : null}
          </>
        )}
      </div>
      {home ? <Suspense fallback={null}><Escale /></Suspense> : null}
    </div>
  );
}
