import React from "react";

export const SentenceSkeleton: React.FC = () => {
  return (
    <div
      aria-busy="true"
      aria-label="Generating sentences"
      className="bg-white border border-slate-200 rounded-3xl shadow-sm p-6 md:p-8 space-y-6 animate-pulse"
    >
      <div className="flex items-center justify-between">
        <div className="flex gap-2">
          <div className="h-5 w-16 bg-slate-200 rounded-full" />
          <div className="h-5 w-20 bg-slate-100 rounded" />
        </div>
        <div className="h-6 w-28 bg-slate-100 rounded-full" />
      </div>
      <div className="space-y-3 py-4 max-w-xl mx-auto">
        <div className="h-6 bg-slate-200 rounded-lg w-11/12 mx-auto" />
        <div className="h-6 bg-slate-200 rounded-lg w-3/4 mx-auto" />
      </div>
      <div className="flex justify-center gap-3">
        <div className="w-12 h-12 rounded-full bg-slate-200" />
        <div className="w-12 h-12 rounded-full bg-slate-200" />
      </div>
      <div className="h-14 bg-slate-100 rounded-xl max-w-xl mx-auto" />
    </div>
  );
};
