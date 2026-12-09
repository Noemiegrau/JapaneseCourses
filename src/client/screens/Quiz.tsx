/* Quiz.tsx — le quiz du jour (QCM, écoute, paires, ordre des mots, écriture) ; à la fin, action « quiz » puis <Fin nomark>.
   Les questions viennent de buildQuiz(jour, tentative) : « Refaire le quiz » change de tentative, donc de questions.
   Le bandeau de correction (.fb) est dans « overlay » de Flow (position fixe, hors du contenu animé). */
import { Fragment, useEffect, useMemo, useRef, useState } from "react";
import type { ReactNode } from "react";
import { buildQuiz, today } from "../../shared/core.ts";
import type { QMcq, QOrder, QPairs, QWrite, Question } from "../../shared/core.ts";
import { quizScore } from "../../shared/state.ts";
import type { Profile } from "../../shared/state.ts";
import { validate } from "../act.ts";
import { Snd } from "../audio.ts";
import { useStore } from "../store.ts";
import { plural } from "../util.ts";
import { Avatar } from "../ui/Avatar.tsx";
import { Fin, Flow, guardTaps } from "../ui/Flow.tsx";
import { Icon } from "../ui/Icon.tsx";
import { Pad } from "../ui/Pad.tsx";
import type { PadHandle } from "../ui/Pad.tsx";
import { useKeys } from "../ui/Sheet.tsx";
import { Ro, roOf } from "../ui/Ro.tsx";

/** Texte de solution : les passages en japonais sont balisés lang="ja", avec leur transcription dessous (ro). */
function Sol({ text, ro }: { text: string; ro: boolean }) {
  const out: ReactNode[] = [];
  const re = /[\u3040-\u30ff\u4e00-\u9fff][\u3040-\u30ff\u4e00-\u9fff\u3000-\u303f\uff00-\uffef ]*/g;
  let last = 0, m: RegExpExecArray | null, n = 0;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index));
    out.push(ro && roOf(m[0]) ? <span key={n++} lang="ja" className="jr">{m[0]}<Ro t={m[0]} /></span> : <span key={n++} lang="ja">{m[0]}</span>);
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push(text.slice(last));
  return <>{out.map((x, k) => <Fragment key={k}>{x}</Fragment>)}</>;
}

/* questions où la lecture du kana est ce qu'il faut trouver : pas de transcription */
const KANA_Q = /^(kana-r|kana-l|r-kana)$/;

interface Fb { ok: boolean; msg: ReactNode }
/** État propre à la question affichée (remis à zéro à chaque question). */
interface QS {
  picked: number | null;             // QCM : option choisie
  l: number | null; r: number | null; // paires : sélection en cours
  done: number[]; err: number; bad: { l: number; r: number } | null;
  tiles: number[];                    // ordre : tuiles posées
  seen: boolean;                      // écriture : modèle montré
}
const fresh = (): QS => ({ picked: null, l: null, r: null, done: [], err: 0, bad: null, tiles: [], seen: false });

function entering(x: Question | undefined, nx: Question | undefined): void {
  if (x && x.type === "mcq" && x.show.audio) void Snd.play(x.show.audio);
  Snd.preload([x && "say" in x ? x.say : undefined, nx && nx.type === "mcq" ? nx.show.audio : undefined, nx && "say" in nx ? nx.say : undefined]);
}

