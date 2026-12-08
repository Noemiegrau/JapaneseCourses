/* bridge.ts — les deux seuls ponts entre la section « Voyage » et le reste de l'appli :
   tout le code de src/client/map/ passe par ici pour parler et pour afficher un message. */
import { Snd } from "../audio.ts";
import { toast } from "../ui/toast.tsx";
import { rubyKana, rubyPlain } from "../../shared/places/index.ts";

/** Prononce un texte japonais, annoté ou non (« {東京|とうきょう}へ »). À appeler directement dans le geste
    (toucher, clic) : Safari sur iPhone refuse de parler sinon.
    On joue le son enregistré s'il existe ; sinon la voix de l'appareil lit la lecture en kana, pour qu'elle ne
    se trompe pas sur les kanji. */
export function speak(text: string): void {
  void Snd.play(rubyPlain(text), { alt: rubyKana(text) });
}

/** Affiche un court message en bas de l'écran, avec éventuellement un bouton (« Annuler »…). */
export function notify(message: string, action?: { label: string; run: () => void }): void {
  toast(message, action ? { action } : {});
}
