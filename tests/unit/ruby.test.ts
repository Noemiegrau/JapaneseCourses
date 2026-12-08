/* Tests de src/shared/places/ruby.ts : texte japonais annoté {漢字|かんじ}. */
import { describe, expect, it } from "vitest";
import { rubyKana, rubyParts, rubyPlain } from "../../src/shared/places/ruby.ts";

describe("ruby", () => {
  const s = "{東京|とうきょう}へ {行|い}きます";

  it("découpe en morceaux annotés et morceaux nus", () => {
    expect(rubyParts(s)).toEqual([
      { t: "東京", r: "とうきょう" }, { t: "へ " }, { t: "行", r: "い" }, { t: "きます" },
    ]);
  });

  it("rend le texte avec kanji et le texte en kana", () => {
    expect(rubyPlain(s)).toBe("東京へ 行きます");
    expect(rubyKana(s)).toBe("とうきょうへ いきます");
  });

  it("laisse intact un texte sans annotation", () => {
    expect(rubyParts("こんにちは")).toEqual([{ t: "こんにちは" }]);
    expect(rubyPlain("こんにちは")).toBe("こんにちは");
    expect(rubyKana("こんにちは")).toBe("こんにちは");
  });

  it("gère la chaîne vide et une annotation seule", () => {
    expect(rubyParts("")).toEqual([]);
    expect(rubyParts("{駅|えき}")).toEqual([{ t: "駅", r: "えき" }]);
  });

  it("ignore les accolades mal formées", () => {
    expect(rubyPlain("{駅}")).toBe("{駅}");
    expect(rubyPlain("{駅|}")).toBe("{駅|}");
    expect(rubyParts("{駅|えき")).toEqual([{ t: "{駅|えき" }]);
  });

  it("enchaîne deux annotations collées", () => {
    expect(rubyParts("{日|に}{本|ほん}")).toEqual([{ t: "日", r: "に" }, { t: "本", r: "ほん" }]);
  });
});
