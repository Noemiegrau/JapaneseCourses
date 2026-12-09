/* store.ts — la progression côté navigateur.
   Le serveur fait foi. Chaque modification est une « action » : on l'applique tout de suite à l'écran, on la met en
   file d'attente (gardée dans le navigateur), puis on l'envoie. Si le Mac est injoignable, la file attend et repart
   toute seule. Un flux d'événements prévient dès que l'autre appareil a changé quelque chose. */
import { useSyncExternalStore } from "react";
import { applyChanges, checkEnvelope, checkState, plan } from "../shared/actions.ts";
import type { Action, Envelope, HistoryEntry, PlanError, Snapshot } from "../shared/actions.ts";
import { emptyState } from "../shared/state.ts";
import type { Profile, State } from "../shared/state.ts";
import { BASE, STATIC } from "./env.ts";
import { localRequest } from "./local.ts";

/** Réglages propres à cet appareil (jamais partagés). */
export interface Prefs {
  who: Profile;
  theme: "auto" | "light" | "dark";
  slow: boolean;
  /** sens des cartes : japonais → français, ou l'inverse */
  dir: "jf" | "fj";
  /** l'accueil (prénoms, « qui tient l'appareil ») a été fait */
  ready: boolean;
  /** écoute : texte caché */
  hide: boolean;
  /** la transcription en lettres latines s'affiche sous le japonais */
  romaji: boolean;
}
export type SyncState = "wait" | "ok" | "off";
export interface View {
  state: State;
  history: HistoryEntry[];
  prefs: Prefs;
  /** une première progression est arrivée (du serveur, ou gardée d'une visite précédente) */
  loaded: boolean;
  /** le serveur a répondu au moins une fois depuis l'ouverture de la page */
  fresh: boolean;
  sync: SyncState;
  /** actions pas encore confirmées par le serveur */
  pending: number;
  urls: string[];
}

const LS = { prefs: "japonais90.appareil", queue: "japonais90.file", snap: "japonais90.etat", device: "japonais90.id" };
const lsGet = (k: string): unknown => { try { return JSON.parse(localStorage.getItem(k) || "null"); } catch { return null; } };
const lsSet = (k: string, v: unknown): void => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* stockage plein ou interdit : on continue en mémoire */ } };

const rid = (n = 16): string => {
  const a = new Uint8Array(n);
  crypto.getRandomValues(a);
  return Array.from(a, b => "abcdefghijklmnopqrstuvwxyz0123456789"[b % 36]).join("");
};

const DEFAULT_PREFS: Prefs = { who: "a", theme: "auto", slow: false, dir: "jf", ready: false, hide: false, romaji: true };
function loadPrefs(): Prefs {
  const p = lsGet(LS.prefs) as Partial<Prefs> | null, out = { ...DEFAULT_PREFS };
  if (p && typeof p === "object") {
    if (p.who === "a" || p.who === "b") out.who = p.who;
    if (p.theme === "auto" || p.theme === "light" || p.theme === "dark") out.theme = p.theme;
    if (p.dir === "jf" || p.dir === "fj") out.dir = p.dir;
    out.slow = p.slow === true; out.ready = p.ready === true; out.hide = p.hide === true;
    out.romaji = p.romaji !== false;
  }
  return out;
}
function loadQueue(): Envelope[] {
  const q = lsGet(LS.queue);
  return Array.isArray(q) ? q.map(checkEnvelope).filter((e): e is Envelope => !!e) : [];
}
function loadSnap(): Snapshot | null {
  const s = lsGet(LS.snap) as Snapshot | null;
  if (!(s && typeof s === "object" && typeof s.version === "number" && typeof s.instance === "string" && s.state && Array.isArray(s.history))) return null;
  /* la copie gardée peut dater d'une version précédente de l'appli : on la remet au format actuel */
  const state = checkState(s.state);
  return state ? { ...s, state } : null;
}

