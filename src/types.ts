export type GermanGender = "der" | "die" | "das" | "plural";

export type GapFocus = "vocabulary" | "articles" | "verbs";

export interface VocabularyWord {
  word: string;
  translation: string;
  pos: string; // Part of speech, e.g., "noun", "verb", "adjective"
  gender?: GermanGender;
  plural?: string;
}

export type GenerationMode = "cards" | "story";

export type ModelSource = "gemini-4-hydrogen" | "gemini-3.5-flash-lite" | "curated-database";

export interface GeneratedSentence {
  id: string;
  original: string; // The sentence or paragraph in the selected language
  translation: string; // The translated sentence or paragraph
  language: "de" | "en"; // Target language being learned
  difficulty: "A1" | "A2" | "B1" | "B2" | "C1" | "C2";
  context: string; // Real-world situation context
  vocabulary: VocabularyWord[];
  mode?: GenerationMode;
  sentenceCount?: number;
  isFallback?: boolean;
  modelUsed?: ModelSource;
}

export interface SRSRecord {
  interval: number; // in days
  easeFactor: number;
  repetitions: number;
  nextReviewDate: string; // ISO string
  lastRated?: string; // ISO string
}

export interface LearnedWord {
  word: string;
  translation: string;
  pos: string;
  gender?: GermanGender;
  plural?: string;
  sentenceId: string;
  sentenceContext: string;
  difficulty: "A1" | "A2" | "B1" | "B2" | "C1" | "C2";
  language?: "de" | "en";
  dateLearned: string; // ISO string
  srs?: SRSRecord;
}

export interface UserProgress {
  learnedWords: LearnedWord[];
  masteredSentencesCount: number;
}
