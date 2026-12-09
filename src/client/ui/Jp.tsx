/* Jp.tsx — le japonais dans le texte.

   <Jp text="ありがとう" />            mot cliquable (classe « jp », lang="ja", role="button") qui se prononce au toucher ;
   <Jp text="私" say="わたし" cls="…" />   « say » : ce qu'on prononce, si différent du texte affiché
                                       (sans rien à prononcer : simple <span class="jpx" lang="ja">)
                                       sous le mot, sa transcription en lettres latines (Ro.tsx) ; « part » : le mot
                                       est cité comme particule (は → wa)
   jpify("Dites 「こんにちは」.")         texte → nœuds React ; chaque 「…」 devient un <Jp> (sans les crochets)
   mix("J'aime : すき, きらい")           texte français → nœuds ; le japonais cité sans crochets (titres, explications)
                                       passe en police japonaise, transcription dessous, sans se prononcer
   linkify(nœuds)                      « jisho.org » et « jlpt.jp » deviennent des liens
   <Prose text="…" />                  paragraphe découpé en phrases : <div class="prose"><p>…</p>…</div>

   La lecture passe par l'attribut data-say : un seul écouteur global (audio.ts) prononce tout élément [data-say] touché.
   Le texte est toujours inséré comme texte (jamais comme HTML) : rien à échapper. */
import { Fragment } from "react";
import type { ReactNode } from "react";
import { sayKey, splitSentences } from "../../shared/core.ts";
import { romajiRuns } from "../../shared/romaji.ts";
import { Ro, roOf } from "./Ro.tsx";

const KANJI = /[\u3400-\u9fff]/;
export function Jp({ text, say, cls, part, mute }: { text: string; say?: string | null; cls?: string; part?: boolean; mute?: boolean }) {
  const key = mute ? null : sayKey(say == null ? text : say);
  /* la transcription suit le texte affiché ; s'il contient des kanji, elle suit ce qu'on prononce */
  const src = KANJI.test(text) && say ? say : text, mode = part ? "part" : "kana";
  const jr = roOf(src, mode) ? " jr" : "";
  if (!key) return <span className={"jpx" + jr + (cls ? " " + cls : "")} lang="ja">{text}<Ro t={src} mode={mode} /></span>;
  return <span className={"jp" + jr + (cls ? " " + cls : "")} lang="ja" role="button" tabIndex={0} data-say={key}>{text}<Ro t={src} mode={mode} /></span>;
}

const LINKS: Record<string, string> = { "jisho.org": "https://jisho.org", "jlpt.jp": "https://www.jlpt.jp/e/" };

/** Remplace « jisho.org » et « jlpt.jp » par des liens, dans une chaîne. */
function linkText(s: string, k: string): ReactNode[] {
  const out: ReactNode[] = [];
  const re = /\b(jisho\.org|jlpt\.jp)\b/g;
  let last = 0, m: RegExpExecArray | null, n = 0;
  while ((m = re.exec(s))) {
    if (m.index > last) out.push(s.slice(last, m.index));
    out.push(<a key={k + "l" + n++} href={LINKS[m[1]!]} target="_blank" rel="noopener noreferrer">{m[1]}</a>);
    last = m.index + m[0].length;
  }
  if (last < s.length) out.push(s.slice(last));
  return out;
}

/** Transforme les « jisho.org » / « jlpt.jp » des chaînes d'une liste de nœuds en liens. */
export function linkify(nodes: ReactNode[] | string): ReactNode[] {
  const list = typeof nodes === "string" ? [nodes] : nodes;
  return list.flatMap((x, i) => (typeof x === "string" ? linkText(x, "k" + i) : [x]));
}

/** Texte français → nœuds : le japonais cité sans crochets passe en police japonaise, transcription dessous. */
export function mix(s: string, k = "m"): ReactNode[] {
  return romajiRuns(s).map((r, n) => (r.jp ? <Jp key={k + n} text={r.t} mute part={r.part} /> : r.t));
}

/* après 「は」, 「へ」 ou 「を」 : l'explication parle de la particule (« se lit wa », « (lu e) », « marque le thème ») */
const AS_PART = /^\s*(\(lu |marque |se lit |se dit |ne sert )/;

/** Texte → nœuds : chaque 「…」 devient un mot japonais cliquable. */
export function jpify(s: string): ReactNode[] {
  const out: ReactNode[] = [];
  const re = /「([^」]+)」/g;
  let last = 0, m: RegExpExecArray | null, n = 0;
  while ((m = re.exec(s))) {
    if (m.index > last) out.push(...mix(s.slice(last, m.index), "b" + n));
    out.push(<Jp key={"j" + n++} text={m[1]!} part={AS_PART.test(s.slice(m.index + m[0].length))} />);
    last = m.index + m[0].length;
  }
  if (last < s.length) out.push(...mix(s.slice(last), "b" + n));
  return out;
}

/** Paragraphe de consignes : une phrase par ligne, japonais cliquable, liens. */
export function Prose({ text }: { text: string }) {
  return (
    <div className="prose">
      {splitSentences(text).map((x, i) => <p key={i}>{linkify(jpify(x)).map((n, k) => <Fragment key={k}>{n}</Fragment>)}</p>)}
    </div>
  );
}
