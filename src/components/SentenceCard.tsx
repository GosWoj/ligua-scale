import React, { useState, useRef, useEffect } from "react";
import { Volume2, VolumeX, CheckCircle2, Bookmark, BookmarkCheck, Mic, MicOff } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { GeneratedSentence, VocabularyWord } from "../types";
import { calculateMatchScore } from "../utils/speech";
import { getGenderBadgeMeta } from "../utils/germanVocab";

interface SentenceCardProps {
  sentence: GeneratedSentence;
  isTranslatedRevealed: boolean;
  onToggleReveal: () => void;
  onMarkWordLearned: (word: VocabularyWord, isLearned: boolean) => void;
  learnedWordKeys: Set<string>;
  onMarkSentenceMastered: () => void;
  isSentenceMastered: boolean;
  isSpeaking: boolean;
  onPlayAudio: () => void;
  onStopAudio: () => void;
  hideOuterBorder?: boolean;
}

export const SentenceCard: React.FC<SentenceCardProps> = ({
  sentence,
  isTranslatedRevealed,
  onToggleReveal,
  onMarkWordLearned,
  learnedWordKeys,
  onMarkSentenceMastered,
  isSentenceMastered,
  isSpeaking,
  onPlayAudio,
  onStopAudio,
  hideOuterBorder = false,
}) => {
  const [isListening, setIsListening] = useState(false);
  const [spokenText, setSpokenText] = useState("");
  const [speechScore, setSpeechScore] = useState<number | null>(null);
  const [speechError, setSpeechError] = useState<string | null>(null);
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {
          // ignore cleanup errors
        }
      }
    };
  }, [sentence.id]);

  const stopListening = () => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // ignore stop errors
      }
    }
    setIsListening(false);
  };

  const startListening = () => {
    setSpeechError(null);
    setSpokenText("");
    setSpeechScore(null);

    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setSpeechError("Speech recognition is not supported in this browser. Try Chrome or Safari.");
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognitionRef.current = recognition;
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = sentence.language === "de" ? "de-DE" : "en-US";

      recognition.onstart = () => {
        setIsListening(true);
      };

      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setSpokenText(transcript);
        const score = calculateMatchScore(transcript, sentence.original);
        setSpeechScore(score);
      };

      recognition.onerror = (event: any) => {
        if (event.error === "not-allowed") {
          setSpeechError(
            "Microphone access is blocked in this preview frame. Open in a new tab or enable microphone permissions in your browser."
          );
        } else if (event.error !== "aborted") {
          setSpeechError(`Speech recognition error: ${event.error}`);
        }
        setIsListening(false);
      };

      recognition.onend = () => {
        setIsListening(false);
        recognitionRef.current = null;
      };

      recognition.start();
    } catch {
      setSpeechError("Failed to initialize speech recording.");
      setIsListening(false);
    }
  };

  return (
    <motion.div
      layout
      id={`sentence-card-${sentence.id}`}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      transition={{ duration: 0.2 }}
      className={
        hideOuterBorder
          ? `relative overflow-hidden w-full flex flex-col p-2 md:p-4 transition-all ${
              isSentenceMastered ? "bg-emerald-50/30 rounded-2xl border border-emerald-200" : ""
            }`
          : `relative overflow-hidden rounded-2xl border transition-all ${
              isSentenceMastered
                ? "border-emerald-200 bg-emerald-50/20 shadow-sm"
                : "border-slate-200 bg-white shadow-sm hover:shadow-md"
            } p-6 md:p-8 flex flex-col`
      }
    >
      {/* Top Header Row */}
      <div className="flex items-center justify-between gap-4 mb-6">
        <div className="flex flex-wrap items-center gap-2">
          {!hideOuterBorder && (
            <>
              <span className="px-3 py-1 bg-indigo-100 text-indigo-700 text-[10px] font-black uppercase tracking-tighter rounded-full">
                Level {sentence.difficulty}
              </span>
              <span className="px-2.5 py-0.5 text-[10px] font-mono font-bold tracking-wider uppercase text-slate-500 bg-slate-100 rounded">
                {sentence.language === "de" ? "GERMAN" : "ENGLISH"}
              </span>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={onMarkSentenceMastered}
          aria-pressed={isSentenceMastered}
          className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold tracking-wide transition-all ${
            isSentenceMastered
              ? "bg-emerald-100 text-emerald-800 border border-emerald-200"
              : "bg-slate-50 text-slate-500 hover:bg-slate-100 border border-slate-200"
          }`}
          title="Mark sentence as mastered"
        >
          <CheckCircle2
            className={`w-3.5 h-3.5 ${isSentenceMastered ? "fill-emerald-500 text-emerald-100" : ""}`}
          />
          {isSentenceMastered ? "Mastered" : "Mark Mastered"}
        </button>
      </div>

      {/* Main Serif Interactive Text Core */}
      <div className="max-w-3xl mx-auto w-full text-center space-y-6 my-2">
        <div className="space-y-4">
          <p
            className={`font-serif font-medium leading-relaxed text-slate-800 px-2 md:px-6 ${
              sentence.original.length > 180
                ? "text-lg md:text-xl"
                : sentence.original.length > 90
                ? "text-xl md:text-2xl"
                : "text-2xl md:text-3xl"
            }`}
          >
            &ldquo;{sentence.original}&rdquo;
          </p>

          {/* TTS & Voice Recording Dual Engine Controls */}
          <div className="flex items-center justify-center gap-3 mx-auto">
            <button
              type="button"
              onClick={isSpeaking ? onStopAudio : onPlayAudio}
              aria-label={isSpeaking ? "Stop audio playback" : "Listen to native pronunciation"}
              className={`w-12 h-12 rounded-full flex items-center justify-center border transition-all ${
                isSpeaking
                  ? "bg-indigo-600 text-white border-indigo-600 shadow-md animate-pulse"
                  : "bg-slate-50 text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 border-slate-200"
              }`}
              title={isSpeaking ? "Stop Voice" : "Listen to Native Accent"}
            >
              {isSpeaking ? (
                <div className="relative flex items-center justify-center w-5 h-5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-40" />
                  <VolumeX className="w-5 h-5 z-10 text-white" />
                </div>
              ) : (
                <Volume2 className="w-5 h-5" />
              )}
            </button>

            <button
              type="button"
              onClick={isListening ? stopListening : startListening}
              aria-label={isListening ? "Stop pronunciation recording" : "Practice pronunciation with microphone"}
              className={`w-12 h-12 rounded-full flex items-center justify-center border transition-all ${
                isListening
                  ? "bg-rose-600 text-white border-rose-600 shadow-md animate-pulse"
                  : "bg-slate-50 text-slate-500 hover:text-rose-600 hover:bg-rose-50 border-slate-200"
              }`}
              title={isListening ? "Click to stop recording" : "Practice Pronunciation (Mic)"}
            >
              {isListening ? (
                <div className="relative flex items-center justify-center w-5 h-5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-40" />
                  <MicOff className="w-5 h-5 z-10 text-white" />
                </div>
              ) : (
                <Mic className="w-5 h-5" />
              )}
            </button>
          </div>

          {/* Real-time speech recognition details panel */}
          {(isListening || spokenText || speechScore !== null || speechError) && (
            <div className="bg-slate-50 rounded-xl p-4 border border-slate-200 max-w-xl mx-auto text-left space-y-2 mt-4 shadow-inner">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  Pronunciation Check
                </span>
                {speechScore !== null && (
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      speechScore >= 80
                        ? "bg-emerald-100 text-emerald-800"
                        : speechScore >= 50
                        ? "bg-amber-100 text-amber-800"
                        : "bg-rose-100 text-rose-800"
                    }`}
                  >
                    {speechScore}% Match
                  </span>
                )}
              </div>

              {isListening && (
                <div className="flex items-center justify-between gap-2 text-rose-600 text-xs font-semibold">
                  <span className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-rose-600 animate-ping" />
                    Listening... Speak aloud in {sentence.language === "de" ? "German" : "English"}.
                  </span>
                  <button
                    type="button"
                    onClick={stopListening}
                    className="text-[11px] underline hover:text-rose-700"
                  >
                    Stop
                  </button>
                </div>
              )}

              {speechError && <p className="text-xs text-rose-600 font-medium">{speechError}</p>}

              {spokenText && (
                <div className="space-y-1.5 pt-1">
                  <p className="text-[11px] text-slate-400 uppercase tracking-wider font-mono">
                    You said:
                  </p>
                  <p className="text-xs font-semibold text-slate-800 italic bg-white px-3 py-2 border border-slate-200 rounded-lg">
                    &ldquo;{spokenText}&rdquo;
                  </p>
                  {speechScore !== null && (
                    <p className="text-[11px] text-slate-500">
                      {speechScore >= 80
                        ? "Great articulation! Very close to native phrasing."
                        : speechScore >= 50
                        ? "Good effort! Try repeating once more a little slower."
                        : "Keep practicing! Listen to the audio again and retry."}
                    </p>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Translation Toggle & Output */}
        <div className="pt-5 border-t border-slate-100">
          <button
            type="button"
            onClick={onToggleReveal}
            aria-expanded={isTranslatedRevealed}
            className="group flex flex-col items-center gap-3 mx-auto focus:outline-none w-full"
          >
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-[0.2em] group-hover:text-indigo-600 transition-colors">
              {isTranslatedRevealed ? "Hide Translation" : "Reveal Translation & Vocabulary"}
            </span>

            <AnimatePresence initial={false}>
              {isTranslatedRevealed ? (
                <motion.div
                  initial={{ opacity: 0, scale: 0.98, y: -4 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.98, y: -4 }}
                  transition={{ duration: 0.15 }}
                  className="w-full max-w-xl"
                >
                  <div className="bg-slate-50 border border-slate-200 px-6 py-4 rounded-xl text-base md:text-lg text-slate-700 font-medium italic text-center">
                    {sentence.translation}
                  </div>
                </motion.div>
              ) : (
                <div className="w-full max-w-xl bg-slate-50/50 hover:bg-slate-50 border border-slate-200 border-dashed px-6 py-4 rounded-xl text-sm text-slate-400 font-medium text-center transition-all">
                  Click to check your understanding
                </div>
              )}
            </AnimatePresence>
          </button>
        </div>
      </div>

      {/* Mini Situational Context Bar */}
      <div className="mt-6 mb-4">
        <div className="bg-slate-50 rounded-xl border border-slate-200/80 p-3.5 flex items-start gap-3">
          <div className="w-2 h-2 rounded-full bg-emerald-400 shrink-0 mt-1.5" />
          <div className="min-w-0">
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">
              SITUATIONAL CONTEXT
            </p>
            <p className="text-xs font-semibold text-slate-700 break-words whitespace-normal leading-relaxed">
              {sentence.context}
            </p>
          </div>
        </div>
      </div>

      {/* Vocabulary Segment - Hidden until revealed */}
      <AnimatePresence initial={false}>
        {isTranslatedRevealed && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden pt-5 border-t border-slate-200"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <h4 className="text-[10px] font-bold text-slate-400 tracking-wider uppercase">
                Key Vocabulary (Bookmark words to train in Vocabulary &amp; Quiz)
              </h4>
              {sentence.language === "de" && (
                <div className="flex items-center gap-2 text-[10px] font-semibold text-slate-500">
                  <span className="inline-flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-sky-500" /> der
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-rose-500" /> die
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-emerald-500" /> das
                  </span>
                </div>
              )}
            </div>
            <div className="flex flex-wrap gap-2.5">
              {(sentence.vocabulary || []).map((vocab, index) => {
                const key = `${vocab.word}-${vocab.translation}`.toLowerCase();
                const isLearned = learnedWordKeys.has(key);
                const genderMeta = getGenderBadgeMeta(
                  vocab.gender,
                  vocab.pos,
                  vocab.word,
                  sentence.language
                );

                return (
                  <div
                    key={`${vocab.word}-${index}`}
                    className={`flex items-center gap-3 pl-3.5 pr-2.5 py-2 rounded-xl border text-xs transition-all ${
                      isLearned
                        ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                        : "bg-slate-50/50 border-slate-200 text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    <div className="flex flex-col">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        {genderMeta && (
                          <span
                            title={`${genderMeta.label} noun`}
                            className={`text-[10px] font-mono font-extrabold px-1.5 py-0.5 rounded border ${genderMeta.badgeClass}`}
                          >
                            {genderMeta.article}
                          </span>
                        )}
                        <span className="font-bold text-slate-800">{vocab.word}</span>
                        <span className="text-[9px] font-mono px-1.5 py-0.5 bg-slate-200/80 text-slate-600 rounded font-semibold uppercase">
                          {vocab.pos}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 flex-wrap mt-0.5">
                        <span className={`text-[11px] ${isLearned ? "text-emerald-700" : "text-slate-500"}`}>
                          {vocab.translation}
                        </span>
                        {vocab.plural && (
                          <span className="text-[10px] font-mono text-slate-400">
                            &bull; pl. {vocab.plural}
                          </span>
                        )}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onMarkWordLearned(vocab, !isLearned)}
                      aria-label={isLearned ? `Remove ${vocab.word} from saved vocabulary` : `Save ${vocab.word} to vocabulary`}
                      className={`p-1.5 rounded-lg transition-all ${
                        isLearned
                          ? "text-emerald-600 hover:bg-emerald-100 bg-emerald-100/60"
                          : "text-slate-400 hover:text-indigo-600 hover:bg-indigo-50"
                      }`}
                      title={isLearned ? "Remove from saved vocabulary" : "Save word for SRS review"}
                    >
                      {isLearned ? (
                        <BookmarkCheck className="w-4 h-4 fill-emerald-500 text-white" />
                      ) : (
                        <Bookmark className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};
