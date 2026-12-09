/* La leçon : toutes les pages (point du jour, kana, kanji, mots) et la feuille « Écrire de mémoire » (tracé au doigt). */
import { D, kanjiInfo, kanjiOf, pKana, pV } from "../../src/shared/core.ts";
import { expect, test, toileDessinee, toucherPuisVoir, tracer } from "./aides.ts";
import type { Page } from "./aides.ts";
import { avecLecture, cle, ouvrirEtape, titre } from "./exercices.ts";

const suivant = (page: Page) => page.getByRole("button", { name: "Suivant" });
async function pageSuivante(page: Page, numero: number): Promise<void> {
  await toucherPuisVoir(suivant(page), async () => { await expect(page.locator("#fbar i.on")).toHaveCount(numero, { timeout: 450 }); });
}

/** Parcourt la feuille « Écrire » : trace, efface, montre le modèle, vérifie, passe à la suite jusqu'à « Terminé ». */
async function ecrireTout(page: Page, feuille: ReturnType<Page["getByRole"]>, depart: number, total: number): Promise<void> {
  const toile = feuille.getByLabel("Zone d'écriture");
  for (let k = depart; k < total; k++) {
    await expect(feuille).toHaveAccessibleName(total > 1 ? "Écrire · " + (k + 1) + " / " + total : "Écrire");
    expect(await toileDessinee(toile)).toBe(false);
    await tracer(page, toile);
    await expect.poll(() => toileDessinee(toile)).toBe(true);
    if (k === depart) {
      /* « Effacer » vide la zone ; « Modèle » montre ou cache le modèle en filigrane */
      await feuille.getByRole("button", { name: "Effacer" }).click();
      expect(await toileDessinee(toile)).toBe(false);
      const modele = feuille.getByRole("button", { name: "Modèle" });
      await modele.click();
      await expect(modele).toHaveAttribute("aria-pressed", "true");
      await expect(feuille.locator(".pad")).toHaveClass(/ghost/);
      await modele.click();
      await expect(feuille.locator(".pad")).not.toHaveClass(/ghost/);
      await tracer(page, toile);
      await expect.poll(() => toileDessinee(toile)).toBe(true);
    }
    await feuille.getByRole("button", { name: "Vérifier" }).click();
    await expect(feuille.locator(".pad")).toHaveClass(/check/);
    await feuille.getByRole("button", { name: k < total - 1 ? "Suivant" : "Terminé" }).click();
  }
  await expect(feuille).toBeHidden();
}

