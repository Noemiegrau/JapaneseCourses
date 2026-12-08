#!/usr/bin/env node
/* verifier-credits.mjs — vérifie, auprès de Wikimedia Commons, l'auteur et la licence de chaque photo de la section « Voyage ».
     node outils/verifier-credits.mjs              compare les fiches avec Commons
     node outils/verifier-credits.mjs --corriger   corrige les fiches (auteur, licence, adresse) quand elles diffèrent
   Écrit aussi photos/CREDITS.md (la liste de toutes les photos avec leur auteur et leur licence) et signale les
   fichiers de photos/ qui ne servent à aucune fiche. */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { PLACES } from "../src/shared/places/index.ts";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SRC = path.join(ROOT, "src/shared/places");
const FIX = process.argv.includes("--corriger");
const UA = "CarteJaponApprentissage/1.0 (outil personnel d'apprentissage)";
const FREE = /^(cc0|pdm|public domain|cc[ -]by(-sa)?[ -]\d)/i;
const text = h => String(h ?? "").replace(/<[^>]*>/g, " ").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#0?39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim();
const sleep = ms => new Promise(r => setTimeout(r, ms));
const titleOf = src => { try { return decodeURIComponent(new URL(src).pathname.replace(/^\/wiki\//, "")).replace(/_/g, " "); } catch { return ""; } };

const photos = [];
for (const p of PLACES) for (const ph of p.photos) photos.push({ place: p.id, ...ph, title: titleOf(ph.source) });

const info = new Map();
const titles = [...new Set(photos.map(p => p.title).filter(Boolean))];
for (let i = 0; i < titles.length; i += 40) {
  const part = titles.slice(i, i + 40);
  let j = null;
  for (let k = 0; k < 6 && !j; k++) {
    const r = await fetch("https://commons.wikimedia.org/w/api.php?" + new URLSearchParams({ action: "query", format: "json", formatversion: "2", titles: part.join("|"), prop: "imageinfo", iiprop: "extmetadata|url", iiextmetadatafilter: "LicenseShortName|Artist" }), { headers: { "User-Agent": UA } });
    if (r.ok) j = await r.json(); else await sleep(r.status === 429 ? 10000 * (k + 1) : 2000 * (k + 1));
  }
  if (!j) { console.error("Commons ne répond pas (limite de débit ?). Réessayez plus tard."); process.exit(1); }
  const back = new Map();
  for (const n of j.query?.normalized || []) back.set(n.to, n.from);
  for (const pg of j.query?.pages || []) {
    const ii = pg.imageinfo?.[0];
    info.set(back.get(pg.title) || pg.title, ii ? { license: text(ii.extmetadata?.LicenseShortName?.value), credit: text(ii.extmetadata?.Artist?.value).slice(0, 90) || "Auteur inconnu", source: ii.descriptionurl } : null);
    if (back.has(pg.title)) info.set(pg.title, info.get(back.get(pg.title)));
  }
  await sleep(700);
}

let bad = 0, fixed = 0;
const edits = new Map();
for (const ph of photos) {
  const real = info.get(ph.title);
  if (!real) { bad++; console.log("ERREUR  " + ph.place + " · " + ph.file + " : page introuvable sur Commons (" + (ph.source || "sans adresse") + ")"); continue; }
  if (!FREE.test(real.license)) { bad++; console.log("ERREUR  " + ph.place + " · " + ph.file + " : licence non libre sur Commons (" + real.license + ")"); continue; }
  const diff = [];
  if (ph.credit !== real.credit) diff.push("auteur « " + ph.credit + " » → « " + real.credit + " »");
  if (ph.license !== real.license) diff.push("licence « " + ph.license + " » → « " + real.license + " »");
  if (ph.source !== real.source) diff.push("adresse");
  if (diff.length) {
    console.log((FIX ? "corrigé " : "DIFFÈRE ") + ph.place + " · " + ph.file + " : " + diff.join(" ; "));
    if (FIX) edits.set(ph.file, real); else bad++;
  }
}
if (FIX && edits.size) {
  const q = s => JSON.stringify(s);
  for (const f of fs.readdirSync(SRC).filter(f => f.endsWith(".ts") && !["types.ts", "ruby.ts", "index.ts", "trips.ts"].includes(f))) {
    const file = path.join(SRC, f);
    let s = fs.readFileSync(file, "utf8"), changed = false;
    for (const [name, real] of edits) {
      const at = s.indexOf(q(name));
      if (at < 0) continue;
      /* l'objet de cette photo : de l'accolade qui précède le nom du fichier à celle qui le ferme */
      const start = s.lastIndexOf("{", at), end = s.indexOf("}", at);
      let obj = s.slice(start, end + 1);
      const set = (key, val) => { obj = obj.replace(new RegExp(key + ':\\s*"(?:[^"\\\\]|\\\\.)*"'), key + ": " + q(val)); };
      set("credit", real.credit); set("license", real.license); set("source", real.source);
      s = s.slice(0, start) + obj + s.slice(end + 1);
      changed = true; fixed++;
    }
    if (changed) fs.writeFileSync(file, s);
  }
}

/* fichiers inutilisés, et liste des crédits */
const used = new Set(photos.map(p => p.file));
const orphans = fs.readdirSync(path.join(ROOT, "photos")).filter(f => f.endsWith(".jpg") && !used.has(f));
if (orphans.length) console.log("\nFichiers de photos/ qui ne servent à aucune fiche (" + orphans.length + ") : " + orphans.join(", "));
if (!FIX || !edits.size) {
  const lines = ["# Crédits des photos", "", "Toutes les photos de la section « Voyage » viennent de Wikimedia Commons et sont sous licence libre.", "", "| Fichier | Lieu | Auteur | Licence | Source |", "|---|---|---|---|---|"];
  for (const ph of [...photos].sort((a, b) => a.file.localeCompare(b.file))) lines.push("| " + ph.file + " | " + ph.place + " | " + ph.credit.replace(/\|/g, "/") + " | " + ph.license + " | <" + ph.source + "> |");
  fs.writeFileSync(path.join(ROOT, "photos", "CREDITS.md"), lines.join("\n") + "\n");
}
console.log("\n" + photos.length + " photos contrôlées. " + (FIX ? fixed + " fiche(s) corrigée(s) : relancez sans --corriger pour confirmer." : bad ? bad + " à corriger (relancez avec --corriger)." : "Auteurs et licences conformes à Commons."));
process.exit(bad && !FIX ? 1 : 0);
