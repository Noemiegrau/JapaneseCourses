/* Lesson.tsx — la leçon du jour : le point du jour, les kana, les kanji et les mots, avec la feuille
   « Écrire de mémoire » (regarder, cacher le modèle, écrire au doigt, vérifier). */
import { useEffect, useRef, useState } from "react";
import { D, isKatakana, kanjiInfo, kanjiOf, exOf, pKana, pV, profOf, sayKey } from "../../shared/core.ts";
import { nameOf, other } from "../../shared/state.ts";
import { Snd } from "../audio.ts";
import { useStore } from "../store.ts";
import { plural, sleep } from "../util.ts";
import { Avatar } from "../ui/Avatar.tsx";
import { Fin, Flow } from "../ui/Flow.tsx";
import { Icon } from "../ui/Icon.tsx";
import { Jp, Prose, mix } from "../ui/Jp.tsx";
import { Pad } from "../ui/Pad.tsx";
import type { PadHandle } from "../ui/Pad.tsx";
import { closeSheet, openSheet, useKeys } from "../ui/Sheet.tsx";
import { Ro } from "../ui/Ro.tsx";

/* ---------- écrire de mémoire ---------- */
interface WItem { target: string; hint: string; say: string; kanji?: boolean }

function WriteBody({ items, k }: { items: WItem[]; k: number }) {
  const it = items[k]!, last = k >= items.length - 1;
  const pad = useRef<PadHandle>(null);
  const [ghost, setGhost] = useState(false), [checked, setChecked] = useState(false);
  return (
    <div className="padw">
      <div className="wprompt"><b>{it.hint}</b><span>Écris-le de mémoire, puis vérifie.</span></div>
      <Pad ref={pad} target={it.target} ghost={ghost} check={checked} />
      <div className="padbar">
        <button type="button" className="btn sm" onClick={() => { pad.current?.clear(); setChecked(false); }}><Icon name="trash" />Effacer</button>
        <button type="button" className="btn sm" aria-pressed={ghost} onClick={() => setGhost(g => !g)}><Icon name="eye" />Modèle</button>
        <button type="button" className="btn sm" data-say={it.say}><Icon name="spk" />Écouter</button>
        {it.kanji
          ? <a className="btn sm" href={"https://jisho.org/search/" + encodeURIComponent(it.target + " #kanji")} target="_blank" rel="noopener">Ordre des traits<Icon name="ext" /></a>
          : null}
      </div>
      <button type="button" className="btn pri big" onClick={() => {
        if (!checked) { setChecked(true); void Snd.play(it.say); }
        else if (!last) writeSheet(items, k + 1);
        else closeSheet();
      }}>{!checked ? "Vérifier" : !last ? <>Suivant<Icon name="right" /></> : "Terminé"}</button>
    </div>
  );
}

function writeSheet(items: WItem[], k = 0): void {
  openSheet({
    title: "Écrire" + (items.length > 1 ? " · " + (k + 1) + " / " + items.length : ""),
    cls: "m-lec",
    render: () => <WriteBody key={k} items={items} k={k} />,
  });
}

/* ---------- pages ---------- */
function PointPage({ i }: { i: number }) {
  const { state } = useStore();
  const x = D[i]!, prof = profOf(i);
  return (
    <div>
      <p className="qq">Le point du jour</p>
      <h2 className="h2">{mix(x.t)}</h2>
      <div className="note"><Avatar who={prof} /><span><b>{nameOf(state, prof)} est prof du jour.</b> Lis la leçon, puis explique-la à {nameOf(state, other(prof))} sans regarder l'écran.</span></div>
      <Prose text={x.n} />
      <p className="mut" style={{ fontSize: 13.5, marginTop: 16 }}>Touche les mots surlignés pour les entendre.</p>
    </div>
  );
}

function KanaPage({ kana }: { kana: { jp: string; r: string }[] }) {
  const [heard, setHeard] = useState<ReadonlySet<number>>(new Set());
  const kata = isKatakana(kana[0]!.jp);
  return (
    <div>
      <p className="qq">{kata ? "Katakana" : "Hiragana"} du jour</p>
      <h2 className="h2">Écoute et répète</h2>
      <p className="lead">Touche chaque signe pour l'entendre, dis-le à voix haute, puis écris-le de mémoire.</p>
      <div className="kgrid">
        {kana.map((c, n) => (
          <button key={n} type="button" className={"kt" + (heard.has(n) ? " heard" : "")} data-say={c.jp} onClick={() => setHeard(h => new Set(h).add(n))}>
            <b lang="ja">{c.jp}</b><small>{c.r}</small>
          </button>
        ))}
      </div>
      <div className="tools">
        <button type="button" className="btn soft" onClick={() => writeSheet(kana.map(c => ({ target: c.jp, hint: c.r, say: c.jp })))}><Icon name="pen" />Écrire de mémoire</button>
        <a className="btn" href={"https://www.tofugu.com/japanese/learn-" + (kata ? "katakana" : "hiragana") + "/"} target="_blank" rel="noopener">Images pour retenir<Icon name="ext" /></a>
      </div>
    </div>
  );
}

