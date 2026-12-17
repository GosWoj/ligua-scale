import { GapFocus, GeneratedSentence, LearnedWord } from "../types";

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
  focus: GapFocus;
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

const GERMAN_ARTICLE_CLUES: Record<string, { clue: string; pos: string }> = {
  der: { clue: "definite article (check gender & case)", pos: "article" },
  die: { clue: "definite article (check gender & case)", pos: "article" },
  das: { clue: "definite article (check gender & case)", pos: "article" },
  den: { clue: "definite article (accusative / dative pl.)", pos: "article" },
  dem: { clue: "definite article (dative case)", pos: "article" },
  des: { clue: "definite article (genitive case)", pos: "article" },
  ein: { clue: "indefinite article (masc./neut.)", pos: "article" },
  eine: { clue: "indefinite article (feminine)", pos: "article" },
  einen: { clue: "indefinite article (masc. accusative)", pos: "article" },
  einem: { clue: "indefinite article (dative case)", pos: "article" },
  einer: { clue: "indefinite article (fem. dative/genitive)", pos: "article" },
  eines: { clue: "indefinite article (genitive case)", pos: "article" },
  kein: { clue: "negative article (no / not a)", pos: "article" },
  keine: { clue: "negative article (no / not a)", pos: "article" },
  keinen: { clue: "negative article (masc. accusative)", pos: "article" },
  keinem: { clue: "negative article (dative case)", pos: "article" },
  keiner: { clue: "negative article (fem. dative/genitive)", pos: "article" },
  keines: { clue: "negative article (genitive case)", pos: "article" },
  mein: { clue: "possessive determiner (my)", pos: "determiner" },
  meine: { clue: "possessive determiner (my)", pos: "determiner" },
  meinen: { clue: "possessive determiner (my, acc./pl.)", pos: "determiner" },
  meinem: { clue: "possessive determiner (my, dative)", pos: "determiner" },
  meiner: { clue: "possessive determiner (my, fem. dat./gen.)", pos: "determiner" },
  dein: { clue: "possessive determiner (your)", pos: "determiner" },
  deine: { clue: "possessive determiner (your)", pos: "determiner" },
  deinen: { clue: "possessive determiner (your, acc./pl.)", pos: "determiner" },
  deinem: { clue: "possessive determiner (your, dative)", pos: "determiner" },
  deiner: { clue: "possessive determiner (your, fem. dat.)", pos: "determiner" },
  sein: { clue: "possessive determiner (his / its)", pos: "determiner" },
  seine: { clue: "possessive determiner (his / its)", pos: "determiner" },
  seinen: { clue: "possessive determiner (his, acc./pl.)", pos: "determiner" },
  seinem: { clue: "possessive determiner (his, dative)", pos: "determiner" },
  seiner: { clue: "possessive determiner (his, fem. dat.)", pos: "determiner" },
  ihr: { clue: "possessive determiner (her / their)", pos: "determiner" },
  ihre: { clue: "possessive determiner (her / their)", pos: "determiner" },
  ihren: { clue: "possessive determiner (her / their, acc.)", pos: "determiner" },
  ihrem: { clue: "possessive determiner (her / their, dat.)", pos: "determiner" },
  ihrer: { clue: "possessive determiner (her / their, dat.)", pos: "determiner" },
  unser: { clue: "possessive determiner (our)", pos: "determiner" },
  unsere: { clue: "possessive determiner (our)", pos: "determiner" },
  unseren: { clue: "possessive determiner (our, acc./pl.)", pos: "determiner" },
  unserem: { clue: "possessive determiner (our, dative)", pos: "determiner" },
  unserer: { clue: "possessive determiner (our, fem. dat.)", pos: "determiner" },
  im: { clue: "contraction (in + dem, dative)", pos: "contraction" },
  am: { clue: "contraction (an + dem, dative)", pos: "contraction" },
  zum: { clue: "contraction (zu + dem, dative)", pos: "contraction" },
  zur: { clue: "contraction (zu + der, dative)", pos: "contraction" },
  beim: { clue: "contraction (bei + dem, dative)", pos: "contraction" },
  vom: { clue: "contraction (von + dem, dative)", pos: "contraction" },
  ins: { clue: "contraction (in + das, accusative)", pos: "contraction" },
  ans: { clue: "contraction (an + das, accusative)", pos: "contraction" },
};

const ENGLISH_ARTICLE_WORDS = new Set([
  "the",
  "a",
  "an",
  "this",
  "that",
  "these",
  "those",
  "my",
  "your",
  "his",
  "her",
  "our",
  "their",
  "some",
  "any",
  "no",
]);

