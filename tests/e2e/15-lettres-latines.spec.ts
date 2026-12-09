/* La transcription en lettres latines sous le japonais : présente dans la leçon, le quiz de vocabulaire et la section
   Voyage ; absente là où la lecture est ce qu'il faut trouver (questions de kana) ; masquée par le réglage de l'écran
   « Nous » et, dans une fiche de lieu, par le bouton des furigana. */
import { D, buildQuiz, pV } from "../../src/shared/core.ts";
import { PLACE_BY_ID } from "../../src/shared/places/index.ts";
import { romajiOf, rubyRomaji } from "../../src/shared/romaji.ts";
import { expect, ouvrir, test, toucherPuisVoir } from "./aides.ts";
import { ouvrirEtape } from "./exercices.ts";

/* une tuile de carte transparente : aucune requête vers l'extérieur pendant les tests */
const PIXEL = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==", "base64");
const JOUR = 40;      // « J'aime : すき, きらい » : du japonais dans le titre, neuf mots en kana

test.describe("Lettres latines sous le japonais", () => {
  test("la leçon : sous le titre, dans l'explication, sous chaque mot et chaque exemple", async ({ page }) => {
    const mots = pV(D[JOUR - 1]!.v);
    await ouvrirEtape(page, JOUR, "lec");
    await expect(page.locator("html")).toHaveAttribute("data-ro", "on");
    await expect(page.locator("#fbody .h2 .ro")).toHaveText(["suki", "kirai"]);
    /* dans l'explication, chaque mot surligné porte sa lecture */
    const surlignes = page.locator(".prose .jp");
    await expect(surlignes.first()).toHaveText("すきsuki");
    await expect(surlignes.first().locator(".ro")).toBeVisible();
    /* la page du vocabulaire */
    await toucherPuisVoir(page.getByRole("button", { name: "Suivant" }), async () => { await expect(page.locator("ul.words")).toBeVisible({ timeout: 450 }); });
    await expect(page.locator("ul.words li .w .ro")).toHaveText(mots.map(v => romajiOf(v.jp)!));
    await expect(page.locator("ul.words li").first().locator(".e .ro")).toHaveText("neko ga suki desu.");
  });

  test("le quiz : la lecture sous un mot, jamais sous un kana à reconnaître", async ({ page }) => {
    /* jour 40 : première question « Que veut dire… ? », le mot est montré avec sa lecture */
    const q = buildQuiz(JOUR - 1, 0)[0]!;
    expect(q.kind).toBe("v-fr");
    await ouvrirEtape(page, JOUR, "quiz");
    if (q.type === "mcq") await expect(page.locator(".qp .g .ro")).toHaveText(romajiOf(q.show.jp!)!);
    /* jour 1 : questions de kana, la lecture est la réponse */
    const k = buildQuiz(0, 0)[0]!;
    expect(k.kind).toBe("kana-r");
    await ouvrirEtape(page, 1, "quiz");
    await expect(page.locator(".qp .g")).toBeVisible();
    await expect(page.locator("#fbody .ro")).toHaveCount(0);
  });

  test("le réglage « Lettres latines sous le japonais » les masque partout, et reste après rechargement", async ({ page }) => {
    await ouvrir(page, "/nous");
    const reglage = page.getByRole("group", { name: "Lettres latines sous le japonais" });
    await expect(reglage.getByRole("button", { name: "Oui" })).toHaveAttribute("aria-pressed", "true");
    await reglage.getByRole("button", { name: "Non" }).click();
    await expect(page.locator("html")).toHaveAttribute("data-ro", "off");
    await ouvrirEtape(page, JOUR, "lec");
    await expect(page.locator("html")).toHaveAttribute("data-ro", "off");
    await expect(page.locator("#fbody .h2")).toContainText("すき");
    await expect(page.locator("#fbody .h2 .ro").first()).toBeHidden();
    await expect(page.locator(".prose .jp .ro").first()).toBeHidden();
    /* on les remet */
    await ouvrir(page, "/nous");
    await page.getByRole("group", { name: "Lettres latines sous le japonais" }).getByRole("button", { name: "Oui" }).click();
    await ouvrirEtape(page, JOUR, "lec");
    await expect(page.locator("#fbody .h2 .ro").first()).toBeVisible();
  });

  test("Voyage : le nom du lieu et les textes à lire ; le bouton des furigana les masque avec eux", async ({ page }) => {
    await page.route(/cyberjapandata\.gsi\.go\.jp/, route => route.fulfill({ status: 200, contentType: "image/png", body: PIXEL }));
    const lieu = PLACE_BY_ID["tokyo-sensoji"]!;
    await ouvrir(page, "/voyage/lieu/" + lieu.id);
    const fiche = page.getByRole("dialog", { name: "Fiche : " + lieu.name.fr });
    await expect(fiche).toBeVisible();
    const nom = fiche.getByRole("heading", { level: 1 }).locator(".ro");
    await expect(nom).toHaveText(rubyRomaji(lieu.name.jp));
    await expect(nom).toBeVisible();
    const ligne = lieu.readings[0]!.lines[0]!;
    await expect(fiche.locator(".vy-ln-jp .ro").first()).toHaveText(rubyRomaji(ligne.jp));
    /* sans furigana, pas de lettres latines non plus : on lit seul */
    await fiche.getByRole("button", { name: "Furigana" }).click();
    await expect(nom).toBeHidden();
    await fiche.getByRole("button", { name: "Furigana" }).click();
    await expect(nom).toBeVisible();
  });
});
