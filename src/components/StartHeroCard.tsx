import React from "react";
import { ArrowRightLeft, Languages, Sparkles } from "lucide-react";

interface StartHeroCardProps {
  onGenerate: () => void;
}

export const StartHeroCard: React.FC<StartHeroCardProps> = ({ onGenerate }) => {
  return (
    <div className="bg-gradient-to-br from-slate-900 via-indigo-950 to-indigo-900 text-white rounded-3xl p-8 md:p-10 shadow-md relative overflow-hidden">
      <div className="absolute right-0 bottom-0 opacity-10 pointer-events-none transform translate-x-8 translate-y-8">
        <Languages className="w-56 h-56" />
      </div>
      <div className="relative z-10 space-y-4 max-w-xl">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-white/10 text-indigo-200 text-[10px] font-bold uppercase tracking-wider rounded-full">
          <Sparkles className="w-3.5 h-3.5" />
          Natural Language Practice
        </span>
        <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight font-sans">
          Master German in Real Context.
        </h2>
        <p className="text-slate-300 text-xs sm:text-sm leading-relaxed">
          Pick your CEFR level and format on the left, then generate authentic sentences with native
          audio, pronunciation checks, gap-fill drills, and spaced-repetition vocabulary tracking.
        </p>
        <div className="pt-2">
          <button
            type="button"
            onClick={onGenerate}
            className="bg-white text-indigo-950 hover:bg-indigo-50 font-bold text-xs py-3 px-6 rounded-xl shadow-sm transition-all inline-flex items-center gap-2 uppercase tracking-wider"
          >
            <span>Generate First Sentences</span>
            <ArrowRightLeft className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
