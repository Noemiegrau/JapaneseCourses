/* Tests de src/server/store.ts : base SQLite, journal, annulation, relecture après réouverture. */
import fs from "node:fs";
import os from "node:os";
import { DatabaseSync } from "node:sqlite";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { CARDS } from "../../src/shared/core.ts";
import type { Action, Envelope } from "../../src/shared/actions.ts";
import { emptyState } from "../../src/shared/state.ts";
import { Store } from "../../src/server/store.ts";

const TD = "2026-12-08";
const CARD = CARDS[0]![0]!.id;

let dir: string;
let store: Store;
const opened: Store[] = [];
const open = (): Store => { const s = new Store(dir); opened.push(s); return s; };

let n = 0;
/** Enveloppe avec un identifiant unique (ou imposé). */
const env = (action: Action, uid?: string, by: "a" | "b" = "a"): Envelope =>
  ({ uid: uid ?? "uid" + String(++n).padStart(6, "0"), by, device: "test", action });
const stamp = (day: number, date: string | null = TD): Action => ({ type: "stamp", day, date });

beforeEach(() => {
  dir = fs.mkdtempSync(path.join(os.tmpdir(), "japonais-test-"));
  store = open();
});
afterEach(() => {
  for (const s of opened.splice(0)) s.close();
  fs.rmSync(dir, { recursive: true, force: true });
});

describe("Store : démarrage", () => {
  it("crée une base vide, avec un identifiant d'instance et une version 0", () => {
    expect(fs.existsSync(path.join(dir, "japonais.db"))).toBe(true);
    expect(store.version).toBe(0);
    expect(store.instance).toMatch(/^[0-9a-f]{12}$/);
    expect(store.state).toEqual(emptyState());
    expect(store.history()).toEqual([]);
  });

  it("crée le dossier demandé s'il n'existe pas", () => {
    const sub = path.join(dir, "a", "b");
    const s = new Store(sub);
    opened.push(s);
    expect(fs.existsSync(path.join(sub, "japonais.db"))).toBe(true);
  });

  it("crée une sauvegarde du jour au démarrage", () => {
    const files = fs.readdirSync(path.join(dir, "sauvegardes"));
    expect(files).toHaveLength(1);
    expect(files[0]).toMatch(/^japonais-\d{4}-\d{2}-\d{2}\.db$/);
  });
});

describe("Store : appliquer des actions", () => {
  it("applique un lot d'actions, change l'état en mémoire et incrémente la version une fois", () => {
    const res = store.apply([
      env(stamp(0)),
      env({ type: "step", day: 0, step: "lec", who: "a", done: true, date: TD }),
      env({ type: "quiz", day: 0, who: "b", score: 6, total: 10, date: TD }),
      env({ type: "card", who: "a", id: CARD, entry: [1, TD, TD] }),
      env({ type: "game", day: 0, score: [2, 1] }),
      env({ type: "visit", who: "b", place: "kyoto-nara", date: TD }),
      env({ type: "name", who: "a", name: "Aya" }),
    ]);
    expect(res.every(r => r.ok)).toBe(true);
    expect(store.version).toBe(1);
    expect(store.state.stamps).toEqual({ 0: TD });
    expect(store.state.steps["0.lec"]).toBe(TD);
    expect(store.state.steps["0.quiz.b"]).toBe(TD);
    expect(store.state.quiz["0.b"]).toEqual([6, 10]);
    expect(store.state.cards.a[CARD]).toEqual([1, TD, TD]);
    expect(store.state.games[0]).toEqual([2, 1]);
    expect(store.state.visits.b["kyoto-nara"]).toBe(TD);
    expect(store.state.names.a).toBe("Aya");
  });

  it("rejouer le même identifiant n'a aucun effet (ni sur l'état, ni sur la version)", () => {
    const e = env(stamp(1));
    expect(store.apply([e])).toEqual([{ uid: e.uid, ok: true }]);
    expect(store.version).toBe(1);
    // même identifiant, mais contenu différent : ignoré
    const again = { ...e, action: stamp(1, "2026-12-20") } as Envelope;
    expect(store.apply([again])).toEqual([{ uid: e.uid, ok: true }]);
    expect(store.state.stamps[1]).toBe(TD);
    expect(store.version).toBe(1);
    expect(store.history()).toHaveLength(1);
  });

  it("un identifiant répété dans le même lot n'est appliqué qu'une fois", () => {
    const e = env(stamp(2));
    const res = store.apply([e, e]);
    expect(res).toHaveLength(2);
    expect(store.history()).toHaveLength(1);
  });

  it("une action sans effet ne change pas la version, mais reçoit un résultat « ok »", () => {
    store.apply([env(stamp(3))]);
    const v = store.version;
    const res = store.apply([env(stamp(3))]);
    expect(res[0]!.ok).toBe(true);
    expect(store.version).toBe(v);
  });

  it("refuse une action invalide sans toucher aux autres du lot", () => {
    const res = store.apply([env({ type: "name", who: "a", name: "" }), env(stamp(4))]);
    expect(res[0]).toMatchObject({ ok: false, error: "invalid" });
    expect(res[1]!.ok).toBe(true);
    expect(store.state.stamps[4]).toBe(TD);
  });

  it("l'état en mémoire est identique à ce qui est relu depuis la base", () => {
    store.apply([env(stamp(0)), env({ type: "card", who: "b", id: CARD, entry: [3, TD, ""] }), env({ type: "visit", who: "a", place: "tokyo-ueno", date: TD })]);
    const mem = structuredClone(store.state);
    store.close();
    const again = open();
    expect(again.state).toEqual(mem);
  });
});

