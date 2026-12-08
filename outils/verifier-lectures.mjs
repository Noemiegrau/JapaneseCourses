#!/usr/bin/env node
/* verifier-lectures.mjs — contrôle les lectures (furigana) de la section « Voyage ».
   Chaque mot annoté « {漢字|かんじ} » est comparé à la lecture que donne l'analyseur japonais de macOS.
   Un écart n'est pas forcément une faute (noms propres, lectures rares) : c'est une lecture à relire.
     node outils/verifier-lectures.mjs              liste les écarts pas encore relus
     node outils/verifier-lectures.mjs --tout       liste aussi ceux déjà relus
     node outils/verifier-lectures.mjs --admettre   note tous les écarts actuels comme relus et justes
   Les écarts relus sont notés dans outils/lectures-relues.json.
   Sert aussi à outils/generer-audio.mjs : là où la voix du Mac lirait autre chose que la lecture indiquée,
   on lui donne la lecture en kana. */
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";
import { PLACES, TRIPS, rubyParts } from "../src/shared/places/index.ts";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SRC = path.join(ROOT, "outils/lire-japonais.swift");
const BIN = path.join(ROOT, "node_modules/.cache/lire-japonais");
const SEEN = path.join(ROOT, "outils/lectures-relues.json");

/* ---------- kana → lettres latines, dans le style de l'analyseur ---------- */
const BASE = { あ: "a", い: "i", う: "u", え: "e", お: "o", か: "ka", き: "ki", く: "ku", け: "ke", こ: "ko", さ: "sa", し: "shi", す: "su", せ: "se", そ: "so", た: "ta", ち: "chi", つ: "tsu", て: "te", と: "to", な: "na", に: "ni", ぬ: "nu", ね: "ne", の: "no", は: "ha", ひ: "hi", ふ: "fu", へ: "he", ほ: "ho", ま: "ma", み: "mi", む: "mu", め: "me", も: "mo", や: "ya", ゆ: "yu", よ: "yo", ら: "ra", り: "ri", る: "ru", れ: "re", ろ: "ro", わ: "wa", ゐ: "i", ゑ: "e", を: "wo", ん: "n", が: "ga", ぎ: "gi", ぐ: "gu", げ: "ge", ご: "go", ざ: "za", じ: "ji", ず: "zu", ぜ: "ze", ぞ: "zo", だ: "da", ぢ: "dji", づ: "dzu", で: "de", ど: "do", ば: "ba", び: "bi", ぶ: "bu", べ: "be", ぼ: "bo", ぱ: "pa", ぴ: "pi", ぷ: "pu", ぺ: "pe", ぽ: "po", ゔ: "vu", ぁ: "a", ぃ: "i", ぅ: "u", ぇ: "e", ぉ: "o", ゎ: "wa" };
const YOON = { き: "ky", し: "sh", ち: "ch", に: "ny", ひ: "hy", み: "my", り: "ry", ぎ: "gy", じ: "j", び: "by", ぴ: "py", ぢ: "dj" };
const hira = s => s.replace(/[ァ-ヶ]/g, c => String.fromCharCode(c.charCodeAt(0) - 0x60));
export function romaji(kana) {
  const s = hira(kana);
  let out = "", double = false;
  for (let i = 0; i < s.length; i++) {
    const c = s[i], n = s[i + 1];
    let r;
    if (c === "っ") { double = true; continue; }
    if (c === "ー") { const v = out.match(/[aiueo]$/); if (v) out += v[0]; continue; }
    if (YOON[c] && n && "ゃゅょ".includes(n)) { r = YOON[c] + { ゃ: "a", ゅ: "u", ょ: "o" }[n]; i++; }
    else if (c === "ふ" && n && "ぁぃぇぉ".includes(n)) { r = "f" + BASE[n]; i++; }
    else if ((c === "て" || c === "で") && n === "ぃ") { r = (c === "て" ? "t" : "d") + "i"; i++; }
    else if ((c === "し" || c === "ち" || c === "じ") && n === "ぇ") { r = { し: "sh", ち: "ch", じ: "j" }[c] + "e"; i++; }
    else if (BASE[c]) r = BASE[c];
    else continue;                                   // ponctuation, espaces : ignorés
    if (double) { out += r[0]; double = false; }
    out += r;
  }
  return out;
}
/** Même forme des deux côtés avant de comparer. */
const norm = s => s.toLowerCase()
  .replace(/[āīūēō]/g, c => ({ ā: "aa", ī: "ii", ū: "uu", ē: "ee", ō: "oo" })[c])
  .replace(/~tsu([bcdfghjkmnpqrstvwyz])/g, "$1$1").replace(/tch/g, "cch").replace(/[^a-z]/g, "");

/* ---------- l'analyseur de macOS ---------- */
let ready = null;
function analyser() {
  if (ready !== null) return ready;
  try {
    if (!fs.existsSync(BIN) || fs.statSync(BIN).mtimeMs < fs.statSync(SRC).mtimeMs) {
      fs.mkdirSync(path.dirname(BIN), { recursive: true });
      execFileSync("swiftc", ["-O", SRC, "-o", BIN], { stdio: ["ignore", "ignore", "ignore"] });
    }
    ready = true;
  } catch { ready = false; }
  return ready;
}
function tokens(lines) {
  const out = execFileSync(BIN, { input: lines.map(l => l.replace(/[\r\n]/g, " ")).join("\n") + "\n", encoding: "utf8", maxBuffer: 256 << 20 });
  return out.split("\n").filter(Boolean).map(l => JSON.parse(l));
}

