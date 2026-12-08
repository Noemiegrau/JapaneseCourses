/* Jp.tsx — le japonais dans le texte.

   <Jp text="ありがとう" />            mot cliquable (classe « jp », lang="ja", role="button") qui se prononce au toucher ;
   <Jp text="私" say="わたし" cls="…" />   « say » : ce qu'on prononce, si différent du texte affiché
                                       (sans rien à prononcer : simple <span class="jpx" lang="ja">)
   jpify("Dites 「こんにちは」.")         texte → nœuds React ; chaque 「…」 devient un <Jp> (sans les crochets)
   linkify(nœuds)                      « jisho.org » et « jlpt.jp » deviennent des liens
   <Prose text="…" />                  paragraphe découpé en phrases : <div class="prose"><p>…</p>…</div>

   La lecture passe par l'attribut data-say : un seul écouteur global (audio.ts) prononce tout élément [data-say] touché.
   Le texte est toujours inséré comme texte (jamais comme HTML) : rien à échapper. */
import { Fragment } from "react";
import type { ReactNode } from "react";
import { sayKey, splitSentences } from "../../shared/core.ts";

export function Jp({ text, say, cls }: { text: string; say?: string | null; cls?: string }) {
  const key = sayKey(say == null ? text : say);
  if (!key) return <span className={"jpx" + (cls ? " " + cls : "")} lang="ja">{text}</span>;
  return <span className={"jp" + (cls ? " " + cls : "")} lang="ja" role="button" tabIndex={0} data-say={key}>{text}</span>;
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

/** Texte → nœuds : chaque 「…」 devient un mot japonais cliquable. */
export function jpify(s: string): ReactNode[] {
  const out: ReactNode[] = [];
  const re = /「([^」]+)」/g;
  let last = 0, m: RegExpExecArray | null, n = 0;
  while ((m = re.exec(s))) {
    if (m.index > last) out.push(s.slice(last, m.index));
    out.push(<Jp key={"j" + n++} text={m[1]!} />);
    last = m.index + m[0].length;
  }
  if (last < s.length) out.push(s.slice(last));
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
