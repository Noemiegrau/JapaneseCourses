/* À deux (chrono, tirage au sort, score) et Écoute (lecteur des phrases). */
import { D, drawPools, phrasesOf } from "../../src/shared/core.ts";
import { expect, espionnerSons, ouvrir, test, toucherPuisVoir } from "./aides.ts";
import type { Page } from "./aides.ts";
import { cle, faireDuo, faireEcoute, ouvrirEtape, titre } from "./exercices.ts";

const minuteur = (page: Page) => page.getByRole("dialog", { name: "Chrono" }).getByRole("timer");
const secondesAffichees = async (page: Page): Promise<number> => {
  const [m, s] = (await minuteur(page).innerText()).split(":").map(Number);
  return m! * 60 + s!;
};

test.describe("À deux", () => {
  test("le chrono continue quand on ferme la feuille, se règle et se remet à zéro", async ({ page, api }) => {
    await page.clock.install();
    await ouvrirEtape(page, 1, "duo");
    await expect(titre(page, D[0]!.d.match(/^([^:.]{3,40}?) :/)?.[1] ?? "On parle !")).toBeVisible();
    await expect(page.getByText("Aiko mène le jeu.")).toBeVisible();
    /* le premier jour, pas d'échauffement (il reprend l'activité de la veille de la semaine d'avant) */
    await expect(page.getByText(/Échauffement/)).toHaveCount(0);

    await page.getByRole("button", { name: "Chrono" }).click();
    const feuille = page.getByRole("dialog", { name: "Chrono" });
    await expect(minuteur(page)).toHaveText("2:00");
    await feuille.getByRole("button", { name: "Démarrer" }).click();
    await expect(feuille.getByRole("button", { name: "Pause" })).toBeVisible();

    /* on ferme la feuille, 30 secondes passent, on la rouvre : le chrono a continué */
    await feuille.getByRole("button", { name: "Fermer" }).click();
    await expect(feuille).toBeHidden();
    await page.clock.fastForward(30_000);
    await page.getByRole("button", { name: "Chrono" }).click();
    await expect.poll(() => secondesAffichees(page)).toBeLessThanOrEqual(90);
    expect(await secondesAffichees(page)).toBeGreaterThanOrEqual(85);
    await expect(feuille.getByRole("button", { name: "Pause" })).toBeVisible();

    /* pause : le temps ne s'écoule plus */
    await feuille.getByRole("button", { name: "Pause" }).click();
    const figé = await secondesAffichees(page);
    await page.clock.fastForward(20_000);
    expect(await secondesAffichees(page)).toBe(figé);
    await expect(feuille.getByRole("button", { name: "Reprendre" })).toBeVisible();

    /* « Remettre à zéro », puis une autre durée */
    await feuille.getByRole("button", { name: "Remettre à zéro" }).click();
    await expect(minuteur(page)).toHaveText("2:00");
    await feuille.getByRole("group", { name: "Durée" }).getByRole("button", { name: "5 min" }).click();
    await expect(minuteur(page)).toHaveText("5:00");

    /* jusqu'au bout : « Terminé » */
    await feuille.getByRole("group", { name: "Durée" }).getByRole("button", { name: "1 min" }).click();
    await feuille.getByRole("button", { name: "Démarrer" }).click();
    await page.clock.fastForward(61_000);
    await expect(minuteur(page)).toHaveText("0:00");
    await expect(feuille.getByRole("button", { name: "Terminé" })).toBeDisabled();
    await feuille.getByRole("button", { name: "Fermer" }).click();

    await faireDuo(page);
    await api.attendre(s => !!s.state.steps[cle(1, "duo", "a")], true, "activité à deux validée");
  });

  test("l'échauffement du jour 8 reprend l'activité du jour 1 en trois tours", async ({ page }) => {
    await ouvrirEtape(page, 8, "duo");
    await expect(page.getByText("Échauffement · 5 min")).toBeVisible();
    await expect(page.getByText("Reprenez l'activité du jour 1")).toBeVisible();
    const tours = page.locator("#warm .rounds span");
    await expect(tours).toHaveText(["2:00", "1:30", "1:00"]);
    await expect(page.locator("#warm").getByRole("button", { name: "Tour 1" })).toBeVisible();
    await page.locator("#warm").getByRole("button", { name: "Tour 1" }).click();
    await expect(page.locator("#warm").getByRole("button", { name: "Pause" })).toBeVisible();
    await page.locator("#warm").getByRole("button", { name: "Pause" }).click();
    /* la consigne du jour 1 se déplie */
    await page.getByText("Revoir la consigne du jour 1").click();
    await expect(page.locator("details.more")).toHaveAttribute("open", "");
  });

  test("le tirage au sort ne répète rien avant d'avoir tout vu, et révèle la réponse", async ({ page }) => {
    await ouvrirEtape(page, 1, "duo");
    const mots = drawPools(0).mots;
    await page.getByRole("button", { name: "Tirage" }).click();
    const feuille = page.getByRole("dialog", { name: "Tirage au sort" });
    await expect(feuille.getByRole("group", { name: "Type de tirage" }).getByRole("button", { name: "Mots" })).toHaveAttribute("aria-pressed", "true");
    const tirage = feuille.locator("#drw");
    const vus: string[] = [];
    for (let k = 0; k < mots.length; k++) {
      if (k > 0) await feuille.getByRole("button", { name: "Tirer" }).click();
      const jp = (await tirage.locator(".g").innerText()).trim();
      vus.push(jp);
      const attendu = mots.find(m => m.jp === jp);
      expect(attendu, "mot tiré dans le pool du jour : " + jp).toBeTruthy();
      /* réponse masquée, puis révélée au toucher */
      await expect(tirage.locator(".sub")).toHaveText("Touche pour voir la réponse");
      await tirage.click();
      await expect(tirage.locator(".sub")).toHaveText(attendu!.sub);
    }
    expect(new Set(vus).size).toBe(mots.length);
    /* les kana */
    await feuille.getByRole("group", { name: "Type de tirage" }).getByRole("button", { name: "Kana" }).click();
    const jp = (await tirage.locator(".g").innerText()).trim();
    expect(drawPools(0).kana.map(k => k.jp)).toContain(jp);
    /* le jour 1 n'a ni kanji, ni sens inverse en trop : les types proposés suivent ce qui a été vu */
    await expect(feuille.getByRole("group", { name: "Type de tirage" }).getByRole("button", { name: "Kanji" })).toHaveCount(0);
  });

  test("le tableau de score est enregistré pour le jour", async ({ page, api }) => {
    await ouvrirEtape(page, 1, "duo");
    await page.getByRole("button", { name: "Score" }).click();
    const feuille = page.getByRole("dialog", { name: "Score du jour" });
    const aiko = feuille.locator(".score > div").filter({ hasText: "Aiko" }), ben = feuille.locator(".score > div").filter({ hasText: "Ben" });
    await aiko.getByRole("button", { name: "Ajouter un point" }).click();
    await aiko.getByRole("button", { name: "Ajouter un point" }).click();
    await ben.getByRole("button", { name: "Ajouter un point" }).click();
    await expect(aiko.locator("b")).toHaveText("2");
    await expect(ben.locator("b")).toHaveText("1");
    await api.attendre(s => s.state.games, { 0: [2, 1] }, "score enregistré");
    await ben.getByRole("button", { name: "Retirer un point" }).click();
    await ben.getByRole("button", { name: "Retirer un point" }).click();
    await expect(ben.locator("b")).toHaveText("0");
    await api.attendre(s => s.state.games, { 0: [2, 0] }, "pas de score négatif");

    /* le score survit à la fermeture de la feuille et au rechargement */
    await feuille.getByRole("button", { name: "Fermer" }).click();
    await ouvrir(page, "/jour/1/duo");
    await page.getByRole("button", { name: "Score" }).click();
    await expect(aiko.locator("b")).toHaveText("2");

    await feuille.getByRole("button", { name: "Remettre à zéro" }).click();
    await expect(aiko.locator("b")).toHaveText("0");
    await api.attendre(s => s.state.games, {}, "score remis à zéro");
  });
});

