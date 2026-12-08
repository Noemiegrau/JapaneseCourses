/* store.ts — la base de données (SQLite) : la progression, table par table, et le journal de toutes les actions.
   Le serveur garde aussi la progression en mémoire ; elle est toujours identique à ce qui est écrit dans la base,
   car on n'adopte une modification qu'une fois sa transaction terminée. */
import { DatabaseSync } from "node:sqlite";
import fs from "node:fs";
import path from "node:path";
import { randomBytes } from "node:crypto";
import { HISTORY_SIZE, HISTORY_TYPES, applyChanges, canUndo, eventInfo, historyEntry, parseStepKey, plan } from "../shared/actions.ts";
import type { Change, Envelope, EventInfo, HistoryEntry, Logged, PlanError, Snapshot } from "../shared/actions.ts";
import { emptyState } from "../shared/state.ts";
import type { Profile, State, Step } from "../shared/state.ts";

const MIGRATIONS: string[] = [
  /* 1 — schéma initial */
  `
  CREATE TABLE meta (key TEXT PRIMARY KEY, value TEXT NOT NULL) WITHOUT ROWID;
  CREATE TABLE profiles (
    id TEXT PRIMARY KEY CHECK (id IN ('a', 'b')),
    name TEXT NOT NULL
  ) WITHOUT ROWID;
  CREATE TABLE stamps (
    day INTEGER PRIMARY KEY CHECK (day BETWEEN 0 AND 89),
    date TEXT NOT NULL
  );
  CREATE TABLE steps (
    day INTEGER NOT NULL CHECK (day BETWEEN 0 AND 89),
    step TEXT NOT NULL CHECK (step IN ('rev', 'lec', 'quiz', 'duo', 'eco')),
    profile TEXT NOT NULL DEFAULT '' CHECK (profile IN ('', 'a', 'b')),
    date TEXT NOT NULL,
    PRIMARY KEY (day, step, profile)
  ) WITHOUT ROWID;
  CREATE TABLE quiz_scores (
    day INTEGER NOT NULL CHECK (day BETWEEN 0 AND 89),
    profile TEXT NOT NULL CHECK (profile IN ('a', 'b')),
    score INTEGER NOT NULL,
    total INTEGER NOT NULL,
    PRIMARY KEY (day, profile)
  ) WITHOUT ROWID;
  CREATE TABLE cards (
    profile TEXT NOT NULL CHECK (profile IN ('a', 'b')),
    card TEXT NOT NULL,
    box INTEGER NOT NULL CHECK (box BETWEEN 0 AND 6),
    due TEXT NOT NULL,
    seen TEXT NOT NULL DEFAULT '',
    PRIMARY KEY (profile, card)
  ) WITHOUT ROWID;
  CREATE TABLE games (
    day INTEGER PRIMARY KEY CHECK (day BETWEEN 0 AND 89),
    score_a INTEGER NOT NULL,
    score_b INTEGER NOT NULL
  );
  /* Journal : une ligne par action reçue, avec ses changements « avant → après » (c'est ce qui permet d'annuler). */
  CREATE TABLE events (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    uid TEXT NOT NULL UNIQUE,
    type TEXT NOT NULL,
    by_profile TEXT NOT NULL,
    device TEXT NOT NULL DEFAULT '',
    day INTEGER,
    info TEXT NOT NULL DEFAULT '{}',
    changes TEXT NOT NULL DEFAULT '[]',
    target TEXT,
    undone_by TEXT,
    created_at INTEGER NOT NULL
  );
  CREATE INDEX events_history ON events (type, id);
  `,
  /* 2 — section « Voyage » : lieux visités par chaque personne */
  `
  CREATE TABLE visits (
    profile TEXT NOT NULL CHECK (profile IN ('a', 'b')),
    place TEXT NOT NULL,
    date TEXT NOT NULL,
    PRIMARY KEY (profile, place)
  ) WITHOUT ROWID;
  `,
];

