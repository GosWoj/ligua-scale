import React, { useState } from "react";
import { Volume2 } from "lucide-react";
import { GERMAN_TENSES } from "../../data/germanReferenceData";

interface GrammarTopicDetailsProps {
  selectedTopic: string;
  onPlayAudio: (text: string, lang: "de" | "en") => void;
  speakingText: string | null;
}

export const GrammarTopicDetails: React.FC<GrammarTopicDetailsProps> = ({
  selectedTopic,
  onPlayAudio,
  speakingText,
}) => {
  const [selectedTenseSub, setSelectedTenseSub] = useState<string>("Präsens");
  const activeTenseData =
    GERMAN_TENSES.find((t) => t.name === selectedTenseSub) || GERMAN_TENSES[0];

  if (selectedTopic === "Tenses") {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div>
            <span className="text-[10px] font-bold text-indigo-600 bg-indigo-50 border border-indigo-100 px-2.5 py-0.5 rounded-full uppercase tracking-wider">
              Topic Breakdown
            </span>
            <h3 className="text-xl font-extrabold text-slate-800 mt-2 font-sans">
              Verb Tenses &amp; Conjugations
            </h3>
          </div>
          <select
            value={selectedTenseSub}
            onChange={(e) => setSelectedTenseSub(e.target.value)}
            aria-label="Select German verb tense"
            className="text-xs bg-white border border-slate-200 rounded-lg p-2 font-semibold text-slate-700 outline-none"
          >
            {GERMAN_TENSES.map((t) => (
              <option key={t.name} value={t.name}>
                {t.name} ({t.englishName})
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5">
          <p className="text-xs font-bold text-slate-400 uppercase tracking-wide">
            Usage &amp; Context
          </p>
          <p className="text-sm text-slate-700 leading-relaxed font-medium">
            {activeTenseData.usage}
          </p>
        </div>

        <div className="bg-indigo-50/50 border border-indigo-100 rounded-xl p-4 space-y-1">
          <p className="text-[10px] font-bold text-indigo-600 uppercase tracking-wider">
            Conjugation Rule
          </p>
          <p className="text-sm font-mono font-extrabold text-indigo-900">
            {activeTenseData.formula}
          </p>
        </div>

        <div className="space-y-3">
          <p className="text-xs font-bold text-slate-400 uppercase tracking-wide">
            Endings &amp; Pronoun Changes
          </p>
          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-100 border-b border-slate-200 text-slate-500 font-bold">
                    <th className="p-3">Pronoun</th>
                    <th className="p-3">Ending Pattern</th>
                    <th className="p-3">Example Conjugation</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {activeTenseData.endingsTable.map((row, idx) => (
                    <tr key={idx} className="hover:bg-slate-50/50">
                      <td className="p-3 font-semibold text-slate-700">{row.pronoun}</td>
                      <td className="p-3 font-mono text-indigo-600 font-bold">{row.ending}</td>
                      <td className="p-3 italic text-slate-600">{row.example}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div className="space-y-3">
          <p className="text-xs font-bold text-slate-400 uppercase tracking-wide">Examples</p>
          <div className="space-y-2">
            {activeTenseData.examples.map((example, idx) => (
              <div
                key={idx}
                className="bg-white border border-slate-200 p-4 rounded-xl flex items-start justify-between gap-4"
              >
                <div>
                  <p className="text-sm font-bold text-slate-800">{example.de}</p>
                  <p className="text-xs text-slate-500 italic mt-0.5">{example.en}</p>
                </div>
                <button
                  type="button"
                  onClick={() => onPlayAudio(example.de, "de")}
                  aria-label={`Listen to example: ${example.de}`}
                  className={`w-8 h-8 rounded-full border flex items-center justify-center shrink-0 transition-all ${
                    speakingText === example.de
                      ? "bg-indigo-600 text-white border-indigo-600"
                      : "text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 border-slate-200"
                  }`}
                >
                  <Volume2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (selectedTopic === "Pronouns") {
    return (
      <div className="space-y-6">
        <div>
          <span className="text-[10px] font-bold text-indigo-600 bg-indigo-50 border border-indigo-100 px-2.5 py-0.5 rounded-full uppercase tracking-wider">
            Topic Breakdown
          </span>
          <h3 className="text-xl font-extrabold text-slate-800 mt-2 font-sans">
            German Pronouns across Cases
          </h3>
          <p className="text-slate-500 text-xs mt-1 leading-relaxed">
            Pronouns in German change based on their role in the sentence: subject (Nominative),
            direct object (Accusative), or indirect object (Dative).
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-100 border-b border-slate-200 text-slate-500 font-bold">
                  <th className="p-3">Subject (Nominativ)</th>
                  <th className="p-3">Direct Obj (Akkusativ)</th>
                  <th className="p-3">Indirect Obj (Dativ)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-[11px]">
                {[
                  ["ich (I)", "mich (me)", "mir (to me)"],
                  ["du (you)", "dich (you)", "dir (to you)"],
                  ["er (he)", "ihn (him)", "ihm (to him)"],
                  ["sie (she)", "sie (her)", "ihr (to her)"],
                  ["es (it)", "es (it)", "ihm (to it)"],
                  ["wir (we)", "uns (us)", "uns (to us)"],
                  ["ihr (you all)", "euch (you all)", "euch (to you all)"],
                  [
                    "sie / Sie (they/you formal)",
                    "sie / Sie (them/you)",
                    "ihnen / Ihnen (to them/you)",
                  ],
                ].map(([nom, akk, dat], i) => (
                  <tr key={i} className={i % 2 === 1 ? "bg-slate-50/40" : ""}>
                    <td className="p-3 font-bold text-slate-700">{nom}</td>
                    <td className="p-3 text-indigo-600 font-bold">{akk}</td>
                    <td className="p-3 text-emerald-600 font-bold">{dat}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="space-y-3">
          <p className="text-xs font-bold text-slate-400 uppercase tracking-wide">
            Pronoun Practice Phrases
          </p>
          <div className="space-y-2">
            {[
              {
                de: "Kannst du mir helfen?",
                en: "Can you help me? (Dative 'mir' is required by 'helfen')",
              },
              {
                de: "Ich liebe dich.",
                en: "I love you. (Accusative 'dich' is direct object of 'lieben')",
              },
            ].map((item) => (
              <div
                key={item.de}
                className="bg-white border border-slate-200 p-4 rounded-xl flex items-start justify-between gap-4"
              >
                <div>
                  <p className="text-sm font-bold text-slate-800">{item.de}</p>
                  <p className="text-xs text-slate-500 italic mt-0.5">{item.en}</p>
                </div>
                <button
                  type="button"
                  onClick={() => onPlayAudio(item.de, "de")}
                  aria-label={`Listen to ${item.de}`}
                  className="w-8 h-8 rounded-full border border-slate-200 flex items-center justify-center text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 shrink-0"
                >
                  <Volume2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (selectedTopic === "Cases") {
    return (
      <div className="space-y-6">
        <div>
          <span className="text-[10px] font-bold text-indigo-600 bg-indigo-50 border border-indigo-100 px-2.5 py-0.5 rounded-full uppercase tracking-wider">
            Topic Breakdown
          </span>
          <h3 className="text-xl font-extrabold text-slate-800 mt-2 font-sans">
            German Grammatical Cases
          </h3>
          <p className="text-slate-500 text-xs mt-1 leading-relaxed">
            German has four cases indicating a noun&apos;s role. Articles (der/die/das/ein) change
            based on Masculine, Feminine, Neuter, or Plural genders.
          </p>
        </div>

        <div className="space-y-2">
          <p className="text-xs font-bold text-slate-700">Definite Articles (The / Der, Die, Das)</p>
          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-100 border-b border-slate-200 text-slate-500 font-bold">
                    <th className="p-3">Case</th>
                    <th className="p-3">Masculine</th>
                    <th className="p-3">Feminine</th>
                    <th className="p-3">Neuter</th>
                    <th className="p-3">Plural</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  <tr>
                    <td className="p-3 font-semibold">Nominative (Subject)</td>
                    <td className="p-3 font-mono text-indigo-600 font-bold">der</td>
                    <td className="p-3 font-mono text-indigo-600 font-bold">die</td>
                    <td className="p-3 font-mono text-indigo-600 font-bold">das</td>
                    <td className="p-3 font-mono text-indigo-600 font-bold">die</td>
                  </tr>
                  <tr className="bg-slate-50/40">
                    <td className="p-3 font-semibold">Accusative (Direct Obj)</td>
                    <td className="p-3 font-mono text-red-600 font-bold">
                      den <span className="text-[9px] text-slate-400 font-normal">(changes!)</span>
                    </td>
                    <td className="p-3 font-mono text-indigo-600 font-bold">die</td>
                    <td className="p-3 font-mono text-indigo-600 font-bold">das</td>
                    <td className="p-3 font-mono text-indigo-600 font-bold">die</td>
                  </tr>
                  <tr>
                    <td className="p-3 font-semibold">Dative (Indirect Obj)</td>
                    <td className="p-3 font-mono text-emerald-600 font-bold">dem</td>
                    <td className="p-3 font-mono text-emerald-600 font-bold">der</td>
                    <td className="p-3 font-mono text-emerald-600 font-bold">dem</td>
                    <td className="p-3 font-mono text-emerald-600 font-bold">den +n</td>
                  </tr>
                  <tr className="bg-slate-50/40">
                    <td className="p-3 font-semibold">Genitive (Possession)</td>
                    <td className="p-3 font-mono text-amber-600 font-bold">des +s</td>
                    <td className="p-3 font-mono text-amber-600 font-bold">der</td>
                    <td className="p-3 font-mono text-amber-600 font-bold">des +s</td>
                    <td className="p-3 font-mono text-amber-600 font-bold">der</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div className="space-y-2">
          <p className="text-xs font-bold text-slate-700">
            Indefinite Articles (A / Ein, Eine, Ein)
          </p>
          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-100 border-b border-slate-200 text-slate-500 font-bold">
                    <th className="p-3">Case</th>
                    <th className="p-3">Masculine</th>
                    <th className="p-3">Feminine</th>
                    <th className="p-3">Neuter</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  <tr>
                    <td className="p-3 font-semibold">Nominative</td>
                    <td className="p-3 font-mono text-slate-700 font-bold">ein</td>
                    <td className="p-3 font-mono text-slate-700 font-bold">eine</td>
                    <td className="p-3 font-mono text-slate-700 font-bold">ein</td>
                  </tr>
                  <tr className="bg-slate-50/40">
                    <td className="p-3 font-semibold">Accusative</td>
                    <td className="p-3 font-mono text-red-600 font-bold">einen</td>
                    <td className="p-3 font-mono text-slate-700 font-bold">eine</td>
                    <td className="p-3 font-mono text-slate-700 font-bold">ein</td>
                  </tr>
                  <tr>
                    <td className="p-3 font-semibold">Dative</td>
                    <td className="p-3 font-mono text-emerald-600 font-bold">einem</td>
                    <td className="p-3 font-mono text-emerald-600 font-bold">einer</td>
                    <td className="p-3 font-mono text-emerald-600 font-bold">einem</td>
                  </tr>
                  <tr className="bg-slate-50/40">
                    <td className="p-3 font-semibold">Genitive</td>
                    <td className="p-3 font-mono text-amber-600 font-bold">eines</td>
                    <td className="p-3 font-mono text-amber-600 font-bold">einer</td>
                    <td className="p-3 font-mono text-amber-600 font-bold">eines</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (selectedTopic === "Negation") {
    return (
      <div className="space-y-6">
        <div>
          <span className="text-[10px] font-bold text-indigo-600 bg-indigo-50 border border-indigo-100 px-2.5 py-0.5 rounded-full uppercase tracking-wider">
            Topic Breakdown
          </span>
          <h3 className="text-xl font-extrabold text-slate-800 mt-2 font-sans">
            Negation: &apos;nicht&apos; vs &apos;kein&apos;
          </h3>
          <p className="text-slate-500 text-xs mt-1 leading-relaxed">
            German uses two main words to express &ldquo;not&rdquo; or &ldquo;no&rdquo;:{" "}
            <span className="font-bold">kein</span> and <span className="font-bold">nicht</span>.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-white border border-slate-200 p-4 rounded-xl space-y-2">
            <h4 className="font-bold text-red-600 text-xs uppercase font-mono">
              Use &apos;kein&apos; to Negate:
            </h4>
            <ul className="text-xs text-slate-600 space-y-1.5 list-disc pl-4 leading-relaxed">
              <li>Nouns with an indefinite article (ein/eine)</li>
              <li>Nouns with no article at all (Plural or mass nouns)</li>
              <li>Declines exactly like ein!</li>
            </ul>
            <div className="bg-slate-50 p-2.5 rounded border border-slate-200 text-[11px] font-medium text-slate-700 italic">
              Ich habe <span className="text-red-600 font-bold">kein</span> Geld. (I have no money.)
            </div>
          </div>

          <div className="bg-white border border-slate-200 p-4 rounded-xl space-y-2">
            <h4 className="font-bold text-blue-600 text-xs uppercase font-mono">
              Use &apos;nicht&apos; to Negate:
            </h4>
            <ul className="text-xs text-slate-600 space-y-1.5 list-disc pl-4 leading-relaxed">
              <li>Verbs, adjectives, adverbs</li>
              <li>Nouns with a definite article (der/die/das)</li>
              <li>Proper nouns or pronouns</li>
            </ul>
            <div className="bg-slate-50 p-2.5 rounded border border-slate-200 text-[11px] font-medium text-slate-700 italic">
              Das Buch ist <span className="text-blue-600 font-bold">nicht</span> teuer. (The book
              is not expensive.)
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (selectedTopic === "SeparableVerbs") {
    return (
      <div className="space-y-6">
        <div>
          <span className="text-[10px] font-bold text-indigo-600 bg-indigo-50 border border-indigo-100 px-2.5 py-0.5 rounded-full uppercase tracking-wider">
            Topic Breakdown
          </span>
          <h3 className="text-xl font-extrabold text-slate-800 mt-2 font-sans">
            Separable Verbs (Trennbare Verben)
          </h3>
          <p className="text-slate-500 text-xs mt-1 leading-relaxed">
            Many German verbs have prefixes that split off from the main verb in present/simple past
            and move to the end of the clause.
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-3">
          <p className="text-xs font-bold text-slate-700">Sentence Structure Formula:</p>
          <div className="bg-slate-50 p-3 rounded font-mono text-xs text-indigo-900 border border-indigo-100 flex flex-wrap gap-2 items-center">
            <span className="bg-indigo-100 px-2 py-0.5 rounded">Subject</span> +
            <span className="bg-emerald-100 px-2 py-0.5 rounded">Conjugated Verb (Stem)</span> +
            <span>Other elements</span> +
            <span className="bg-red-100 px-2 py-0.5 rounded">Prefix (at the end)</span>
          </div>
        </div>

        <div className="space-y-3">
          <p className="text-xs font-bold text-slate-700">Common Separable Prefixes:</p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs font-semibold text-slate-600">
            <div className="bg-white p-2.5 border border-slate-200 rounded-lg text-center">
              <span className="text-indigo-600">ein-</span> (einkaufen)
            </div>
            <div className="bg-white p-2.5 border border-slate-200 rounded-lg text-center">
              <span className="text-indigo-600">an-</span> (anrufen)
            </div>
            <div className="bg-white p-2.5 border border-slate-200 rounded-lg text-center">
              <span className="text-indigo-600">auf-</span> (aufstehen)
            </div>
            <div className="bg-white p-2.5 border border-slate-200 rounded-lg text-center">
              <span className="text-indigo-600">fern-</span> (fernsehen)
            </div>
          </div>
        </div>

        <div className="space-y-3">
          <p className="text-xs font-bold text-slate-400 uppercase tracking-wide">
            Separable Examples
          </p>
          <div className="space-y-2">
            {[
              {
                de: "Ich kaufe jeden Samstag ein.",
                en: "I shop every Saturday. (Verb: einkaufen)",
              },
              {
                de: "Er ruft seine Mutter an.",
                en: "He calls his mother. (Verb: anrufen)",
              },
            ].map((item) => (
              <div
                key={item.de}
                className="bg-white border border-slate-200 p-4 rounded-xl flex items-start justify-between gap-4"
              >
                <div>
                  <p className="text-sm font-bold text-slate-800">{item.de}</p>
                  <p className="text-xs text-slate-500 italic mt-0.5">{item.en}</p>
                </div>
                <button
                  type="button"
                  onClick={() => onPlayAudio(item.de, "de")}
                  aria-label={`Listen to ${item.de}`}
                  className="w-8 h-8 rounded-full border border-slate-200 flex items-center justify-center text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 shrink-0"
                >
                  <Volume2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <span className="text-[10px] font-bold text-indigo-600 bg-indigo-50 border border-indigo-100 px-2.5 py-0.5 rounded-full uppercase tracking-wider">
          Topic Breakdown
        </span>
        <h3 className="text-xl font-extrabold text-slate-800 mt-2 font-sans">
          German Modal Verbs
        </h3>
        <p className="text-slate-500 text-xs mt-1 leading-relaxed">
          Modal verbs describe ability, necessity, or permission. The conjugated modal verb sits at
          Position 2, while the main verb moves to the end as an infinitive.
        </p>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-100 border-b border-slate-200 text-slate-500 font-bold">
                <th className="p-3">Modal Verb</th>
                <th className="p-3">Meaning</th>
                <th className="p-3">1st/3rd Sg (ich/er)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {[
                ["können", "to be able to (can)", "kann"],
                ["müssen", "to have to (must)", "muss"],
                ["wollen", "to want to", "will"],
                ["sollen", "to be supposed to (should)", "soll"],
                ["dürfen", "to be allowed to (may)", "darf"],
                ["mögen / möchten", "to like / would like", "mag / möchte"],
              ].map(([verb, meaning, conj]) => (
                <tr key={verb}>
                  <td className="p-3 font-bold text-indigo-900">{verb}</td>
                  <td className="p-3">{meaning}</td>
                  <td className="p-3 font-mono font-bold text-indigo-600">{conj}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="bg-white border border-slate-200 p-4 rounded-xl flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-bold text-slate-800">
            Ich <span className="text-indigo-600 underline">kann</span> Deutsch{" "}
            <span className="text-indigo-600 underline">sprechen</span>.
          </p>
          <p className="text-xs text-slate-500 italic mt-0.5">
            I can speak German. (Modal verb &apos;kann&apos; sits second, &apos;sprechen&apos; at
            the end)
          </p>
        </div>
        <button
          type="button"
          onClick={() => onPlayAudio("Ich kann Deutsch sprechen.", "de")}
          aria-label="Listen to Ich kann Deutsch sprechen."
          className="w-8 h-8 rounded-full border border-slate-200 flex items-center justify-center text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 shrink-0"
        >
          <Volume2 className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
