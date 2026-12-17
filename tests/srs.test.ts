import { describe, it, expect } from "vitest";
import { calculateNextSRS } from "../src/utils/srs";
import { SRSRecord } from "../src/types";

describe("SRS (Spaced Repetition System) utility", () => {
  const mockNow = new Date("2026-08-01T12:00:00.000Z");

  it("handles 'again' rating by resetting repetitions to 0 and setting interval to 1 day", () => {
    const current: SRSRecord = {
      interval: 10,
      easeFactor: 2.5,
      repetitions: 4,
      nextReviewDate: mockNow.toISOString(),
    };

    const next = calculateNextSRS(current, "again", mockNow);
    expect(next.repetitions).toBe(0);
    expect(next.interval).toBe(1);
    expect(next.easeFactor).toBe(2.3); // 2.5 - 0.2

    const expectedDate = new Date("2026-08-02T12:00:00.000Z").toISOString();
    expect(next.nextReviewDate).toBe(expectedDate);
  });

  it("does not allow easeFactor to drop below 1.3 on 'again' or 'hard'", () => {
    const current: SRSRecord = {
      interval: 1,
      easeFactor: 1.35,
      repetitions: 1,
      nextReviewDate: mockNow.toISOString(),
    };

    const next = calculateNextSRS(current, "again", mockNow);
    expect(next.easeFactor).toBe(1.3);
  });

  it("handles 'hard' rating correctly", () => {
    const current: SRSRecord = {
      interval: 5,
      easeFactor: 2.5,
      repetitions: 2,
      nextReviewDate: mockNow.toISOString(),
    };

    const next = calculateNextSRS(current, "hard", mockNow);
    expect(next.repetitions).toBe(3);
    expect(next.interval).toBe(6); // Math.ceil(5 * 1.2) = 6
    expect(next.easeFactor).toBe(2.35); // 2.5 - 0.15
  });

  it("handles 'good' rating progression (1st, 2nd, and 3rd repetition)", () => {
    // 1st repetition
    const rep1 = calculateNextSRS(undefined, "good", mockNow);
    expect(rep1.repetitions).toBe(1);
    expect(rep1.interval).toBe(1);

    // 2nd repetition
    const rep2 = calculateNextSRS(rep1, "good", mockNow);
    expect(rep2.repetitions).toBe(2);
    expect(rep2.interval).toBe(3);

    // 3rd repetition
    const rep3 = calculateNextSRS(rep2, "good", mockNow);
    expect(rep3.repetitions).toBe(3);
    expect(rep3.interval).toBe(8); // Math.ceil(3 * 2.5) = 8
  });

  it("handles 'easy' rating progression and increases ease factor", () => {
    const rep1 = calculateNextSRS(undefined, "easy", mockNow);
    expect(rep1.repetitions).toBe(1);
    expect(rep1.interval).toBe(3);
    expect(rep1.easeFactor).toBe(2.65); // 2.5 + 0.15
  });
});