describe("Store : historique", () => {
  it("liste les actions visibles, la plus récente d'abord, avec leurs détails", () => {
    store.apply([env({ type: "step", day: 5, step: "lec", who: "a", done: true, date: TD }, "step0001")], 1000);
    store.apply([env({ type: "quiz", day: 5, who: "b", score: 7, total: 10, date: TD }, "quiz0001", "b")], 2000);
    store.apply([env({ type: "visit", who: "a", place: "kyoto-nara", date: TD }, "visit001")], 3000);
    store.apply([env({ type: "card", who: "a", id: CARD, entry: [1, TD, TD] })], 4000); // les cartes n'apparaissent pas
    const h = store.history();
    expect(h.map(x => x.uid)).toEqual(["visit001", "quiz0001", "step0001"]);
    expect(h[0]).toMatchObject({ type: "visit", place: "kyoto-nara", on: true, by: "a", undoable: true, undone: false, at: 3000 });
    expect(h[1]).toMatchObject({ type: "quiz", score: [7, 10], by: "b", day: 5, step: "quiz" });
    expect(h[2]).toMatchObject({ type: "step", step: "lec", on: true, day: 5 });
  });

  it("n'y met pas une action sans effet", () => {
    store.apply([env(stamp(0))]);
    store.apply([env(stamp(0))]);
    expect(store.history()).toHaveLength(1);
  });

  it("snapshot() réunit instance, version, état et historique", () => {
    store.apply([env(stamp(0))]);
    const s = store.snapshot();
    expect(s.instance).toBe(store.instance);
    expect(s.version).toBe(1);
    expect(s.state.stamps).toEqual({ 0: TD });
    expect(s.history).toHaveLength(1);
  });
});

