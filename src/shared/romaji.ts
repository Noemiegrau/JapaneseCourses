/* romaji.ts — le japonais écrit avec notre alphabet (transcription Hepburn, celle des leçons : shi, chi, tsu, fu, ō).

   romaji("わたしは がくせいです。")                     → "watashi wa gakusei desu."
   romaji("コーヒーを ください")                         → "kōhī o kudasai"
   rubyRomaji("{金曜日|きんようび}は {休|やす}みです")   → "kin'yōbi wa yasumi desu"

   Règles :
   - voyelles longues avec un trait : おう et おお → ō, うう → ū, ああ → ā, ええ → ē, et le ー des katakana ;
     いい reste « ii » et えい reste « ei » (おいしい → oishii, せんせい → sensei) ;
   - pas de voyelle longue à cheval sur deux morceaux de mot : {思|おも}う → omou, みずうみ → mizuumi (liste SPLIT) ;
   - っ double la consonne suivante (きって → kitte, マッチ → matchi) ; ん devant une voyelle ou un y s'écrit n'
     (きんえん → kin'en) ;
   - dans une phrase, les particules は へ を se lisent wa, e, o ; les particules et です sont détachés du mot qu'ils
     suivent quand on sait où ce mot finit (mot connu, mot en katakana, mot en kanji annoté).

   Sans DOM : utilisé par l'interface et par les tests. */
import { D, pV } from "./core.ts";
import { rubyParts } from "./places/ruby.ts";
import { COUPES } from "./places/coupes.ts";

/* ---------- table des sons ---------- */
const BASE: Record<string, string> = {
  あ: "a", い: "i", う: "u", え: "e", お: "o",
  か: "ka", き: "ki", く: "ku", け: "ke", こ: "ko", が: "ga", ぎ: "gi", ぐ: "gu", げ: "ge", ご: "go",
  さ: "sa", し: "shi", す: "su", せ: "se", そ: "so", ざ: "za", じ: "ji", ず: "zu", ぜ: "ze", ぞ: "zo",
  た: "ta", ち: "chi", つ: "tsu", て: "te", と: "to", だ: "da", ぢ: "ji", づ: "zu", で: "de", ど: "do",
  な: "na", に: "ni", ぬ: "nu", ね: "ne", の: "no",
  は: "ha", ひ: "hi", ふ: "fu", へ: "he", ほ: "ho", ば: "ba", び: "bi", ぶ: "bu", べ: "be", ぼ: "bo",
  ぱ: "pa", ぴ: "pi", ぷ: "pu", ぺ: "pe", ぽ: "po",
  ま: "ma", み: "mi", む: "mu", め: "me", も: "mo", や: "ya", ゆ: "yu", よ: "yo",
  ら: "ra", り: "ri", る: "ru", れ: "re", ろ: "ro", わ: "wa", ゐ: "i", ゑ: "e", を: "o", ん: "n", ゔ: "vu",
  ぁ: "a", ぃ: "i", ぅ: "u", ぇ: "e", ぉ: "o", ゃ: "ya", ゅ: "yu", ょ: "yo", ゎ: "wa",
};
/* kana + petit kana */
const PAIR: Record<string, string> = {
  きゃ: "kya", きゅ: "kyu", きょ: "kyo", ぎゃ: "gya", ぎゅ: "gyu", ぎょ: "gyo",
  しゃ: "sha", しゅ: "shu", しょ: "sho", じゃ: "ja", じゅ: "ju", じょ: "jo", ぢゃ: "ja", ぢゅ: "ju", ぢょ: "jo",
  ちゃ: "cha", ちゅ: "chu", ちょ: "cho", にゃ: "nya", にゅ: "nyu", にょ: "nyo",
  ひゃ: "hya", ひゅ: "hyu", ひょ: "hyo", びゃ: "bya", びゅ: "byu", びょ: "byo", ぴゃ: "pya", ぴゅ: "pyu", ぴょ: "pyo",
  みゃ: "mya", みゅ: "myu", みょ: "myo", りゃ: "rya", りゅ: "ryu", りょ: "ryo",
  /* sons des mots étrangers */
  しぇ: "she", じぇ: "je", ちぇ: "che", てぃ: "ti", でぃ: "di", てゅ: "tyu", でゅ: "dyu", とぅ: "tu", どぅ: "du",
  ふぁ: "fa", ふぃ: "fi", ふぇ: "fe", ふぉ: "fo", ふゅ: "fyu", うぃ: "wi", うぇ: "we", うぉ: "wo", いぇ: "ye",
  つぁ: "tsa", つぃ: "tsi", つぇ: "tse", つぉ: "tso", くぁ: "kwa", くぃ: "kwi", くぇ: "kwe", くぉ: "kwo", ぐぁ: "gwa",
  ゔぁ: "va", ゔぃ: "vi", ゔぇ: "ve", ゔぉ: "vo",
};
const MACRON: Record<string, string> = { a: "ā", i: "ī", u: "ū", e: "ē", o: "ō" };
const toHira = (c: string): string => (c >= "ァ" && c <= "ヶ" ? String.fromCharCode(c.charCodeAt(0) - 0x60) : c);
const KANA = /[ぁ-ゖァ-ヺ]/;

