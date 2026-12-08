/* ruby.ts — lecture d'un texte japonais annoté : « {東京|とうきょう}へ » → texte nu, lecture en kana, morceaux pour l'affichage. */
import type { Ruby } from "./types.ts";

export interface RubyPart { t: string; r?: string }
const RE = /\{([^|{}]+)\|([^|{}]+)\}/g;

/** Découpe en morceaux : { t: texte, r: lecture } pour les mots annotés, { t } pour le reste. */
export function rubyParts(s: Ruby): RubyPart[] {
  const out: RubyPart[] = [];
  let last = 0;
  for (const m of s.matchAll(RE)) {
    if (m.index > last) out.push({ t: s.slice(last, m.index) });
    out.push({ t: m[1]!, r: m[2]! });
    last = m.index + m[0].length;
  }
  if (last < s.length) out.push({ t: s.slice(last) });
  return out;
}
/** Le texte tel qu'on l'écrit (avec les kanji). */
export const rubyPlain = (s: Ruby): string => s.replace(RE, "$1");
/** Le texte tel qu'on le lit (tout en kana). */
export const rubyKana = (s: Ruby): string => s.replace(RE, "$2");