let device = "";
let prefs = loadPrefs();
let base: Snapshot | null = loadSnap();
let queue: Envelope[] = loadQueue();
let sync: SyncState = "wait";
let fresh = false;
let urls: string[] = [];
let view: View;
const listeners = new Set<() => void>();
/** prévenus quand le serveur refuse une action (elle est alors retirée de l'écran) */
const rejectListeners = new Set<(uid: string, error: PlanError | undefined) => void>();

/** La progression affichée : celle du serveur, plus les actions encore en attente. */
function compute(): State {
  const st = structuredClone(base ? base.state : emptyState());
  for (const env of queue) {
    const p = plan(st, env.action);
    if (p.ok) applyChanges(st, p.changes);
  }
  return st;
}
function rebuild(): void {
  view = { state: compute(), history: base ? base.history : [], prefs, loaded: !!base, fresh, sync, pending: queue.length, urls };
  for (const l of listeners) l();
}
rebuild();

/* ---------- échanges avec le serveur ---------- */
async function request<T>(path: string, body?: unknown): Promise<T> {
  /* démonstration sans serveur : la progression est tenue dans ce navigateur */
  if (STATIC) return localRequest(path, body) as T;
  const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), 9000);
  try {
    const r = await fetch(path, body === undefined ? { signal: ctl.signal, cache: "no-store" }
      : { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body), signal: ctl.signal });
    if (!r.ok) throw new Error("HTTP " + r.status);
    return await r.json() as T;
  } finally { clearTimeout(timer); }
}
function adopt(s: Snapshot): void {
  /* on ne recule jamais : une réponse arrivée en retard ne remplace pas une plus récente */
  if (base && base.instance === s.instance && s.version < base.version) return;
  base = s;
  lsSet(LS.snap, s);
}
function setSync(s: SyncState): void { if (sync !== s) { sync = s; rebuild(); } }

let flushing = false, retryTimer = 0, retryDelay = 2000;
interface PostReply { results: { uid: string; ok: boolean; error?: PlanError }[]; snapshot: Snapshot }
async function flush(): Promise<void> {
  if (flushing) return;
  if (!queue.length) return;
  flushing = true; clearTimeout(retryTimer);
  const sent = queue.slice(0, 200);
  let progressed = false;
  try {
    const j = await request<PostReply>("/api/actions", { actions: sent });
    const done = new Set(j.results.map(r => r.uid));
    for (const r of j.results) if (!r.ok) {
      console.warn("action refusée par le serveur :", r.uid, r.error);
      for (const l of rejectListeners) l(r.uid, r.error);
    }
    /* la file a pu changer pendant l'envoi (autre onglet, nouvelle action) : on ne retire que ce qui est confirmé */
    progressed = sent.some(e => done.has(e.uid));
    queue = loadQueueMerged().filter(e => !done.has(e.uid));
    lsSet(LS.queue, queue);
    adopt(j.snapshot);
    fresh = true; sync = "ok"; retryDelay = 2000;
    rebuild();
  } catch {
    sync = "off"; rebuild();
    retryTimer = window.setTimeout(() => { void flush(); }, retryDelay);
    retryDelay = Math.min(15000, Math.round(retryDelay * 1.6));
  } finally {
    flushing = false;
    if (queue.length && sync === "ok") {
      /* jamais de boucle serrée : on ne renvoie tout de suite que si l'envoi précédent a fait avancer la file */
      if (progressed) void flush(); else retryTimer = window.setTimeout(() => { void flush(); }, 5000);
    }
  }
}
/* la file en mémoire et celle du navigateur (un autre onglet a pu y ajouter des actions), sans doublon */
function loadQueueMerged(): Envelope[] {
  const seen = new Set(queue.map(e => e.uid));
  return queue.concat(loadQueue().filter(e => !seen.has(e.uid)));
}

let pulling = false;
async function pull(): Promise<void> {
  if (pulling) return;
  pulling = true;
  try {
    const s = await request<Snapshot>("/api/etat");
    adopt(s);
    fresh = true; sync = "ok";
    rebuild();
    if (queue.length) void flush();
  } catch { setSync("off"); }
  finally { pulling = false; }
}

