import React from "react";
import { ArrowRightLeft, FileText, Layers, RefreshCw } from "lucide-react";
import { GapFocus, GenerationMode } from "../types";

interface PracticeSidebarProps {
  practiceMode: "cards" | "gap-fill";
  language: "de" | "en";
  onSelectLanguage: (lang: "de" | "en") => void;
  difficulty: "A1" | "A2" | "B1" | "B2" | "C1" | "C2";
  onSelectDifficulty: (lvl: "A1" | "A2" | "B1" | "B2" | "C1" | "C2") => void;
  count: number;
  onSelectCount: (num: number) => void;
  generationMode: GenerationMode;
  onSelectGenerationMode: (mode: GenerationMode) => void;
  gapFocus: GapFocus;
  onSelectGapFocus: (focus: GapFocus) => void;
  isGenerating: boolean;
  onGenerate: () => void;
}

export const PracticeSidebar: React.FC<PracticeSidebarProps> = ({
  practiceMode,
  language,
  onSelectLanguage,
  difficulty,
  onSelectDifficulty,
  count,
  onSelectCount,
  generationMode,
  onSelectGenerationMode,
  gapFocus,
  onSelectGapFocus,
  isGenerating,
  onGenerate,
}) => {
  const isGapCountDisabled = practiceMode === "gap-fill" && generationMode === "cards";

  return (
    <aside className="lg:col-span-4 bg-white border border-slate-200 rounded-2xl shadow-sm p-6 flex flex-col space-y-5">
      <h2 className="text-xs font-bold text-slate-400 uppercase tracking-wider border-b border-slate-100 pb-3">
        {practiceMode === "gap-fill" ? "Gap Fill Settings" : "Practice Settings"}
      </h2>

      {/* Learning Language Switcher */}
      <div className="space-y-2">
        <label className="text-xs font-semibold text-slate-700 block">Learning Language</label>
        <div className="flex bg-slate-50 p-1 rounded-xl border border-slate-200">
          <button
            type="button"
            onClick={() => onSelectLanguage("de")}
            className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${
              language === "de"
                ? "bg-white shadow-sm text-slate-800"
                : "text-slate-400 hover:text-slate-600"
            }`}
          >
            German
          </button>
          <button
            type="button"
            onClick={() => onSelectLanguage("en")}
            className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${
              language === "en"
                ? "bg-white shadow-sm text-slate-800"
                : "text-slate-400 hover:text-slate-600"
            }`}
          >
            English
          </button>
        </div>
      </div>

      {/* Difficulty Level Grid */}
      <div className="space-y-2">
        <label className="text-xs font-semibold text-slate-700 block">
          CEFR Difficulty Level
        </label>
        <div className="grid grid-cols-3 gap-2">
          {(["A1", "A2", "B1", "B2", "C1", "C2"] as const).map((lvl) => (
            <button
              key={lvl}
              type="button"
              onClick={() => onSelectDifficulty(lvl)}
              className={`py-2 text-xs font-bold rounded-lg border transition-all ${
                difficulty === lvl
                  ? "border-2 border-indigo-600 bg-indigo-50 text-indigo-700"
                  : "border-slate-200 text-slate-600 hover:border-slate-300"
              }`}
            >
              {lvl}
            </button>
          ))}
        </div>
      </div>

      {/* Format Toggle: Individual Cards vs Cohesive Story */}
      <div className="space-y-2">
        <label className="text-xs font-semibold text-slate-700 block">Sentence Format</label>
        <div className="flex bg-slate-50 p-1 rounded-xl border border-slate-200">
          <button
            type="button"
            onClick={() => onSelectGenerationMode("cards")}
            className={`flex-1 py-2 px-2 text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-1.5 ${
              generationMode === "cards"
                ? "bg-white shadow-sm text-slate-800"
                : "text-slate-400 hover:text-slate-600"
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            Cards
          </button>
          <button
            type="button"
            onClick={() => onSelectGenerationMode("story")}
            className={`flex-1 py-2 px-2 text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-1.5 ${
              generationMode === "story"
                ? "bg-white shadow-sm text-slate-800"
                : "text-slate-400 hover:text-slate-600"
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            Story
          </button>
        </div>
        <p className="text-[11px] text-slate-400 leading-snug">
          {generationMode === "cards"
            ? "Generates independent sentences, each with its own vocabulary and audio."
            : "Connects sentences into one realistic mini-story or dialogue."}
        </p>
      </div>

      {/* Session Length / Gaps Count */}
      <div className="space-y-2">
        <label
          className={`text-xs font-semibold block ${
            isGapCountDisabled ? "text-slate-400" : "text-slate-700"
          }`}
        >
          {practiceMode === "gap-fill"
            ? isGapCountDisabled
              ? "Gaps per Card (Fixed at 1)"
              : "Gaps in Story (1–4)"
            : generationMode === "story"
            ? "Story Length (Sentences)"
            : "Session Length (Sentences)"}
        </label>
        <div
          className="grid grid-cols-4 gap-2"
          aria-disabled={isGapCountDisabled}
        >
          {[1, 2, 3, 4].map((num) => {
            const isActive = isGapCountDisabled ? num === 1 : count === num;
            return (
              <button
                key={num}
                type="button"
                disabled={isGapCountDisabled}
                onClick={() => onSelectCount(num)}
                className={`py-2 text-xs font-bold rounded-lg border transition-all ${
                  isGapCountDisabled
                    ? isActive
                      ? "border-slate-300 bg-slate-100 text-slate-500 cursor-not-allowed opacity-70"
                      : "border-slate-200 bg-slate-50 text-slate-300 cursor-not-allowed opacity-60"
                    : isActive
                    ? "border-2 border-indigo-600 bg-indigo-50 text-indigo-700"
                    : "border-slate-200 text-slate-600 hover:border-slate-300"
                }`}
              >
                {num}
              </button>
            );
          })}
        </div>
        {isGapCountDisabled && (
          <p className="text-[11px] text-slate-400 leading-snug">
            Each card has 1 gap. Switch to <strong>Story</strong> format to place 1–4 gaps across one connected text.
          </p>
        )}
      </div>

      {/* Grammar-Targeted Gap Focus (Gap Fill mode only) */}
      {practiceMode === "gap-fill" && (
        <div className="space-y-2">
          <label className="text-xs font-semibold text-slate-700 block">
            Gap Drill Focus
          </label>
          <div className="grid grid-cols-1 gap-1.5">
            {(
              [
                {
                  id: "vocabulary" as const,
                  title: "Vocabulary",
                  desc: "Key nouns, adjectives, and expressions",
                },
                {
                  id: "articles" as const,
                  title: "Articles & Cases",
                  desc: "der / die / das / den / dem & ein / kein",
                },
                {
                  id: "verbs" as const,
                  title: "Verbs & Prefixes",
                  desc: "Conjugated verbs, modals & split prefixes",
                },
              ]
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => onSelectGapFocus(opt.id)}
                className={`text-left px-3 py-2 rounded-xl border transition-all ${
                  gapFocus === opt.id
                    ? "border-2 border-indigo-600 bg-indigo-50/70 text-indigo-900"
                    : "border-slate-200 hover:border-slate-300 text-slate-700"
                }`}
              >
                <p className="text-xs font-bold leading-tight">{opt.title}</p>
                <p className="text-[10px] text-slate-500 mt-0.5">{opt.desc}</p>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Main Action Trigger */}
      <button
        type="button"
        onClick={onGenerate}
        disabled={isGenerating}
        className="w-full bg-slate-900 text-white py-3.5 rounded-xl font-bold text-xs flex items-center justify-center gap-2 hover:bg-slate-800 transition-all disabled:bg-slate-300 disabled:text-slate-500 disabled:cursor-not-allowed uppercase tracking-wider"
      >
        {isGenerating ? (
          <>
            <RefreshCw className="w-4 h-4 animate-spin" />
            Generating...
          </>
        ) : (
          <>
            <span>Load New Sentences</span>
            <ArrowRightLeft className="w-4 h-4" />
          </>
        )}
      </button>
    </aside>
  );
};
