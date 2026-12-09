/* aides.ts — ce que tous les tests de bout en bout partagent :
   - le « test » enrichi : remise à zéro de la progression par l'API avant chaque test, appareil déjà configuré
     (sauf pour l'accueil), surveillance des erreurs de console et des requêtes en échec ;
   - un petit client de l'API (état, actions) ;
   - des gestes réutilisables (toucher le pied de page d'un exercice, tracer sur le pad, couper l'API…). */
import { expect, test as base } from "@playwright/test";
import type { Browser, BrowserContext, Locator, Page } from "@playwright/test";
import type { Action, Envelope, Snapshot } from "../../src/shared/actions.ts";
import type { Profile } from "../../src/shared/state.ts";
import { addD, today } from "../../src/shared/core.ts";

export { expect };
export type { Snapshot, Action, Profile };

/* ---------- API ---------- */
export const PRENOMS = { a: "Aiko", b: "Ben" } as const;
const ALPHABET = "abcdefghijklmnopqrstuvwxyz0123456789";
export const uid = (): string => Array.from({ length: 16 }, () => ALPHABET[Math.floor(Math.random() * ALPHABET.length)]).join("");

export interface Api {
  etat(): Promise<Snapshot>;
  envoyer(...actions: Action[]): Promise<{ results: { uid: string; ok: boolean; error?: string }[]; snapshot: Snapshot }>;
  remettreAZero(prenoms?: boolean): Promise<void>;
  /** attend que la condition soit vraie sur l'état du serveur */
  attendre<T>(lire: (s: Snapshot) => T, attendu: T, message?: string): Promise<void>;
}
type Requete = { get(url: string): Promise<{ json(): Promise<unknown>; ok(): boolean }>; post(url: string, o: { data: unknown }): Promise<{ json(): Promise<unknown>; ok(): boolean }> };

export function clientApi(request: Requete): Api {
  const api: Api = {
    async etat() {
      const r = await request.get("/api/etat");
      expect(r.ok()).toBeTruthy();
      return await r.json() as Snapshot;
    },
    async envoyer(...actions) {
      const actionsEnv: Envelope[] = actions.map(action => ({ uid: uid(), by: "a", device: "e2e", action }));
      const r = await request.post("/api/actions", { data: { actions: actionsEnv } });
      expect(r.ok()).toBeTruthy();
      return await r.json() as { results: { uid: string; ok: boolean; error?: string }[]; snapshot: Snapshot };
    },
    async remettreAZero(prenoms = true) {
      const acts: Action[] = [{ type: "reset" }];
      if (prenoms) acts.push({ type: "name", who: "a", name: PRENOMS.a }, { type: "name", who: "b", name: PRENOMS.b });
      await api.envoyer(...acts);
    },
    async attendre(lire, attendu, message) {
      await expect.poll(async () => lire(await api.etat()), { message, timeout: 15_000 }).toEqual(attendu);
    },
  };
  return api;
}

/* ---------- surveillance ---------- */
export interface Surveillance {
  /** ce qui a été vu (erreurs de console, erreurs de page, requêtes en échec, réponses ≥ 400) */
  vus: string[];
  /** instants (ms) où une page a changé d'adresse par une vraie navigation */
  navigations: number[];
  /** motifs de problèmes attendus dans ce test (ex. : coupure volontaire de l'API) */
  toleres: RegExp[];
}
const TUILES = /cyberjapandata\.gsi\.go\.jp/;
/** Ce que le navigateur signale quand on quitte une page pendant que l'un de ses morceaux de code (chargé à la demande)
    est encore en route : requête annulée, ou « Importing a module script failed ». Toléré seulement autour d'une navigation. */
const MORCEAU_INTERROMPU = /assets\/[^ ]+\.js \((cancelled|net::ERR_ABORTED)\)|Importing a module script failed|dynamically imported module|ErrorBoundary: TypeError: Importing/;

export function surveiller(page: Page, s: Surveillance): void {
  const noter = (t: string) => { s.vus.push(t + (MORCEAU_INTERROMPU.test(t) ? " [interrompu @" + Date.now() + "]" : "")); };
  page.on("framenavigated", f => { if (f === page.mainFrame()) s.navigations.push(Date.now()); });
  page.on("console", m => {
    if (m.type() !== "error") return;
    if (TUILES.test(m.location().url) || TUILES.test(m.text())) return;
    noter("console : " + m.text() + (m.location().url ? " (" + m.location().url + ")" : ""));
  });
  page.on("pageerror", e => noter("erreur de page : " + e.message));
  page.on("requestfailed", r => {
    if (TUILES.test(r.url())) return;
    const err = r.failure()?.errorText ?? "";
    /* lecture d'un son interrompue (le son suivant démarre, ou l'écran change) : requête de média annulée */
    if ((r.resourceType() === "media" || /^blob:/.test(r.url())) && /abort|cancel|annul/i.test(err)) return;
    /* lectures de l'API interrompues par un rechargement ou une fermeture de page (dont le flux d'événements,
       toujours ouvert) : le navigateur les annule, ce n'est pas une panne */
    if (r.method() === "GET" && /\/api\/(flux|info|audio|etat)$|\/(audio|photos)\/[^/]+\.(m4a|jpe?g|png|webp)(\?[^/]*)?$/.test(r.url()) && /abort|cancel|annul/i.test(err)) return;
    noter("requête en échec : " + r.method() + " " + r.url() + " (" + err + ")");
  });
  page.on("response", r => {
    if (TUILES.test(r.url())) return;
    if (r.status() >= 400) noter("réponse " + r.status() + " : " + r.url());
  });
}

