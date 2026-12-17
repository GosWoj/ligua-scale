# Sentence Generator and Translator

Generate random, natural German and English sentences tailored to CEFR difficulty levels, featuring native text-to-speech pronunciation, interactive real-time vocabulary tracking, and smart microphone-based speech verification.

## Live Website

You can access the live version of the application here:
👉 **[https://sentence-generator-and-translator-312996196507.europe-west3.run.app](https://sentence-generator-and-translator-312996196507.europe-west3.run.app)**

---

## Features

- **Cohesive Learning Texts**: 
  - Generate a single targeted sentence or a set of multiple connected sentences working together as a cohesive paragraph/short story.
- **Multiple Languages & Levels**:
  - Learn English and German across all CEFR language levels (A1 to C2).
- **Interactive Audio**:
  - Listen to natural spoken pronunciations of all generated texts.
- **Vocal Pronunciation Checking**:
  - Test your pronunciation directly via your microphone, using Google Chrome's built-in speech recognition with automatic score feedback.
- **Interactive Vocabulary**:
  - Highlight and study key extracted vocabulary, tracking definitions and parts of speech.
- **Robust Model Fallbacks**:
  - Uses state-of-the-art server-side Gemini generation with secondary backup models and local curated datasets in case of network disruptions.

---

## Tech Stack

- **Frontend**: React, Vite, Tailwind CSS, Lucide Icons, Framer Motion (for smooth layouts)
- **Backend**: Node.js, Express (custom full-stack layout)
- **AI Core**: @google/genai SDK
