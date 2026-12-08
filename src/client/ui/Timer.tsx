/* Timer.tsx — minuteur à anneau, en un ou plusieurs tours (échauffement 2 min → 1 min 30 → 1 min).

   L'état vit dans l'écran (hook), l'affichage peut être n'importe où, y compris dans une feuille qu'on ferme et rouvre :
     const chrono = useTimer({ secs: 120 });            // ou { rounds: [120, 90, 60], onEnd }
     <Timer timer={chrono} />
     chrono.reset(300)                                  // nouvelle durée (1er tour), arrêté
   API : rounds, idx (tour en cours), running, over (tour terminé), left (ms restantes), start(), pause(), toggle(), reset(secs?).

   « Démarrer » / « Reprendre » lance, dans le toucher, un son fait de silence puis de la cloche (Snd.alarm) : la cloche
   sonne à l'heure même si l'iPhone se verrouille. Le décompte à l'écran se recalcule d'après l'horloge. Si ce son n'a
   pas pu démarrer, la cloche est jouée à la fin par le décompte. Quitter l'écran arrête tout. */
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { Snd } from "../audio.ts";
import type { Alarm } from "../audio.ts";
import { Icon } from "./Icon.tsx";

export const fmt = (s: number): string => Math.floor(s / 60) + ":" + String(Math.floor(s % 60)).padStart(2, "0");

interface TS { rounds: number[]; idx: number; left: number; endAt: number; run: boolean; over: boolean; now: number }
export interface TimerApi {
  rounds: readonly number[];
  idx: number;
  running: boolean;
  over: boolean;
  /** millisecondes restantes dans le tour en cours */
  left: number;
  start(): void;
  pause(): void;
  toggle(): void;
  reset(secs?: number): void;
}

export function useTimer(opt: { rounds?: readonly number[]; secs?: number; onEnd?: () => void }): TimerApi {
  const [s, setS] = useState<TS>(() => {
    const rounds = opt.rounds && opt.rounds.length ? [...opt.rounds] : [opt.secs || 60];
    return { rounds, idx: 0, left: rounds[0]! * 1000, endAt: 0, run: false, over: false, now: 0 };
  });
  const sr = useRef(s);
  const alarm = useRef<Alarm | null>(null);
  const onEnd = useRef(opt.onEnd);
  useLayoutEffect(() => { onEnd.current = opt.onEnd; });

  const commit = useCallback((next: TS) => { sr.current = next; setS(next); }, []);
  const stopAlarm = () => { if (alarm.current) { alarm.current.stop(); alarm.current = null; } };

  /* décompte : recalculé d'après l'horloge (les minuteurs JavaScript s'arrêtent quand l'iPhone est verrouillé) */
  useEffect(() => {
    if (!s.run) return;
    const tick = () => {
      const cur = sr.current, now = Date.now();
      if (!cur.run) return;
      if (now < cur.endAt) { commit({ ...cur, now }); return; }
      const a = alarm.current;
      alarm.current = null;
      if (!a || a.failed()) Snd.bell();
      commit({ ...cur, run: false, left: 0, over: true, now });
      if (cur.idx >= cur.rounds.length - 1) onEnd.current?.();
    };
    const iv = window.setInterval(tick, 200);
    document.addEventListener("visibilitychange", tick);
    return () => { clearInterval(iv); document.removeEventListener("visibilitychange", tick); };
  }, [s.run, commit]);

  /* écran quitté : plus de cloche */
  useEffect(() => () => { if (alarm.current) { alarm.current.stop(); alarm.current = null; } }, []);

  const start = useCallback(() => {
    const cur = sr.current;
    if (cur.run) return;
    let { idx, left, over } = cur;
    if (over) {
      if (idx >= cur.rounds.length - 1) return;
      idx++; over = false; left = cur.rounds[idx]! * 1000;
    }
    const now = Date.now();
    if (alarm.current) alarm.current.stop();
    alarm.current = Snd.alarm(left);            // dans le geste : autorisé sur iPhone
    commit({ ...cur, idx, left, over, run: true, endAt: now + left, now });
  }, [commit]);
  const pause = useCallback(() => {
    const cur = sr.current;
    if (!cur.run) return;
    stopAlarm();
    const now = Date.now();
    commit({ ...cur, run: false, left: Math.max(0, cur.endAt - now), now });
  }, [commit]);
  const reset = useCallback((secs?: number) => {
    stopAlarm();
    const cur = sr.current, rounds = [...cur.rounds];
    if (secs) rounds[0] = secs;
    commit({ rounds, idx: 0, left: rounds[0]! * 1000, endAt: 0, run: false, over: false, now: 0 });
  }, [commit]);
  const toggle = useCallback(() => { if (sr.current.run) pause(); else start(); }, [pause, start]);

  return {
    rounds: s.rounds, idx: s.idx, running: s.run, over: s.over,
    left: s.run ? Math.max(0, s.endAt - s.now) : s.left,
    start, pause, toggle, reset,
  };
}

const R = 52, L = 2 * Math.PI * R;

export function Timer({ timer }: { timer: TimerApi }) {
  const { rounds, idx, running, over, left } = timer;
  const total = rounds[idx]! * 1000, last = idx >= rounds.length - 1;
  const label = running ? <><Icon name="pause" />Pause</>
    : over ? (!last ? <><Icon name="play" />{"Tour " + (idx + 2) + " · " + fmt(rounds[idx + 1]!)}</> : <><Icon name="check" />Terminé</>)
      : <><Icon name="play" />{left < total ? "Reprendre" : rounds.length > 1 ? "Tour " + (idx + 1) : "Démarrer"}</>;
  return (
    <div className="timer">
      {rounds.length > 1 ? (
        <div className="rounds">
          {rounds.map((r, k) => <span key={k} className={(k === idx && !over ? "on" : "") + (k < idx || (k === idx && over) ? " dn" : "")}>{fmt(r)}</span>)}
        </div>
      ) : null}
      <div className={"ring" + (over ? " end" : "")}>
        <svg viewBox="0 0 120 120">
          <circle className="tr" cx="60" cy="60" r={R} />
          <circle className="pg" cx="60" cy="60" r={R} strokeDasharray={L.toFixed(1)} style={{ strokeDashoffset: (L * (1 - left / total)).toFixed(1) }} />
        </svg>
        <div className="tm" role="timer">{fmt(Math.ceil(left / 1000))}</div>
      </div>
      <div className="trow">
        <button type="button" className="btn pri" onClick={timer.toggle} disabled={over && last}>{label}</button>
        <button type="button" className="btn" aria-label="Remettre à zéro" onClick={() => timer.reset()}><Icon name="redo" /></button>
      </div>
    </div>
  );
}
