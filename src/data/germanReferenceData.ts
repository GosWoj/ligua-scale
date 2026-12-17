export interface TimePreset {
  time: string;
  formal: string;
  informal: string;
  explanation: string;
  hour: number;
  minute: number;
}

export const GRAMMAR_TOPICS = [
  { id: "Tenses", name: "Verb Tenses", description: "Conjugations & changes of endings" },
  { id: "Pronouns", name: "Pronouns", description: "Personal pronouns across cases" },
  { id: "Cases", name: "Grammatical Cases", description: "Nominative, Accusative, Dative, Genitive" },
  { id: "Negation", name: "Negation Sentences", description: "How to use 'nicht' vs 'kein'" },
  { id: "SeparableVerbs", name: "Separable Verbs", description: "Verbs with splitting prefixes" },
  { id: "ModalVerbs", name: "Modal Verbs", description: "können, müssen, wollen, etc." },
  { id: "TellingTime", name: "Telling Time", description: "Formal and informal ways" },
  { id: "Numbers", name: "Numbers", description: "Cardinals, ordinals & declensions" },
] as const;

export const GERMAN_TENSES = [
  {
    name: "Präsens",
    englishName: "Present Tense",
    usage:
      "Used for current actions, general facts, and scheduled future actions. Endings change based on the pronoun stem.",
    formula: "Verb Stem + Endings (-e, -st, -t, -en, -t, -en)",
    endingsTable: [
      { pronoun: "ich", ending: "-e", example: "lerne (I learn)" },
      { pronoun: "du", ending: "-st", example: "lernst (you learn)" },
      { pronoun: "er/sie/es", ending: "-t", example: "lernt (he/she/it learns)" },
      { pronoun: "wir", ending: "-en", example: "lernen (we learn)" },
      { pronoun: "ihr", ending: "-t", example: "lernt (you all learn)" },
      { pronoun: "sie/Sie", ending: "-en", example: "lernen (they/you formal learn)" },
    ],
    examples: [
      { de: "Ich lerne jeden Tag Deutsch.", en: "I learn German every day." },
      { de: "Wir gehen morgen ins Kino.", en: "We are going to the cinema tomorrow." },
    ],
  },
  {
    name: "Perfekt",
    englishName: "Present Perfect Tense",
    usage:
      "The most common past tense in spoken German. Formed with an auxiliary verb (haben/sein) and the past participle (Partizip II).",
    formula: "haben / sein (conjugated in Präsens) + Partizip II (typically ge- + stem + -t/-en)",
    endingsTable: [
      { pronoun: "ich", ending: "habe / bin", example: "habe gelernt / bin gereist" },
      { pronoun: "du", ending: "hast / bist", example: "hast gelernt / bist gereist" },
      { pronoun: "er/sie/es", ending: "hat / ist", example: "hat gelernt / ist gereist" },
      { pronoun: "wir", ending: "haben / sind", example: "haben gelernt / sind gereist" },
      { pronoun: "ihr", ending: "habt / seid", example: "habt gelernt / seid gereist" },
      { pronoun: "sie/Sie", ending: "haben / sind", example: "haben gelernt / sind gereist" },
    ],
    examples: [
      { de: "Ich habe gestern ein Buch gekauft.", en: "I bought a book yesterday." },
      { de: "Er ist am Wochenende nach Berlin gefahren.", en: "He traveled to Berlin at the weekend." },
    ],
  },
  {
    name: "Präteritum",
    englishName: "Simple Past Tense",
    usage:
      "Used in written stories, newspapers, novels, and heavily for modal/auxiliary verbs (haben, sein, können, etc.).",
    formula: "Verb Stem + Past Endings (-te, -test, -te, -ten, -tet, -ten)",
    endingsTable: [
      { pronoun: "ich", ending: "-te", example: "lernte (I learned)" },
      { pronoun: "du", ending: "-test", example: "lerntest (you learned)" },
      { pronoun: "er/sie/es", ending: "-te", example: "lernte (he/she/it learned)" },
      { pronoun: "wir", ending: "-ten", example: "lernten (we learned)" },
      { pronoun: "ihr", ending: "-tet", example: "lerntet (you all learned)" },
      { pronoun: "sie/Sie", ending: "-ten", example: "lernten (they/you formal learned)" },
    ],
    examples: [
      { de: "Als Kind wohnte ich in München.", en: "As a child, I lived in Munich." },
      { de: "Sie hatte letzte Woche keine Zeit.", en: "She had no time last week." },
    ],
  },
  {
    name: "Plusquamperfekt",
    englishName: "Past Perfect Tense",
    usage: "Used to describe action completed prior to another past event.",
    formula: "hatten / waren (conjugated in Präteritum) + Partizip II",
    endingsTable: [
      { pronoun: "ich", ending: "hatte / war", example: "hatte gelernt / war gereist" },
      { pronoun: "du", ending: "hattest / warst", example: "hattest gelernt / warst gereist" },
      { pronoun: "er/sie/es", ending: "hatte / war", example: "hatte gelernt / war gereist" },
      { pronoun: "wir", ending: "hatten / waren", example: "hatten gelernt / waren gereist" },
      { pronoun: "ihr", ending: "hattet / wart", example: "hattet gelernt / wart gereist" },
      { pronoun: "sie/Sie", ending: "hatten / waren", example: "hatten gelernt / waren gereist" },
    ],
    examples: [
      { de: "Nachdem ich gegessen hatte, ging ich schlafen.", en: "After I had eaten, I went to sleep." },
      { de: "Wir waren schon abgefahren, als er anrief.", en: "We had already departed when he called." },
    ],
  },
  {
    name: "Futur I",
    englishName: "Future Tense",
    usage: "Used to talk about future actions, plans, predictions, or promises.",
    formula: "werden (conjugated in Präsens) + Infinitive (placed at the end of the clause)",
    endingsTable: [
      { pronoun: "ich", ending: "werde + Inf.", example: "werde lernen" },
      { pronoun: "du", ending: "wirst + Inf.", example: "wirst lernen" },
      { pronoun: "er/sie/es", ending: "wird + Inf.", example: "wird lernen" },
      { pronoun: "wir", ending: "werden + Inf.", example: "werden lernen" },
      { pronoun: "ihr", ending: "werdet + Inf.", example: "werdet lernen" },
      { pronoun: "sie/Sie", ending: "werden + Inf.", example: "werden lernen" },
    ],
    examples: [
      { de: "Ich werde morgen pünktlich sein.", en: "I will be on time tomorrow." },
      { de: "Das wirst du bald verstehen.", en: "You will understand that soon." },
    ],
  },
  {
    name: "Futur II",
    englishName: "Future Perfect Tense",
    usage: "Expresses a future action that will be completed by a specific timeline.",
    formula: "werden (conjugated) + Partizip II + haben / sein",
    endingsTable: [
      { pronoun: "ich", ending: "werde ... Partizip II + haben", example: "werde gelernt haben" },
      { pronoun: "du", ending: "wirst ... Partizip II + haben", example: "wirst gelernt haben" },
      { pronoun: "er/sie/es", ending: "wird ... Partizip II + haben", example: "wird gelernt haben" },
      { pronoun: "wir", ending: "werden ... Partizip II + haben", example: "werden gelernt haben" },
      { pronoun: "ihr", ending: "werdet ... Partizip II + haben", example: "werdet gelernt haben" },
      { pronoun: "sie/Sie", ending: "werden ... Partizip II + haben", example: "werden gelernt haben" },
    ],
    examples: [
      { de: "Bis morgen werde ich das gemacht haben.", en: "By tomorrow, I will have done that." },
      { de: "Sie wird wohl angekommen sein.", en: "She has probably already arrived by now." },
    ],
  },
];