/* ---------- le test enrichi ---------- */
interface Options {
  /** l'accueil de la première ouverture a déjà été fait sur cet appareil (par défaut : oui) */
  accueilFait: boolean;
  /** qui tient l'appareil au départ */
  profil: Profile;
  /** remettre les prénoms « Aiko » et « Ben » avant le test (par défaut : oui) */
  prenoms: boolean;
}
interface Fixtures {
  api: Api;
  surveillance: Surveillance;
  remise: void;
  /** ouvre un second appareil (autre contexte de navigateur), surveillé lui aussi */
  autreAppareil: (profil?: Profile) => Promise<Page>;
}

const CLE_APPAREIL = "japonais90.appareil";
export async function configurerAppareil(context: BrowserContext, profil: Profile, extra: Record<string, unknown> = {}): Promise<void> {
  await context.addInitScript(([cle, valeur]) => {
    /* seulement à la toute première ouverture : les changements faits ensuite par l'appli sont conservés */
    try {
      if (localStorage.getItem(cle!) === null) localStorage.setItem(cle!, valeur!);
    } catch { /* about:blank : pas de stockage, rien à préparer */ }
  }, [CLE_APPAREIL, JSON.stringify({ who: profil, theme: "auto", slow: false, dir: "jf", ready: true, hide: false, ...extra })] as const);
}

export const test = base.extend<Fixtures & Options>({
  accueilFait: [true, { option: true }],
  profil: ["a", { option: true }],
  prenoms: [true, { option: true }],

  api: async ({ request }, use) => { await use(clientApi(request)); },
  // eslint-disable-next-line no-empty-pattern -- Playwright exige une déstructuration ici, même vide
  surveillance: [async ({}, use) => {
    const s: Surveillance = { vus: [], navigations: [], toleres: [] };
    await use(s);
    const graves = s.vus.filter(v => {
      if (s.toleres.some(re => re.test(v))) return false;
      const m = v.match(/\[interrompu @(\d+)\]$/);
      return !(m && s.navigations.some(t => Math.abs(t - Number(m[1])) < 2500));
    });
    expect(graves, "erreurs de console ou requêtes en échec").toEqual([]);
  }, { auto: true }],
  remise: [async ({ api, prenoms }, use) => {
    await api.remettreAZero(prenoms);
    await use();
  }, { auto: true }],

  page: async ({ page, context, accueilFait, profil, surveillance, remise: _remise }, use) => {
    surveiller(page, surveillance);
    if (accueilFait) await configurerAppareil(context, profil);
    await use(page);
  },

  autreAppareil: async ({ browser, surveillance }, use) => {
    const ouverts: BrowserContext[] = [];
    await use(async (profil = "b") => {
      const ctx = await browser.newContext();
      ouverts.push(ctx);
      await configurerAppareil(ctx, profil);
      const p = await ctx.newPage();
      surveiller(p, surveillance);
      return p;
    });
    for (const c of ouverts) await c.close();
  },
});

export type { Browser, BrowserContext, Locator, Page };

/* ---------- gestes ---------- */
/** Ouvre une adresse et attend que la progression soit arrivée (l'écran « Chargement… » a disparu). */
export async function ouvrir(page: Page, chemin: string): Promise<void> {
  /* une feuille qu'on vient de fermer retire son entrée d'historique (history.back) au tour suivant : on la laisse
     finir, sinon ce retour en arrière annulerait la navigation qu'on lance aussitôt */
  if (page.url().startsWith("http")) await page.waitForFunction(() => !(history.state && (history.state as { jpSheet?: number }).jpSheet === 1));
  await page.goto(chemin);
  await attendreChargement(page);
}
export async function attendreChargement(page: Page): Promise<void> {
  await expect(page.locator("#view .boot")).toHaveCount(0);
  await expect(page.locator("#tabs")).toBeAttached();
}

/** Le toast courant (message + bouton d'action). */
export const toast = (page: Page): Locator => page.locator("#toast");
export async function annulerParToast(page: Page, message: string | RegExp): Promise<void> {
  const t = toast(page);
  await expect(t).toContainText(message);
  await t.getByRole("button", { name: "Annuler" }).click();
}

/** Le pied de page des exercices ignore les touchers pendant 350 ms après chaque changement de bouton (garde anti
    double toucher). On retouche donc tant que l'effet attendu n'est pas visible, au lieu d'attendre un délai fixe. */
