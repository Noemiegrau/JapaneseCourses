/* Deux appareils (deux contextes de navigateur) : ce que fait l'un apparaît chez l'autre sans recharger. */
import { aujourdhui, expect, ouvrir, suivre, test } from "./aides.ts";
import { faireLecon, tamponnerDepuisLaPage } from "./exercices.ts";

test.describe("Deux appareils", () => {
  test("une étape, un tampon et un prénom passent d'un appareil à l'autre sans recharger", async ({ page, autreAppareil, api }) => {
    const ben = await autreAppareil("b");
    await ouvrir(page, "/");
    await ouvrir(ben, "/");
    await expect(page.getByRole("button", { name: "Qui joue ? Actuellement Aiko" })).toBeVisible();
    await expect(ben.getByRole("button", { name: "Qui joue ? Actuellement Ben" })).toBeVisible();

    /* Aiko fait la leçon sur son appareil : chez Ben, l'étape passe à « faite » toute seule */
    await expect(ben.locator("a.step.m-lec")).not.toHaveClass(/done/);
    await page.locator("ol.steps").getByRole("link", { name: /Leçon/ }).click();
    await faireLecon(page, 1);
    await api.attendre(s => !!s.state.steps["0.lec"], true, "leçon enregistrée");
    await expect(ben.locator("a.step.m-lec")).toHaveClass(/done/);
    await expect(ben.locator("#view")).toContainText("1 / 5");

    /* Ben fait ses révisions (étape personnelle) : chez Aiko, la pastille de Ben s'allume sur l'étape */
    await ben.locator("ol.steps").getByRole("link", { name: /Révisions/ }).click();
    await expect(ben.getByRole("heading", { name: "Pas encore de cartes" })).toBeVisible();
    await api.attendre(s => !!s.state.steps["0.rev.b"], true, "révisions de Ben enregistrées");
    await suivre(page, page.getByRole("button", { name: "Retour au programme" }), /\/$/);
    await expect(page.locator("a.step.m-rev .pd .av.off")).toHaveCount(1);
    await expect(page.locator("a.step.m-rev")).not.toHaveClass(/done/);

    /* Ben tamponne la journée depuis son appareil : Aiko le voit sans toucher à rien */
    await ben.goto("/");
    await tamponnerDepuisLaPage(ben, 1);
    await api.attendre(s => s.state.stamps, { 0: aujourdhui() }, "tampon enregistré");
    await expect(page.locator("#view").getByText("Jour 1 tamponné")).toBeVisible();
    await expect(page.getByRole("button", { name: "Retirer le tampon" })).toBeVisible();

    /* Aiko retire le tampon : c'est Ben qui le voit disparaître */
    await page.getByRole("button", { name: "Retirer le tampon" }).click();
    await page.getByRole("dialog", { name: "Retirer le tampon ?" }).getByRole("button", { name: "Retirer le tampon" }).click();
    await api.attendre(s => s.state.stamps, {}, "tampon retiré");
    await expect(ben.getByRole("button", { name: /Tamponner la journée/ })).toBeVisible();

    /* un prénom changé chez Ben apparaît chez Aiko */
    await ouvrir(page, "/nous");
    await ouvrir(ben, "/nous");
    const champ = ben.getByRole("textbox", { name: "Prénom 2" });
    await champ.fill("Benoît");
    await champ.blur();
    await api.attendre(s => s.state.names, { a: "Aiko", b: "Benoît" }, "prénom enregistré");
    await expect(page.getByRole("textbox", { name: "Prénom 2" })).toHaveValue("Benoît");
    /* et chacun garde sa place : Aiko sur le premier profil, Ben sur le second */
    await expect(page.locator(".pf.me")).toContainText("Sur cet appareil");
    await expect(page.locator(".pf.me input")).toHaveValue("Aiko");
    await expect(ben.locator(".pf.me input")).toHaveValue("Benoît");
  });

  test("deux appareils qui valident la même étape en même temps ne la comptent qu'une fois", async ({ page, autreAppareil, api }) => {
    const avant = new Set((await api.etat()).history.map(e => e.uid));
    const ben = await autreAppareil("a");
    await ouvrir(page, "/jour/1/lec");
    await ouvrir(ben, "/jour/1/lec");
    await Promise.all([faireLecon(page, 1), faireLecon(ben, 1)]);
    await api.attendre(s => Object.keys(s.state.steps), ["0.lec"], "une seule étape");
    /* chaque appareil envoie sa validation : la seconde n'a aucun effet, elle n'apparaît donc pas dans l'historique */
    const etapes = (await api.etat()).history.filter(e => e.type === "step" && !avant.has(e.uid));
    expect(etapes).toHaveLength(1);
  });
});