export interface Result { uid: string; ok: boolean; error?: PlanError }
interface EventRow { uid: string; type: string; by_profile: string; day: number | null; info: string; changes: string; target: string | null; undone_by: string | null; created_at: number }

export class Store {
  readonly file: string;
  readonly dir: string;
  private db: DatabaseSync;
  state: State = emptyState();
  version = 0;
  instance = "";
  private lastBackup = "";

  constructor(dir: string) {
    this.dir = dir;
    fs.mkdirSync(dir, { recursive: true });
    this.file = path.join(dir, "japonais.db");
    this.db = new DatabaseSync(this.file);
    this.db.exec("PRAGMA journal_mode = WAL; PRAGMA synchronous = FULL; PRAGMA foreign_keys = ON; PRAGMA busy_timeout = 3000;");
    this.migrate();
    this.load();
    this.backup();
  }

  private migrate(): void {
    const cur = Number((this.db.prepare("PRAGMA user_version").get() as { user_version: number }).user_version) || 0;
    if (cur > MIGRATIONS.length) throw new Error("Cette base a été créée par une version plus récente de l'application.");
    for (let v = cur; v < MIGRATIONS.length; v++) {
      this.db.exec("BEGIN IMMEDIATE");
      try { this.db.exec(MIGRATIONS[v]!); this.db.exec("PRAGMA user_version = " + (v + 1)); this.db.exec("COMMIT"); }
      catch (e) { this.db.exec("ROLLBACK"); throw e; }
    }
  }

  private meta(key: string): string | null {
    const r = this.db.prepare("SELECT value FROM meta WHERE key = ?").get(key) as { value: string } | undefined;
    return r ? r.value : null;
  }
  private setMeta(key: string, value: string): void {
    this.db.prepare("INSERT INTO meta (key, value) VALUES (?, ?) ON CONFLICT (key) DO UPDATE SET value = excluded.value").run(key, value);
  }

  /** Relit toute la progression depuis la base. */
  private load(): void {
    const st = emptyState(), db = this.db;
    for (const r of db.prepare("SELECT id, name FROM profiles").all() as { id: Profile; name: string }[]) st.names[r.id] = r.name;
    for (const r of db.prepare("SELECT day, date FROM stamps").all() as { day: number; date: string }[]) st.stamps[r.day] = r.date;
    for (const r of db.prepare("SELECT day, step, profile, date FROM steps").all() as { day: number; step: Step; profile: string; date: string }[])
      st.steps[r.day + "." + r.step + (r.profile ? "." + r.profile : "")] = r.date;
    for (const r of db.prepare("SELECT day, profile, score, total FROM quiz_scores").all() as { day: number; profile: Profile; score: number; total: number }[])
      st.quiz[r.day + "." + r.profile] = [r.score, r.total];
    for (const r of db.prepare("SELECT profile, card, box, due, seen FROM cards").all() as { profile: Profile; card: string; box: number; due: string; seen: string }[])
      st.cards[r.profile][r.card] = [r.box, r.due, r.seen];
    for (const r of db.prepare("SELECT day, score_a, score_b FROM games").all() as { day: number; score_a: number; score_b: number }[])
      st.games[r.day] = [r.score_a, r.score_b];
    for (const r of db.prepare("SELECT profile, place, date FROM visits").all() as { profile: Profile; place: string; date: string }[])
      st.visits[r.profile][r.place] = r.date;
    this.state = st;
    this.version = Number(this.meta("version")) || 0;
    let inst = this.meta("instance");
    if (!inst) { inst = randomBytes(6).toString("hex"); this.setMeta("instance", inst); }
    this.instance = inst;
  }

