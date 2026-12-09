/* Ro.tsx — la transcription en lettres latines (rōmaji) affichée sous le japonais.

   <Ro t="ありがとう" />                   → <span class="ro">arigatō</span> (rien si le texte n'a pas de kana à transcrire)
   <Ro t="{東京|とうきょう}へ" mode="ruby" />  texte annoté de la section « Voyage » : la lecture indiquée fait foi
   <Ro t="は" mode="part" />                morceau de phrase : は, へ, を seuls sont des particules (wa, e, o)
   roOf(texte, mode)                       la même chose, en chaîne

   On ne la met pas là où la lecture est justement ce qu'il faut trouver (cartes et questions de kana, écriture de
   mémoire). Le réglage « Lettres latines » (écran Nous) la masque partout : data-ro="off" sur <html>, voir app.css. */
import { romajiOf, romajiPart } from "../../shared/romaji.ts";

export type RoMode = "kana" | "ruby" | "part";
const CACHE = new Map<string, string | null>();
export function roOf(t: string | null | undefined, mode: RoMode = "kana"): string | null {
  if (!t) return null;
  const k = mode + "\u0000" + t;
  let r = CACHE.get(k);
  if (r === undefined) {
    r = mode === "part" ? romajiPart(t) : romajiOf(t, mode === "ruby");
    CACHE.set(k, r);
  }
  return r;
}

export function Ro({ t, mode, cls }: { t: string | null | undefined; mode?: RoMode; cls?: string }) {
  const r = roOf(t, mode);
  return r ? <span className={"ro" + (cls ? " " + cls : "")} lang="ja-Latn">{r}</span> : null;
}
