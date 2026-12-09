#!/usr/bin/env node
/* couper-mots.mjs — propose où couper les longs mots composés de la section « Voyage » pour les écrire en lettres
   latines : « 知床国立公園 [しれとここくりつこうえん] » → « しれとこ こくりつ こうえん ».
   L'analyseur de macOS découpe le mot ; on reporte ses coupures sur la lecture indiquée dans la fiche.
     node outils/couper-mots.mjs            affiche les propositions (les coupures déjà notées sont gardées)
     node outils/couper-mots.mjs --ecrire   complète src/shared/places/coupes.ts
   Les propositions sont à relire : une coupure fausse se corrige à la main dans coupes.ts (elle ne sera pas écrasée ;
   une valeur égale à la clé veut dire « ne pas couper »). Nécessite macOS et les outils d'Apple. */
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { PLACES, TRIPS, rubyParts } from "../src/shared/places/index.ts";
import { COUPES } from "../src/shared/places/coupes.ts";
import { romaji, checkReadings } from "./verifier-lectures.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const BIN = path.join(ROOT, "node_modules/.cache/lire-japonais");
const OUT = path.join(ROOT, "src/shared/places/coupes.ts");
const MIN = 4;                                         // nombre de caractères à partir duquel on cherche à couper

/* tous les mots annotés assez longs */
const groups = new Map();
const walk = v => {
  if (typeof v === "string") { for (const p of rubyParts(v)) if (p.r && Array.from(p.t).length >= MIN) groups.set(p.t, p.r); }
  else if (Array.isArray(v)) v.forEach(walk);
  else if (v && typeof v === "object") Object.values(v).forEach(walk);
};
PLACES.forEach(walk); TRIPS.forEach(walk);

if (!checkReadings(["{日本|にほん}"])) { console.error("L'analyseur de macOS n'est pas disponible."); process.exit(2); }
const bases = [...groups.keys()];
const toks = execFileSync(BIN, { input: bases.join("\n") + "\n", encoding: "utf8", maxBuffer: 64 << 20 }).split("\n").filter(Boolean).map(l => JSON.parse(l));

const norm = s => s.toLowerCase().replace(/[āīūēō]/g, c => ({ ā: "aa", ī: "ii", ū: "uu", ē: "ee", ō: "oo" })[c]).replace(/[^a-z]/g, "");
function lev(a, b) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[a.length][b.length];
}
/* répartit la lecture entre les morceaux de l'analyseur : le découpage qui ressemble le plus à ses lectures */
function align(reading, latins) {
  const R = Array.from(reading), n = latins.length, L = R.length;
  const okStart = i => i >= L || !"ゃゅょャュョぁぃぅぇぉァィゥェォんンー".includes(R[i]);
  const best = Array.from({ length: n + 1 }, () => Array(L + 1).fill(Infinity)), from = Array.from({ length: n + 1 }, () => Array(L + 1).fill(-1));
  best[0][0] = 0;
  for (let k = 1; k <= n; k++) for (let j = k; j <= L; j++) {
    if (!okStart(j)) continue;
    for (let i = k - 1; i < j; i++) {
      if (best[k - 1][i] === Infinity) continue;
      const c = best[k - 1][i] + lev(norm(romaji(R.slice(i, j).join(""))), norm(latins[k - 1]));
      if (c < best[k][j]) { best[k][j] = c; from[k][j] = i; }
    }
  }
  if (best[n][L] === Infinity) return null;
  const cuts = []; let j = L;
  for (let k = n; k >= 1; k--) { const i = from[k][j]; cuts.unshift(R.slice(i, j).join("")); j = i; }
  return { parts: cuts, cost: best[n][L] };
}

const found = {}, doubt = [];
bases.forEach((base, n) => {
  const reading = groups.get(base);
  const tk = (toks[n] || []).map(([at, len, latin]) => ({ text: base.slice(at, at + len), latin })).filter(t => t.latin);
  if (tk.length < 2) return;
  const a = align(reading, tk.map(t => t.latin));
  if (!a) return;
  /* un morceau d'un seul caractère s'accroche au précédent (suffixe : 市, 寺, 駅…), ou au suivant s'il est en tête */
  const words = [];
  tk.forEach((t, i) => {
    const one = Array.from(t.text).length === 1;
    if (one && words.length) words[words.length - 1] += a.parts[i];
    else if (one && i === 0) words.push("\u0000" + a.parts[i]);
    else if (words.length && words[words.length - 1].startsWith("\u0000")) words[words.length - 1] = words[words.length - 1].slice(1) + a.parts[i];
    else words.push(a.parts[i]);
  });
  const clean = words.map(w => w.replace("\u0000", ""));
  if (clean.length < 2) return;
  found[reading] = clean.join(" ");
  if (a.cost > 0) doubt.push(base + " [" + reading + "] → " + clean.join(" ") + "   (analyseur : " + tk.map(t => t.latin).join(" ") + ")");
});

const merged = { ...found, ...COUPES };
const lines = Object.keys(merged).sort().filter(k => merged[k] !== k || COUPES[k]).map(k => "  " + JSON.stringify(k) + ": " + JSON.stringify(merged[k]) + ",");
console.log(Object.keys(found).length + " mots à couper sur " + bases.length + " mots longs ; " + Object.keys(COUPES).length + " déjà notés.");
if (doubt.length) console.log("\nÀ relire d'abord (lecture de l'analyseur différente) :\n  " + doubt.join("\n  "));
if (process.argv.includes("--ecrire")) {
  const head = fs.readFileSync(OUT, "utf8").split("export const COUPES")[0];
  fs.writeFileSync(OUT, head + "export const COUPES: Record<string, string> = {\n" + lines.join("\n") + "\n};\n");
  console.log("\nÉcrit : " + path.relative(ROOT, OUT));
} else console.log("\n" + Object.entries(found).filter(([k]) => !COUPES[k]).map(([, v]) => v).join("\n"));
