/* Tests de src/shared/core.ts : contenu des 90 jours, cartes, quiz, phrases, audio, dates. */
import { describe, expect, it } from "vitest";
import {
  ALL, CARDS, D, EC, FIRST, N, addD, allSayKeys, audioId, buildQuiz, cardLabel, cardSay, cardsOf, diffD, isBilan,
  isDate, isKatakana, kanjiInfo, kanjiOf, material, pKana, pV, phrasesOf, profOf, rng, sayKey, shuffle, splitSentences,
  today, totals, weekOf,
} from "../../src/shared/core.ts";

/** Instant local « année, mois (1-12), jour, heure, minute » : les tests ne dépendent pas du fuseau de la machine. */
const at = (y: number, m: number, d: number, h: number, min = 0): number => new Date(y, m - 1, d, h, min).getTime();

describe("contenu du programme", () => {
  it("contient 90 jours, chacun avec titre, leçon et activité à deux", () => {
    expect(N).toBe(90);
    expect(D).toHaveLength(90);
    D.forEach((x, i) => {
      expect(x.t, "titre du jour " + i).toBeTruthy();
      expect(x.n, "leçon du jour " + i).toBeTruthy();
      expect(x.d, "activité du jour " + i).toBeTruthy();
    });
  });

  it("place un bilan tous les 7 jours, sauf à la fin du programme", () => {
    expect(isBilan(5)).toBe(false);
    expect(isBilan(6)).toBe(true);
    expect(isBilan(83)).toBe(true);
    expect(isBilan(89)).toBe(false);
    expect(isBilan(90 - 1)).toBe(false);
    expect(Array.from({ length: 90 }, (_, i) => i).filter(isBilan)).toHaveLength(12);
  });

  it("calcule la semaine et le professeur de chaque jour", () => {
    expect(weekOf(0)).toBe(0);
    expect(weekOf(6)).toBe(0);
    expect(weekOf(7)).toBe(1);
    expect(weekOf(89)).toBe(12);
    expect(profOf(0)).toBe("a");
    expect(profOf(1)).toBe("b");
    expect(profOf(89)).toBe("b");
  });

  it("propose une écoute non vide pour chaque jour (jours 0 et 89 compris)", () => {
    expect(EC).toHaveLength(90);
    EC.forEach((e, i) => expect(e, "écoute du jour " + i).toBeTruthy());
  });

  it("totalise kana, mots et kanji du programme", () => {
    expect(totals.kana).toBeGreaterThanOrEqual(92); // 46 hiragana + 46 katakana au minimum
    expect(totals.voc).toBeGreaterThan(100);
    expect(totals.kj).toBeGreaterThan(50);
    let kj = 0;
    for (let i = 0; i < N; i++) kj += kanjiOf(i).length;
    expect(totals.kj).toBe(kj);
  });
});

describe("analyse du contenu", () => {
  it("découpe le vocabulaire « jp=fr;jp=fr »", () => {
    expect(pV("はい=oui;いいえ=non")).toEqual([{ jp: "はい", fr: "oui" }, { jp: "いいえ", fr: "non" }]);
    expect(pV("a=b=c")).toEqual([{ jp: "a", fr: "b=c" }]); // seul le premier « = » sépare
    expect(pV(undefined)).toEqual([]);
    expect(pV("")).toEqual([]);
  });

  it("découpe les kana « あa いi »", () => {
    expect(pKana("あa いi")).toEqual([{ jp: "あ", r: "a" }, { jp: "い", r: "i" }]);
    expect(pKana("しshi")).toEqual([{ jp: "し", r: "shi" }]);
    expect(pKana(undefined)).toEqual([]);
  });

  it("reconnaît les katakana", () => {
    expect(isKatakana("カ")).toBe(true);
    expect(isKatakana("ー")).toBe(true);
    expect(isKatakana("か")).toBe(false);
    expect(isKatakana("")).toBe(false);
  });

  it("sépare sens et lectures d'un kanji", () => {
    const k = kanjiInfo("一");
    expect(k.fr).toBe("un");
    expect(k.readings.map(r => r.disp)).toEqual(["いち", "ひと(つ)"]);
    expect(k.readings.map(r => r.say)).toEqual(["いち", "ひとつ"]); // parenthèses retirées pour la prononciation
  });

  it("gère un kanji inconnu sans planter", () => {
    expect(kanjiInfo("Z")).toEqual({ c: "Z", fr: "", readings: [] });
  });

  it("découpe un paragraphe en phrases", () => {
    expect(splitSentences("Bonjour. Ça va ? Oui !")).toEqual(["Bonjour.", "Ça va ?", "Oui !"]);
    expect(splitSentences("Un seul bloc sans majuscule. suite")).toEqual(["Un seul bloc sans majuscule. suite"]);
    expect(splitSentences("")).toEqual([]);
    expect(splitSentences(null as unknown as string)).toEqual([]);
    expect(splitSentences("Fin. 「La suite」 arrive.")).toEqual(["Fin.", "「La suite」 arrive."]);
  });
});

