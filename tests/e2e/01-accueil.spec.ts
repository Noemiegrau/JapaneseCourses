/* Première ouverture : l'accueil demande les prénoms, ne se ferme pas avec Échap, enregistre les prénoms. */
import { expect, ouvrir, test } from "./aides.ts";

test.describe("Première ouverture", () => {
  /* appareil neuf : l'accueil n'a jamais été fait ; on garde les prénoms que le serveur connaît déjà */
  test.use({ accueilFait: false, prenoms: false });

  test("l'accueil demande les prénoms, résiste à Échap et les enregistre", async ({ page, api }) => {
    const avant = (await api.etat()).state.names;
    await page.goto("/");
    const accueil = page.getByRole("dialog", { name: "Bienvenue" });
    await expect(accueil).toBeVisible();
    await expect(accueil.getByText("Vos prénoms")).toBeVisible();
    const un = accueil.getByLabel(/Prénom 1/), deux = accueil.getByLabel(/Prénom 2/);
    await expect(un).toBeVisible();
    await expect(deux).toBeVisible();
    /* les prénoms déjà connus du serveur sont proposés ; sinon les champs sont vides */
    await expect(un).toHaveValue(avant.a);
    await expect(deux).toHaveValue(avant.b);
    /* feuille modale : ni croix, ni Échap, ni fond */
    await expect(accueil.getByRole("button", { name: "Fermer" })).toHaveCount(0);
    await page.keyboard.press("Escape");
    await expect(accueil).toBeVisible();
    /* ni le fond ne la ferme */
    await page.mouse.click(195, 20);
    await expect(accueil).toBeVisible();

    await un.fill("Hana");
    await deux.fill("Kenji");
    /* les boutons « Qui tient cet appareil » suivent les prénoms saisis */
    const qui = accueil.getByRole("group", { name: "Qui tient cet appareil" });
    await expect(qui.getByRole("button", { name: "Hana" })).toHaveAttribute("aria-pressed", "true");
    await qui.getByRole("button", { name: "Kenji" }).click();
    await expect(qui.getByRole("button", { name: "Kenji" })).toHaveAttribute("aria-pressed", "true");
    await accueil.getByRole("button", { name: "C'est parti" }).click();
    await expect(accueil).toBeHidden();

    await api.attendre(s => s.state.names, { a: "Hana", b: "Kenji" }, "prénoms enregistrés");
    /* l'appareil retient qui le tient, et ne redemande plus rien au rechargement */
    const prefs = await page.evaluate(() => JSON.parse(localStorage.getItem("japonais90.appareil") || "{}") as { who: string; ready: boolean });
    expect(prefs).toMatchObject({ who: "b", ready: true });
    await ouvrir(page, "/nous");
    await expect(page.getByRole("dialog", { name: "Bienvenue" })).toHaveCount(0);
    await expect(page.getByRole("textbox", { name: "Prénom 1" })).toHaveValue("Hana");
    await expect(page.getByRole("textbox", { name: "Prénom 2" })).toHaveValue("Kenji");
  });
});
