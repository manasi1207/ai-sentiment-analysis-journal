# Daymark — Sentiment Journal

A rebuilt, responsive, offline-first journal using HTML, CSS and JavaScript. Entries include instant English sentiment analysis, a chronological score trend, search/filter, local persistence, voice transcription, and JSON import/export. No server, framework, or external API key is required.

## Run
```bash
python -m http.server 8080
```
Open http://localhost:8080 in Chrome or Edge. Use a secure or localhost origin for browser voice recognition, grant microphone permission when asked, and type instead if recognition is unavailable. Speech recognition may be processed by your browser vendor; the app itself makes no network requests for sentiment or journal storage.

## NLP engine
The original lexicon-based baseline identifies positive/negative English words, applies a three-token negation scope and intensity modifiers, and normalizes the score. It exposes contributing words in the engine and calculates sentiment labels. This is interpretable rule-based NLP, not a trained language model or mental-health assessment. Sarcasm, multilingual input and context are known limitations.

## Tests
```bash
npm test
```
Uses Node's native test runner; no npm packages are needed. Tests cover classification, negation, intensity, summaries and input validation.

## Privacy
Entries stay in browser localStorage and exported JSON files. Storage is not encrypted; do not use on shared devices for sensitive content. The import validator rejects malformed files and recalculates sentiment. Export and back up your entries before clearing browser data.