describe("cartes", () => {
  it("produit des identifiants uniques par jour, préfixés selon le type", () => {
    for (let i = 0; i < N; i++) {
      const ids = cardsOf(i).map(c => c.id);
      expect(new Set(ids).size, "doublon au jour " + i).toBe(ids.length);
    }
    const all = Object.values(ALL);
    for (const c of all) {
      const prefix = c.t === "kana" ? "h" : c.t === "kanji" ? "k" : "v";
      expect(c.id.startsWith(prefix)).toBe(true);
    }
  });

  it("indexe chaque carte au premier jour où elle apparaît", () => {
    for (const id in ALL) expect(CARDS[FIRST[id]!]!.some(c => c.id === id)).toBe(true);
    expect(Object.keys(FIRST)).toHaveLength(Object.keys(ALL).length);
    // le premier jour apporte des kana : la toute première carte est un kana
    expect(CARDS[0]![0]!.t).toBe("kana");
    expect(FIRST[CARDS[0]![0]!.id]).toBe(0);
  });

  it("nomme le type de carte et ce qu'on prononce", () => {
    expect(cardLabel({ id: "hあ", t: "kana", f: "あ", b: "a" })).toBe("Hiragana");
    expect(cardLabel({ id: "hア", t: "kana", f: "ア", b: "a" })).toBe("Katakana");
    expect(cardLabel({ id: "k一", t: "kanji", f: "一", b: "" })).toBe("Kanji");
    expect(cardLabel({ id: "vx|y", t: "mot", f: "x", b: "y" })).toBe("Mot");
    expect(cardSay({ id: "k一", t: "kanji", f: "一", b: "" })).toBe("いち");
    expect(cardSay({ id: "vx|y", t: "mot", f: "x", b: "y" })).toBe("x");
  });
});

describe("clés et identifiants audio", () => {
  it("nettoie un texte affiché pour obtenir ce qui se prononce", () => {
    expect(sayKey("〜を ください")).toBe("を ください");
    expect(sayKey("ここです / あそこです")).toBe("ここです、あそこです");
    expect(sayKey("(prénom)さんです")).toBe("さんです"); // indication en français retirée
    expect(sayKey("ひと(つ)")).toBe("ひとつ");
    expect(sayKey("すみません！ — はい")).toBe("すみません！ はい");
  });

  it("renvoie null s'il n'y a rien à dire", () => {
    expect(sayKey(null)).toBeNull();
    expect(sayKey(undefined)).toBeNull();
    expect(sayKey("")).toBeNull();
    expect(sayKey("   ")).toBeNull();
    expect(sayKey("abc 123")).toBeNull();
    expect(sayKey("…")).toBeNull();
  });

  it("remplace les petits kana isolés par leur forme pleine", () => {
    expect(sayKey("ゃ")).toBe("や");
    expect(sayKey("っ")).toBe("つ");
    expect(sayKey("ッ")).toBe("ツ");
  });

  it("calcule un FNV-1a 32 bits sur 8 caractères hexadécimaux", () => {
    expect(audioId("")).toBe("811c9dc5"); // valeur initiale de FNV-1a
    expect(audioId("a")).toBe("e40c292c"); // vecteur de test connu de FNV-1a 32 bits
    expect(audioId("あ")).toMatch(/^[0-9a-f]{8}$/);
    expect(audioId("あ")).toBe(audioId("あ"));
    expect(audioId("あ")).not.toBe(audioId("い"));
  });

  it("n'a aucune collision entre les textes du programme, et chaque clé est déjà nettoyée", () => {
    const keys = allSayKeys();
    expect(keys.length).toBeGreaterThan(500);
    const ids = new Map<string, string>();
    for (const k of keys) {
      expect(sayKey(k), "clé non stable : " + k).toBe(k);
      const id = audioId(k);
      expect(ids.has(id), `collision ${k} / ${ids.get(id)}`).toBe(false);
      ids.set(id, k);
    }
  });
});

