import { describe, it, expect } from "vitest";
import {
  buildGapExercises,
  buildSingleTextMultiGapExercise,
  checkGapAnswer,
  getDueWords,
  shuffleArray,
} from "../src/utils/gapFill";
import { GeneratedSentence, LearnedWord } from "../src/types";

describe("gapFill utilities", () => {
  it("returns true for exact string match", () => {
    expect(checkGapAnswer("Bahnhof", "Bahnhof")).toBe(true);
  });

  it("returns true case-insensitively and ignoring punctuation", () => {
    expect(checkGapAnswer("bahnhof", "Bahnhof")).toBe(true);
    expect(checkGapAnswer("bahnhof!", "Bahnhof")).toBe(true);
    expect(checkGapAnswer("  Wasser  ", "Wasser")).toBe(true);
  });

  it("returns false for incorrect answer", () => {
    expect(checkGapAnswer("Flughafen", "Bahnhof")).toBe(false);
  });

  it("returns false for empty input", () => {
    expect(checkGapAnswer("", "Bahnhof")).toBe(false);
    expect(checkGapAnswer("Bahnhof", "")).toBe(false);
  });

  it("places N simultaneous non-overlapping gaps inline in a single story text", () => {
    const story: GeneratedSentence = {
      id: "story-1",
      original:
        "Morgens kaufe ich frisches Brot beim Bäcker und trinke einen heißen Kaffee.",
      translation:
        "In the morning I buy fresh bread at the bakery and drink a hot coffee.",
      language: "de",
      difficulty: "A2",
      context: "Breakfast routine",
      mode: "story",
      sentenceCount: 3,
      vocabulary: [
        { word: "Brot", translation: "bread", pos: "noun" },
        { word: "Bäcker", translation: "bakery", pos: "noun" },
        { word: "Kaffee", translation: "coffee", pos: "noun" },
        { word: "frisches", translation: "fresh", pos: "adjective" },
      ],
    };

    const exercise = buildSingleTextMultiGapExercise(story, 4);
    expect(exercise.gaps.length).toBe(4);
    // Gaps should be ordered left-to-right in reading order
    for (let i = 1; i < exercise.gaps.length; i++) {
      expect(exercise.gaps[i].start).toBeGreaterThanOrEqual(exercise.gaps[i - 1].end);
      expect(exercise.gaps[i].gapNumber).toBe(i + 1);
    }

    // Reconstructing text from segments + targetWords yields original text verbatim
    const reconstructed = exercise.segments
      .map((seg) =>
        seg.type === "text"
          ? seg.text
          : exercise.gaps.find((g) => g.id === seg.gapId)!.targetWord
      )
      .join("");
    expect(reconstructed).toBe(story.original);
  });

  it("builds 1 gap per card in multi-card mode", () => {
    const cards: GeneratedSentence[] = [
      {
        id: "1",
        original: "Ich trinke Kaffee.",
        translation: "I drink coffee.",
        language: "de",
        difficulty: "A1",
        context: "Morning",
        vocabulary: [{ word: "Kaffee", translation: "coffee", pos: "noun" }],
      },
      {
        id: "2",
        original: "Der Zug fährt ab.",
        translation: "The train departs.",
        language: "de",
        difficulty: "A1",
        context: "Station",
        vocabulary: [{ word: "Zug", translation: "train", pos: "noun" }],
      },
    ];

    const exercises = buildGapExercises(cards, 4);
    expect(exercises.length).toBe(2);
    expect(exercises[0].gaps.length).toBe(1);
    expect(exercises[0].gaps[0].targetWord).toBe("Kaffee");
    expect(exercises[1].gaps.length).toBe(1);
    expect(exercises[1].gaps[0].targetWord).toBe("Zug");

    const singleCard = [{ ...cards[0], mode: "cards" as const }];
    const singleCardExercise = buildGapExercises(singleCard, 4);
    expect(singleCardExercise.length).toBe(1);
    expect(singleCardExercise[0].gaps.length).toBe(1);
  });

  it("targets German articles and contractions in 'articles' gap focus", () => {
    const story: GeneratedSentence = {
      id: "art-1",
      original: "Der Mann geht in die Stadt und kauft ein Buch im Laden.",
      translation: "The man goes into the city and buys a book in the shop.",
      language: "de",
      difficulty: "A1",
      context: "Shopping trip",
      mode: "story",
      sentenceCount: 2,
      vocabulary: [
        { word: "Mann", translation: "man", pos: "noun", gender: "der" },
        { word: "Buch", translation: "book", pos: "noun", gender: "das" },
      ],
    };

    const ex = buildSingleTextMultiGapExercise(story, 4, "articles");
    expect(ex.focus).toBe("articles");
    expect(ex.gaps.map((g) => g.targetWord)).toEqual(["Der", "die", "ein", "im"]);
  });

  it("targets German verbs and separable prefixes in 'verbs' gap focus", () => {
    const story: GeneratedSentence = {
      id: "verb-1",
      original: "Ich kaufe jeden Samstag im Supermarkt ein und trinke dann Kaffee.",
      translation: "I shop at the supermarket every Saturday and then drink coffee.",
      language: "de",
      difficulty: "A2",
      context: "Weekend errands",
      mode: "story",
      sentenceCount: 2,
      vocabulary: [
        { word: "kaufe", translation: "shop / buy", pos: "verb" },
        { word: "Supermarkt", translation: "supermarket", pos: "noun", gender: "der" },
      ],
    };

    const ex = buildSingleTextMultiGapExercise(story, 2, "verbs");
    expect(ex.focus).toBe("verbs");
    expect(ex.gaps.map((g) => g.targetWord)).toContain("kaufe");
    expect(ex.gaps.map((g) => g.targetWord)).toContain("trinke");

    const sepSentence: GeneratedSentence = {
      id: "verb-2",
      original: "Ich kaufe heute ein.",
      translation: "I am shopping today.",
      language: "de",
      difficulty: "A1",
      context: "Errands",
      mode: "story",
      sentenceCount: 1,
      vocabulary: [{ word: "kaufe", translation: "buy", pos: "verb" }],
    };
    const sepEx = buildSingleTextMultiGapExercise(sepSentence, 2, "verbs");
    expect(sepEx.gaps.map((g) => g.targetWord)).toEqual(["kaufe", "ein"]);
    expect(sepEx.gaps[1].cluePos).toBe("prefix");
  });

  it("identifies due words correctly based on SRS nextReviewDate", () => {
    const now = new Date("2026-12-17T12:00:00.000Z");
    const words: LearnedWord[] = [
      {
        word: "Bahnhof",
        translation: "train station",
        pos: "noun",
        sentenceId: "s1",
        sentenceContext: "Travel",
        difficulty: "A1",
        dateLearned: "2026-12-15T12:00:00.000Z",
      },
      {
        word: "Wasser",
        translation: "water",
        pos: "noun",
        sentenceId: "s2",
        sentenceContext: "Dining",
        difficulty: "A1",
        dateLearned: "2026-12-15T12:00:00.000Z",
        srs: {
          interval: 3,
          easeFactor: 2.5,
          repetitions: 2,
          nextReviewDate: "2026-12-20T12:00:00.000Z",
        },
      },
      {
        word: "Brot",
        translation: "bread",
        pos: "noun",
        sentenceId: "s3",
        sentenceContext: "Bakery",
        difficulty: "A1",
        dateLearned: "2026-12-15T12:00:00.000Z",
        srs: {
          interval: 1,
          easeFactor: 2.5,
          repetitions: 1,
          nextReviewDate: "2026-12-16T12:00:00.000Z",
        },
      },
    ];

    const due = getDueWords(words, now);
    expect(due.map((w) => w.word)).toEqual(["Bahnhof", "Brot"]);
  });

  it("shuffleArray preserves elements without mutation", () => {
    const original = [1, 2, 3, 4, 5];
    const shuffled = shuffleArray(original);
    expect(original).toEqual([1, 2, 3, 4, 5]);
    expect(shuffled.sort((a, b) => a - b)).toEqual([1, 2, 3, 4, 5]);
  });
});
