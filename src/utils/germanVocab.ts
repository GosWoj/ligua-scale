import { GermanGender, VocabularyWord } from "../types";

export interface GenderBadgeMeta {
  gender: GermanGender;
  article: string;
  label: string;
  badgeClass: string;
  dotClass: string;
}

const GENDER_META: Record<GermanGender, GenderBadgeMeta> = {
  der: {
    gender: "der",
    article: "der",
    label: "Masculine",
    badgeClass: "bg-sky-100 text-sky-800 border-sky-200",
    dotClass: "bg-sky-500",
  },
  die: {
    gender: "die",
    article: "die",
    label: "Feminine",
    badgeClass: "bg-rose-100 text-rose-800 border-rose-200",
    dotClass: "bg-rose-500",
  },
  das: {
    gender: "das",
    article: "das",
    label: "Neuter",
    badgeClass: "bg-emerald-100 text-emerald-800 border-emerald-200",
    dotClass: "bg-emerald-500",
  },
  plural: {
    gender: "plural",
    article: "die (pl.)",
    label: "Plural",
    badgeClass: "bg-violet-100 text-violet-800 border-violet-200",
    dotClass: "bg-violet-500",
  },
};

const KNOWN_NOUN_GENDERS: Record<string, GermanGender> = {
  bahnhof: "der",
  wasser: "das",
  buch: "das",
  bruder: "der",
  großeltern: "plural",
  obst: "das",
  gemüse: "das",
  mantel: "der",
  weltreise: "die",
  umweltschutz: "der",
  gesellschaft: "die",
  angelegenheit: "die",
  missverständnisse: "plural",
  vorteile: "plural",
  wandel: "der",
  anpassung: "die",
  grundlage: "die",
  missständen: "plural",
  kaffee: "der",
  brot: "das",
  bäcker: "der",
  schnitzel: "das",
  apfelsaft: "der",
  supermarkt: "der",
  kino: "das",
  tag: "der",
  zeit: "die",
  jahr: "das",
  geld: "das",
  arbeit: "die",
  haus: "das",
  stadt: "die",
  zug: "der",
  auto: "das",
  freund: "der",
  freundin: "die",
  mutter: "die",
  vater: "der",
  kind: "das",
  kinder: "plural",
};

export function normalizeGermanGender(
  rawGender?: string,
  pos?: string,
  word?: string
): GermanGender | undefined {
  if (rawGender) {
    const val = rawGender.trim().toLowerCase();
    if (val === "der" || val === "m" || val === "masc" || val === "masculine") return "der";
    if (val === "die" || val === "f" || val === "fem" || val === "feminine") return "die";
    if (val === "das" || val === "n" || val === "neut" || val === "neuter") return "das";
    if (val === "plural" || val === "pl" || val === "die (pl)") return "plural";
  }

  const isNoun = (pos || "").toLowerCase().includes("noun");
  if (!isNoun || !word) return undefined;

  const trimmed = word.trim();
  const lower = trimmed.toLowerCase();

  if (lower.startsWith("der ")) return "der";
  if (lower.startsWith("das ")) return "das";
  if (lower.startsWith("die ")) return "die";

  const cleanToken = lower.replace(/[.,!?;:"'()]/g, "");
  if (KNOWN_NOUN_GENDERS[cleanToken]) {
    return KNOWN_NOUN_GENDERS[cleanToken];
  }

  // Reliable German suffix heuristics for noun gender
  if (/(ung|heit|keit|schaft|tion|tät|ik)$/.test(cleanToken)) return "die";
  if (/(chen|lein|ment|um)$/.test(cleanToken)) return "das";

  return undefined;
}

export function getGenderBadgeMeta(
  gender?: GermanGender,
  pos?: string,
  word?: string,
  language: "de" | "en" = "de"
): GenderBadgeMeta | null {
  if (language === "en") return null;
  const resolved = normalizeGermanGender(gender, pos, word);
  if (!resolved) return null;
  return GENDER_META[resolved];
}

export function normalizeGermanVocabulary(
  vocabulary: VocabularyWord[],
  language: "de" | "en"
): VocabularyWord[] {
  if (!Array.isArray(vocabulary)) return [];
  if (language !== "de") return vocabulary;

  return vocabulary.map((item) => {
    const resolvedGender = normalizeGermanGender(item.gender, item.pos, item.word);
    const cleanedPlural =
      typeof item.plural === "string" && item.plural.trim().length > 0
        ? item.plural.trim()
        : undefined;

    return {
      ...item,
      ...(resolvedGender ? { gender: resolvedGender } : {}),
      ...(cleanedPlural ? { plural: cleanedPlural } : {}),
    };
  });
}
