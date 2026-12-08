/* Le son : toucher un mot japonais fait jouer le son enregistré /audio/<id>.m4a (l'identifiant se déduit du texte).
   Certains sons sont chargés d'avance dès que l'écran s'affiche (kana, mots d'une leçon…) : la requête a alors eu lieu
   avant le toucher. On vérifie donc deux choses : la requête vers le bon fichier a bien eu lieu (et il existe), et le
   toucher lance une lecture. */
import { D, audioId, kanjiOf, pKana, pV, sayKey } from "../../src/shared/core.ts";
import { aujourdhui, espionnerSons, expect, ouvrir, test } from "./aides.ts";
import type { Locator, Page } from "./aides.ts";
import { ouvrirEtape } from "./exercices.ts";

interface Sons { demandes: Map<string, number>; lectures: () => Promise<number> }
/** À appeler avant d'ouvrir la page : note les requêtes vers /audio et les lectures lancées. */
async function surveillerSons(page: Page): Promise<Sons> {
  const lire = await espionnerSons(page);
  const demandes = new Map<string, number>();
  page.on("response", r => {
    const p = new URL(r.url()).pathname;
    if (/^\/audio\/[0-9a-f]{8}\.m4a$/.test(p)) demandes.set(p, r.status());
  });
  return { demandes, lectures: async () => (await lire()).filter(l => !/^data:/.test(l.src)).length };
}

/** Touche un élément (ou son ancêtre portant data-say). `attendu` : texte à prononcer, s'il ne se lit pas dans la page. */
async function toucherEtEntendre(son: Sons, cible: Locator, attendu?: string): Promise<void> {
  const cle = attendu ?? await cible.evaluate(el => el.closest("[data-say]")?.getAttribute("data-say") ?? "");
  expect(cle, "l'élément touché porte un texte à prononcer").not.toBe("");
  const fichier = "/audio/" + audioId(cle) + ".m4a";
  const avant = await son.lectures();
  await cible.click();
  await expect.poll(() => son.lectures(), { message: "une lecture démarre au toucher de « " + cle + " »" }).toBeGreaterThan(avant);
  await expect.poll(() => son.demandes.get(fichier), { message: "le son " + fichier + " (" + cle + ") est demandé au serveur et existe" }).toBeLessThan(400);
}

test.describe("Son", () => {
  test("un kana, un mot et une phrase d'exemple se prononcent depuis la leçon du jour 1", async ({ page }) => {
    const x = D[0]!, kana = pKana(x.kana), mots = pV(x.v);
    const son = await surveillerSons(page);
    await ouvrirEtape(page, 1, "lec");

    /* les kana */
    await page.keyboard.press("ArrowRight");
    await expect(page.locator("#fbar i.on")).toHaveCount(2);
    await toucherEtEntendre(son, page.locator(".kgrid .kt").first(), sayKey(kana[0]!.jp)!);
    await expect(page.locator(".kgrid .kt").first()).toHaveClass(/heard/);
    await toucherEtEntendre(son, page.locator(".kgrid .kt").nth(3), sayKey(kana[3]!.jp)!);

    /* les mots, puis la phrase d'exemple d'un mot (les raccourcis clavier ignorent un bouton qui a le focus) */
    await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
    await page.keyboard.press("ArrowRight");
    await expect(page.locator("#fbar i.on")).toHaveCount(3);
    await toucherEtEntendre(son, page.locator("ul.words li .w").nth(1), sayKey(mots[1]!.jp)!);
    const exemple = page.locator("ul.words li .e").first();
    if (await exemple.count()) await toucherEtEntendre(son, exemple.locator("[lang=ja]"));
  });

  test("un mot surligné du « point du jour » (entre 「」) se prononce au toucher", async ({ page }) => {
    const jour = D.findIndex(d => /「[^」]+」/.test(d.n)) + 1;
    expect(jour).toBeGreaterThan(0);
    const son = await surveillerSons(page);
    await ouvrirEtape(page, jour, "lec");
    const surligne = page.locator(".prose .jp").first();
    await expect(surligne).toBeVisible();
    await toucherEtEntendre(son, surligne);
    /* au clavier aussi : Entrée sur un mot qui a le focus */
    await surligne.focus();
    const avant = await son.lectures();
    await page.keyboard.press("Enter");
    await expect.poll(() => son.lectures()).toBeGreaterThan(avant);
  });

  test("un kanji se prononce depuis sa fiche", async ({ page }) => {
    const kj = kanjiOf(21);
    const son = await surveillerSons(page);
    await ouvrirEtape(page, 22, "lec");
    await page.keyboard.press("ArrowRight");
    await expect(page.locator("#fbar i.on")).toHaveCount(2);
    await toucherEtEntendre(son, page.getByRole("button", { name: "Écouter " + kj[0] }));
  });

  test("« Tester le son » de l'écran Nous joue « こんにちは »", async ({ page }) => {
    const son = await surveillerSons(page);
    await ouvrir(page, "/nous");
    await toucherEtEntendre(son, page.getByRole("button", { name: /Tester le son/ }), "こんにちは");
    await expect(page.getByText(/\d+ sons enregistrés/)).toBeVisible();
  });

  test("les cartes de la bibliothèque et les révisions font entendre le mot", async ({ page, api }) => {
    await api.envoyer({ type: "stamp", day: 0, date: aujourdhui() });
    const son = await surveillerSons(page);
    await ouvrir(page, "/cartes");
    await page.getByRole("button", { name: /^Mots · \d+/ }).click();
    const ligne = page.locator(".lib .lrow").first();
    await expect(ligne).toBeVisible();
    await toucherEtEntendre(son, ligne);

    /* révision libre : retourner la carte joue la réponse ; le haut-parleur la rejoue */
    await ouvrir(page, "/libre");
    await page.locator(".fc").click();
    await expect(page.locator(".fc.flip")).toBeVisible();
    const haut = page.getByRole("button", { name: "Écouter" });
    const cle = await haut.getAttribute("data-say");
    await expect.poll(() => son.demandes.get("/audio/" + audioId(cle!) + ".m4a")).toBeLessThan(400);
    await toucherEtEntendre(son, haut);
  });

  test("un exercice du quiz joue le son de la réponse choisie", async ({ page }) => {
    const son = await surveillerSons(page);
    await ouvrirEtape(page, 1, "quiz");
    const qcm = page.locator(".opts .opt").first();
    await expect(qcm).toBeVisible();
    const avant = await son.lectures();
    await qcm.click();
    await expect.poll(() => son.lectures()).toBeGreaterThan(avant);
    await expect.poll(() => [...son.demandes.values()].some(s => s < 400)).toBe(true);
  });
});