/** Barrière : interdit une voyelle longue à cheval (frontière de mot ou de kanji). Jamais affichée. */
const BAR = "\u0001";

/* Mots dont deux voyelles voisines appartiennent à deux morceaux différents : la barre montre la coupure
   (sans elle, みずうみ donnerait « mizūmi »). Comparé à un mot entier, jamais à un bout de mot. */
const SPLIT: Record<string, string> = Object.fromEntries([
  /* verbes en う : la terminaison ne s'allonge pas */
  "おも|う", "さそ|う", "かよ|う", "まよ|う", "ひろ|う", "そろ|う", "す|う", "ぬ|う", "く|う", "にお|う", "やと|う", "よそ|う", "うるお|う", "ととの|う", "おお|う",
  /* non : « uun », pas « ūn » */
  "う|うん",
  /* mots composés */
  "みず|うみ", "ば|あい", "じょ|おう", "こ|うし", "こ|うた", "こ|うり", "の|うさぎ", "て|あらい", "こ|おどり",
].map(w => [w.replace(/\|/g, ""), w.replace(/\|/g, BAR)]));

/** Une suite de kana (sans espace) → lettres latines. La barre BAR coupe les voyelles longues. */
function word(kana: string): string {
  const src = SPLIT[kana] ?? kana;
  let out = "", double = false, bar = true;
  /* dernière voyelle écrite, si elle peut encore s'allonger (pas juste après une barre) */
  const lastVowel = (): string => (bar ? "" : (/[aiueo]$/.exec(out)?.[0] ?? ""));
  for (let i = 0; i < src.length; i++) {
    const raw = src[i]!;
    if (raw === BAR) { bar = true; continue; }
    if (raw === "ー") { const v = lastVowel(); if (v) out = out.slice(0, -1) + MACRON[v]!; bar = false; continue; }
    const c = toHira(raw), n = src[i + 1] ? toHira(src[i + 1]!) : "";
    if (c === "っ") { double = true; bar = false; continue; }
    let r = PAIR[c + n];
    if (r) i++; else r = BASE[c];
    if (r === undefined) { out += raw; double = false; bar = true; continue; }          // pas un kana : laissé tel quel
    if (c === "ん") {
      /* devant une voyelle ou un y, une apostrophe évite de lire « ni », « nya »… */
      const next = src.slice(i + 1).replace(BAR, "")[0];
      out += next && /^[aiueoy]/.test(BASE[toHira(next)] ?? "") ? "n'" : "n";
      double = false; bar = false; continue;
    }
    if (double) { out += r.startsWith("ch") ? "t" : /^[^aiueo]/.test(r) ? r[0]! : ""; double = false; }
    /* voyelle seule après la même voyelle (ou う après o) : voyelle longue */
    const v = lastVowel(), pure = "あいうえお".includes(c);
    if (pure && v && v !== "i" && (r === v || (v === "o" && r === "u"))) out = out.slice(0, -1) + MACRON[v]!;
    else out += r;
    bar = false;
  }
  return out;
}

/* ---------- phrases : où finissent les mots ---------- */
/* Mots connus (en kana) : ils disent où finit le mot quand une particule y est collée (ねこが → neko ga).
   L'application y ajoute le vocabulaire du programme (addWords). */
