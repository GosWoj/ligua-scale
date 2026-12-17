import React, { useState } from "react";
import { GraduationCap, ChevronRight, ArrowLeft } from "lucide-react";
import { GRAMMAR_TOPICS } from "../data/germanReferenceData";
import { GrammarTopicDetails } from "./grammar/GrammarTopicDetails";
import { TellingTimeWidget } from "./grammar/TellingTimeWidget";
import { NumbersReference } from "./grammar/NumbersReference";

interface GrammarReferenceProps {
  onBackToPractice: () => void;
  onPlayAudio: (text: string, lang: "de" | "en") => void;
  speakingText: string | null;
}

export const GrammarReference: React.FC<GrammarReferenceProps> = ({
  onBackToPractice,
  onPlayAudio,
  speakingText,
}) => {
  const [selectedTopic, setSelectedTopic] = useState<string>("Tenses");

  return (
    <div
      className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden flex flex-col"
      id="grammar-lexicon-page"
    >
      {/* Upper header controls */}
      <div className="bg-slate-900 text-white p-6 md:p-8 flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-slate-800 shrink-0">
        <div className="space-y-1">
          <button
            type="button"
            onClick={onBackToPractice}
            className="text-xs font-bold text-indigo-300 hover:text-indigo-200 flex items-center gap-1 mb-2 transition-all"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Practice
          </button>
          <h2 className="text-xl md:text-2xl font-extrabold tracking-tight font-sans">
            German Grammar Guides
          </h2>
          <p className="text-slate-400 text-xs">
            Structural German grammar breakdowns and interactive references with native pronunciation.
          </p>
        </div>

        <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-800 border border-slate-700 text-xs font-bold text-indigo-200 self-start md:self-center">
          <GraduationCap className="w-4 h-4 text-indigo-400" />
          8 Core Topics
        </div>
      </div>

      {/* Primary body section */}
      <div className="p-6 md:p-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left Side Column: Topic list */}
          <div className="lg:col-span-4 space-y-2">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">
              Core German Topics
            </h3>
            <div className="flex flex-col gap-1.5">
              {GRAMMAR_TOPICS.map((topic) => (
                <button
                  key={topic.id}
                  type="button"
                  onClick={() => setSelectedTopic(topic.id)}
                  className={`w-full flex items-center justify-between p-3.5 rounded-xl border text-left transition-all ${
                    selectedTopic === topic.id
                      ? "border-2 border-indigo-600 bg-indigo-50/50 text-indigo-900 font-bold"
                      : "border-slate-200 hover:border-slate-300 text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  <div>
                    <p className="text-xs font-bold font-sans">{topic.name}</p>
                    <p className="text-[10px] text-slate-400 font-medium">{topic.description}</p>
                  </div>
                  <ChevronRight
                    className={`w-4 h-4 ${
                      selectedTopic === topic.id ? "text-indigo-600" : "text-slate-300"
                    }`}
                  />
                </button>
              ))}
            </div>
          </div>

          {/* Right Side Column: Detailed topic deep dive */}
          <div className="lg:col-span-8 bg-slate-50 border border-slate-200 rounded-2xl p-6 md:p-8 space-y-6">
            {selectedTopic === "TellingTime" ? (
              <TellingTimeWidget onPlayAudio={onPlayAudio} />
            ) : selectedTopic === "Numbers" ? (
              <NumbersReference onPlayAudio={onPlayAudio} />
            ) : (
              <GrammarTopicDetails
                selectedTopic={selectedTopic}
                onPlayAudio={onPlayAudio}
                speakingText={speakingText}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
