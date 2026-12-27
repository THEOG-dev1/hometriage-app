# Contributing to HomeTriage

Thank you for helping. You don't need to be a programmer: a phrase the app missed, a
translation that sounds wrong, or a confusing screen are all useful to report.

**If you or someone else may be having an emergency, call 911. Don't open an issue.**
Issues are public, so never include names, health records or other personal details.

## Good ways to help

- **Report a missed emergency.** Send the exact words that should have opened the 911 screen.
- **Check the Spanish or French.** Tell us what a native speaker would say instead.
- **Review the medical wording.** If you are a clinician, tell us what is wrong or missing and
  link to published guidance.
- **Try it on your phone**, especially with VoiceOver, TalkBack, large text or a slow connection.
- **Fix something.** For anything bigger than a small fix, open an issue first so we can agree on it.

### Good first changes

Small tasks with everything you need to start are labeled
[good first issue](https://github.com/THEOG-dev1/hometriage-app/labels/good%20first%20issue). Comment on one to
say you're taking it. You can also do these at any time:

- Write ten sentences the way you or your family would describe an emergency, run them through the
  check, and add the ones it gets right or wrong to the tests.
- Add everyday complaints that open the 911 screen by mistake.

These need no medical decision, as long as they are only new ways to say a warning sign that is
already listed.

## Rules the app keeps

1. It never tells someone which disease they have. It only says how soon to get care.
2. The emergency check runs before anything else, and it prefers a false alarm to a miss.
3. AI may read a message and flag an emergency. It never sets the urgency level.
4. Symptoms and answers are never saved or sent to a server of ours.
5. Questions and urgency levels follow published US health guidance (CDC, NIH and MedlinePlus). Each one names
   its source in `src`, and `note` says what the source leaves open. Run `node scripts/medical-sources.mjs`
   after a change. No clinician has reviewed them, so never write that one has.
6. Text for the user goes in every language the app supports.

## Set up

You need [Node.js](https://nodejs.org) 22 or newer. The app itself has no build step and no
dependencies: open `index.html` in a browser.

| Where | What |
| --- | --- |
| `index.html` | The whole app: styles, questions, translations and logic |
| `packages/emergency-red-flags/` | The emergency check. **Edit it here**, not in `index.html` |
| `scripts/sync-app.mjs` | Copies the emergency check into `index.html` |
| `scripts/medical-sources.mjs` | Writes `docs/medical-sources.md` from the rules in `index.html` |
| `sw.js` | Offline support |
| `tests/` | Tests of the questions, translations and category matching |
| `tests/browser/` | Tests that use the app on a phone-sized screen |

## Test your change

```sh
node --test packages/emergency-red-flags/test/*.test.js
node scripts/sync-app.mjs
node --test tests/*.test.js
```

For anything a person can see or tap, run the browser tests too:

```sh
cd tests/browser
npm ci
npx playwright install chromium webkit
npm test
```

The same tests run on every pull request.

## Add a phrase to the emergency check

1. Add it to the right rule in `packages/emergency-red-flags/index.js`, in lowercase and
   without accents or apostrophes.
2. Prefer phrases of two or more words. Matching looks inside the whole message, so a short
   phrase can also match in the middle of other words.
3. Add a sentence that should trigger to `test/emergencies.js`. If your phrase could match an
   everyday complaint, add that complaint to `test/everyday.js`. The tests check that everything
   in the first list is flagged and nothing in the second.
4. If the same thing can be said in many ways, add a word pair to `PAIRS` instead. The comment
   above it explains the format.
5. Run the commands above.

By contributing, you agree that your work is shared under the [MIT license](LICENSE).
