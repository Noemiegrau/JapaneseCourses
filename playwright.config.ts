/* playwright.config.ts — tests de bout en bout.
   Un seul serveur (port 8177) est lancé par Playwright, avec une base neuve dans un dossier temporaire créé à chaque
   exécution. Comme tous les tests partagent ce serveur, ils s'exécutent l'un après l'autre (un seul « worker ») et
   chacun remet la progression à zéro par l'API avant de commencer (voir tests/e2e/aides.ts).
   Deux projets : Chromium au format iPhone (390×844, tactile) et WebKit avec le profil d'appareil iPhone. */
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { defineConfig, devices } from "@playwright/test";

const PORT = 8177;
/* le dossier est choisi une seule fois (processus principal) ; les « workers » héritent de la variable */
const DONNEES = (process.env.E2E_DONNEES ??= mkdtempSync(join(tmpdir(), "japonais90-e2e-")));

export default defineConfig({
  testDir: "tests/e2e",
  testMatch: "**/*.spec.ts",
  fullyParallel: false,
  workers: 1,
  retries: 0,
  timeout: 120_000,
  expect: { timeout: 8_000 },
  reporter: [["list"]],
  use: {
    baseURL: "http://127.0.0.1:" + PORT,
    trace: "retain-on-failure",
    locale: "fr-FR",
  },
  webServer: {
    command: `npm run build && node src/server/index.ts --port ${PORT} --sans-navigateur --donnees "${DONNEES}"`,
    url: "http://127.0.0.1:" + PORT + "/api/info",
    reuseExistingServer: false,
    timeout: 240_000,
    stdout: "ignore",
    stderr: "pipe",
  },
  projects: [
    {
      name: "chromium-iphone",
      use: {
        ...devices["Desktop Chrome"],
        viewport: { width: 390, height: 844 },
        deviceScaleFactor: 3,
        isMobile: true,
        hasTouch: true,
      },
    },
    {
      name: "webkit-iphone",
      use: { ...devices["iPhone 14"] },
    },
  ],
});
