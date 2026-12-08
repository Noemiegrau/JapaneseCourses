/* Voyage : la carte du Japon, les lieux (épingle, liste, recherche), la traduction, le mini-quiz qui tamponne le passeport.
   NB : l'écran Voyage (src/client/map/) était encore en cours d'écriture quand ces tests ont été écrits. Les sélecteurs
   passent par des rôles et des libellés visibles ; quelques classes « vy-… » servent là où l'interface n'offre rien d'autre
   (épingles de la carte, lignes à traduire, réponses du quiz). */
import { PLACES, PLACE_BY_ID, TRIPS, rubyPlain } from "../../src/shared/places/index.ts";
import { aujourdhui, annulerParToast, expect, ouvrir, test, toast } from "./aides.ts";
import type { Page } from "./aides.ts";

const ID = "kyoto-fushimi-inari";
const LIEU = PLACE_BY_ID[ID]!;
const NOM = LIEU.name.fr;
const NOM_JP = rubyPlain(LIEU.name.jp);
const QUESTIONS = LIEU.quiz ?? [];
const fiche = (page: Page) => page.getByRole("dialog", { name: "Fiche : " + NOM });
/** une image transparente d'un pixel pour les tuiles de la carte (aucune requête vers l'extérieur pendant les tests) */
const PIXEL = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==", "base64");

test.beforeEach(async ({ page }) => {
  await page.route(/cyberjapandata\.gsi\.go\.jp/, route => route.fulfill({ status: 200, contentType: "image/png", body: PIXEL }));
});

/** Répond au mini-quiz d'une fiche ; `faute` : numéro de la question à rater. */
async function repondreAuQuiz(page: Page, faute?: number): Promise<void> {
  const quiz = page.locator(".vy-quiz");
  for (let i = 0; i < QUESTIONS.length; i++) {
    const q = QUESTIONS[i]!;
    await expect(quiz.getByText("Question " + (i + 1) + " sur " + QUESTIONS.length)).toBeVisible();
    const choix = i === faute ? (q.answer + 1) % q.options.length : q.answer;
    await quiz.locator(".opt").nth(choix).click();
    await expect(quiz.locator(".vy-qfb")).toHaveClass(i === faute ? /ko/ : /ok/);
    await quiz.getByRole("button", { name: i + 1 < QUESTIONS.length ? "Question suivante" : "Voir le résultat" }).click();
  }
}

