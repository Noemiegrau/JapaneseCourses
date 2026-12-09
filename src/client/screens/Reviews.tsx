/* Reviews.tsx — les révisions (cartes espacées) : du jour (day), depuis l'onglet Cartes (day = null), ou libres
   (free : 20 cartes au hasard, sans effet sur le calendrier ni sur les cartes).
   Chaque réponse envoie une action « card ». Un bouton discret permet d'annuler la dernière réponse seulement
   (un seul niveau) : la carte revient à sa place dans la séance. */
import { useEffect, useRef, useState } from "react";
import { ALL, cardExample, cardLabel, cardSay, kanjiInfo, shuffle, today } from "../../shared/core.ts";
import type { Card } from "../../shared/core.ts";
import { MAXR, answer, deckIds, dueList, nameOf, reviewedToday } from "../../shared/state.ts";
import { Snd } from "../audio.ts";
import { undoAction } from "../act.ts";
import { store, useStore } from "../store.ts";
import { Fin, Flow } from "../ui/Flow.tsx";
import { Icon } from "../ui/Icon.tsx";
import { Jp } from "../ui/Jp.tsx";
import { Seg } from "../ui/Seg.tsx";
import { useKeys } from "../ui/Sheet.tsx";
import type { Profile } from "../../shared/state.ts";
import { Ro } from "../ui/Ro.tsx";

interface Last { uid: string; id: string; qi: number; ok: boolean; pushed: boolean }
interface Sess { Q: string[]; N0: number; qi: number; shown: boolean; okN: number; koN: number; last: Last | null }

function Face({ c, jf }: { c: Card; jf: boolean }) {
  const ki = c.t === "kanji" ? kanjiInfo(c.f) : null, fr = ki ? ki.fr : c.b, ex = cardExample(c), n = Array.from(c.f).length;
  const gcls = c.t === "kanji" ? "kj" : c.t === "kana" ? (n > 1 ? "kj" : "kn") : n > 7 ? "md" : "";
  const tag = <span className="chip tag">{cardLabel(c)}</span>;
  const glyph = <div className={"g " + gcls} lang="ja">{c.f}</div>;
  /* un mot s'accompagne de sa transcription ; pas un kana (sa lecture est la réponse), ni un kanji (lectures au verso) */
  const ro = c.t === "mot" ? <Ro t={c.f} /> : null;
  return (
    <>
      <div className="face recto">
        {tag}
        {jf ? <>{glyph}{ro}</> : <div className="g fr">{fr}</div>}
        <div className="hint">Réponds de tête, puis touche la carte</div>
      </div>
      <div className="face verso">
        {tag}
        <button type="button" className="ib spk" data-say={cardSay(c)} aria-label="Écouter"><Icon name="spk" /></button>
        {glyph}{ro}
        <div className="a">{fr}</div>
        {ki ? <div className="a2" lang="ja">{ki.readings.map(r => r.disp).join("・")}<Ro t={ki.readings.map(r => r.disp).join("・")} /></div> : null}
        {ex ? <div className="ex"><Jp text={ex[0]} /><br />{ex[1]}</div> : null}
      </div>
    </>
  );
}

