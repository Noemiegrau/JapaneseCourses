#!/usr/bin/env node
/* Génère un fichier audio par texte japonais du programme et de la section « Voyage », avec la voix japonaise du Mac.

   Usage :  node outils/generer-audio.mjs            (ne refait que ce qui manque)
            node outils/generer-audio.mjs --force    (refait tout, par ex. après avoir installé une meilleure voix)
            node outils/generer-audio.mjs --voix "Kyoko (Premium)"
            node outils/generer-audio.mjs --sons-isoles   (refait seulement les kana isolés)

   Pourquoi des fichiers plutôt que la synthèse vocale du navigateur :
   - le début d'un son très court est mangé sur iPhone : ici chaque son est précédé et suivi de silence, et remis
     au même volume que les autres ;
   - un kana isolé garde sa durée naturelle (か ≈ 190 ms). Seules les voyelles seules, que la voix expédie en
     110 ms, sont tenues un peu plus (≈ 170 ms) : assez pour être entendues, trop peu pour sonner « aa » ;
   - へ seul est lu « e » par la voix : on force « he » ; la particule へ est forcée en « e » ;
   - le son est identique sur tous les appareils et ne dépend pas de la voix installée sur le téléphone.

   Nécessite macOS (commandes `say` et `afconvert`). */
import { execFile, execFileSync } from "node:child_process";
import { promisify } from "node:util";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

import * as Core from "../src/shared/core.ts";
import { PLACES, TRIPS, rubyKana, rubyPlain } from "../src/shared/places/index.ts";
import { checkReadings } from "./verifier-lectures.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT = path.join(ROOT, "audio");
const run = promisify(execFile);
const args = process.argv.slice(2);
const FORCE = args.includes("--force");
const argOf = n => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : null; };
const JOBS = +(argOf("--jobs") || Math.max(2, Math.min(8, os.cpus().length - 2)));
const ONLY = argOf("--seulement");           // pour tester : ne traite que les clés contenant ce texte
const MORAS = args.includes("--sons-isoles"); // refait seulement les kana isolés (あ, か, きゃ…)
const SR = 22050;

/* ---------- choix de la voix ---------- */
function pickVoice() {
  const forced = argOf("--voix"); if (forced) return forced;
  const robots = /^(Eddy|Flo|Grandma|Grandpa|Reed|Rocko|Sandy|Shelley)\b/;
  const list = execFileSync("say", ["-v", "?"], { encoding: "utf8" }).split("\n")
    .map(l => l.match(/^(.+?)\s+ja_JP\b/)).filter(Boolean).map(m => m[1].trim()).filter(n => !robots.test(n));
  if (!list.length) throw new Error("Aucune voix japonaise installée. Réglages Système > Accessibilité > Contenu énoncé > Voix du système > Gérer les voix > Japonais.");
  const score = n => (/premium/i.test(n) ? 30 : /enhanced|amélior|optimis/i.test(n) ? 20 : 10) + (/kyoko/i.test(n) ? 1 : 0);
  return list.sort((a, b) => score(b) - score(a))[0];
}
const VOICE = pickVoice();

/* ---------- texte envoyé à la voix ---------- */
const isMora = t => /^[ぁ-ゖァ-ヺ][ゃゅょャュョァィゥェォ]?$/.test(t);
const PART = /(?<=[ぁ-ゖァ-ヺー一-鿿])は(?=[\s、。？！?!]|$)/g;   // は en fin de mot = particule probable
/* textes de la section « Voyage » : ce que la voix doit lire quand elle lirait un kanji autrement que la fiche */
const SPEECH = new Map();
/* la lecture tout en kana des mêmes textes : solution de secours quand la voix reste muette sur un mot */
const KANA = new Map();
/* Durée d'un son isolé : en dessous de MORA_MIN de voix, on prend la version tenue (あー) et on n'en garde que
   MORA_HOLD, fondu compris. Une voyelle brève reste brève : あー entier s'entendrait « aa », un autre mot. */
