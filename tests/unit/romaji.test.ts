/* La transcription en lettres latines (romaji.ts) : sons, voyelles longues, particules, textes annotés. */
import { describe, expect, it } from "vitest";
import { romaji, romajiOf, romajiPart, romajiRuns, rubyRomaji } from "../../src/shared/romaji.ts";
import { D, EX, K, kanjiInfo, pKana, pV } from "../../src/shared/core.ts";
import { PLACES, TRIPS } from "../../src/shared/places/index.ts";

describe("romaji : les sons", () => {
  it("donne aux kana du programme la lecture écrite dans les leçons", () => {
    for (const x of D) for (const c of pKana(x.kana)) {
      /* les petits kana seuls (っ, ゃ) et les signes ゛゜ー n'ont pas de son à eux */
      if (/^[っッゃゅょャュョー゛゜]$/.test(c.jp)) continue;
      expect(romaji(c.jp), c.jp).toBe(c.r);
    }
  });
  it.each([
    ["きって", "kitte"], ["マッチ", "matchi"], ["ざっし", "zasshi"], ["みっつ", "mittsu"], ["はっぴゃく", "happyaku"],
    ["きんえん", "kin'en"], ["ほんや", "hon'ya"], ["しんぶん", "shinbun"], ["さんぽ", "sanpo"],
    ["ティ", "ti"], ["ファ", "fa"], ["ウィ", "wi"], ["ジェ", "je"], ["ペルピニャン", "perupinyan"],
  ])("%s → %s", (kana, want) => { expect(romaji(kana)).toBe(want); });
});

describe("romaji : les voyelles longues", () => {
  it.each([
    ["とうきょう", "tōkyō"], ["おおきい", "ōkii"], ["おかあさん", "okāsan"], ["おねえさん", "onēsan"], ["くうこう", "kūkō"],
    ["ケーキ", "kēki"], ["コーヒー", "kōhī"], ["ラーメン", "rāmen"],
    /* いい et えい ne s'allongent pas */
    ["おいしい", "oishii"], ["せんせい", "sensei"], ["いい", "ii"],
    /* la terminaison う d'un verbe ne s'allonge pas ; ううん non plus */
    ["おもう", "omou"], ["すう", "suu"], ["ううん", "uun"],
  ])("%s → %s", (kana, want) => { expect(romaji(kana)).toBe(want); });
  it("ne fait pas de voyelle longue à cheval sur deux kanji annotés", () => {
    expect(rubyRomaji("{思|おも}う")).toBe("omou");
    expect(rubyRomaji("{湖|みずうみ}")).toBe("mizuumi");
    expect(rubyRomaji("{学|がっ}{校|こう}")).toBe("gakkō");
    expect(rubyRomaji("{新大阪|しんおおさか}")).toBe("shin'ōsaka");
  });
});