const LEX = new Set<string>([
  "わたし", "あなた", "かれ", "かのじょ", "これ", "それ", "あれ", "どれ", "ここ", "そこ", "あそこ", "どこ", "だれ", "なに", "なん", "いつ",
  "いま", "きょう", "あした", "きのう", "どう", "そう", "こう", "なんじ", "いくら", "いくつ", "どちら", "こちら", "そちら", "あちら",
  "ひと", "うち", "いえ", "みせ", "えき", "ねこ", "いぬ", "ほん", "みず", "おちゃ", "ごはん", "にほん", "にほんご", "まえ", "あと", "なか", "うえ", "した",
  "こと", "もの", "とき", "ところ", "ほう", "さん", "ちゃん", "くん", "うた", "おかね", "つぎ", "かど", "ぜんぶ", "いっしょ", "ほんとう", "ひとり", "ふたり", "みんな", "いちばん", "しずか", "きれい", "ひま", "げんき", "すき", "きらい", "ゆうめい",
]);
/** Ajoute des mots connus (vocabulaire du programme). */
export function addWords(list: Iterable<string>): void {
  for (const w of list) for (const t of w.split(/[\s/、〜~()（）]+/)) if (t.length >= 2 && /^[ぁ-ゖァ-ヺー]+$/.test(t)) LEX.add(t);
}
/* noms d'un seul kana : 目, 手, 木, 日, 絵, 背, 歯, 湯 */
const ONE = new Set(["め", "て", "き", "ひ", "え", "せ", "は", "ゆ"]);
/* heures, dates, prix, âges, personnes… : la fin du mot est sûre */
const COUNT_END = /(ようび|じはん|じ|ふん|ぷん|がつ|にち|ねん|えん|さい|にん|ばん|さん|ちゃん|くん)$/;
/* les heures courtes (ごじ, くじ) : trop brèves pour la règle générale */
const HOUR = /^(いち|に|さん|よ|ご|ろく|しち|はち|く|じゅう|じゅういち|じゅうに|なん)(じ|じはん)$/;

/* particules, les plus longues d'abord */
const UNITS = ["から", "まで", "より", "だけ", "など", "ので", "のに", "は", "が", "を", "に", "で", "と", "も", "の", "へ", "な", "か", "ね", "よ"];
/* suites de particules admises après un mot en kana */
const CHAINS = new Set(["までに", "には", "では", "にも", "でも", "とは", "とも", "への", "での", "との", "からの", "までの", "からは", "までは", "からも", "までも", "よりも", "のは", "のが", "のを", "のも"]);
/** は へ を : particules lues wa, e, o */
const pRoma = (p: string): string => (p === "は" ? "wa" : p === "へ" ? "e" : p === "を" ? "o" : word(p));
/** « には » → ["ni", "wa"] ; null si ce n'est pas une suite de particules */
function particles(tail: string): string[] | null {
  const out: string[] = [];
  let rest = tail;
  while (rest) {
    const p = UNITS.find(x => rest.startsWith(x));
    if (!p) return null;
    out.push(pRoma(p)); rest = rest.slice(p.length);
  }
  return out.length ? out : null;
}
/* tournures courantes : on met une espace à la jointure (たべてください → たべて ください).
   Troisième élément : ce par quoi le mot suivant doit commencer pour que la règle s'applique. */