const MORA_MIN = 0.16, MORA_HOLD = 0.17, MORA_FADE = 0.05;
function synthPlan(key) {
  if (isMora(key)) {                                   // son isolé : tel que la voix le dit
    let t = key; if (t === "へ") t = "ヘ"; if (t === "を" || t === "ヲ") t = "お";
    return { text: t, held: t === "ん" || t === "ン" ? "んん" : t + "ー", rate: 100, mora: true };
  }
  /* particule へ (fin de mot, suivie d'un autre mot) : toujours « e » */
  const text = (SPEECH.get(key) || key).split(" ").map((tok, i, a) => (i < a.length - 1 && tok.length > 1 && tok.endsWith("へ")) ? tok.slice(0, -1) + "え" : tok).join(" ");
  const short = !/[\s、。]/.test(key.replace(/[。？！?!]$/, "")) && key.length <= 8;
  return { text, rate: short ? 100 : 150, mora: false };
}

/* ---------- WAV ---------- */
function readWav(file) {
  const b = fs.readFileSync(file); let o = 12, data = null, sr = SR;
  while (o < b.length - 8) {
    const id = b.toString("ascii", o, o + 4), sz = b.readUInt32LE(o + 4);
    if (id === "fmt ") sr = b.readUInt32LE(o + 12);
    if (id === "data") { data = b.subarray(o + 8, Math.min(b.length, o + 8 + sz)); break; }
    o += 8 + sz + (sz & 1);
  }
  if (!data) throw new Error("WAV illisible : " + file);
  const n = Math.floor(data.length / 2), s = new Float32Array(n);
  for (let i = 0; i < n; i++) s[i] = data.readInt16LE(i * 2) / 32768;
  return { sr, s };
}
function writeWav(file, s, sr) {
  const b = Buffer.alloc(44 + s.length * 2);
  b.write("RIFF", 0); b.writeUInt32LE(36 + s.length * 2, 4); b.write("WAVEfmt ", 8); b.writeUInt32LE(16, 16);
  b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22); b.writeUInt32LE(sr, 24); b.writeUInt32LE(sr * 2, 28);
  b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write("data", 36); b.writeUInt32LE(s.length * 2, 40);
  for (let i = 0; i < s.length; i++) b.writeInt16LE(Math.max(-32768, Math.min(32767, Math.round(s[i] * 32767))), 44 + i * 2);
  fs.writeFileSync(file, b);
}
/* Coupe les silences, adoucit les bords, normalise le volume, ajoute du silence avant et après. */
function master(w) {
  const { s, sr } = w; let peak = 0; for (const v of s) peak = Math.max(peak, Math.abs(v));
  if (peak < 0.01) return null;
  const thr = Math.max(0.006, peak * 0.02);
  let a = 0, z = s.length - 1; while (a < s.length && Math.abs(s[a]) < thr) a++; while (z > 0 && Math.abs(s[z]) < thr) z--;
  const start = Math.max(0, a - Math.round(0.02 * sr)), end = Math.min(s.length, z + Math.round(0.07 * sr));
  const seg = s.slice(start, end), gain = Math.min(12, 0.84 / peak);
  const fi = Math.min(seg.length, Math.round(0.005 * sr)), fo = Math.min(seg.length, Math.round(0.03 * sr));
  for (let i = 0; i < seg.length; i++) seg[i] *= gain;
  for (let i = 0; i < fi; i++) seg[i] *= 0.5 - 0.5 * Math.cos(Math.PI * i / fi);
  for (let i = 0; i < fo; i++) seg[seg.length - 1 - i] *= 0.5 - 0.5 * Math.cos(Math.PI * i / fo);
  const lead = Math.round(0.12 * sr), tail = Math.round(0.25 * sr), out = new Float32Array(lead + seg.length + tail);
  out.set(seg, lead);
  return { out, speech: (z - a) / sr };
}

/* Début et fin de la voix dans un enregistrement (en échantillons), ou null s'il est muet. */
function voiced(w) {
  let peak = 0; for (const v of w.s) peak = Math.max(peak, Math.abs(v));
  if (peak < 0.01) return null;
  const thr = Math.max(0.006, peak * 0.02);
  let a = 0, z = w.s.length - 1; while (a < w.s.length && Math.abs(w.s[a]) < thr) a++; while (z > 0 && Math.abs(w.s[z]) < thr) z--;
  return { a, z };
}
/* Ne garde que les « sec » premières secondes de voix, la fin fondue. */
function hold(w, sec, fade) {
  const v = voiced(w); if (!v) return w;
  const end = Math.min(w.s.length, v.a + Math.round(sec * w.sr)), n = Math.min(end - v.a, Math.round(fade * w.sr));
  const s = w.s.slice(0, end);
  for (let i = 0; i < n; i++) s[end - 1 - i] *= 0.5 - 0.5 * Math.cos(Math.PI * i / n);
  return { sr: w.sr, s };
}