describe("romaji : les phrases", () => {
  it.each([
    ["わたしは がくせいです。", "watashi wa gakusei desu."],
    ["コーヒーを ください", "kōhī o kudasai"],
    ["ねこが います。", "neko ga imasu."],
    ["スーパーに いきます。", "sūpā ni ikimasu."],
    ["トイレは どこですか。", "toire wa doko desu ka."],
    ["わたしは せんせいじゃないです。", "watashi wa sensei janai desu."],
    ["うちへ かえります", "uchi e kaerimasu"],
    ["こんにちは、げんきですか。", "konnichiwa, genki desu ka."],
    ["いっしょに えいがを みませんか。", "issho ni eiga o mimasen ka."],
    ["ちょっと まってください", "chotto matte kudasai"],
    ["ここで たばこを すってはいけません", "koko de tabako o sutte wa ikemasen"],
    ["しゃしんを とってもいいですか。", "shashin o totte mo ii desu ka."],
    ["げんきだと おもいます", "genki da to omoimasu"],
    ["はを みがく", "ha o migaku"],
    ["はが いたいです。", "ha ga itai desu."],
    ["AはBより たかいです", "A wa B yori takai desu"],
    ["〜を ください", "~ o kudasai"],
    ["〜じん", "~jin"],
    ["ありがとう ございます。", "arigatō gozaimasu."],
    ["うたが へたです。", "uta ga heta desu."],
    ["えを みに いきます。", "e o mi ni ikimasu."],
    ["あした テストが あると いいました。", "ashita tesuto ga aru to iimashita."],
    ["はいっても いいですか。", "haitte mo ii desu ka."],
    ["ごご ごじまで はたらきます。", "gogo goji made hatarakimasu."],
    ["どうして にほんごを べんきょうするの？", "dōshite nihongo o benkyōsuru no?"],
  ])("%s → %s", (kana, want) => { expect(romaji(kana)).toBe(want); });
  it("les morceaux de grammaire cités dans les explications", () => {
    for (const [kana, want] of [["って", "tte"], ["んで", "nde"], ["くない", "kunai"], ["〜たり〜たり", "~tari ~tari"], ["たことがある", "ta koto ga aru"],
      ["てはいけない", "te wa ikenai"], ["ほうがいい", "hō ga ii"], ["しゅみは〜ことです", "shumi wa ~koto desu"], ["を に へ で と", "o ni e de to"]] as const) {
      expect(romajiPart(kana), kana).toBe(want);
    }
    /* は, へ, を cités seuls : la particule */
    expect(romajiPart("は")).toBe("wa");
    expect(romajiPart("へ")).toBe("e");
    expect(romajiPart("を")).toBe("o");
    expect(romajiPart("っ")).toBeNull();
  });
  it("ne coupe pas les mots qui ressemblent à « mot + particule »", () => {
    expect(romaji("きょうとへ いきました。")).toBe("kyōto e ikimashita.");
    expect(romaji("やまだと もうします。")).toBe("yamadato mōshimasu.");
    expect(romaji("いつも")).toBe("itsumo");
    expect(romaji("〜ないでください")).toBe("~naide kudasai");
  });
  it("un kana seul porte son nom de lettre ; dans une phrase, は へ を sont des particules", () => {
    expect(romaji("は")).toBe("ha");
    expect(romaji("へ")).toBe("he");
    expect(romaji("を")).toBe("o");
    expect(romaji("は せんせいです")).toBe("wa sensei desu");
  });
});

describe("rubyRomaji : les textes de la section Voyage", () => {
  it.each([
    ["{金曜日|きんようび}は {休|やす}みです", "kin'yōbi wa yasumi desu"],
    ["{東京|とうきょう}へ ようこそ", "tōkyō e yōkoso"],
    ["{駅|えき}から {歩|ある}いて {5分|ごふん}です", "eki kara aruite gofun desu"],
    ["{歯|は}が {痛|いた}い", "ha ga itai"],
    ["{静|しず}かに", "shizukani"],
    ["{少年|しょうねん}よ、{大志|たいし}を{抱|いだ}け。", "shōnen yo, taishi o idake."],
    ["{元祖|がんそ}ラーメン{横丁|よこちょう}", "ganso rāmen yokochō"],
    ["{火山|かざん}ガスに {注意|ちゅうい}", "kazangasu ni chūi"],
    ["{夏草|なつくさ}や {兵|つわもの}どもが {夢|ゆめ}の{跡|あと}", "natsukusa ya tsuwamonodomoga yume no ato"],
    ["ご{乗船|じょうせん}ありがとうございます。", "gojōsen arigatō gozaimasu."],
    ["{人|ひと}びとは {米|こめ}を つくっていました。", "hitobito wa kome o tsukutte imashita."],
    ["{大人|おとな} 500円", "otona 500 en"],
    ["{知床国立公園|しれとここくりつこうえん}", "shiretoko kokuritsu kōen"],
    ["{源頼朝|みなもとのよりとも}は {鎌倉|かまくら}に {幕府|ばくふ}を {開|ひら}きました。", "minamoto no yoritomo wa kamakura ni bakufu o hirakimashita."],
  ])("%s → %s", (text, want) => { expect(rubyRomaji(text)).toBe(want); });
});

