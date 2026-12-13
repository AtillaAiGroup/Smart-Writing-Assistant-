# Architecture — Nevisa AI

Client-only React 19 + TypeScript + Vite 6 app; no backend. The Gemini API key is injected
at build/dev time via `vite.config.ts` (`GEMINI_API_KEY` → `process.env.API_KEY`), which suits
local/personal use; for public deployment, proxy model calls through a server so the key
never ships to browsers.

## Modules
- `App.tsx` — editor UI, fa/en language modes, analysis/suggestion state (`AppState`).
- `services/geminiService.ts` — all Gemini 2.5 Flash calls behind typed functions:
  correction (grammar/spelling/style + explanations), sentence completion, tone suggestions.
- `types.ts` — `Language`, `Correction`, `TextSuggestion`, `AppState` contracts.
- `components/Icons.tsx` — icon set.

## Data flow
Text + language → service prompt → structured JSON (`Correction[]` / `TextSuggestion[]`) →
reviewed and applied in the editor. No server-side copy of user text is kept by the app.

## Design principle
Explained corrections: every fix carries a reason and a category, so Nevisa teaches
Persian/English writing instead of silently rewriting it.
