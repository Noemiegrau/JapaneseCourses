/* Les 90 jours : la page de chaque jour et sa leçon (toutes les pages) s'ouvrent sans erreur de console ni requête en échec.
   Pour aller vite, on ne recharge pas la page : l'adresse change dans l'appli (history + popstate, comme le bouton Retour). */
import { D, N, kanjiOf, pKana, pV } from "../../src/shared/core.ts";
import { expect, ouvrir, test } from "./aides.ts";
import type { Page } from "./aides.ts";
import { avecLecture, pagesDeLecon } from "./exercices.ts";

async function aller(page: Page, adresse: string): Promise<void> {
  await page.evaluate(a => {
    history.pushState(null, "", a);
    window.dispatchEvent(new PopStateEvent("popstate", { state: null }));
  }, adresse);
  await expect(page).toHaveURL(new RegExp(adresse.replace(/\//g, "\\/") + "$"));
}

test.describe("Les 90 jours", () => {
  test.setTimeout(240_000);

  test("la page de chaque jour s'ouvre avec son titre et ses cinq étapes", async ({ page }) => {
    await ouvrir(page, "/jour/1");
    for (let n = 1; n <= N; n++) {
      if (n > 1) await aller(page, "/jour/" + n);
      await expect(page.locator("h1")).toContainText("Jour " + n + "/ 90");
      await expect(page.locator(".ttl")).toHaveText(avecLecture(D[n - 1]!.t));
      await expect(page.locator("ol.steps > li")).toHaveCount(5);
      await expect(page.locator(".eyebrow").last()).toContainText("Semaine " + (Math.floor((n - 1) / 7) + 1));
      await expect(page.locator("#view .stampbox")).toBeVisible();
    }
  });

  test("la leçon de chaque jour s'ouvre et se feuillette jusqu'à la dernière page", async ({ page }) => {
    await ouvrir(page, "/jour/1/lec");
    for (let n = 1; n <= N; n++) {
      if (n > 1) await aller(page, "/jour/" + n + "/lec");
      const pages = pagesDeLecon(n), x = D[n - 1]!;
      /* les pages annoncées correspondent au contenu du jour */
      expect(pages, "jour " + n).toBe(1 + Number(pKana(x.kana).length > 0) + Number(kanjiOf(n - 1).length > 0) + Number(pV(x.v).length > 0));
      await expect(page.locator("#fbar i")).toHaveCount(pages);
      await expect(page.locator(".ftop .tt")).toContainText("Jour " + n);
      await expect(page.locator("#fbody .h2").first()).toHaveText(avecLecture(x.t));
      for (let p = 1; p < pages; p++) {
        await page.keyboard.press("ArrowRight");
        await expect(page.locator("#fbar i.on")).toHaveCount(p + 1);
        await expect(page.locator("#fbody .qq")).toBeVisible();
      }
      await expect(page.getByRole("button", { name: "Leçon terminée" })).toBeVisible();
    }
  });
});