describe("Store : annulation et rétablissement", () => {
  it("annule une action, puis la rétablit en annulant l'annulation", () => {
    store.apply([env(stamp(7), "orig0001")]);
    const r1 = store.apply([env({ type: "undo", target: "orig0001" }, "undo0001")]);
    expect(r1).toEqual([{ uid: "undo0001", ok: true }]);
    expect(store.state.stamps).toEqual({});
    let h = store.history();
    const orig = h.find(x => x.uid === "orig0001")!;
    expect(orig).toMatchObject({ undone: true, undoable: false, redo: "undo0001" });

    const r2 = store.apply([env({ type: "undo", target: "undo0001" }, "redo0001")]);
    expect(r2[0]!.ok).toBe(true);
    expect(store.state.stamps).toEqual({ 7: TD });
    h = store.history();
    expect(h.find(x => x.uid === "orig0001")).toMatchObject({ undone: false, undoable: true });
  });

  it("annuler deux fois la même action : « already »", () => {
    store.apply([env(stamp(7), "orig0001")]);
    store.apply([env({ type: "undo", target: "orig0001" }, "undo0001")]);
    const res = store.apply([env({ type: "undo", target: "orig0001" }, "undo0002")]);
    expect(res[0]).toEqual({ uid: "undo0002", ok: false, error: "already" });
    expect(store.state.stamps).toEqual({});
  });

  it("cible inconnue : « unknown »", () => {
    const res = store.apply([env({ type: "undo", target: "nexistepas" }, "undo0001")]);
    expect(res[0]).toEqual({ uid: "undo0001", ok: false, error: "unknown" });
    expect(store.version).toBe(0);
  });

  it("modification entre-temps : « conflict », et l'état n'est pas touché", () => {
    store.apply([env(stamp(7), "orig0001")]);
    store.apply([env(stamp(7, "2026-12-09"))]);
    const res = store.apply([env({ type: "undo", target: "orig0001" }, "undo0001")]);
    expect(res[0]).toEqual({ uid: "undo0001", ok: false, error: "conflict" });
    expect(store.state.stamps[7]).toBe("2026-12-09");
    expect(store.history().find(x => x.uid === "orig0001")!.undoable).toBe(false);
  });

  it("une action refusée n'est pas enregistrée : on peut la renvoyer plus tard avec le même identifiant", () => {
    const first = store.apply([env({ type: "undo", target: "orig0001" }, "undo0001")]);
    expect(first[0]!.ok).toBe(false);
    store.apply([env(stamp(7), "orig0001")]);
    const second = store.apply([env({ type: "undo", target: "orig0001" }, "undo0001")]);
    expect(second[0]!.ok).toBe(true);
    expect(store.state.stamps).toEqual({});
  });

  it("annule et rétablit une visite de lieu", () => {
    store.apply([env({ type: "visit", who: "a", place: "kyoto-nara", date: TD }, "orig0001")]);
    store.apply([env({ type: "undo", target: "orig0001" }, "undo0001")]);
    expect(store.state.visits.a).toEqual({});
    store.apply([env({ type: "undo", target: "undo0001" }, "redo0001")]);
    expect(store.state.visits.a).toEqual({ "kyoto-nara": TD });
  });
});

describe("Store : remise à zéro", () => {
  function seed(): void {
    store.apply([
      env({ type: "name", who: "a", name: "Aya" }),
      env(stamp(0)), env(stamp(1)),
      env({ type: "step", day: 0, step: "rev", who: "a", done: true, date: TD }),
      env({ type: "quiz", day: 0, who: "a", score: 5, total: 10, date: TD }),
      env({ type: "card", who: "b", id: CARD, entry: [2, TD, TD] }),
      env({ type: "game", day: 0, score: [1, 2] }),
      env({ type: "visit", who: "a", place: "tokyo-ueno", date: TD }),
    ]);
  }

  it("efface tout sauf les prénoms et crée une sauvegarde « avant-remplacement »", () => {
    seed();
    store.apply([env({ type: "reset" }, "reset001")]);
    expect(store.state).toEqual({ ...emptyState(), names: { a: "Aya", b: "" } });
    const files = fs.readdirSync(path.join(dir, "sauvegardes"));
    expect(files.some(f => f.startsWith("japonais-avant-remplacement-"))).toBe(true);
  });

  it("peut être annulée : tout revient, y compris dans la base rouverte", () => {
    seed();
    const before = structuredClone(store.state);
    store.apply([env({ type: "reset" }, "reset001")]);
    const res = store.apply([env({ type: "undo", target: "reset001" }, "undo0001")]);
    expect(res[0]!.ok).toBe(true);
    expect(store.state).toEqual(before);
    store.close();
    expect(open().state).toEqual(before);
  });

  it("remise à zéro d'une base vide : accepte sans changer la version", () => {
    const res = store.apply([env({ type: "reset" })]);
    expect(res[0]!.ok).toBe(true);
    expect(store.version).toBe(0);
  });
});

