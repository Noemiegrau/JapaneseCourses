/* Listening.tsx — l'écoute ou la lecture du jour : consigne, liens vers les ressources, lecteur des phrases du jour
   (lecture / pause, précédente / suivante, vitesse lente, texte masquable, boucle « écouter puis répéter »). */
import { useEffect, useRef, useState } from "react";
import { EC, phrasesOf } from "../../shared/core.ts";
import { store, useStore } from "../store.ts";
import { Snd } from "../audio.ts";
import { ecoTitle, isReading, sleep, stepTitle } from "../util.ts";
import { Fin, Flow } from "../ui/Flow.tsx";
import { Icon } from "../ui/Icon.tsx";
import { Prose } from "../ui/Jp.tsx";
import { Seg } from "../ui/Seg.tsx";
import { Ro } from "../ui/Ro.tsx";

const lien = (t: string): [string, string][] => {
  const l: [string, string][] = [];
  if (/japonais en douceur|NHK/.test(t)) l.push(["https://www.deezer.com/fr/show/602952", "Le japonais en douceur (Deezer)"]);
  if (/Tadoku/.test(t)) l.push(["https://tadoku.org/japanese/en/free-books-en/", "Livres gratuits Tadoku"]);
  if (/Comprehensible Japanese/.test(t)) l.push(["https://www.youtube.com/results?search_query=Comprehensible+Japanese+complete+beginner", "Comprehensible Japanese (YouTube)"]);
  if (/jlpt\.jp/.test(t)) l.push(["https://www.jlpt.jp/e/", "jlpt.jp · Sample Questions"]);
  return l;
};

export function Listening({ day }: { day: number }) {
  const { prefs } = useStore();
  const t = EC[day] || "", ph = phrasesOf(day), kanaOnly = ph.length > 0 && ph.every(p => p.kana);
  const lecture = isReading(day), links = lien(t);
  const [cur, setCur] = useState(-1), [playing, setPlaying] = useState(false), [done, setDone] = useState(false);
  const tok = useRef(0), curRef = useRef(-1), items = useRef<(HTMLLIElement | null)[]>([]);

  const stop = () => { tok.current++; setPlaying(false); Snd.stop(); };
  /* Le premier Snd.play part dans le geste : aucun « await » avant. */
  const run = async (from: number) => {
    const my = ++tok.current;
    setPlaying(true);
    for (let k = from; k < ph.length; k++) {
      if (my !== tok.current) return;
      curRef.current = k; setCur(k);
      items.current[k]?.scrollIntoView({ block: "nearest", behavior: "smooth" });
      const t0 = Date.now(), ok = await Snd.play(ph[k]!.jp);
      if (my !== tok.current) return;
      if (!ok) break;
      await sleep(Math.min(6000, 700 + (Date.now() - t0) * 1.15));      // la pause pour répéter
    }
    if (my === tok.current) setPlaying(false);
  };
  useEffect(() => {
    Snd.preload(ph.slice(0, 4).map(p => p.jp));
    return () => { tok.current++; Snd.stop(); };    // eslint-disable-line react-hooks/exhaustive-deps
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (done) return <Fin day={day} step="eco" title={lecture ? "Lecture terminée" : "Écoute terminée"} text="L'oreille se forme un peu chaque jour." />;
  const titre = stepTitle(day, "eco");
  const prev = () => void run(Math.max(0, curRef.current - 1)), next = () => void run(Math.min(ph.length - 1, curRef.current + 1));
  const toggle = () => { if (playing) stop(); else void run(curRef.current < 0 || curRef.current >= ph.length - 1 ? 0 : curRef.current); };
  return (
    <Flow step="eco" day={day} title={titre} progress={0}
      foot={<button type="button" className="btn pri" onClick={() => { stop(); setDone(true); }}><Icon name="check" />{lecture ? "Lecture terminée" : "Écoute terminée"}</button>}>
      <p className="qq">{lecture ? "Lecture" : "Écoute"}</p>
      <h2 className="h2">{ecoTitle(day)}</h2>
      <div className="card">
        <Prose text={t} />
        {/Tadoku/.test(t) && <p className="mut" style={{ fontSize: 14.5, marginTop: 10 }}>Filtrez par niveau et choisissez un livre marqué « <span lang="ja">無料で読む</span> » (lecture gratuite).</p>}
        {links.length > 0 && <div className="lnk">{links.map(l => <a key={l[0]} className="btn soft" href={l[0]} target="_blank" rel="noopener">{l[1]}<Icon name="ext" /></a>)}</div>}
      </div>
      {ph.length > 0 && (
        <div className="card">
          <h3><Icon name="head" />{kanaOnly ? "Les sons du jour" : "Écoute active"}</h3>
          <p className="mut" style={{ fontSize: 15, marginBottom: 12 }}>Écoute, puis répète à voix haute pendant la pause.</p>
          <div className="player">
            <div className="pctl">
              <button type="button" className="ib" aria-label="Précédent" onClick={prev}><Icon name="left" /></button>
              <button type="button" className="pl" aria-label={playing ? "Pause" : "Lecture"} onClick={toggle}><Icon name={playing ? "pause" : "play"} /></button>
              <button type="button" className="ib" aria-label="Suivant" onClick={next}><Icon name="right" /></button>
            </div>
            <div className="popt">
              <Seg label="Vitesse" value={prefs.slow ? "1" : "0"} onChange={v => store.setPrefs({ slow: v === "1" })} options={[{ value: "0", label: "Normal" }, { value: "1", label: "Lent" }]} />
              <button type="button" className="btn sm" aria-pressed={prefs.hide} onClick={() => store.setPrefs({ hide: !prefs.hide })}><Icon name="eye" />{prefs.hide ? "Afficher le texte" : "Cacher le texte"}</button>
            </div>
            <ol className={"phr" + (prefs.hide ? " hide" : "")}>
              {ph.map((p, k) => (
                <li key={k} ref={el => { items.current[k] = el; }} className={k === cur ? "on" : undefined} onClick={() => void run(k)}>
                  <span className="n">{k + 1}</span>
                  <span><span lang="ja">{p.jp}</span><Ro t={p.jp} /><small>{p.fr}</small></span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      )}
    </Flow>
  );
}
