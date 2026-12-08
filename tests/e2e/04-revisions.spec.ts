/* Révisions espacées : les cartes d'un jour tamponné sont à revoir à partir du lendemain (le jour change à 4 h).
   On pose le tampon avec l'horloge réelle, puis on avance l'horloge du navigateur au lendemain (page.clock). */
import { CARDS } from "../../src/shared/core.ts";
import { aujourdhui, demain, expect, midi, ouvrir, suivre, test, toast, toucherPuisVoir } from "./aides.ts";
import type { Page, Snapshot } from "./aides.ts";
import { tamponnerDepuisLaPage, titre } from "./exercices.ts";

const NB = CARDS[0]!.length;
const cartesDeA = (s: Snapshot) => s.state.cards.a;

/** Tamponne le jour 1 puis fait passer le navigateur au lendemain à midi. */
async function passerAuLendemain(page: Page): Promise<void> {
  await ouvrir(page, "/");
  await tamponnerDepuisLaPage(page, 1);
  await page.clock.install({ time: midi(demain()) });
  await ouvrir(page, "/cartes");
}
const voirLaReponse = async (page: Page) => {
  await toucherPuisVoir(page.getByRole("button", { name: "Voir la réponse" }), async () => { await expect(page.locator(".fc.flip")).toBeVisible({ timeout: 450 }); });
};
/** Répond à la carte affichée. */
async function repondre(page: Page, bouton: "À revoir" | "Je savais"): Promise<void> {
  await voirLaReponse(page);
  const compteur = page.locator("#frt");
  const avant = await compteur.textContent();
  await toucherPuisVoir(page.getByRole("button", { name: bouton }), async () => { await expect(compteur).not.toHaveText(avant ?? "", { timeout: 450 }); });
}

