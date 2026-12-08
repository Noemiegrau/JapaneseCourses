/* Tests de src/shared/state.ts : étapes, tampons, série, boîtes de Leitner. */
import { describe, expect, it } from "vitest";
import { CARDS, N, addD } from "../../src/shared/core.ts";
import {
  IV, MAXR, answer, cardState, deckIds, deckStats, dueAll, dueList, emptyState, firstOpen, homeDay, nameOf, other,
  quizKey, reviewedToday, slot, stampCount, stepDone, stepKey, streak,
} from "../../src/shared/state.ts";
import type { CardEntry, State } from "../../src/shared/state.ts";

const TD = "2026-12-08";

/** Tamponne les jours 0..n-1 à la date donnée. */
function stamped(n: number, date = TD): State {
  const st = emptyState();
  for (let i = 0; i < n; i++) st.stamps[i] = date;
  return st;
}

describe("profils et noms", () => {
  it("donne l'autre profil", () => {
    expect(other("a")).toBe("b");
    expect(other("b")).toBe("a");
  });

  it("affiche un nom neutre tant qu'aucun prénom n'est enregistré", () => {
    const st = emptyState();
    expect(nameOf(st, "a")).toBe("Personne 1");
    expect(nameOf(st, "b")).toBe("Personne 2");
    st.names.a = "  Aya ";
    expect(nameOf(st, "a")).toBe("Aya");
    st.names.b = "   ";
    expect(nameOf(st, "b")).toBe("Personne 2");
  });
});

describe("étapes", () => {
  it("construit les clés : profil seulement pour les étapes solo", () => {
    expect(stepKey(3, "rev", "a")).toBe("3.rev.a");
    expect(stepKey(3, "quiz", "b")).toBe("3.quiz.b");
    expect(stepKey(3, "lec", "a")).toBe("3.lec");
    expect(stepKey(3, "duo", "b")).toBe("3.duo");
    expect(stepKey(3, "eco", "b")).toBe("3.eco");
    expect(quizKey(12, "b")).toBe("12.b");
  });

  it("une étape non cochée n'est pas faite", () => {
    expect(stepDone(emptyState(), 0, "lec", "a", TD)).toBe(false);
  });

  it("une étape ordinaire reste faite quelle que soit la date de validation", () => {
    const st = emptyState();
    st.steps[stepKey(0, "lec", "a")] = "2026-01-01";
    expect(stepDone(st, 0, "lec", "a", TD)).toBe(true);
    expect(stepDone(st, 0, "lec", "b", TD)).toBe(true); // étape commune
  });

  it("les révisions ne comptent que si faites aujourd'hui", () => {
    const st = emptyState();
    st.steps[stepKey(0, "rev", "a")] = addD(TD, -1);
    expect(stepDone(st, 0, "rev", "a", TD)).toBe(false);
    st.steps[stepKey(0, "rev", "a")] = TD;
    expect(stepDone(st, 0, "rev", "a", TD)).toBe(true);
  });

  it("les révisions d'hier comptent si le jour est tamponné", () => {
    const st = emptyState();
    st.steps[stepKey(0, "rev", "a")] = addD(TD, -3);
    st.stamps[0] = addD(TD, -3);
    expect(stepDone(st, 0, "rev", "a", TD)).toBe(true);
  });

  it("les révisions de chacun sont indépendantes", () => {
    const st = emptyState();
    st.steps[stepKey(0, "rev", "a")] = TD;
    expect(stepDone(st, 0, "rev", "b", TD)).toBe(false);
  });
});

describe("tampons", () => {
  it("compte les tampons et trouve le premier jour ouvert", () => {
    const st = stamped(3);
    expect(stampCount(st)).toBe(3);
    expect(firstOpen(st)).toBe(3);
    expect(firstOpen(emptyState())).toBe(0);
  });

  it("reste sur le dernier jour quand tout est tamponné (jour 89)", () => {
    const st = stamped(N);
    expect(stampCount(st)).toBe(90);
    expect(firstOpen(st)).toBe(89);
  });

  it("l'accueil montre la journée tamponnée aujourd'hui, sinon la première ouverte", () => {
    const st = stamped(2, addD(TD, -1));
    expect(homeDay(st, TD)).toBe(2);
    st.stamps[2] = TD;
    expect(homeDay(st, TD)).toBe(2); // tamponnée aujourd'hui : on y reste
    expect(homeDay(st, addD(TD, 1))).toBe(3);
  });
});

