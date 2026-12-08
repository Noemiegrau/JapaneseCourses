/* L'écran « Nous » : changer de personne, thème sombre, export puis import, import de sauvegardes d'anciennes versions. */
import { readFileSync } from "node:fs";
import { CARDS, addD } from "../../src/shared/core.ts";
import type { Page } from "@playwright/test";
import { aujourdhui, expect, ouvrir, suivre, test, toast } from "./aides.ts";
import type { Snapshot } from "./aides.ts";
import type { State } from "../../src/shared/state.ts";

const td = aujourdhui();
const hier = addD(td, -1);
const idCarte = CARDS[0]![0]!.id;
const prefs = (page: Page) => page.evaluate(() => JSON.parse(localStorage.getItem("japonais90.appareil") || "{}") as { who: string; theme: string });

/** Choisit un fichier dans le sélecteur de fichier ouvert par « Importer une sauvegarde ». */
async function importer(page: Page, contenu: string | object): Promise<void> {
  const [selecteur] = await Promise.all([
    page.waitForEvent("filechooser"),
    page.getByRole("button", { name: /Importer une sauvegarde/ }).click(),
  ]);
  await selecteur.setFiles({ name: "sauvegarde.json", mimeType: "application/json", buffer: Buffer.from(typeof contenu === "string" ? contenu : JSON.stringify(contenu)) });
}
const ms = (jour: string): number => { const [y, m, d] = jour.split("-").map(Number); return new Date(y!, m! - 1, d!, 12).getTime(); };

