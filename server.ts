import express from "express";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";
import { createServer as createViteServer } from "vite";
import { FALLBACK_SENTENCES } from "./serverFallback";
import { cleanAndParseJSON } from "./src/utils/jsonParser";
import { validateGenerateParams } from "./src/utils/apiValidation";
import { GenerationMode, ModelSource } from "./src/types";
import { normalizeGermanVocabulary } from "./src/utils/germanVocab";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini client lazily to avoid crashing on start if API key is missing
let aiClient: GoogleGenAI | null = null;

function getGeminiClient(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error(
        "GEMINI_API_KEY environment variable is required. Please set it in Settings > Secrets."
      );
    }
    aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

const SCENARIO_THEMES = [
  "coffee shop or bakery",
  "public transit and commuting",
  "grocery shopping and cooking",
  "workplace collaboration",
  "weekend travel and nature",
  "meeting friends and making plans",
  "health, pharmacy, or fitness",
  "apartments, neighbors, and home life",
  "culture, books, and weekend hobbies",
  "weather, seasons, and spontaneous errands",
  "restaurants and regional food",
  "technology, study, and personal goals",
];

function pickRandomTheme(): string {
  return SCENARIO_THEMES[Math.floor(Math.random() * SCENARIO_THEMES.length)];
}

function shuffleFallback<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function withTimeout<T>(promise: Promise<T>, ms: number, label: string): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(`${label} timed out after ${ms}ms`)), ms);
    promise
      .then((val) => {
        clearTimeout(timer);
        resolve(val);
      })
      .catch((err) => {
        clearTimeout(timer);
        reject(err);
      });
  });
}