export const TIME_PRESETS: TimePreset[] = [
  { time: "08:00", formal: "Es ist acht Uhr", informal: "Es ist acht", explanation: "Full hour. Formally state the hour followed by 'Uhr'. Informally, just say the number.", hour: 8, minute: 0 },
  { time: "08:15", formal: "Es ist acht Uhr fünfzehn", informal: "Es ist viertel nach acht", explanation: "Quarter past. Informally, say 'viertel nach' (quarter after) the hour.", hour: 8, minute: 15 },
  { time: "08:30", formal: "Es ist acht Uhr dreißig", informal: "Es ist halb neun", explanation: "Half past. IMPORTANT: In German, 'halb' means 'half-way to' the next hour (halb neun = 8:30)!", hour: 8, minute: 30 },
  { time: "08:45", formal: "Es ist acht Uhr fünfundvierzig", informal: "Es ist viertel vor neun", explanation: "Quarter to. Informally, say 'viertel vor' (quarter to) the upcoming hour.", hour: 8, minute: 45 },
  { time: "08:10", formal: "Es ist acht Uhr zehn", informal: "Es ist zehn nach acht", explanation: "Minutes past. Informally, use 'nach' (after) for minutes past the hour.", hour: 8, minute: 10 },
  { time: "08:50", formal: "Es ist acht Uhr fünfzig", informal: "Es ist zehn vor neun", explanation: "Minutes before. Informally, use 'vor' (before) for minutes remaining to the upcoming hour.", hour: 8, minute: 50 },
];

