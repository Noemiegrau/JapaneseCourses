#!/usr/bin/env node
/* photo.mjs — cherche et télécharge des photos libres de droits sur Wikimedia Commons, pour la section « Voyage ».

   Chercher (une ou plusieurs requêtes, en anglais ou en japonais) :
     node outils/photo.mjs chercher "Fushimi Inari torii" "伏見稲荷 看板"
   Chercher parmi les photos primées de Commons (« images remarquables », « images de qualité », « images de valeur ») :
     node outils/photo.mjs belles "Kinkaku-ji" "Itsukushima torii"
   Télécharger (paires « titre du fichier » + « nom local », sans extension) :
     node outils/photo.mjs prendre "File:Exemple.jpg" kyoto-fushimi-inari-1 "File:Autre.jpg" kyoto-fushimi-inari-2

   Seules les licences libres sont acceptées (CC0, domaine public, CC BY, CC BY-SA). La photo est enregistrée dans
   photos/<nom>.jpg (1280 px au plus) ; l'outil affiche sa fiche (auteur, licence, page d'origine) à recopier. */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DIR = path.join(ROOT, "photos");
const UA = "CarteJaponApprentissage/1.0 (outil personnel d'apprentissage)";
const API = "https://commons.wikimedia.org/w/api.php";
const FREE = /^(cc0|pdm|public domain|cc[ -]by(-sa)?[ -]\d)/i;

const text = h => String(h ?? "").replace(/<[^>]*>/g, " ").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#0?39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim();
const sleep = ms => new Promise(r => setTimeout(r, ms));

async function api(params) {
  const u = API + "?" + new URLSearchParams({ format: "json", formatversion: "2", ...params });
  for (let i = 0; ; i++) {
    const r = await fetch(u, { headers: { "User-Agent": UA } });
    if (r.ok) return r.json();
    if (i >= 5) throw new Error("Commons a répondu " + r.status);
    await sleep(r.status === 429 ? 8000 * (i + 1) : 1500 * (i + 1));
  }
}
const meta = ii => {
  const m = ii.extmetadata || {};
  const prize = text(m.Assessments?.value).split("|").filter(Boolean).map(a => ({ featured: "REMARQUABLE", quality: "qualité", valued: "valeur", poty: "IMAGE DE L'ANNÉE", potd: "image du jour" })[a] || a).join("+");
  return { license: text(m.LicenseShortName?.value), credit: text(m.Artist?.value).slice(0, 90) || "Auteur inconnu", desc: text(m.ImageDescription?.value), prize };
};

const PRIZED = " haswbstatement:P6731=Q63348049|P6731=Q63348069|P6731=Q63348040";
async function search(q, prized = false) {
  const j = await api({ action: "query", generator: "search", gsrsearch: q + (prized ? PRIZED : "") + " filetype:bitmap", gsrnamespace: "6", gsrlimit: prized ? "30" : "20", prop: "imageinfo", iiprop: "extmetadata|size|mime", iiextmetadatafilter: "LicenseShortName|Artist|ImageDescription|Assessments" });
  const pages = (j.query?.pages || []).sort((a, b) => a.index - b.index);
  console.log("\n== " + q + (prized ? " (photos primées)" : "") + " ==");
  let n = 0;
  for (const p of pages) {
    const ii = p.imageinfo?.[0]; if (!ii) continue;
    const m = meta(ii);
    if (ii.mime !== "image/jpeg" || ii.width < 1000 || !FREE.test(m.license)) continue;
    console.log(p.title + " | " + ii.width + "x" + ii.height + (ii.width >= ii.height * 1.15 ? " paysage" : ii.height >= ii.width * 1.15 ? " portrait" : " carré") + (m.prize ? " | " + m.prize : "") + " | " + m.license + " | " + m.credit.slice(0, 40) + " | " + m.desc.slice(0, 130));
    if (++n >= (prized ? 16 : 12)) break;
  }
  if (!n) console.log(prized ? "(aucune photo primée pour ces mots : essayez un nom plus court ou plus général, en anglais ou en japonais, sinon la commande « chercher »)" : "(aucune photo libre trouvée : essayez d'autres mots, en anglais ou en japonais)");
}

async function take(title, name) {
  if (!/^[a-z0-9-]{3,60}$/.test(name)) throw new Error("nom local invalide (minuscules, chiffres, tirets) : " + name);
  if (!/^File:/i.test(title)) title = "File:" + title;
  const j = await api({ action: "query", titles: title, prop: "imageinfo", iiprop: "extmetadata|size|mime|url", iiurlwidth: "1280" });
  const p = j.query?.pages?.[0], ii = p?.imageinfo?.[0];
  if (!ii) throw new Error("fichier introuvable sur Commons : " + title);
  const m = meta(ii);
  if (!FREE.test(m.license)) throw new Error("licence non libre (" + (m.license || "inconnue") + ") : " + title);
  if (!/^image\/(jpeg|png)$/.test(ii.mime)) throw new Error("format non pris en charge (" + ii.mime + ") : " + title);
  const url = ii.width > 1280 && ii.thumburl ? ii.thumburl : ii.url;
  const tmp = path.join(os.tmpdir(), "photo-" + process.pid + "-" + name);
  let buf = null;
  for (let i = 0; i < 6 && !buf; i++) {
    const r = await fetch(url, { headers: { "User-Agent": UA } });
    if (r.ok) buf = Buffer.from(await r.arrayBuffer()); else await sleep(r.status === 429 ? 10000 * (i + 1) : 2000 * (i + 1));
  }
  if (!buf) throw new Error("téléchargement impossible : " + title);
  fs.mkdirSync(DIR, { recursive: true });
  fs.writeFileSync(tmp, buf);
  const out = path.join(DIR, name + ".jpg");
  execFileSync("sips", ["-s", "format", "jpeg", "-s", "formatOptions", "68", "-Z", "1280", tmp, "--out", out], { stdio: "ignore" });
  fs.rmSync(tmp, { force: true });
  const dim = execFileSync("sips", ["-g", "pixelWidth", "-g", "pixelHeight", out], { encoding: "utf8" });
  const w = Number(/pixelWidth: (\d+)/.exec(dim)?.[1]), h = Number(/pixelHeight: (\d+)/.exec(dim)?.[1]);
  const photo = { file: name + ".jpg", alt: "", credit: m.credit, license: m.license, source: ii.descriptionurl };
  console.log(JSON.stringify(photo) + "   // " + w + "x" + h + ", " + Math.round(fs.statSync(out).size / 1024) + " Ko — " + m.desc.slice(0, 100));
}

const [cmd, ...rest] = process.argv.slice(2);
try {
  if ((cmd === "chercher" || cmd === "belles") && rest.length) { for (const q of rest) { await search(q, cmd === "belles"); await sleep(1200); } }
  else if (cmd === "prendre" && rest.length && rest.length % 2 === 0) {
    for (let i = 0; i < rest.length; i += 2) { try { await take(rest[i], rest[i + 1]); } catch (e) { console.log("ÉCHEC " + rest[i + 1] + " : " + e.message); } await sleep(1500); }
  } else { console.log('Usage :\n  node outils/photo.mjs chercher "requête" ["autre requête"…]\n  node outils/photo.mjs belles "requête" ["autre requête"…]   (photos primées seulement)\n  node outils/photo.mjs prendre "File:Titre.jpg" nom-local ["File:Autre.jpg" autre-nom…]'); process.exit(2); }
} catch (e) { console.error("Erreur : " + e.message); process.exit(1); }
