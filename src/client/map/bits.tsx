/* bits.tsx — petits morceaux d'interface de la section « Voyage » : japonais annoté, japonais qui se prononce,
   icônes, tampon. */
import { useRef } from "react";
import type { ReactNode } from "react";
import { rubyParts, rubyPlain } from "../../shared/places/index.ts";
import type { Ruby as RubyText } from "../../shared/places/index.ts";
import { speak } from "./bridge.ts";
import { kindOf } from "./geo.ts";
import { asset } from "../env.ts";
import { Ro, roOf } from "../ui/Ro.tsx";

/** Japonais annoté : les furigana s'affichent au-dessus des kanji (masqués par la classe .vy-nofuri d'un parent). */
export function Ruby({ text }: { text: RubyText }) {
  return <>{rubyParts(text).map((p, i) => (p.r ? <ruby key={i}>{p.t}<rt>{p.r}</rt></ruby> : <span key={i}>{p.t}</span>))}</>;
}

/** Japonais annoté et, dessous, sa transcription en lettres latines (plain : sans les furigana). Sans rien à
    transcrire (un prix, un kanji sans lecture), le japonais seul. */
export function RubyRo({ text, plain }: { text: RubyText; plain?: boolean }) {
  const jp = plain ? rubyPlain(text) : <Ruby text={text} />;
  if (!roOf(text, "ruby")) return <>{jp}</>;
  return <span className="vy-jr"><span>{jp}</span><Ro t={text} mode="ruby" /></span>;
}

/* une suite de japonais au milieu d'un texte français : groupes annotés {漢字|かんじ}, kana, kanji, ponctuation
   japonaise, avec les chiffres collés devant (900円) et les espaces entre deux morceaux de japonais */
const JP_C = "\\u3000-\\u303f\\u3040-\\u30ff\\u3400-\\u4dbf\\u4e00-\\u9fff\\uf900-\\ufaff\\uff01-\\uff60\\uff66-\\uff9f";
const JP_BIT = "(?:[0-9][0-9,.:]*)?(?:\\{[^{}|]+\\|[^{}]+\\}|[" + JP_C + "])+";
const JP_SEQ = new RegExp(JP_BIT + "(?: " + JP_BIT + ")*", "g");
/** Texte surtout français qui peut contenir du japonais : {漢字|かんじ} devient du ruby (furigana selon le réglage),
    le japonais passe en police japonaise, avec sa transcription dessous quand toutes les lectures sont connues ;
    le reste est laissé tel quel. Jamais d'accolade brute. */
export function Txt({ s }: { s: string | undefined | null }) {
  if (!s) return null;
  const out: ReactNode[] = [];
  let last = 0;
  for (const m of s.matchAll(JP_SEQ)) {
    if (m.index > last) out.push(s.slice(last, m.index));
    out.push(<span key={m.index} lang="ja" className="vy-jpi"><RubyRo text={m[0]} /></span>);
    last = m.index + m[0].length;
  }
  if (last < s.length) out.push(s.slice(last));
  return <>{out}</>;
}

/** Paragraphes (séparés par des retours à la ligne), japonais annoté compris. */
export const paras = (t: string): ReactNode => t.split(/\n+/).filter(Boolean).map((p, i) => <p key={i}><Txt s={p} /></p>);

/** Japonais qui se prononce quand on le touche. */
export function Say({ text, className, children, label }: { text: RubyText; className?: string; children?: ReactNode; label?: string }) {
  const ref = useRef<HTMLButtonElement>(null);
  return (
    <button type="button" ref={ref} lang="ja" className={"vy-say " + (className || "")} aria-label={label}
      onClick={e => {
        e.stopPropagation();
        speak(text);
        const el = ref.current;
        if (el) { el.classList.remove("on"); void el.offsetWidth; el.classList.add("on"); }
      }}>
      {children || <><Ruby text={text} /><Ro t={text} mode="ruby" /></>}
    </button>
  );
}

const P: Record<string, string> = {
  x: "M6 6l12 12M18 6 6 18",
  search: "M10.5 18a7.5 7.5 0 1 1 0-15 7.5 7.5 0 0 1 0 15zM21 21l-5.2-5.2",
  filter: "M4 6h16M7 12h10M10 18h4",
  plus: "M12 5v14M5 12h14",
  minus: "M5 12h14",
  home: "M12 3.2 4 7.5v9l8 4.3 8-4.3v-9zM4 7.5l8 4.3 8-4.3M12 11.8v9",
  layers: "M12 3 2.5 8 12 13l9.5-5zM2.5 12.5 12 17.5l9.5-5M2.5 16.8 12 21.8l9.5-5",
  left: "M15 5l-7 7 7 7",
  right: "M9 5l7 7-7 7",
  up: "M5 15l7-7 7 7",
  down: "M5 9l7 7 7-7",
  list: "M8.5 6H20M8.5 12H20M8.5 18H20M4 6h.01M4 12h.01M4 18h.01",
  map: "M9 4 3.5 6v14L9 18l6 2 5.5-2V4L15 6zM9 4v14M15 6v14",
  route: "M6 19a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zM18 10a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zM8.5 16.5H15a3 3 0 0 0 0-6H9a3 3 0 0 1 0-6h6.5",
  time: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2",
  book: "M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5zM4 20.5A2.5 2.5 0 0 0 6.5 23H20v-5",
  speaker: "M4 9.5h3.5L12 5.5v13l-4.5-4H4zM16 9a4 4 0 0 1 0 6M18.6 6.5a7.5 7.5 0 0 1 0 11",
  eye: "M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z",
  camera: "M4 8h3l2-2.5h6L17 8h3v11H4zM12 16.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z",
  check: "M5 12.5l4.5 4.5L19 7.5",
  ext: "M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5",
  expand: "M8 3H3v5M16 3h5v5M8 21H3v-5M16 21h5v-5",
  collapse: "M4 14h6v6M20 10h-6V4M10 14l-7 7M14 10l7-7",
  sparkle: "M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z",
  compass: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM15.5 8.5l-2 5-5 2 2-5z",
  flag: "M5 21V4M5 4h11l-2 4 2 4H5",
  refresh: "M20 11a8 8 0 1 0-2.3 5.7M20 4v7h-7",
};
export type IconName = keyof typeof P;
export function Icon({ name, className }: { name: IconName; className?: string }) {
  return <svg className={"i " + (className || "")} viewBox="0 0 24 24" aria-hidden="true"><path d={P[name]} /></svg>;
}

/** Icône du genre d'un lieu (dessin blanc sur pastille de couleur, ou trait seul avec bare). */
export function KindIcon({ kind, bare, className }: { kind: string; bare?: boolean; className?: string }) {
  const k = kindOf(kind);
  const svg = <svg className="i" viewBox="0 0 24 24" aria-hidden="true"><path d={k.icon} /></svg>;
  if (bare) return svg;
  return <span className={"vy-kb " + (className || "")} style={{ background: k.color }}>{svg}</span>;
}

/** Tampon rouge 済 (« fait »). */
export function Hanko({ className, text = "済" }: { className?: string; text?: string }) {
  return <span className={"vy-hanko " + (className || "")} lang="ja" aria-hidden="true">{text}</span>;
}

/** Adresse d'une photo du dossier photos/. */
export const photoUrl = (file: string): string => asset("photos/" + encodeURIComponent(file).replace(/%2F/g, "/"));
