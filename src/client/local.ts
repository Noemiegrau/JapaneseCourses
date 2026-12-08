/* local.ts — le « serveur » de la version de démonstration : la progression et son journal sont gardés dans ce
   navigateur. Mêmes règles que le vrai serveur (src/server/store.ts), mêmes réponses : l'interface ne voit pas la différence.
   Rien n'est partagé entre appareils. */
import { HISTORY_SIZE, HISTORY_TYPES, applyChanges, canUndo, checkEnvelope, checkState, eventInfo, historyEntry, plan } from "../shared/actions.ts";
import type { Action, Change, Envelope, EventInfo, Logged, PlanError, Snapshot } from "../shared/actions.ts";
import { emptyState } from "../shared/state.ts";
import type { Profile, State } from "../shared/state.ts";

interface Ev { uid: string; type: Action["type"]; by: Profile; at: number; day: number | null; info: EventInfo; changes: Change[]; target: string | null; undoneBy: string | null }
interface Saved { instance: string; version: number; state: State; events: Ev[] }
interface Result { uid: string; ok: boolean; error?: PlanError }

const KEY = "japonais90.local";
/** On ne garde que les dernières actions : assez pour l'historique, sans remplir le navigateur. */
const KEEP = 400;
let mem: Saved | null = null;

function load(): Saved {
  let raw: string | null = null;
  try { raw = localStorage.getItem(KEY); } catch { /* stockage interdit : on reste en mémoire */ }
  /* un autre onglet a pu écrire : le stockage fait foi */
  if (raw) {
    try {
      const j = JSON.parse(raw) as Partial<Saved>;
      const state = checkState(j.state);
      if (state && typeof j.instance === "string" && typeof j.version === "number" && Array.isArray(j.events)) {
        mem = { instance: j.instance, version: j.version, state, events: j.events as Ev[] };
        return mem;
      }
    } catch { /* illisible : on repart de la copie en mémoire, ou de zéro */ }
  }
  if (!mem) mem = { instance: "local-" + Math.random().toString(36).slice(2, 10), version: 0, state: emptyState(), events: [] };
  return mem;
}
function save(db: Saved): void {
  mem = db;
  try { localStorage.setItem(KEY, JSON.stringify(db)); } catch { /* stockage plein ou interdit : la session continue en mémoire */ }
}

const logged = (e: Ev): Logged => ({ type: e.type, changes: e.changes, undone: !!e.undoneBy, target: e.target || undefined });

function apply(db: Saved, envs: readonly Envelope[], now: number): Result[] {
  const draft = structuredClone(db.state), results: Result[] = [];
  const byUid = new Map(db.events.map(e => [e.uid, e]));
  const find = (uid: string): Logged | undefined => { const e = byUid.get(uid); return e ? logged(e) : undefined; };
  let changed = false;
  for (const env of envs) {
    if (byUid.has(env.uid)) { results.push({ uid: env.uid, ok: true }); continue; }
    const a = env.action;
    const p = plan(draft, a, find);
    if (!p.ok) { results.push({ uid: env.uid, ok: false, error: p.error }); continue; }
    applyChanges(draft, p.changes);
    const ev: Ev = { uid: env.uid, type: a.type, by: env.by, at: now, day: "day" in a ? a.day : null, info: eventInfo(a), changes: p.changes, target: a.type === "undo" ? a.target : null, undoneBy: null };
    db.events.push(ev); byUid.set(ev.uid, ev);
    if (a.type === "undo") {
      const t = byUid.get(a.target);
      if (t) {
        t.undoneBy = env.uid;
        /* annuler une annulation = rétablir : l'action d'origine redevient active */
        if (t.type === "undo" && t.target) { const o = byUid.get(t.target); if (o) o.undoneBy = null; }
      }
    }
    if (p.changes.length) changed = true;
    results.push({ uid: env.uid, ok: true });
  }
  db.state = draft;
  if (changed) db.version++;
  if (db.events.length > KEEP) db.events = db.events.slice(-KEEP);
  return results;
}

function snapshot(db: Saved): Snapshot {
  const byUid = new Map(db.events.map(e => [e.uid, e]));
  const history = db.events.filter(e => HISTORY_TYPES.includes(e.type) && e.changes.length > 0).slice(-HISTORY_SIZE).reverse().map(e => {
    let redo: string | null = null;
    if (e.undoneBy) { const u = byUid.get(e.undoneBy); if (u && canUndo(db.state, logged(u))) redo = e.undoneBy; }
    return historyEntry(db.state, { uid: e.uid, type: e.type, by: e.by, at: e.at, day: e.day, info: e.info, changes: e.changes, undone: !!e.undoneBy }, redo);
  });
  return { instance: db.instance, version: db.version, state: db.state, history };
}

/** Répond comme le serveur aux trois adresses que l'interface appelle. */
export function localRequest(path: string, body?: unknown): unknown {
  const db = load();
  if (path === "/api/etat") return snapshot(db);
  if (path === "/api/info") return { urls: [] };
  if (path === "/api/actions") {
    const list: unknown = (body as { actions?: unknown } | undefined)?.actions;
    const envs: Envelope[] = [], rejected: Result[] = [];
    for (const raw of Array.isArray(list) ? list : []) {
      const env = checkEnvelope(raw);
      if (env) envs.push(env);
      else if (raw && typeof raw === "object" && typeof (raw as { uid?: unknown }).uid === "string") rejected.push({ uid: (raw as { uid: string }).uid, ok: false, error: "invalid" });
    }
    const results = apply(db, envs, Date.now()).concat(rejected);
    save(db);
    return { results, snapshot: snapshot(db) };
  }
  throw new Error("adresse inconnue : " + path);
}