  /** Écrit un changement dans la table correspondante. */
  private persist(c: Change): void {
    const db = this.db;
    switch (c.k) {
      case "name":
        db.prepare("INSERT INTO profiles (id, name) VALUES (?, ?) ON CONFLICT (id) DO UPDATE SET name = excluded.name").run(c.who, c.to);
        break;
      case "stamp":
        if (c.to === null) db.prepare("DELETE FROM stamps WHERE day = ?").run(c.day);
        else db.prepare("INSERT INTO stamps (day, date) VALUES (?, ?) ON CONFLICT (day) DO UPDATE SET date = excluded.date").run(c.day, c.to);
        break;
      case "step": {
        const k = parseStepKey(c.key);
        if (!k) throw new Error("clé d'étape invalide : " + c.key);
        if (c.to === null) db.prepare("DELETE FROM steps WHERE day = ? AND step = ? AND profile = ?").run(k.day, k.step, k.who);
        else db.prepare("INSERT INTO steps (day, step, profile, date) VALUES (?, ?, ?, ?) ON CONFLICT (day, step, profile) DO UPDATE SET date = excluded.date").run(k.day, k.step, k.who, c.to);
        break;
      }
      case "quiz": {
        const [day, who] = c.key.split(".") as [string, Profile];
        if (c.to === null) db.prepare("DELETE FROM quiz_scores WHERE day = ? AND profile = ?").run(+day, who);
        else db.prepare("INSERT INTO quiz_scores (day, profile, score, total) VALUES (?, ?, ?, ?) ON CONFLICT (day, profile) DO UPDATE SET score = excluded.score, total = excluded.total").run(+day, who, c.to[0], c.to[1]);
        break;
      }
      case "card":
        if (c.to === null) db.prepare("DELETE FROM cards WHERE profile = ? AND card = ?").run(c.who, c.id);
        else db.prepare("INSERT INTO cards (profile, card, box, due, seen) VALUES (?, ?, ?, ?, ?) ON CONFLICT (profile, card) DO UPDATE SET box = excluded.box, due = excluded.due, seen = excluded.seen").run(c.who, c.id, c.to[0], c.to[1], c.to[2]);
        break;
      case "game":
        if (c.to === null) db.prepare("DELETE FROM games WHERE day = ?").run(c.day);
        else db.prepare("INSERT INTO games (day, score_a, score_b) VALUES (?, ?, ?) ON CONFLICT (day) DO UPDATE SET score_a = excluded.score_a, score_b = excluded.score_b").run(c.day, c.to[0], c.to[1]);
        break;
      case "visit":
        if (c.to === null) db.prepare("DELETE FROM visits WHERE profile = ? AND place = ?").run(c.who, c.place);
        else db.prepare("INSERT INTO visits (profile, place, date) VALUES (?, ?, ?) ON CONFLICT (profile, place) DO UPDATE SET date = excluded.date").run(c.who, c.place, c.to);
        break;
    }
  }

  private find(uid: string): Logged | undefined {
    const r = this.db.prepare("SELECT type, changes, target, undone_by FROM events WHERE uid = ?").get(uid) as Pick<EventRow, "type" | "changes" | "target" | "undone_by"> | undefined;
    if (!r) return undefined;
    return { type: r.type as Logged["type"], changes: JSON.parse(r.changes) as Change[], undone: !!r.undone_by, target: r.target || undefined };
  }

