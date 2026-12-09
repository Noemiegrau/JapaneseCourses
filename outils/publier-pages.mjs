#!/usr/bin/env node
/* publier-pages.mjs — prépare la version de démonstration sans serveur, pour des pages statiques (GitHub Pages).
     node outils/publier-pages.mjs                      prépare le dossier dist-pages/
     node outils/publier-pages.mjs --base /AutreNom/    si le site n'est pas servi sous /JapaneseCourses/
     node outils/publier-pages.mjs --envoyer            prépare, puis envoie sur la branche gh-pages du dépôt
   Dans cette version, la progression reste dans le navigateur de chaque appareil : rien n'est partagé, et le Mac
   n'a pas besoin d'être allumé. La version complète (base de données commune) se lance avec Lancer.command. */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const baseArg = args.indexOf("--base") >= 0 ? args[args.indexOf("--base") + 1] : "";
const BASE = "/" + (baseArg || "JapaneseCourses").replace(/^\/+|\/+$/g, "") + "/";
const OUT = path.join(ROOT, "dist-pages");
const run = (cmd, a, opt = {}) => execFileSync(cmd, a, { cwd: ROOT, stdio: "inherit", ...opt });

console.log("Compilation pour " + BASE + " …");
run("npx", ["vite", "build"], { env: { ...process.env, PAGES_BASE: BASE, VITE_STATIC: "1" } });

/* sons et photos : servis tels quels, à côté de l'interface */
for (const dir of ["audio", "photos"]) fs.cpSync(path.join(ROOT, dir), path.join(OUT, dir), { recursive: true, filter: f => !path.basename(f).startsWith(".") });
/* la liste des sons et leur révision (calculée sur le dossier d'origine : elle ne change que si un son est refait) */
const { listAudio } = await import(path.join(ROOT, "src/server/sons.ts"));
const sons = listAudio(path.join(ROOT, "audio"));
fs.writeFileSync(path.join(OUT, "audio", "index.json"), JSON.stringify(sons));
/* une adresse d'écran ouverte directement (…/voyage/lieu/aso) n'existe pas comme fichier : GitHub sert alors 404.html */
fs.copyFileSync(path.join(OUT, "index.html"), path.join(OUT, "404.html"));
/* pas de transformation par Jekyll */
fs.writeFileSync(path.join(OUT, ".nojekyll"), "");
let bytes = 0, files = 0;
const walk = d => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) walk(p); else { files++; bytes += fs.statSync(p).size; } } };
walk(OUT);
console.log("\ndist-pages/ prêt : " + files + " fichiers, " + (bytes / 1048576).toFixed(0) + " Mo, " + sons.ids.length + " sons.");

if (args.includes("--envoyer")) {
  const git = (a, opt = {}) => execFileSync("git", a, { encoding: "utf8", ...opt }).trim();
  const remote = git(["remote", "get-url", "origin"], { cwd: ROOT });
  const name = git(["config", "user.name"], { cwd: ROOT }), email = git(["config", "user.email"], { cwd: ROOT });
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "pages-"));
  /* un dépôt à part, avec une seule version : la branche gh-pages ne garde pas l'historique des photos et des sons */
  fs.cpSync(OUT, tmp, { recursive: true });
  const g = a => execFileSync("git", a, { cwd: tmp, stdio: "inherit" });
  g(["init", "-q", "-b", "gh-pages"]);
  g(["config", "user.name", name]); g(["config", "user.email", email]);
  g(["add", "-A"]);
  const msg = (process.env.PAGES_MESSAGE || "Version de démonstration (sans serveur)");
  g(["commit", "-q", "-m", msg]);
  g(["push", "-f", remote, "gh-pages"]);
  fs.rmSync(tmp, { recursive: true, force: true });
  console.log("\nEnvoyé sur la branche gh-pages. Si le site n'apparaît pas : sur GitHub, Settings → Pages → Branch : gh-pages.");
}