/* ---------- contrôle de la particule は : « wa » attendu ---------- */
function feats(w) {
  const n = Math.round(w.sr * 0.01), f = [];
  for (let i = 0; i + n <= w.s.length; i += n) {
    let e = 0, zc = 0; for (let j = 0; j < n; j++) { e += w.s[i + j] ** 2; if (j && (w.s[i + j] >= 0) !== (w.s[i + j - 1] >= 0)) zc++; }
    f.push([Math.log(1e-4 + Math.sqrt(e / n)), zc / n]);
  }
  return f;
}
function dtw(A, B) {
  const n = A.length, m = B.length; if (!n || !m) return Infinity;
  let prev = new Float64Array(m + 1).fill(Infinity), cur = new Float64Array(m + 1); prev[0] = 0;
  for (let i = 1; i <= n; i++) {
    cur.fill(Infinity);
    for (let j = 1; j <= m; j++) {
      const c = Math.abs(A[i - 1][0] - B[j - 1][0]) + 6 * Math.abs(A[i - 1][1] - B[j - 1][1]);
      cur[j] = c + Math.min(prev[j], cur[j - 1], prev[j - 1]);
    }
    [prev, cur] = [cur, prev];
  }
  return prev[m] / (n + m);
}
const sameWave = (a, b) => a.s.length === b.s.length && a.s.every((v, i) => v === b.s[i]);

/* ---------- synthèse ---------- */
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), "jp-audio-"));
let seq = 0;
async function tts(text, rate) {
  const base = path.join(TMP, "t" + (seq++)), txt = base + ".txt", wav = base + ".wav";
  fs.writeFileSync(txt, text);
  /* « say » reste parfois bloqué sans jamais rendre la main : on l'arrête au bout de 20 s et on recommence */
  for (let essai = 1; ; essai++) {
    try { await run("say", ["-v", VOICE, "-r", String(rate), "--data-format=LEI16@" + SR, "-o", wav, "-f", txt], { timeout: 20000, killSignal: "SIGKILL" }); break; }
    catch (e) { if (essai >= 3) { fs.rmSync(txt, { force: true }); fs.rmSync(wav, { force: true }); throw e; } }
  }
  const w = readWav(wav); fs.rmSync(txt); fs.rmSync(wav);
  return w;
}
const report = { made: 0, kept: 0, failed: [], forcedWa: [], shortest: [] };
async function build(key) {
  const id = Core.audioId(key), dest = path.join(OUT, id + ".m4a");
  const plan = synthPlan(key);
  if (!FORCE && !(MORAS && plan.mora) && fs.existsSync(dest) && fs.statSync(dest).size > 500) { report.kept++; return; }
  let w = await tts(plan.text, plan.rate);
  if (plan.mora) {
    const v = voiced(w);
    if (!v || (v.z - v.a) / w.sr < MORA_MIN) w = hold(await tts(plan.held, plan.rate), MORA_HOLD, MORA_FADE);
  }
  if (!plan.mora && PART.test(plan.text) && !/^はは$/.test(key)) {
    PART.lastIndex = 0;
    const wa = await tts(plan.text.replace(PART, "わ"), plan.rate);
    if (!sameWave(w, wa)) {                             // la voix a peut-être lu « ha » : on compare aux deux lectures forcées
      const ha = await tts(plan.text.replace(PART, "ハ"), plan.rate);
      const F = feats(w);
      if (sameWave(w, ha) || dtw(F, feats(ha)) < dtw(F, feats(wa))) { w = wa; report.forcedWa.push(key); }
    }
  }
  PART.lastIndex = 0;
  let m = master(w);
  if (!m && KANA.has(key)) { w = await tts(KANA.get(key), plan.rate); m = master(w); }
  if (!m) { report.failed.push(key + " (silence)"); return; }
  const tmpWav = path.join(TMP, id + ".wav");
  writeWav(tmpWav, m.out, w.sr);
  await run("afconvert", ["-f", "m4af", "-d", "aac", "-b", "40000", tmpWav, dest]);
  fs.rmSync(tmpWav);
  report.made++; report.shortest.push([m.speech, key]);
}

