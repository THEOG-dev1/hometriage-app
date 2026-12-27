# emergency-red-flags

Checks whether a piece of text mentions an emergency warning sign, such as chest pain,
trouble breathing or thoughts of suicide. It works in English, Spanish and French, has no
dependencies, and makes no network requests.

It is meant as a first safety check for chatbots, intake forms and symptom tools, so that
an emergency is caught by plain rules before anything else runs.

## Use

```js
import { checkEmergency } from 'emergency-red-flags';

checkEmergency('My chest hurts');
// {
//   emergency: true,
//   matches: [{
//     id: 'chest-pain',
//     phrase: 'chest hurts',
//     message: 'Chest pain or pressure can signal a heart attack.'
//   }]
// }

checkEmergency('No puedo respirar', { lang: 'es' }).matches[0].message;
// 'La dificultad grave para respirar necesita atención inmediata.'
```

All three languages are always checked. `lang` (`'en'`, `'es'` or `'fr'`) only sets the language of the messages.

Install it with `npm install emergency-red-flags`, or copy `index.js` into your project.

[Try it in your browser](https://theog-dev1.github.io/hometriage-app/packages/emergency-red-flags/demo.html).

## Example: check before a chatbot answers

Run it on every message, not only the first one, and before anything slow such as a model call.

```js
async function reply(message) {
  const { emergency, matches } = checkEmergency(message);
  if (emergency) {
    return {
      text: `${matches.map((m) => m.message).join(' ')} Call 911 now.`,
      showCrisisLine: matches.some((m) => m.id === 'self-harm'),
    };
  }
  return askYourModel(message); // Let the model flag emergencies too. This check misses some.
}
```

## Result

| Field | Meaning |
| --- | --- |
| `emergency` | `true` if at least one warning sign was found |
| `matches[].id` | Which warning sign, such as `'stroke'`. `RULE_IDS` lists them all |
| `matches[].phrase` | What matched: a listed phrase, or the words around a matching word pair |
| `matches[].message` | A short explanation you can show to the person |

It looks for listed phrases ("chest pain"), and for pairs of words close together ("pressure" near
"chest"). It ignores small words such as "my" and "his", capitals, accents, punctuation, line breaks, stretched letters ("cheeest pain") and
some common misspellings.

## What it looks for

Chest pain, breathing trouble, stroke signs, sudden severe headache, severe bleeding,
self-harm, loss of consciousness or seizure, severe allergic reaction, coughing or vomiting
blood, stiff neck, poisoning or overdose, and major injuries such as gunshot wounds, electric
shock, near drowning or being hit by a car.

The categories were compared with MedlinePlus's
[Recognizing medical emergencies](https://medlineplus.gov/ency/article/001927.htm). That list
is longer: this package does not cover, for example, severe abdominal pain, most burns,
confusion or sudden vision changes, and it catches only some descriptions of head injuries.

## Limits

- **It is not a medical device and has not been clinically validated.** No clinician has
  reviewed the phrases, and its accuracy has not been measured.
- **`emergency: false` does not mean safe.** It only means that no listed phrase was found.
  Unusual wording and misspellings will be missed. Each time we have tried new sentences
  written to sound like real people, it caught between 30 and 75% of them. Never show the result as reassurance. Known gaps are
  listed in `test/emergencies.js`.
- **It prefers false alarms to misses.** "I have no chest pain" still triggers, on purpose. On 168 new
  everyday complaints in English and Spanish it raised seven false alarms, such as "my friend fainted
  yesterday but is ok".
- Messages mention the US 988 line. Replace them if your users are elsewhere.

## License

MIT
