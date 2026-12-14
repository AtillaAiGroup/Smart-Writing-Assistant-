<div align="center">

# ✍️ Nevisa AI — نویسا

### Smart Writing Assistant | دستیار هوشمند نوشتن

**Grammar correction, spelling, sentence completion, and tone adjustment —
optimized for Persian, fluent in English.**

[![React](https://img.shields.io/badge/React-19-61dafb?logo=react&logoColor=black)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178c6?logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Vite](https://img.shields.io/badge/Vite-6-646cff?logo=vite&logoColor=white)](https://vite.dev)
[![Gemini](https://img.shields.io/badge/Google_Gemini-2.5_Flash-4285f4?logo=google&logoColor=white)](https://ai.google.dev)
[![License](https://img.shields.io/badge/License-MIT-green)](LICENSE)
[![AtillAI](https://img.shields.io/badge/By-AtillAI-orange)](https://atillai.ir)

[Features](#features) · [How it works](#how-it-works) · [Quickstart](#quickstart) ·
[Architecture](docs/architecture.md) · [Roadmap](docs/roadmap.md) · [Contributing](CONTRIBUTING.md)

**دستیار هوشمند نوشتن فارسی و انگلیسی** — متن‌های دقیق‌تر، روان‌تر و حرفه‌ای‌تر، با تمرکز ویژه بر ساختار زبان فارسی.

</div>

![Nevisa AI overview — Persian-first explained corrections and tone suggestions](docs/assets/overview.svg)

![Nevisa architecture — typed corrections and suggestions from one service layer](docs/assets/architecture.svg)

## Why Nevisa

Most writing assistants treat Persian as an afterthought: broken ZWNJ handling, wrong verb
agreement suggestions, no sense of formal vs. colloquial register. Nevisa is built the other
way around — **Persian-first, English-fluent** — using Google Gemini 2.5 Flash with prompts and
typed result structures designed for both languages.

Every correction comes back **explained**, not just replaced: what was wrong, what to write
instead, and whether it was grammar, spelling, or style — so the tool teaches while it edits.

## Features

- ✍️ **Grammar & spelling correction** — Persian and English, with per-issue explanations
  (`Correction`: original → suggestion + explanation + type).
- 💡 **Smart sentence completion** — context-aware continuations while you write.
- 🎭 **Tone adjustment** — rewrite suggestions in **formal**, **casual**, or **creative** tone
  (`TextSuggestion`), for everything from academic abstracts to social captions.
- 🌍 **Bilingual by design** — first-class `fa` / `en` language modes, RTL-aware editing.
- ⚡ **Fast** — Gemini 2.5 Flash for low-latency analysis; React 19 + Vite 6 front end,
  no backend to deploy.
- 🔐 **Privacy-conscious** — text is sent only to the model API for analysis; the app keeps
  no server-side copy of your writing.

## Use cases

- 🎓 Academic writing — abstracts, theses, and papers in Persian or English
- 💼 Professional email and documents that must read flawlessly
- 📱 Social-media captions in the right register
- 📰 Content creation and everyday writing assistance

## How it works

```mermaid
flowchart LR
    A[Writer types<br/>fa / en editor] --> B{Action}
    B -->|Analyze| C[Gemini 2.5 Flash<br/>correction prompt]
    B -->|Suggest| D[Gemini 2.5 Flash<br/>completion + tone prompt]
    C --> E[Typed corrections<br/>grammar · spelling · style<br/>+ explanations]
    D --> F[Tone suggestions<br/>formal · casual · creative]
    E --> G[Review & apply<br/>in the editor]
    F --> G
```

The service layer (`services/geminiService.ts`) isolates all model calls behind typed
interfaces (`types.ts`), so swapping the model or adding a provider touches one file.

## Quickstart

Prerequisites: Node.js 20+ and a [Google AI Studio](https://aistudio.google.com) API key.

```bash
git clone https://github.com/AtillaAiGroup/Smart-Writing-Assistant-.git
cd Smart-Writing-Assistant-
npm install
echo "GEMINI_API_KEY=your_key_here" > .env.local
npm run dev        # http://localhost:3000
```

```bash
npm run build      # production build (dist/)
npm run preview    # preview the build
```

## Project structure

```
├── App.tsx                 # editor UI, language modes, analysis state
├── components/
│   └── Icons.tsx           # icon set
├── services/
│   └── geminiService.ts    # Gemini 2.5 Flash: correct · complete · re-tone
├── types.ts                # Language · Correction · TextSuggestion · AppState
├── index.tsx / index.html  # Vite entry
└── vite.config.ts          # dev server + API-key injection
```

## Roadmap

- ZWNJ (نیم‌فاصله) and Persian orthography rule layer on top of model suggestions
- Document mode: long-form editing with tracked changes and export (DOCX/Markdown)
- Browser extension + smart-keyboard integration
- Offline rule-based checks for instant feedback before the model pass
- More languages with the same explained-correction format

Full plan: [docs/roadmap.md](docs/roadmap.md) · Design notes: [docs/architecture.md](docs/architecture.md).

## Contributing

Persian linguists and developers especially welcome — correction-quality examples are gold.
See [CONTRIBUTING.md](CONTRIBUTING.md).

## License

[MIT](LICENSE) © AtillAI.

---

Built by **[AtillAI](https://atillai.ir)** — production Persian AI: chatbots, Document AI, NLP.
More open source: [github.com/AtillaAiGroup](https://github.com/AtillaAiGroup).