test.describe("Voyage", () => {
  test("la carte s'affiche avec ses commandes et ses épingles", async ({ page }) => {
    await ouvrir(page, "/voyage");
    await expect(page.getByRole("region", { name: "Carte du Japon" })).toBeVisible();
    await expect(page.locator(".leaflet-container")).toBeVisible();
    const menu = page.getByRole("navigation", { name: "Voyage" });
    await expect(menu.getByRole("button")).toHaveText(["Carte", "Liste", "Voyages", "Frise", "Passeport"]);
    await expect(menu.getByRole("button", { name: "Carte" })).toHaveAttribute("aria-current", "page");
    await expect(page.getByRole("link", { name: "Voyage" })).toHaveAttribute("aria-current", "page");
    /* des épingles (ou des groupes d'épingles à ce niveau de zoom) sont posées */
    await expect.poll(() => page.locator(".vy-pin, .vy-cl").count()).toBeGreaterThan(0);
    /* les commandes : zoom, tout le Japon, vue aérienne */
    const commandes = page.getByRole("group", { name: "Commandes de la carte" });
    await commandes.getByRole("button", { name: "Zoomer", exact: true }).click();
    await commandes.getByRole("button", { name: "Dézoomer" }).click();
    await commandes.getByRole("button", { name: "Tout le Japon" }).click();
    const aerienne = commandes.getByRole("button", { name: "Vue aérienne" });
    await expect(aerienne).toHaveAttribute("aria-pressed", "false");
    await aerienne.click();
    await expect(aerienne).toHaveAttribute("aria-pressed", "true");
    await aerienne.click();
    await expect(aerienne).toHaveAttribute("aria-pressed", "false");
    /* l'escale du jour propose un lieu, et on peut la masquer */
    const escale = page.locator(".vy-escale");
    await expect(escale).toContainText("Escale du jour");
    await escale.getByRole("button", { name: "Masquer l'escale du jour" }).click();
    await expect(escale).toHaveCount(0);
  });

  test("un lieu s'ouvre par la recherche, puis son épingle rouvre la fiche", async ({ page }) => {
    await ouvrir(page, "/voyage");
    const recherche = page.getByRole("searchbox", { name: "Chercher un lieu" });
    await recherche.fill("Fushimi");
    const resultats = page.getByRole("listbox", { name: "Lieux trouvés" });
    await expect(resultats).toContainText(NOM);
    await resultats.getByRole("button", { name: new RegExp(NOM) }).click();
    await expect(page).toHaveURL(new RegExp("/voyage/lieu/" + ID + "$"));
    await expect(fiche(page)).toBeVisible();
    await expect(fiche(page).getByRole("heading", { level: 1 })).toContainText(NOM_JP);
    await expect(fiche(page)).toContainText(NOM);
    await expect(fiche(page)).toContainText("Kyoto");
    /* l'épingle du lieu est choisie sur la carte */
    await expect(page.locator(".vy-pin.sel")).toHaveCount(1);
    await expect(page.locator(".vy-pin.sel")).toHaveAttribute("aria-label", new RegExp(NOM));
    /* on ferme la fiche, puis on touche l'épingle : la fiche revient */
    await fiche(page).getByRole("button", { name: "Fermer" }).click();
    await expect(fiche(page)).toBeHidden();
    await expect(page).toHaveURL(/\/voyage$/);
    /* l'épingle est un point sans taille : on lui envoie le clic directement */
    await page.locator('.vy-pin[aria-label*="' + NOM + '"]').dispatchEvent("click");
    await expect(page).toHaveURL(new RegExp("/voyage/lieu/" + ID + "$"));
    await expect(fiche(page)).toBeVisible();
  });

  test("la liste des lieux ouvre une fiche, et le bouton Retour revient à la liste", async ({ page }) => {
    await ouvrir(page, "/voyage/liste");
    await expect(page.getByRole("heading", { name: "Tous les lieux" })).toBeVisible();
    await expect(page.getByText(PLACES.length + " lieux, du nord au sud.")).toBeVisible();
    await page.getByRole("button", { name: new RegExp(NOM) }).click();
    await expect(page).toHaveURL(new RegExp("/voyage/lieu/" + ID + "$"));
    await expect(fiche(page)).toBeVisible();
    await page.goBack();
    await expect(page).toHaveURL(/\/voyage\/liste$/);
    await expect(page.getByRole("heading", { name: "Tous les lieux" })).toBeVisible();
    /* la recherche filtre la liste */
    await page.getByRole("searchbox", { name: "Chercher un lieu" }).fill("Fushimi");
    await expect(page.getByRole("button", { name: new RegExp(NOM) })).toBeVisible();
    await expect(page.getByText(/lieux? sur \d+\./)).toBeVisible();
  });

  test("la traduction d'une ligne se révèle au toucher, et « Tout traduire » les révèle toutes", async ({ page }) => {
    await ouvrir(page, "/voyage/lieu/" + ID);
    await expect(fiche(page)).toBeVisible();
    const carte = page.locator(".vy-rd").first();
    await carte.scrollIntoViewIfNeeded();
    const lignes = carte.locator(".vy-ln");
    const nb = await lignes.count();
    expect(nb).toBeGreaterThan(1);
    const premiere = lignes.first();
    await expect(premiere.locator(".vy-ln-tr")).toHaveAttribute("aria-expanded", "false");
    await expect(premiere.locator(".vy-ln-fr")).toHaveCount(0);
    await premiere.locator(".vy-ln-tr").click();
    await expect(premiere.locator(".vy-ln-tr")).toHaveAttribute("aria-expanded", "true");
    await expect(premiere.locator(".vy-ln-fr")).toBeVisible();
    await expect(premiere.locator(".vy-ln-fr")).not.toBeEmpty();
    /* les autres lignes restent cachées */
    await expect(carte.locator(".vy-ln-fr")).toHaveCount(1);
    await carte.getByRole("button", { name: "Tout traduire" }).click();
    await expect(carte.locator(".vy-ln-fr")).toHaveCount(nb);
    await carte.getByRole("button", { name: "Tout recacher" }).click();
    await expect(carte.locator(".vy-ln-fr")).toHaveCount(0);
    /* le réglage « Traductions » de la fiche montre tout, partout, et se retient */
    const traductions = fiche(page).getByRole("button", { name: "Traductions" });
    await traductions.click();
    await expect(traductions).toHaveAttribute("aria-pressed", "true");
    await expect(carte.locator(".vy-ln-fr")).toHaveCount(nb);
    await traductions.click();
    await expect(carte.locator(".vy-ln-fr")).toHaveCount(0);
  });

  test("un mini-quiz raté ne tamponne rien ; réussi, il enregistre la visite, que « Annuler » retire", async ({ page, api }) => {
    expect(QUESTIONS.length).toBeGreaterThan(0);
    await ouvrir(page, "/voyage/lieu/" + ID);
    await expect(fiche(page)).toBeVisible();
    await page.locator("#vy-quiz").scrollIntoViewIfNeeded();

    /* une erreur : « Presque ! », pas de tampon */
    await repondreAuQuiz(page, 0);
    await expect(page.locator(".vy-qdone")).toContainText("Presque !");
    await expect(page.locator(".vy-qscore b")).toHaveText(String(QUESTIONS.length - 1));
    expect((await api.etat()).state.visits).toEqual({ a: {}, b: {} });

    /* on réessaie, tout juste : le lieu est tamponné au nom de la personne qui tient l'appareil */
    await page.getByRole("button", { name: "Réessayer" }).click();
    await repondreAuQuiz(page);
    await expect(page.locator(".vy-qdone.ok")).toContainText("Parfait !");
    await expect(toast(page)).toContainText("Tamponné : " + NOM_JP + " est dans votre passeport");
    await api.attendre(s => s.state.visits, { a: { [ID]: aujourdhui() }, b: {} }, "visite enregistrée");
    await expect(fiche(page).locator(".vy-visited")).toContainText("Visité le");
    await expect(page.getByRole("button", { name: "Retirer du passeport" })).toBeVisible();

    /* « Annuler » dans le message retire la visite */
    await annulerParToast(page, "Tamponné");
    await api.attendre(s => s.state.visits, { a: {}, b: {} }, "visite annulée");
    await expect(fiche(page).locator(".vy-visited")).toHaveCount(0);

    /* de nouveau tamponné, puis « Retirer du passeport » */
    await page.getByRole("button", { name: "Réessayer" }).click();
    await repondreAuQuiz(page);
    await api.attendre(s => !!s.state.visits.a[ID], true, "visite enregistrée de nouveau");
    await page.getByRole("button", { name: "Retirer du passeport" }).click();
    await expect(toast(page)).toContainText("Retiré du passeport");
    await api.attendre(s => s.state.visits, { a: {}, b: {} }, "visite retirée");
  });

  test("la visite apparaît dans le passeport (chacun le sien), l'historique et la fiche de l'autre", async ({ page, api }) => {
    await api.envoyer({ type: "visit", who: "a", place: ID, date: aujourdhui() }, { type: "visit", who: "b", place: ID, date: aujourdhui() });
    /* fiche : « Ben y est passé·e » */
    await ouvrir(page, "/voyage/lieu/" + ID);
    await expect(fiche(page).locator(".vy-visited")).toContainText("Visité le");
    await expect(fiche(page).locator(".vy-other")).toContainText("Ben y est passé");
    await expect(page.locator(".vy-qstamped, .vy-quiz")).toContainText(/déjà dans votre passeport|Question 1/);

    /* passeport */
    await ouvrir(page, "/voyage/passeport");
    await expect(page.getByRole("heading", { name: "Passeport" })).toBeVisible();
    const aiko = page.locator("button.vy-pp").filter({ hasText: "Aiko" }), ben = page.locator("button.vy-pp").filter({ hasText: "Ben" });
    await expect(aiko).toHaveAttribute("aria-pressed", "true");
    await expect(aiko).toContainText("1/ " + PLACES.length + " lieux");
    await expect(page.getByRole("button", { name: new RegExp("^" + NOM + ", tamponné le") })).toBeVisible();
    await ben.click();
    await expect(ben).toHaveAttribute("aria-pressed", "true");
    await expect(page.getByRole("button", { name: new RegExp("^" + NOM + ", tamponné le") })).toBeVisible();
    await aiko.click();
    await page.getByRole("button", { name: new RegExp("^" + NOM + ", tamponné le") }).click();
    await expect(page).toHaveURL(new RegExp("/voyage/lieu/" + ID + "$"));

    /* historique de l'appli */
    await ouvrir(page, "/historique");
    await expect(page.locator(".hrow").filter({ hasText: "Lieu visité : " + NOM }).first()).toBeVisible();
  });

  test("un lien direct vers un lieu s'ouvre, y compris après rechargement ; un lieu inconnu est signalé", async ({ page }) => {
    await page.goto("/voyage/lieu/" + ID);
    await expect(fiche(page)).toBeVisible();
    await expect(fiche(page).getByRole("heading", { level: 1 })).toContainText(NOM_JP);
    await page.reload();
    await expect(fiche(page)).toBeVisible();
    await expect(fiche(page).getByRole("heading", { level: 1 })).toContainText(NOM_JP);
    await expect(page.locator(".vy-pin.sel")).toHaveCount(1);
    /* un lien direct : la croix ramène à la carte (pas d'écran précédent dans l'appli) */
    await fiche(page).getByRole("button", { name: "Fermer" }).click();
    await expect(page).toHaveURL(/\/voyage$/);
    await expect(fiche(page)).toBeHidden();

    await page.goto("/voyage/lieu/ce-lieu-n-existe-pas");
    await expect(page.getByRole("heading", { name: "Ce lieu n'existe pas encore" })).toBeVisible();
    await page.getByRole("button", { name: "Revenir à la carte" }).click();
    await expect(page).toHaveURL(/\/voyage$/);
  });

  test("les voyages, la frise et l'escale du jour mènent aux lieux", async ({ page }) => {
    const voyage = TRIPS.find(t => t.places.length > 1)!;
    await ouvrir(page, "/voyage/itineraires");
    await expect(page.getByRole("heading", { name: "Voyages", level: 1 })).toBeVisible();
    await page.getByRole("button", { name: new RegExp(voyage.title) }).click();
    await expect(page).toHaveURL(new RegExp("/voyage/itineraires/" + voyage.id + "$"));
    const panneau = page.getByRole("dialog", { name: "Voyage : " + voyage.title });
    await expect(panneau).toBeVisible();
    /* première étape du voyage : la fiche s'ouvre au sein du voyage */
    const etape = PLACE_BY_ID[voyage.places[0]!]!;
    await panneau.locator(".vy-stop").first().click();
    await expect(page).toHaveURL(new RegExp("/voyage/lieu/" + etape.id + "\\?trip=" + voyage.id));
    await expect(page.getByRole("dialog", { name: "Fiche : " + etape.name.fr })).toBeVisible();

    await ouvrir(page, "/voyage/frise");
    await expect(page.getByRole("heading", { name: "Frise de l'histoire" })).toBeVisible();
    await page.locator(".vy-ev").first().click();
    await expect(page).toHaveURL(/\/voyage\/lieu\//);

    /* l'escale du jour, sur l'écran « Aujourd'hui » */
    await ouvrir(page, "/");
    const escale = page.locator("a.escale");
    await expect(escale).toBeVisible();
    await expect(page.getByRole("heading", { name: "Escale du jour" })).toBeVisible();
    await escale.click();
    await expect(page).toHaveURL(/\/voyage\/lieu\//);
    await expect(page.locator(".vy-sheet")).toBeVisible();
  });
});
