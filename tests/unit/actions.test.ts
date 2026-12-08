/* Tests de src/shared/actions.ts : validation des entrées, plan, annulation, imports de sauvegardes. */
import { describe, expect, it } from "vitest";
import { CARDS } from "../../src/shared/core.ts";
import {
  EXPORT_APP, applyChanges, canUndo, checkAction, checkEnvelope, checkState, cleanName, isPlaceId, isUid, parseStepKey,
  plan, readBackup,
} from "../../src/shared/actions.ts";
import type { Action, Change, Logged } from "../../src/shared/actions.ts";
import { emptyState, stepKey } from "../../src/shared/state.ts";
import type { State } from "../../src/shared/state.ts";

const TD = "2026-12-08";
const CARD = CARDS[0]![0]!.id;
const UID = "abcdef12";

/** Planifie une action et applique ses changements ; renvoie ces changements. */
function run(st: State, a: Action, find?: (uid: string) => Logged | undefined): Change[] {
  const p = plan(st, a, find);
  if (!p.ok) throw new Error("plan refusé : " + p.error);
  applyChanges(st, p.changes);
  return p.changes;
}

describe("checkAction : actions valides", () => {
  it("accepte une étape, un tampon, un tampon retiré, une carte, un jeu, un lieu visité", () => {
    expect(checkAction({ type: "step", day: 0, step: "lec", who: "a", done: true, date: TD })).toEqual({ type: "step", day: 0, step: "lec", who: "a", done: true, date: TD });
    expect(checkAction({ type: "stamp", day: 89, date: TD })).toEqual({ type: "stamp", day: 89, date: TD });
    expect(checkAction({ type: "stamp", day: 0, date: null })).toEqual({ type: "stamp", day: 0, date: null });
    expect(checkAction({ type: "card", who: "b", id: CARD, entry: [2, TD, ""] })).toEqual({ type: "card", who: "b", id: CARD, entry: [2, TD, ""] });
    expect(checkAction({ type: "game", day: 3, score: [4, 5] })).toEqual({ type: "game", day: 3, score: [4, 5] });
    expect(checkAction({ type: "visit", who: "a", place: "kyoto-fushimi-inari", date: TD })).toEqual({ type: "visit", who: "a", place: "kyoto-fushimi-inari", date: TD });
    expect(checkAction({ type: "visit", who: "a", place: "kyoto-fushimi-inari", date: null })?.type).toBe("visit");
    expect(checkAction({ type: "reset" })).toEqual({ type: "reset" });
    expect(checkAction({ type: "undo", target: UID })).toEqual({ type: "undo", target: UID });
  });

  it("nettoie les champs en trop et recopie le résultat", () => {
    const out = checkAction({ type: "stamp", day: 1, date: TD, pirate: "x" });
    expect(out).toEqual({ type: "stamp", day: 1, date: TD });
  });

  it("nettoie un prénom : espaces, caractères de contrôle, 20 caractères entiers", () => {
    expect(checkAction({ type: "name", who: "a", name: "  Aya  " })).toEqual({ type: "name", who: "a", name: "Aya" });
    expect(cleanName("A\u0000B\nC")).toBe("A B C");
    expect(cleanName("x".repeat(50))).toHaveLength(20);
    const emoji = "😀".repeat(25);
    expect(Array.from(cleanName(emoji))).toHaveLength(20); // jamais un demi-emoji
  });
});