const JOINTS: [RegExp, string, RegExp?][] = [
  [/(.)(ください|くださいませ|くださいませんか)$/, "$1 $2"],
  [/(ありがとう)(ございます|ございました)/, "$1 $2"],
  [/(ます|ません)(ように)$/, "$1 $2"],
  [/([てで])は(いけません|いけない|だめです|だめ)$/, "$1 は $2"],
  [/([てで])も(いい)/, "$1 も $2"],
  [/([てで])も$/, "$1 も", /^(いい|よい|よろしい|かまいません)/],
  /* たべに いきます : le but d'un déplacement */
  [/([^なくあ])に$/, "$1 に", /^(いき|いく|いっ|いか|いこ|きま|きて|くる|かえ)/],
  /* あると いいました, いいと おもいます : ce qu'on rapporte ou ce qu'on pense */
  [/(る|た|い|ます|ません|ました)と$/, "$1 と", /^(いい|いう|いっ|おも|きき|きい)/],
  /* べんきょうするの？ */
  [/(する|ない|たい)の$/, "$1 の"],
  [/([てで])(います|いました|いません|いませんでした|いますか|いる|いた|いない)$/, "$1 $2"],
  [/([てで])から$/, "$1 から"],
  [/(.)こと(が|は|も)(あ|でき|な)/, "$1 こと$2 $3"],
  [/(.)こと(が|は|を|も|に)$/, "$1 こと$2"],
  [/(.)こと(です|でした)/, "$1 こと$2"],
  [/(^|.)ほうが(いい|よい)/, "$1 ほうが $2"],
  [/(.)ほうが$/, "$1 ほうが"],
  [/(.)だと$/, "$1 だ と", /^(おも|いい|いう|いっ|きき|きい)/],
  [/(.)(けど|けれど)$/, "$1 $2"],
];
/* です et ses formes, en fin de mot : toujours détachés */
const COPULA = /(じゃないです|じゃなかったです|じゃありません|ではありません|でした|でしょう|です)(よね|から|けど|ので|が|か|ね|よ)?$/;
const COPULA_WORDS: Record<string, string[]> = {
  "じゃないです": ["janai", "desu"], "じゃなかったです": ["janakatta", "desu"], "じゃありません": ["ja", "arimasen"], "ではありません": ["dewa", "arimasen"],
  "でした": ["deshita"], "でしょう": ["deshō"], "です": ["desu"],
};
/* か ね よ après une forme polie du verbe */
const POLITE = /(ませんでした|ません|ました|ましょう|ます)(よね|が|か|ね|よ)$/;
/* mots qui finissent par は lu « wa » sans être « mot + particule » */
const WA_WORD = new Set(["こんにちは", "こんばんは", "では", "には", "とは", "または", "あるいは", "もしくは", "それでは"]);
/* mots qu'on ne découpe jamais */
const KEEP = new Set(["はは", "もっとも", "いつも", "とても", "どうも", "こども", "おとな", "いくつか", "なにか", "だれか", "どこか", "いつか", "ほんや", "めがね", "まだ", "もう",
  "どうぞ", "ください", "それから", "これから", "だから", "ですから", "でも", "けれども", "ときどき", "ことば", "たくさん", "ないで", "きょうと", "おおさか"]);

/** un morceau de mot : kana libres, ou lecture d'un groupe de kanji annoté */
interface Piece { t: string; ruby: boolean; /** le texte annoté (kanji) */ b?: string }
const kanaPiece = (t: string): Piece[] => (t ? [{ t, ruby: false }] : []);
const sp = (a: string, b: string): string => (a && b ? a + " " + b : a || b);
const len = (p: Piece): number => Array.from(p.b ?? "").length;
/** deux groupes de kanji voisins forment-ils deux mots ? (知床|国立 oui ; 学|校 non ; 月|2日 oui) */
const twoWords = (a: Piece, b: Piece): boolean =>
  a.ruby && b.ruby && !a.t.endsWith("っ") && ((len(a) >= 2 && len(b) >= 2) || len(a) >= 3 || len(b) >= 3 || /^[0-9０-９]/.test(b.b ?? ""));
/** la lecture d'un mot : une barre à chaque frontière de kanji annoté (pas de voyelle longue à cheval), une espace
    entre deux mots composés, et les longs mots composés coupés d'après COUPES */
function read(ps: Piece[]): string {
  const whole = COUPES[ps.map(p => p.t).join("")];
  if (whole && ps.length > 1) return word(whole);
  let out = "";
  ps.forEach((p, i) => { out += (i ? (twoWords(ps[i - 1]!, p) ? " " : BAR) : "") + (p.ruby ? (SPLIT[p.t] ?? COUPES[p.t] ?? p.t) : p.t); });
  return word(out);
}

/** Un mot de la phrase (entre deux espaces) : morceaux en kana libres et lectures de kanji annotés.
    `alone` : le mot est seul (pas dans une phrase) ; `noun` : c'est un nom, jamais une particule. */
