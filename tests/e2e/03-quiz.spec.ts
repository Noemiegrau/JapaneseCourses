/* Le quiz : les quatre types de questions, le score enregistré, « Refaire le quiz », le duel entre les deux profils. */
import { expect, test } from "./aides.ts";
import { cle, faireQuiz, jourQuizComplet, ouvrirEtape, titre } from "./exercices.ts";

test.describe("Quiz", () => {
  test("les quatre types de questions, le score et « Refaire le quiz » (le meilleur score est gardé)", async ({ page, api }) => {
    const jour = jourQuizComplet();
    await ouvrirEtape(page, jour, "quiz");

    /* première tentative : quelques erreurs, dont une sur chaque type possible */
    const types = new Set<string>();
    const r1 = await faireQuiz(page, jour, { fautes: [1, 4, 8], types });
    expect([...types].sort()).toEqual(["mcq", "order", "pairs", "write"]);
    expect(r1.score).toBeLessThan(r1.total);
    await expect(titre(page, r1.score >= 7 ? "Bien joué !" : "Quiz terminé")).toBeVisible();
    await expect(page.getByText(r1.score + " bonnes réponses sur 10.")).toBeVisible();
    await api.attendre(s => s.state.quiz[(jour - 1) + ".a"], [r1.score, 10], "score enregistré");
    await api.attendre(s => !!s.state.steps[cle(jour, "quiz", "a")], true, "étape validée");
    /* le duel : mon score, et « pas encore » pour l'autre */
    const duel = page.locator(".duel");
    await expect(duel).toContainText(r1.score + " / 10");
    await expect(duel).toContainText("pas encore");

    /* « Refaire le quiz » : autres questions, tout juste cette fois */
    await page.getByRole("button", { name: "Refaire le quiz" }).click();
    await expect(page.locator("#frt")).toHaveText("1/10");
    const r2 = await faireQuiz(page, jour, { tentative: 1 });
    expect(r2.score).toBe(10);
    await expect(titre(page, "Sans faute !")).toBeVisible();
    await api.attendre(s => s.state.quiz[(jour - 1) + ".a"], [10, 10], "meilleur score enregistré");

    /* une troisième tentative moins bonne ne baisse pas le score gardé */
    await page.getByRole("button", { name: "Refaire le quiz" }).click();
    const r3 = await faireQuiz(page, jour, { tentative: 2, fautes: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9] });
    expect(r3.score).toBe(0);
    await expect(titre(page, "Quiz terminé")).toBeVisible();
    await expect(page.getByText("0 bonne réponse sur 10.")).toBeVisible();
    expect((await api.etat()).state.quiz[(jour - 1) + ".a"]).toEqual([10, 10]);
  });

  test("le duel : chacun fait le quiz à son tour et voit le score de l'autre", async ({ page, api }) => {
    await ouvrirEtape(page, 1, "quiz");
    const a = await faireQuiz(page, 1, { fautes: [0, 3, 5] });
    await api.attendre(s => s.state.quiz["0.a"], [a.score, 10]);
    const main = page.getByRole("button", { name: "Au tour de Ben" });
    await expect(main).toBeVisible();
    await main.click();
    await expect(page.locator("#toast")).toContainText("Au tour de Ben");

    /* la même série de questions repart de zéro pour Ben */
    await expect(page.locator("#frt")).toHaveText("1/10");
    const b = await faireQuiz(page, 1, { fautes: [7] });
    await api.attendre(s => s.state.quiz["0.b"], [b.score, 10]);
    const duel = page.locator(".duel");
    await expect(duel).toContainText(a.score + " / 10");
    await expect(duel).toContainText(b.score + " / 10");
    await expect(page.getByText("Aiko l'a fait aussi")).toBeVisible();
    const etat = (await api.etat()).state;
    expect(etat.quiz).toEqual({ "0.a": [a.score, 10], "0.b": [b.score, 10] });
    expect(Object.keys(etat.steps).sort()).toEqual(["0.quiz.a", "0.quiz.b"]);
  });
});
