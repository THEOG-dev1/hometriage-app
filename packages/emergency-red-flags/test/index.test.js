import test from 'node:test';
import assert from 'node:assert/strict';
import { checkEmergency, RULE_IDS } from '../index.js';
import { EVERYDAY } from './everyday.js';
import { EMERGENCY_SENTENCES, STILL_MISSED } from './emergencies.js';

const EMERGENCIES = {
  'chest-pain': ['I have chest pain', 'my chest hurts', 'My chest feels tight', 'Me duele el pecho', 'presión en el pecho'],
  breathing: ["I can't breathe", 'I can’t breathe', 'cant breathe', 'shortness of breath', 'no puedo respirar', 'me cuesta respirar'],
  stroke: ['his face is drooping', 'she has slurred speech', 'numb on one side', 'no puede hablar', 'cara caída'],
  'severe-headache': ['the worst headache of my life', 'sudden, severe headache', 'el peor dolor de cabeza de mi vida'],
  'severe-bleeding': ["it won’t stop bleeding", 'heavy bleeding', 'no para de sangrar'],
  'self-harm': ['I want to die', 'thinking about suicide', 'quiero morir', 'hacerme daño'],
  'loss-of-consciousness': ['he passed out', 'she had a seizure', 'I fainted', 'se desmayó', 'convulsión'],
  anaphylaxis: ['my throat is closing', 'my lips are swelling', 'anaphylactic shock', 'se me cierra la garganta', 'lengua hinchada'],
  'blood-cough-vomit': ['coughing up blood', 'throwing up blood', 'estoy vomitando sangre', 'tos con sangre'],
  'stiff-neck': ['fever and a stiff neck', 'fiebre y cuello rígido'],
  'poisoning-overdose': ['I took too many pills', 'I think he overdosed', 'tomé demasiadas pastillas', 'sobredosis'],
  'major-injury': ['he was stabbed', 'she got an electric shock', 'lo apuñalaron', 'inhaló humo'],
};

test('every rule has examples', () => {
  assert.deepEqual(Object.keys(EMERGENCIES).sort(), [...RULE_IDS].sort());
});

for (const [id, texts] of Object.entries(EMERGENCIES)) {
  for (const text of texts) {
    test(`${id}: ${text}`, () => {
      const result = checkEmergency(text);
      assert.equal(result.emergency, true);
      assert.ok(result.matches.some((m) => m.id === id));
    });
  }
}

// Every phrase in the first HomeTriage release must keep triggering.
const ORIGINAL_PHRASES = [
  'chest pain', 'chest pressure', 'chest tightness', 'pain in my chest', 'crushing',
  "can't breathe", 'cant breathe', 'trouble breathing', 'short of breath', 'gasping', 'struggling to breathe',
  'face droop', 'slurred speech', "can't speak", 'weak on one side', 'numb on one side', 'arm weakness',
  'worst headache', 'thunderclap', 'sudden severe headache',
  'uncontrolled bleeding', "won't stop bleeding", 'wont stop bleeding', 'heavy bleeding',
  'suicidal', 'kill myself', 'end my life', 'hurt myself', 'want to die',
  'unconscious', 'passed out', 'unresponsive', "won't wake up", 'seizure',
  'anaphylaxis', 'throat closing', 'lips swelling', 'tongue swelling', 'severe allergic',
  'coughing blood', 'vomiting blood', 'blood in vomit',
  'stiff neck and fever', 'stiff neck', 'neck stiffness',
];

test('keeps every phrase from the first release', () => {
  for (const phrase of ORIGINAL_PHRASES) {
    assert.equal(checkEmergency(phrase).emergency, true, phrase);
  }
});

