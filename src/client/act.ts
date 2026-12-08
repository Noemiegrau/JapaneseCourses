/* act.ts — envoyer une action avec la possibilité de l'annuler tout de suite.

   validate(action, "Étape validée")   envoie l'action (store.dispatch) et affiche « Étape validée · Annuler » ;
                                       renvoie l'identifiant de l'action
   undoAction(uid, "Annulé")           annule une action (ou rétablit une action annulée, avec l'identifiant de
                                       l'annulation) ; affiche un message clair en cas d'échec ; résout à true si c'est fait
   undoError(err)                      texte d'un échec d'annulation */
import { store } from "./store.ts";
import type { Action, PlanError } from "../shared/actions.ts";
import { toast } from "./ui/toast.tsx";

export function undoError(err: PlanError | "offline"): string {
  switch (err) {
    case "conflict": return "Impossible d'annuler : cela a été modifié depuis.";
    case "already": return "C'est déjà annulé.";
    case "offline": return "Mac injoignable : réessayez quand la connexion revient.";
    default: return "Impossible d'annuler.";
  }
}

export async function undoAction(uid: string, okMsg = "Annulé"): Promise<boolean> {
  const r = await store.undo(uid);
  if (r.ok) { toast(okMsg); return true; }
  toast(undoError(r.error));
  return false;
}

export function validate(action: Action, message: string, opt: { undoMsg?: string } = {}): string {
  const uid = store.dispatch(action);
  toast(message, { action: { label: "Annuler", run: () => { void undoAction(uid, opt.undoMsg || "Annulé"); } } });
  return uid;
}