describe("checkAction : refus des valeurs invalides", () => {
  const bad: [string, unknown][] = [
    ["rien du tout", null],
    ["un nombre", 42],
    ["un tableau", []],
    ["un type inconnu", { type: "hack" }],
    ["sans type", { day: 0 }],
    ["jour négatif", { type: "stamp", day: -1, date: TD }],
    ["jour 90", { type: "stamp", day: 90, date: TD }],
    ["jour décimal", { type: "stamp", day: 1.5, date: TD }],
    ["jour en texte", { type: "stamp", day: "1", date: TD }],
    ["date impossible", { type: "stamp", day: 1, date: "2027-02-30" }],
    ["date sans date", { type: "stamp", day: 1 }],
    ["étape inconnue", { type: "step", day: 0, step: "zzz", who: "a", done: true, date: TD }],
    ["profil inconnu", { type: "step", day: 0, step: "lec", who: "c", done: true, date: TD }],
    ["done non booléen", { type: "step", day: 0, step: "lec", who: "a", done: 1, date: TD }],
    ["score supérieur au total", { type: "quiz", day: 0, who: "a", score: 11, total: 10, date: TD }],
    ["total trop grand", { type: "quiz", day: 0, who: "a", score: 1, total: 51, date: TD }],
    ["score négatif", { type: "quiz", day: 0, who: "a", score: -1, total: 10, date: TD }],
    ["carte inconnue", { type: "card", who: "a", id: "hZZZ", entry: [1, TD, ""] }],
    ["boîte 7", { type: "card", who: "a", id: CARD, entry: [7, TD, ""] }],
    ["échéance invalide", { type: "card", who: "a", id: CARD, entry: [1, "demain", ""] }],
    ["entrée de carte trop courte", { type: "card", who: "a", id: CARD, entry: [1, TD] }],
    ["score de jeu trop grand", { type: "game", day: 0, score: [1000, 0] }],
    ["score de jeu à un nombre", { type: "game", day: 0, score: [1] }],
    ["lieu avec majuscules", { type: "visit", who: "a", place: "Kyoto-Fushimi", date: TD }],
    ["lieu trop court", { type: "visit", who: "a", place: "ab", date: TD }],
    ["lieu finissant par un tiret", { type: "visit", who: "a", place: "kyoto-", date: TD }],
    ["lieu trop long", { type: "visit", who: "a", place: "a-" + "b".repeat(60), date: TD }],
    ["lieu avec chemin", { type: "visit", who: "a", place: "../etc-passwd", date: TD }],
    ["visite sans profil valide", { type: "visit", who: "z", place: "kyoto-nara", date: TD }],
    ["annulation sans cible valide", { type: "undo", target: "x" }],
    ["prénom trop long", { type: "name", who: "a", name: "x".repeat(201) }],
    ["prénom avec demi-emoji", { type: "name", who: "a", name: "ab\uD83D" }],
    ["import non objet", { type: "import", state: "x" }],
  ];
  it.each(bad)("refuse : %s", (_nom, a) => {
    expect(checkAction(a)).toBeNull();
  });

  it("valide les identifiants de lieu et d'action", () => {
    expect(isPlaceId("tokyo-senso-ji")).toBe(true);
    expect(isPlaceId("hakone")).toBe(true);
    expect(isPlaceId("ab")).toBe(false);
    expect(isPlaceId("tokyo--ji")).toBe(false);
    expect(isPlaceId(12)).toBe(false);
    expect(isUid("abcdefgh")).toBe(true);
    expect(isUid("court")).toBe(false);
    expect(isUid("a".repeat(41))).toBe(false);
    expect(isUid("avec espace!")).toBe(false);
  });
});

describe("checkEnvelope", () => {
  const ok = { uid: UID, by: "a", device: "iphone", action: { type: "reset" } };

  it("accepte une enveloppe valide et tronque le nom d'appareil à 40 caractères", () => {
    expect(checkEnvelope(ok)).toEqual({ uid: UID, by: "a", device: "iphone", action: { type: "reset" } });
    expect(checkEnvelope({ ...ok, device: "x".repeat(100) })!.device).toHaveLength(40);
    expect(checkEnvelope({ ...ok, device: 12 })!.device).toBe("");
  });

  it("refuse une enveloppe sans identifiant valable, sans auteur ou avec une action invalide", () => {
    expect(checkEnvelope(null)).toBeNull();
    expect(checkEnvelope({ ...ok, uid: "court" })).toBeNull();
    expect(checkEnvelope({ ...ok, uid: 12345678 })).toBeNull();
    expect(checkEnvelope({ ...ok, by: "c" })).toBeNull();
    expect(checkEnvelope({ ...ok, action: { type: "stamp", day: 99, date: TD } })).toBeNull();
    expect(checkEnvelope({ uid: UID, by: "a" })).toBeNull();
  });
});