export function getGermanCardinal(num: number): string {
  if (num === 0) return "null";
  if (num === 1) return "eins";
  const units = ["", "ein", "zwei", "drei", "vier", "fünf", "sechs", "sieben", "acht", "neun"];
  const teens = ["zehn", "elf", "zwölf", "dreizehn", "vierzehn", "fünfzehn", "sechzehn", "siebzehn", "achtzehn", "neunzehn"];
  const tens = ["", "", "zwanzig", "dreißig", "vierzig", "fünfzig", "sechzig", "siebzig", "achtzig", "neunzig"];

  if (num < 10) return units[num];
  if (num < 20) return teens[num - 10];
  if (num < 100) {
    const unit = num % 10;
    const ten = Math.floor(num / 10);
    if (unit === 0) return tens[ten];
    return `${units[unit]}und${tens[ten]}`;
  }
  if (num === 100) return "hundert";
  return String(num);
}

export const CARDINAL_MILESTONES: Array<{ val: number; word: string; str?: string }> = [
  { val: 200, word: "zweihundert" },
  { val: 300, word: "dreihundert" },
  { val: 400, word: "vierhundert" },
  { val: 500, word: "fünfhundert" },
  { val: 600, word: "sechshundert" },
  { val: 700, word: "siebenhundert" },
  { val: 800, word: "achthundert" },
  { val: 900, word: "neunhundert" },
  { val: 1000, word: "tausend" },
  { val: 10000, word: "zehntausend", str: "10.000" },
  { val: 100000, word: "hunderttausend", str: "100.000" },
  { val: 1000000, word: "eine Million", str: "1.000.000" },
];

export const ORDINAL_NUMBERS = [
  { suffix: "1st", word: "erste" },
  { suffix: "2nd", word: "zweite" },
  { suffix: "3rd", word: "dritte" },
  { suffix: "4th", word: "vierte" },
  { suffix: "5th", word: "fünfte" },
  { suffix: "6th", word: "sechste" },
  { suffix: "7th", word: "siebte" },
  { suffix: "8th", word: "achte" },
  { suffix: "9th", word: "neunte" },
  { suffix: "10th", word: "zehnte" },
  { suffix: "11th", word: "elfte" },
  { suffix: "12th", word: "zwölfte" },
  { suffix: "13th", word: "dreizehnte" },
  { suffix: "14th", word: "vierzehnte" },
  { suffix: "15th", word: "fünfzehnte" },
  { suffix: "16th", word: "sechzehnte" },
  { suffix: "17th", word: "siebzehnte" },
  { suffix: "18th", word: "achtzehnte" },
  { suffix: "19th", word: "neunzehnte" },
  { suffix: "20th", word: "zwanzigste" },
  { suffix: "100th", word: "hundertste" },
  { suffix: "1000th", word: "tausendste" },
  { suffix: "10.000th", word: "zehntausendste" },
  { suffix: "100.000th", word: "hunderttausendste" },
  { suffix: "millionth", word: "millionste" },
];
