import { useState, useEffect, useRef, useMemo } from "react";
import {
  Sparkles,
  Languages,
  ArrowRightLeft,
  BookOpen,
  AlertCircle,
  LayoutGrid,
  HelpCircle,
  Brain,
} from "lucide-react";
import { AnimatePresence } from "motion/react";
import {
  GapFocus,
  GeneratedSentence,
  GenerationMode,
  LearnedWord,
  ModelSource,
  VocabularyWord,
} from "./types";
import { calculateNextSRS } from "./utils/srs";
import { getDueWords } from "./utils/gapFill";
import { SentenceCard } from "./components/SentenceCard";
import { TrackerDashboard } from "./components/TrackerDashboard";
import { GrammarReference } from "./components/GrammarReference";
import { GrammarGapFill } from "./components/GrammarGapFill";
import { PracticeSidebar } from "./components/PracticeSidebar";
import { StartHeroCard } from "./components/StartHeroCard";
import { SentenceSkeleton } from "./components/SentenceSkeleton";

interface GenerateParams {
  count: number;
  language: "de" | "en";
  difficulty: "A1" | "A2" | "B1" | "B2" | "C1" | "C2";
  mode: GenerationMode;
}

interface GenerateResponse {
  sentences: GeneratedSentence[];
  fallback?: boolean;
  modelUsed?: ModelSource;
}

interface PrefetchEntry {
  key: string;
  controller: AbortController;
  promise: Promise<GenerateResponse>;
  data: GenerateResponse | null;
}

function getParamsKey(p: GenerateParams): string {
  return `${p.language}|${p.difficulty}|${p.count}|${p.mode}`;
}