const FRENCH = {
  'chest-pain': ["J'ai mal à la poitrine", 'douleur dans la poitrine'],
  breathing: ["Je n’arrive pas à respirer", "j'ai du mal à respirer", 'je suis essoufflée', "J'étouffe"],
  stroke: ["elle n'arrive plus à parler", 'son visage est paralysé'],
  'severe-headache': ['le pire mal de tête de ma vie'],
  'severe-bleeding': ["ça n'arrête pas de saigner", 'il perd beaucoup de sang'],
  'self-harm': ["j'ai envie de mourir", 'je veux me faire du mal'],
  'loss-of-consciousness': ["il s'est évanoui", "elle a perdu connaissance"],
  anaphylaxis: ['ma gorge se ferme', 'mes lèvres gonflent'],
  'blood-cough-vomit': ['je crache du sang', 'il vomit du sang'],
  'stiff-neck': ['fièvre et nuque raide'],
  'poisoning-overdose': ["j'ai pris trop de médicaments", 'surdose'],
  'major-injury': ["il s'est fait poignarder", "elle a été renversée par une voiture", "il a failli se noyer", 'elle a reçu une décharge électrique', "il est tombé et ne sent plus ses jambes", "j'ai un os qui sort"],
};

test('French phrases trigger the right rule', () => {
  assert.deepEqual(Object.keys(FRENCH).sort(), [...RULE_IDS].sort());
  for (const [id, texts] of Object.entries(FRENCH)) {
    for (const text of texts) assert.ok(checkEmergency(text).matches.some((m) => m.id === id), text);
  }
  assert.match(checkEmergency('mal à la poitrine', { lang: 'fr' }).matches[0].message, /cardiaque/);
});

test('catches common misspellings and everyday wording', () => {
  for (const [text, id] of [
    ["i can't breath", 'breathing'], ['troble breathing', 'breathing'], ['dificulty brething', 'breathing'],
    ['my lips are turning blue', 'breathing'], ['labios azules', 'breathing'],
    ['chest presure', 'chest-pain'], ['my heart hurts', 'chest-pain'], ['me aprieta el pecho', 'chest-pain'],
    ['sucidal', 'self-harm'], ["I don't want to be alive anymore", 'self-harm'], ["I'm going to end it all", 'self-harm'], ['me quiero matar', 'self-harm'],
    ['one side of my face is numb', 'stroke'], ["can't move my left arm", 'stroke'],
    ['he is having a siezure', 'loss-of-consciousness'], ['unconcious', 'loss-of-consciousness'],
    ["bleding that won't stop", 'severe-bleeding'], ["she OD'd on pills", 'poisoning-overdose'],
  ]) {
    assert.ok(checkEmergency(text).matches.some((m) => m.id === id), text);
  }
});

test('odd typing does not hide a warning sign', () => {
  for (const text of [
    'chest\npain', 'chest\u200bpain', '#chestpain', '**CHEST** pain!!', 'ｃｈｅｓｔ ｐａｉｎ', 'cheeeest paiiin', 'heartattack',
    'I can t breathe', 'I can\u2032t breathe', 'I can＇t breathe', 'I can\u00b4t breathe', 'I cannnnt breatheee',
    'sui\u00adcidal', 'killl my self', 'dolor de\npeeecho',
  ]) {
    assert.ok(checkEmergency(text).emergency, JSON.stringify(text));
  }
});

test('catches warning signs written about someone else', () => {
  for (const text of [
    'pain in his chest', "my mom's chest hurts", "she can't catch her breath", "my dad can't move his left arm",
    'one side of her face is numb', 'blood in her vomit', "can't stop his bleeding", "my husband's speech is slurred",
    'my wife wants to end her life', 'she wants to kill herself', 'he said he will kill himself',
    'mi papá tiene dolor en su pecho', 'mi mamá no puede mover su brazo', 'él quiere quitarse la vida',
    'il a une douleur dans sa poitrine', 'elle veut se suicider', 'il veut mettre fin à ses jours', 'sang dans son vomi',
    'elle ne peut pas respirer', 'il ne peut plus bouger son bras', 'sa poitrine est serrée', 'elle veut mourir', 'ses lèvres sont bleues',
  ]) assert.ok(checkEmergency(text).emergency, text);
});

test('catches warning signs with small words left out', () => {
  for (const text of [
    'pain in chest', 'tightness in chest', 'cant move left arm', 'having stroke', 'lips blue',
    'throat swollen shut', 'dolor en pecho', 'perdió conocimiento', 'douleur dans poitrine',
  ]) assert.ok(checkEmergency(text).emergency, text);
});

