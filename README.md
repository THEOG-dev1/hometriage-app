# HomeTriage — Can't Kill Spencer

A home symptom checker that tells you **how soon to get care**, not what disease you have.
You describe how you feel in plain language; it screens for emergencies first, asks a few
follow-up questions, and returns one of three urgency levels with clear next steps.

## How to run it (with AI, through your Claude subscription)

This is a single file: `index.html`.

1. Open `index.html`, select all, and copy the code.
2. Start a new chat in Claude (phone or desktop).
3. Paste the code and say: **"Put this in an HTML artifact, unchanged."**
4. The artifact opens. The badge reads **"AI reading on"** — it's now using your
   subscription to read symptoms written in plain language. No API key, ever.

Opened as a plain file outside Claude, it still works in **keyword mode** (no AI),
so it never fully breaks.

## The one design decision that matters

It never names a disease. Naming a condition is what turns software into a regulated
medical device and is where symptom checkers do the most harm. This tool decides
**urgency** — self-care, see a clinician soon, or seek urgent care — which is the
safer and more useful problem.

## Safety design (worth knowing)

- An **emergency red-flag screen runs first on every message**. Chest pain, stroke
  signs, breathing trouble, self-harm, and more route straight to "call 911."
- When AI is on, the model **only reads the text and flags emergencies + picks a
  category**. It never sets the urgency score. That stays in plain, readable code.
- Two safety nets in series: the keyword screen **and** the model's emergency flag.
  Either one alone triggers the 911 path.
- If the AI call fails or isn't available, it falls back to keyword mode silently.

## What's in here

- `index.html` — the whole app, one file.
- `sw.js`, `manifest.webmanifest`, `icons/` — let the website version open offline from the Home Screen.
- `packages/emergency-red-flags/` — the emergency check as a small package other developers can use.
- `scripts/sync-app.mjs` — copies that check into `index.html`, so the app stays one file.
- `LICENSE` — the MIT license this project is shared under.

## Status

Working prototype. Covers 14 symptom categories, in English and Spanish. Roadmap: real image analysis for
photos, a vetted medical knowledge base, and session logging to measure accuracy.

## Working on the code

The emergency check lives in `packages/emergency-red-flags/index.js`. After changing it, run:

```sh
node --test packages/emergency-red-flags/test/*.test.js
node scripts/sync-app.mjs
node --test tests/*.test.js
```

Missed phrases are the most useful thing to report. Open an issue with the exact words
that should have triggered the emergency screen, without anyone's personal details.

## Disclaimer

Educational project. Not a diagnosis and not a substitute for a clinician.
In an emergency, call 911.