function token(pieces: Piece[], alone: boolean, noun = false): string {
  const flat = pieces.map(p => p.t).join("");
  if (!flat) return "";
  if (!KANA.test(flat)) return flat;
  const plain = pieces.every(p => !p.ruby);
  if (plain) {
    /* un kana tout seul : son nom de lettre, sauf dans une phrase où は へ を sont des particules */
    if (flat.length === 1) return alone || noun ? word(flat) : pRoma(flat);
    if (WA_WORD.has(flat)) return word(flat.slice(0, -1)) + "wa";
    if (KEEP.has(flat) || SPLIT[flat]) return word(flat);
  }
  const last = pieces[pieces.length - 1]!;
  if (last.ruby) return read(pieces);
  const head = pieces.slice(0, -1), tail = last.t;
  /* le mot privé des « n » derniers kana de sa queue */
  const cut = (n: number, asNoun = false): string => token([...head, ...kanaPiece(tail.slice(0, tail.length - n))], false, asNoun);

  /* です, でした, じゃないです… avec か ね よ */
  let m = COPULA.exec(tail);
  if (m) return sp(cut(tail.length - m.index, true), [...COPULA_WORDS[m[1]!]!, ...(m[2] ? [word(m[2])] : [])].join(" "));
  /* ますか, ましたね… */
  m = POLITE.exec(tail);
  if (m) return sp(cut(m[2]!.length), word(m[2]!));
  /* は en fin de mot : la particule « wa » ; へ : « e » */
  if (tail.endsWith("は") && (tail.length > 1 || head.length)) return sp(cut(1, true), "wa");
  if (tail.endsWith("へ") && (tail.length > 1 || head.length)) return sp(cut(1, true), "e");
  /* autres particules : seulement quand on sait où finit le mot */
  if (head.length && head[head.length - 1]!.ruby) {
    if (KEEP.has(flat)) return read(pieces);
    /* après un kanji annoté : la queue est faite de particules (か en tête reste collé : 何か, 静かに)… */
    const ws = tail === "や" ? ["ya"] : particles(tail);
    if (ws && ws[0] !== "ka") return sp(read(head), ws.join(" "));
    /* … ou d'un suffixe (たち, さん) ou d'un kana de terminaison (祭り, 行き, 高い), puis de particules */
    const m2 = /^(たち|さん|さま|ら|[りきみいけえせめれちしぎび])(.*)$/.exec(tail);
    const ws2 = m2 && m2[2] ? particles(m2[2]) : null;
    const odd = m2 && ((m2[1] === "い" && m2[2] === "で") || (m2[1] === "び" && m2[2]!.startsWith("と")));      // 急いで, 人びと
    if (m2 && ws2 && ws2[0] !== "ka" && ws2[0] !== "na" && !odd) return sp(read([...head, ...kanaPiece(m2[1]!)]), ws2.join(" "));
    /* … ou d'un mot en katakana, puis de particules (火山ガスに → kazangasu ni) */
    const m3 = /^([ァ-ヺー]+)([ぁ-ゖ]+)$/.exec(tail), ws3 = m3 ? particles(m3[2]!) : null;
    if (m3 && ws3 && ws3[0] !== "ka") return sp(read([...head, ...kanaPiece(m3[1]!)]), ws3.join(" "));
  } else if (plain) {
    /* mot connu, mot en katakana ou nom d'un kana, suivi de particules : la plus courte d'abord */
    for (let n = 1; n <= Math.min(4, tail.length - 1); n++) {
      const end = tail.slice(-n), stem = tail.slice(0, -n), ws = particles(end);
      if (!ws || ws[0] === "ka" || (ws.length > 1 && !CHAINS.has(end))) continue;
      const known = LEX.has(stem) || /^[ァ-ヺー]{2,}$/.test(stem) || (stem.length > 2 && COUNT_END.test(stem)) || HOUR.test(stem)
        || (ONE.has(stem) && ["が", "に", "で", "の"].includes(end));
      if (known) return sp(token(kanaPiece(stem), false, true), ws.join(" "));
    }
  }
  return read(pieces);
}

