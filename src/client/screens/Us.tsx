/* Us.tsx — « Nous deux » : prénoms et profils, appareils (QR code), réglages de cet appareil, sauvegardes,
   historique, remise à zéro. Tout l'affichage suit l'état (store) : rien n'est modifié à la main dans le DOM. */
import { useRef, useState } from "react";
import type { CSSProperties } from "react";
import { Link } from "react-router-dom";
import { today } from "../../shared/core.ts";
import { EXPORT_APP, cleanName, readBackup } from "../../shared/actions.ts";
import type { ExportFile } from "../../shared/actions.ts";
import { PROFILES, deckStats, nameOf, stampCount } from "../../shared/state.ts";
import type { Profile } from "../../shared/state.ts";
import { store, useStore } from "../store.ts";
import type { Prefs } from "../store.ts";
import { validate } from "../act.ts";
import { Snd, useAudioCount } from "../audio.ts";
import { plural, useTitle, useToday } from "../util.ts";
import { Avatar } from "../ui/Avatar.tsx";
import { Icon } from "../ui/Icon.tsx";
import { Qr } from "../ui/Qr.tsx";
import { Seg } from "../ui/Seg.tsx";
import { openSheet } from "../ui/Sheet.tsx";
import { toast } from "../ui/toast.tsx";
import { BASE, STATIC } from "../env.ts";

