/* Flow.tsx — la coquille des écrans d'exercice (étapes guidées), l'écran de fin, le tampon et « Qui joue ? ».

   ─── <Flow> ───────────────────────────────────────────────────────────────────────────────────────────────
   <Flow step="quiz" day={i} right="3/10" progress={0.3} foot={<button className="btn pri">Vérifier</button>}
         bodyKey={qi} footKey={phase}>
     …contenu de la page (sans <div> englobant : Flow en ajoute un, animé)…
   </Flow>
   Props :
     step       "rev" | "lec" | "quiz" | "duo" | "eco" — couleur (classe m-<étape>) et sous-titre par défaut
     day        n° de jour 0–89, ou null hors journée (révision libre, révisions depuis l'onglet Cartes)
     title      titre en haut (défaut : nom de l'étape ; « Lecture » pour une écoute de lecture)
     sub        sous-titre (défaut : « Jour n · Méthode »)
     m          classe de couleur si différente de l'étape (ex. "stamp")
     right      zone à droite du titre (compteur « 3/10 »…)
     progress   barre de progression simple, de 0 à 1
     segs       barre en segments { n, cur } (prioritaire sur progress)
     foot       boutons du pied de page (fixé en bas) ; plusieurs boutons se partagent la largeur,
                classe « nar » pour un bouton carré étroit
     footKey    à changer quand un bouton du pied en remplace un autre au même endroit (« Voir la réponse » →
                « Je savais ») : les touchers du pied sont ignorés pendant 350 ms (pas de double validation)
     bodyKey    à changer pour rejouer l'animation d'entrée du contenu (nouvelle question, nouvelle page)
     anim       false : pas d'animation d'entrée du contenu
     onClose    croix en haut à gauche (défaut : useBack() vers la journée, ou /cartes si day est null)
     overlay    éléments en position fixe (bandeau de correction .fb du quiz…) : rendus hors du contenu animé.
                Ne jamais mettre d'élément fixe dans children : l'animation d'entrée (transform) le décalerait.
   Aides : guardTaps(ms) ignore les touchers du pied de page et du bandeau .fb pendant ms ;
           useBack() → back(fallback) : retour à l'écran précédent de l'application, sinon à « fallback ».

   ─── <Fin> ────────────────────────────────────────────────────────────────────────────────────────────────
   À rendre à la place de <Flow> quand l'exercice est fini (if (fini) return <Fin … />).
   <Fin day={i} step="lec" title="Leçon terminée" text="Place au quiz." extra={…} />
   Props : day, step, title, text?, extra? (sous le texte), nomark? (ne pas valider l'étape : révision libre, ou
   quand l'écran a déjà envoyé sa propre action, comme « quiz »), nohand? (pas de « Au tour de … »),
   flowTitle?, flowSub?, m? (transmis à la coquille).
   Effets : valide l'étape (action « step », avec toast « Annuler ») si elle ne l'est pas déjà ; pour une étape que chacun
   fait pour soi (révisions, quiz), propose « Au tour de <l'autre> » : la personne change et l'écran d'exercice
   repart de zéro (la route d'une étape est remontée à chaque changement de personne). Pied : retour au programme,
   « Suivant : <étape> » (remplace l'écran courant), ou « Tamponner la journée ».

   ─── tampon ───────────────────────────────────────────────────────────────────────────────────────────────
   askStamp(day)  demande confirmation s'il reste des étapes, puis doStamp
   doStamp(day)   pose le tampon (toast « Annuler ») et joue l'animation plein écran #stampfx ;
                  « Continuer » ramène à la journée. <StampFx /> est placé une fois par App.

   ─── whoSheet() ───────────────────────────────────────────────────────────────────────────────────────────
   Feuille « Qui joue ? » : choisit la personne qui tient l'appareil (réglage de cet appareil). */
