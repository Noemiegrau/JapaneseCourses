/* Une journée complète : les cinq étapes l'une après l'autre jusqu'au tampon, annulation par le toast, retrait du tampon. */
import { annulerParToast, aujourdhui, expect, ouvrir, suivre, test, toast, toucherPuisVoir } from "./aides.ts";
import { cle, faireDuo, faireEcoute, faireLecon, faireQuiz, ouvrirEtape, titre } from "./exercices.ts";

test.describe("Journée complète", () => {
  test("les cinq étapes du jour 1 jusqu'au tampon", async ({ page, api }) => {
    await ouvrir(page, "/");
    await expect(page.locator("h1")).toContainText("Jour 1");
    const programme = page.locator("ol.steps");
    await expect(programme.getByRole("link")).toHaveCount(5);
    await expect(page.getByText("0 / 5")).toBeVisible();
    await expect(page.getByText("Premières cartes après le 1er tampon")).toBeVisible();

    /* 1. Révisions : le paquet est vide le premier jour, l'étape se valide d'elle-même */
    await programme.getByRole("link", { name: /Révisions/ }).click();
    await expect(page).toHaveURL(/\/jour\/1\/rev$/);
    await expect(titre(page, "Pas encore de cartes")).toBeVisible();
    await expect(toast(page)).toContainText("Révisions : étape validée");
    await api.attendre(s => Object.keys(s.state.steps), [cle(1, "rev", "a")], "révisions enregistrées");

    /* 2. Leçon */
    await suivre(page, page.getByRole("link", { name: /Suivant : Leçon/ }), /\/jour\/1\/lec$/);
    await faireLecon(page, 1);
    await expect(toast(page)).toContainText("Leçon : étape validée");
    await api.attendre(s => s.state.steps[cle(1, "lec", "a")] ? "faite" : "non", "faite");

    /* 3. Quiz : une erreur volontaire */
    await suivre(page, page.getByRole("link", { name: /Suivant : Quiz/ }), /\/jour\/1\/quiz$/);
    const quiz = await faireQuiz(page, 1, { fautes: [2] });
    expect(quiz).toEqual({ score: 9, total: 10 });
    await expect(titre(page, "Bien joué !")).toBeVisible();
    await expect(page.getByText("9 bonnes réponses sur 10.")).toBeVisible();
    await expect(toast(page)).toContainText("Quiz : 9 / 10 enregistré");
    await api.attendre(s => s.state.quiz["0.a"], [9, 10], "score du quiz enregistré");

    /* 4. À deux */
    await suivre(page, page.getByRole("link", { name: /Suivant : À deux/ }), /\/jour\/1\/duo$/);
    await faireDuo(page);

    /* 5. Écoute, puis tampon */
    await suivre(page, page.getByRole("link", { name: /Suivant : Écoute/ }), /\/jour\/1\/eco$/);
    await faireEcoute(page, 1);
    const tamponner = page.getByRole("button", { name: /Tamponner la journée/ });
    await toucherPuisVoir(tamponner, async () => { await expect(page.getByRole("dialog", { name: "Jour 1 tamponné" })).toBeVisible({ timeout: 600 }); });
    const fx = page.getByRole("dialog", { name: "Jour 1 tamponné" });
    await expect(fx.getByRole("heading", { name: "Jour 1 tamponné !" })).toBeVisible();
    await expect(fx).toContainText("rejoignent vos révisions");

    const etat = (await api.etat()).state;
    expect(Object.keys(etat.steps).sort()).toEqual(["0.duo", "0.eco", "0.lec", "0.quiz.a", "0.rev.a"]);
    expect(etat.stamps).toEqual({ 0: aujourdhui() });

    await fx.getByRole("button", { name: "Continuer" }).click();
    await expect(page).toHaveURL(/\/$/);
    await expect(page.locator("#view").getByText("Jour 1 tamponné")).toBeVisible();
    await expect(page.locator("#view").getByText("5 / 5")).toBeVisible();
    await expect(page.getByRole("button", { name: "Retirer le tampon" })).toBeVisible();
    /* les cartes du jour sont maintenant dans le paquet : elles seront à revoir dès demain */
    await ouvrir(page, "/cartes");
    await expect(page.getByText("dans le paquet de Aiko")).toBeVisible();
  });

  test("annuler une étape par le toast « Annuler »", async ({ page, api }) => {
    await ouvrirEtape(page, 1, "lec");
    await faireLecon(page, 1);
    await api.attendre(s => !!s.state.steps[cle(1, "lec", "a")], true, "leçon enregistrée");
    await annulerParToast(page, "Leçon : étape validée");
    await expect(toast(page)).toContainText("Annulé");
    await api.attendre(s => !!s.state.steps[cle(1, "lec", "a")], false, "leçon annulée");
    /* le programme du jour ne la montre plus comme faite */
    await suivre(page, page.getByRole("button", { name: "Retour au programme" }), /\/$/);
    await expect(page.locator("a.step.m-lec")).not.toHaveClass(/done/);
    await expect(page.getByText("0 / 5")).toBeVisible();
  });

  test("tamponner avec des étapes en retard, puis retirer le tampon", async ({ page, api }) => {
    await ouvrir(page, "/");
    await page.getByRole("button", { name: /Tamponner la journée/ }).click();
    const feuille = page.getByRole("dialog", { name: "Tamponner quand même ?" });
    await expect(feuille).toContainText("Il reste 5 étapes : Révisions, Leçon, Quiz, À deux, Écoute.");
    /* « Continuer le programme » referme sans rien tamponner */
    await feuille.getByRole("button", { name: "Continuer le programme" }).click();
    await expect(feuille).toBeHidden();
    expect((await api.etat()).state.stamps).toEqual({});

    await page.getByRole("button", { name: /Tamponner la journée/ }).click();
    await feuille.getByRole("button", { name: "Tamponner la journée" }).click();
    const fx = page.getByRole("dialog", { name: "Jour 1 tamponné" });
    await expect(fx).toBeVisible();
    await api.attendre(s => s.state.stamps, { 0: aujourdhui() }, "tampon enregistré");
    await fx.getByRole("button", { name: "Continuer" }).click();
    await expect(page.locator("#view").getByText("Jour 1 tamponné")).toBeVisible();
    await expect(page.getByRole("link", { name: /Prendre de l'avance : jour 2/ })).toBeVisible();

    /* retirer le tampon : confirmation, puis le tampon disparaît de l'écran et du serveur */
    await page.getByRole("button", { name: "Retirer le tampon" }).click();
    const confirmer = page.getByRole("dialog", { name: "Retirer le tampon ?" });
    await expect(confirmer).toContainText("Les cartes du jour 1 sortiront de vos révisions.");
    await confirmer.getByRole("button", { name: "Annuler" }).click();
    expect((await api.etat()).state.stamps).toEqual({ 0: aujourdhui() });
    await page.getByRole("button", { name: "Retirer le tampon" }).click();
    await confirmer.getByRole("button", { name: "Retirer le tampon" }).click();
    await expect(toast(page)).toContainText("Tampon du jour 1 retiré");
    await api.attendre(s => s.state.stamps, {}, "tampon retiré");
    await expect(page.getByRole("button", { name: /Tamponner la journée/ })).toBeVisible();

    /* le toast permet de remettre le tampon */
    await annulerParToast(page, "Tampon du jour 1 retiré");
    await expect(toast(page)).toContainText("Tampon remis");
    await api.attendre(s => s.state.stamps, { 0: aujourdhui() }, "tampon remis");
    await expect(page.locator("#view").getByText("Jour 1 tamponné")).toBeVisible();
  });
});