describe("série (streak)", () => {
  it("vaut 0 sans tampon", () => {
    expect(streak(emptyState(), TD)).toBe(0);
  });

  it("compte les jours consécutifs jusqu'à aujourd'hui", () => {
    const st = emptyState();
    st.stamps[0] = addD(TD, -2); st.stamps[1] = addD(TD, -1); st.stamps[2] = TD;
    expect(streak(st, TD)).toBe(3);
  });

  it("n'est pas brisée tant qu'on n'a pas encore tamponné aujourd'hui", () => {
    const st = emptyState();
    st.stamps[0] = addD(TD, -2); st.stamps[1] = addD(TD, -1);
    expect(streak(st, TD)).toBe(2);
  });

  it("retombe à 0 après un jour manqué", () => {
    const st = emptyState();
    st.stamps[0] = addD(TD, -3); st.stamps[1] = addD(TD, -2);
    expect(streak(st, TD)).toBe(0);
  });

  it("s'arrête au premier trou", () => {
    const st = emptyState();
    st.stamps[0] = addD(TD, -5); st.stamps[1] = addD(TD, -4);
    st.stamps[2] = addD(TD, -1); st.stamps[3] = TD;
    expect(streak(st, TD)).toBe(2);
  });

  it("compte une seule fois un jour tamponné deux fois", () => {
    const st = emptyState();
    st.stamps[0] = TD; st.stamps[1] = TD;
    expect(streak(st, TD)).toBe(1);
  });
});

describe("paquet de cartes", () => {
  it("est vide sans tampon, et contient les cartes des jours tamponnés sans doublon", () => {
    expect(deckIds(emptyState())).toEqual([]);
    const ids = deckIds(stamped(3));
    expect(ids.length).toBe(new Set(ids).size);
    const expected = new Set([0, 1, 2].flatMap(i => CARDS[i]!.map(c => c.id)));
    expect(new Set(ids)).toEqual(expected);
  });

  it("une carte jamais révisée est due le lendemain du tampon, en boîte 0", () => {
    const st = stamped(1);
    const id = CARDS[0]![0]!.id;
    expect(cardState(st, "a", id)).toEqual({ b: 0, due: addD(TD, 1), seen: false });
  });

  it("une carte d'un jour non tamponné n'est jamais due (9999-12-31)", () => {
    const id = CARDS[5]![0]!.id;
    expect(cardState(emptyState(), "a", id).due).toBe("9999-12-31");
  });

  it("une carte révisée garde son état propre à chaque profil", () => {
    const st = stamped(1);
    const id = CARDS[0]![0]!.id;
    st.cards.a[id] = [3, "2026-12-12", TD];
    expect(cardState(st, "a", id)).toEqual({ b: 3, due: "2026-12-12", seen: true });
    expect(cardState(st, "b", id).seen).toBe(false);
  });
});

