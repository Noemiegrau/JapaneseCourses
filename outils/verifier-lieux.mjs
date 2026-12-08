#!/usr/bin/env node
/* verifier-lieux.mjs — contrôle les fiches de la section « Voyage » (src/shared/places/*.ts).
     node outils/verifier-lieux.mjs            tout vérifier
     node outils/verifier-lieux.mjs kyoto      seulement le fichier src/shared/places/kyoto.ts
   « ERREUR » : à corriger. « à voir » : conseil. Le code de sortie vaut 1 s'il reste une erreur. */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SRC = path.join(ROOT, "src/shared/places");
const only = process.argv[2];
const SKIP = new Set(["types", "ruby", "index", "trips"]);
const files = fs.readdirSync(SRC).filter(f => f.endsWith(".ts")).map(f => f.slice(0, -3)).filter(f => !SKIP.has(f));
if (only && !files.includes(only)) { console.error("Fichier inconnu : " + only + ".ts (existants : " + files.join(", ") + ")"); process.exit(2); }

const BOX = { // [lat min, lat max, lng min, lng max]
  hokkaido: [41.3, 45.6, 139.3, 146], tohoku: [36.7, 41.6, 139, 142.2], kanto: [34.8, 37.2, 138.3, 141],
  chubu: [34.5, 38.6, 135.4, 139.9], kansai: [33.4, 35.8, 134.2, 136.9], chugoku: [33.7, 35.7, 130.7, 134.6],
  shikoku: [32.6, 34.6, 132, 134.9], kyushu: [30, 34.8, 128.5, 132.2], okinawa: [24, 27.9, 122.9, 131.4],
};
const KINDS = ["temple", "sanctuaire", "chateau", "nature", "ville", "gare", "restaurant", "marche", "musee", "onsen", "histoire", "festival", "quartier"];
const RTYPES = ["panneau", "menu", "billet", "annonce", "ema", "omikuji", "dialogue", "affiche", "plan", "enseigne"];
const FREE = /^(cc0|pdm|public domain|cc[ -]by(-sa)?[ -]\d)/i;
const KANJI = /[㐀-鿿豈-﫿々〆ヶ]/;
const GROUP = /\{([^|{}]+)\|([^|{}]+)\}/g;

let errors = 0, warns = 0;
const err = (id, m) => { errors++; console.log("ERREUR  " + id + " : " + m); };
const warn = (id, m) => { warns++; console.log("à voir  " + id + " : " + m); };
const words = s => String(s || "").trim().split(/\s+/).filter(Boolean).length;

function ruby(id, where, s) {
  if (typeof s !== "string" || !s.trim()) { err(id, where + " : texte japonais vide"); return; }
  for (const m of s.matchAll(GROUP)) {
    if (!/^[぀-ヿー・\s]+$/.test(m[2])) err(id, where + " : lecture « " + m[2] + " » à écrire en kana uniquement");
    if (!KANJI.test(m[1])) warn(id, where + " : « " + m[1] + " » n'a pas de kanji, la lecture est inutile");
  }
  const rest = s.replace(GROUP, "");
  if (/[{}|]/.test(rest)) err(id, where + " : accolades mal formées dans « " + s + " »");
  const k = rest.match(new RegExp(KANJI.source, "g"));
  if (k) err(id, where + " : kanji sans lecture (" + [...new Set(k)].join("") + ") dans « " + s + " » — écrire {漢字|かんじ}");
}
const fr = (id, where, s) => { if (typeof s !== "string" || !s.trim()) err(id, where + " : texte français manquant"); else if (/TODO|à compléter|lorem/i.test(s)) err(id, where + " : texte provisoire"); };