describe("dates (la journée change à 4 h du matin)", () => {
  it("compte encore la veille à 3 h 59, et le nouveau jour à 4 h 00", () => {
    expect(today(at(2026, 12, 8, 3, 59))).toBe("2026-12-07");
    expect(today(at(2026, 12, 8, 4, 0))).toBe("2026-12-08");
    expect(today(at(2026, 12, 8, 0, 0))).toBe("2026-12-07");
    expect(today(at(2026, 12, 8, 23, 59))).toBe("2026-12-08");
  });

  it("passe correctement le 1er janvier et le 29 février", () => {
    expect(today(at(2027, 1, 1, 2))).toBe("2026-12-31");
    expect(today(at(2028, 3, 1, 3))).toBe("2028-02-29");
  });

  it("utilise l'heure courante sans argument", () => {
    expect(today()).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });

  it("ajoute et soustrait des jours à travers les mois, années et bissextiles", () => {
    expect(addD("2026-12-31", 1)).toBe("2027-01-01");
    expect(addD("2027-01-01", -1)).toBe("2026-12-31");
    expect(addD("2028-02-28", 1)).toBe("2028-02-29");
    expect(addD("2027-02-28", 1)).toBe("2027-03-01");
    expect(addD("2026-12-08", 0)).toBe("2026-12-08");
    expect(addD("2026-01-31", 30)).toBe("2026-03-02");
  });

  it("calcule l'écart en jours, signe compris, sans effet des changements d'heure", () => {
    expect(diffD("2026-12-08", "2026-12-08")).toBe(0);
    expect(diffD("2026-12-08", "2026-12-01")).toBe(7);
    expect(diffD("2026-12-01", "2026-12-08")).toBe(-7);
    expect(diffD("2026-04-01", "2026-03-01")).toBe(31);
    expect(diffD("2027-01-01", "2026-01-01")).toBe(365);
    expect(diffD(addD("2026-03-20", 20), "2026-03-20")).toBe(20); // traverse le passage à l'heure d'été
  });

  it("valide une date AAAA-MM-JJ qui existe", () => {
    expect(isDate("2026-12-08")).toBe(true);
    expect(isDate("2028-02-29")).toBe(true);
    expect(isDate("2027-02-29")).toBe(false);
    expect(isDate("2026-13-01")).toBe(false);
    expect(isDate("2026-00-10")).toBe(false);
    expect(isDate("2026-12-32")).toBe(false);
    expect(isDate("2026-1-1")).toBe(false);
    expect(isDate("")).toBe(false);
    expect(isDate(20261208)).toBe(false);
    expect(isDate(null)).toBe(false);
  });
});

describe("hasard reproductible", () => {
  it("rng donne la même suite pour la même graine, des valeurs dans [0, 1[", () => {
    const a = rng(42), b = rng(42), c = rng(43);
    const sa = Array.from({ length: 20 }, a), sb = Array.from({ length: 20 }, b), sc = Array.from({ length: 20 }, c);
    expect(sa).toEqual(sb);
    expect(sa).not.toEqual(sc);
    sa.forEach(v => { expect(v).toBeGreaterThanOrEqual(0); expect(v).toBeLessThan(1); });
  });

  it("shuffle garde les mêmes éléments, ne modifie pas l'original et est reproductible", () => {
    const src = [1, 2, 3, 4, 5, 6, 7, 8];
    const copy = src.slice();
    const out = shuffle(src, rng(5));
    expect(src).toEqual(copy);
    expect(out.slice().sort()).toEqual(copy);
    expect(shuffle(src, rng(5))).toEqual(out);
    expect(shuffle([], rng(1))).toEqual([]);
  });
});

describe("matière d'une journée", () => {
  it("reprend la semaine pour un bilan", () => {
    const m = material(6);
    expect(m.review).toBe(true);
    const days = new Set([...m.kana, ...m.voc, ...m.kj].map(x => x.day));
    expect(Math.min(...days)).toBeGreaterThanOrEqual(0);
    expect(Math.max(...days)).toBeLessThanOrEqual(6);
  });

  it("reprend tout le programme à la fin (jour 89)", () => {
    const m = material(89);
    expect(m.review).toBe(true);
    expect(Math.min(...m.kana.map(x => x.day))).toBe(0);
  });
});