/* ---------- profils ---------- */
function Profil({ w }: { w: Profile }) {
  const { state: st, prefs } = useStore();
  const td = useToday();
  /* saisie en cours (null : on affiche le prénom enregistré) ; envoyé à la sortie du champ */
  const [draft, setDraft] = useState<string | null>(null);
  const saved = st.names[w];
  /* Échap : la sortie du champ qui suit ne doit rien enregistrer */
  const dropped = useRef(false);
  const commit = () => {
    if (dropped.current) { dropped.current = false; setDraft(null); return; }
    if (draft === null) return;
    const n = cleanName(draft);
    setDraft(null);
    if (n && n !== store.get().state.names[w]) store.dispatch({ type: "name", who: w, name: n });
  };
  const s = deckStats(st, w, td), me = w === prefs.who;
  return (
    <div className={"pf" + (me ? " me" : "")}>
      <Avatar who={w} cls="l" name={draft ?? undefined} />
      <input value={draft ?? saved} placeholder={nameOf(st, w)} maxLength={20} autoComplete="off" autoCapitalize="words" spellCheck={false}
        aria-label={"Prénom " + (w === "a" ? 1 : 2)}
        onFocus={() => setDraft(saved)}
        onChange={e => setDraft(e.target.value)}
        onBlur={commit}
        onKeyDown={e => {
          if (e.key === "Enter") e.currentTarget.blur();
          if (e.key === "Escape") { dropped.current = true; e.currentTarget.blur(); }
        }} />
      <small>{s.total ? plural(s.due, "carte") + " à revoir" : "Prof les jours " + (w === "a" ? "impairs" : "pairs")}</small>
      {me
        ? <span className="chip" style={{ "--cb": "var(--ink)", "--ci": "var(--bg)" } as CSSProperties}>Sur cet appareil</span>
        : <button type="button" className="btn sm" onClick={() => store.setPrefs({ who: w })}>C'est moi</button>}
    </div>
  );
}

/* ---------- appareils ---------- */
function Devices() {
  const { sync, pending, urls } = useStore();
  const main = urls[0] || location.origin + BASE;
  const ok = sync === "ok";
  return (
    <div className="card">
      <p className={"stat" + (ok ? " on" : "")}>
        {STATIC ? "Version de démonstration · progression gardée sur cet appareil"
          : ok ? "Synchronisé avec le Mac" : sync === "wait" ? "Connexion au Mac…" : "Mac injoignable · modifications gardées ici"}
        {pending > 0 && !ok ? " (" + pending + " en attente)" : ""}
      </p>
      <div className="qrbox" style={{ marginTop: 12 }}>
        <div className="qr"><Qr text={main} /></div>
        <div>
          <p style={{ fontWeight: 600, fontSize: 15, marginBottom: 6 }}>Ouvrir sur un autre appareil</p>
          <p className="mut" style={{ fontSize: 13.5 }}>{STATIC
            ? "Visez le code avec l'appareil photo de l'iPhone. Ici, chaque appareil garde sa propre progression : pour une progression commune à deux, lancez l'appli sur le Mac."
            : "Même Wi-Fi que le Mac. Visez le code avec l'appareil photo de l'iPhone, ou tapez l'adresse dans Safari."}</p>
        </div>
      </div>
      <div style={{ marginTop: 6 }}>{(urls.length ? urls : [main]).map(u => <p key={u} className="url">{u}</p>)}</div>
      <p className="mut" style={{ fontSize: 13.5, marginTop: 12 }}>Sur iPhone : Partager → « Sur l'écran d'accueil » pour l'ouvrir comme une app.</p>
    </div>
  );
}

/* ---------- sauvegardes ---------- */
function exportBackup(): void {
  const file: ExportFile = { app: EXPORT_APP, format: 2, date: new Date().toISOString(), state: store.get().state };
  const blob = new Blob([JSON.stringify(file, null, 1)], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "japonais-90-jours-" + today() + ".json";
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}

const MAX_IMPORT = 5 * 1024 * 1024;
/** Champ de fichier créé à la demande (rien ne traîne dans la page). */
function importBackup(): void {
  document.querySelectorAll("input[data-import]").forEach(x => x.remove());
  const input = document.createElement("input");
  input.type = "file"; input.accept = "application/json,.json"; input.hidden = true;
  input.setAttribute("data-import", "");
  const cleanup = () => input.remove();
  input.addEventListener("cancel", cleanup);
  input.addEventListener("change", () => {
    const f = input.files && input.files[0];
    cleanup();
    if (!f) return;
    if (f.size > MAX_IMPORT) { toast("Ce fichier est trop gros pour être une sauvegarde."); return; }
    f.text().then(txt => {
      let j: unknown;
      try { j = JSON.parse(txt); } catch { j = null; }
      const v = store.get();
      const st = readBackup(j, v.prefs.who, today());
      if (!st) { toast("Ce fichier n'est pas une sauvegarde valide."); return; }
      const n = stampCount(st);
      validate({ type: "import", state: st }, "Sauvegarde importée · " + plural(n, "jour tamponné", "jours tamponnés"), { undoMsg: "Import annulé" });
    }).catch(() => toast("Impossible de lire ce fichier."));
  });
  document.body.appendChild(input);
  input.click();
}

function resetSheet(): void {
  openSheet({
    title: "Tout remettre à zéro ?",
    render: close => (
      <>
        <p className="lead">Les tampons, les étapes, les scores et les cartes des deux profils seront effacés. Les prénoms sont gardés. Vous pourrez encore annuler juste après.</p>
        <div style={{ display: "grid", gap: 10 }}>
          <button type="button" className="btn big danger" onClick={() => {
            close();
            validate({ type: "reset" }, "Progression effacée", { undoMsg: "Progression rétablie" });
          }}>Tout effacer</button>
          <button type="button" className="btn big" onClick={close}>Annuler</button>
        </div>
      </>
    ),
  });
}

export function Us() {
  const { prefs } = useStore();
  const count = useAudioCount();
  useTitle("Nous deux");
  const set = (p: Partial<Prefs>) => store.setPrefs(p);
  return (
    <div className="enter">
      <div className="pagehd"><h1>Nous deux</h1></div>
      <div className="duo2">{PROFILES.map(w => <Profil key={w} w={w} />)}</div>

      <div className="sech"><h2>Appareils</h2></div>
      <Devices />

      <div className="sech"><h2>Réglages</h2></div>
      <div className="rows">
        <div className="row">
          <span>Apparence</span>
          <Seg label="Apparence" value={prefs.theme} onChange={v => set({ theme: v })}
            options={[{ value: "auto", label: "Auto" }, { value: "light", label: "Clair" }, { value: "dark", label: "Sombre" }]} />
        </div>
        <div className="row">
          <span>Lettres latines sous le japonais</span>
          <Seg label="Lettres latines sous le japonais" value={prefs.romaji ? "1" : "0"} onChange={v => set({ romaji: v === "1" })}
            options={[{ value: "1", label: "Oui" }, { value: "0", label: "Non" }]} />
        </div>
        <div className="row">
          <span>Vitesse de la voix</span>
          <Seg label="Vitesse de la voix" value={prefs.slow ? "1" : "0"} onChange={v => set({ slow: v === "1" })}
            options={[{ value: "0", label: "Normale" }, { value: "1", label: "Lente" }]} />
        </div>
        <button type="button" className="row" onClick={e => {
          void Snd.play("こんにちは", { el: e.currentTarget }).then(ok => { if (!ok) toast("Pas de son ? Vérifiez le volume et le mode silencieux."); });
        }}>
          <span>Tester le son<small>{count < 0 ? "Recherche des sons enregistrés…" : count ? count + " sons enregistrés" : "Sons enregistrés absents : voix du navigateur"}</small></span>
          <Icon name="spk" />
        </button>
      </div>

      <div className="sech"><h2>Le programme</h2></div>
      <div className="rows">
        <Link className="row" to="/methode"><span>La méthode<small>Pourquoi ça marche, ressources, après les 90 jours</small></span><Icon name="right" /></Link>
        <Link className="row" to="/historique"><span>Historique<small>Ce qui a été fait, et par qui ; annuler une erreur</small></span><Icon name="right" /></Link>
        <button type="button" className="row" onClick={exportBackup}><span>Exporter une sauvegarde<small>Un fichier à garder ou à transférer</small></span><Icon name="right" /></button>
        <button type="button" className="row" onClick={importBackup}><span>Importer une sauvegarde<small>Remplace la progression actuelle</small></span><Icon name="right" /></button>
        <button type="button" className="row" onClick={resetSheet}><span className="danger" style={{ color: "var(--ko)" }}>Tout remettre à zéro</span></button>
      </div>
    </div>
  );
}