test.describe("Révisions", () => {
  test("avant le lendemain rien n'est à revoir ; le lendemain les cartes du jour 1 arrivent", async ({ page, api }) => {
    expect(NB).toBeGreaterThan(5);
    await ouvrir(page, "/");
    await tamponnerDepuisLaPage(page, 1);
    await api.attendre(s => s.state.stamps, { 0: aujourdhui() });

    /* le jour même : les cartes sont dans le paquet mais pas à revoir */
    await ouvrir(page, "/cartes");
    await expect(page.locator(".tiles .tl").first()).toContainText("0");
    await expect(page.getByRole("link", { name: /Réviser maintenant/ })).toHaveCount(0);
    await expect(page.locator(".tiles")).toContainText(NB + "dans le paquet de Aiko");

    /* le navigateur passe au lendemain à midi */
    await page.clock.install({ time: midi(demain()) });
    await ouvrir(page, "/cartes");
    await expect(page.getByRole("link", { name: "Réviser maintenant · " + NB })).toBeVisible();
    await expect(page.locator(".tiles .tl").first()).toContainText(NB + "à revoir aujourd'hui");
    await expect(page.getByLabel(NB + " cartes à revoir")).toBeVisible();
    /* et le programme du jour 2 annonce les révisions à faire */
    await ouvrir(page, "/");
    await expect(page.locator("h1")).toContainText("Jour 2");
    await expect(page.getByText(NB + " cartes à revoir").first()).toBeVisible();
  });

  test("« À revoir », « Je savais », annuler la dernière réponse, puis la séance se termine", async ({ page, api }) => {
    await passerAuLendemain(page);
    const lendemain = demain();
    await page.getByRole("link", { name: /Réviser maintenant/ }).click();
    await expect(page).toHaveURL(/\/jour\/2\/rev$/);
    await expect(page.locator("#frt")).toHaveText("1/" + NB);
    await expect(page.locator(".fc")).toHaveAccessibleName("Carte : touche pour voir la réponse");

    /* le sens des cartes se change à l'écran (japonais → français, ou l'inverse) */
    const sens = page.getByRole("group", { name: "Sens des cartes" });
    await expect(sens.getByRole("button", { name: "日本語 → français" })).toHaveAttribute("aria-pressed", "true");
    await sens.getByRole("button", { name: "français → 日本語" }).click();
    await expect(sens.getByRole("button", { name: "français → 日本語" })).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator(".recto .g.fr")).toHaveCount(1);
    await sens.getByRole("button", { name: "日本語 → français" }).click();
    await expect(page.locator(".recto .g.fr")).toHaveCount(0);

    /* première carte : « À revoir » → boîte 0, de nouveau demain ; elle revient en fin de séance */
    await voirLaReponse(page);
    await expect(page.locator(".fc")).toHaveAccessibleName("Réponse");
    await repondre(page, "À revoir");
    await expect(page.locator("#frt")).toHaveText("2/" + (NB + 1));
    let cartes = cartesDeA(await api.etat());
    expect(Object.values(cartes)).toEqual([[0, "" + demainPlus(1), lendemain]]);
    const idRate = Object.keys(cartes)[0]!;

    /* deuxième carte : « Je savais » → boîte 1 */
    await repondre(page, "Je savais");
    await expect(page.locator("#frt")).toHaveText("3/" + (NB + 1));
    cartes = cartesDeA(await api.etat());
    expect(Object.keys(cartes)).toHaveLength(2);
    const idBonne = Object.keys(cartes).find(k => k !== idRate)!;
    expect(cartes[idBonne]![0]).toBe(1);
    expect(cartes[idBonne]![2]).toBe(lendemain);

    /* « Annuler la dernière réponse » : la carte revient à sa place, la réponse disparaît du serveur */
    await page.getByRole("button", { name: "Annuler la dernière réponse" }).click();
    await expect(toast(page)).toContainText("Réponse annulée");
    await expect(page.locator("#frt")).toHaveText("2/" + (NB + 1));
    await api.attendre(s => Object.keys(cartesDeA(s)), [idRate], "dernière réponse annulée");
    await expect(page.getByRole("button", { name: "Annuler la dernière réponse" })).toHaveCount(0);

    /* on termine : tout « Je savais » ; la carte ratée est reposée en fin de séance */
    for (let k = 2; k <= NB + 1; k++) await repondre(page, "Je savais");
    await expect(titre(page, "Révisions terminées")).toBeVisible();
    await expect(page.getByText((NB - 1) + " sur " + NB + " du premier coup. Les autres reviennent demain.")).toBeVisible();
    cartes = cartesDeA(await api.etat());
    expect(Object.keys(cartes)).toHaveLength(NB);
    for (const [id, e] of Object.entries(cartes)) {
      expect(e[0], "boîte de " + id).toBe(1);
      expect(e[1]).toBe("" + demainPlus(1));
      expect(e[2]).toBe(lendemain);
    }
    /* l'étape « Révisions » du jour 2 est validée, avec la date du lendemain */
    expect((await api.etat()).state.steps["1.rev.a"]).toBe(lendemain);
    /* plus rien à revoir */
    await ouvrir(page, "/cartes");
    await expect(page.getByRole("link", { name: /Réviser maintenant/ })).toHaveCount(0);
    await expect(page.locator(".tiles .tl").first()).toContainText("0");
  });

  test("la révision libre n'enregistre rien", async ({ page, api }) => {
    await passerAuLendemain(page);
    const avant = JSON.stringify((await api.etat()).state);
    await page.getByRole("link", { name: /Révision libre/ }).click();
    await expect(page).toHaveURL(/\/libre$/);
    await expect(page.locator(".ftop")).toContainText("Révision libre");
    await expect(page.locator(".ftop")).toContainText("Sans effet sur le calendrier");
    const n = Math.min(20, NB);
    await expect(page.locator("#frt")).toHaveText("1/" + n);
    /* deux cartes à revoir (elles reviennent en fin de séance), puis « Je savais » jusqu'à la fin */
    await repondre(page, "À revoir");
    await repondre(page, "À revoir");
    await expect(page.locator("#frt")).toHaveText("3/" + (n + 2));
    for (let k = 3; k <= n + 2; k++) await repondre(page, "Je savais");
    await expect(titre(page, "Révision libre terminée")).toBeVisible();
    /* pas de « dernière réponse à annuler » en révision libre, et pas d'étape validée */
    await expect(page.getByRole("button", { name: "Annuler la dernière réponse" })).toHaveCount(0);
    await suivre(page, page.getByRole("button", { name: "Terminer" }), /\/cartes$/);
    expect(JSON.stringify((await api.etat()).state)).toBe(avant);
    expect(cartesDeA(await api.etat())).toEqual({});
  });
});

/** « jour d'après le lendemain » (AAAA-MM-JJ) */
function demainPlus(n: number): string {
  const [y, m, d] = demain().split("-").map(Number);
  const t = new Date(y!, m! - 1, d! + n);
  return t.getFullYear() + "-" + String(t.getMonth() + 1).padStart(2, "0") + "-" + String(t.getDate()).padStart(2, "0");
}