describe("plan", () => {
  it("coche puis décoche une étape ; ne change rien si l'état est déjà celui demandé", () => {
    const st = emptyState();
    const on: Action = { type: "step", day: 2, step: "rev", who: "a", done: true, date: TD };
    expect(run(st, on)).toEqual([{ k: "step", key: "2.rev.a", from: null, to: TD }]);
    expect(st.steps["2.rev.a"]).toBe(TD);
    expect(plan(st, on)).toEqual({ ok: true, changes: [] });
    run(st, { ...on, done: false });
    expect(st.steps).toEqual({});
  });

  it("refuse un prénom vide", () => {
    expect(plan(emptyState(), { type: "name", who: "a", name: "" })).toEqual({ ok: false, error: "invalid" });
  });

  it("enregistre un prénom", () => {
    const st = emptyState();
    run(st, { type: "name", who: "b", name: "Ken" });
    expect(st.names.b).toBe("Ken");
  });

  it("quiz : enregistre le score et valide l'étape", () => {
    const st = emptyState();
    run(st, { type: "quiz", day: 4, who: "a", score: 7, total: 10, date: TD });
    expect(st.quiz["4.a"]).toEqual([7, 10]);
    expect(st.steps[stepKey(4, "quiz", "a")]).toBe(TD);
  });

  it("quiz : le meilleur score ne baisse jamais", () => {
    const st = emptyState();
    run(st, { type: "quiz", day: 4, who: "a", score: 7, total: 10, date: TD });
    run(st, { type: "quiz", day: 4, who: "a", score: 3, total: 10, date: "2026-12-09" });
    expect(st.quiz["4.a"]).toEqual([7, 10]);
    expect(st.steps[stepKey(4, "quiz", "a")]).toBe(TD); // la date de l'étape n'est pas écrasée
    run(st, { type: "quiz", day: 4, who: "a", score: 7, total: 10, date: "2026-12-10" });
    expect(st.quiz["4.a"]).toEqual([7, 10]); // à égalité : rien ne change
    run(st, { type: "quiz", day: 4, who: "a", score: 9, total: 10, date: "2026-12-11" });
    expect(st.quiz["4.a"]).toEqual([9, 10]);
  });

  it("quiz : compare les proportions, pas les bonnes réponses brutes", () => {
    const st = emptyState();
    run(st, { type: "quiz", day: 0, who: "a", score: 5, total: 10, date: TD });
    run(st, { type: "quiz", day: 0, who: "a", score: 4, total: 5, date: TD }); // 80 % > 50 %
    expect(st.quiz["0.a"]).toEqual([4, 5]);
    run(st, { type: "quiz", day: 0, who: "a", score: 9, total: 12, date: TD }); // 75 % < 80 %
    expect(st.quiz["0.a"]).toEqual([4, 5]);
  });

  it("quiz : un total de 0 ne provoque pas de division par zéro", () => {
    const st = emptyState();
    expect(() => run(st, { type: "quiz", day: 0, who: "a", score: 0, total: 0, date: TD })).not.toThrow();
    expect(() => run(st, { type: "quiz", day: 0, who: "a", score: 1, total: 2, date: TD })).not.toThrow();
    expect(st.quiz["0.a"]).toEqual([1, 2]);
  });

  it("jeu : un score 0-0 efface l'entrée", () => {
    const st = emptyState();
    run(st, { type: "game", day: 1, score: [3, 2] });
    expect(st.games["1"]).toEqual([3, 2]);
    run(st, { type: "game", day: 1, score: [0, 0] });
    expect(st.games["1"]).toBeUndefined();
  });

  it("carte : remplace l'entrée de la carte", () => {
    const st = emptyState();
    run(st, { type: "card", who: "a", id: CARD, entry: [1, TD, TD] });
    expect(st.cards.a[CARD]).toEqual([1, TD, TD]);
    expect(st.cards.b[CARD]).toBeUndefined();
  });
});