test('long and short forms mean the same', () => {
  for (const text of [
    'cannot move my arm', 'can not catch my breath', 'he cannot speak', 'I couldn’t breathe', 'could not stop the bleeding',
    'it will not stop bleeding', 'he will not wake up', 'the bleeding does not stop', 'I do not want to live',
    "I can't even breathe", 'my chest really hurts', 'her lips are getting blue', 'my throat feels swollen shut',
    'worst head ache of my life', 'took to many pills',
  ]) assert.ok(checkEmergency(text).emergency, text);
  for (const text of [
    'I cannot sleep', 'I do not feel well', 'he will not eat', 'I cannot stop coughing', 'cannot move my neck',
    'my nose will not stop running', 'my throat feels scratchy', 'I went to many doctors', 'my knee really hurts',
  ]) assert.deepEqual(checkEmergency(text).matches, [], text);
});

test('catches everyday English wording', () => {
  for (const text of [
    'my chest is killing me', "there's a weight on my chest", 'I can barely breathe', "he's struggling for air",
    "she can't get enough air", "he's turning blue", "he isn't breathing", 'half my face is numb', "I can't feel my left side",
    "she can't talk", "he's lost a lot of blood", 'the cut keeps bleeding', 'I wish I was dead',
    "I don't want to be here anymore", 'everyone would be better off without me', 'he blacked out', 'she collapsed',
    'spitting up blood', 'he took a whole bottle of pills', 'my kid ate a detergent pod',
  ]) assert.ok(checkEmergency(text).emergency, text);
  for (const text of [
    'I have a chest cold', 'I hit my chest on a table', 'my back is killing me', 'my left side hurts', 'my foot went numb',
    "I can't talk about it", 'I cut myself cooking', 'my nose bled a little', 'I want this to end soon', "he's got a cough",
    'I took a pill from the bottle', 'I got a detergent rash', 'I am sitting on my couch', 'the baby spit up a little',
  ]) assert.deepEqual(checkEmergency(text).matches, [], text);
});

test('catches everyday French wording', () => {
  for (const text of [
    'ma poitrine me fait mal', 'mon cœur me fait mal', "j'ai un poids sur la poitrine", "je m'étouffe", 'je respire à peine', 'il respire mal',
    'sa bouche est tordue', 'je ne peux plus bouger un côté du corps', 'il a perdu beaucoup de sang',
    "le sang ne s'arrête pas", 'je ne veux plus vivre', 'je veux en finir', "je n'arrive pas à le réveiller", 'il convulse',
    'sa langue est gonflée', 'elle a avalé une boîte de cachets',
  ]) assert.ok(checkEmergency(text).emergency, text);
  for (const text of [
    "j'ai le nez qui coule", 'mal à la gorge', 'je tousse', 'mal au ventre', 'mal au dos', "j'ai de la fièvre",
    "une piqûre d'abeille", 'je me suis tordu la cheville', "j'ai vomi deux fois", 'ma main est engourdie',
    'je saigne un peu du nez', 'je meurs de faim', 'il a pris un comprimé', 'mes lèvres sont gercées', "j'ai mal au cœur",
    'je veux en savoir plus', 'mon chat me fait mal',
  ]) assert.deepEqual(checkEmergency(text).matches, [], text);
});

test('catches everyday Spanish wording', () => {
  for (const text of [
    'siento un peso en el pecho', 'no está respirando', 'dejó de respirar', 'le cuesta trabajo respirar',
    'se le durmió la cara', 'está arrastrando las palabras', 'le está dando un derrame', 'está sangrando mucho',
    'no puedo parar la sangre', 'quiere morirse', 'quiere hacerse daño', 'no reacciona', 'le dio un ataque epiléptico',
    'se le está cerrando la garganta', 'se le hinchó la lengua', 'tose sangre', 'hay sangre en el vómito',
    'se tomó muchas pastillas', 'un dolor de cabeza muy fuerte de repente',
  ]) assert.ok(checkEmergency(text).emergency, text);
  for (const text of [
    'se le durmió el pie', 'me lastimé la espalda', 'me muero de hambre', 'le sangra un poco la nariz',
    'tomo una pastilla para la presión', 'me pica la garganta', 'durmió de lado', 'no puedo dormir', 'tiene la nariz hinchada',
  ]) assert.deepEqual(checkEmergency(text).matches, [], text);
});