describe("révisions espacées", () => {
  it("espace les révisions : 1, 1, 2, 4, 7, 15, 30 jours", () => {
    expect(IV).toEqual([1, 1, 2, 4, 7, 15, 30]);
    expect(MAXR).toBe(30);
  });

  it("une bonne réponse monte d'une boîte et planifie selon IV", () => {
    const st = stamped(1);
    const id = CARDS[0]![0]!.id;
    expect(answer(st, "a", id, true, TD)).toEqual([1, addD(TD, IV[1]!), TD]);
    st.cards.a[id] = [2, TD, TD];
    expect(answer(st, "a", id, true, TD)).toEqual([3, addD(TD, IV[3]!), TD]);
  });

  it("une carte ratée retombe en boîte 0 et revient demain", () => {
    const st = stamped(1);
    const id = CARDS[0]![0]!.id;
    st.cards.a[id] = [5, TD, TD];
    expect(answer(st, "a", id, false, TD)).toEqual([0, addD(TD, 1), TD]);
  });

  it("ne dépasse jamais la boîte 6 (30 jours)", () => {
    const st = stamped(1);
    const id = CARDS[0]![0]!.id;
    st.cards.a[id] = [6, TD, TD];
    expect(answer(st, "a", id, true, TD)).toEqual([6, addD(TD, 30), TD]);
  });

  it("ne propose que ce dont l'échéance est atteinte, les moins sues d'abord", () => {
    const st = stamped(1, addD(TD, -10));
    const [x, y, z] = CARDS[0]!.map(c => c.id) as [string, string, string];
    st.cards.a[x] = [4, addD(TD, -1), addD(TD, -5)];
    st.cards.a[y] = [1, TD, addD(TD, -5)];
    st.cards.a[z] = [2, addD(TD, 3), addD(TD, -5)]; // pas encore due
    const due = dueList(st, "a", TD);
    expect(due).not.toContain(z);
    expect(due.indexOf(y)).toBeLessThan(due.indexOf(x)); // boîte 1 avant boîte 4
  });

  it("le jour du tampon, rien n'est dû", () => {
    expect(dueList(stamped(1), "a", TD)).toEqual([]);
    expect(dueList(stamped(1), "a", addD(TD, 1)).length).toBe(CARDS[0]!.length);
  });

  it("plafonne à 30 cartes par jour, et compte celles déjà faites aujourd'hui", () => {
    const st = stamped(10, addD(TD, -5)); // beaucoup plus de 30 cartes dues
    expect(dueAll(st, "a", TD).length).toBeGreaterThan(MAXR);
    expect(dueList(st, "a", TD)).toHaveLength(MAXR);
    // 5 cartes déjà révisées aujourd'hui (hors de la liste due, car replanifiées plus tard)
    const done = deckIds(st).slice(0, 5);
    for (const id of done) st.cards.a[id] = [2, addD(TD, 2), TD];
    expect(reviewedToday(st, "a", TD)).toBe(5);
    expect(dueList(st, "a", TD)).toHaveLength(MAXR - 5);
    // quota atteint ou dépassé : plus rien
    for (const id of deckIds(st).slice(0, 40)) st.cards.a[id] = [2, addD(TD, 2), TD];
    expect(dueList(st, "a", TD)).toEqual([]);
  });

  it("le quota d'un profil ne touche pas l'autre", () => {
    const st = stamped(10, addD(TD, -5));
    for (const id of deckIds(st).slice(0, 30)) st.cards.a[id] = [2, addD(TD, 2), TD];
    expect(dueList(st, "a", TD)).toEqual([]);
    expect(dueList(st, "b", TD)).toHaveLength(MAXR);
  });

  it("slot reporte au jour suivant quand le jour visé est plein", () => {
    const st = stamped(10, addD(TD, -5));
    const target = addD(TD, 4);
    expect(slot(st, "a", target)).toBe(target);
    for (const id of deckIds(st).slice(0, MAXR)) st.cards.a[id] = [3, target, TD];
    expect(slot(st, "a", target)).toBe(addD(target, 1));
  });

  it("répartit les réponses : jamais plus de 30 cartes prévues le même jour", () => {
    const st = stamped(10, addD(TD, -20));
    const ids = deckIds(st);
    for (const id of ids) st.cards.a[id] = answer(st, "a", id, true, TD);
    const perDay: Record<string, number> = {};
    for (const id of ids) { const d = st.cards.a[id]![1]; perDay[d] = (perDay[d] || 0) + 1; }
    expect(Math.max(...Object.values(perDay))).toBeLessThanOrEqual(MAXR);
  });

  it("deckStats classe les cartes en neuves, en cours et solides", () => {
    const st = stamped(1, addD(TD, -3));
    const [a, b, c] = CARDS[0]!.map(x => x.id) as [string, string, string];
    st.cards.a[b] = [2, TD, addD(TD, -1)] satisfies CardEntry;
    st.cards.a[c] = [5, addD(TD, 15), addD(TD, -1)];
    const s = deckStats(st, "a", TD);
    expect(s.total).toBe(CARDS[0]!.length);
    expect(s.solid).toBe(1);
    expect(s.learning).toBe(1);
    expect(s.fresh).toBe(s.total - 2);
    expect(s.due).toBeLessThanOrEqual(MAXR);
    expect(s.dueAll).toBeGreaterThanOrEqual(s.due);
    expect(a).toBeTruthy();
  });
});
