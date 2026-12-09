/* exercices.ts — faire les cinq étapes d'une journée à l'écran, comme le feraient les deux personnes.
   Les questions du quiz sont reconstruites avec la même fonction que l'appli (buildQuiz, hasard reproductible),
   ce qui permet de répondre juste ou faux à volonté. */
import { expect } from "@playwright/test";
import type { Locator, Page } from "@playwright/test";
import { D, EC, buildQuiz, kanjiOf, pKana, pV } from "../../src/shared/core.ts";
import type { QMcq, QOrder, QPairs, Question } from "../../src/shared/core.ts";
import { romajiRuns } from "../../src/shared/romaji.ts";
import { toileDessinee, toucherPuisVoir, tracer } from "./aides.ts";

export type Etape = "rev" | "lec" | "quiz" | "duo" | "eco";
export const ETAPES: readonly Etape[] = ["rev", "lec", "quiz", "duo", "eco"];
/** Clé de l'étape dans l'état du serveur (« 0.rev.a » : les révisions et le quiz sont personnels). */
export const cle = (jour: number, etape: Etape, qui: "a" | "b"): string => (jour - 1) + "." + etape + (etape === "rev" || etape === "quiz" ? "." + qui : "");

export const titre = (page: Page, nom: string | RegExp): Locator => page.getByRole("heading", { name: nom });
/** Un titre tel qu'il s'affiche : chaque passage en japonais est suivi de sa transcription en lettres latines
    (« J'aime : すき, きらい » → « J'aime : すきsuki, きらいkirai »). */
export const avecLecture = (t: string): string => romajiRuns(t).map(r => r.t + (r.ro ?? "")).join("");

/** Ouvre directement une étape (adresse /jour/n/étape) et attend l'écran d'exercice. */
export async function ouvrirEtape(page: Page, jour: number, etape: Etape): Promise<void> {
  await page.goto("/jour/" + jour + "/" + etape);
  await expect(page.locator("#view .boot")).toHaveCount(0);
  await expect(page.locator(".flow")).toBeVisible();
}

/* ---------- leçon ---------- */
/** Nombre de pages de la leçon d'un jour (le point du jour, puis kana, kanji et mots s'il y en a). */
export const pagesDeLecon = (jour: number): number => {
  const x = D[jour - 1]!;
  return 1 + (pKana(x.kana).length ? 1 : 0) + (kanjiOf(jour - 1).length ? 1 : 0) + (pV(x.v).length ? 1 : 0);
};
/** Parcourt toutes les pages de la leçon jusqu'à « Leçon terminée ». */
export async function faireLecon(page: Page, jour: number): Promise<void> {
  const n = pagesDeLecon(jour);
  const barre = page.locator("#fbar i.on");
  for (let p = 1; p < n; p++) {
    await expect(barre).toHaveCount(p);
    await toucherPuisVoir(page.getByRole("button", { name: "Suivant" }), async () => { await expect(barre).toHaveCount(p + 1, { timeout: 450 }); });
  }
  await toucherPuisVoir(page.getByRole("button", { name: "Leçon terminée" }), async () => { await expect(titre(page, "Leçon terminée")).toBeVisible({ timeout: 450 }); });
}

/* ---------- à deux, écoute ---------- */
export async function faireDuo(page: Page): Promise<void> {
  await toucherPuisVoir(page.getByRole("button", { name: "Activité terminée" }), async () => { await expect(titre(page, "Bien parlé !")).toBeVisible({ timeout: 450 }); });
}
export const estLecture = (jour: number): boolean => /^Lecture/.test(EC[jour - 1] || "");
export async function faireEcoute(page: Page, jour: number): Promise<void> {
  const lecture = estLecture(jour);
  await toucherPuisVoir(page.getByRole("button", { name: lecture ? "Lecture terminée" : "Écoute terminée" }),
    async () => { await expect(titre(page, lecture ? "Lecture terminée" : "Écoute terminée")).toBeVisible({ timeout: 450 }); });
}

/* ---------- quiz ---------- */
export interface ResultatQuiz { score: number; total: number }

/** Dessine quelque chose dans la zone d'écriture (au doigt) et vérifie que le tracé est bien là. */
export async function ecrireSurLePad(page: Page): Promise<void> {
  const toile = page.getByLabel("Zone d'écriture");
  await expect(toile).toBeVisible();
  expect(await toileDessinee(toile)).toBe(false);
  await tracer(page, toile);
  await expect.poll(() => toileDessinee(toile)).toBe(true);
}

async function continuer(page: Page, dernier: boolean): Promise<void> {
  const bandeau = page.locator(".fb");
  await expect(bandeau).toBeVisible();
  await toucherPuisVoir(bandeau.getByRole("button", { name: dernier ? "Voir le score" : "Continuer" }),
    async () => { await expect(bandeau).toHaveCount(0, { timeout: 450 }); });
}

