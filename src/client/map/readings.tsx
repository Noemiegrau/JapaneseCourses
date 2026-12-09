/* readings.tsx — « À lire sur place » : chaque texte japonais avec un habillage qui évoque son support
   (panneau, menu, billet, ema, omikuji, dialogue, annonce, enseigne, affiche, plan).
   Chaque ligne : le japonais en grand (se prononce au toucher), la traduction cachée jusqu'à ce qu'on touche la ligne. */
import { useState } from "react";
import type { Line, Reading, ReadingType, Ruby as RubyText, Story } from "../../shared/places/index.ts";
import { Icon, RubyRo, Say, Txt, paras } from "./bits.tsx";

export const READING_TYPES: Record<ReadingType, { fr: string; jp: RubyText }> = {
  panneau: { fr: "Panneau", jp: "{案内板|あんないばん}" },
  menu: { fr: "Menu", jp: "メニュー" },
  billet: { fr: "Billet", jp: "{切符|きっぷ}" },
  annonce: { fr: "Annonce", jp: "アナウンス" },
  ema: { fr: "Ema", jp: "{絵馬|えま}" },
  omikuji: { fr: "Omikuji", jp: "おみくじ" },
  dialogue: { fr: "Dialogue", jp: "{会話|かいわ}" },
  affiche: { fr: "Affiche", jp: "ポスター" },
  plan: { fr: "Plan", jp: "{地図|ちず}" },
  enseigne: { fr: "Enseigne", jp: "{看板|かんばん}" },
};

/** Une ligne de japonais : prononciation au toucher du texte, traduction au toucher du reste de la ligne. */
export function LineRow({ l, open, onToggle, kind, side }: { l: Line; open: boolean; onToggle: () => void; kind?: ReadingType; side?: "l" | "r" }) {
  const speaker = kind === "dialogue" && l.note;
  return (
    <div className={"vy-ln" + (open ? " open" : "") + (side ? " " + side : "")} onClick={onToggle}>
      {speaker && <span className="vy-ln-who"><Txt s={l.note} /></span>}
      <div className="vy-ln-row">
        <Say text={l.jp} className="vy-ln-jp" />
        {l.price && <><i className="vy-ln-dots" aria-hidden="true" /><Say text={l.price} className="vy-ln-pr" /></>}
      </div>
      <button type="button" className="vy-ln-tr" aria-expanded={open} onClick={e => { e.stopPropagation(); onToggle(); }}>
        {open
          ? <span className="vy-ln-fr"><Txt s={l.fr} />{l.note && !speaker && <small><Txt s={l.note} /></small>}</span>
          : <span className="vy-ln-hid"><Icon name="eye" />Traduction</span>}
      </button>
    </div>
  );
}

/** Lignes avec leur état « traduction visible ». Toutes visibles si le réglage « traductions » est activé. */
function useReveal(n: number, all: boolean): [(i: number) => boolean, (i: number) => void, boolean, () => void] {
  const [shown, setShown] = useState<boolean[]>(() => Array(n).fill(false));
  const isOpen = (i: number) => all || !!shown[i];
  const allOpen = all || (n > 0 && shown.filter(Boolean).length >= n);
  const toggle = (i: number) => { if (!all) setShown(s => { const c = s.slice(); c[i] = !c[i]; return c; }); };
  const toggleAll = () => setShown(Array(n).fill(!allOpen));
  return [isOpen, toggle, allOpen, toggleAll];
}

export function Words({ words }: { words: [RubyText, string][] }) {
  return (
    <ul className="vy-words" aria-label="Mots utiles">
      {words.map(([jp, fr], i) => (
        <li key={i}><Say text={jp} className="vy-w-jp" /><span><Txt s={fr} /></span></li>
      ))}
    </ul>
  );
}

export function ReadingCard({ r, trad, photoCount, onPhoto }: { r: Reading; trad: boolean; photoCount: number; onPhoto: (i: number) => void }) {
  const [isOpen, toggle, allOpen, toggleAll] = useReveal(r.lines.length, trad);
  const t = READING_TYPES[r.type] || READING_TYPES.panneau;
  /* dialogue : le premier qui parle à gauche, les autres à droite */
  const first = r.lines.find(l => l.note)?.note;
  const hasPhoto = r.photo != null && r.photo >= 0 && r.photo < photoCount;
  return (
    <article className={"vy-rd t-" + r.type}>
      <header className="vy-rd-hd">
        <span className="vy-rd-type"><span lang="ja"><RubyRo text={t.jp} /></span>{t.fr}</span>
        <h3><Txt s={r.title} /></h3>
        {r.context && <p><Txt s={r.context} /></p>}
      </header>
      <div className="vy-obj">
        {r.type === "billet" && <span className="vy-tk-stub" aria-hidden="true" />}
        {r.type === "ema" && <span className="vy-ema-hole" aria-hidden="true" />}
        {r.lines.map((l, i) => (
          <LineRow key={i} l={l} open={isOpen(i)} onToggle={() => toggle(i)} kind={r.type}
            side={r.type === "dialogue" ? (l.note && l.note !== first ? "r" : "l") : undefined} />
        ))}
      </div>
      <div className="vy-rd-ft">
        {!trad && r.lines.length > 1 && (
          <button type="button" className="btn sm soft" onClick={toggleAll}>
            <Icon name="eye" />{allOpen ? "Tout recacher" : "Tout traduire"}
          </button>
        )}
        {hasPhoto && (
          <button type="button" className="btn sm" onClick={() => onPhoto(r.photo!)}>
            <Icon name="camera" />À lire sur la photo {r.photo! + 1}
          </button>
        )}
      </div>
      {r.words && r.words.length > 0 && <Words words={r.words} />}
    </article>
  );
}

export function StoryBlock({ s, trad }: { s: Story; trad: boolean }) {
  const lines = s.lines || [];
  const [isOpen, toggle] = useReveal(lines.length, trad);
  return (
    <article className="vy-story">
      <div className="vy-story-era">
        <span lang="ja" className="vy-story-jp"><RubyRo text={s.era} /></span>
        <span><Txt s={s.eraFr} /></span>
        <b>{s.when}</b>
      </div>
      <h3><Txt s={s.title} /></h3>
      <div className="vy-prose">{paras(s.text)}</div>
      {lines.length > 0 && (
        <div className="vy-story-lines">
          {lines.map((l, i) => <LineRow key={i} l={l} open={isOpen(i)} onToggle={() => toggle(i)} />)}
        </div>
      )}
    </article>
  );
}