let es: EventSource | null = null;
function listen(): void {
  if (STATIC || es || typeof EventSource === "undefined") return;
  es = new EventSource("/api/flux");
  es.onmessage = ev => {
    try {
      const m = JSON.parse(String(ev.data)) as { instance: string; version: number };
      if (!base || base.instance !== m.instance || base.version !== m.version) void pull();
      else { fresh = true; setSync("ok"); if (queue.length) void flush(); }
    } catch { /* message illisible : ignoré */ }
  };
  es.onerror = () => {
    setSync("off");
    /* Safari abandonne parfois pour de bon : on repart de zéro */
    if (es && es.readyState === 2) { es.close(); es = null; window.setTimeout(listen, 3000); }
  };
}

export const store = {
  subscribe(l: () => void): () => void { listeners.add(l); return () => { listeners.delete(l); }; },
  get: (): View => view,
  /** S'abonner aux refus du serveur (action invalide) ; renvoie la fonction de désabonnement. */
  onRejected(l: (uid: string, error: PlanError | undefined) => void): () => void { rejectListeners.add(l); return () => { rejectListeners.delete(l); }; },

  /** Applique une action tout de suite et l'envoie au serveur. Renvoie son identifiant (utile pour l'annuler). */
  dispatch(action: Action): string {
    const env: Envelope = { uid: rid(), by: prefs.who, device, action };
    queue = loadQueueMerged().concat(env);
    lsSet(LS.queue, queue);
    rebuild();
    void flush();
    return env.uid;
  },

  /** Annule une action déjà faite (ou rétablit une action annulée, en passant l'identifiant de l'annulation). */
  async undo(target: string): Promise<{ ok: true } | { ok: false; error: PlanError | "offline" }> {
    /* pas encore partie : il suffit de la retirer de la file */
    if (queue.some(e => e.uid === target) && !flushing) {
      queue = queue.filter(e => e.uid !== target);
      lsSet(LS.queue, queue);
      rebuild();
      return { ok: true };
    }
    try {
      if (queue.length) await flush();
      const uid = rid();
      const j = await request<PostReply>("/api/actions", { actions: [{ uid, by: prefs.who, device, action: { type: "undo", target } } satisfies Envelope] });
      adopt(j.snapshot);
      fresh = true; sync = "ok";
      rebuild();
      const r = j.results.find(x => x.uid === uid);
      return r && r.ok ? { ok: true } : { ok: false, error: (r && r.error) || "invalid" };
    } catch {
      setSync("off");
      return { ok: false, error: "offline" };
    }
  },

  setPrefs(p: Partial<Prefs>): void {
    prefs = { ...prefs, ...p };
    lsSet(LS.prefs, prefs);
    rebuild();
  },

  /** À appeler une fois au démarrage. */
  start(): void {
    const d = lsGet(LS.device);
    device = typeof d === "string" && /^[a-z0-9]{6,20}$/.test(d) ? d : rid(10);
    lsSet(LS.device, device);
    void pull();
    listen();
    if (STATIC) urls = [location.origin + BASE];
    else request<{ urls?: string[] }>("/api/info").then(i => { urls = Array.isArray(i.urls) ? i.urls.filter(u => typeof u === "string") : []; rebuild(); }).catch(() => { /* affiché sans adresses */ });
    /* filet de sécurité si le flux d'événements se tait, et au retour sur la page */
    window.setInterval(() => { if (!document.hidden) void pull(); }, 20000);
    const wake = () => { if (!document.hidden) { void pull(); listen(); } };
    document.addEventListener("visibilitychange", wake);
    window.addEventListener("online", wake);
    window.addEventListener("pageshow", wake);
    /* un autre onglet du même navigateur a modifié la file ou les réglages */
    window.addEventListener("storage", e => {
      if (e.key === LS.queue) { queue = loadQueue(); rebuild(); }
      if (e.key === LS.prefs) { prefs = loadPrefs(); rebuild(); }
    });
  },
};

export const useStore = (): View => useSyncExternalStore(store.subscribe, store.get);