import { useCallback, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import type { MouseEvent as ReactMouseEvent, ReactNode } from "react";
import { createPortal } from "react-dom";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { CARDS, FIRST, N, today } from "../../shared/core.ts";
import { PROFILES, SOLO, STEPS, isStamped, nameOf, other, stampCount, stepDone, streak } from "../../shared/state.ts";
import type { Profile, State, Step } from "../../shared/state.ts";
import { store, useStore } from "../store.ts";
import { validate } from "../act.ts";
import { STEP, dayPath, plural, stepTitle, useToday } from "../util.ts";
import { Avatar } from "./Avatar.tsx";
import { Icon } from "./Icon.tsx";
import type { IconName } from "./Icon.tsx";
import { openSheet } from "./Sheet.tsx";
import { toast } from "./toast.tsx";

/* ---------- retour ---------- */
/** Retour à l'écran précédent s'il appartient à l'application, sinon vers « fallback » (en remplaçant l'adresse). */
export function useBack(): (fallback: string) => void {
  const nav = useNavigate();
  return useCallback((fallback: string) => {
    const s: unknown = window.history.state;
    const idx = s && typeof s === "object" ? (s as { idx?: unknown }).idx : 0;
    if (typeof idx === "number" && idx > 0) void nav(-1);
    else void nav(fallback, { replace: true });
  }, [nav]);
}

/* ---------- garde anti double toucher ---------- */
let guardUntil = 0;
/** Ignore les touchers du pied de page (et du bandeau de correction .fb) pendant « ms » millisecondes. */
export function guardTaps(ms = 350): void { guardUntil = performance.now() + ms; }
function onGuardedClick(e: ReactMouseEvent<HTMLElement>): void {
  if (performance.now() >= guardUntil) return;
  const t = e.target instanceof Element ? e.target : null;
  if (t && t.closest(".ffoot, .fb")) { e.preventDefault(); e.stopPropagation(); }
}

/* ---------- étapes d'une journée ---------- */
export interface StepInfo { id: Step; t: string; m: string; min: number; ico: IconName; done: boolean; odone: boolean | null }
export function stepsOf(st: State, i: number, who: Profile, td: string): StepInfo[] {
  return STEPS.map(id => ({
    ...STEP[id], id, t: stepTitle(i, id),
    done: stepDone(st, i, id, who, td),
    odone: SOLO[id] ? stepDone(st, i, id, other(who), td) : null,
  }));
}

/* ---------- la coquille ---------- */
let lastFlowKey = "";
export interface FlowProps {
  step: Step;
  day: number | null;
  title?: string;
  sub?: string;
  m?: string;
  right?: ReactNode;
  progress?: number;
  segs?: { n: number; cur: number };
  foot?: ReactNode;
  footKey?: string | number;
  bodyKey?: string | number;
  anim?: boolean;
  onClose?: () => void;
  overlay?: ReactNode;
  children?: ReactNode;
}
export function Flow({ step, day, title, sub, m, right, progress = 0, segs, foot, footKey, bodyKey, anim = true, onClose, overlay, children }: FlowProps) {
  const { state } = useStore();
  const td = useToday();
  const back = useBack();
  const loc = useLocation();
  const root = useRef<HTMLDivElement>(null);
  /* fondu d'entrée une seule fois par écran (pas quand l'exercice laisse place à l'écran de fin) */
  useLayoutEffect(() => {
    if (loc.key !== lastFlowKey) { lastFlowKey = loc.key; root.current?.classList.add("enter"); }
  }, [loc.key]);
  useLayoutEffect(() => { if (footKey !== undefined) guardTaps(); }, [footKey]);
  const close = onClose || (() => back(day == null ? "/cartes" : dayPath(state, day, td)));
  const s = STEP[step];
  const pct = Math.round(Math.max(0, Math.min(1, progress)) * 100) + "%";
  return (
    <div ref={root} className={"flow m-" + (m || step)} onClickCapture={onGuardedClick}>
      <header className="ftop">
        <div className="r">
          <button type="button" className="ib" aria-label="Fermer" onClick={close}><Icon name="x" /></button>
          <div className="tt"><b>{title || stepTitle(day ?? 0, step)}</b><small>{sub || (day == null ? s.m : "Jour " + (day + 1) + " · " + s.m)}</small></div>
          <div className="rt" id="frt">{right}</div>
        </div>
        {segs
          ? <div className="fbar segs" id="fbar">{Array.from({ length: segs.n }, (_, k) => <i key={k} className={k <= segs.cur ? "on" : ""} />)}</div>
          : <div className="fbar" id="fbar"><i style={{ width: pct }} /></div>}
      </header>
      <div className="fbody" id="fbody">
        <div key={bodyKey} className={anim ? "enter" : undefined}>{children}</div>
      </div>
      <div className="ffoot"><div className="r" id="ffoot">{foot}</div></div>
      {overlay}
    </div>
  );
}

/* ---------- écran de fin ---------- */
export interface FinProps {
  day: number | null;
  step: Step | null;
  title: string;
  text?: ReactNode;
  extra?: ReactNode;
  nomark?: boolean;
  nohand?: boolean;
  flowTitle?: string;
  flowSub?: string;
  m?: string;
}
export function Fin({ day, step, title, text, extra, nomark, nohand, flowTitle, flowSub, m }: FinProps) {
  const { state, prefs } = useStore();
  const td = useToday();
  const back = useBack();
  const who = prefs.who, ot = other(who);
  const marked = useRef(false);

  useEffect(() => {
    window.scrollTo(0, 0);
    if (marked.current || nomark || day == null || !step) return;
    marked.current = true;
    const v = store.get(), w = v.prefs.who, d = today();
    if (stepDone(v.state, day, step, w, d)) return;
    validate({ type: "step", day, step, who: w, done: true, date: d }, stepTitle(day, step) + " : étape validée");
  }, [day, step, nomark]);

  const close = () => back(day == null ? "/cartes" : dayPath(state, day, td));
  let hand: ReactNode = null;
  if (day != null && step && SOLO[step] && !nohand) {
    hand = stepDone(state, day, step, ot, td)
      ? <p className="hand" style={{ display: "flex", gap: 8, alignItems: "center", justifyContent: "center" }}><Avatar who={ot} cls="s" />{nameOf(state, ot)} l'a fait aussi</p>
      : <button type="button" className="btn sm hand" onClick={() => { store.setPrefs({ who: ot }); toast("Au tour de " + nameOf(state, ot)); }}><Icon name="swap" />Au tour de {nameOf(state, ot)}</button>;
  }
  let foot: ReactNode;
  if (day == null) foot = <button type="button" className="btn pri" onClick={close}>Terminer</button>;
  else {
    const nx = stepsOf(state, day, who, td).find(s => !s.done);
    foot = <>
      <button type="button" className="btn nar" aria-label="Retour au programme" onClick={close}><Icon name="home" /></button>
      {nx ? <Link className={"btn pri m-" + nx.id} to={"/jour/" + (day + 1) + "/" + nx.id} replace>Suivant : {nx.t}<Icon name="right" /></Link>
        : isStamped(state, day) ? <button type="button" className="btn pri" onClick={close}>Retour au programme</button>
          : <button type="button" className="btn pri m-stamp" onClick={() => doStamp(day)}><span lang="ja">済</span> Tamponner la journée</button>}
    </>;
  }
  return (
    <Flow step={step || "rev"} day={day} title={flowTitle} sub={flowSub} m={m} progress={1} foot={foot} footKey="fin">
      <div className="fin">
        <div className="ok"><Icon name="check" /></div>
        <h2>{title}</h2>
        {text != null ? <p>{text}</p> : null}
        {extra}
        {hand}
      </div>
    </Flow>
  );
}

/* ---------- tampon ---------- */
interface Fx { day: number; fresh: number; sk: number; last: boolean; key: number }
let fx: Fx | null = null, fxSeq = 0;
const fxListeners = new Set<() => void>();
const fxChanged = () => fxListeners.forEach(l => l());

export function doStamp(i: number): void {
  const td = today(), fresh = CARDS[i]!.filter(c => FIRST[c.id] === i).length;
  validate({ type: "stamp", day: i, date: td }, "Jour " + (i + 1) + " tamponné", { undoMsg: "Tampon retiré" });
  const st = store.get().state;
  fx = { day: i, fresh, sk: streak(st, td), last: stampCount(st) === N, key: ++fxSeq };
  fxChanged();
}

export function askStamp(i: number): void {
  const v = store.get(), td = today();
  const miss = stepsOf(v.state, i, v.prefs.who, td).filter(s => !s.done);
  if (!miss.length) { doStamp(i); return; }
  openSheet({
    title: "Tamponner quand même ?",
    render: close => (
      <>
        <p className="lead">Il reste {plural(miss.length, "étape")} : {miss.map(s => s.t).join(", ")}.</p>
        <div style={{ display: "grid", gap: 10 }}>
          <button type="button" className="btn big pri m-stamp" onClick={() => { close(); doStamp(i); }}>Tamponner la journée</button>
          <button type="button" className="btn big" onClick={close}>Continuer le programme</button>
        </div>
      </>
    ),
  });
}

const subscribeFx = (l: () => void): (() => void) => { fxListeners.add(l); return () => { fxListeners.delete(l); }; };

/** L'animation du tampon, plein écran. À placer une fois dans l'application (à l'intérieur du routeur). */
export function StampFx() {
  const f = useSyncExternalStore(subscribeFx, () => fx);
  const nav = useNavigate();
  const btn = useRef<HTMLButtonElement>(null);
  useEffect(() => { if (f) btn.current?.focus({ preventScroll: true }); }, [f]);
  if (!f) return null;
  const done = () => {
    fx = null; fxChanged();
    const v = store.get();
    void nav(dayPath(v.state, f.day, today()), { replace: true });
  };
  return createPortal(
    <div id="stampfx" key={f.key} role="dialog" aria-modal="true" aria-label={"Jour " + (f.day + 1) + " tamponné"}>
      <div className="hk" lang="ja">済</div>
      <h2>{f.last ? "90 jours bouclés !" : "Jour " + (f.day + 1) + " tamponné !"}</h2>
      <p>
        {f.last
          ? <><span lang="ja">おめでとう！</span> Vous êtes allés au bout du programme.</>
          : (f.fresh ? plural(f.fresh, "nouvelle carte", "nouvelles cartes") + (f.fresh > 1 ? " rejoignent" : " rejoint") + " vos révisions. " : "") + (f.sk > 1 ? f.sk + " jours d'affilée." : "À demain pour la suite.")}
      </p>
      <button ref={btn} type="button" className="btn pri big m-stamp" id="fxok" onClick={done}>Continuer</button>
    </div>,
    document.body,
  );
}

/* ---------- qui joue ? ---------- */
function WhoChoice({ onDone }: { onDone: () => void }) {
  const { state, prefs } = useStore();
  return (
    <>
      <p className="lead">Chacun garde ses révisions et ses scores. Le programme et les tampons sont communs.</p>
      <div className="choice">
        {PROFILES.map(w => (
          <button key={w} type="button" className={w === prefs.who ? "me" : ""} aria-pressed={w === prefs.who}
            onClick={() => { store.setPrefs({ who: w }); onDone(); }}>
            <Avatar who={w} cls="l" /><span>{nameOf(state, w)}</span>
          </button>
        ))}
      </div>
    </>
  );
}
export function whoSheet(): void {
  openSheet({ title: "Qui joue ?", render: close => <WhoChoice onDone={close} /> });
}

/** Pastille « Qui joue ? » (avatars superposés), avec le point de synchronisation si demandé. */
export function WhoButton({ label, sync }: { label?: string; sync?: boolean }) {
  const { state, prefs, sync: s, pending } = useStore();
  const who = prefs.who;
  const [late, setLate] = useState(false);
  /* des actions en attente depuis plus de 2 s : le point passe au gris */
  useEffect(() => {
    if (!pending) return;
    const t = window.setTimeout(() => setLate(true), 2000);
    return () => { clearTimeout(t); setLate(false); };
  }, [pending]);
  const ok = s === "ok" && !(pending && late);
  return (
    <button type="button" className="who" onClick={whoSheet} aria-label={label || "Qui joue ? Actuellement " + nameOf(state, who)}>
      <Avatar who={who} cls="me" /><Avatar who={other(who)} />
      {sync ? <i className={"sync" + (ok ? "" : " off")} /> : null}
    </button>
  );
}