describe("action visit (section Voyage)", () => {
  const place = "kyoto-fushimi-inari";

  it("marque un lieu visité pour un seul profil, puis le retire", () => {
    const st = emptyState();
    expect(run(st, { type: "visit", who: "a", place, date: TD })).toEqual([{ k: "visit", who: "a", place, from: null, to: TD }]);
    expect(st.visits.a[place]).toBe(TD);
    expect(st.visits.b[place]).toBeUndefined();
    expect(run(st, { type: "visit", who: "a", place, date: null })).toEqual([{ k: "visit", who: "a", place, from: TD, to: null }]);
    expect(st.visits.a).toEqual({});
  });

  it("ne change rien si le lieu est déjà dans l'état demandé", () => {
    const st = emptyState();
    expect(plan(st, { type: "visit", who: "a", place, date: null })).toEqual({ ok: true, changes: [] });
    run(st, { type: "visit", who: "a", place, date: TD });
    expect(plan(st, { type: "visit", who: "a", place, date: TD })).toEqual({ ok: true, changes: [] });
  });

  it("peut être annulée", () => {
    const st = emptyState();
    const changes = run(st, { type: "visit", who: "b", place, date: TD });
    const log: Logged = { type: "visit", changes, undone: false };
    expect(canUndo(st, log)).toBe(true);
    run(st, { type: "undo", target: UID }, () => log);
    expect(st.visits.b).toEqual({});
  });
});

describe("remise à zéro et import", () => {
  function filled(): State {
    const st = emptyState();
    st.names = { a: "Aya", b: "Ken" };
    run(st, { type: "stamp", day: 0, date: TD });
    run(st, { type: "step", day: 0, step: "lec", who: "a", done: true, date: TD });
    run(st, { type: "quiz", day: 0, who: "a", score: 5, total: 10, date: TD });
    run(st, { type: "card", who: "b", id: CARD, entry: [1, TD, TD] });
    run(st, { type: "game", day: 0, score: [1, 2] });
    run(st, { type: "visit", who: "a", place: "tokyo-senso-ji", date: TD });
    return st;
  }

  it("reset efface tout sauf les prénoms", () => {
    const st = filled();
    run(st, { type: "reset" });
    expect(st).toEqual({ ...emptyState(), names: { a: "Aya", b: "Ken" } });
  });

  it("reset sur une progression vide ne change rien", () => {
    expect(plan(emptyState(), { type: "reset" })).toEqual({ ok: true, changes: [] });
  });

  it("import remplace la progression mais garde les prénoms si l'import n'en a pas", () => {
    const st = filled();
    const incoming = emptyState();
    incoming.stamps[5] = TD;
    run(st, { type: "import", state: incoming });
    expect(st.stamps).toEqual({ 5: TD });
    expect(st.steps).toEqual({});
    expect(st.visits.a).toEqual({});
    expect(st.names).toEqual({ a: "Aya", b: "Ken" });
  });

  it("import ne modifie pas l'objet reçu", () => {
    const st = filled();
    const incoming = emptyState();
    run(st, { type: "import", state: incoming });
    expect(incoming).toEqual(emptyState());
  });
});

describe("annulation et rétablissement", () => {
  it("annule le dernier changement et le rétablit en annulant l'annulation", () => {
    const st = emptyState();
    const changes = run(st, { type: "stamp", day: 3, date: TD });
    const original: Logged = { type: "stamp", changes, undone: false };
    expect(canUndo(st, original)).toBe(true);

    const undoChanges = run(st, { type: "undo", target: "orig0001" }, uid => (uid === "orig0001" ? original : undefined));
    expect(st.stamps).toEqual({});
    const undoLog: Logged = { type: "undo", changes: undoChanges, undone: false, target: "orig0001" };
    expect(canUndo(st, undoLog)).toBe(true);

    run(st, { type: "undo", target: "undo0001" }, uid => (uid === "undo0001" ? undoLog : undefined));
    expect(st.stamps).toEqual({ 3: TD });
  });

  it("refuse une cible inconnue (« unknown »), déjà annulée (« already ») ou modifiée depuis (« conflict »)", () => {
    const st = emptyState();
    const changes = run(st, { type: "stamp", day: 3, date: TD });
    const a: Action = { type: "undo", target: "orig0001" };
    expect(plan(st, a, () => undefined)).toEqual({ ok: false, error: "unknown" });
    expect(plan(st, a)).toEqual({ ok: false, error: "unknown" }); // pas même de journal
    expect(plan(st, a, () => ({ type: "stamp", changes, undone: true }))).toEqual({ ok: false, error: "already" });
    run(st, { type: "stamp", day: 3, date: "2026-12-09" }); // quelqu'un a retamponné entre-temps
    expect(plan(st, a, () => ({ type: "stamp", changes, undone: false }))).toEqual({ ok: false, error: "conflict" });
  });

  it("annule dans l'ordre inverse un lot de changements (reset)", () => {
    const st = emptyState();
    run(st, { type: "stamp", day: 0, date: TD });
    run(st, { type: "step", day: 0, step: "lec", who: "a", done: true, date: TD });
    const before = structuredClone(st);
    const changes = run(st, { type: "reset" });
    expect(st.stamps).toEqual({});
    const log: Logged = { type: "reset", changes, undone: false };
    run(st, { type: "undo", target: "orig0001" }, () => log);
    expect(st).toEqual(before);
  });

  it("canUndo : faux si déjà annulée ou sans changement", () => {
    const st = emptyState();
    expect(canUndo(st, { type: "reset", changes: [], undone: false })).toBe(false);
    const c: Change = { k: "stamp", day: 0, from: null, to: TD };
    st.stamps[0] = TD;
    expect(canUndo(st, { type: "stamp", changes: [c], undone: false })).toBe(true);
    expect(canUndo(st, { type: "stamp", changes: [c], undone: true })).toBe(false);
  });
});

