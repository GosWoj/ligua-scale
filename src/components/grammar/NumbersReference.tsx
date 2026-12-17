import React, { useMemo } from "react";
import {
  CARDINAL_MILESTONES,
  ORDINAL_NUMBERS,
  getGermanCardinal,
} from "../../data/germanReferenceData";

interface NumbersReferenceProps {
  onPlayAudio: (text: string, lang: "de" | "en") => void;
}

export const NumbersReference: React.FC<NumbersReferenceProps> = ({ onPlayAudio }) => {
  const cardinalList = useMemo(() => {
    const list: Array<{ val: number; word: string; str?: string }> = [];
    for (let i = 0; i <= 100; i++) {
      list.push({ val: i, word: getGermanCardinal(i) });
    }
    return [...list, ...CARDINAL_MILESTONES];
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <span className="text-[10px] font-bold text-indigo-600 bg-indigo-50 border border-indigo-100 px-2.5 py-0.5 rounded-full uppercase tracking-wider">
          Topic Breakdown
        </span>
        <h3 className="text-xl font-extrabold text-slate-800 mt-2 font-sans">Numbers (Zahlen)</h3>
        <p className="text-slate-500 text-xs mt-1 leading-relaxed">
          From 21-99, German speaks units before tens joined by &apos;und&apos;. Click any card to
          hear pronunciation.
        </p>
      </div>

      <div className="space-y-4">
        <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wide border-b pb-1">
          1. Cardinal Numbers (0-100 &amp; Beyond)
        </h4>
        <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-4 shadow-sm">
          <p className="text-[11px] text-slate-500 font-medium leading-relaxed">
            <strong>Rule:</strong> 13-19 add <em>-zehn</em>. Tens 20-90 add <em>-zig</em> (except
            dreißig). Compound numbers (21-99) are <em>[units] + und + [tens]</em>.
          </p>
          <div className="h-64 overflow-y-auto pr-1 grid grid-cols-2 sm:grid-cols-4 gap-2">
            {cardinalList.map((n, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => onPlayAudio(n.word, "de")}
                aria-label={`Listen to number ${n.word}`}
                className="p-2 border border-slate-200 hover:border-indigo-200 hover:bg-indigo-50/30 rounded-lg text-left transition-all bg-slate-50/50 flex flex-col"
              >
                <span className="text-xs font-mono font-bold text-indigo-600">
                  {n.str || n.val}
                </span>
                <span className="text-[11px] font-bold text-slate-700 font-sans truncate">
                  {n.word}
                </span>
              </button>
            ))}
          </div>
        </div>

        <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wide border-b pb-1 pt-2">
          2. Ordinal Numbers (Positions / Dates)
        </h4>
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
          <p className="text-[11px] text-slate-500 font-medium leading-relaxed mb-3">
            <strong>Rule:</strong> Add <strong>-te</strong> to 1-19 and <strong>-ste</strong> to
            20+. Note exceptions: 1st (erste), 3rd (dritte), 7th (siebte).
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 h-48 overflow-y-auto pr-1">
            {ORDINAL_NUMBERS.map((o, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => onPlayAudio(o.word, "de")}
                aria-label={`Listen to ordinal ${o.word}`}
                className="p-2 border border-slate-200 hover:border-emerald-200 hover:bg-emerald-50/30 rounded-lg text-left transition-all bg-slate-50/50 flex flex-col"
              >
                <span className="text-xs font-mono font-bold text-emerald-600">{o.suffix}</span>
                <span className="text-[11px] font-bold text-slate-700 font-sans truncate">
                  {o.word}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