export function Reviews({ day, free = false }: { day: number | null; free?: boolean }) {
  const { prefs } = useStore();
  const [who] = useState<Profile>(prefs.who);
  const [s, setS] = useState<Sess>(() => {
    const st = store.get().state, td = today();
    const Q = free ? shuffle(deckIds(st)).slice(0, 20) : shuffle(dueList(st, who, td));
    return { Q, N0: Q.length, qi: 0, shown: false, okN: 0, koN: 0, last: null };
  });
  const busy = useRef(false);
  const title = free ? "Révision libre" : undefined;
  const sub = free ? "Sans effet sur le calendrier" : day == null ? nameOf(store.get().state, who) : undefined;
  const fin = s.qi >= s.Q.length;
  const id = s.Q[s.qi];

  useEffect(() => {
    if (!fin) Snd.preload(s.Q.slice(s.qi, s.qi + 3).map(i => cardSay(ALL[i]!)));
  }, [s.Q, s.qi, fin]);

  const show = () => {
    if (s.shown || fin || !id) return;
    setS({ ...s, shown: true });
    void Snd.play(cardSay(ALL[id]!));
  };
  const ans = (ok: boolean) => {
    if (!s.shown || fin || !id) return;
    let uid = "";
    if (!free) uid = store.dispatch({ type: "card", who, id, entry: answer(store.get().state, who, id, ok, today()) });
    const pushed = !ok && !s.Q.slice(s.qi + 1).includes(id);
    setS({
      ...s, Q: pushed ? [...s.Q, id] : s.Q, qi: s.qi + 1, shown: false,
      okN: s.okN + (ok ? 1 : 0), koN: s.koN + (ok ? 0 : 1),
      last: free ? null : { uid, id, qi: s.qi, ok, pushed },
    });
  };
  const undo = async () => {
    const l = s.last;
    if (!l || busy.current) return;
    busy.current = true;
    const done = await undoAction(l.uid, "Réponse annulée");
    busy.current = false;
    if (!done) return;
    setS(p => ({
      ...p, Q: l.pushed ? p.Q.slice(0, -1) : p.Q, qi: l.qi, shown: false,
      okN: p.okN - (l.ok ? 1 : 0), koN: p.koN - (l.ok ? 0 : 1), last: null,
    }));
  };
  const undoBtn = (s.last
    ? <button type="button" className="linkbtn" onClick={() => { void undo(); }}>Annuler la dernière réponse</button> : null);

  const onKey = (key: string): boolean => {
    if (fin) return false;
    if (!s.shown && (key === " " || key === "Enter")) { show(); return true; }
    if (s.shown && (key === "ArrowRight" || key === "2" || key === "Enter")) { ans(true); return true; }
    if (s.shown && (key === "ArrowLeft" || key === "1")) { ans(false); return true; }
    return false;
  };
  useKeys(e => onKey(e.key));

  if (fin) {
    const st = store.get().state, td = today(), total = deckIds(st).length;
    const nomark = free || day == null;
    if (!s.N0) {
      return <Fin day={free ? null : day} step="rev" nomark={nomark} nohand={!total} flowTitle={title} flowSub={sub}
        title={total ? "Rien à réviser" : "Pas encore de cartes"}
        text={!total ? "Les kana, kanji et mots d'une journée arrivent ici quand vous la tamponnez. Ils reviennent ensuite juste avant l'oubli : 1, 2, 4, 7, 15 puis 30 jours."
          : reviewedToday(st, who, td) >= MAXR ? "Quota de " + MAXR + " cartes atteint pour aujourd'hui. La suite demain." : "Toutes tes cartes sont à jour. Reviens demain."} />;
    }
    const firstTry = Math.max(0, s.N0 - new Set(s.Q.slice(s.N0)).size);
    return <Fin day={free ? null : day} step="rev" nomark={nomark} flowTitle={title} flowSub={sub}
      title={free ? "Révision libre terminée" : "Révisions terminées"}
      text={firstTry + " sur " + s.N0 + " du premier coup." + (free ? "" : " Les autres reviennent demain.")}
      extra={undoBtn} />;
  }

  const c = ALL[id!]!, jf = prefs.dir === "jf";
  return (
    <Flow step="rev" day={free ? null : day} title={title} sub={sub} right={(s.qi + 1) + "/" + s.Q.length} progress={s.qi / s.Q.length}
      bodyKey={s.qi} footKey={s.qi + (s.shown ? "a" : "q")}
      foot={s.shown
        ? <>
          <button type="button" className="btn" onClick={() => ans(false)}><Icon name="redo" />À revoir</button>
          <button type="button" className="btn pri" onClick={() => ans(true)}><Icon name="check" />Je savais</button>
        </>
        : <button type="button" className="btn pri" onClick={show}>Voir la réponse</button>}>
      <div className="revtop">
        <Seg label="Sens des cartes" value={prefs.dir} onChange={d => store.setPrefs({ dir: d })}
          options={[{ value: "jf", label: "日本語 → français" }, { value: "fj", label: "français → 日本語" }]} />
      </div>
      <div className="fcw">
        <div key={s.qi} className={"fc " + (s.shown ? "flip" : "in")} role="button" tabIndex={0}
          aria-label={s.shown ? "Réponse" : "Carte : touche pour voir la réponse"}
          onClick={show} onKeyDown={e => { if (e.repeat || e.metaKey || e.ctrlKey || e.altKey) return; if (onKey(e.key)) e.preventDefault(); }}>
          <Face c={c} jf={jf} />
        </div>
      </div>
      {s.last ? <div style={{ display: "flex", justifyContent: "center", marginTop: 6 }}>{undoBtn}</div> : null}
    </Flow>
  );
}