describe("buildQuiz", () => {
  it("est reproductible pour un même jour et une même tentative, et change avec la tentative", () => {
    expect(buildQuiz(10)).toEqual(buildQuiz(10));
    expect(buildQuiz(10, 1)).toEqual(buildQuiz(10, 1));
    expect(buildQuiz(10, 1)).not.toEqual(buildQuiz(10, 0));
  });

  it("produit au moins 8 questions bien formées pour chacun des 90 jours", () => {
    for (let i = 0; i < N; i++) {
      const qs = buildQuiz(i);
      expect(qs.length, "jour " + i).toBeGreaterThanOrEqual(8);
      for (const q of qs) {
        expect(q.q).toBeTruthy();
        expect(q.kind).toBeTruthy();
        if (q.type === "mcq") {
          expect(q.options.length, `jour ${i} ${q.kind}`).toBeGreaterThanOrEqual(2);
          expect(q.options.length).toBeLessThanOrEqual(4);
          expect(q.answer).toBeGreaterThanOrEqual(0);
          expect(q.answer).toBeLessThan(q.options.length);
          const labels = q.options.map(o => o.t);
          expect(new Set(labels).size, `options en double jour ${i} : ${labels}`).toBe(labels.length);
        } else if (q.type === "pairs") {
          expect(q.pairs.length).toBeGreaterThanOrEqual(3);
          expect(new Set(q.pairs.map(p => p.r)).size).toBe(q.pairs.length);
          expect(q.right.slice().sort()).toEqual(q.pairs.map((_, k) => k));
        } else if (q.type === "order") {
          expect(q.tokens.length).toBeGreaterThanOrEqual(3);
          expect(q.shuffled.slice().sort()).toEqual(q.tokens.map((_, k) => k));
          expect(q.shuffled.every((v, k) => v === k), "ordre déjà résolu").toBe(false);
          expect(q.shuffled.map(k => q.tokens[k]).join(" ")).not.toBe(q.sol);
          expect(q.tokens.join(" ")).toBe(q.sol);
        } else {
          expect(q.target).toBeTruthy();
          expect(q.hint).toBeTruthy();
        }
      }
    }
  });

  it("n'a pas de texte à prononcer vide : chaque « say » donne une clé audio", () => {
    for (const i of [0, 1, 6, 13, 27, 55, 83, 88, 89]) {
      for (const q of buildQuiz(i)) if (q.type !== "pairs") expect(sayKey(q.say), `jour ${i} ${q.kind}`).toBeTruthy();
    }
  });

  it("la bonne réponse d'un QCM figure bien à l'indice indiqué", () => {
    for (const q of buildQuiz(0)) {
      if (q.type !== "mcq") continue;
      // la solution affichée « x = y » contient le texte de la bonne option
      const good = q.options[q.answer]!.t;
      expect(q.sol.includes(good), `${q.sol} / ${good}`).toBe(true);
    }
  });

  it("le jour 0 (premier hiragana) porte surtout sur des kana", () => {
    const kinds = buildQuiz(0).map(q => q.kind);
    expect(kinds.some(k => k.startsWith("kana") || k === "r-kana")).toBe(true);
  });
});

describe("phrasesOf (écoute active)", () => {
  it("donne des phrases sans doublon pour chaque jour, jours 0 et 89 compris", () => {
    for (let i = 0; i < N; i++) {
      const ps = phrasesOf(i);
      expect(ps.length, "jour " + i).toBeGreaterThan(0);
      expect(new Set(ps.map(p => p.jp)).size).toBe(ps.length);
      ps.forEach(p => { expect(p.jp).toBeTruthy(); expect(p.fr).toBeTruthy(); });
    }
  });

  it("marque les kana (« kana: 1 ») et lit d'abord les kana du jour 0", () => {
    const ps = phrasesOf(0);
    const k = pKana(D[0]!.kana);
    expect(ps.slice(0, k.length).map(p => p.jp)).toEqual(k.map(c => c.jp));
    expect(ps[0]!.kana).toBe(1);
  });
});