describe("Store : import", () => {
  it("remplace la progression et peut être annulé", () => {
    store.apply([env(stamp(0)), env({ type: "name", who: "b", name: "Ken" })]);
    const incoming = emptyState();
    incoming.stamps[9] = TD;
    incoming.visits.a["kyoto-nara"] = TD;
    store.apply([env({ type: "import", state: incoming }, "import01")]);
    expect(store.state.stamps).toEqual({ 9: TD });
    expect(store.state.visits.a).toEqual({ "kyoto-nara": TD });
    expect(store.state.names.b).toBe("Ken");
    expect(fs.readdirSync(path.join(dir, "sauvegardes")).some(f => f.includes("avant-remplacement"))).toBe(true);
    store.apply([env({ type: "undo", target: "import01" }, "undo0001")]);
    expect(store.state.stamps).toEqual({ 0: TD });
    expect(store.state.visits.a).toEqual({});
  });
});

describe("Store : fermeture et réouverture", () => {
  it("retrouve la progression, la version, l'instance et l'historique", () => {
    store.apply([env(stamp(0), "orig0001"), env({ type: "visit", who: "b", place: "tokyo-ueno", date: TD }, "visit001")]);
    store.apply([env({ type: "undo", target: "orig0001" }, "undo0001")]);
    const { instance, version, state } = store;
    const history = store.history();
    store.close();

    const again = open();
    expect(again.instance).toBe(instance);
    expect(again.version).toBe(version);
    expect(again.state).toEqual(state);
    expect(again.history()).toEqual(history);
  });

  it("un identifiant déjà reçu reste ignoré après réouverture", () => {
    store.apply([env(stamp(0), "orig0001")]);
    store.close();
    const again = open();
    again.apply([{ uid: "orig0001", by: "a", device: "", action: stamp(0, "2026-12-30") }]);
    expect(again.state.stamps[0]).toBe(TD);
  });

  it("peut encore annuler après réouverture", () => {
    store.apply([env(stamp(0), "orig0001")]);
    store.close();
    const again = open();
    expect(again.apply([env({ type: "undo", target: "orig0001" }, "undo0001")])[0]!.ok).toBe(true);
    expect(again.state.stamps).toEqual({});
  });

  it("refuse d'ouvrir une base créée par une version plus récente", () => {
    store.close();
    // user_version est écrit par la base elle-même : on la gonfle à la main
    const db = new DatabaseSync(path.join(dir, "japonais.db"));
    db.exec("PRAGMA user_version = 99");
    db.close();
    expect(() => new Store(dir)).toThrow(/plus récente/);
  });
});

describe("Store : sauvegardes", () => {
  it("ne garde que 5 sauvegardes « avant-remplacement »", () => {
    for (let i = 0; i < 7; i++) {
      store.apply([env(stamp(i)), env({ type: "reset" })], Date.UTC(2026, 0, 1, 0, 0, i));
    }
    const dirSave = path.join(dir, "sauvegardes");
    const extra = fs.readdirSync(dirSave).filter(f => f.includes("avant-remplacement"));
    expect(extra.length).toBeLessThanOrEqual(5);
    expect(extra.length).toBeGreaterThan(0);
  });

  it("une sauvegarde est une base valide qu'on peut rouvrir", () => {
    store.apply([env(stamp(0))]);
    store.apply([env({ type: "reset" })]);
    const dirSave = path.join(dir, "sauvegardes");
    const f = fs.readdirSync(dirSave).find(x => x.includes("avant-remplacement"))!;
    const copy = fs.mkdtempSync(path.join(os.tmpdir(), "japonais-copie-"));
    try {
      fs.copyFileSync(path.join(dirSave, f), path.join(copy, "japonais.db"));
      const s = new Store(copy);
      opened.push(s);
      expect(s.state.stamps).toEqual({ 0: TD });
    } finally { opened.pop()?.close(); fs.rmSync(copy, { recursive: true, force: true }); }
  });
});