describe("romajiRuns : le japonais cité dans un texte français", () => {
  const shown = (s: string): string => romajiRuns(s).map(r => r.t + (r.ro ? "[" + r.ro + "]" : "")).join("");
  it("transcrit chaque passage, et laisse le français tel quel", () => {
    expect(shown("J'aime : すき, きらい")).toBe("J'aime : すき[suki], きらい[kirai]");
    expect(shown("Proposer : 〜ませんか, 〜ましょう")).toBe("Proposer : 〜ませんか[~masen ka], 〜ましょう[~mashō]");
    expect(shown("Il faut : 〜なければ なりません")).toBe("Il faut : 〜なければ なりません[~nakereba narimasen]");
    expect(shown("Bilan de la semaine")).toBe("Bilan de la semaine");
  });
  it("は, へ, を cités seuls sont des particules, sauf dans un tableau de kana", () => {
    expect(shown("A は B です, et la négation")).toBe("A は[wa] B です[desu], et la négation");
    expect(shown("Aller, venir, rentrer : に et へ")).toBe("Aller, venir, rentrer : に[ni] et へ[e]");
    expect(shown("Hiragana 3 : な → ほ")).toBe("Hiragana 3 : な[na] → ほ[ho]");
    expect(shown("は→ば")).toBe("は[ha]→ば[ba]");
    expect(shown("Le は de こんにちは se lit wa.")).toBe("Le は[ha] de こんにちは[konnichiwa] se lit wa.");
  });
  it("tous les titres des 90 jours se transcrivent", () => {
    for (const x of D) for (const r of romajiRuns(x.t)) if (r.jp) expect(r.ro, x.t).toMatch(/^[a-zāīūēō~ ]+$/);
  });
});

describe("romajiOf : rien à afficher sans kana", () => {
  it("rend null pour un prix, un signe seul ou du texte sans japonais", () => {
    expect(romajiOf("950円", true)).toBeNull();
    expect(romajiOf("ー")).toBeNull();
    expect(romajiOf("Bonjour")).toBeNull();
    expect(romajiOf("っ")).toBeNull();
    expect(romajiOf("あ")).toBe("a");
  });
  it("rend null quand un kanji reste sans lecture : pas de demi-transcription", () => {
    expect(romajiOf("味噌ラーメン", true)).toBeNull();
    expect(romajiOf("{味噌|みそ}ラーメン", true)).toBe("miso rāmen");
  });
});

describe("tout le contenu se transcrit", () => {
  const latin = /^[a-zāīūēō0-9A-ZÀ-ÿ○\s'.,?!~…«»\u00a0():;/—–→¥%-]+$/;
  it("le programme : vocabulaire, exemples, citations des leçons, lectures des kanji", () => {
    const all: string[] = [];
    for (const x of D) { for (const v of pV(x.v)) all.push(v.jp); for (const t of [x.n, x.d]) for (const m of t.matchAll(/「([^」]+)」/g)) all.push(m[1]!); }
    for (const e of Object.values(EX)) all.push(e[0]);
    for (const c of Object.keys(K)) for (const r of kanjiInfo(c).readings) all.push(r.say);
    for (const s of all) { const r = romajiOf(s); if (r !== null) expect(r, s).toMatch(latin); }
  });
  it("la section Voyage : noms, textes à lire, mots utiles, récits", () => {
    const all: string[] = [];
    for (const p of PLACES) {
      all.push(p.name.jp, p.city.jp, p.pref);
      for (const r of p.readings) { for (const l of r.lines) all.push(l.jp); for (const w of r.words || []) all.push(w[0]); }
      if (p.story) { all.push(p.story.era); for (const l of p.story.lines || []) all.push(l.jp); }
    }
    for (const t of TRIPS) all.push(t.jp);
    for (const s of all) { const r = romajiOf(s, true); if (r !== null) expect(r, s).toMatch(latin); }
  });
});