const GERMAN_VERB_CLUES: Record<string, string> = {
  bin: "am (sein)",
  bist: "are (sein)",
  ist: "is (sein)",
  sind: "are (sein)",
  seid: "are (sein, plural)",
  war: "was (sein)",
  warst: "were (sein)",
  waren: "were (sein)",
  wäre: "would be (Konjunktiv II)",
  wären: "would be (Konjunktiv II)",
  habe: "have (haben)",
  hast: "have (haben)",
  hat: "has (haben)",
  haben: "have (haben)",
  habt: "have (haben, plural)",
  hatte: "had (haben)",
  hatten: "had (haben)",
  hätte: "would have (Konjunktiv II)",
  hätten: "would have (Konjunktiv II)",
  werde: "will / become (werden)",
  wirst: "will / become (werden)",
  wird: "will / becomes (werden)",
  werden: "will / become (werden)",
  würde: "would (werden)",
  würden: "would (werden)",
  kann: "can (können)",
  kannst: "can (können)",
  können: "can (können)",
  könnt: "can (können)",
  konnte: "could (können)",
  muss: "must / have to (müssen)",
  musst: "must (müssen)",
  müssen: "must / have to (müssen)",
  musste: "had to (müssen)",
  will: "want to (wollen)",
  willst: "want to (wollen)",
  wollen: "want to (wollen)",
  wollte: "wanted to (wollen)",
  soll: "should / supposed to (sollen)",
  sollst: "should (sollen)",
  sollen: "should (sollen)",
  sollte: "should (sollen)",
  sollten: "should (sollen)",
  darf: "may / allowed to (dürfen)",
  darfst: "may (dürfen)",
  dürfen: "may (dürfen)",
  mag: "like (mögen)",
  möchte: "would like (möchten)",
  möchtest: "would like (möchten)",
  möchten: "would like (möchten)",
  trinke: "drink (trinken)",
  trinkt: "drinks (trinken)",
  trinken: "to drink (trinken)",
  kaufe: "buy (kaufen)",
  kauft: "buys (kaufen)",
  kaufen: "to buy (kaufen)",
  lerne: "learn (lernen)",
  lernt: "learns (lernen)",
  lernen: "to learn (lernen)",
  gehe: "go (gehen)",
  geht: "goes (gehen)",
  gehen: "to go (gehen)",
  fahre: "go / drive (fahren)",
  fährt: "goes / drives (fahren)",
  fahren: "to drive / travel (fahren)",
  heißt: "is called (heißen)",
  komme: "come (kommen)",
  kommst: "come (kommen)",
  kommt: "comes (kommen)",
  kommen: "to come (kommen)",
  mache: "do / make (machen)",
  macht: "does / makes (machen)",
  machen: "to do / make (machen)",
  sehe: "see (sehen)",
  sieht: "sees (sehen)",
  sehen: "to see (sehen)",
  finde: "find (finden)",
  findet: "finds (finden)",
  finden: "to find (finden)",
  schmeckt: "tastes (schmecken)",
  bezahlen: "to pay (bezahlen)",
  bestellen: "to order (bestellen)",
  vermeiden: "to avoid (vermeiden)",
  untersuchen: "to examine (untersuchen)",
  verspricht: "promises (versprechen)",
  erfordert: "requires (erfordern)",
  darstellt: "represents (darstellen)",
  entbehrt: "lacks (entbehren)",
  treffen: "to meet (treffen)",
  sparen: "to save (sparen)",
};

const SEPARABLE_PREFIX_WORDS = new Set([
  "ab",
  "an",
  "auf",
  "aus",
  "ein",
  "fern",
  "los",
  "mit",
  "vor",
  "weg",
  "zu",
  "zurück",
]);

const ENGLISH_VERB_WORDS = new Set([
  "is",
  "are",
  "was",
  "were",
  "have",
  "has",
  "had",
  "will",
  "would",
  "can",
  "could",
  "should",
  "must",
  "did",
  "does",
  "plan",
  "order",
  "help",
  "carry",
  "cancel",
  "rains",
]);

interface RawGapMatch {
  start: number;
  end: number;
  matched: string;
  translation: string;
  pos: string;
}

/**
 * Builds an inline multi-gap exercise for a single sentence or story paragraph,
 * placing up to `targetGapCount` non-overlapping blanks directly inside the text
 * according to the selected `focus` ("vocabulary", "articles", or "verbs").
 */
