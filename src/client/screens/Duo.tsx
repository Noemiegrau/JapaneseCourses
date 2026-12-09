/* Duo.tsx — l'activité à deux (échauffement minuté, consigne, outils : chrono, tirage, score).
   Les minuteurs (échauffement et chrono) vivent ici, pas dans les feuilles : fermer la feuille du chrono ne l'arrête pas. */
import { useEffect, useMemo, useState } from "react";
import { D, drawPools, profOf, shuffle } from "../../shared/core.ts";
import type { Draw } from "../../shared/core.ts";
import type { Profile, Score } from "../../shared/state.ts";
import { nameOf } from "../../shared/state.ts";
import { Snd } from "../audio.ts";
import { store, useStore } from "../store.ts";
import { Avatar } from "../ui/Avatar.tsx";
import { Fin, Flow } from "../ui/Flow.tsx";
import { Icon } from "../ui/Icon.tsx";
import { Prose, mix } from "../ui/Jp.tsx";
import { Seg } from "../ui/Seg.tsx";
import { Sheet, useKeys } from "../ui/Sheet.tsx";
import { Timer, useTimer } from "../ui/Timer.tsx";
import type { TimerApi } from "../ui/Timer.tsx";
import { toast } from "../ui/toast.tsx";
import { Ro } from "../ui/Ro.tsx";

type Kind = "kana" | "mots" | "kanji" | "fr";
const NAMES: Record<Kind, string> = { kana: "Kana", mots: "Mots", kanji: "Kanji", fr: "Français → 日本語" };

/* ---------- chrono ---------- */
function ChronoSheet({ timer, dur, setDur, onClose }: { timer: TimerApi; dur: number; setDur: (m: number) => void; onClose: () => void }) {
  return (
    <Sheet title="Chrono" cls="m-duo" onClose={onClose}>
      <div style={{ display: "grid", justifyItems: "center", gap: 10 }}>
        <Seg label="Durée" value={String(dur)} onChange={v => { setDur(+v); timer.reset(+v * 60); }}
          options={[1, 2, 3, 5, 10].map(m => ({ value: String(m), label: m + " min" }))} />
        <div style={{ width: "100%" }}><Timer timer={timer} /></div>
      </div>
    </Sheet>
  );
}

/* ---------- tirage au sort ---------- */
interface DrawState { src: Kind; bag: Draw[]; cur: Draw | null; open: boolean }
function drawNext(pools: Record<Kind, Draw[]>, src: Kind, bag: Draw[]): DrawState {
  const b = bag.length ? bag.slice() : shuffle(pools[src]);
  return { src, bag: b, cur: b.pop() ?? null, open: false };
}
function DrawSheet({ pools, avail, onClose }: { pools: Record<Kind, Draw[]>; avail: Kind[]; onClose: () => void }) {
  const [d, setD] = useState<DrawState>(() => drawNext(pools, avail.includes("mots") ? "mots" : avail[0]!, []));
  const cur = d.cur;
  useEffect(() => { if (cur) Snd.preload([cur.say]); }, [cur]);
  const pick = () => setD(drawNext(pools, d.src, d.bag));
  useKeys(e => { if (e.key === " " || e.key === "Enter") { pick(); return true; } }, { inSheet: true });
  const n = cur ? Array.from(cur.jp || "").length : 0;
  return (
    <Sheet title="Tirage au sort" cls="m-duo" onClose={onClose}>
      <div style={{ display: "grid", gap: 12 }}>
        <div style={{ display: "flex", justifyContent: "center" }}>
          <Seg label="Type de tirage" value={d.src} onChange={v => setD(drawNext(pools, v, []))}
            options={avail.map(k => ({ value: k, label: NAMES[k] }))} />
        </div>
        <div className="draw" id="drw" role="button" tabIndex={0} aria-live="polite" onClick={() => {
          if (!cur) return;
          if (!d.open) void Snd.play(cur.say);
          setD({ ...d, open: !d.open });
        }}>
          {cur ? (
            <>
              {cur.text ? <div className="g tx">{cur.text}</div> : <div className={"g" + (n <= 2 ? " one" : "")} lang="ja">{cur.jp}</div>}
              {/* un mot tiré se lit aussi en lettres latines ; pas un kana : sa lecture est la réponse */}
              {d.src === "mots" ? <Ro t={cur.jp} /> : null}
              <div className={"sub" + (d.open ? "" : " hid")} lang={d.open && cur.subJp ? "ja" : undefined}>{d.open ? cur.sub : "Touche pour voir la réponse"}</div>
              {d.open && cur.subJp ? <Ro t={cur.sub} /> : d.open && d.src === "kanji" ? <Ro t={cur.sub.split(" · ")[1]} /> : null}
            </>
          ) : null}
        </div>
        <button type="button" className="btn pri big" onClick={pick}><Icon name="dice" />Tirer</button>
      </div>
    </Sheet>
  );
}