describe("parseStepKey", () => {
  it("lit les clés valides", () => {
    expect(parseStepKey("0.lec")).toEqual({ day: 0, step: "lec", who: "" });
    expect(parseStepKey("89.rev.b")).toEqual({ day: 89, step: "rev", who: "b" });
  });
  it("refuse les clés incohérentes", () => {
    expect(parseStepKey("90.lec")).toBeNull();
    expect(parseStepKey("1.rev")).toBeNull(); // étape solo sans profil
    expect(parseStepKey("1.lec.a")).toBeNull(); // étape commune avec profil
    expect(parseStepKey("1.zzz")).toBeNull();
    expect(parseStepKey("x")).toBeNull();
  });
});

describe("checkState", () => {
  it("refuse ce qui n'est pas un objet", () => {
    expect(checkState(null)).toBeNull();
    expect(checkState("x")).toBeNull();
    expect(checkState([])).toBeNull();
  });

  it("renvoie un état vide pour un objet vide", () => {
    expect(checkState({})).toEqual(emptyState());
  });

  it("garde le valide et ignore le reste plutôt que tout refuser", () => {
    const st = checkState({
      names: { a: " Aya ", b: 12 },
      stamps: { "0": TD, "90": TD, "1": "pas une date", "01": TD },
      steps: { "0.lec": TD, "0.rev": TD, "0.rev.a": TD, "0.rev.a.x": TD },
      quiz: { "0.a": [3, 5], "0.b": [6, 5], "0.c": [1, 1], "x.a": [1, 1] },
      cards: { a: { [CARD]: [1, TD, ""], hZZZ: [1, TD, ""] }, b: { [CARD]: [9, TD, ""] } },
      games: { "2": [1, 2], "95": [1, 1], "3": [1] },
      visits: { a: { "kyoto-nara": TD, Mauvais: TD, "tokyo-ueno": "hier" }, b: "x" },
    })!;
    expect(st.names).toEqual({ a: "Aya", b: "" });
    expect(st.stamps).toEqual({ 0: TD });
    expect(st.steps).toEqual({ "0.lec": TD, "0.rev.a": TD });
    expect(st.quiz).toEqual({ "0.a": [3, 5] });
    expect(st.cards.a).toEqual({ [CARD]: [1, TD, ""] });
    expect(st.cards.b).toEqual({});
    expect(st.games).toEqual({ 2: [1, 2] });
    expect(st.visits).toEqual({ a: { "kyoto-nara": TD }, b: {} });
  });

  /* DÉFAUT : src/shared/actions.ts, checkState (ligne ~143) : la clé de quiz est lue par /^(\d+)\.([ab])$/ sans vérifier
     qu'elle est canonique (contrairement aux tampons et aux jeux, qui testent String(+k) === k). « 00.a » est donc gardée
     telle quelle en mémoire, alors que la base l'écrirait pour le jour 0 : après redémarrage, l'état diffère. */
  it("ignore une clé de quiz non canonique comme « 00.a »", () => {
    expect(checkState({ quiz: { "00.a": [1, 2] } })!.quiz).toEqual({});
  });

  it("n'est pas piégé par un faux « __proto__ »", () => {
    const st = checkState(JSON.parse('{"stamps":{"__proto__":"2026-01-01"},"cards":{"a":{"__proto__":[1,"2026-01-01",""]}}}'))!;
    expect(Object.keys(st.stamps)).toEqual([]);
    expect(({} as Record<string, unknown>).polluted).toBeUndefined();
  });
});