// API endpoint for generating sentences
app.post("/api/generate", async (req, res) => {
  try {
    const validation = validateGenerateParams(req.body);
    if (!validation.valid) {
      return res.status(400).json({ error: validation.error });
    }
    const { count, language, difficulty } = req.body as {
      count: number;
      language: "de" | "en";
      difficulty: "A1" | "A2" | "B1" | "B2" | "C1" | "C2";
      mode?: GenerationMode;
    };
    const mode: GenerationMode = req.body.mode === "story" ? "story" : "cards";

    let rawSentences: any[] = [];
    let usedFallback = false;
    let modelUsed: ModelSource = "gemini-3.5-flash-lite";
    const thinkingLevel = "minimal";

    const targetLangFull = language === "de" ? "German" : "English";
    const oppositeLangFull = language === "de" ? "English" : "German";
    const randomTheme = pickRandomTheme();
    const isStory = mode === "story" && count > 1;

    let prompt = "";
    let systemInstruction = "";

    const cefrGuidelines = `CEFR calibration:
- A1: Simple greetings, basic needs, present tense, high-frequency everyday words.
- A2: Everyday routines, shopping, simple past/Perfekt, straightforward connectors.
- B1: Experiences, plans, giving reasons, travel, opinions with subordinate clauses.
- B2: Nuanced debates, idiomatic phrasing, abstract ideas, varied sentence structures.
- C1: Sophisticated, natural register, precise vocabulary, complex clauses.
- C2: Near-native fluency, rich idiomatic or literary/academic nuance.`;

    if (!isStory) {
      prompt = `Generate exactly ${count} distinct, natural, idiomatic ${targetLangFull} ${
        count === 1 ? "sentence" : "sentences"
      } for language learners at CEFR level ${difficulty}.
Use varied real-world contexts (include inspiration around "${randomTheme}" and other everyday situations).
For each sentence:
1. Match CEFR ${difficulty} grammar and vocabulary naturally (sound like a native speaker, not a textbook robot).
2. Provide an accurate, natural ${oppositeLangFull} translation.
3. Provide a brief English context label (3-6 words).
4. Extract 2-4 key vocabulary words or short phrases copied verbatim from the ${targetLangFull} sentence, with concise ${oppositeLangFull} translations and part of speech.${
        language === "de"
          ? ' For every German noun, include its grammatical article in "gender" ("der", "die", "das", or "plural") and its plural form in "plural" (e.g., "die Bücher" or "— (uncountable)").'
          : ""
      }`;

      systemInstruction = `You are a native-level German and English language tutor.
${cefrGuidelines}
Return a valid JSON array of exactly ${count} item(s). Keep vocabulary entries verbatim substrings of "original" whenever possible so learners can practice gap-fill exercises.`;
    } else {
      const minVocab = Math.max(4, count);
      const maxVocab = Math.max(6, count + 2);
      prompt = `Generate exactly 1 cohesive ${targetLangFull} mini-story/dialogue paragraph containing exactly ${count} connected sentences for CEFR level ${difficulty}, set in a scenario like "${randomTheme}".
Requirements:
1. Fit CEFR ${difficulty} naturally with rich, authentic native phrasing.
2. Connect all ${count} sentences smoothly into a realistic situation.
3. Provide a natural ${oppositeLangFull} translation of the whole paragraph.
4. Provide a brief English situational context label.
5. Extract ${minVocab}-${maxVocab} distinct key vocabulary words or short phrases copied verbatim from the ${targetLangFull} paragraph (spread across the sentences), each with its ${oppositeLangFull} translation and part of speech.${
        language === "de"
          ? ' For every German noun, include its grammatical article in "gender" ("der", "die", "das", or "plural") and its plural form in "plural" (e.g., "die Bücher").'
          : ""
      }`;

      systemInstruction = `You are a native-level German and English language tutor.
${cefrGuidelines}
Return a JSON array containing EXACTLY 1 object representing the entire ${count}-sentence cohesive paragraph. Make sure each extracted vocabulary "word" appears verbatim inside "original".`;
    }

    const responseSchema = {
      type: "array" as const,
      description: isStory
        ? `An array containing exactly 1 object representing a cohesive ${count}-sentence paragraph.`
        : `An array containing exactly ${count} distinct sentence objects.`,
      items: {
        type: "object" as const,
        properties: {
          original: {
            type: "string" as const,
            description: isStory
              ? `A cohesive paragraph of ${count} connected sentences in ${targetLangFull}.`
              : `The generated sentence in ${targetLangFull}.`,
          },
          translation: {
            type: "string" as const,
            description: `Natural translation in ${oppositeLangFull}.`,
          },
          context: {
            type: "string" as const,
            description: "Brief 3-7 word situational context in English.",
          },
          vocabulary: {
            type: "array" as const,
            description: "Key vocabulary items appearing verbatim in the original text.",
            items: {
              type: "object" as const,
              properties: {
                word: {
                  type: "string" as const,
                  description: `Exact word or short phrase from the ${targetLangFull} text.`,
                },
                translation: {
                  type: "string" as const,
                  description: `Concise ${oppositeLangFull} translation.`,
                },
                pos: {
                  type: "string" as const,
                  description: "Part of speech (noun, verb, adjective, phrase, adverb, idiom).",
                },
                gender: {
                  type: "string" as const,
                  enum: ["der", "die", "das", "plural"],
                  description:
                    "For German nouns only: grammatical article ('der' masculine, 'die' feminine, 'das' neuter, 'plural' if inherently plural).",
                },
                plural: {
                  type: "string" as const,
                  description:
                    "For German nouns only: plural form (e.g., 'die Bücher' or '— (uncountable)').",
                },
              },
              required: ["word", "translation", "pos"],
            },
          },
        },
        required: ["original", "translation", "context", "vocabulary"],
      },
    };

    const callGeminiOnce = async () => {
      const ai = getGeminiClient();
      const interaction = await withTimeout(
        ai.interactions.create({
          model: "gemini-3.5-flash-lite",
          input: prompt,
          system_instruction: systemInstruction,
          generation_config: {
            thinking_level: thinkingLevel,
          },
          store: false,
          response_format: {
            type: "text",
            mime_type: "application/json",
            schema: responseSchema,
          },
        }),
        25000,
        "gemini-3.5-flash-lite"
      );

      const text = interaction.output_text;
      if (!text) {
        throw new Error("Empty response received from Gemini 3.5 Flash Lite.");
      }

      const parsed = cleanAndParseJSON(text);
      if (parsed && typeof parsed === "object") {
        return Array.isArray(parsed) ? parsed : [parsed];
      }
      throw new Error("Invalid JSON format received from Gemini 3.5 Flash Lite.");
    };

    try {
      try {
        rawSentences = await callGeminiOnce();
      } catch (firstErr: any) {
        const msg = String(firstErr?.message || firstErr);
        const status = firstErr?.status;
        // Do not retry missing/invalid API key errors
        if (
          msg.includes("GEMINI_API_KEY") ||
          status === 400 ||
          status === 401 ||
          status === 403
        ) {
          throw firstErr;
        }
        // Brief backoff then one transient retry
        await new Promise((r) => setTimeout(r, 350));
        rawSentences = await callGeminiOnce();
      }
      modelUsed = "gemini-3.5-flash-lite";
    } catch (apiError: any) {
      const errMessage = String(apiError?.message || apiError);
      const status = apiError?.status;
      if (
        errMessage.includes("GEMINI_API_KEY") ||
        status === 401 ||
        status === 403
      ) {
        return res.status(status || 500).json({
          error: "Gemini API key is missing or invalid. Please check Settings > Secrets.",
        });
      }

      usedFallback = true;
      modelUsed = "curated-database";

      const candidates =
        FALLBACK_SENTENCES[language]?.[difficulty] || FALLBACK_SENTENCES[language]?.["B1"] || [];
      const shuffled = shuffleFallback(candidates);

      if (isStory) {
        const selected = shuffled.slice(0, count);
        while (selected.length < count && shuffled.length > 0) {
          selected.push(shuffled[selected.length % shuffled.length]);
        }
        const combinedOriginal = selected.map((s) => s.original).join(" ");
        const combinedTranslation = selected.map((s) => s.translation).join(" ");
        const combinedContext = `Curated practice story (${difficulty} level)`;
        const combinedVocabulary = selected.flatMap((s) => s.vocabulary);

        const uniqueVocabMap = new Map<string, { word: string; translation: string; pos: string }>();
        combinedVocabulary.forEach((item) => {
          if (!uniqueVocabMap.has(item.word.toLowerCase())) {
            uniqueVocabMap.set(item.word.toLowerCase(), item);
          }
        });

        rawSentences = [
          {
            original: combinedOriginal,
            translation: combinedTranslation,
            context: combinedContext,
            vocabulary: Array.from(uniqueVocabMap.values()).slice(0, 8),
          },
        ];
      } else {
        const selected: typeof shuffled = [];
        for (let i = 0; i < count && shuffled.length > 0; i++) {
          selected.push(shuffled[i % shuffled.length]);
        }
        rawSentences = selected;
      }
    }

    // Ensure non-empty valid fields & inject unique client-side IDs
    const result = rawSentences
      .filter((s) => s && typeof s.original === "string" && s.original.trim().length > 0)
      .slice(0, isStory ? 1 : count)
      .map((s: any, idx: number) => ({
        id: `${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 11)}`,
        original: s.original.trim(),
        translation: (s.translation || "").trim(),
        language,
        difficulty,
        context: (s.context || `${difficulty} ${targetLangFull} practice`).trim(),
        vocabulary: normalizeGermanVocabulary(
          Array.isArray(s.vocabulary) ? s.vocabulary : [],
          language
        ),
        mode,
        sentenceCount: isStory ? count : 1,
        isFallback: usedFallback,
        modelUsed,
      }));

    return res.json({ sentences: result, fallback: usedFallback, modelUsed, mode });
  } catch (error: any) {
    const errMsg = error?.message || String(error);
    console.error("Sentence generation failed:", errMsg);
    return res.status(500).json({ error: errMsg });
  }
});

// Setup Vite Dev Server / Static File Serving
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
