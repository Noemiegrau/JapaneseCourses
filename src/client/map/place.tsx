/* place.tsx — la fiche d'un lieu : photos, nom, présentation, textes à lire, culture, histoire, quiz, lieu suivant. */
import { useState } from "react";
import type { CSSProperties } from "react";
import type { Place } from "../../shared/places/index.ts";
import { rubyPlain } from "../../shared/places/index.ts";
import type { Profile, State } from "../../shared/state.ts";
import { nameOf, other } from "../../shared/state.ts";
import { Hanko, Icon, KindIcon, RubyRo, Say, Txt, paras, photoUrl } from "./bits.tsx";
import { LEVELS, kindOf, kmLabel } from "./geo.ts";
import { Carousel, Viewer } from "./photos.tsx";
import { setReadPrefs, useReadPrefs } from "./prefs.ts";
import { PlaceQuiz, stampPlace } from "./quiz.tsx";
import { ReadingCard, StoryBlock } from "./readings.tsx";

export const dateFr = (d: string): string => {
  const t = new Date(d + "T12:00:00");
  return isNaN(t.getTime()) ? d : t.toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: t.getFullYear() !== new Date().getFullYear() ? "numeric" : undefined });
};

/** Réglages de lecture, toujours à portée (barre collante en haut de la fiche). */
export function ReadBar({ title }: { title?: string }) {
  const rp = useReadPrefs();
  return (
    <div className="vy-rbar">
      {title && <span className="vy-rbar-t" lang="ja">{title}</span>}
      <div className="vy-rbar-b" role="group" aria-label="Réglages de lecture">
        <button type="button" aria-pressed={rp.furi} onClick={() => setReadPrefs({ furi: !rp.furi })} title="Afficher la lecture : furigana au-dessus des kanji, lettres latines dessous">
          <span lang="ja"><ruby>振<rt>ふ</rt></ruby>り<ruby>仮名<rt>がな</rt></ruby></span><span className="sr">Furigana</span>
        </button>
        <button type="button" aria-pressed={rp.trad} onClick={() => setReadPrefs({ trad: !rp.trad })} title="Montrer toutes les traductions">
          <Icon name="eye" /><span>Traductions</span>
        </button>
      </div>
    </div>
  );
}

export interface NextInfo { place: Place; label: string; dist: number }

export function PlaceBody({ place, who, state, next, onNext }: { place: Place; who: Profile; state: State; next: NextInfo | null; onNext: (id: string) => void }) {
  const rp = useReadPrefs();
  const [viewer, setViewer] = useState<number | null>(null);
  const k = kindOf(place.kind);
  const mine = state.visits[who]?.[place.id] || null;
  const o = other(who), theirs = state.visits[o]?.[place.id] || null;
  const readings = place.readings || [];
  return (
    <div className={"vy-pl" + (rp.furi ? "" : " vy-nofuri")}>
      <Carousel key={place.id} photos={place.photos || []} kind={place.kind} onOpen={setViewer} />
      <header className="vy-pl-hd">
        <div className="vy-pl-tags">
          <span className="vy-kchip" style={{ "--k": k.color } as CSSProperties}><KindIcon kind={place.kind} />{k.fr}</span>
          <span className="vy-lvl" title={LEVELS[place.level]}>Lecture <b>{"●".repeat(place.level)}<i>{"●".repeat(3 - place.level)}</i></b></span>
          {mine && <span className="vy-visited"><Hanko />Visité le {dateFr(mine)}</span>}
        </div>
        <h1 className="vy-pl-jp"><Say text={place.name.jp} label={"Écouter : " + rubyPlain(place.name.jp)} /></h1>
        <p className="vy-pl-fr">{place.name.fr}</p>
        <p className="vy-pl-loc">
          <span lang="ja"><RubyRo text={place.city.jp} /></span><span className="mut"> · </span><span lang="ja"><RubyRo text={place.pref} /></span>
          <span className="mut"> — {place.city.fr}</span>
        </p>
      </header>
      <ReadBar title={rubyPlain(place.name.jp)} />
      <div className="vy-pl-main">
        {place.tagline && <p className="vy-tagline"><Txt s={place.tagline} /></p>}
        {place.intro && <div className="vy-prose">{paras(place.intro)}</div>}
        {theirs && (
          <p className="vy-other"><span className={"av s " + o}>{nameOf(state, o).slice(0, 1)}</span>{nameOf(state, o)} y est passé·e le {dateFr(theirs)}.</p>
        )}

        {readings.length > 0 && (
          <section className="vy-sec">
            <h2><span lang="ja">{"読"}</span>À lire sur place</h2>
            <p className="vy-sec-sub">Touchez le japonais pour l'entendre, la ligne pour la traduire.</p>
            {readings.map((r, i) => <ReadingCard key={place.id + i} r={r} trad={rp.trad} photoCount={(place.photos || []).length} onPhoto={setViewer} />)}
          </section>
        )}

        {place.culture && (
          <section className="vy-sec vy-culture">
            <h2><span lang="ja">{"文"}</span>Note de culture</h2>
            <div className="vy-prose">{paras(place.culture)}</div>
          </section>
        )}

        {place.story && (
          <section className="vy-sec">
            <h2><span lang="ja">{"史"}</span>Un peu d'histoire</h2>
            <StoryBlock key={place.id} s={place.story} trad={rp.trad} />
          </section>
        )}

        <section className="vy-sec" id="vy-quiz">
          <h2><span lang="ja">{"問"}</span>Avez-vous compris ?</h2>
          <PlaceQuiz key={place.id} place={place} who={who} visited={!!mine} />
          {mine && <button type="button" className="linkbtn vy-unstamp" onClick={() => stampPlace(place, who, false)}>Retirer du passeport</button>}
        </section>

        {next && (
          <section className="vy-sec vy-next">
            <h2><span lang="ja">{"次"}</span>{next.label}</h2>
            <button type="button" className="vy-nextc" onClick={() => onNext(next.place.id)}>
              <Thumb place={next.place} />
              <span className="vy-nextc-t">
                <b lang="ja"><RubyRo plain text={next.place.name.jp} /></b>
                <span>{next.place.name.fr}</span>
                <small>{kmLabel(next.dist)} à vol d'oiseau</small>
              </span>
              <Icon name="right" />
            </button>
          </section>
        )}
      </div>
      {viewer != null && (place.photos || []).length > 0 && <Viewer photos={place.photos} start={viewer} onClose={() => setViewer(null)} />}
    </div>
  );
}

/** Vignette d'un lieu : sa première photo, sinon l'icône de son genre. */
export function Thumb({ place, className }: { place: Place; className?: string }) {
  const ph = (place.photos || [])[0];
  const k = kindOf(place.kind);
  return (
    <span className={"vy-thumb " + (className || "")} style={{ "--k": k.color } as CSSProperties}>
      <KindIcon kind={place.kind} bare />
      {ph && <img src={photoUrl(ph.file)} alt="" loading="lazy" decoding="async" width={120} height={120} onError={e => { e.currentTarget.style.display = "none"; }} />}
    </span>
  );
}
