/* Historique : annuler, rétablir, « modifiée depuis », remise à zéro puis annulation de la remise à zéro. */
import { CARDS, addD } from "../../src/shared/core.ts";
import { COUPURE_API, annulerParToast, aujourdhui, expect, ouvrir, test, toast } from "./aides.ts";
import type { Action, Page } from "./aides.ts";

const td = aujourdhui();
const ligne = (page: Page, texte: string | RegExp) => page.locator(".hrow").filter({ hasText: texte }).first();
const etapeLecon: Action = { type: "step", day: 0, step: "lec", who: "a", done: true, date: td };

test.describe("Historique", () => {
  test("annuler puis rétablir une action", async ({ page, api }) => {
    await api.envoyer(etapeLecon, { type: "stamp", day: 0, date: td });
    await ouvrir(page, "/historique");
    await expect(page.locator(".sech h2").first()).toHaveText("Aujourd'hui");
    const lecon = ligne(page, "Leçon du jour 1 validée");
    await expect(lecon).toContainText("Aiko");
    await expect(ligne(page, "Journée 1 tamponnée")).toBeVisible();
    /* la leçon est plus ancienne que le tampon, mais rien ne la contredit : elle s'annule */
    await lecon.getByRole("button", { name: "Annuler" }).click();
    await expect(toast(page)).toContainText("Annulé");
    await expect(lecon).toHaveClass(/undone/);
    await api.attendre(s => Object.keys(s.state.steps), [], "étape annulée");
    /* rétablir */
    await lecon.getByRole("button", { name: "Rétablir" }).click();
    await expect(toast(page)).toContainText("Rétabli");
    await expect(lecon).not.toHaveClass(/undone/);
    await api.attendre(s => Object.keys(s.state.steps), ["0.lec"], "étape rétablie");
    await expect(lecon.getByRole("button", { name: "Annuler" })).toBeVisible();
  });

  test("une action contredite par une autre est « modifiée depuis », jusqu'à ce qu'on défasse la seconde", async ({ page, api }) => {
    await api.envoyer(etapeLecon);
    await api.envoyer({ ...etapeLecon, done: false });
    await ouvrir(page, "/historique");
    const validee = ligne(page, "Leçon du jour 1 validée"), decochee = ligne(page, "Étape Leçon du jour 1 décochée");
    await expect(validee).toContainText("modifiée depuis");
    await expect(validee.getByRole("button")).toHaveCount(0);
    await expect(decochee.getByRole("button", { name: "Annuler" })).toBeVisible();
    /* on défait le décochage : la validation redevient annulable */
    await decochee.getByRole("button", { name: "Annuler" }).click();
    await api.attendre(s => Object.keys(s.state.steps), ["0.lec"], "validation de retour");
    await expect(validee.getByRole("button", { name: "Annuler" })).toBeVisible();
    await expect(decochee.getByRole("button", { name: "Rétablir" })).toBeVisible();
  });

  test("annuler une action devenue incompatible affiche « cela a été modifié depuis »", async ({ page, api, surveillance }) => {
    surveillance.toleres.push(...COUPURE_API);
    await api.envoyer(etapeLecon);
    await ouvrir(page, "/historique");
    const validee = ligne(page, "Leçon du jour 1 validée");
    await expect(validee.getByRole("button", { name: "Annuler" })).toBeVisible();
    /* l'écran ne peut plus se mettre à jour (comme un appareil resté en veille) ; l'autre personne décoche l'étape */
    await page.route("**/api/etat", route => route.abort());
    await api.envoyer({ ...etapeLecon, done: false });
    await expect(validee.getByRole("button", { name: "Annuler" })).toBeVisible();
    await validee.getByRole("button", { name: "Annuler" }).click();
    await expect(toast(page)).toContainText("Impossible d'annuler : cela a été modifié depuis.");
    expect(Object.keys((await api.etat()).state.steps)).toEqual([]);
    /* la réponse du serveur remet l'écran à jour : la ligne n'est plus annulable */
    await expect(validee).toContainText("modifiée depuis");
  });

  test("remise à zéro, puis annulation de la remise à zéro (par le toast, puis par l'historique)", async ({ page, api }) => {
    const carte = CARDS[0]![0]!.id;
    await api.envoyer(
      etapeLecon,
      { type: "quiz", day: 0, who: "a", score: 8, total: 10, date: td },
      { type: "stamp", day: 0, date: td },
      { type: "card", who: "a", id: carte, entry: [2, addD(td, 4), td] },
      { type: "game", day: 0, score: [2, 1] },
      { type: "visit", who: "b", place: "kyoto-fushimi-inari", date: td },
    );
    const avant = (await api.etat()).state;
    expect(Object.keys(avant.stamps)).toHaveLength(1);

    await ouvrir(page, "/nous");
    await page.getByRole("button", { name: "Tout remettre à zéro" }).click();
    const feuille = page.getByRole("dialog", { name: "Tout remettre à zéro ?" });
    await expect(feuille).toContainText("Les prénoms sont gardés.");
    /* « Annuler » dans la feuille : rien ne bouge */
    await feuille.getByRole("button", { name: "Annuler" }).click();
    expect((await api.etat()).state).toEqual(avant);
    await page.getByRole("button", { name: "Tout remettre à zéro" }).click();
    await feuille.getByRole("button", { name: "Tout effacer" }).click();
    await expect(toast(page)).toContainText("Progression effacée");
    await api.attendre(s => [s.state.stamps, s.state.steps, s.state.quiz, s.state.cards, s.state.games, s.state.visits, s.state.names],
      [{}, {}, {}, { a: {}, b: {} }, {}, { a: {}, b: {} }, { a: "Aiko", b: "Ben" }], "tout effacé, prénoms gardés");

    /* annulation par le toast : tout revient, à l'identique */
    await annulerParToast(page, "Progression effacée");
    await expect(toast(page)).toContainText("Progression rétablie");
    await api.attendre(s => s.state, avant, "progression revenue");

    /* l'historique montre la remise à zéro comme annulée, avec « Rétablir » */
    await ouvrir(page, "/historique");
    const remise = ligne(page, "Progression remise à zéro");
    await expect(remise).toHaveClass(/undone/);
    await remise.getByRole("button", { name: "Rétablir" }).click();
    await expect(toast(page)).toContainText("Rétabli");
    await api.attendre(s => Object.keys(s.state.stamps).length + Object.keys(s.state.steps).length, 0, "de nouveau à zéro");
    /* et l'autre sens : annuler la remise à zéro depuis l'historique */
    await expect(remise.getByRole("button", { name: "Annuler" })).toBeVisible();
    await remise.getByRole("button", { name: "Annuler" }).click();
    await api.attendre(s => s.state, avant, "progression de nouveau revenue");
  });
});
