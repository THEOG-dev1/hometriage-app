# HomeTriage — Can't Kill Spencer

A home symptom checker that tells you **how soon to get care**, not what disease you have.
You describe how you feel in plain language; it screens for emergencies first, asks a few
follow-up questions, and returns one of three urgency levels with clear next steps. In an
emergency, it shows a button to call 911.

**[Open the app](https://theog-dev1.github.io/hometriage-app/)** ·
[Send feedback](https://github.com/THEOG-dev1/hometriage-app/issues/new/choose) ·
[Find a first task](https://github.com/THEOG-dev1/hometriage-app/labels/good%20first%20issue) ·
[Use the emergency check in your own app](packages/emergency-red-flags)

It's free, with no ads or accounts, and the website doesn't save or send what you type. It works in English, Spanish and
French, can read aloud, and asks different questions for babies, children, older adults and pregnancy.

![Three phone screens: a follow-up question, a self-care result, and the 911 screen](docs/screenshots.png)

## Try it

Open **[theog-dev1.github.io/hometriage-app](https://theog-dev1.github.io/hometriage-app/)** on your
phone. In Safari, tap Share, then Add to Home Screen, and it also works offline. The website uses
keyword matching, without AI.

The questions follow published US health guidance, and [each one lists its source](docs/medical-sources.md).
No clinician has reviewed them.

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

It never tells someone which disease they have. Naming a condition is what turns software into a regulated
medical device and is where symptom checkers do the most harm. This tool decides
**urgency** — self-care, see a doctor or nurse soon, or seek urgent care — which is the
safer and more useful problem.

## Safety design (worth knowing)

- An **emergency red-flag screen runs first on every message**. Chest pain, stroke
  signs, breathing trouble, self-harm, and more route straight to "call 911."
- When AI is on, the model **only reads the text and flags emergencies + picks a
  category**. It never sets the urgency score. That stays in plain, readable code.
- Two safety nets in series: the keyword screen **and** the model's emergency flag.
  Either one alone triggers the 911 path.
- The website can't send what people type to a server: its own rules make the browser block that. Only a button
  someone taps, such as texting a contact, shares anything. A test checks the block.
- If the AI call fails or isn't available, it falls back to keyword mode silently.

## What's in here

- `index.html` — the whole app, one file.
- `sw.js`, `manifest.webmanifest`, `icons/` — let the website version open offline from the Home Screen.
- `packages/emergency-red-flags/` — the emergency check as a small package other developers can use.
- `scripts/sync-app.mjs` — copies that check into `index.html`, so the app stays one file.
- `tests/` — automatic tests, including ones that use the app on a phone-sized screen.
- `LICENSE` — the MIT license this project is shared under.

## Status

Working prototype. Covers 14 symptom categories, in English, Spanish and French. Roadmap: real image analysis for
photos, a vetted medical knowledge base, and a way to measure accuracy without collecting what people type.

## Help improve it

You don't need to write code. Trying the app and [telling us what was confusing](https://github.com/THEOG-dev1/hometriage-app/issues/new/choose)
helps, and so does reporting words the emergency check missed. If you do write code, pick a
[good first issue](https://github.com/THEOG-dev1/hometriage-app/labels/good%20first%20issue).
[CONTRIBUTING.md](CONTRIBUTING.md) explains how to set up the project and run the tests.

## Disclaimer

Educational project. Not a diagnosis and not a substitute for a clinician.
In an emergency, call 911.
