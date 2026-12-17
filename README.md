# LinguaScale

Generate natural German and English sentences and cohesive mini-stories tailored to CEFR difficulty levels (A1–C2), featuring noun gender color-coding, grammar-targeted gap-fill drills, native pronunciation, microphone speech checking, and spaced-repetition vocabulary tracking.

## Live Website

Access the live application here:  
**[https://lingua-scale.ai.studio](https://lingua-scale.ai.studio)**

---

## Key Features

- **Cards & Cohesive Story Practice (CEFR A1–C2)**:
  - Generate independent **Sentence Cards** or a connected multi-sentence **Story** tuned to CEFR levels from A1 to C2 (German-first with English translations, plus optional English target mode).
- **Noun Gender Color-Coding & Plurals (`der / die / das`)**:
  - German nouns are tagged with color-coded grammatical gender badges (**der** masculine, **die** feminine, **das** neuter, and **die (pl.)** plural) along with plural forms on both sentence cards and saved vocabulary decks.
- **Grammar-Targeted Multi-Gap Drills**:
  - Practice **1–4 simultaneous inline gaps** across a Story (or 1 gap per card) with a **Gap Focus** selector targeting **Vocabulary**, **Articles & Cases**, or **Verbs & Prefixes**, complete with numbered clues and batch answer checking.
- **Interactive Pronunciation & Speech Check**:
  - Listen to native text-to-speech playback and practice speaking aloud via microphone speech recognition with instant match-score feedback.
- **Vocabulary & Spaced Repetition (SRS)**:
  - Bookmark words from any sentence into your local SRS deck, review **Due** or **All** words with *Hard / Good / Easy* scheduling, and track CEFR progress and streaks.
- **German Grammar Guides (Lexicon)**:
  - Explore interactive structural breakdowns for Verb Tenses, Pronouns, Cases, Negation, Separable Verbs, Modal Verbs, Telling Time (interactive clock), and Numbers.
- **Fast AI Generation & Offline Curated Backup**:
  - Uses server-side `@google/genai` (`gemini-3.5-flash-lite`) with background prefetching and a curated CEFR fallback dataset for uninterrupted practice.

---

## Tech Stack

- **Frontend**: React 19, TypeScript, Vite, Tailwind CSS v4, Lucide Icons, Motion
- **Backend**: Node.js, Express (`server.ts`)
- **AI SDK**: `@google/genai` (server-side Interactions API)
- **Testing**: Vitest

---

## Local Development

1. Install dependencies: `npm install`
2. Configure `GEMINI_API_KEY` in your environment (see `.env.example`)
3. Start the app: `npm run dev`
4. Run unit tests: `npm test`