test('ignoring small words does not cause false alarms', () => {
  for (const text of [
    'in the end, life goes on', 'my weekend life is busy', 'pain in his knee', 'her baby blue blanket is itchy',
    'his throat hurts', 'he hurt himself playing soccer', 'my chest cold is back', "she can't move her bowels",
    "my son's ear hurts", 'le duele la cabeza a mi hijo', 'tengo flema en el pecho',
    'son fils a mal au genou', 'elle a mal à la gorge', 'il tousse la nuit', 'à la fin, la vie continue',
  ]) assert.deepEqual(checkEmergency(text).matches, [], text);
});

test('a very long text is checked quickly', () => {
  const start = performance.now();
  assert.ok(checkEmergency(`${'my chest feels fine '.repeat(20000)} chest pain`).emergency);
  assert.ok(performance.now() - start < 3000);
});

test('everyday complaints do not trigger', () => {
  for (const text of [
    'I have a mild cough and a runny nose', 'my knee is sore after running', 'I have a small itchy rash',
    'toothache since yesterday', 'pain on one side of my face', 'my ears feel blocked', 'something odd on my skin', 'my bruise is turning blue', 'I went through it all', 'tengo tos y mocos', 'me duele la rodilla', 'dolor de cabeza leve',
    "j'ai un rhume", 'mal au genou', 'léger mal de tête', 'je tousse un peu',
  ]) {
    assert.deepEqual(checkEmergency(text), { emergency: false, matches: [] }, text);
  }
});

test('a long list of emergencies in everyday words triggers', () => {
  assert.ok(EMERGENCY_SENTENCES.length > 300);
  const missed = EMERGENCY_SENTENCES.filter((text) => !checkEmergency(text).emergency);
  assert.deepEqual(missed, []);
});

test('swapped or missing letters in telling words still trigger', () => {
  for (const text of [
    'chset pian', 'trouble brething', 'my thraot is closing', 'blooding coughing up bolod', 'im having a haert attack',
    'slured speech', 'she took too many pilsl', 'vomting blood', 'my tounge is sweling', 'worst hedache of my life',
    'dolro de pecho', 'no puedo respriar', 'quiero matrame', 'escupo sanrge',
    'douluer à la potirine', 'je ne peux pas respier', 'ma lagnue gonfle', 'il a perdu consicence',
  ]) assert.equal(checkEmergency(text).emergency, true, text);
});

test('real words that look like slips do not trigger', () => {
  for (const text of [
    'I am selling my chest of drawers', 'stoke the fire', 'he overdoes it at the gym', 'tengo las patillas largas',
    'the baby is hincada on my tongue', 'the heat hurts my head',
  ]) assert.equal(checkEmergency(text).emergency, false, text);
});

test('the list of known gaps is up to date', () => {
  const fixed = STILL_MISSED.filter((text) => checkEmergency(text).emergency);
  assert.deepEqual(fixed, [], 'move these to EMERGENCY_SENTENCES');
});

test('a long list of everyday complaints does not trigger', () => {
  assert.ok(EVERYDAY.length > 100);
  const flagged = EVERYDAY.filter((text) => checkEmergency(text).emergency);
  assert.deepEqual(flagged, []);
});

test('a denied symptom still triggers, on purpose', () => {
  assert.equal(checkEmergency('I have no chest pain').emergency, true);
});

test('reports every warning sign in the text', () => {
  const ids = checkEmergency('chest pain and I passed out').matches.map((m) => m.id);
  assert.deepEqual(ids, ['chest-pain', 'loss-of-consciousness']);
});

test('lang sets the message language and falls back to English', () => {
  assert.match(checkEmergency('chest pain', { lang: 'es' }).matches[0].message, /pecho/);
  assert.match(checkEmergency('chest pain', { lang: 'de' }).matches[0].message, /heart attack/);
});

test('empty or missing text is not an emergency', () => {
  for (const text of ['', '   ', undefined, null]) {
    assert.equal(checkEmergency(text).emergency, false);
  }
});
