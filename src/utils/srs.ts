import { SRSRecord } from "../types";

export function calculateNextSRS(
  current: SRSRecord | undefined,
  rating: "again" | "hard" | "good" | "easy",
  nowDate: Date = new Date()
): SRSRecord {
  const initial: SRSRecord = current || {
    interval: 0,
    easeFactor: 2.5,
    repetitions: 0,
    nextReviewDate: nowDate.toISOString(),
  };

  let { interval, easeFactor, repetitions } = initial;

  if (rating === "again") {
    repetitions = 0;
    interval = 1;
    easeFactor = Math.max(1.3, easeFactor - 0.2);
  } else if (rating === "hard") {
    repetitions = repetitions + 1;
    interval = Math.max(1, Math.ceil(interval * 1.2));
    easeFactor = Math.max(1.3, easeFactor - 0.15);
  } else if (rating === "good") {
    repetitions = repetitions + 1;
    if (repetitions === 1) {
      interval = 1;
    } else if (repetitions === 2) {
      interval = 3;
    } else {
      interval = Math.ceil(interval * easeFactor);
    }
  } else {
    // easy
    repetitions = repetitions + 1;
    if (repetitions === 1) {
      interval = 3;
    } else if (repetitions === 2) {
      interval = 5;
    } else {
      interval = Math.ceil(interval * easeFactor * 1.3);
    }
    easeFactor = easeFactor + 0.15;
  }

  const nextReviewDate = new Date(nowDate);
  nextReviewDate.setDate(nextReviewDate.getDate() + interval);

  return {
    interval,
    easeFactor: Number(easeFactor.toFixed(2)),
    repetitions,
    nextReviewDate: nextReviewDate.toISOString(),
    lastRated: nowDate.toISOString(),
  };
}
