import React, { useState } from "react";
import { Volume2 } from "lucide-react";
import { TIME_PRESETS } from "../../data/germanReferenceData";

interface TellingTimeWidgetProps {
  onPlayAudio: (text: string, lang: "de" | "en") => void;
}

export const TellingTimeWidget: React.FC<TellingTimeWidgetProps> = ({ onPlayAudio }) => {
  const [selectedTimePreset, setSelectedTimePreset] = useState(TIME_PRESETS[0]);

  return (
    <div className="space-y-6">
      <div>
        <span className="text-[10px] font-bold text-indigo-600 bg-indigo-50 border border-indigo-100 px-2.5 py-0.5 rounded-full uppercase tracking-wider">
          Interactive Tool
        </span>
        <h3 className="text-xl font-extrabold text-slate-800 mt-2 font-sans">
          Telling Time (Uhrzeit)
        </h3>
        <p className="text-slate-500 text-xs mt-1 leading-relaxed">
          German tells time formally using a 24-hour format and informally with relative expressions.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 bg-slate-100/60 p-5 rounded-2xl border border-slate-200">
        <div className="md:col-span-4 flex flex-col items-center justify-center bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
          <div className="relative w-32 h-32">
            <svg viewBox="0 0 100 100" className="w-full h-full">
              <circle cx="50" cy="50" r="45" stroke="#1E293B" strokeWidth="3" fill="#F8FAFC" />
              {[...Array(12)].map((_, i) => {
                const angle = (i * 30 * Math.PI) / 180;
                const x1 = 50 + 38 * Math.sin(angle);
                const y1 = 50 - 38 * Math.cos(angle);
                const x2 = 50 + 42 * Math.sin(angle);
                const y2 = 50 - 42 * Math.cos(angle);
                return (
                  <line
                    key={i}
                    x1={x1}
                    y1={y1}
                    x2={x2}
                    y2={y2}
                    stroke="#1E293B"
                    strokeWidth={i % 3 === 0 ? "2" : "1"}
                  />
                );
              })}
              <line
                x1="50"
                y1="50"
                x2={
                  50 +
                  20 *
                    Math.sin(
                      (((selectedTimePreset.hour % 12) * 30 + selectedTimePreset.minute * 0.5) *
                        Math.PI) /
                        180
                    )
                }
                y2={
                  50 -
                  20 *
                    Math.cos(
                      (((selectedTimePreset.hour % 12) * 30 + selectedTimePreset.minute * 0.5) *
                        Math.PI) /
                        180
                    )
                }
                stroke="#4F46E5"
                strokeWidth="3.5"
                strokeLinecap="round"
              />
              <line
                x1="50"
                y1="50"
                x2={50 + 30 * Math.sin((selectedTimePreset.minute * 6 * Math.PI) / 180)}
                y2={50 - 30 * Math.cos((selectedTimePreset.minute * 6 * Math.PI) / 180)}
                stroke="#0D9488"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
              <circle cx="50" cy="50" r="3" fill="#1E293B" />
            </svg>
          </div>
          <span className="text-sm font-extrabold font-mono text-indigo-600 mt-3 bg-indigo-50 border border-indigo-100 px-3 py-1 rounded shadow-sm">
            {selectedTimePreset.time} Uhr
          </span>
        </div>

        <div className="md:col-span-8 flex flex-col justify-between space-y-4">
          <div className="space-y-2">
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wide">
              Interactive Presets
            </h4>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {TIME_PRESETS.map((p) => (
                <button
                  key={p.time}
                  type="button"
                  onClick={() => setSelectedTimePreset(p)}
                  className={`py-1.5 px-2.5 rounded-lg border text-left text-[11px] font-bold transition-all ${
                    selectedTimePreset.time === p.time
                      ? "bg-indigo-600 border-indigo-600 text-white"
                      : "bg-white hover:bg-slate-50 border-slate-200 text-slate-700"
                  }`}
                >
                  {p.time} ({p.informal.replace("Es ist ", "")})
                </button>
              ))}
            </div>
          </div>

          <div className="bg-white p-4 rounded-xl border border-slate-200 space-y-2">
            <div className="flex items-center justify-between">
              <h5 className="text-[11px] font-bold text-slate-400 uppercase tracking-wide">
                Translations
              </h5>
              <button
                type="button"
                onClick={() => onPlayAudio(selectedTimePreset.informal, "de")}
                className="text-indigo-600 hover:text-indigo-500 font-bold text-[10px] flex items-center gap-1 bg-indigo-50 px-2 py-0.5 rounded border border-indigo-100"
              >
                <Volume2 className="w-3.5 h-3.5" /> Listen Spoken
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs leading-normal">
              <p className="bg-indigo-50/40 p-2 rounded-lg border border-indigo-100">
                <span className="font-bold text-indigo-700 block text-[10px] uppercase">
                  Formal / Official:
                </span>
                <span className="font-semibold text-slate-800">{selectedTimePreset.formal}</span>
              </p>
              <p className="bg-emerald-50/40 p-2 rounded-lg border border-emerald-100">
                <span className="font-bold text-emerald-700 block text-[10px] uppercase">
                  Informal / Spoken:
                </span>
                <span className="font-semibold text-slate-800">{selectedTimePreset.informal}</span>
              </p>
            </div>
            <p className="text-[10px] text-slate-500 font-medium leading-relaxed bg-slate-50 p-2 rounded-lg border border-slate-200">
              <strong>Note:</strong> {selectedTimePreset.explanation}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