/* ---------- phrases : découpage et ponctuation ---------- */
const LATIN = "A-Za-zÀ-ÿＡ-Ｚａ-ｚ¥￥%％";
const NUM = "[0-9０-９]+(?:[,.:：，．][0-9０-９]+)*";
/* ce qui sépare les mots : espaces, nombres, lettres latines, ponctuation, et la particule を */
const SEP = new RegExp("([\\s\\u3000]+|" + NUM + "|[" + LATIN + "]+|[、。，．・？！?!…「」『』（）()〜~～/—–:：;；,.]+|を)");
const IS_SEP = new RegExp("^(?:[\\s\\u3000]+|" + NUM + "|[" + LATIN + "]+|[、。，．・？！?!…「」『』（）()〜~～/—–:：;；,.]+)$");
const IS_WORDY = new RegExp("^(?:" + NUM + "|[" + LATIN + "]+)$");
const PUNCT: Record<string, string> = {
  "、": ", ", "。": ". ", "，": ", ", "．": ". ", "・": " ", "？": "? ", "！": "! ", "…": "… ", "「": "« ", "」": " »", "『": "« ", "』": " »",
  "（": "(", "）": ")", "〜": "~", "～": "~", "：": ": ", "；": "; ", "　": " ", "￥": "¥", "％": "%",
};
const KATA_RUN = /^[ァ-ヺー]{3,}/, KATA_END = /[ァ-ヺー]{3,}$/;
/* mots qui commencent toujours un nouveau mot, même collés à un kanji (ご乗船ありがとうございます) */
const STARTS = /^(ありがとう|おねがい|ください)/;

interface Tok { ps: Piece[]; noun?: boolean }

function phrase(pieces: Piece[]): string {
  /* 1. les mots : coupés aux espaces, à la ponctuation, aux nombres, aux lettres latines et à を ;
        un mot en katakana collé à un mot en kanji est un mot à part (味噌ラーメン → miso rāmen) */
  const toks: (Tok | string)[] = [];
  let cur: Piece[] = [];
  const flush = (noun = false) => { if (cur.length) { toks.push({ ps: cur, noun }); cur = []; } };
  for (const p of pieces) {
    if (p.ruby) {
      const prev = cur[cur.length - 1];
      if (prev && !prev.ruby && KATA_END.test(prev.t) && len(p) >= 2) { flush(); toks.push(" "); }
      else if (prev && !prev.ruby && prev.t.endsWith("の") && !prev.t.endsWith("もの")) {
        /* の devant un kanji : la particule (夢の跡 → yume no ato) ; この, その, あの, どの restent entiers */
        const stem = prev.t.slice(0, -1);
        if (["こ", "そ", "あ", "ど"].includes(stem) && cur.length === 1) { flush(); toks.push(" "); }
        else { cur.pop(); cur.push(...kanaPiece(stem)); flush(true); toks.push(" "); toks.push({ ps: kanaPiece("の") }); toks.push(" "); }
      }
      cur.push(p);
      continue;
    }
    /* 円 sans lecture, après un prix */
    const text = p.t.replace(/円/g, "えん");
    for (const part of text.split(SEP)) {
      if (!part) continue;
      if (part === "を") { flush(true); toks.push(" "); toks.push({ ps: kanaPiece("を") }); toks.push(" "); continue; }
      if (IS_SEP.test(part)) { flush(); toks.push(part); continue; }
      const prev = cur[cur.length - 1];
      if (prev && prev.ruby && ((KATA_RUN.test(part) && len(prev) >= 2) || STARTS.test(part))) { flush(); toks.push(" "); }
      cur.push({ t: part, ruby: false });
    }
  }
  flush();
  /* 2. les tournures courantes : une espace à la jointure, dans la queue en kana du mot */
  const list: (Tok | string)[] = [];
  toks.forEach((t, k) => {
    const last = typeof t === "string" ? null : t.ps[t.ps.length - 1]!;
    if (typeof t === "string" || !last || last.ruby) { list.push(t); return; }
    /* le mot suivant, pour les règles qui en dépendent */
    const after = toks.slice(k + 1).find(x => typeof x !== "string") as Tok | undefined;
    const afterFlat = after ? after.ps.map(p => p.t).join("") : "";
    let tail = last.t;
    for (const [re, to, next] of JOINTS) if (!next || next.test(afterFlat)) tail = tail.replace(re, to);
    const bits = tail.split(" ");
    list.push({ ps: [...t.ps.slice(0, -1), ...kanaPiece(bits[0]!)], noun: bits.length === 1 && t.noun });
    for (const b of bits.slice(1)) { list.push(" "); list.push({ ps: kanaPiece(b) }); }
  });
  /* 3. la transcription */
  const words = list.filter(t => typeof t !== "string").length;
  let out = "", glue = false;                         // glue : une espace avant le mot suivant (après un nombre, 〜 を…)
  list.forEach((t, k) => {
    if (typeof t === "string") {
      const wordy = IS_WORDY.test(t);
      if (wordy && out && !/[\s(«~]$/.test(out)) out += " ";
      /* « しゅみは〜ことです » : le 〜 qui suit un mot s'en détache */
      if (!wordy && /^[〜~～]/.test(t) && /[a-zāīūēō]$/.test(out)) out += " ";
      out += wordy ? t : Array.from(t).map(c => PUNCT[c] ?? (/\s/.test(c) ? " " : c)).join("");
      /* « X の », « 〜 を » : une espace avant la particule ; « 〜じん » reste collé */
      const next = list[k + 1];
      const nextFlat = next && typeof next !== "string" ? next.ps.map(p => p.t).join("") : "";
      glue = wordy || (/[〜~～]$/.test(t) && !!particles(nextFlat));
      return;
    }
    const r = token(t.ps, words === 1, t.noun);
    out += (glue && r ? " " : "") + r;
    glue = false;
  });
  return out.replace(/\s+/g, " ").replace(/\s+([,.?!»):;…])/g, "$1").replace(/«\s*/g, "« ").replace(/\s*»/g, " »").trim();
}

