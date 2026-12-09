/* Navigation : onglets, bouton Retour du navigateur (ferme une feuille sans quitter l'écran), liens directs, adresses inconnues. */
import { D } from "../../src/shared/core.ts";
import { expect, ouvrir, suivre, test } from "./aides.ts";
import type { Page } from "./aides.ts";
import { avecLecture } from "./exercices.ts";

const onglets = (page: Page) => page.getByRole("navigation", { name: "Navigation principale" });

test.describe("Navigation", () => {
  test("les cinq onglets mènent à leur écran et l'onglet courant est signalé", async ({ page }) => {
    await ouvrir(page, "/");
    const barre = onglets(page);
    await expect(barre.getByRole("link")).toHaveText(["Aujourd'hui", "Parcours", "Cartes", "Voyage", "Nous"]);
    await expect(barre.getByRole("link", { name: "Aujourd'hui" })).toHaveAttribute("aria-current", "page");
    const attendu: [string, RegExp, string][] = [
      ["Parcours", /\/parcours$/, "Parcours"],
      ["Cartes", /\/cartes$/, "Cartes"],
      ["Nous", /\/nous$/, "Nous deux"],
    ];
    for (const [nom, url, titre] of attendu) {
      await barre.getByRole("link", { name: nom }).click();
      await expect(page).toHaveURL(url);
      await expect(page.getByRole("heading", { name: titre, level: 1 })).toBeVisible();
      await expect(barre.getByRole("link", { name: nom })).toHaveAttribute("aria-current", "page");
      await expect(barre.getByRole("link", { name: "Aujourd'hui" })).not.toHaveAttribute("aria-current", "page");
    }
    await barre.getByRole("link", { name: "Aujourd'hui" }).click();
    await expect(page).toHaveURL(/\/$/);
    await expect(page.locator("h1")).toContainText("Jour 1");
    await expect(barre.getByRole("link", { name: "Aujourd'hui" })).toHaveAttribute("aria-current", "page");
  });

  test("le parcours : semaines dépliables, accès à la page d'un jour, onglet « Parcours » gardé allumé", async ({ page }) => {
    await ouvrir(page, "/parcours");
    await expect(page.getByText("0 / 90 jours")).toBeVisible();
    const semaine1 = page.getByRole("button", { name: /^S1\b/ }), semaine2 = page.getByRole("button", { name: /^S2\b/ });
    await expect(semaine1).toHaveAttribute("aria-expanded", "true");
    await expect(semaine2).toHaveAttribute("aria-expanded", "false");
    await semaine2.click();
    await expect(semaine2).toHaveAttribute("aria-expanded", "true");
    await semaine1.click();
    await expect(semaine1).toHaveAttribute("aria-expanded", "false");
    /* un jour de la semaine 2 */
    await page.getByRole("link", { name: "Jour 9 : " + D[8]!.t }).first().click();
    await expect(page).toHaveURL(/\/jour\/9$/);
    await expect(page.locator("h1")).toContainText("Jour 9");
    await expect(page.locator(".ttl")).toHaveText(avecLecture(D[8]!.t));
    await expect(onglets(page).getByRole("link", { name: "Parcours" })).toHaveAttribute("aria-current", "page");
    /* le lien « Parcours » en haut de la page revient à la liste */
    await page.getByRole("link", { name: "Parcours" }).first().click();
    await expect(page).toHaveURL(/\/parcours$/);
  });

  test("le bouton Retour ferme une feuille ouverte sans quitter l'écran", async ({ page }) => {
    /* les onglets remplacent l'écran (pas d'entrée d'historique) : on arrive sur le jour 2 depuis le parcours */
    await ouvrir(page, "/parcours");
    await page.getByRole("link", { name: "Jour 2 : " + D[1]!.t }).first().click();
    await expect(page).toHaveURL(/\/jour\/2$/);

    await page.getByRole("button", { name: /^Qui joue \?/ }).click();
    const feuille = page.getByRole("dialog", { name: "Qui joue ?" });
    await expect(feuille).toBeVisible();
    await page.goBack();
    await expect(feuille).toBeHidden();
    await expect(page).toHaveURL(/\/jour\/2$/);
    await expect(page.locator("h1")).toContainText("Jour 2");

    /* la feuille se rouvre normalement, et la croix la ferme sans laisser d'entrée d'historique en trop */
    await page.getByRole("button", { name: /^Qui joue \?/ }).click();
    await expect(feuille).toBeVisible();
    await feuille.getByRole("button", { name: "Fermer" }).click();
    await expect(feuille).toBeHidden();
    await expect(page).toHaveURL(/\/jour\/2$/);
    /* un nouveau Retour quitte alors l'écran, vers le parcours : il n'est pas absorbé par une entrée fantôme
       (la fermeture par la croix défait son entrée d'historique au tick suivant : on attend qu'elle soit partie) */
    await page.waitForFunction(() => !(history.state && history.state.jpSheet));
    await page.goBack();
    await expect(page).toHaveURL(/\/parcours$/);

    /* même chose pour la feuille « Tout remettre à zéro ? » de l'écran Nous (ouverte par une action, fermée par le fond) */
    await onglets(page).getByRole("link", { name: "Nous" }).click();
    await page.getByRole("button", { name: "Tout remettre à zéro" }).click();
    const remise = page.getByRole("dialog", { name: "Tout remettre à zéro ?" });
    await expect(remise).toBeVisible();
    await page.goBack();
    await expect(remise).toBeHidden();
    await expect(page).toHaveURL(/\/nous$/);
  });

  test("le bouton Retour ferme aussi la feuille du chrono d'une étape", async ({ page }) => {
    await ouvrir(page, "/jour/1");
    await page.getByRole("link", { name: /À deux/ }).click();
    await expect(page).toHaveURL(/\/jour\/1\/duo$/);
    await page.getByRole("button", { name: "Chrono" }).click();
    await expect(page.getByRole("dialog", { name: "Chrono" })).toBeVisible();
    await page.goBack();
    await expect(page.getByRole("dialog", { name: "Chrono" })).toBeHidden();
    await expect(page).toHaveURL(/\/jour\/1\/duo$/);
    /* un second Retour revient à la page du jour */
    await page.goBack();
    await expect(page).toHaveURL(/\/jour\/1$/);
    /* et Échap ferme la feuille sans changer d'écran */
    await page.goForward();
    await page.getByRole("button", { name: "Chrono" }).click();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog", { name: "Chrono" })).toBeHidden();
    await expect(page).toHaveURL(/\/jour\/1\/duo$/);
  });

  test("un lien direct vers une étape l'ouvre ; la croix ramène à la page du jour", async ({ page }) => {
    await page.goto("/jour/5/quiz");
    await expect(page.locator(".flow")).toBeVisible();
    await expect(page.locator(".ftop .tt")).toContainText("Quiz");
    await expect(page.locator(".ftop .tt")).toContainText("Jour 5");
    await expect(page.locator("#frt")).toHaveText("1/10");
    /* les onglets sont masqués pendant un exercice */
    await expect(page.locator("#tabs")).toHaveClass(/off/);
    /* première page de l'appli : la croix n'a pas d'écran précédent, elle va à la page du jour */
    await page.getByRole("button", { name: "Fermer" }).click();
    await expect(page).toHaveURL(/\/jour\/5$/);
    await expect(page.locator("h1")).toContainText("Jour 5");
    await expect(page.locator("#tabs")).not.toHaveClass(/off/);
  });

  test("les adresses inconnues ramènent à l'accueil ou à la page du jour", async ({ page }) => {
    for (const adresse of ["/n-importe-quoi", "/jour/0", "/jour/91", "/jour/abc", "/jour/3/inconnue/encore"]) {
      await page.goto(adresse);
      await expect(page.locator("#view .boot")).toHaveCount(0);
      await expect(page, adresse).toHaveURL(/\/$/);
      await expect(page.locator("h1")).toContainText("Jour 1");
    }
    /* étape inconnue : on garde le jour */
    await page.goto("/jour/3/inconnue");
    await expect(page).toHaveURL(/\/jour\/3$/);
    await expect(page.locator("h1")).toContainText("Jour 3");
    /* anciennes adresses « #/jour/4 » */
    await page.goto("/#/jour/4");
    await expect(page).toHaveURL(/\/jour\/4$/);
    await expect(page.locator("h1")).toContainText("Jour 4");
    /* sans passer par un rechargement : l'adresse est aussi corrigée à l'intérieur de l'appli */
    await ouvrir(page, "/cartes");
    await suivre(page, onglets(page).getByRole("link", { name: "Nous" }), /\/nous$/);
  });

  test("les cartes d'un paquet vide, le parcours et l'historique s'ouvrent sans progression", async ({ page }) => {
    await ouvrir(page, "/cartes");
    await expect(page.getByText("Pas encore de cartes")).toBeVisible();
    await ouvrir(page, "/libre");
    await expect(page.getByRole("heading", { name: "Pas encore de cartes" })).toBeVisible();
    await ouvrir(page, "/methode");
    await expect(page.getByRole("heading", { name: "La méthode", level: 1 })).toBeVisible();
  });
});
