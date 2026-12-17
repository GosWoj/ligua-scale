import React, { useState, useMemo } from "react";
import { BookOpen, Star, Flame, Trophy, Search, Trash2, ArrowRight, CheckCircle, XCircle, Volume2, Brain } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { LearnedWord } from "../types";
import { calculateLearningStreak } from "../utils/streak";
import { getDueWords, shuffleArray } from "../utils/gapFill";
import { getGenderBadgeMeta } from "../utils/germanVocab";

interface TrackerDashboardProps {
  learnedWords: LearnedWord[];
  masteredSentencesCount: number;
  onRemoveWord: (word: string, translation: string) => void;
  onRateWordSRS: (word: LearnedWord, rating: "again" | "hard" | "good" | "easy") => void;
  onClearAllProgress: () => void;
  onPlayAudio: (text: string, lang: "de" | "en") => void;
  speakingText: string | null;
}

export const TrackerDashboard: React.FC<TrackerDashboardProps> = ({
  learnedWords,
  masteredSentencesCount,
  onRemoveWord,
  onRateWordSRS,
  onClearAllProgress,
  onPlayAudio,
  speakingText,
}) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedDifficultyFilter, setSelectedDifficultyFilter] = useState<string>("all");
  const [confirmingReset, setConfirmingReset] = useState(false);

  // Quiz & SRS Review States
  const [quizActive, setQuizActive] = useState(false);
  const [quizScope, setQuizScope] = useState<"due" | "all">("due");
  const [lastQuizKey, setLastQuizKey] = useState<string | null>(null);
  const [currentQuestion, setCurrentQuestion] = useState<{
    word: LearnedWord;
    options: string[];
    correctIndex: number;
  } | null>(null);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [quizFeedback, setQuizFeedback] = useState<"correct" | "wrong" | null>(null);
  const [score, setScore] = useState(0);
  const [totalAnswered, setTotalAnswered] = useState(0);

  const dueWords = useMemo(() => getDueWords(learnedWords), [learnedWords]);

  // Compute CEFR stats
  const difficultyStats = useMemo(() => {
    const stats: Record<string, number> = { A1: 0, A2: 0, B1: 0, B2: 0, C1: 0, C2: 0 };
    learnedWords.forEach((word) => {
      if (stats[word.difficulty] !== undefined) {
        stats[word.difficulty]++;
      }
    });
    return stats;
  }, [learnedWords]);

  const learningStreak = useMemo(() => {
    return calculateLearningStreak(learnedWords);
  }, [learnedWords]);

  // Filtered learned words
  const filteredWords = useMemo(() => {
    return learnedWords.filter((w) => {
      const matchesSearch =
        w.word.toLowerCase().includes(searchTerm.toLowerCase()) ||
        w.translation.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesDiff =
        selectedDifficultyFilter === "all" || w.difficulty === selectedDifficultyFilter;
      return matchesSearch && matchesDiff;
    });
  }, [learnedWords, searchTerm, selectedDifficultyFilter]);

  const startNewQuizQuestion = (scopeOverride?: "due" | "all", excludeKey?: string | null) => {
    if (learnedWords.length < 3) return;

    const activeScope = scopeOverride || quizScope;
    const duePool = getDueWords(learnedWords);
    const candidatePool =
      activeScope === "due" && duePool.length > 0 ? duePool : learnedWords;

    const nonRepeatingPool = candidatePool.filter(
      (w) => `${w.word}-${w.translation}`.toLowerCase() !== (excludeKey ?? lastQuizKey)
    );
    const finalPool = nonRepeatingPool.length > 0 ? nonRepeatingPool : candidatePool;

    const targetWord = finalPool[Math.floor(Math.random() * finalPool.length)];
    const targetKey = `${targetWord.word}-${targetWord.translation}`.toLowerCase();

    // Pick 2 distinct distractor translations using unbiased shuffle
    const otherTranslations = shuffleArray<string>(
      Array.from(
        new Set<string>(
          learnedWords
            .filter((w) => `${w.word}-${w.translation}`.toLowerCase() !== targetKey)
            .map((w) => w.translation)
        )
      )
    );

    const optionsSet = new Set<string>([targetWord.translation]);
    for (const tr of otherTranslations) {
      if (optionsSet.size >= 3) break;
      optionsSet.add(tr);
    }

    const fallbackOptions = ["good morning", "excuse me", "thank you", "see you later"];
    for (const fb of fallbackOptions) {
      if (optionsSet.size >= 3) break;
      optionsSet.add(fb);
    }

    const options = shuffleArray(Array.from(optionsSet));
    const correctIndex = options.indexOf(targetWord.translation);

    setLastQuizKey(targetKey);
    setCurrentQuestion({
      word: targetWord,
      options,
      correctIndex,
    });
    setSelectedAnswer(null);
    setQuizFeedback(null);
  };

  const handleStartQuiz = (scope: "due" | "all") => {
    setQuizScope(scope);
    setQuizActive(true);
    setScore(0);
    setTotalAnswered(0);
    startNewQuizQuestion(scope, null);
  };

  const handleAnswerSubmit = (optionIndex: number) => {
    if (selectedAnswer !== null || !currentQuestion) return;

    setSelectedAnswer(optionIndex);
    setTotalAnswered((prev) => prev + 1);

    if (optionIndex === currentQuestion.correctIndex) {
      setScore((prev) => prev + 1);
      setQuizFeedback("correct");
    } else {
      setQuizFeedback("wrong");
      onRateWordSRS(currentQuestion.word, "again");
    }
  };

  const handleRateAndAdvance = (rating: "again" | "hard" | "good" | "easy") => {
    if (currentQuestion) {
      onRateWordSRS(currentQuestion.word, rating);
    }
    const excludeKey = currentQuestion
      ? `${currentQuestion.word.word}-${currentQuestion.word.translation}`.toLowerCase()
      : null;
    startNewQuizQuestion(quizScope, excludeKey);
  };

  const handleNextAfterWrong = () => {
    const excludeKey = currentQuestion
      ? `${currentQuestion.word.word}-${currentQuestion.word.translation}`.toLowerCase()
      : null;
    startNewQuizQuestion(quizScope, excludeKey);
  };

  const formatSrsBadge = (word: LearnedWord) => {
    if (!word.srs || !word.srs.nextReviewDate) {
      return { label: "Due now", due: true };
    }
    const nextMs = new Date(word.srs.nextReviewDate).getTime();
    if (Number.isNaN(nextMs) || nextMs <= Date.now()) {
      return { label: "Due now", due: true };
    }
    const diffDays = Math.max(1, Math.ceil((nextMs - Date.now()) / (1000 * 60 * 60 * 24)));
    return { label: `Review in ${diffDays}d`, due: false };
  };

  return (
    <div id="progress-tracker-section" className="space-y-8">
      {/* Tracker Metrics Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3">
            <div className="w-8 h-8 rounded-lg bg-indigo-50 flex items-center justify-center text-indigo-600">
              <BookOpen className="w-4 h-4" />
            </div>
            <span className="text-[9px] font-mono font-bold tracking-wider uppercase text-slate-400 bg-slate-100 px-2 py-0.5 rounded">
              Words
            </span>
          </div>
          <div>
            <h3 className="text-3xl font-extrabold tracking-tight text-slate-800 font-sans">
              {learnedWords.length}
            </h3>
            <p className="text-xs text-slate-400 font-bold uppercase tracking-wider mt-1">
              Vocabulary Saved ({dueWords.length} due)
            </p>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3">
            <div className="w-8 h-8 rounded-lg bg-emerald-50 flex items-center justify-center text-emerald-600">
              <Star className="w-4 h-4" />
            </div>
            <span className="text-[9px] font-mono font-bold tracking-wider uppercase text-slate-400 bg-slate-100 px-2 py-0.5 rounded">
              Sentences
            </span>
          </div>
          <div>
            <h3 className="text-3xl font-extrabold tracking-tight text-slate-800 font-sans">
              {masteredSentencesCount}
            </h3>
            <p className="text-xs text-slate-400 font-bold uppercase tracking-wider mt-1">
              Sentences Mastered
            </p>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3">
            <div className="w-8 h-8 rounded-lg bg-amber-50 flex items-center justify-center text-amber-600">
              <Flame className="w-4 h-4" />
            </div>
            <span className="text-[9px] font-mono font-bold tracking-wider uppercase text-slate-400 bg-slate-100 px-2 py-0.5 rounded">
              Streak
            </span>
          </div>
          <div>
            <h3 className="text-3xl font-extrabold tracking-tight text-slate-800 font-sans">
              {learningStreak} <span className="text-sm font-normal text-slate-400">days</span>
            </h3>
            <p className="text-xs text-slate-400 font-bold uppercase tracking-wider mt-1">
              Continuous Streak
            </p>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3">
            <div className="w-8 h-8 rounded-lg bg-indigo-950 flex items-center justify-center text-indigo-300">
              <Trophy className="w-4 h-4" />
            </div>
            <span className="text-[9px] font-mono font-bold tracking-wider uppercase text-slate-400 bg-slate-100 px-2 py-0.5 rounded">
              Level
            </span>
          </div>
          <div>
            <div className="flex flex-wrap gap-1 mt-1">
              {Object.keys(difficultyStats).map((lvl) => {
                const val = difficultyStats[lvl];
                return (
                  <span
                    key={lvl}
                    className={`text-[9px] font-bold px-1.5 py-0.5 rounded ${
                      val > 0 ? "bg-indigo-600 text-white" : "bg-slate-100 text-slate-400"
                    }`}
                    title={`${val} words learned in ${lvl}`}
                  >
                    {lvl}:{val}
                  </span>
                );
              })}
            </div>
            <p className="text-xs text-slate-400 font-bold uppercase tracking-wider mt-2">
              CEFR Distribution
            </p>
          </div>
        </div>
      </div>

      {/* Bento Layout: Vocabulary SRS Quiz & Learned Vocabulary Explorer */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Vocabulary SRS Review Quiz */}
        <div className="lg:col-span-5 bg-slate-50 rounded-2xl p-6 border border-slate-200 shadow-sm flex flex-col">
          <div className="flex items-center justify-between gap-2 mb-2">
            <h3 className="text-base font-bold text-slate-800 flex items-center gap-2 font-sans">
              <Brain className="w-5 h-5 text-indigo-600" />
              Vocabulary SRS Quiz
            </h3>
            {dueWords.length > 0 && (
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-700">
                {dueWords.length} Due
              </span>
            )}
          </div>
          <p className="text-slate-500 text-xs mb-5 leading-relaxed">
            Spaced repetition training using the exact vocabulary you&apos;ve bookmarked from your sentences.
          </p>

          <div className="flex-grow flex flex-col justify-center">
            {learnedWords.length < 3 ? (
              <div className="text-center py-8 px-4 rounded-xl border border-dashed border-slate-200 bg-white/70">
                <p className="text-slate-500 text-sm mb-2 font-semibold">Quiz Locked</p>
                <p className="text-slate-400 text-xs leading-relaxed max-w-xs mx-auto">
                  Bookmark at least <strong>3 vocabulary words</strong> in Practice mode to unlock spaced repetition quizzes!
                </p>
              </div>
            ) : !quizActive ? (
              <div className="text-center py-6 space-y-4">
                <div className="w-14 h-14 bg-indigo-50 rounded-full flex items-center justify-center mx-auto border border-indigo-100">
                  <Flame className="w-7 h-7 text-indigo-600" />
                </div>
                <div>
                  <h4 className="font-semibold text-slate-800 text-sm">
                    {dueWords.length > 0
                      ? `${dueWords.length} word${dueWords.length === 1 ? "" : "s"} due for review`
                      : "All caught up for today!"}
                  </h4>
                  <p className="text-slate-500 text-xs mt-1">
                    {dueWords.length > 0
                      ? "Review due words first to lock them into long-term memory."
                      : "You can still run a free practice round with all saved words."}
                  </p>
                </div>
                <div className="flex flex-wrap items-center justify-center gap-2">
                  {dueWords.length > 0 && (
                    <button
                      type="button"
                      onClick={() => handleStartQuiz("due")}
                      className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold shadow-sm transition-all inline-flex items-center gap-2"
                    >
                      Review Due Words ({dueWords.length})
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => handleStartQuiz("all")}
                    className={`px-4 py-2.5 rounded-xl text-xs font-semibold transition-all inline-flex items-center gap-2 ${
                      dueWords.length > 0
                        ? "bg-white border border-slate-200 text-slate-700 hover:bg-slate-100"
                        : "bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm"
                    }`}
                  >
                    Practice All ({learnedWords.length})
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ) : (
              <AnimatePresence mode="wait">
                {currentQuestion && (
                  <motion.div
                    key={`${currentQuestion.word.word}-${totalAnswered}`}
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.12 }}
                    className="space-y-4"
                  >
                    <div className="flex items-center justify-between text-xs text-slate-500">
                      <span>
                        Question {totalAnswered + (selectedAnswer === null ? 1 : 0)}
                      </span>
                      <span>
                        Score: <strong className="text-indigo-600">{score}</strong> / {totalAnswered}
                      </span>
                    </div>

                    <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm text-center relative">
                      <span className="text-[10px] font-mono tracking-wider uppercase text-slate-400 bg-slate-100 px-2 py-0.5 rounded">
                        {currentQuestion.word.difficulty} &bull; {currentQuestion.word.pos}
                      </span>
                      {(() => {
                        const qGender = getGenderBadgeMeta(
                          currentQuestion.word.gender,
                          currentQuestion.word.pos,
                          currentQuestion.word.word,
                          currentQuestion.word.language || "de"
                        );
                        return (
                          <>
                            <div className="flex items-center justify-center gap-2 mt-2 flex-wrap">
                              {qGender && (
                                <span
                                  className={`text-[11px] font-mono font-extrabold px-2 py-0.5 rounded border ${qGender.badgeClass}`}
                                >
                                  {qGender.article}
                                </span>
                              )}
                              <h4 className="text-lg font-bold text-slate-800 font-sans">
                                &ldquo;{currentQuestion.word.word}&rdquo;
                              </h4>
                              <button
                                type="button"
                                onClick={() =>
                                  onPlayAudio(
                                    currentQuestion.word.word,
                                    currentQuestion.word.language || "de"
                                  )
                                }
                                aria-label={`Listen to ${currentQuestion.word.word}`}
                                className={`w-7 h-7 rounded-full border flex items-center justify-center transition-all ${
                                  speakingText === currentQuestion.word.word
                                    ? "bg-indigo-600 text-white border-indigo-600"
                                    : "bg-slate-50 text-slate-400 hover:text-indigo-600 border-slate-200"
                                }`}
                              >
                                <Volume2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                            {currentQuestion.word.plural && (
                              <p className="text-[11px] font-mono text-slate-400 mt-1">
                                pl. {currentQuestion.word.plural}
                              </p>
                            )}
                          </>
                        );
                      })()}
                    </div>

                    <div className="space-y-2">
                      {currentQuestion.options.map((option, idx) => {
                        const isCorrectOption = idx === currentQuestion.correctIndex;
                        const isSelected = idx === selectedAnswer;

                        let btnStyle = "border-slate-200 bg-white text-slate-700 hover:bg-slate-50";
                        let icon = null;

                        if (selectedAnswer !== null) {
                          if (isCorrectOption) {
                            btnStyle =
                              "border-emerald-500 bg-emerald-50 text-emerald-800 font-semibold";
                            icon = <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />;
                          } else if (isSelected) {
                            btnStyle = "border-rose-500 bg-rose-50 text-rose-800";
                            icon = <XCircle className="w-4 h-4 text-rose-600 shrink-0" />;
                          } else {
                            btnStyle = "border-slate-100 bg-slate-50/60 text-slate-400 opacity-60";
                          }
                        }

                        return (
                          <button
                            key={idx}
                            type="button"
                            disabled={selectedAnswer !== null}
                            onClick={() => handleAnswerSubmit(idx)}
                            className={`w-full flex items-center justify-between px-4 py-2.5 border-2 rounded-xl text-left text-xs transition-all ${btnStyle}`}
                          >
                            <span>{option}</span>
                            {icon}
                          </button>
                        );
                      })}
                    </div>

                    {selectedAnswer !== null && (
                      <div className="pt-2 space-y-2.5">
                        {quizFeedback === "correct" ? (
                          <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3 space-y-2">
                            <p className="text-xs font-semibold text-emerald-800 text-center">
                              Correct! Schedule next review:
                            </p>
                            <div className="grid grid-cols-3 gap-2">
                              <button
                                type="button"
                                onClick={() => handleRateAndAdvance("hard")}
                                className="py-1.5 text-[11px] font-bold rounded-lg border border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100 transition-all"
                              >
                                Hard
                              </button>
                              <button
                                type="button"
                                onClick={() => handleRateAndAdvance("good")}
                                className="py-1.5 text-[11px] font-bold rounded-lg border border-indigo-200 bg-indigo-600 text-white hover:bg-indigo-700 transition-all"
                              >
                                Good
                              </button>
                              <button
                                type="button"
                                onClick={() => handleRateAndAdvance("easy")}
                                className="py-1.5 text-[11px] font-bold rounded-lg border border-emerald-200 bg-emerald-100 text-emerald-800 hover:bg-emerald-200 transition-all"
                              >
                                Easy
                              </button>
                            </div>
                          </div>
                        ) : (
                          <div className="flex items-center justify-between gap-2 bg-rose-50 border border-rose-200 rounded-xl p-3">
                            <span className="text-xs font-semibold text-rose-700">
                              Answer: &ldquo;{currentQuestion.word.translation}&rdquo; (Reset to 1d)
                            </span>
                            <button
                              type="button"
                              onClick={handleNextAfterWrong}
                              className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold shrink-0 transition-all"
                            >
                              Next Word
                            </button>
                          </div>
                        )}
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            )}
          </div>

          {quizActive && (
            <button
              type="button"
              onClick={() => {
                setQuizActive(false);
                setCurrentQuestion(null);
              }}
              className="text-slate-400 hover:text-slate-600 text-[11px] font-semibold text-center mt-4 transition-all"
            >
              Exit Quiz Mode
            </button>
          )}
        </div>

        {/* Vocabulary Explorer */}
        <div className="lg:col-span-7 bg-white rounded-2xl p-6 border border-slate-200 shadow-sm flex flex-col min-h-[420px]">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
            <div>
              <h3 className="text-base font-bold text-slate-800 flex items-center gap-2 font-sans">
                <BookOpen className="w-5 h-5 text-indigo-600" />
                Vocabulary Explorer
              </h3>
              <p className="text-slate-500 text-xs">
                Review pronunciations, SRS schedules, and saved context.
              </p>
            </div>
            {learnedWords.length > 0 && (
              <div>
                {confirmingReset ? (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        onClearAllProgress();
                        setConfirmingReset(false);
                        setQuizActive(false);
                      }}
                      className="text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 px-3 py-1.5 rounded-xl transition-all"
                    >
                      Confirm Reset
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmingReset(false)}
                      className="text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 px-2.5 py-1.5 rounded-xl transition-all"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmingReset(true)}
                    className="text-xs font-semibold text-rose-500 hover:text-rose-700 border border-rose-200 px-2.5 py-1.5 rounded-xl bg-rose-50/50 transition-all"
                  >
                    Reset All Progress
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Search and Filters */}
          <div className="flex flex-wrap sm:flex-nowrap gap-3 mb-4">
            <div className="relative flex-grow">
              <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                aria-label="Search learned words"
                placeholder="Search learned words or translations..."
                className="w-full pl-9 pr-4 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all text-slate-700"
              />
            </div>
            <select
              value={selectedDifficultyFilter}
              onChange={(e) => setSelectedDifficultyFilter(e.target.value)}
              aria-label="Filter vocabulary by CEFR difficulty"
              className="px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all text-slate-700 font-medium"
            >
              <option value="all">All Levels</option>
              <option value="A1">A1 (Anfänger)</option>
              <option value="A2">A2 (Grundlegend)</option>
              <option value="B1">B1 (Mittelstufe)</option>
              <option value="B2">B2 (Fortgeschritten)</option>
              <option value="C1">C1 (Fachkundig)</option>
              <option value="C2">C2 (Exzellent)</option>
            </select>
          </div>

          {/* List of Words */}
          <div className="flex-grow overflow-y-auto max-h-[360px] pr-1 space-y-2.5">
            {filteredWords.length === 0 ? (
              <div className="text-center py-12 px-4 border border-dashed border-slate-200 rounded-xl bg-slate-50/50 flex flex-col justify-center items-center h-full">
                <BookOpen className="w-8 h-8 text-slate-300 mb-2" />
                <p className="text-slate-500 text-xs font-semibold">No words found</p>
                <p className="text-slate-400 text-[11px] leading-relaxed max-w-xs mt-1">
                  {searchTerm || selectedDifficultyFilter !== "all"
                    ? "Try loosening your search filters."
                    : "Bookmark words while reviewing sentences in Practice mode to build your personal SRS deck."}
                </p>
              </div>
            ) : (
              filteredWords.map((word, idx) => {
                const srsStatus = formatSrsBadge(word);
                const wordGender = getGenderBadgeMeta(
                  word.gender,
                  word.pos,
                  word.word,
                  word.language || "de"
                );
                return (
                  <div
                    key={`${word.word}-${word.translation}-${idx}`}
                    className="flex items-center justify-between p-3 border border-slate-200/80 rounded-xl hover:bg-slate-50 transition-all bg-slate-50/30"
                  >
                    <div className="space-y-1 min-w-0 pr-4">
                      <div className="flex items-center gap-2 flex-wrap">
                        {wordGender && (
                          <span
                            title={`${wordGender.label} noun`}
                            className={`text-[10px] font-mono font-extrabold px-1.5 py-0.5 rounded border ${wordGender.badgeClass}`}
                          >
                            {wordGender.article}
                          </span>
                        )}
                        <strong className="text-slate-800 text-sm font-semibold truncate font-sans">
                          {word.word}
                        </strong>
                        <span className="text-[9px] font-mono font-medium text-slate-600 bg-slate-200 px-1.5 py-0.5 rounded uppercase">
                          {word.pos}
                        </span>
                        <span className="text-[9px] font-bold text-indigo-600 bg-indigo-50 px-1.5 py-0.5 rounded">
                          {word.difficulty}
                        </span>
                        <span
                          className={`text-[9px] font-bold px-1.5 py-0.5 rounded ${
                            srsStatus.due
                              ? "bg-amber-100 text-amber-800"
                              : "bg-emerald-50 text-emerald-700"
                          }`}
                        >
                          {srsStatus.label}
                        </span>
                      </div>
                      <p className="text-slate-600 text-xs font-medium truncate">
                        {word.translation}
                        {word.plural && (
                          <span className="text-[11px] font-mono text-slate-400 ml-2">
                            &bull; pl. {word.plural}
                          </span>
                        )}
                      </p>
                      <p className="text-[10px] text-slate-400 truncate italic">
                        Context: {word.sentenceContext}
                      </p>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => onPlayAudio(word.word, word.language || "de")}
                        aria-label={`Listen to ${word.word}`}
                        className={`p-2 rounded-lg transition-all ${
                          speakingText === word.word
                            ? "text-indigo-600 bg-indigo-50"
                            : "text-slate-400 hover:text-indigo-600 hover:bg-indigo-50"
                        }`}
                        title="Listen to pronunciation"
                      >
                        <Volume2 className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onRemoveWord(word.word, word.translation)}
                        aria-label={`Remove ${word.word} from saved vocabulary`}
                        className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-all"
                        title="Remove word from learned list"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