  /** Applique une série d'actions dans une seule transaction. Une action déjà reçue (même identifiant) est ignorée. */
  apply(envs: readonly Envelope[], now = Date.now()): Result[] {
    if (envs.some(e => e.action.type === "reset" || e.action.type === "import")) this.backup("avant-remplacement-" + stamp(now));
    this.backup();
    const db = this.db, draft = structuredClone(this.state), results: Result[] = [];
    let changed = false;
    db.exec("BEGIN IMMEDIATE");
    try {
      const known = db.prepare("SELECT 1 FROM events WHERE uid = ?");
      const insert = db.prepare("INSERT INTO events (uid, type, by_profile, device, day, info, changes, target, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)");
      for (const env of envs) {
        if (known.get(env.uid)) { results.push({ uid: env.uid, ok: true }); continue; }
        const a = env.action;
        const p = plan(draft, a, uid => this.find(uid));
        if (!p.ok) { results.push({ uid: env.uid, ok: false, error: p.error }); continue; }
        for (const c of p.changes) this.persist(c);
        applyChanges(draft, p.changes);
        const day = "day" in a ? a.day : null;
        /* « import » : inutile de garder la progression importée, les changements suffisent */
        insert.run(env.uid, a.type, env.by, env.device, day, JSON.stringify(eventInfo(a)), JSON.stringify(p.changes), a.type === "undo" ? a.target : null, now);
        if (a.type === "undo") {
          const t = this.find(a.target);
          db.prepare("UPDATE events SET undone_by = ? WHERE uid = ?").run(env.uid, a.target);
          /* annuler une annulation = rétablir : l'action d'origine redevient active */
          if (t?.type === "undo" && t.target) db.prepare("UPDATE events SET undone_by = NULL WHERE uid = ?").run(t.target);
        }
        if (p.changes.length) changed = true;
        results.push({ uid: env.uid, ok: true });
      }
      if (changed) this.setMeta("version", String(this.version + 1));
      db.exec("COMMIT");
    } catch (e) {
      try { db.exec("ROLLBACK"); } catch { /* la transaction a déjà été abandonnée */ }
      throw e;
    }
    this.state = draft;
    if (changed) this.version++;
    return results;
  }

  history(): HistoryEntry[] {
    const rows = this.db.prepare(
      `SELECT uid, type, by_profile, day, info, changes, target, undone_by, created_at FROM events
       WHERE type IN (${HISTORY_TYPES.map(() => "?").join(", ")}) AND changes <> '[]' ORDER BY id DESC LIMIT ?`,
    ).all(...HISTORY_TYPES, HISTORY_SIZE) as unknown as EventRow[];
    return rows.map(r => {
      let redo: string | null = null;
      if (r.undone_by) { const u = this.find(r.undone_by); if (u && canUndo(this.state, u)) redo = r.undone_by; }
      return historyEntry(this.state, {
        uid: r.uid, type: r.type as Logged["type"], by: r.by_profile as Profile, at: r.created_at, day: r.day,
        info: JSON.parse(r.info) as EventInfo, changes: JSON.parse(r.changes) as Change[], undone: !!r.undone_by,
      }, redo);
    });
  }

  snapshot(): Snapshot {
    return { instance: this.instance, version: this.version, state: this.state, history: this.history() };
  }

  /** Copie de la base : une par jour (14 gardées), plus une avant chaque remise à zéro ou import (5 gardées). */
  backup(label?: string): void {
    const day = stamp(Date.now()).slice(0, 10);
    if (!label && this.lastBackup === day) return;
    try {
      const dir = path.join(this.dir, "sauvegardes");
      fs.mkdirSync(dir, { recursive: true });
      const dest = path.join(dir, "japonais-" + (label || day) + ".db");
      if (!fs.existsSync(dest)) this.db.exec("VACUUM INTO '" + dest.replace(/'/g, "''") + "'");
      if (!label) this.lastBackup = day;
      const all = fs.readdirSync(dir).filter(f => /^japonais-.*\.db$/.test(f)).sort();
      const daily = all.filter(f => /^japonais-\d{4}-\d{2}-\d{2}\.db$/.test(f)), extra = all.filter(f => !daily.includes(f));
      for (const f of [...daily.slice(0, -14), ...extra.slice(0, -5)]) fs.rmSync(path.join(dir, f), { force: true });
    } catch (e) {
      console.error("  ! sauvegarde impossible :", (e as Error).message);
    }
  }

  close(): void {
    try { this.db.exec("PRAGMA wal_checkpoint(TRUNCATE)"); } catch { /* sans gravité */ }
    try { this.db.close(); } catch { /* déjà fermée */ }
  }
}

const stamp = (ms: number): string => {
  const d = new Date(ms), p = (n: number) => String(n).padStart(2, "0");
  return d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate()) + "-" + p(d.getHours()) + p(d.getMinutes()) + p(d.getSeconds());
};