test.describe("Leçon", () => {
  test("jour 1 : le point du jour, les kana, les mots, puis la fin de la leçon", async ({ page, api }) => {
    const x = D[0]!, kana = pKana(x.kana), mots = pV(x.v);
    await ouvrirEtape(page, 1, "lec");
    await expect(page.locator("#fbar i")).toHaveCount(3);
    await expect(page.locator(".ftop .tt")).toContainText("Leçon");
    await expect(page.locator(".ftop .tt")).toContainText("Jour 1");

    /* page 1 : le point du jour */
    await expect(page.getByText("Le point du jour")).toBeVisible();
    await expect(page.locator("#fbody .h2").first()).toHaveText(avecLecture(x.t));
    await expect(page.getByText("Aiko est prof du jour.")).toBeVisible();
    await expect(page.getByRole("button", { name: "Page précédente" })).toHaveCount(0);

    /* page 2 : les kana, qu'on touche pour les entendre (ils sont alors marqués) */
    await pageSuivante(page, 2);
    await expect(page.getByText("Hiragana du jour")).toBeVisible();
    const touches = page.locator(".kgrid .kt");
    await expect(touches).toHaveCount(kana.length);
    await touches.first().click();
    await expect(touches.first()).toHaveClass(/heard/);
    await expect(touches.nth(1)).not.toHaveClass(/heard/);
    await expect(page.getByRole("link", { name: /Images pour retenir/ })).toHaveAttribute("href", /tofugu\.com\/japanese\/learn-hiragana/);

    /* la feuille d'écriture de mémoire : un kana après l'autre */
    await page.getByRole("button", { name: "Écrire de mémoire" }).click();
    const feuille = page.getByRole("dialog", { name: /^Écrire/ });
    await expect(feuille).toBeVisible();
    await expect(feuille.locator(".wprompt b")).toHaveText(kana[0]!.r);
    await ecrireTout(page, feuille, 0, kana.length);

    /* « Page précédente » ramène au point du jour, puis on repart */
    await page.getByRole("button", { name: "Page précédente" }).click();
    await expect(page.getByText("Le point du jour")).toBeVisible();
    await pageSuivante(page, 2);

    /* page 3 : les mots */
    await pageSuivante(page, 3);
    await expect(page.getByText("Vocabulaire")).toBeVisible();
    const lignes = page.locator("ul.words li");
    await expect(lignes).toHaveCount(mots.length);
    await expect(lignes.first()).toContainText(mots[0]!.jp);
    await expect(lignes.first()).toContainText(mots[0]!.fr);
    const toutEcouter = page.getByRole("button", { name: "Tout écouter" });
    await toutEcouter.click();
    await expect(page.getByRole("button", { name: "Arrêter" })).toBeVisible();
    await page.getByRole("button", { name: "Arrêter" }).click();
    await expect(toutEcouter).toBeVisible();

    /* dernière page : « Leçon terminée » valide l'étape */
    await toucherPuisVoir(page.getByRole("button", { name: "Leçon terminée" }), async () => { await expect(titre(page, "Leçon terminée")).toBeVisible({ timeout: 450 }); });
    await expect(page.getByText("Place au quiz pour vérifier ce qui est resté.")).toBeVisible();
    await api.attendre(s => !!s.state.steps[cle(1, "lec", "a")], true, "leçon validée");
  });

  test("jour 22 : la page des kanji (lecture, écriture de mémoire d'un kanji)", async ({ page }) => {
    const kj = kanjiOf(21);
    expect(kj.length).toBeGreaterThan(1);
    await ouvrirEtape(page, 22, "lec");
    await expect(page.locator("#fbar i")).toHaveCount(3);
    await pageSuivante(page, 2);
    await expect(page.getByText("Kanji du jour")).toBeVisible();
    await expect(titre(page, kj.length + " nouveaux kanji")).toBeVisible();
    const fiches = page.locator(".kjc");
    await expect(fiches).toHaveCount(kj.length);
    for (let n = 0; n < kj.length; n++) {
      await expect(fiches.nth(n)).toContainText(kj[n]!);
      await expect(fiches.nth(n)).toContainText(kanjiInfo(kj[n]!).fr);
    }
    /* écrire le deuxième kanji : la feuille s'ouvre sur « 2 / n » et le sens est donné en indice */
    await fiches.nth(1).getByRole("button", { name: "Écrire" }).click();
    const feuille = page.getByRole("dialog", { name: /^Écrire/ });
    await expect(feuille).toHaveAccessibleName("Écrire · 2 / " + kj.length);
    await expect(feuille.locator(".wprompt b")).toHaveText(kanjiInfo(kj[1]!).fr);
    await expect(feuille.getByRole("link", { name: /Ordre des traits/ })).toHaveAttribute("href", /jisho\.org\/search\//);
    await ecrireTout(page, feuille, 1, kj.length);
    /* la page suivante : les mots, puis la fin */
    await pageSuivante(page, 3);
    await expect(page.getByText("Vocabulaire")).toBeVisible();
  });

  test("la feuille d'écriture se ferme par la croix et par Échap sans rien casser", async ({ page }) => {
    await ouvrirEtape(page, 1, "lec");
    await pageSuivante(page, 2);
    await page.getByRole("button", { name: "Écrire de mémoire" }).click();
    const feuille = page.getByRole("dialog", { name: /^Écrire/ });
    await tracer(page, feuille.getByLabel("Zone d'écriture"));
    await feuille.getByRole("button", { name: "Fermer" }).click();
    await expect(feuille).toBeHidden();
    await page.getByRole("button", { name: "Écrire de mémoire" }).click();
    await expect(feuille).toBeVisible();
    /* rouverte : la zone est vierge */
    expect(await toileDessinee(feuille.getByLabel("Zone d'écriture"))).toBe(false);
    await page.keyboard.press("Escape");
    await expect(feuille).toBeHidden();
    await expect(page).toHaveURL(/\/jour\/1\/lec$/);
    await expect(page.getByText("Hiragana du jour")).toBeVisible();
  });
});