/* ---------- score ---------- */
function ScoreSheet({ day, onClose }: { day: number; onClose: () => void }) {
  const { state } = useStore();
  const g = state.games[day];
  const v: Score = Array.isArray(g) ? [g[0] | 0, g[1] | 0] : [0, 0];
  const set = (sc: Score) => { store.dispatch({ type: "game", day, score: sc }); };
  const bump = (k: 0 | 1, dlt: number) => { const w: Score = [v[0], v[1]]; w[k] = Math.max(0, w[k] + dlt); set(w); };
  return (
    <Sheet title="Score du jour" cls="m-duo" onClose={onClose}>
      <div className="score">
        {(["a", "b"] as Profile[]).map((w, k) => (
          <div key={w}>
            <div className="nm"><Avatar who={w} cls="s" /><span>{nameOf(state, w)}</span></div>
            <b>{v[k]}</b>
            <div className="pm">
              <button type="button" aria-label="Retirer un point" onClick={() => bump(k as 0 | 1, -1)}><Icon name="minus" /></button>
              <button type="button" aria-label="Ajouter un point" onClick={() => bump(k as 0 | 1, 1)}><Icon name="plus" /></button>
            </div>
          </div>
        ))}
      </div>
      <button type="button" className="btn ghost" style={{ width: "100%", marginTop: 10 }} onClick={() => set([0, 0])}>Remettre à zéro</button>
    </Sheet>
  );
}

export function Duo({ day }: { day: number }) {
  const { state } = useStore();
  const x = D[day]!, prof = profOf(day), m = x.d.match(/^([^:.]{3,40}?) :/);
  const warm = useTimer({ rounds: [120, 90, 60] });
  const chrono = useTimer({ secs: 120 });
  const [dur, setDur] = useState(2);
  const [sheet, setSheet] = useState<"chrono" | "tirage" | "score" | null>(null);
  const [done, setDone] = useState(false);
  const pools = useMemo(() => drawPools(day), [day]);
  const avail = (Object.keys(NAMES) as Kind[]).filter(k => pools[k].length);

  if (done) return <Fin day={day} step="duo" title="Bien parlé !" text="Chaque phrase dite à voix haute compte plus que dix phrases lues." />;

  const finish = () => { warm.reset(); chrono.reset(); setSheet(null); setDone(true); };
  const tirage = () => {
    if (!avail.length) { toast("Rien à tirer pour l'instant."); return; }
    setSheet("tirage");
  };
  const close = () => setSheet(null);
  return (
    <Flow step="duo" day={day} title="À deux" progress={0}
      foot={<button type="button" className="btn pri" onClick={finish}><Icon name="check" />Activité terminée</button>}>
      <p className="qq">Activité à deux</p>
      <h2 className="h2">{m ? m[1] : "On parle !"}</h2>
      <div className="note"><Avatar who={prof} /><span><b>{nameOf(state, prof)} mène le jeu.</b> Parlez, trompez-vous, corrigez-vous : c'est le cœur du programme.</span></div>
      {day >= 7 ? (
        <div className="card">
          <h3><Icon name="timer" />Échauffement · 5 min</h3>
          <p className="mut" style={{ fontSize: 15 }}>Reprenez l'activité du jour {day - 6} (« {mix(D[day - 7]!.t)} ») en version courte, 3 tours de suite. Même contenu, de plus en plus vite.</p>
          <div id="warm"><Timer timer={warm} /></div>
          <details className="more"><summary><Icon name="right" />Revoir la consigne du jour {day - 6}</summary><Prose text={D[day - 7]!.d} /></details>
        </div>
      ) : null}
      <div className="card"><h3><Icon name="chat" />{day >= 7 ? "Puis l'activité du jour" : "L'activité du jour"}</h3><Prose text={x.d} /></div>
      <div className="sech"><h2>Outils</h2></div>
      <div className="toolrow">
        <button type="button" className="tool" onClick={() => setSheet("chrono")}><Icon name="timer" />Chrono</button>
        <button type="button" className="tool" onClick={tirage}><Icon name="dice" />Tirage</button>
        <button type="button" className="tool" onClick={() => setSheet("score")}><Icon name="score" />Score</button>
      </div>
      {sheet === "chrono" ? <ChronoSheet timer={chrono} dur={dur} setDur={setDur} onClose={close} /> : null}
      {sheet === "tirage" ? <DrawSheet pools={pools} avail={avail} onClose={close} /> : null}
      {sheet === "score" ? <ScoreSheet day={day} onClose={close} /> : null}
    </Flow>
  );
}