test.describe("Écoute", () => {
  test("le lecteur : lecture, pause, précédent / suivant, et fin de l'étape", async ({ page, api }) => {
    const phrases = phrasesOf(0);
    await ouvrirEtape(page, 1, "eco");
    await expect(page.locator(".ftop .tt b")).toHaveText("Écoute");
    await expect(page.getByText("Écoute active").or(page.getByText("Les sons du jour"))).toBeVisible();
    const lignes = page.locator("ol.phr li");
    await expect(lignes).toHaveCount(phrases.length);
    await expect(lignes.first()).toContainText(phrases[0]!.jp);

    const lecture = page.getByRole("button", { name: "Lecture" });
    await lecture.click();
    await expect(lignes.first()).toHaveClass(/on/);
    await expect(page.getByRole("button", { name: "Pause" })).toBeVisible();
    await page.getByRole("button", { name: "Pause" }).click();
    await expect(page.getByRole("button", { name: "Lecture" })).toBeVisible();

    /* suivant, puis précédent (chacun relance la lecture à partir de cette phrase) */
    await page.getByRole("button", { name: "Suivant" }).click();
    await expect(lignes.nth(1)).toHaveClass(/on/);
    await page.getByRole("button", { name: "Précédent" }).click();
    await expect(lignes.first()).toHaveClass(/on/);
    await page.getByRole("button", { name: "Pause" }).click();
    /* toucher une phrase la joue */
    await lignes.nth(3).click();
    await expect(lignes.nth(3)).toHaveClass(/on/);
    await page.getByRole("button", { name: "Pause" }).click();

    await faireEcoute(page, 1);
    await api.attendre(s => !!s.state.steps[cle(1, "eco", "a")], true, "écoute validée");
  });

  test("la vitesse lente ralentit vraiment le son et se retient", async ({ page }) => {
    const lectures = await espionnerSons(page);
    await ouvrirEtape(page, 1, "eco");
    const vitesse = page.getByRole("group", { name: "Vitesse" });
    await expect(vitesse.getByRole("button", { name: "Normal" })).toHaveAttribute("aria-pressed", "true");
    await vitesse.getByRole("button", { name: "Lent" }).click();
    await expect(vitesse.getByRole("button", { name: "Lent" })).toHaveAttribute("aria-pressed", "true");
    await page.getByRole("button", { name: "Lecture" }).click();
    await expect.poll(async () => (await lectures()).filter(l => /\/audio\/[0-9a-f]{8}\.m4a(\?v=[0-9a-z]+)?$/.test(l.src) || /^blob:/.test(l.src)).map(l => l.rate)).toContain(0.72);
    await page.getByRole("button", { name: "Pause" }).click();
    /* le réglage est commun avec « Nous » et gardé sur l'appareil */
    await ouvrir(page, "/nous");
    await expect(page.getByRole("group", { name: "Vitesse de la voix" }).getByRole("button", { name: "Lente" })).toHaveAttribute("aria-pressed", "true");
    await ouvrir(page, "/jour/1/eco");
    await expect(page.getByRole("group", { name: "Vitesse" }).getByRole("button", { name: "Lent" })).toHaveAttribute("aria-pressed", "true");
  });

  test("le texte se masque (les phrases floutées) et se réaffiche", async ({ page }) => {
    await ouvrirEtape(page, 1, "eco");
    const liste = page.locator("ol.phr");
    const flou = (n: number) => liste.locator("li").nth(n).locator("[lang=ja]").evaluate(e => getComputedStyle(e).filter);
    expect(await flou(2)).toBe("none");
    const bouton = page.getByRole("button", { name: "Cacher le texte" });
    await bouton.click();
    await expect(page.getByRole("button", { name: "Afficher le texte" })).toHaveAttribute("aria-pressed", "true");
    await expect(liste).toHaveClass(/hide/);
    expect(await flou(2)).toContain("blur");
    /* le réglage reste après un rechargement */
    await ouvrir(page, "/jour/1/eco");
    await expect(page.locator("ol.phr")).toHaveClass(/hide/);
    await page.getByRole("button", { name: "Afficher le texte" }).click();
    await expect(page.locator("ol.phr")).not.toHaveClass(/hide/);
    await toucherPuisVoir(page.getByRole("button", { name: "Écoute terminée" }), async () => { await expect(titre(page, "Écoute terminée")).toBeVisible({ timeout: 450 }); });
  });
});
