import { describe, it, expect } from "vitest";
import { calculateMatchScore } from "../src/utils/speech";

describe("speech match score utility", () => {
  it("returns 100 for exact string match", () => {
    const score = calculateMatchScore("Hallo wie geht es dir", "Hallo wie geht es dir");
    expect(score).toBe(100);
  });

  it("ignores punctuation and case differences", () => {
    const score = calculateMatchScore("hallo, WIE geht es DIR?", "Hallo! Wie geht es dir.");
    expect(score).toBe(100);
  });

  it("calculates accurate partial match score", () => {
    // 3 out of 5 words matched -> 60%
    const score = calculateMatchScore("Hallo wie geht", "Hallo wie geht es dir");
    expect(score).toBe(60);
  });

  it("returns 0 when no words match", () => {
    const score = calculateMatchScore("apple banana", "Guten Morgen Welt");
    expect(score).toBe(0);
  });

  it("handles empty or missing strings gracefully", () => {
    expect(calculateMatchScore("", "Hallo")).toBe(0);
    expect(calculateMatchScore("Hallo", "")).toBe(0);
    expect(calculateMatchScore("", "")).toBe(0);
  });
});
