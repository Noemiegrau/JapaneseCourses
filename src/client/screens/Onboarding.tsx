/* Onboarding.tsx — l'accueil de la première ouverture sur un appareil : les deux prénoms, et qui tient l'appareil.
   Affiché par App seulement après la première réponse du serveur (pour proposer les prénoms déjà enregistrés).
   Feuille modale : ni Retour ni Échap ne la ferment. Les prénoms ne sont envoyés que s'ils ont changé.
   Si le serveur est vide et que ce navigateur garde une progression de l'ancienne version, elle est reprise
   (action « import », annulable). */
import { useState } from "react";
import { today } from "../../shared/core.ts";
import { cleanName, readBackup } from "../../shared/actions.ts";
import { stampCount } from "../../shared/state.ts";
import type { Profile, State } from "../../shared/state.ts";
import { store, useStore } from "../store.ts";
import { validate } from "../act.ts";
import { Seg } from "../ui/Seg.tsx";
import { Sheet } from "../ui/Sheet.tsx";
import { plural } from "../util.ts";

/* anciennes clés du navigateur (version sans serveur, puis version avec serveur Python) */
const OLD_KEYS = ["JapaneseCourses.v2", "JapaneseCourses"];
const lsJson = (k: string): unknown => { try { return JSON.parse(localStorage.getItem(k) || "null"); } catch { return null; } };
const isEmpty = (s: State): boolean => !Object.keys(s.stamps).length && !Object.keys(s.steps).length && !Object.keys(s.quiz).length
  && !Object.keys(s.cards.a).length && !Object.keys(s.cards.b).length;
/** Progression d'une ancienne version gardée dans ce navigateur (null s'il n'y en a pas). */
function oldProgress(who: Profile): State | null {
  for (const k of OLD_KEYS) {
    const st = readBackup(lsJson(k), who, today());
    if (st && !isEmpty(st)) return st;
  }
  return null;
}
function oldNames(): [string, string] {
  const o = lsJson("JapaneseCourses");
  const n = o && typeof o === "object" && Array.isArray((o as { names?: unknown }).names) ? (o as { names: unknown[] }).names : [];
  const s = (x: unknown) => (typeof x === "string" && x !== "Partenaire" ? cleanName(x) : "");
  return [s(n[0]), s(n[1])];
}

export function Onboarding() {
  const { state, prefs } = useStore();
  const [init] = useState(() => {
    const o = oldNames();
    return { a: state.names.a || o[0], b: state.names.b || o[1] };
  });
  const [a, setA] = useState(init.a);
  const [b, setB] = useState(init.b);
  const [who, setWho] = useState<Profile>(prefs.who);

  const go = () => {
    const v = store.get();
    /* d'abord l'ancienne progression (seulement si le serveur n'a encore rien), puis les prénoms saisis */
    if (isEmpty(v.state)) {
      const old = oldProgress(who);
      if (old) {
        const n = stampCount(old);
        validate({ type: "import", state: old }, "Progression précédente reprise · " + plural(n, "jour tamponné", "jours tamponnés"), { undoMsg: "Reprise annulée" });
      }
    }
    const names = store.get().state.names;
    const na = cleanName(a), nb = cleanName(b);
    if (na && na !== names.a) store.dispatch({ type: "name", who: "a", name: na });
    if (nb && nb !== names.b) store.dispatch({ type: "name", who: "b", name: nb });
    store.setPrefs({ who, ready: true });
  };

  return (
    <Sheet title="Bienvenue" modal>
      <p className="lead">Japonais à deux, une heure par jour, 90 jours. Vos prénoms :</p>
      <div className="field">
        <label htmlFor="obA">Prénom 1 · prof les jours impairs</label>
        <input id="obA" value={a} onChange={e => setA(e.target.value)} placeholder="Personne 1" maxLength={20} autoComplete="off" autoCapitalize="words" />
      </div>
      <div className="field">
        <label htmlFor="obB">Prénom 2 · prof les jours pairs</label>
        <input id="obB" value={b} onChange={e => setB(e.target.value)} placeholder="Partenaire" maxLength={20} autoComplete="off" autoCapitalize="words" />
      </div>
      <p className="lead" style={{ margin: "6px 0 8px" }}>Qui tient cet appareil ? <span style={{ fontSize: 13.5 }}>(modifiable à tout moment)</span></p>
      <Seg label="Qui tient cet appareil" value={who} onChange={setWho} style={{ width: "100%" }} btnStyle={{ flex: 1 }}
        options={[{ value: "a", label: cleanName(a) || "Prénom 1" }, { value: "b", label: cleanName(b) || "Prénom 2" }]} />
      <button type="button" className="btn pri big m-stamp" style={{ marginTop: 18 }} onClick={go}>C'est parti</button>
    </Sheet>
  );
}
