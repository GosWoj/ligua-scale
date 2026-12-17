import { GeneratedSentence, LearnedWord } from "../types";

export interface InlineGapItem {
  id: string;
  gapNumber: number; // 1-based display index
  start: number;
  end: number;
  targetWord: string;
  targetWordClean: string;
  clueTranslation: string;
  cluePos: string;
  userAnswer: string;
  checked: boolean;
  isCorrect: boolean;
}

export type TextSegment =
  | { type: "text"; text: string }
  | { type: "gap"; gapId: string; gapNumber: number };

export interface MultiGapExercise {
  sentenceId: string;
  original: string;
  translation: string;
  context: string;
  difficulty: string;
  language: "de" | "en";
  segments: TextSegment[];
  gaps: InlineGapItem[];
}

export function cleanWordToken(word: string): string {
  return word.replace(/[.,\/#!$%\^&\*;:{}=\-_`~()?„“"']/g, "").trim();
}

export function checkGapAnswer(userAnswer: string, targetWord: string): boolean {
  if (!userAnswer || !targetWord) return false;
  const clean = (s: string) =>
    s
      .toLowerCase()
      .replace(/[.,\/#!$%\^&\*;:{}=\-_`~()?„“"']/g, "")
      .replace(/\s+/g, " ")
      .trim();
  return clean(userAnswer) === clean(targetWord);
}

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function findNonOverlappingOccurrence(
  original: string,
  target: string,
  occupied: Array<{ start: number; end: number }>
): { start: number; end: number; matched: string } | null {
  if (!target.trim()) return null;
  // Prefer whole-word boundary match when target begins/ends with word chars, fallback to substring
  const escaped = escapeRegExp(target.trim());
  const boundaryRegex = new RegExp(`(?<![\\p{L}\\p{N}])${escaped}(?![\\p{L}\\p{N}])`, "giu");

  for (const match of original.matchAll(boundaryRegex)) {
    const start = match.index ?? -1;
    if (start === -1) continue;
    const end = start + match[0].length;
    const overlaps = occupied.some((r) => start < r.end && end > r.start);
    if (!overlaps) {
      return { start, end, matched: match[0] };
    }
  }

  // Fallback substring search (for inflected forms or multi-word tokens)
  const lowerOrig = original.toLowerCase();
  const lowerTarget = target.trim().toLowerCase();
  let searchFrom = 0;
  while (searchFrom < lowerOrig.length) {
    const idx = lowerOrig.indexOf(lowerTarget, searchFrom);
    if (idx === -1) break;
    const end = idx + target.trim().length;
    const overlaps = occupied.some((r) => idx < r.end && end > r.start);
    if (!overlaps) {
      return { start: idx, end, matched: original.slice(idx, end) };
    }
    searchFrom = idx + 1;
  }

  return null;
}

/**
 * Builds an inline multi-gap exercise for a single sentence or story paragraph,
 * placing up to `targetGapCount` non-overlapping blanks directly inside the text.
 */
export function buildSingleTextMultiGapExercise(
  sentence: GeneratedSentence,
  targetGapCount: number
): MultiGapExercise {
  const desiredCount = Math.max(1, targetGapCount);
  const vocabList = sentence.vocabulary || [];
  const occupied: Array<{ start: number; end: number }> = [];

  const rawMatches: Array<{
    start: number;
    end: number;
    matched: string;
    translation: string;
    pos: string;
  }> = [];

  // Prioritize vocabulary entries that appear verbatim in the text
  const seenWords = new Set<string>();
  for (const vocab of vocabList) {
    if (rawMatches.length >= desiredCount) break;
    const wordKey = vocab.word.trim().toLowerCase();
    if (!wordKey || seenWords.has(wordKey)) continue;

    const found = findNonOverlappingOccurrence(sentence.original, vocab.word, occupied);
    if (found) {
      seenWords.add(wordKey);
      occupied.push({ start: found.start, end: found.end });
      rawMatches.push({
        start: found.start,
        end: found.end,
        matched: found.matched,
        translation: vocab.translation,
        pos: vocab.pos,
      });
    }
  }

  // If fewer vocab matches than desiredCount, supplement with content words from the text
  if (rawMatches.length < desiredCount) {
    const tokenRegex = /[\p{L}]{4,}/gu;
    for (const match of sentence.original.matchAll(tokenRegex)) {
      if (rawMatches.length >= desiredCount) break;
      const start = match.index ?? -1;
      if (start === -1) continue;
      const end = start + match[0].length;
      const overlaps = occupied.some((r) => start < r.end && end > r.start);
      if (!overlaps && !seenWords.has(match[0].toLowerCase())) {
        seenWords.add(match[0].toLowerCase());
        occupied.push({ start, end });
        rawMatches.push({
          start,
          end,
          matched: match[0],
          translation: "context word",
          pos: "word",
        });
      }
    }
  }

  // Sort gaps in natural reading order (left to right)
  rawMatches.sort((a, b) => a.start - b.start);

  const gaps: InlineGapItem[] = rawMatches.map((m, idx) => ({
    id: `${sentence.id}-gap-${idx + 1}`,
    gapNumber: idx + 1,
    start: m.start,
    end: m.end,
    targetWord: m.matched,
    targetWordClean: cleanWordToken(m.matched),
    clueTranslation: m.translation,
    cluePos: m.pos,
    userAnswer: "",
    checked: false,
    isCorrect: false,
  }));

  const segments: TextSegment[] = [];
  let cursor = 0;
  for (const gap of gaps) {
    if (gap.start > cursor) {
      segments.push({ type: "text", text: sentence.original.slice(cursor, gap.start) });
    }
    segments.push({ type: "gap", gapId: gap.id, gapNumber: gap.gapNumber });
    cursor = gap.end;
  }
  if (cursor < sentence.original.length) {
    segments.push({ type: "text", text: sentence.original.slice(cursor) });
  }

  return {
    sentenceId: sentence.id,
    original: sentence.original,
    translation: sentence.translation,
    context: sentence.context,
    difficulty: sentence.difficulty,
    language: sentence.language,
    segments,
    gaps,
  };
}

/**
 * Builds gap exercises for a batch of generated sentences:
 * - Story mode (single text): 1 exercise with `desiredGapCount` simultaneous gaps across the text.
 * - Cards mode (multiple individual sentences): 1 gap per sentence card.
 */
export function buildGapExercises(
  sentences: GeneratedSentence[],
  desiredGapCount?: number
): MultiGapExercise[] {
  if (!sentences || sentences.length === 0) return [];

  if (sentences.length === 1 && sentences[0].mode !== "cards") {
    const gapTotal = Math.max(1, desiredGapCount || sentences[0].sentenceCount || 1);
    return [buildSingleTextMultiGapExercise(sentences[0], gapTotal)];
  }

  return sentences.map((sentence) => buildSingleTextMultiGapExercise(sentence, 1));
}

/**
 * Fisher-Yates unbiased shuffle
 */
export function shuffleArray<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Returns learned words that are due for SRS review right now (or never reviewed yet).
 */
export function getDueWords(words: LearnedWord[], now: Date = new Date()): LearnedWord[] {
  const nowMs = now.getTime();
  return words.filter((w) => {
    if (!w.srs || !w.srs.nextReviewDate) return true;
    const dueMs = new Date(w.srs.nextReviewDate).getTime();
    return Number.isNaN(dueMs) || dueMs <= nowMs;
  });
}
