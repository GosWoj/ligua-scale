import { describe, it, expect } from "vitest";
import { calculateLearningStreak } from "../src/utils/streak";
import { LearnedWord } from "../src/types";

describe("streak calculation utility", () => {
  const refDate = new Date("2026-08-01T12:00:00.000Z"); // Saturday Aug 1, 2026

  const createWord = (dateStr: string): LearnedWord => ({
    word: "sample",
    translation: "Muster",
    pos: "noun",
    sentenceId: "1",
    sentenceContext: "context",
    difficulty: "A1",
    dateLearned: dateStr,
  });

  it("returns 0 for empty learned words array", () => {
    expect(calculateLearningStreak([], refDate)).toBe(0);
  });

  it("returns 1 for a single learned word learned today", () => {
    const words = [createWord("2026-08-01T10:00:00.000Z")];
    expect(calculateLearningStreak(words, refDate)).toBe(1);
  });

  it("returns 1 for a learned word learned yesterday when today has no activity yet", () => {
    const words = [createWord("2026-07-31T10:00:00.000Z")];
    expect(calculateLearningStreak(words, refDate)).toBe(1);
  });

  it("calculates consecutive daily streak spanning 3 days", () => {
    const words = [
      createWord("2026-08-01T08:00:00.000Z"), // Today
      createWord("2026-07-31T15:00:00.000Z"), // Yesterday
      createWord("2026-07-30T12:00:00.000Z"), // Day before yesterday
    ];
    expect(calculateLearningStreak(words, refDate)).toBe(3);
  });

  it("resets streak to 0 if last activity was 2 or more days ago", () => {
    const words = [createWord("2026-07-29T10:00:00.000Z")];
    expect(calculateLearningStreak(words, refDate)).toBe(0);
  });

  it("counts multiple words learned on the same date only once towards streak", () => {
    const words = [
      createWord("2026-08-01T08:00:00.000Z"),
      createWord("2026-08-01T09:00:00.000Z"),
      createWord("2026-08-01T10:00:00.000Z"),
      createWord("2026-07-31T15:00:00.000Z"),
    ];
    expect(calculateLearningStreak(words, refDate)).toBe(2);
  });
});
