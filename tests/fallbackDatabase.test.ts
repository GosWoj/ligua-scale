import { describe, it, expect } from "vitest";
import { FALLBACK_SENTENCES } from "../serverFallback";

describe("FALLBACK_SENTENCES curated database", () => {
  const languages: ("de" | "en")[] = ["de", "en"];
  const cefrLevels = ["A1", "A2", "B1", "B2", "C1", "C2"];

  it("contains all supported languages", () => {
    languages.forEach((lang) => {
      expect(FALLBACK_SENTENCES).toHaveProperty(lang);
    });
  });

  it("contains entries for all CEFR levels in German and English", () => {
    languages.forEach((lang) => {
      cefrLevels.forEach((level) => {
        expect(FALLBACK_SENTENCES[lang]).toHaveProperty(level);
        const list = FALLBACK_SENTENCES[lang][level];
        expect(Array.isArray(list)).toBe(true);
        expect(list.length).toBeGreaterThan(0);
      });
    });
  });

  it("validates that all fallback sentence records have complete required properties", () => {
    languages.forEach((lang) => {
      cefrLevels.forEach((level) => {
        const sentences = FALLBACK_SENTENCES[lang][level];
        sentences.forEach((item, index) => {
          expect(typeof item.original).toBe("string");
          expect(item.original.trim().length).toBeGreaterThan(0);

          expect(typeof item.translation).toBe("string");
          expect(item.translation.trim().length).toBeGreaterThan(0);

          expect(typeof item.context).toBe("string");
          expect(item.context.trim().length).toBeGreaterThan(0);

          expect(Array.isArray(item.vocabulary)).toBe(true);
          expect(item.vocabulary.length).toBeGreaterThan(0);

          item.vocabulary.forEach((vocab) => {
            expect(typeof vocab.word).toBe("string");
            expect(vocab.word.trim().length).toBeGreaterThan(0);
            expect(typeof vocab.translation).toBe("string");
            expect(vocab.translation.trim().length).toBeGreaterThan(0);
            expect(typeof vocab.pos).toBe("string");
            expect(vocab.pos.trim().length).toBeGreaterThan(0);
          });
        });
      });
    });
  });
});