const seen = new Map(), stats = { region: {}, kind: {}, level: {}, story: 0, photos: 0, readings: 0, lines: 0 };
for (const f of files) {
  let mod;
  try { mod = await import(pathToFileURL(path.join(SRC, f + ".ts")).href); }
  catch (e) { errors++; console.log("ERREUR  " + f + ".ts : le fichier ne se charge pas — " + String(e.message).split("\n")[0]); continue; }
  const list = Object.values(mod).find(Array.isArray) || [];
  const check = !only || only === f;
  if (check) console.log("\n— " + f + ".ts : " + list.length + " lieu(x)");
  for (const p of list) {
    const id = p?.id || "(sans id)";
    if (seen.has(id)) err(id, "identifiant déjà utilisé dans " + seen.get(id) + ".ts");
    seen.set(id, f);
    if (!check) continue;
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(id) || id.length < 3 || id.length > 60) err(id, "identifiant : minuscules, chiffres et tirets (ex. kyoto-fushimi-inari)");
    ruby(id, "name.jp", p.name?.jp); fr(id, "name.fr", p.name?.fr);
    ruby(id, "pref", p.pref); ruby(id, "city.jp", p.city?.jp); fr(id, "city.fr", p.city?.fr);
    const b = BOX[p.region];
    if (!b) err(id, "région inconnue : " + p.region);
    else if (!(p.lat >= b[0] && p.lat <= b[1] && p.lng >= b[2] && p.lng <= b[3])) err(id, "coordonnées (" + p.lat + ", " + p.lng + ") hors de la région " + p.region + " : vérifier latitude/longitude");
    if (!KINDS.includes(p.kind)) err(id, "genre inconnu : " + p.kind);
    if (![1, 2, 3].includes(p.level)) err(id, "niveau : 1, 2 ou 3");
    fr(id, "tagline", p.tagline); fr(id, "intro", p.intro);
    if (words(p.tagline) > 16) warn(id, "accroche un peu longue (" + words(p.tagline) + " mots)");
    if (words(p.intro) < 30 || words(p.intro) > 110) warn(id, "présentation de " + words(p.intro) + " mots (visé : 40 à 90)");
    if (p.culture !== undefined) { fr(id, "culture", p.culture); if (words(p.culture) < 30 || words(p.culture) > 120) warn(id, "note de culture de " + words(p.culture) + " mots (visé : 40 à 100)"); }

    if (!Array.isArray(p.photos) || !p.photos.length) err(id, "aucune photo");
    for (const [i, ph] of (p.photos || []).entries()) {
      const w = "photo " + i;
      if (!ph.file || !fs.existsSync(path.join(ROOT, "photos", ph.file))) err(id, w + " : fichier absent de photos/ (" + ph.file + ")");
      fr(id, w + " alt", ph.alt);
      if (!ph.credit) err(id, w + " : auteur manquant");
      if (!FREE.test(ph.license || "")) err(id, w + " : licence non reconnue (" + ph.license + ")");
      if (!/^https:\/\/commons\.wikimedia\.org\/wiki\/File:/.test(ph.source || "")) err(id, w + " : la source doit être la page Wikimedia Commons de la photo");
      stats.photos++;
    }

    if (!Array.isArray(p.readings) || !p.readings.length) err(id, "aucun texte à lire");
    else if (p.readings.length < 2) warn(id, "un seul texte à lire (visé : 2 ou 3)");
    for (const [i, r] of (p.readings || []).entries()) {
      const w = "texte " + i;
      if (!RTYPES.includes(r.type)) err(id, w + " : type inconnu (" + r.type + ")");
      fr(id, w + " titre", r.title);
      if (r.photo !== undefined && !(Number.isInteger(r.photo) && r.photo >= 0 && r.photo < (p.photos || []).length)) err(id, w + " : « photo » ne désigne aucune photo du lieu");
      if (!Array.isArray(r.lines) || r.lines.length < 2) err(id, w + " : au moins 2 lignes");
      for (const [k, l] of (r.lines || []).entries()) { ruby(id, w + " ligne " + k, l.jp); fr(id, w + " ligne " + k + " (fr)", l.fr); stats.lines++; }
      for (const [k, wd] of (r.words || []).entries()) { ruby(id, w + " mot " + k, wd?.[0]); fr(id, w + " mot " + k + " (fr)", wd?.[1]); }
      stats.readings++;
    }

    if (p.story) {
      const s = p.story; stats.story++;
      fr(id, "histoire titre", s.title); fr(id, "histoire date", s.when); fr(id, "histoire époque (fr)", s.eraFr); fr(id, "histoire récit", s.text);
      ruby(id, "histoire époque", s.era);
      if (!Number.isInteger(s.year) || s.year < -15000 || s.year > 2026) err(id, "histoire : année de classement invalide (" + s.year + ")");
      if (words(s.text) < 60 || words(s.text) > 200) warn(id, "récit de " + words(s.text) + " mots (visé : 80 à 160)");
      for (const [k, l] of (s.lines || []).entries()) { ruby(id, "histoire ligne " + k, l.jp); fr(id, "histoire ligne " + k + " (fr)", l.fr); }
    }

    if (!Array.isArray(p.quiz) || p.quiz.length < 2) err(id, "au moins 2 questions");
    for (const [i, q] of (p.quiz || []).entries()) {
      const w = "question " + i;
      fr(id, w, q.q);
      if (!Array.isArray(q.options) || q.options.length < 3 || q.options.length > 4) err(id, w + " : 3 ou 4 réponses possibles");
      else if (new Set(q.options).size !== q.options.length) err(id, w + " : réponses en double");
      if (!(Number.isInteger(q.answer) && q.answer >= 0 && q.answer < (q.options || []).length)) err(id, w + " : indice de la bonne réponse invalide");
      for (const o of q.options || []) if (KANJI.test(String(o).replace(GROUP, ""))) warn(id, w + " : réponse avec kanji sans lecture (« " + o + " »)");
    }
    for (const k of ["region", "kind", "level"]) stats[k][p[k]] = (stats[k][p[k]] || 0) + 1;
  }
}
/* les voyages : chaque étape doit être un lieu existant */
if (!only && fs.existsSync(path.join(SRC, "trips.ts"))) {
  const { TRIPS } = await import(pathToFileURL(path.join(SRC, "trips.ts")).href);
  console.log("\n— trips.ts : " + TRIPS.length + " voyage(s)");
  for (const t of TRIPS) {
    ruby("voyage " + t.id, "jp", t.jp); fr("voyage " + t.id, "titre", t.title); fr("voyage " + t.id, "présentation", t.intro);
    for (const id of t.places) if (!seen.has(id)) warn("voyage " + t.id, "étape sans fiche (pour l'instant) : " + id);
  }
}
console.log("\n" + (only ? only + ".ts" : "Tous les fichiers") + " — régions : " + JSON.stringify(stats.region) + "\ngenres : " + JSON.stringify(stats.kind) + "\nniveaux : " + JSON.stringify(stats.level) +
  "\n" + stats.photos + " photos, " + stats.readings + " textes (" + stats.lines + " lignes), " + stats.story + " récits d'histoire");
console.log(errors ? "\n" + errors + " ERREUR(S) à corriger, " + warns + " point(s) à voir." : "\nAucune erreur" + (warns ? ", " + warns + " point(s) à voir." : "."));
process.exit(errors ? 1 : 0);