function KanjiPage({ kj }: { kj: string[] }) {
  const items: WItem[] = kj.map(c => ({ target: c, hint: kanjiInfo(c).fr, say: kanjiInfo(c).readings[0]!.say, kanji: true }));
  return (
    <div>
      <p className="qq">Kanji du jour</p>
      <h2 className="h2">{plural(kj.length, "nouveau kanji", "nouveaux kanji")}</h2>
      <p className="lead">Regarde l'ordre des traits, inventez une image ensemble, puis écris-le 3 fois de mémoire.</p>
      {kj.map((c, n) => {
        const k = kanjiInfo(c);
        return (
          <div key={c} className="card kjc">
            <button type="button" className="big" lang="ja" data-say={k.readings[0]!.say} aria-label={"Écouter " + c}>{c}</button>
            <div>
              <div className="fr">{k.fr}</div>
              <div className="rd">{k.readings.map((r, m) => <Jp key={m} text={r.disp} say={r.say} />)}</div>
              <div className="acts"><button type="button" className="btn sm soft" onClick={() => writeSheet(items, n)}><Icon name="pen" />Écrire</button></div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

function WordsPage({ voc }: { voc: { jp: string; fr: string }[] }) {
  const [on, setOn] = useState(false);
  const tok = useRef(0);
  const rows = useRef<(HTMLLIElement | null)[]>([]);
  useEffect(() => () => { tok.current++; }, []);
  const all = async () => {
    if (on) { tok.current++; Snd.stop(); setOn(false); return; }
    const my = ++tok.current;
    setOn(true);
    for (const r of rows.current) {
      if (my !== tok.current) break;
      if (!r) continue;
      r.scrollIntoView({ block: "nearest", behavior: "smooth" });
      const ok = await Snd.play(r.dataset.say, { el: r });
      if (!ok || my !== tok.current) break;
      await sleep(900);
    }
    if (my === tok.current) setOn(false);
  };
  return (
    <div>
      <p className="qq">Vocabulaire</p>
      <h2 className="h2">{plural(voc.length, "mot")} du jour</h2>
      <p className="lead">Écoutez, puis lisez-les à voix haute ensemble.</p>
      <div className="tools" style={{ margin: "0 0 12px" }}>
        <button type="button" className="btn soft" onClick={() => { void all(); }}>{on ? <><Icon name="pause" />Arrêter</> : <><Icon name="play" />Tout écouter</>}</button>
      </div>
      <ul className="words">
        {voc.map((v, n) => {
          const e = exOf(v), ek = e ? sayKey(e[0]) : null;
          return (
            <li key={n} ref={el => { rows.current[n] = el; }} className="wd" role="button" tabIndex={0} data-say={sayKey(v.jp) || ""}>
              <span className="w" lang="ja">{v.jp}<Ro t={v.jp} /></span><span className="f">{v.fr}</span><span className="ib sp"><Icon name="spk" /></span>
              {e && ek ? <span className="e" data-say={ek}><span lang="ja">{e[0]}</span><Ro t={e[0]} />{e[1]}</span> : null}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/* ---------- l'écran ---------- */
export function Lesson({ day }: { day: number }) {
  const x = D[day]!, kana = pKana(x.kana), kj = kanjiOf(day), voc = pV(x.v);
  const pages = ["point"];
  if (kana.length) pages.push("kana");
  if (kj.length) pages.push("kanji");
  if (voc.length) pages.push("mots");
  const [p, setP] = useState(0), [fin, setFin] = useState(false);
  const page = pages[p]!;

  useEffect(() => {
    Snd.stop();
    window.scrollTo(0, 0);
    if (page === "kana") Snd.preload(kana.map(c => c.jp));
    if (page === "mots") Snd.preload(voc.map(v => v.jp));
    // eslint-disable-next-line react-hooks/exhaustive-deps -- les listes ne dépendent que du jour et de la page
  }, [page, day]);

  const next = () => { if (p < pages.length - 1) setP(p + 1); else { Snd.stop(); setFin(true); } };
  const prev = () => { if (p > 0) setP(p - 1); };
  useKeys(e => {
    if (fin) return;
    if (e.key === "ArrowRight") { next(); return true; }
    if (e.key === "ArrowLeft" && p > 0) { prev(); return true; }
  });

  if (fin) return <Fin day={day} step="lec" title="Leçon terminée" text="Place au quiz pour vérifier ce qui est resté." />;
  return (
    <Flow step="lec" day={day} segs={{ n: pages.length, cur: p }} bodyKey={p} footKey={p}
      foot={<>
        {p > 0 ? <button type="button" className="btn nar" aria-label="Page précédente" onClick={prev}><Icon name="left" /></button> : null}
        <button type="button" className="btn pri" onClick={next}>{p < pages.length - 1 ? <>Suivant<Icon name="right" /></> : <><Icon name="check" />Leçon terminée</>}</button>
      </>}>
      {page === "point" ? <PointPage i={day} />
        : page === "kana" ? <KanaPage kana={kana} />
          : page === "kanji" ? <KanjiPage kj={kj} />
            : <WordsPage voc={voc} />}
    </Flow>
  );
}
