import { LearnedWord } from "../types";

export function calculateLearningStreak(
  learnedWords: LearnedWord[],
  referenceDate: Date = new Date()
): number {
  if (!learnedWords || learnedWords.length === 0) return 0;

  const uniqueDates = Array.from(
    new Set(
      learnedWords.map((w) => {
        try {
          return w.dateLearned.split("T")[0];
        } catch {
          return referenceDate.toISOString().split("T")[0];
        }
      })
    )
  ).sort();

  const todayStr = referenceDate.toISOString().split("T")[0];
  const yesterday = new Date(referenceDate);
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayStr = yesterday.toISOString().split("T")[0];

  const hasToday = uniqueDates.includes(todayStr);
  const hasYesterday = uniqueDates.includes(yesterdayStr);

  if (!hasToday && !hasYesterday) return 0;

  let streak = 0;
  const checkDate = new Date(hasToday ? referenceDate : yesterday);

  while (true) {
    const checkStr = checkDate.toISOString().split("T")[0];
    if (uniqueDates.includes(checkStr)) {
      streak++;
      checkDate.setDate(checkDate.getDate() - 1);
    } else {
      break;
    }
  }

  return streak;
}
