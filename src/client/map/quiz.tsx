/* quiz.tsx — « Avez-vous compris ? » : une question à la fois, correction immédiate.
   Tout juste : le lieu est tamponné dans le passeport de la personne qui tient l'appareil (annulable). */
import { useState } from "react";
import type { Place } from "../../shared/places/index.ts";
import { rubyPlain } from "../../shared/places/index.ts";
import { today } from "../../shared/core.ts";
import { store } from "../store.ts";
import type { Profile } from "../../shared/state.ts";
import { notify } from "./bridge.ts";
import { Hanko, Icon, Txt } from "./bits.tsx";

/** Tamponne (ou retire) un lieu, avec un message « Annuler ». */
export function stampPlace(p: Place, who: Profile, on: boolean): void {
  const uid = store.dispatch({ type: "visit", who, place: p.id, date: on ? today() : null });
  const undo = { label: "Annuler", run: () => { void store.undo(uid).then(r => { if (!r.ok) notify("Impossible d'annuler pour l'instant."); }); } };
  notify(on ? "Tamponné : " + rubyPlain(p.name.jp) + " est dans votre passeport" : "Retiré du passeport", undo);
}


export function PlaceQuiz({ place, who, visited }: { place: Place; who: Profile; visited: boolean }) {
  const qs = place.quiz || [];
  const [i, setI] = useState(0);
  const [pick, setPick] = useState<number | null>(null);
  const [good, setGood] = useState(0);
  const [done, setDone] = useState(false);
  const [fx, setFx] = useState(false);

  const restart = () => { setI(0); setPick(null); setGood(0); setDone(false); setFx(false); };
  const finish = (score: number) => {
    setDone(true);
    if (score === qs.length && !visited) { setFx(true); stampPlace(place, who, true); }
  };

  if (!qs.length) {
    return (
      <div className="vy-quiz">
        {visited ? <StampedNote /> : (
          <>
            <p className="mut">Pas encore de questions pour ce lieu. Vous avez tout lu ?</p>
            <button type="button" className="btn pri m-stamp big" onClick={() => { setFx(true); stampPlace(place, who, true); }}>Tamponner mon passeport</button>
          </>
        )}
        {fx && <StampFx />}
      </div>
    );
  }

  if (done) {
    const all = good === qs.length;
    return (
      <div className={"vy-quiz vy-qdone" + (all ? " ok" : "")}>
        {fx && <StampFx />}
        <div className="vy-qscore"><b>{good}</b><span>/ {qs.length}</span></div>
        {!all
          ? <p className="vy-qmsg">Presque ! Relisez les textes et réessayez : tout juste, et le lieu est tamponné.</p>
          : visited
            ? <p className="vy-qmsg">{fx ? "Parfait ! Le lieu est tamponné dans votre passeport." : "Parfait ! Ce lieu était déjà dans votre passeport."}</p>
            : (
              <>
                <p className="vy-qmsg">Tout juste ! Le tampon a été retiré du passeport.</p>
                <button type="button" className="btn pri m-stamp" onClick={() => { setFx(true); stampPlace(place, who, true); }}>Tamponner mon passeport</button>
              </>
            )}
        <button type="button" className={"btn " + (all ? "soft" : "pri") + " m-quiz"} onClick={restart}><Icon name="refresh" />Réessayer</button>
      </div>
    );
  }

  const q = qs[i]!;
  const answered = pick !== null;
  const right = answered && pick === q.answer;
  return (
    <div className="vy-quiz m-quiz">
      <div className="vy-qprog" aria-hidden="true">{qs.map((_, k) => <i key={k} className={k < i ? "dn" : k === i ? "on" : ""} />)}</div>
      <p className="vy-qn">Question {i + 1} sur {qs.length}</p>
      <h3 className="vy-qq"><Txt s={q.q} /></h3>
      <div className="opts" role="group" aria-label="Réponses">
        {q.options.map((o, k) => {
          const cls = !answered ? "" : k === q.answer ? "good" : k === pick ? "bad" : "dim";
          return (
            <button type="button" key={k} className={"opt " + cls} disabled={answered} onClick={() => { setPick(k); if (k === q.answer) setGood(g => g + 1); }}>
              <Txt s={o} />
            </button>
          );
        })}
      </div>
      {answered && (
        <div className={"vy-qfb " + (right ? "ok" : "ko")} role="status">
          <b><Icon name={right ? "check" : "x"} />{right ? "Bonne réponse !" : "Pas tout à fait."}</b>
          {q.why && <p><Txt s={q.why} /></p>}
          <button type="button" className="btn pri" onClick={() => {
            if (i + 1 < qs.length) { setI(i + 1); setPick(null); } else finish(good);
          }}>{i + 1 < qs.length ? "Question suivante" : "Voir le résultat"}<Icon name="right" /></button>
        </div>
      )}
    </div>
  );
}

function StampedNote() {
  return <div className="vy-qstamped"><Hanko /><p>Ce lieu est déjà dans votre passeport.</p></div>;
}

/** Le tampon 済 qui s'abat sur la page. */
function StampFx() {
  return <div className="vy-stampfx" aria-hidden="true"><Hanko className="big" /></div>;
}