export function Quiz({ day }: { day: number }) {
  const { state, prefs } = useStore();
  const who = prefs.who;
  const [attempt, setAttempt] = useState(0);
  const qs = useMemo(() => buildQuiz(day, attempt), [day, attempt]);
  const [qi, setQi] = useState(0);
  const [score, setScore] = useState(0);
  const [fin, setFin] = useState(false);
  const [fb, setFb] = useState<Fb | null>(null);
  const [s, setS] = useState<QS>(fresh);
  const pad = useRef<PadHandle>(null);
  const fbBtn = useRef<HTMLButtonElement>(null);
  const timer = useRef(0);

  const x = qs[qi];
  const n = qs.length;
  const lock = fb !== null;

  useEffect(() => { entering(qs[0], qs[1]); }, [qs]);
  useEffect(() => { if (fb) fbBtn.current?.focus({ preventScroll: true }); }, [fb]);
  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => { window.scrollTo(0, 0); }, [qi, attempt]);

  const feedback = (ok: boolean, msg: ReactNode, sc = score) => {
    guardTaps();
    setFb({ ok, msg });
    if (ok) setScore(sc + 1);
  };

  const finish = (sc: number) => {
    setFin(true);
    setFb(null);
    validate({ type: "quiz", day, who, score: sc, total: n, date: today() }, "Quiz : " + sc + " / " + n + " enregistré");
  };
  const advance = (sc: number) => {
    if (qi + 1 >= n) { finish(sc); return; }
    setQi(qi + 1); setFb(null); setS(fresh());
    entering(qs[qi + 1], qs[qi + 2]);
  };
  const retry = () => {
    const a = attempt + 1, next = buildQuiz(day, a);
    setAttempt(a); setQi(0); setScore(0); setFin(false); setFb(null); setS(fresh());
    entering(next[0], next[1]);
  };

  const pickOpt = (q: QMcq, k: number) => {
    if (lock) return;
    setS({ ...s, picked: k });
    void Snd.play(q.say);
    feedback(k === q.answer, <Sol text={q.sol} ro={!KANA_Q.test(q.kind)} />);
  };

  const pickPair = (q: QPairs, side: "l" | "r", k: number) => {
    if (lock || s.done.includes(k)) return;
    const cur = { ...s, bad: null, [side]: k } as QS;
    if (side === "l") void Snd.play(q.pairs[k]!.say);
    if (cur.l == null || cur.r == null) { setS(cur); return; }
    if (cur.l === cur.r) {
      const done = [...s.done, cur.l];
      if (side === "r") void Snd.play(q.pairs[cur.l]!.say);
      setS({ ...cur, done, l: null, r: null });
      if (done.length === q.pairs.length) feedback(cur.err <= 1, cur.err ? plural(cur.err, "erreur") + " en chemin." : "Toutes les paires du premier coup.");
    } else {
      setS({ ...cur, err: cur.err + 1, bad: { l: cur.l, r: cur.r }, l: null, r: null });
      clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setS(p => ({ ...p, bad: null })), 380);
    }
  };

  const check = (q: QOrder) => {
    if (lock) return;
    const ok = s.tiles.map(k => q.tokens[k]).join(" ") === q.tokens.join(" ");
    void Snd.play(q.say);
    feedback(ok, <><span lang="ja">{q.sol}</span><Ro t={q.sol} /></>);
  };
  const reveal = (q: QWrite) => {
    if (lock || s.seen) return;
    setS({ ...s, seen: true });
    void Snd.play(q.say);
  };
  const self = (ok: boolean) => {
    if (lock) return;
    const sc = ok ? score + 1 : score;
    if (ok) setScore(sc);
    advance(sc);
  };

  useKeys(e => {
    if (fin) return;
    if (fb && e.key === "Enter") { advance(score); return true; }
    if (!fb && x && x.type === "mcq" && /^[1-4]$/.test(e.key)) {
      const k = +e.key - 1;
      if (k < x.options.length) pickOpt(x, k);
      return true;
    }
  });

  /* ---------- écran de fin ---------- */
  if (fin) {
    const duel = (
      <div className="duel">
        {(["a", "b"] as Profile[]).map(w => {
          const v = w === who ? [score, n] : quizScore(state, day, w);
          return <div key={w}><Avatar who={w} cls="s" />{v ? <>{v[0]} <small>/ {v[1]}</small></> : <small>pas encore</small>}</div>;
        })}
      </div>
    );
    return (
      <Fin day={day} step="quiz" nomark
        title={score === n ? "Sans faute !" : score >= n * 0.7 ? "Bien joué !" : "Quiz terminé"}
        text={score + (score > 1 ? " bonnes réponses sur " : " bonne réponse sur ") + n + "."}
        extra={<>{duel}<button type="button" className="linkbtn" onClick={retry}>Refaire le quiz</button></>} />
    );
  }
  if (!x) return <Fin day={day} step="quiz" title="Quiz terminé" text="Pas de question aujourd'hui." />;

  /* ---------- question ---------- */
  let body: ReactNode, foot: ReactNode = null, phase = "q";
  if (x.type === "mcq") {
    const sh = x.show, long = x.options.some(o => Array.from(o.t).length > (o.jp ? 3 : 5));
    const roq = !KANA_Q.test(x.kind);   // question de kana : la lecture est la réponse, on ne la montre pas
    body = (
      <>
        <div className="qp">
          {sh.audio ? <button type="button" className="lis" data-say={sh.audio} aria-label="Réécouter"><Icon name="spk" /></button>
            : sh.jp ? <div className={"g" + (sh.big ? " big" : "")} lang="ja">{sh.jp}{roq ? <Ro t={sh.jp} /> : null}</div>
              : <div className={"g tx" + (sh.big ? " big" : "")}>{sh.text}</div>}
        </div>
        <div className={"opts" + (long ? "" : " g2")}>
          {x.options.map((o, k) => {
            const cls = s.picked == null ? "" : k === x.answer ? " good" : k === s.picked ? " bad" : " dim";
            return <button key={k} type="button" className={"opt" + cls} lang={o.jp ? "ja" : undefined} disabled={s.picked != null} onClick={() => pickOpt(x, k)}>{o.t}{o.jp && roq ? <Ro t={o.t} /> : null}</button>;
          })}
        </div>
      </>
    );
  } else if (x.type === "pairs") {
    const cls = (side: "l" | "r", k: number) => {
      if (s.done.includes(k)) return " ok";
      if (s.bad && s.bad[side] === k) return " bad";
      return s[side] === k ? " sel" : "";
    };
    /* paires kana ↔ lecture : la lecture est ce qu'il faut trouver, on ne l'écrit pas sous le kana */
    const kanaPairs = x.fam === "kana";
    body = (
      <div className="pairs">
        <div className="col">
          {x.pairs.map((p, k) => <button key={k} type="button" className={"pr" + cls("l", k)} lang="ja" disabled={s.done.includes(k)} onClick={() => pickPair(x, "l", k)}>{p.l}{kanaPairs ? null : <Ro t={p.l} />}</button>)}
        </div>
        <div className="col">
          {x.right.map(k => <button key={k} type="button" className={"pr" + cls("r", k)} disabled={s.done.includes(k)} onClick={() => pickPair(x, "r", k)}>{x.pairs[k]!.r}</button>)}
        </div>
      </div>
    );
  } else if (x.type === "order") {
    body = (
      <>
        <div className="qp" style={{ minHeight: 96 }}><div className="g tx">{x.fr}</div></div>
        <div className="ans" id="ans" lang="ja">
          {s.tiles.map(k => <button key={k} type="button" className="tile" lang="ja" onClick={() => { if (!lock) setS({ ...s, tiles: s.tiles.filter(v => v !== k) }); }}>{x.tokens[k]}<Ro t={x.tokens[k]} mode="part" /></button>)}
        </div>
        <div className="bank">
          {x.shuffled.map(k => {
            const used = s.tiles.includes(k);
            return <button key={k} type="button" className={"tile" + (used ? " used" : "")} lang="ja" onClick={() => { if (!lock && !used) setS({ ...s, tiles: [...s.tiles, k] }); }}>{x.tokens[k]}<Ro t={x.tokens[k]} mode="part" /></button>;
          })}
        </div>
      </>
    );
    if (!fb) foot = <button type="button" className="btn pri" disabled={s.tiles.length !== x.tokens.length} onClick={() => check(x)}>Vérifier</button>;
  } else {
    body = (
      <div className="padw">
        <div className="wprompt"><b>{x.hint}</b><span>Trace-le au doigt, sans modèle.</span></div>
        <Pad ref={pad} target={x.target} check={s.seen} />
        {s.seen ? null : <div className="padbar"><button type="button" className="btn sm" onClick={() => pad.current?.clear()}><Icon name="trash" />Effacer</button></div>}
      </div>
    );
    phase = s.seen ? "seen" : "q";
    foot = s.seen
      ? <>
        <button type="button" className="btn" onClick={() => self(false)}><Icon name="x" />Raté</button>
        <button type="button" className="btn pri" onClick={() => self(true)}><Icon name="check" />Réussi</button>
      </>
      : <button type="button" className="btn pri" onClick={() => reveal(x)}>Vérifier</button>;
  }

  const overlay = fb ? (
    <div className={"fb" + (fb.ok ? "" : " ko")}>
      <div className="r">
        <div className="m"><Icon name={fb.ok ? "check" : "x"} /><span>{fb.ok ? "Bien joué !" : "Pas tout à fait"}{fb.msg ? <small>{fb.msg}</small> : null}</span></div>
        <button type="button" ref={fbBtn} className="btn pri big" onClick={() => advance(score)}>{qi < n - 1 ? "Continuer" : "Voir le score"}</button>
      </div>
    </div>
  ) : null;

  return (
    <Flow step="quiz" day={day} title="Quiz" right={(qi + 1) + "/" + n} progress={qi / n} bodyKey={attempt + "-" + qi}
      foot={foot} footKey={attempt + "-" + qi + phase + (fb ? "f" : "")} overlay={overlay}>
      <p className="qq">{x.q}</p>
      {body}
    </Flow>
  );
}