describe("readBackup", () => {
  it("lit le format actuel", () => {
    const state = emptyState();
    state.stamps[1] = TD;
    state.visits.a["kyoto-nara"] = TD;
    const out = readBackup({ app: EXPORT_APP, format: 2, date: TD, state }, "a", TD)!;
    expect(out.stamps).toEqual({ 1: TD });
    expect(out.visits.a).toEqual({ "kyoto-nara": TD });
  });

  it("refuse ce qui n'est pas une sauvegarde", () => {
    expect(readBackup(null, "a", TD)).toBeNull();
    expect(readBackup("x", "a", TD)).toBeNull();
    expect(readBackup({}, "a", TD)).toBeNull();
    expect(readBackup({ app: "autre", state: {} }, "a", TD)).toBeNull();
    expect(readBackup({ app: EXPORT_APP, state: "x" }, "a", TD)).toBeNull();
  });

  it("lit le format intermédiaire « kv » (clé → [horodatage, valeur])", () => {
    const t = new Date(2026, 5, 10, 12).getTime(); // 10 juin 2026, à midi : même jour dans tous les fuseaux
    const kv = {
      "name.a": [t, "Aya"],
      "day.0": [t, "2026-06-10"],
      "day.1": [t, ""], // jour retiré : ignoré
      "st.0.lec": [t, true],
      "st.0.rev.a": [t, true],
      "st.1.lec": [t, false], // décoché : ignoré
      "qz.0.a": [t, [4, 5]],
      "c.a.hあ": [t, [2, "2026-06-12"]],
      "sc.0": [t, [2, 3]],
      "bidon": "pas un couple",
    };
    const st = readBackup({ kv, dirty: [] }, "a", TD)!;
    expect(st.names.a).toBe("Aya");
    expect(st.stamps).toEqual({ 0: "2026-06-10" });
    expect(st.steps).toEqual({ "0.lec": "2026-06-10", "0.rev.a": "2026-06-10" });
    expect(st.quiz).toEqual({ "0.a": [4, 5] });
    expect(st.cards.a["hあ"]).toEqual([2, "2026-06-12", ""]);
    expect(st.games).toEqual({ 0: [2, 3] });
  });

  it("kv : une remise à zéro ignore ce qui est plus ancien, mais pas les prénoms", () => {
    const kv = {
      reset: [1000, 1000],
      "name.a": [10, "Aya"],
      "day.0": [500, "2026-06-10"], // avant la remise à zéro
      "day.1": [2000, "2026-06-11"], // après
    };
    const st = readBackup({ app: "JapaneseCourses", kv }, "a", TD)!;
    expect(st.names.a).toBe("Aya");
    expect(st.stamps).toEqual({ 1: "2026-06-11" });
  });

  it("lit la toute première version : une seule personne, sans dates", () => {
    const old = {
      names: ["Aya", "Partenaire"],
      done: { "0": true, "1": true, "2": false, "95": true },
      blk: { "0-0": true, "0-1": true, "0-2": false, "0-3": true, "1-9": true },
      cards: { [CARD]: { b: 9, due: "2026-12-20" }, hZZZ: { b: 1, due: "2026-12-20" } },
    };
    const st = readBackup(old, "b", TD)!;
    const hier = "2026-12-07";
    expect(st.names).toEqual({ a: "Aya", b: "" }); // « Partenaire » est le nom par défaut d'alors
    expect(st.stamps).toEqual({ 0: hier, 1: hier });
    expect(st.steps).toEqual({ "0.rev.b": hier, "0.lec": hier, "0.eco": hier }); // 0-0 = rev, 0-1 = lec, 0-3 = eco
    expect(st.cards.b[CARD]).toEqual([6, "2026-12-20", ""]); // boîte plafonnée à 6
    expect(st.cards.b["hZZZ"]).toBeUndefined();
  });
});
