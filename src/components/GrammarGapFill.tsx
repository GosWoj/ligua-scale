import React, { useState, useEffect, useRef } from "react";
import {
  CheckCircle2,
  XCircle,
  RefreshCw,
  Languages,
  HelpCircle,
  Volume2,
  VolumeX,
  Eye,
  EyeOff,
  RotateCcw,
} from "lucide-react";
import { motion } from "motion/react";
import { GapFocus, GeneratedSentence } from "../types";
import { buildGapExercises, checkGapAnswer, MultiGapExercise } from "../utils/gapFill";

interface GrammarGapFillProps {
  sentences: GeneratedSentence[];
  desiredGapCount: number;
  gapFocus: GapFocus;
  isGenerating: boolean;
  onGenerateNext: () => void;
  onPlayAudio: (text: string, lang: "de" | "en") => void;
  onStopAudio: () => void;
  speakingText: string | null;
}

const FOCUS_LABELS: Record<GapFocus, string> = {
  vocabulary: "Vocabulary Focus",
  articles: "Articles & Cases",
  verbs: "Verbs & Prefixes",
};

export const GrammarGapFill: React.FC<GrammarGapFillProps> = ({
  sentences,
  desiredGapCount,
  gapFocus,
  isGenerating,
  onGenerateNext,
  onPlayAudio,
  onStopAudio,
  speakingText,
}) => {
  const [exercises, setExercises] = useState<MultiGapExercise[]>([]);
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [showFullTranslation, setShowFullTranslation] = useState<boolean>(false);
  const inputRefs = useRef<Record<string, HTMLInputElement | null>>({});

  useEffect(() => {
    if (sentences.length === 0) {
      setExercises([]);
      setCurrentIndex(0);
      return;
    }

    const built = buildGapExercises(sentences, desiredGapCount, gapFocus);
    setExercises(built);
    setCurrentIndex(0);
    setShowFullTranslation(false);
  }, [sentences, desiredGapCount, gapFocus]);

  if (sentences.length === 0) {
    return (
      <div className="text-center py-14 px-6 border border-dashed border-slate-200 rounded-2xl bg-white flex flex-col items-center justify-center">
        <div className="w-14 h-14 bg-indigo-50 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-indigo-100">
          <Languages className="w-7 h-7 text-indigo-600" />
        </div>
        <h4 className="text-base font-bold text-slate-800 font-sans">Ready for Gap Fill Practice</h4>
        <p className="text-slate-500 text-xs mt-1.5 max-w-sm mx-auto leading-relaxed">
          Generate sentences or a story to fill in missing words directly inside the text.
        </p>
        <button
          type="button"
          onClick={onGenerateNext}
          disabled={isGenerating}
          className="mt-6 px-5 py-2.5 bg-indigo-600 text-white rounded-xl text-xs font-bold hover:bg-indigo-700 flex items-center gap-2 transition-all disabled:opacity-50"
        >
          <RefreshCw className={`w-4 h-4 ${isGenerating ? "animate-spin" : ""}`} />
          {isGenerating ? "Generating..." : "Generate Practice Sentences"}
        </button>
      </div>
    );
  }

  const currentExercise = exercises[currentIndex];
  if (!currentExercise) return null;

  const isSpeaking = speakingText === currentExercise.original;
  const allChecked =
    currentExercise.gaps.length > 0 && currentExercise.gaps.every((g) => g.checked);
  const anyFilled = currentExercise.gaps.some((g) => g.userAnswer.trim().length > 0);
  const correctCount = currentExercise.gaps.filter((g) => g.checked && g.isCorrect).length;

  const handleUpdateGapAnswer = (gapId: string, value: string) => {
    setExercises((prev) =>
      prev.map((ex, idx) =>
        idx === currentIndex
          ? {
              ...ex,
              gaps: ex.gaps.map((g) =>
                g.id === gapId ? { ...g, userAnswer: value } : g
              ),
            }
          : ex
      )
    );
  };

  const handleCheckAll = () => {
    if (allChecked || !anyFilled) return;

    setExercises((prev) =>
      prev.map((ex, idx) =>
        idx === currentIndex
          ? {
              ...ex,
              gaps: ex.gaps.map((g) => ({
                ...g,
                checked: true,
                isCorrect: checkGapAnswer(g.userAnswer, g.targetWord),
              })),
            }
          : ex
      )
    );
  };

  const handleRetryCurrent = () => {
    setExercises((prev) =>
      prev.map((ex, idx) =>
        idx === currentIndex
          ? {
              ...ex,
              gaps: ex.gaps.map((g) => ({
                ...g,
                userAnswer: "",
                checked: false,
                isCorrect: false,
              })),
            }
          : ex
      )
    );
  };

  const handleNext = () => {
    if (currentIndex < exercises.length - 1) {
      setCurrentIndex(currentIndex + 1);
      setShowFullTranslation(false);
    } else {
      onGenerateNext();
    }
  };

  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>, gapIndex: number) => {
    if (e.key !== "Enter") return;
    e.preventDefault();
    const nextGap = currentExercise.gaps[gapIndex + 1];
    if (nextGap && !nextGap.checked) {
      inputRefs.current[nextGap.id]?.focus();
    } else {
      handleCheckAll();
    }
  };

  const getInputWidthClass = (wordLen: number) => {
    if (wordLen <= 5) return "w-24 sm:w-28";
    if (wordLen <= 9) return "w-28 sm:w-36";
    return "w-32 sm:w-44";
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.12 }}
      className="bg-white border border-slate-200 rounded-2xl shadow-sm p-5 sm:p-8 flex flex-col relative overflow-hidden"
    >
      {/* Top Banner Row */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6 border-b border-slate-100 pb-4">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="px-2.5 py-1 bg-indigo-100 text-indigo-700 text-[10px] font-black uppercase tracking-tighter rounded-full">
            {currentExercise.gaps.length > 1
              ? `Multi-Gap Exercise (${currentExercise.gaps.length} Gaps)`
              : "Gap Fill Exercise"}
          </span>
          <span className="px-2 py-0.5 text-[10px] font-mono font-bold tracking-wider uppercase text-slate-500 bg-slate-100 rounded">
            Level {currentExercise.difficulty}
          </span>
          <span className="px-2 py-0.5 text-[10px] font-bold tracking-wide uppercase text-indigo-600 bg-indigo-50 border border-indigo-100 rounded">
            {FOCUS_LABELS[currentExercise.focus]}
          </span>
        </div>

        <div className="text-right">
          {exercises.length > 1 ? (
            <span className="text-xs font-mono font-bold text-slate-600">
              Card {currentIndex + 1} / {exercises.length}
            </span>
          ) : (
            <span className="text-xs font-mono font-bold text-slate-600">
              Gaps: {currentExercise.gaps.length}
            </span>
          )}
          {allChecked && (
            <p className="text-[10px] font-bold text-emerald-600">
              Score: {correctCount} / {currentExercise.gaps.length} correct
            </p>
          )}
        </div>
      </div>

      {/* Main interactive multi-gap passage */}
      <div className="space-y-6 py-1 max-w-2xl mx-auto w-full">
        <div className="flex items-center justify-between gap-3">
          <p className="text-slate-400 text-[11px] uppercase tracking-[0.16em] font-bold">
            Fill in {currentExercise.gaps.length > 1 ? "all missing words" : "the missing word"} inline
          </p>
          <button
            type="button"
            onClick={() =>
              isSpeaking
                ? onStopAudio()
                : onPlayAudio(currentExercise.original, currentExercise.language)
            }
            aria-label={isSpeaking ? "Stop passage audio" : "Listen to full passage"}
            title={isSpeaking ? "Stop audio" : "Listen to passage"}
            className={`w-8 h-8 rounded-full border flex items-center justify-center shrink-0 transition-all ${
              isSpeaking
                ? "bg-indigo-600 text-white border-indigo-600 animate-pulse"
                : "bg-slate-50 text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 border-slate-200"
            }`}
          >
            {isSpeaking ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>
        </div>

        {/* Inline text with simultaneous input blanks */}
        <div className="bg-slate-50/70 border border-slate-200 rounded-2xl p-4 sm:p-6 text-left">
          <p className="text-base sm:text-xl font-serif font-medium leading-[2.2] text-slate-800 break-words">
            {currentExercise.segments.map((seg, idx) => {
              if (seg.type === "text") {
                return <span key={`txt-${idx}`}>{seg.text}</span>;
              }

              const gapIndex = currentExercise.gaps.findIndex((g) => g.id === seg.gapId);
              const gap = currentExercise.gaps[gapIndex];
              if (!gap) return null;

              const widthCls = getInputWidthClass(gap.targetWord.length);

              return (
                <span
                  key={gap.id}
                  className="inline-flex items-center gap-1 mx-1 align-baseline max-w-full"
                >
                  <span className="text-[10px] font-mono font-extrabold px-1.5 py-0.5 rounded bg-indigo-100 text-indigo-700 leading-none">
                    #{gap.gapNumber}
                  </span>
                  <input
                    ref={(el) => {
                      inputRefs.current[gap.id] = el;
                    }}
                    type="text"
                    value={gap.userAnswer}
                    disabled={gap.checked}
                    onChange={(e) => handleUpdateGapAnswer(gap.id, e.target.value)}
                    onKeyDown={(e) => handleInputKeyDown(e, gapIndex)}
                    aria-label={`Gap ${gap.gapNumber} missing word (${gap.clueTranslation})`}
                    placeholder={`Gap ${gap.gapNumber}`}
                    className={`${widthCls} max-w-full px-2.5 py-1 text-sm sm:text-base font-mono font-bold rounded-lg border-2 transition-all focus:outline-none ${
                      gap.checked
                        ? gap.isCorrect
                          ? "border-emerald-500 bg-emerald-50 text-emerald-800"
                          : "border-rose-400 bg-rose-50 text-rose-800 line-through"
                        : "border-indigo-300 bg-white text-slate-800 focus:border-indigo-600 focus:ring-2 focus:ring-indigo-500/20"
                    }`}
                  />
                  {gap.checked && !gap.isCorrect && (
                    <span className="text-xs font-mono font-extrabold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 border border-emerald-200">
                      {gap.targetWord}
                    </span>
                  )}
                </span>
              );
            })}
          </p>
        </div>

        {/* Numbered Clues Key */}
        <div className="space-y-2 text-left">
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
            Word Clues ({currentExercise.gaps.length})
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {currentExercise.gaps.map((gap) => (
              <button
                key={gap.id}
                type="button"
                onClick={() => inputRefs.current[gap.id]?.focus()}
                className={`text-left rounded-xl border p-3 transition-all flex items-center justify-between gap-3 ${
                  gap.checked
                    ? gap.isCorrect
                      ? "bg-emerald-50/50 border-emerald-200"
                      : "bg-rose-50/50 border-rose-200"
                    : "bg-slate-50 border-slate-200 hover:border-indigo-300 hover:bg-indigo-50/30"
                }`}
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-mono font-extrabold px-1.5 py-0.5 rounded bg-indigo-100 text-indigo-700">
                      #{gap.gapNumber}
                    </span>
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">
                      {gap.cluePos}
                    </span>
                  </div>
                  <p className="text-xs font-extrabold text-indigo-950 mt-1 truncate">
                    &ldquo;{gap.clueTranslation}&rdquo;
                  </p>
                </div>
                {gap.checked && (
                  gap.isCorrect ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  ) : (
                    <XCircle className="w-4 h-4 text-rose-600 shrink-0" />
                  )
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Toggleable full translation hint */}
        <div className="text-center">
          <button
            type="button"
            onClick={() => setShowFullTranslation((prev) => !prev)}
            className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-500 hover:text-indigo-600 transition-colors"
          >
            {showFullTranslation ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
            {showFullTranslation ? "Hide Full Translation Hint" : "Show Full Translation Hint"}
          </button>
          {showFullTranslation && (
            <div className="mt-2 bg-slate-50 px-4 py-3 rounded-xl text-xs text-slate-600 border border-slate-200 italic text-left">
              &ldquo;{currentExercise.translation}&rdquo;
            </div>
          )}
        </div>

        {/* Actions & Score Feedback */}
        <div className="pt-4 border-t border-slate-100 flex flex-col items-center gap-4">
          {!allChecked ? (
            <button
              type="button"
              onClick={handleCheckAll}
              disabled={!anyFilled}
              className="px-7 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition-all disabled:bg-slate-200 disabled:text-slate-400 uppercase tracking-wider"
            >
              {currentExercise.gaps.length > 1 ? "Check All Answers" : "Check Answer"}
            </button>
          ) : (
            <div className="w-full space-y-4">
              <div
                className={`p-4 rounded-xl max-w-md mx-auto flex items-center justify-center gap-3 border ${
                  correctCount === currentExercise.gaps.length
                    ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                    : "bg-amber-50 border-amber-200 text-amber-900"
                }`}
              >
                {correctCount === currentExercise.gaps.length ? (
                  <>
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                    <div className="text-left">
                      <p className="text-xs font-bold">
                        Perfect! {correctCount} / {currentExercise.gaps.length} correct
                      </p>
                      <p className="text-[11px] font-medium text-emerald-700">
                        All gaps matched accurately.
                      </p>
                    </div>
                  </>
                ) : (
                  <>
                    <XCircle className="w-5 h-5 text-amber-600 shrink-0" />
                    <div className="text-left">
                      <p className="text-xs font-bold">
                        {correctCount} / {currentExercise.gaps.length} correct
                      </p>
                      <p className="text-[11px] font-medium text-amber-800">
                        Review the highlighted corrections inside the text above.
                      </p>
                    </div>
                  </>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={handleRetryCurrent}
                  className="px-5 py-3 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-xl text-xs font-bold transition-all uppercase tracking-wider flex items-center gap-2"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Retry
                </button>
                <button
                  type="button"
                  onClick={handleNext}
                  disabled={isGenerating}
                  className="px-7 py-3 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition-all uppercase tracking-wider flex items-center gap-2 disabled:opacity-50"
                >
                  {currentIndex < exercises.length - 1 ? (
                    "Next Card"
                  ) : (
                    <>
                      <RefreshCw className={`w-4 h-4 ${isGenerating ? "animate-spin" : ""}`} />
                      {isGenerating ? "Loading Next..." : "Load New Sentences"}
                    </>
                  )}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Footer hint */}
      <div className="mt-6 border-t border-slate-100 pt-4 flex items-center gap-2 text-[10px] text-slate-400 justify-center">
        <HelpCircle className="w-3.5 h-3.5 text-slate-300" />
        <span>Case-insensitive spelling; punctuation is automatically ignored.</span>
      </div>
    </motion.div>
  );
};