test.describe("Nous", () => {
  test("changer de personne : sur l'écran Nous, puis par « Qui joue ? »", async ({ page }) => {
    await ouvrir(page, "/nous");
    await expect(page.getByRole("heading", { name: "Nous deux" })).toBeVisible();
    await expect(page.getByRole("textbox", { name: "Prénom 1" })).toHaveValue("Aiko");
    await expect(page.locator(".pf.me")).toContainText("Sur cet appareil");
    await expect(page.locator(".pf.me input")).toHaveValue("Aiko");
    await page.locator(".pf").filter({ has: page.getByRole("textbox", { name: "Prénom 2" }) }).getByRole("button", { name: "C'est moi" }).click();
    await expect(page.locator(".pf.me input")).toHaveValue("Ben");
    expect((await prefs(page)).who).toBe("b");

    /* la pastille « Qui joue ? » de l'accueil suit, et permet de revenir */
    await page.getByRole("link", { name: "Aujourd'hui" }).click();
    await page.getByRole("button", { name: "Qui joue ? Actuellement Ben" }).click();
    const feuille = page.getByRole("dialog", { name: "Qui joue ?" });
    await expect(feuille.getByRole("button", { name: "Ben" })).toHaveAttribute("aria-pressed", "true");
    await feuille.getByRole("button", { name: "Aiko" }).click();
    await expect(feuille).toBeHidden();
    await expect(page.getByRole("button", { name: "Qui joue ? Actuellement Aiko" })).toBeVisible();
    expect((await prefs(page)).who).toBe("a");
  });

  test("le prénom se modifie sur place et s'enregistre avec Entrée", async ({ page, api }) => {
    await ouvrir(page, "/nous");
    const champ = page.getByRole("textbox", { name: "Prénom 1" });
    await champ.fill("Sakura");
    await page.keyboard.press("Enter");
    await api.attendre(s => s.state.names.a, "Sakura", "prénom enregistré");
    await expect(champ).toHaveValue("Sakura");
    await expect(page.locator(".pf.me input")).toHaveValue("Sakura");
  });

  /* Échap : la sortie du champ qui suit ne doit rien enregistrer (défaut corrigé dans Us.tsx). */
  test("Échap abandonne la saisie du prénom sans l'enregistrer", async ({ page, api }) => {
    await ouvrir(page, "/nous");
    const champ = page.getByRole("textbox", { name: "Prénom 1" });
    await champ.fill("Sakura");
    await page.keyboard.press("Escape");
    await expect(champ).toHaveValue("Aiko");
    await expect.poll(async () => (await api.etat()).state.names.a, { timeout: 3000 }).toBe("Aiko");
  });

  test("le thème sombre s'applique, reste après rechargement, et on peut revenir à Auto", async ({ page }) => {
    await ouvrir(page, "/nous");
    const html = page.locator("html");
    const apparence = page.getByRole("group", { name: "Apparence" });
    await expect(html).not.toHaveAttribute("data-theme", /.+/);
    const fond = () => page.evaluate(() => getComputedStyle(document.body).backgroundColor);
    const clair = await fond();
    await apparence.getByRole("button", { name: "Sombre" }).click();
    await expect(html).toHaveAttribute("data-theme", "dark");
    await expect(apparence.getByRole("button", { name: "Sombre" })).toHaveAttribute("aria-pressed", "true");
    const sombre = await fond();
    expect(sombre).not.toBe(clair);
    await ouvrir(page, "/nous");
    await expect(html).toHaveAttribute("data-theme", "dark");
    expect((await prefs(page)).theme).toBe("dark");
    await apparence.getByRole("button", { name: "Clair" }).click();
    await expect(html).toHaveAttribute("data-theme", "light");
    await apparence.getByRole("button", { name: "Auto" }).click();
    await expect(html).not.toHaveAttribute("data-theme", /.+/);
  });

  test("l'écran montre l'état de la synchronisation, les liens du programme et la méthode", async ({ page }) => {
    await ouvrir(page, "/nous");
    await expect(page.getByText("Synchronisé avec le Mac")).toBeVisible();
    await expect(page.getByText("Ouvrir sur un autre appareil")).toBeVisible();
    /* la mise en page bouge un instant (code QR) : on retouche si le premier toucher a raté sa cible */
    await suivre(page, page.getByRole("link", { name: /La méthode/ }), /\/methode$/);
    await expect(page.getByRole("heading", { name: "La méthode" })).toBeVisible();
    await suivre(page, page.getByRole("link", { name: "Nous deux" }), /\/nous$/);
    await suivre(page, page.getByRole("link", { name: /Historique/ }), /\/historique$/);
    await expect(page.getByRole("heading", { name: "Historique" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Nous deux" })).toBeVisible();
  });

  test("export puis import : le fichier contient la progression, et l'import remplace tout", async ({ page, api }) => {
    await api.envoyer(
      { type: "step", day: 0, step: "lec", who: "a", done: true, date: td },
      { type: "quiz", day: 0, who: "b", score: 7, total: 10, date: td },
      { type: "stamp", day: 0, date: td },
      { type: "card", who: "a", id: idCarte, entry: [3, addD(td, 7), td] },
      { type: "game", day: 4, score: [3, 2] },
    );
    const etat = (await api.etat()).state;
    await ouvrir(page, "/nous");
    const [telechargement] = await Promise.all([
      page.waitForEvent("download"),
      page.getByRole("button", { name: /Exporter une sauvegarde/ }).click(),
    ]);
    expect(telechargement.suggestedFilename()).toBe("japonais-90-jours-" + td + ".json");
    const chemin = await telechargement.path();
    const fichier = JSON.parse(readFileSync(chemin, "utf8")) as { app: string; format: number; date: string; state: Snapshot["state"] };
    expect(fichier).toMatchObject({ app: "japonais-90-jours", format: 2 });
    expect(fichier.state).toEqual(etat);

    /* on change la progression, puis on réimporte : on retrouve exactement l'état exporté */
    await api.envoyer({ type: "reset" }, { type: "stamp", day: 9, date: td });
    await expect(page.locator("#tabs")).toBeVisible();
    await expect.poll(async () => Object.keys((await api.etat()).state.stamps)).toEqual(["9"]);
    await importer(page, fichier);
    await expect(toast(page)).toContainText("Sauvegarde importée · 1 jour tamponné");
    await api.attendre(s => s.state, etat, "progression importée");
    /* « Annuler » dans le toast défait l'import */
    await toast(page).getByRole("button", { name: "Annuler" }).click();
    await expect(toast(page)).toContainText("Import annulé");
    await api.attendre(s => Object.keys(s.state.stamps), ["9"], "import annulé");
    /* l'import figure dans l'historique */
    await ouvrir(page, "/historique");
    await expect(page.locator(".hrow").filter({ hasText: "Sauvegarde importée" }).first()).toBeVisible();
  });

  test("un fichier qui n'est pas une sauvegarde est refusé sans rien changer", async ({ page, api }) => {
    await api.envoyer({ type: "stamp", day: 0, date: td });
    await ouvrir(page, "/nous");
    await importer(page, "ceci n'est pas du JSON");
    await expect(toast(page)).toContainText("Ce fichier n'est pas une sauvegarde valide.");
    await importer(page, { bonjour: "le monde" });
    await expect(toast(page)).toContainText("Ce fichier n'est pas une sauvegarde valide.");
    expect(Object.keys((await api.etat()).state.stamps)).toEqual(["0"]);
  });

  /* ---------- sauvegardes des anciennes versions (formats lus par readBackup) ---------- */
  const kv = {
    "name.a": [ms("2025-01-01"), "Mina"],
    "name.b": [ms("2025-01-01"), "Taro"],
    "day.0": [ms("2025-01-10"), "2025-01-10"],
    "st.0.lec": [ms("2025-01-10"), true],
    "st.0.rev.a": [ms("2025-01-10"), true],
    "qz.0.a": [ms("2025-01-10"), [8, 10]],
    ["c.a." + idCarte]: [ms("2025-01-10"), [2, "2025-01-20"]],
    "sc.0": [ms("2025-01-10"), [4, 3]],
    "day.1": [ms("2024-12-01"), "2024-12-01"],
  };
  const attenduKv = (avecReset: boolean): State => ({
    names: { a: "Mina", b: "Taro" },
    stamps: avecReset ? { 0: "2025-01-10" } : { 0: "2025-01-10", 1: "2024-12-01" },
    steps: { "0.lec": "2025-01-10", "0.rev.a": "2025-01-10" },
    quiz: { "0.a": [8, 10] },
    cards: { a: { [idCarte]: [2, "2025-01-20", ""] }, b: {} },
    games: { 0: [4, 3] },
    visits: { a: {}, b: {} },
  });

  test("import d'une sauvegarde de la version intermédiaire (« kv » avec app JapaneseCourses)", async ({ page, api }) => {
    await api.envoyer({ type: "stamp", day: 20, date: td });
    await ouvrir(page, "/nous");
    await importer(page, { app: "JapaneseCourses", kv });
    await expect(toast(page)).toContainText("Sauvegarde importée · 2 jours tamponnés");
    await api.attendre(s => s.state, attenduKv(false), "ancienne sauvegarde lue");
  });

  test("import d'une sauvegarde « kv » nue, dont les entrées antérieures à une remise à zéro sont ignorées", async ({ page, api }) => {
    await ouvrir(page, "/nous");
    /* « reset » : [horodatage, instant de la remise à zéro] ; ce qui est plus ancien disparaît (sauf les prénoms) */
    await importer(page, { kv: { ...kv, reset: [0, ms("2025-01-05")] }, dirty: [] });
    await expect(toast(page)).toContainText("Sauvegarde importée · 1 jour tamponné");
    await api.attendre(s => s.state, { ...attenduKv(true), stamps: { 0: "2025-01-10" } }, "sauvegarde kv lue");
  });

  test("import d'une toute première version (une seule personne, sans dates)", async ({ page, api }) => {
    await ouvrir(page, "/nous");
    await importer(page, {
      names: ["Yuki", "Partenaire"],
      done: { 0: true, 1: true, 5: false },
      blk: { "2-0": true, "0-1": true, "0-3": true, "3-2": false },
      cards: { [idCarte]: { b: 3, due: "2025-02-01" } },
    });
    await expect(toast(page)).toContainText("Sauvegarde importée · 2 jours tamponnés");
    /* les jours faits sont datés d'hier ; « Partenaire » (valeur par défaut) n'écrase pas le prénom existant */
    await api.attendre(s => s.state, {
      names: { a: "Yuki", b: "Ben" },
      stamps: { 0: hier, 1: hier },
      steps: { "2.rev.a": hier, "0.lec": hier, "0.eco": hier },
      quiz: {},
      cards: { a: { [idCarte]: [3, "2025-02-01", ""] }, b: {} },
      games: {},
      visits: { a: {}, b: {} },
    }, "première version lue");
  });
});
