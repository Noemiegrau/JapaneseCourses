/* Avatar.tsx — pastille ronde à l'initiale du prénom (bleu pour la personne 1, orange pour la personne 2).
   <Avatar who="a" />   cls : « s » petit, « l » grand, « me » (dans la pastille « Qui joue ? »), « off » grisé.
   name : prénom à utiliser à la place de celui enregistré (saisie en cours). */
import { useStore } from "../store.ts";
import { nameOf } from "../../shared/state.ts";
import type { Profile } from "../../shared/state.ts";

export function Avatar({ who, cls, name }: { who: Profile; cls?: string; name?: string }) {
  const { state } = useStore();
  const n = (name != null && name.trim()) || nameOf(state, who);
  return <span className={"av " + who + (cls ? " " + cls : "")} aria-hidden="true">{Array.from(n.trim())[0] || "?"}</span>;
}
