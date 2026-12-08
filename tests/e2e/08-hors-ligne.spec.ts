/* Hors ligne : l'accès à /api/** est coupé (route.abort). Les étapes validées restent affichées et partent vers le serveur,
   une seule fois chacune, dès que l'accès revient. */
import { COUPURE_API, aujourdhui, couperApi, expect, ouvrir, test, toast } from "./aides.ts";
import { annulerParToast } from "./aides.ts";
import { faireDuo, faireLecon, ouvrirEtape, tamponnerDepuisLaPage, titre } from "./exercices.ts";

test.describe("Hors ligne", () => {
  test("les étapes validées sans réseau restent à l'écran, puis arrivent au serveur sans doublon", async ({ page, api, surveillance }) => {
    surveillance.toleres.push(...COUPURE_API);
    const avant = new Set((await api.etat()).history.map(e => e.uid));
    await ouvrir(page, "/");
    const rétablir = await couperApi(page);

    /* trois étapes et un tampon, sans réseau, en naviguant dans l'appli */
    await page.locator("ol.steps").getByRole("link", { name: /Révisions/ }).click();
    await expect(titre(page, "Pas encore de cartes")).toBeVisible();
    await page.goto("/jour/1/lec");
    await expect(page.locator(".flow")).toBeVisible();
    await faireLecon(page, 1);
    await ouvrirEtape(page, 1, "duo");
    await faireDuo(page);
    await ouvrir(page, "/");
    await tamponnerDepuisLaPage(page, 1);

    /* le signal « hors ligne » est là, avec le nombre d'actions en attente */
    const signal = page.locator(".syncnote");
    await expect(signal).toHaveText("Hors ligne · 4 en attente");
    /* le serveur n'a encore rien reçu */
    expect((await api.etat()).state.steps).toEqual({});
    /* mais l'écran montre tout */
    await expect(page.locator("#view").getByText("Jour 1 tamponné")).toBeVisible();
    await expect(page.locator("a.step.m-lec")).toHaveClass(/done/);
    await expect(page.locator("a.step.m-duo")).toHaveClass(/done/);
    await ouvrir(page, "/nous");
    await expect(page.getByText("Mac injoignable · modifications gardées ici (4 en attente)")).toBeVisible();

    /* même après un rechargement de la page, rien n'est perdu */
    await page.reload();
    await expect(page.locator(".syncnote")).toHaveText("Hors ligne · 4 en attente");
    await ouvrir(page, "/");
    await expect(page.locator("a.step.m-lec")).toHaveClass(/done/);

    /* l'accès revient : tout arrive, une seule fois */
    await rétablir();
    await expect(page.locator(".syncnote")).toHaveCount(0, { timeout: 20_000 });
    const etat = await api.etat();
    expect(Object.keys(etat.state.steps).sort()).toEqual(["0.duo", "0.lec", "0.rev.a"]);
    expect(etat.state.stamps).toEqual({ 0: aujourdhui() });
    const lignes = etat.history.filter(e => (e.type === "step" || e.type === "stamp") && !avant.has(e.uid));
    expect(lignes).toHaveLength(4);
    expect(new Set(lignes.map(e => e.uid)).size).toBe(4);
    /* le renvoyer une seconde fois (retour du réseau, rechargement) ne change rien */
    await page.reload();
    await expect(page.locator("#view").getByText("Jour 1 tamponné")).toBeVisible();
    const apres = await api.etat();
    expect(apres.version).toBe(etat.version);
    expect(apres.history.filter(e => (e.type === "step" || e.type === "stamp") && !avant.has(e.uid))).toHaveLength(4);
    await expect(page.locator(".syncnote")).toHaveCount(0);
  });

  test("annuler sans réseau une action qui n'est pas encore partie la retire simplement de la file", async ({ page, api, surveillance }) => {
    surveillance.toleres.push(...COUPURE_API);
    const avant = new Set((await api.etat()).history.map(e => e.uid));
    await ouvrirEtape(page, 1, "lec");
    const rétablir = await couperApi(page);
    await faireLecon(page, 1);
    await expect(page.locator(".syncnote")).toHaveText("Hors ligne · 1 en attente");
    await annulerParToast(page, "Leçon : étape validée");
    await expect(toast(page)).toContainText("Annulé");
    await expect(page.locator(".syncnote")).toHaveText("Hors ligne");
    await rétablir();
    await expect(page.locator(".syncnote")).toHaveCount(0, { timeout: 20_000 });
    expect((await api.etat()).state.steps).toEqual({});
    expect((await api.etat()).history.filter(e => !avant.has(e.uid))).toHaveLength(0);
  });

  test("annuler sans réseau une action déjà partie échoue avec un message clair", async ({ page, api, surveillance }) => {
    surveillance.toleres.push(...COUPURE_API);
    await ouvrirEtape(page, 1, "lec");
    await faireLecon(page, 1);
    await api.attendre(s => !!s.state.steps["0.lec"], true, "leçon enregistrée");
    await couperApi(page);
    await annulerParToast(page, "Leçon : étape validée");
    await expect(toast(page)).toContainText("Mac injoignable : réessayez quand la connexion revient.");
    expect(Object.keys((await api.etat()).state.steps)).toEqual(["0.lec"]);
  });
});