export default function App() {
  // Navigation / Mode State
  const [currentTab, setCurrentTab] = useState<"practice" | "vocabulary" | "grammar-reference">(
    "practice"
  );
  const [practiceMode, setPracticeMode] = useState<"cards" | "gap-fill">("cards");

  // Form State (German-first defaults)
  const [count, setCount] = useState<number>(4);
  const [language, setLanguage] = useState<"de" | "en">("de");
  const [difficulty, setDifficulty] = useState<"A1" | "A2" | "B1" | "B2" | "C1" | "C2">("A1");
  const [generationMode, setGenerationMode] = useState<GenerationMode>("cards");
  const [gapFocus, setGapFocus] = useState<GapFocus>("vocabulary");

  // App State
  const [sentences, setSentences] = useState<GeneratedSentence[]>([]);
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isUsingOfflineBackup, setIsUsingOfflineBackup] = useState<boolean>(false);
  const [lastGeneratedSettings, setLastGeneratedSettings] = useState<GenerateParams | null>(null);

  // Background Prefetch Cache
  const prefetchRef = useRef<PrefetchEntry | null>(null);
  const prefetchTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // User Progress (Persisted in LocalStorage)
  const [learnedWords, setLearnedWords] = useState<LearnedWord[]>([]);
  const [masteredSentenceIds, setMasteredSentenceIds] = useState<string[]>([]);

  // Card reveals
  const [revealedIds, setRevealedIds] = useState<Set<string>>(new Set());

  // Text to Speech
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [genericSpeakingText, setGenericSpeakingText] = useState<string | null>(null);
  const [ttsNotice, setTtsNotice] = useState<string | null>(null);

  // Load progress from LocalStorage on mount
  useEffect(() => {
    const savedWords = localStorage.getItem("lingoflow_learned_words");
    const savedSentences = localStorage.getItem("lingoflow_mastered_sentences");

    if (savedWords) {
      try {
        setLearnedWords(JSON.parse(savedWords));
      } catch (e) {
        console.error("Error parsing saved words", e);
      }
    }
    if (savedSentences) {
      try {
        setMasteredSentenceIds(JSON.parse(savedSentences));
      } catch (e) {
        console.error("Error parsing saved sentences", e);
      }
    }
  }, []);

  const saveWordsToLocalStorage = (words: LearnedWord[]) => {
    setLearnedWords(words);
    localStorage.setItem("lingoflow_learned_words", JSON.stringify(words));
  };

  const saveMasteredSentencesToLocalStorage = (ids: string[]) => {
    setMasteredSentenceIds(ids);
    localStorage.setItem("lingoflow_mastered_sentences", JSON.stringify(ids));
  };

  const dueWordsCount = useMemo(() => getDueWords(learnedWords).length, [learnedWords]);

  const fetchBatch = async (
    params: GenerateParams,
    signal?: AbortSignal
  ): Promise<GenerateResponse> => {
    const response = await fetch("/api/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(params),
      signal,
    });
    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.error || "Failed to generate sentences.");
    }
    return data;
  };

  const clearPrefetch = () => {
    if (prefetchTimerRef.current) {
      clearTimeout(prefetchTimerRef.current);
      prefetchTimerRef.current = null;
    }
    if (prefetchRef.current) {
      prefetchRef.current.controller.abort();
      prefetchRef.current = null;
    }
  };

  const startBackgroundPrefetch = (params: GenerateParams) => {
    if (typeof document !== "undefined" && document.hidden) return;

    const key = getParamsKey(params);
    if (prefetchRef.current && prefetchRef.current.key === key) {
      return;
    }
    clearPrefetch();

    prefetchTimerRef.current = setTimeout(() => {
      prefetchTimerRef.current = null;
      const controller = new AbortController();
      const entry: PrefetchEntry = {
        key,
        controller,
        data: null,
        promise: fetchBatch(params, controller.signal)
          .then((res) => {
            if (prefetchRef.current === entry) {
              entry.data = res;
            }
            return res;
          })
          .catch((err) => {
            if (prefetchRef.current === entry) {
              prefetchRef.current = null;
            }
            throw err;
          }),
      };

      entry.promise.catch(() => {});
      prefetchRef.current = entry;
    }, 350);
  };

  const applyGeneratedBatch = (data: GenerateResponse, params: GenerateParams) => {
    setSentences(data.sentences || []);
    setLastGeneratedSettings(params);
    setRevealedIds(new Set());
    setIsUsingOfflineBackup(Boolean(data.fallback || data.modelUsed === "curated-database"));
  };

  const runGeneration = async (params: GenerateParams) => {
    if (isGenerating) return;
    setErrorMessage(null);
    stopSpeaking();

    const key = getParamsKey(params);
    const cached = prefetchRef.current;

    if (cached && cached.key === key && cached.data) {
      const readyData = cached.data;
      prefetchRef.current = null;
      applyGeneratedBatch(readyData, params);
      startBackgroundPrefetch(params);
      return;
    }

    setIsGenerating(true);
    try {
      let data: GenerateResponse;
      if (cached && cached.key === key) {
        prefetchRef.current = null;
        data = await cached.promise;
      } else {
        clearPrefetch();
        data = await fetchBatch(params);
      }

      if (data.sentences && data.sentences.length > 0) {
        applyGeneratedBatch(data, params);
        startBackgroundPrefetch(params);
      }
    } catch (err: any) {
      if (err?.name !== "AbortError") {
        setErrorMessage(err.message || "An error occurred while generating sentences.");
      }
    } finally {
      setIsGenerating(false);
    }
  };

  const handleGenerate = () => {
    runGeneration({ count, language, difficulty, mode: generationMode });
  };

  const handleGenerateNext = () => {
    const activeParams: GenerateParams = lastGeneratedSettings || {
      language,
      difficulty,
      count,
      mode: generationMode,
    };
    runGeneration(activeParams);
  };

  useEffect(() => {
    const currentKey = getParamsKey({ count, language, difficulty, mode: generationMode });
    if (prefetchRef.current && prefetchRef.current.key !== currentKey) {
      clearPrefetch();
    }
  }, [count, language, difficulty, generationMode]);

  useEffect(() => {
    return () => {
      clearPrefetch();
      stopSpeaking();
    };
  }, []);

  const handleToggleReveal = (id: string) => {
    setRevealedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const stopSpeaking = () => {
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setSpeakingId(null);
    setGenericSpeakingText(null);
  };

  const speakUtterance = (
    text: string,
    lang: "de" | "en",
    onStart: () => void,
    onDone: () => void
  ) => {
    stopSpeaking();
    setTtsNotice(null);

    if (!("speechSynthesis" in window)) {
      setTtsNotice("Text-to-speech playback is not supported in this browser.");
      return;
    }

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = lang === "de" ? "de-DE" : "en-US";

    const voices = window.speechSynthesis.getVoices();
    const voice = voices.find((v) => v.lang.toLowerCase().startsWith(lang));
    if (voice) {
      utterance.voice = voice;
    }

    utterance.rate = 0.9;
    utterance.onstart = onStart;
    utterance.onend = onDone;
    utterance.onerror = () => onDone();

    onStart();
    window.speechSynthesis.speak(utterance);
  };

  const playSpeaking = (sentence: GeneratedSentence) => {
    speakUtterance(
      sentence.original,
      sentence.language,
      () => setSpeakingId(sentence.id),
      () => setSpeakingId(null)
    );
  };

  const playSpeechText = (text: string, lang: "de" | "en") => {
    speakUtterance(
      text,
      lang,
      () => setGenericSpeakingText(text),
      () => setGenericSpeakingText(null)
    );
  };

  const handleMarkWordLearned = (
    sentence: GeneratedSentence,
    vocab: VocabularyWord,
    isAdding: boolean
  ) => {
    const key = `${vocab.word}-${vocab.translation}`.toLowerCase();

    if (isAdding) {
      if (learnedWords.some((w) => `${w.word}-${w.translation}`.toLowerCase() === key)) return;

      const newLearned: LearnedWord = {
        word: vocab.word,
        translation: vocab.translation,
        pos: vocab.pos,
        ...(vocab.gender ? { gender: vocab.gender } : {}),
        ...(vocab.plural ? { plural: vocab.plural } : {}),
        sentenceId: sentence.id,
        sentenceContext: sentence.context,
        difficulty: sentence.difficulty,
        language: sentence.language,
        dateLearned: new Date().toISOString(),
      };
      saveWordsToLocalStorage([...learnedWords, newLearned]);
    } else {
      const updated = learnedWords.filter(
        (w) => `${w.word}-${w.translation}`.toLowerCase() !== key
      );
      saveWordsToLocalStorage(updated);
    }
  };

  const handleRateWordSRS = (
    targetWord: LearnedWord,
    rating: "again" | "hard" | "good" | "easy"
  ) => {
    const targetKey = `${targetWord.word}-${targetWord.translation}`.toLowerCase();
    const updated = learnedWords.map((w) => {
      if (`${w.word}-${w.translation}`.toLowerCase() === targetKey) {
        return {
          ...w,
          srs: calculateNextSRS(w.srs, rating),
        };
      }
      return w;
    });
    saveWordsToLocalStorage(updated);
  };

  const handleRemoveWordDirectly = (word: string, translation: string) => {
    const key = `${word}-${translation}`.toLowerCase();
    const updated = learnedWords.filter(
      (w) => `${w.word}-${w.translation}`.toLowerCase() !== key
    );
    saveWordsToLocalStorage(updated);
  };

  const handleToggleSentenceMastered = (id: string) => {
    if (masteredSentenceIds.includes(id)) {
      saveMasteredSentencesToLocalStorage(masteredSentenceIds.filter((sId) => sId !== id));
    } else {
      saveMasteredSentencesToLocalStorage([...masteredSentenceIds, id]);
    }
  };

  const handleClearAllProgress = () => {
    saveWordsToLocalStorage([]);
    saveMasteredSentencesToLocalStorage([]);
  };

  const learnedWordKeysSet = useMemo(
    () => new Set(learnedWords.map((w) => `${w.word}-${w.translation}`.toLowerCase())),
    [learnedWords]
  );

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-800 flex flex-col antialiased">
      {/* Header Navigation */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-40 shadow-sm">
        <div className="max-w-5xl w-full mx-auto px-4 sm:px-6 py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <button
            type="button"
            onClick={() => setCurrentTab("practice")}
            className="flex items-center gap-3 text-left focus:outline-none shrink-0"
          >
            <div className="w-9 h-9 bg-indigo-600 rounded-lg flex items-center justify-center text-white shadow-sm">
              <Languages className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-base sm:text-lg font-bold tracking-tight text-slate-800 font-sans leading-none">
                LinguaScale
              </h1>
              <span className="text-[9px] font-mono font-bold tracking-widest text-indigo-600 uppercase mt-1 block">
                German Practice Studio
              </span>
            </div>
          </button>

          <nav
            aria-label="Primary sections"
            className="flex items-center gap-1.5 sm:gap-2 w-full sm:w-auto justify-between sm:justify-end"
          >
            <button
              type="button"
              onClick={() => setCurrentTab("practice")}
              className={`flex-1 sm:flex-initial justify-center text-xs font-bold px-2.5 sm:px-4 py-2 rounded-xl border transition-all flex items-center gap-1.5 whitespace-nowrap ${
                currentTab === "practice"
                  ? "bg-indigo-600 border-indigo-600 text-white shadow-sm"
                  : "bg-slate-50 hover:bg-slate-100 text-slate-600 border-slate-200"
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5 hidden sm:inline" />
              Practice
            </button>

            <button
              type="button"
              onClick={() => setCurrentTab("vocabulary")}
              className={`flex-1 sm:flex-initial justify-center text-xs font-bold px-2.5 sm:px-4 py-2 rounded-xl border transition-all flex items-center gap-1.5 whitespace-nowrap ${
                currentTab === "vocabulary"
                  ? "bg-indigo-600 border-indigo-600 text-white shadow-sm"
                  : "bg-slate-50 hover:bg-slate-100 text-slate-600 border-slate-200"
              }`}
            >
              <Brain className="w-3.5 h-3.5 hidden sm:inline" />
              <span className="sm:hidden">Vocab</span>
              <span className="hidden sm:inline">Vocabulary &amp; Quiz</span>
              {learnedWords.length > 0 && (
                <span
                  className={`text-[10px] px-1.5 py-0.5 rounded-full font-mono ${
                    currentTab === "vocabulary"
                      ? "bg-white/20 text-white"
                      : dueWordsCount > 0
                      ? "bg-amber-100 text-amber-800"
                      : "bg-slate-200 text-slate-700"
                  }`}
                >
                  {dueWordsCount > 0 ? `${dueWordsCount} due` : learnedWords.length}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setCurrentTab("grammar-reference")}
              className={`flex-1 sm:flex-initial justify-center text-xs font-bold px-2.5 sm:px-4 py-2 rounded-xl border transition-all flex items-center gap-1.5 whitespace-nowrap ${
                currentTab === "grammar-reference"
                  ? "bg-indigo-600 border-indigo-600 text-white shadow-sm"
                  : "bg-slate-50 hover:bg-slate-100 text-slate-600 border-slate-200"
              }`}
            >
              <BookOpen className="w-3.5 h-3.5 hidden sm:inline" />
              Lexicon
            </button>
          </nav>
        </div>
      </header>

      {/* Main Content Stage */}
      <main className="flex-grow max-w-5xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {ttsNotice && (
          <div className="mb-4 p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs flex items-center justify-between gap-3">
            <span>{ttsNotice}</span>
            <button
              type="button"
              onClick={() => setTtsNotice(null)}
              className="font-bold underline shrink-0"
            >
              Dismiss
            </button>
          </div>
        )}

        {currentTab === "grammar-reference" && (
          <GrammarReference
            onBackToPractice={() => setCurrentTab("practice")}
            onPlayAudio={playSpeechText}
            speakingText={genericSpeakingText}
          />
        )}

        {currentTab === "vocabulary" && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-extrabold text-slate-800 font-sans">
                  Vocabulary &amp; Spaced Repetition
                </h2>
                <p className="text-slate-500 text-xs mt-0.5">
                  Review bookmarked words on an SRS schedule and track your CEFR progress.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setCurrentTab("practice")}
                className="text-xs font-bold px-4 py-2 rounded-xl bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 transition-all"
              >
                Back to Practice
              </button>
            </div>

            <TrackerDashboard
              learnedWords={learnedWords}
              masteredSentencesCount={masteredSentenceIds.length}
              onRemoveWord={handleRemoveWordDirectly}
              onRateWordSRS={handleRateWordSRS}
              onClearAllProgress={handleClearAllProgress}
              onPlayAudio={playSpeechText}
              speakingText={genericSpeakingText}
            />
          </div>
        )}

        {currentTab === "practice" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start w-full">
            <PracticeSidebar
              practiceMode={practiceMode}
              language={language}
              onSelectLanguage={setLanguage}
              difficulty={difficulty}
              onSelectDifficulty={setDifficulty}
              count={count}
              onSelectCount={setCount}
              generationMode={generationMode}
              onSelectGenerationMode={setGenerationMode}
              gapFocus={gapFocus}
              onSelectGapFocus={setGapFocus}
              isGenerating={isGenerating}
              onGenerate={handleGenerate}
            />

            {/* Right Column: Active Learning Stage */}
            <section className="lg:col-span-8 space-y-6">
              {/* Practice Mode Selector */}
              <div className="flex flex-wrap bg-slate-100 p-1.5 rounded-2xl border border-slate-200 items-center justify-between gap-2 w-full shadow-inner">
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider pl-3">
                  STUDY MODE
                </span>
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    onClick={() => setPracticeMode("cards")}
                    className={`py-2 px-3 sm:px-4 text-xs font-bold rounded-xl transition-all flex items-center gap-1.5 ${
                      practiceMode === "cards"
                        ? "bg-white text-indigo-900 shadow-sm border border-slate-200 font-extrabold"
                        : "text-slate-500 hover:text-slate-800"
                    }`}
                  >
                    <LayoutGrid className="w-3.5 h-3.5" />
                    Sentence Cards
                  </button>
                  <button
                    type="button"
                    onClick={() => setPracticeMode("gap-fill")}
                    className={`py-2 px-3 sm:px-4 text-xs font-bold rounded-xl transition-all flex items-center gap-1.5 ${
                      practiceMode === "gap-fill"
                        ? "bg-white text-indigo-900 shadow-sm border border-slate-200 font-extrabold"
                        : "text-slate-500 hover:text-slate-800"
                    }`}
                  >
                    <HelpCircle className="w-3.5 h-3.5" />
                    Grammar Gap Fill
                  </button>
                </div>
              </div>

              {/* Error Message */}
              {errorMessage && (
                <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-start gap-3">
                  <AlertCircle className="w-4 h-4 shrink-0 text-rose-600 mt-0.5" />
                  <div>
                    <p className="font-semibold">Generation Error</p>
                    <p className="text-rose-700 mt-1">{errorMessage}</p>
                  </div>
                </div>
              )}

              {/* Offline Curated Notice */}
              {isUsingOfflineBackup && sentences.length > 0 && !isGenerating && (
                <div className="p-3.5 rounded-2xl bg-amber-50/70 border border-amber-200 text-slate-700 text-xs flex items-start gap-3">
                  <Sparkles className="w-4 h-4 shrink-0 text-amber-600 mt-0.5" />
                  <p className="leading-relaxed">
                    Loaded curated offline practice sentences matching{" "}
                    <strong>{lastGeneratedSettings?.difficulty || difficulty}</strong>. Audio,
                    pronunciation practice, and vocabulary saving work normally.
                  </p>
                </div>
              )}

              {isGenerating && <SentenceSkeleton />}

              {!isGenerating && practiceMode === "gap-fill" && (
                <GrammarGapFill
                  sentences={sentences}
                  desiredGapCount={count}
                  gapFocus={gapFocus}
                  isGenerating={isGenerating}
                  onGenerateNext={handleGenerateNext}
                  onPlayAudio={playSpeechText}
                  onStopAudio={stopSpeaking}
                  speakingText={genericSpeakingText}
                />
              )}

              {!isGenerating && practiceMode === "cards" && (
                <>
                  {sentences.length > 0 ? (
                    <div className="space-y-6">
                      <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                        <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider font-sans">
                          {sentences[0]?.mode === "story"
                            ? `Active Study Story (${sentences[0]?.sentenceCount || count} sentences)`
                            : `Active Study Cards (${sentences.length} ${
                                sentences.length === 1 ? "sentence" : "sentences"
                              })`}
                        </h3>
                        <span className="text-[11px] text-slate-400 font-medium font-sans">
                          {sentences[0]?.mode === "story"
                            ? "Connected mini-story"
                            : "Independent cards"}
                        </span>
                      </div>

                      <div className="space-y-5">
                        <AnimatePresence mode="popLayout">
                          {sentences.map((s) => (
                            <SentenceCard
                              key={s.id}
                              sentence={s}
                              isTranslatedRevealed={revealedIds.has(s.id)}
                              onToggleReveal={() => handleToggleReveal(s.id)}
                              onMarkWordLearned={(vocab, isLearned) =>
                                handleMarkWordLearned(s, vocab, isLearned)
                              }
                              learnedWordKeys={learnedWordKeysSet}
                              onMarkSentenceMastered={() => handleToggleSentenceMastered(s.id)}
                              isSentenceMastered={masteredSentenceIds.includes(s.id)}
                              isSpeaking={speakingId === s.id}
                              onPlayAudio={() => playSpeaking(s)}
                              onStopAudio={stopSpeaking}
                            />
                          ))}
                        </AnimatePresence>
                      </div>

                      <div className="flex justify-center pt-2">
                        <button
                          type="button"
                          onClick={handleGenerateNext}
                          disabled={isGenerating}
                          className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs py-3.5 px-8 rounded-full shadow-md hover:shadow-lg transition-all flex items-center gap-2 uppercase tracking-wider disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          <span>Generate Next Batch</span>
                          <ArrowRightLeft className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ) : (
                    !errorMessage && <StartHeroCard onGenerate={handleGenerate} />
                  )}
                </>
              )}
            </section>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 py-5 mt-auto shrink-0">
        <div className="max-w-5xl mx-auto px-6 text-center text-xs text-slate-400 font-medium">
          <p>LinguaScale — German Context Builder &amp; Vocabulary Tracker.</p>
        </div>
      </footer>
    </div>
  );
}