/** Pour chaque texte annoté : le texte nu, le texte à donner à la voix, et les écarts de lecture.
    Sans l'analyseur (pas sur macOS, ou outils d'Apple absents), rend `null`. */
export function checkReadings(list) {
  if (!analyser()) return null;
  const items = list.map(src => {
    const parts = rubyParts(src);
    let plain = "";
    const groups = [];
    for (const p of parts) { if (p.r) groups.push({ from: plain.length, to: plain.length + p.t.length, base: p.t, reading: p.r }); plain += p.t; }
    return { src, plain, groups };
  });
  const toks = tokens(items.map(i => i.plain));
  return items.map((it, n) => {
    const tk = (toks[n] || []).map(([at, len, latin]) => ({ from: at, to: at + len, latin }));
    /* blocs : on réunit les mots de l'analyseur et les mots annotés qui se chevauchent */
    const spans = [...tk.map(t => [t.from, t.to]), ...it.groups.map(g => [g.from, g.to])].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    const blocks = [];
    for (const [a, b] of spans) { const last = blocks[blocks.length - 1]; if (last && a < last[1]) last[1] = Math.max(last[1], b); else blocks.push([a, b]); }
    const doubts = [], wrong = new Set();
    for (const [a, b] of blocks) {
      const gs = it.groups.filter(g => g.from >= a && g.to <= b);
      if (!gs.length) continue;
      const base = it.plain.slice(a, b);
      /* chiffres et lettres latines : l'analyseur ne les lit pas, la voix si ; on lui donnera la lecture en kana */
      if (/[0-9A-Za-z０-９Ａ-Ｚａ-ｚ]/.test(base)) { for (const g of gs) if (/[0-9０-９]/.test(g.base)) wrong.add(g); continue; }
      let want = "", at = a;
      for (const g of gs) { want += it.plain.slice(at, g.from) + g.reading; at = g.to; }
      want += it.plain.slice(at, b);
      const got = tk.filter(t => t.from >= a && t.to <= b).map(t => t.latin).join("");
      if (norm(romaji(want)) !== norm(got)) { for (const g of gs) wrong.add(g); doubts.push({ base, reading: gs.map(g => g.reading).join("·"), got: norm(got) }); }
    }
    let spoken = "", at = 0;
    for (const g of it.groups) { spoken += it.plain.slice(at, g.from) + (wrong.has(g) ? g.reading : g.base); at = g.to; }
    spoken += it.plain.slice(at);
    return { src: it.src, plain: it.plain, spoken, doubts };
  });
}

/* ---------- en ligne de commande ---------- */
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const ALL = process.argv.includes("--tout"), ADMIT = process.argv.includes("--admettre");
  const where = [];
  const walk = (v, label) => {
    if (typeof v === "string") { if (/\{[^|{}]+\|[^|{}]+\}/.test(v)) where.push([label, v]); }
    else if (Array.isArray(v)) v.forEach(x => walk(x, label));
    else if (v && typeof v === "object") for (const k of Object.keys(v)) walk(v[k], label);
  };
  for (const p of PLACES) walk(p, p.id);
  for (const t of TRIPS) walk(t, "trajet " + t.id);
  const res = checkReadings(where.map(w => w[1]));
  if (!res) { console.error("L'analyseur de macOS n'est pas disponible (il faut macOS et les outils d'Apple : xcode-select --install)."); process.exit(2); }
  let seen = new Set();
  try { seen = new Set(JSON.parse(fs.readFileSync(SEEN, "utf8"))); } catch { /* pas encore de liste */ }
  const found = new Map();
  res.forEach((r, i) => { for (const d of r.doubts) { const k = d.base + "|" + d.reading; if (!found.has(k)) found.set(k, { ...d, places: new Set() }); found.get(k).places.add(where[i][0]); } });
  let shown = 0;
  for (const [k, d] of found) {
    if (seen.has(k) && !ALL) continue;
    shown++;
    console.log((seen.has(k) ? "(relu) " : "") + d.base + " [" + d.reading + "]  ↔ analyseur : " + d.got + "   (" + [...d.places].slice(0, 3).join(", ") + ")");
  }
  if (ADMIT) { fs.writeFileSync(SEEN, JSON.stringify([...new Set([...seen, ...found.keys()])].sort(), null, 0).replace(/","/g, '",\n"') + "\n"); console.log("\n" + found.size + " écart(s) notés comme relus."); }
  else console.log("\n" + where.length + " textes annotés contrôlés, " + found.size + " écart(s) avec l'analyseur, dont " + [...found.keys()].filter(k => !seen.has(k)).length + " pas encore relu(s)." + (shown ? "\nRelisez-les : corrigez les fiches fautives, puis notez le reste comme juste avec --admettre." : ""));
}