export async function toucherPuisVoir(bouton: Locator, effet: () => Promise<void>): Promise<void> {
  await expect(async () => {
    if (await bouton.count()) await bouton.first().click({ timeout: 1500 });
    await effet();
  }).toPass({ timeout: 10_000, intervals: [100, 200, 400] });
}
/** Touche un bouton ou lien du pied de page et attend que l'adresse change. */
export async function suivre(page: Page, bouton: Locator, adresse: RegExp | string): Promise<void> {
  await toucherPuisVoir(bouton, async () => { await expect(page).toHaveURL(adresse, { timeout: 450 }); });
}

/** La journée réelle (le jour change à 4 h) et le lendemain, comme les calcule l'appli. */
export const aujourdhui = (): string => today();
export const demain = (): string => addD(today(), 1);
/** Midi d'une date « AAAA-MM-JJ », en heure locale. */
export const midi = (date: string): Date => { const [y, m, d] = date.split("-").map(Number); return new Date(y!, m! - 1, d!, 12, 0, 0); };

/** Le canvas contient-il quelque chose de dessiné ? */
export async function toileDessinee(toile: Locator): Promise<boolean> {
  return await toile.evaluate((c: HTMLCanvasElement) => {
    const ctx = c.getContext("2d");
    if (!ctx) return false;
    const d = ctx.getImageData(0, 0, c.width, c.height).data;
    for (let i = 3; i < d.length; i += 4) if (d[i]! > 0) return true;
    return false;
  });
}
/** Trace un trait en forme de « Z » sur une zone d'écriture (au doigt si le navigateur le permet, sinon à la souris). */
export async function tracer(page: Page, toile: Locator): Promise<void> {
  /* la feuille d'écriture glisse en entrant : on attend que la zone ait cessé de bouger */
  await toile.evaluate((el: Element) => new Promise<void>(fin => {
    let derniere = "", stable = 0;
    const regarder = () => {
      const r = el.getBoundingClientRect(), k = r.top + "," + r.left + "," + r.width + "," + r.height;
      stable = k === derniere ? stable + 1 : 0;
      derniere = k;
      if (stable >= 4) fin(); else requestAnimationFrame(regarder);
    };
    regarder();
  }));
  const b = await toile.boundingBox();
  if (!b) throw new Error("zone d'écriture introuvable");
  const pts = [[0.25, 0.3], [0.75, 0.3], [0.25, 0.7], [0.75, 0.7]].map(([x, y]) => ({ x: b.x + b.width * x!, y: b.y + b.height * y! }));
  const brut = page.context().browser()?.browserType().name() === "chromium";
  if (brut) {
    const cdp = await page.context().newCDPSession(page);
    const touch = async (type: "touchStart" | "touchMove" | "touchEnd", p?: { x: number; y: number }) =>
      cdp.send("Input.dispatchTouchEvent", { type, touchPoints: p ? [{ x: p.x, y: p.y, id: 1 }] : [] });
    await touch("touchStart", pts[0]);
    for (const p of pts.slice(1)) {
      for (let k = 1; k <= 6; k++) {
        const a = pts[pts.indexOf(p) - 1]!;
        await touch("touchMove", { x: a.x + (p.x - a.x) * k / 6, y: a.y + (p.y - a.y) * k / 6 });
      }
    }
    await touch("touchEnd");
    await cdp.detach();
    return;
  }
  await page.mouse.move(pts[0]!.x, pts[0]!.y);
  await page.mouse.down();
  for (const p of pts.slice(1)) await page.mouse.move(p.x, p.y, { steps: 6 });
  await page.mouse.up();
}

/** Coupe l'accès à l'API (comme un Mac éteint). Renvoie la fonction qui le rétablit. */
export async function couperApi(page: Page): Promise<() => Promise<void>> {
  const gestionnaire = (route: { abort(): Promise<void> }) => route.abort();
  await page.route("**/api/**", gestionnaire);
  return async () => {
    await page.unroute("**/api/**", gestionnaire);
    /* ce que fait le navigateur quand le réseau revient */
    await page.evaluate(() => { window.dispatchEvent(new Event("online")); });
  };
}
/** Ce que provoque une coupure volontaire de l'API, à tolérer dans le test. */
export const COUPURE_API: RegExp[] = [/\/api\//, /Failed to load resource/, /net::ERR_FAILED/];

/* ---------- son ---------- */
export interface Lecture { src: string; rate: number }
/** Note chaque lecture lancée par l'appli (à appeler avant d'ouvrir la page). Les silences de déverrouillage (data:) et
    la cloche du minuteur (blob: audio/wav, data:) ne comptent pas : seules restent les adresses des sons enregistrés. */
export async function espionnerSons(page: Page): Promise<() => Promise<Lecture[]>> {
  await page.addInitScript(() => {
    const w = window as unknown as { __lectures: { src: string; rate: number }[] };
    w.__lectures = [];
    const play = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function (this: HTMLMediaElement) {
      w.__lectures.push({ src: this.src, rate: this.playbackRate });
      return play.call(this);
    };
  });
  return async () => await page.evaluate(() => (window as unknown as { __lectures: { src: string; rate: number }[] }).__lectures);
}