export function buildSingleTextMultiGapExercise(
  sentence: GeneratedSentence,
  targetGapCount: number,
  focus: GapFocus = "vocabulary"
): MultiGapExercise {
  const desiredCount = Math.max(1, targetGapCount);
  const vocabList = sentence.vocabulary || [];
  const occupied: Array<{ start: number; end: number }> = [];
  const rawMatches: RawGapMatch[] = [];
  const seenKeys = new Set<string>();

  const tryAddMatch = (
    start: number,
    end: number,
    matched: string,
    translation: string,
    pos: string,
    dedupeKey?: string
  ): boolean => {
    const overlaps = occupied.some((r) => start < r.end && end > r.start);
    if (overlaps) return false;
    const key = (dedupeKey || `${start}:${matched}`).toLowerCase();
    if (seenKeys.has(key)) return false;

    seenKeys.add(key);
    occupied.push({ start, end });
    rawMatches.push({ start, end, matched, translation, pos });
    return true;
  };

  if (focus === "articles") {
    const tokenRegex = /[\p{L}]+/gu;
    for (const match of sentence.original.matchAll(tokenRegex)) {
      if (rawMatches.length >= desiredCount) break;
      const start = match.index ?? -1;
      if (start === -1) continue;
      const end = start + match[0].length;
      const lower = match[0].toLowerCase();

      if (sentence.language === "en") {
        if (ENGLISH_ARTICLE_WORDS.has(lower)) {
          tryAddMatch(start, end, match[0], "article / determiner", "determiner", `${lower}-${start}`);
        }
      } else {
        const entry = GERMAN_ARTICLE_CLUES[lower];
        if (entry) {
          tryAddMatch(start, end, match[0], entry.clue, entry.pos, `${lower}-${start}`);
        }
      }
    }
  } else if (focus === "verbs") {
    // 1. Prioritize verb entries from vocabulary
    for (const vocab of vocabList) {
      if (rawMatches.length >= desiredCount) break;
      if (!/verb|modal|aux|separable|prefix/i.test(vocab.pos || "")) continue;
      const found = findNonOverlappingOccurrence(sentence.original, vocab.word, occupied);
      if (found) {
        tryAddMatch(
          found.start,
          found.end,
          found.matched,
          vocab.translation,
          vocab.pos,
          vocab.word.toLowerCase()
        );
      }
    }

    // 2. Separable prefixes positioned right before clause punctuation/end
    if (sentence.language !== "en" && rawMatches.length < desiredCount) {
      const prefixRegex = /(?<=[\s])([\p{L}]+)(?=[.,!?;]|$)/gu;
      for (const match of sentence.original.matchAll(prefixRegex)) {
        if (rawMatches.length >= desiredCount) break;
        const start = match.index ?? -1;
        if (start === -1) continue;
        const token = match[0];
        if (SEPARABLE_PREFIX_WORDS.has(token.toLowerCase())) {
          tryAddMatch(
            start,
            start + token.length,
            token,
            "separable verb prefix (clause end)",
            "prefix",
            `${token.toLowerCase()}-${start}`
          );
        }
      }
    }

    // 3. Recognized verbs, modals, auxiliaries, or Partizip II forms
    if (rawMatches.length < desiredCount) {
      const tokenRegex = /[\p{L}]+/gu;
      for (const match of sentence.original.matchAll(tokenRegex)) {
        if (rawMatches.length >= desiredCount) break;
        const start = match.index ?? -1;
        if (start === -1) continue;
        const token = match[0];
        const lower = token.toLowerCase();
        const end = start + token.length;

        if (sentence.language === "en") {
          if (ENGLISH_VERB_WORDS.has(lower)) {
            tryAddMatch(start, end, token, "verb / auxiliary form", "verb", `${lower}-${start}`);
          }
        } else {
          if (GERMAN_VERB_CLUES[lower]) {
            tryAddMatch(start, end, token, GERMAN_VERB_CLUES[lower], "verb", `${lower}-${start}`);
          } else if (/^ge[\p{L}]{3,}(?:t|en)$/u.test(lower)) {
            tryAddMatch(
              start,
              end,
              token,
              "past participle (Partizip II)",
              "verb",
              `${lower}-${start}`
            );
          }
        }
      }
    }
  }

  // Standard vocabulary pass (primary for "vocabulary" focus, or graceful fallback when specialized targets are fewer than desiredCount)
  for (const vocab of vocabList) {
    if (rawMatches.length >= desiredCount) break;
    const wordKey = vocab.word.trim().toLowerCase();
    if (!wordKey || seenKeys.has(wordKey)) continue;

    const found = findNonOverlappingOccurrence(sentence.original, vocab.word, occupied);
    if (found) {
      tryAddMatch(found.start, found.end, found.matched, vocab.translation, vocab.pos, wordKey);
    }
  }

  // Final content-word fallback if still fewer than desiredCount
  if (rawMatches.length < desiredCount) {
    const tokenRegex = /[\p{L}]{4,}/gu;
    for (const match of sentence.original.matchAll(tokenRegex)) {
      if (rawMatches.length >= desiredCount) break;
      const start = match.index ?? -1;
      if (start === -1) continue;
      const end = start + match[0].length;
      tryAddMatch(
        start,
        end,
        match[0],
        "context word",
        "word",
        match[0].toLowerCase()
      );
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
    focus,
    segments,
    gaps,
  };
}

/**
 * Builds gap exercises for a batch of generated sentences:
 * - Story mode (single text): 1 exercise with `desiredGapCount` simultaneous gaps across the text.
 * - Cards mode (independent sentences): 1 gap per sentence card.
 */
export function buildGapExercises(
  sentences: GeneratedSentence[],
  desiredGapCount?: number,
  focus: GapFocus = "vocabulary"
): MultiGapExercise[] {
  if (!sentences || sentences.length === 0) return [];

  if (sentences.length === 1 && sentences[0].mode !== "cards") {
    const gapTotal = Math.max(1, desiredGapCount || sentences[0].sentenceCount || 1);
    return [buildSingleTextMultiGapExercise(sentences[0], gapTotal, focus)];
  }

  return sentences.map((sentence) => buildSingleTextMultiGapExercise(sentence, 1, focus));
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