/* les textes de la section « Voyage » : noms de lieux, lignes à lire, mots utiles, phrases des récits */
function placeKeys() {
  const set = new Set(), src = [];
  const add = jp => {
    const k = Core.sayKey(rubyPlain(jp));
    if (!k) return;
    set.add(k); src.push(jp);
    const kana = Core.sayKey(rubyKana(jp));
    if (kana && kana !== k && !KANA.has(k)) KANA.set(k, kana);
  };
  for (const p of PLACES) {
    add(p.name.jp);
    for (const r of p.readings) { for (const l of r.lines) add(l.jp); for (const w of r.words || []) add(w[0]); }
    for (const l of p.story?.lines || []) add(l.jp);
    if (p.story) add(p.story.era);
  }
  for (const t of TRIPS) add(t.jp);
  /* là où l'analyseur de macOS lit un mot autrement que la lecture indiquée, on donne cette lecture (en kana) à la voix */
  const res = checkReadings(src);
  if (!res) console.log("Analyseur de macOS indisponible : la voix lira les kanji des lieux à sa façon.");
  else for (const r of res) {
    const k = Core.sayKey(r.plain), spoken = Core.sayKey(r.spoken);
    if (k && spoken && spoken !== k && !SPEECH.has(k)) SPEECH.set(k, spoken);
  }
  return [...set];
}
const keys = [...new Set([...Core.allSayKeys(), ...placeKeys()])].filter(k => !ONLY || k.includes(ONLY));
const ids = new Map();
for (const k of keys) { const id = Core.audioId(k); if (ids.has(id)) throw new Error("Collision d'identifiant : « " + k + " » et « " + ids.get(id) + " »"); ids.set(id, k); }
fs.mkdirSync(OUT, { recursive: true });
console.log("Voix : " + VOICE + " · " + keys.length + " textes · " + JOBS + " tâches en parallèle");

let next = 0, done = 0;
await Promise.all(Array.from({ length: JOBS }, async () => {
  while (next < keys.length) {
    const key = keys[next++];
    try { await build(key); } catch (e) { report.failed.push(key + " (" + String(e.message || e).split("\n")[0] + ")"); }
    if (++done % 100 === 0) console.log("  " + done + " / " + keys.length);
  }
}));

/* fichiers devenus inutiles + manifeste */
if (!ONLY) {
  for (const f of fs.readdirSync(OUT)) if (f.endsWith(".m4a") && !ids.has(f.slice(0, -4))) fs.rmSync(path.join(OUT, f));
  const have = Array.from(ids.keys()).filter(id => fs.existsSync(path.join(OUT, id + ".m4a")));
  let bytes = 0; for (const id of have) bytes += fs.statSync(path.join(OUT, id + ".m4a")).size;
  console.log(have.length + " fichiers audio, " + (bytes / 1048576).toFixed(1) + " Mo");
}
fs.rmSync(TMP, { recursive: true, force: true });
report.shortest.sort((a, b) => a[0] - b[0]);
console.log("Créés : " + report.made + " · déjà présents : " + report.kept + " · échecs : " + report.failed.length);
if (MORAS && report.shortest.length) console.log("Sons isolés, du plus long au plus court : " + report.shortest.slice().reverse().map(x => x[1] + " " + Math.round(x[0] * 1000)).join(" · "));
if (report.shortest.length) console.log("Sons les plus courts : " + report.shortest.slice(0, 8).map(x => x[1] + " " + Math.round(x[0] * 1000) + " ms").join(" · "));
if (report.forcedWa.length) console.log("Particule は forcée en « wa » (" + report.forcedWa.length + ") : " + report.forcedWa.join(" | "));
if (report.failed.length) { console.log("Échecs :\n  " + report.failed.join("\n  ")); process.exitCode = 1; }
