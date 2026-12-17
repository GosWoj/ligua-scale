import { describe, it, expect } from "vitest";
import {
  getGenderBadgeMeta,
  normalizeGermanGender,
  normalizeGermanVocabulary,
} from "../src/utils/germanVocab";

describe("germanVocab utilities", () => {
  it("normalizes explicit gender tokens accurately", () => {
    expect(normalizeGermanGender("masculine")).toBe("der");
    expect(normalizeGermanGender("feminine")).toBe("die");
    expect(normalizeGermanGender("neuter")).toBe("das");
    expect(normalizeGermanGender("pl")).toBe("plural");
  });

  it("infers gender for German nouns from known dictionary and suffixes", () => {
    expect(normalizeGermanGender(undefined, "noun", "Bahnhof")).toBe("der");
    expect(normalizeGermanGender(undefined, "noun", "Gesundheit")).toBe("die");
    expect(normalizeGermanGender(undefined, "noun", "Mädchen")).toBe("das");
    expect(normalizeGermanGender(undefined, "verb", "kaufen")).toBeUndefined();
  });

  it("returns color-coded gender badge metadata for German nouns only", () => {
    const der = getGenderBadgeMeta("der", "noun", "Bahnhof", "de");
    const die = getGenderBadgeMeta("die", "noun", "Weltreise", "de");
    const das = getGenderBadgeMeta("das", "noun", "Buch", "de");
    const en = getGenderBadgeMeta("der", "noun", "station", "en");

    expect(der?.article).toBe("der");
    expect(der?.badgeClass).toContain("sky");
    expect(die?.article).toBe("die");
    expect(die?.badgeClass).toContain("rose");
    expect(das?.article).toBe("das");
    expect(das?.badgeClass).toContain("emerald");
    expect(en).toBeNull();
  });

  it("normalizes German vocabulary arrays preserving plurals and filling inferred gender", () => {
    const normalized = normalizeGermanVocabulary(
      [
        { word: "Buch", translation: "book", pos: "noun", plural: "die Bücher" },
        { word: "laufen", translation: "to run", pos: "verb" },
      ],
      "de"
    );

    expect(normalized[0].gender).toBe("das");
    expect(normalized[0].plural).toBe("die Bücher");
    expect(normalized[1].gender).toBeUndefined();
  });
});