/** Texte en kana (espaces et ponctuation compris) → lettres latines. Ce qui n'est pas en kana est laissé tel quel. */
export function romaji(kana: string): string {
  return phrase([{ t: kana, ruby: false }]);
}

/** Texte annoté « {漢字|かんじ} » → lettres latines, d'après les lectures indiquées. */
export function rubyRomaji(text: string): string {
  return phrase(rubyParts(text).map(p => (p.r ? { t: p.r, ruby: true, b: p.t } : { t: p.t, ruby: false })));
}

const PART: Record<string, string> = { は: "wa", へ: "e", を: "o" };
/** Comme romajiOf, pour un morceau de phrase (tuile à remettre en ordre, particule citée dans une explication) :
    は, へ et を seuls y sont des particules (wa, e, o), pas des noms de lettres. */
export function romajiPart(text: string): string | null {
  const m = /^([はへを])([。、！？]*)$/.exec(text.trim());
  return m ? PART[m[1]!]! + Array.from(m[2]!).map(c => PUNCT[c] ?? c).join("") : romajiOf(text);
}

/** La transcription à afficher sous un texte, ou null s'il n'y a rien à transcrire (pas de kana lisible). */
export function romajiOf(text: string, ruby = false): string | null {
  if (!KANA.test(text)) return null;
  const r = ruby ? rubyRomaji(text) : romaji(text);
  /* un kanji sans lecture indiquée ne se transcrit pas : plutôt rien qu'une moitié de transcription */
  return /[a-zāīūēō]/.test(r) && !/[\u3040-\u30ff\u3400-\u9fff]/.test(r) ? r : null;
}

/* japonais cité sans crochets dans une phrase française : kana, kanji, 〜, espaces entre deux morceaux */
const BARE = /[〜～]?[\u3040-\u30ff\u3400-\u9fff]+(?:[ \u3000・]?[〜～]?[\u3040-\u30ff\u3400-\u9fff]+)*/g;
/* は, へ, を cités seuls sont des particules (wa, e, o), sauf dans un tableau de kana (« は→ば », « le は de こんにちは ») */
const AS_KANA = /^\s*(→|de [\u3040-\u30ff])/;

export interface Run { t: string; /** c'est du japonais */ jp: boolean; /** は, へ, を y sont des particules */ part: boolean; /** sa transcription */ ro: string | null }
/** Un texte français découpé en morceaux : le japonais qu'il cite (titres « J'aime : すき, きらい », explications
    « Le は de こんにちは ») avec sa transcription, et le reste. */
export function romajiRuns(s: string): Run[] {
  const out: Run[] = [];
  let last = 0;
  for (const m of s.matchAll(BARE)) {
    if (m.index > last) out.push({ t: s.slice(last, m.index), jp: false, part: false, ro: null });
    const part = !AS_KANA.test(s.slice(m.index + m[0].length));
    out.push({ t: m[0], jp: true, part, ro: part ? romajiPart(m[0]) : romajiOf(m[0]) });
    last = m.index + m[0].length;
  }
  if (last < s.length) out.push({ t: s.slice(last), jp: false, part: false, ro: null });
  return out;
}

/* le vocabulaire du programme sert à couper les mots au bon endroit (わたしは → watashi wa) */
addWords(D.flatMap(x => pV(x.v).map(v => v.jp)));