/** Réponse à une question. `juste` : bonne réponse ou erreur volontaire. Renvoie vrai si la réponse compte comme bonne. */
async function repondre(page: Page, q: Question, juste: boolean, dernier: boolean): Promise<boolean> {
  switch (q.type) {
    case "mcq": return await repondreQcm(page, q, juste, dernier);
    case "pairs": return await repondrePaires(page, q, juste, dernier);
    case "order": return await repondreOrdre(page, q, juste, dernier);
    case "write": return await repondreEcriture(page, juste);
  }
}
async function repondreQcm(page: Page, q: QMcq, juste: boolean, dernier: boolean): Promise<boolean> {
  const options = page.locator(".opts .opt");
  await expect(options).toHaveCount(q.options.length);
  await options.nth(juste ? q.answer : (q.answer + 1) % q.options.length).click();
  await expect(page.locator(".fb")).toHaveClass(juste ? /^fb$/ : /ko/);
  await continuer(page, dernier);
  return juste;
}
async function repondrePaires(page: Page, q: QPairs, juste: boolean, dernier: boolean): Promise<boolean> {
  const gauche = page.locator(".pairs .col").nth(0).locator(".pr"), droite = page.locator(".pairs .col").nth(1).locator(".pr");
  const relier = async (g: number, d: number) => {
    await gauche.nth(g).click();
    await droite.nth(q.right.indexOf(d)).click();
  };
  /* deux erreurs : la question est comptée fausse (une seule est tolérée) */
  if (!juste) { await relier(0, 1); await relier(1, 0); }
  for (let k = 0; k < q.pairs.length; k++) await relier(k, k);
  await continuer(page, dernier);
  return juste;
}
async function repondreOrdre(page: Page, q: QOrder, juste: boolean, dernier: boolean): Promise<boolean> {
  const banque = page.locator(".bank .tile");
  const ordre = juste ? q.tokens.map((_, j) => q.shuffled.indexOf(j)) : q.shuffled.map((_, p) => p);
  for (const p of ordre) await banque.nth(p).click();
  const reponse = ordre.map(p => q.tokens[q.shuffled[p]!]).join(" ");
  await toucherPuisVoir(page.getByRole("button", { name: "Vérifier" }), async () => { await expect(page.locator(".fb")).toBeVisible({ timeout: 450 }); });
  const ok = reponse === q.tokens.join(" ");
  await expect(page.locator(".fb")).toHaveClass(ok ? /^fb$/ : /ko/);
  await continuer(page, dernier);
  return ok;
}
async function repondreEcriture(page: Page, juste: boolean): Promise<boolean> {
  await ecrireSurLePad(page);
  await toucherPuisVoir(page.getByRole("button", { name: "Vérifier" }), async () => { await expect(page.getByRole("button", { name: "Réussi" })).toBeVisible({ timeout: 450 }); });
  /* le modèle s'affiche par-dessus le tracé pour la correction */
  await expect(page.locator(".pad")).toHaveClass(/check/);
  await toucherPuisVoir(page.getByRole("button", { name: juste ? "Réussi" : "Raté" }), async () => { await expect(page.getByRole("button", { name: "Réussi" })).toHaveCount(0, { timeout: 450 }); });
  return juste;
}

/** Joue tout le quiz d'un jour. `fautes` : numéros (0…9) des questions à rater volontairement. */
export async function faireQuiz(page: Page, jour: number, o: { tentative?: number; fautes?: number[]; types?: Set<string> } = {}): Promise<ResultatQuiz> {
  const qs = buildQuiz(jour - 1, o.tentative ?? 0);
  let score = 0;
  for (let k = 0; k < qs.length; k++) {
    const q = qs[k]!;
    await expect(page.locator("#frt")).toHaveText((k + 1) + "/" + qs.length);
    await expect(page.locator(".qq")).toHaveText(q.q);
    o.types?.add(q.type);
    if (await repondre(page, q, !(o.fautes ?? []).includes(k), k === qs.length - 1)) score++;
  }
  return { score, total: qs.length };
}
/** Premier jour (1…90) dont le quiz contient les quatre types de questions. */
export function jourQuizComplet(): number {
  for (let i = 0; i < 90; i++) if (new Set(buildQuiz(i, 0).map(q => q.type)).size === 4) return i + 1;
  throw new Error("aucun jour ne propose les quatre types de questions");
}

/* ---------- tampon ---------- */
/** Depuis l'accueil (ou la page d'un jour) : tamponne la journée même s'il reste des étapes, puis ferme l'animation. */
export async function tamponnerDepuisLaPage(page: Page, jour: number): Promise<void> {
  await page.getByRole("button", { name: /Tamponner la journée/ }).click();
  const feuille = page.getByRole("dialog", { name: "Tamponner quand même ?" });
  if (await feuille.isVisible().catch(() => false) || await feuille.waitFor({ timeout: 1500 }).then(() => true, () => false)) {
    await feuille.getByRole("button", { name: "Tamponner la journée" }).click();
  }
  const fx = page.getByRole("dialog", { name: "Jour " + jour + " tamponné" });
  await expect(fx).toBeVisible();
  await fx.getByRole("button", { name: "Continuer" }).click();
  await expect(fx).toBeHidden();
}
