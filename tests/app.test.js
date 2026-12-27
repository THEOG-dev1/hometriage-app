const test = require('node:test');
const assert = require('node:assert/strict');
const { existsSync, readFileSync } = require('node:fs');
const { join } = require('node:path');
const vm = require('node:vm');

// index.html is a single file, so load only its data and matching functions.
const html = readFileSync(join(__dirname, '..', 'index.html'), 'utf8');
const between = (from, to) => html.slice(html.indexOf(from), html.indexOf(to));
const code =
  between('const {checkEmergency,normalize}', '/* ---------------------- app state') +
  between('const MISSION=', '/* ---------------------- tiny i18n') +
  between('const STR={', 'function T(k)') +
  '\n({ CLUSTERS, ES, FR, MATCH_ES, MATCH_FR, STR, MISSION, PRIVACY, WHO, WATCH, detectCluster, questionsFor, adviceFor });';
const { CLUSTERS, ES, FR, MATCH_ES, MATCH_FR, STR, MISSION, PRIVACY, WHO, WATCH, detectCluster, questionsFor, adviceFor } = vm.runInNewContext(code);

test('every question and piece of advice has a Spanish and French version', () => {
  for (const c of Object.values(CLUSTERS)) {
    for (const text of [c.label, ...c.follow.map((f) => f.q), ...c.selfcare, ...c.soon]) {
      assert.ok(ES[text], `missing Spanish for: ${text}`);
      assert.ok(FR[text], `missing French for: ${text}`);
    }
  }
  assert.deepEqual(Object.keys(MATCH_ES).sort(), Object.keys(CLUSTERS).sort());
  assert.deepEqual(Object.keys(MATCH_FR).sort(), Object.keys(CLUSTERS).sort());
});

test('every language has the whole app, including the intro and privacy note', () => {
  const keys = Object.keys(STR.en).sort();
  for (const [lang, strings] of Object.entries(STR)) {
    assert.deepEqual(Object.keys(strings).sort(), keys, lang);
    assert.ok(MISSION[lang], `missing intro: ${lang}`);
    assert.ok(PRIVACY[lang], `missing privacy note: ${lang}`);
  }
});

test('every emergency question sends a yes to the emergency screen', () => {
  const marked = Object.values(CLUSTERS).flatMap((c) => c.follow.filter((f) => f.er));
  assert.equal(marked.length, 21);
  assert.equal(CLUSTERS.mentalHealth.follow[0].er, 'self-harm');
});

test('every question that changes the advice names the US guidance it comes from', () => {
  const questions = [...Object.values(CLUSTERS).flatMap((c) => c.follow), ...Object.values(WHO).flatMap((w) => w.ask || [])];
  for (const f of questions.filter((x) => x.bump)) {
    assert.ok(f.src?.length, `missing source for: ${f.q}`);
    for (const url of f.src) assert.match(url, /^https:\/\/(medlineplus\.gov|www\.(cdc|nimh\.nih|nidcd\.nih)\.gov|www\.healthychildren\.org)\//);
  }
});

test('trouble breathing, a swelling throat and sudden vision loss open the 911 screen in every category', () => {
  for (const c of Object.values(CLUSTERS)) {
    for (const f of c.follow) {
      if (/breath|throat|vision loss/i.test(f.q)) assert.ok(f.er, f.q);
    }
  }
});

const CASES = {
  respiratory: ['I have a cough', 'sore throat and stuffy nose', 'tengo tos', 'me duele la garganta', 'je tousse', "j'ai mal à la gorge"],
  gi: ['my stomach hurts', 'náuseas y vómito', 'mal au ventre'],
  head: ['I have a migraine', 'me duele la cabeza', "j'ai mal à la tête"],
  skin: ['an itchy rash', 'tengo un sarpullido'],
  urinary: ['it burns when I pee', 'ardor al orinar'],
  musculoskeletal: ['my knees hurt', 'me duele la espalda', 'mal au dos'],
  eye: ['my eyes are red', 'veo borroso', "mal à l'œil"],
  ear: ['my ear hurts', 'me duele el oído', "mal à l'oreille"],
  dental: ['toothache', 'me duele una muela', 'mal aux dents'],
  mentalHealth: ['I feel anxious', 'tengo mucha ansiedad'],
  injury: ['I burned my hand', 'me caí ayer', 'je suis tombée hier'],
  dizziness: ['I feel dizzy', 'estoy mareada', "j'ai des vertiges"],
  general: ['I am so tired', 'tengo fiebre', "j'ai de la fièvre"],
};
for (const [key, texts] of Object.entries(CASES)) {
  for (const text of texts) {
    test(`${key}: ${text}`, () => assert.equal(detectCluster(text).key, key));
  }
}

test('everyday French reaches the right questions', () => {
  for (const [text, key] of [
    ['je suis constipé', 'gi'], ["brûlures d'estomac", 'gi'], ['une crampe au mollet', 'musculoskeletal'],
    ["j'ai mal au bras", 'musculoskeletal'], ['mal au pied', 'musculoskeletal'], ["piqûre d'abeille sur le bras", 'skin'],
    ['un bleu sur la jambe', 'skin'], ['coup de soleil', 'skin'], ['infection urinaire', 'urinary'], ['un aphte', 'dental'],
    ['rhume des foins', 'allergy'], ['je me suis coupé le doigt', 'injury'], ['je me suis tordu la cheville', 'injury'],
    ["j'ai perdu ma voix", 'respiratory'], ['bonjour', null], ['merci beaucoup', null],
  ]) {
    assert.equal(detectCluster(text).key, key, text);
  }
});

test('short words do not match inside longer ones', () => {
  assert.equal(detectCluster('I had this last year').key, null);
  assert.equal(detectCluster('my heart feels odd').key, null);
});

test('every file saved for offline use exists', () => {
  const root = join(__dirname, '..');
  const files = readFileSync(join(root, 'sw.js'), 'utf8').match(/const FILES = (\[.*\]);/)[1];
  for (const file of JSON.parse(files.replaceAll("'", '"'))) assert.ok(existsSync(join(root, file)), file);
  const { icons } = JSON.parse(readFileSync(join(root, 'manifest.webmanifest'), 'utf8'));
  for (const { src } of icons) assert.ok(existsSync(join(root, src)), src);
});

test('everyday wording reaches the right questions', () => {
  for (const [text, key] of [
    ['my throat is killing me', 'respiratory'], ["I've been throwing up all night", 'gi'], ['diarhea', 'gi'],
    ['my head is pounding', 'head'], ['bug bite on my leg', 'skin'], ['spider bite on my foot', 'skin'],
    ['my foot hurts', 'musculoskeletal'], ['leg cramps', 'musculoskeletal'], ["I can't see well", 'eye'],
    ["I can't stop worrying", 'mentalHealth'], ["I'm burned out", 'mentalHealth'], ['the room is spinning', 'dizziness'],
    ["I don't feel good", 'general'], ['me duele la pierna', 'musculoskeletal'], ['no me siento bien', 'general'],
  ]) {
    assert.equal(detectCluster(text).key, key, text);
  }
});

test('a body part alone never beats a clearer word', () => {
  for (const [text, key] of [
    ['rash on my arm', 'skin'], ['burned my hand on the stove', 'injury'],
    ['bee sting on my arm', 'skin'], ['hives on my belly', 'skin'], ['sunburn on my back', 'skin'], ['splinter in my foot', 'skin'],
    ['cold sore on my lip', 'skin'], ['my eyes are itchy', 'eye'], ['me corté el dedo', 'injury'], ['my jaw clicks', 'dental'],
    ['my belly hurts', 'gi'], ['me duele la barriga', 'gi'], ["I'm worried about my foot", 'musculoskeletal'],
  ]) {
    assert.equal(detectCluster(text).key, key, text);
  }
});

test('French descriptions reach the right questions', () => {
  for (const [text, key] of [
    ["j'ai mal au dos", 'musculoskeletal'], ["j'ai mal au genou", 'musculoskeletal'], ["une éruption sur le bras", 'skin'],
    ["j'ai mal à la tête", 'head'], ["mal à l'oreille", 'ear'], ['une coupure au pied', 'skin'], ["j'ai de la fièvre", 'general'],
    ['tengo fiebre hace dos días', 'general'],
  ]) {
    assert.equal(detectCluster(text).key, key, text);
  }
});

test('small talk does not pick a category', () => {
  for (const text of ['hello', 'thank you', 'what can you do', 'who made this', 'hola', 'it hurts']) {
    assert.equal(detectCluster(text).key, null, text);
  }
});

test('every new medical question and warning sign has a source, Spanish and French', () => {
  for (const { ask = [] } of Object.values(WHO)) {
    for (const f of ask) assert.ok(f.src.length && f.es && ES[f.q] === f.es && f.fr && FR[f.q] === f.fr, f.q);
  }
  for (const key of Object.keys(CLUSTERS)) {
    assert.ok(WATCH[key].src.length, key);
    assert.equal(WATCH[key].en.length, WATCH[key].es.length, key);
    assert.equal(WATCH[key].en.length, WATCH[key].fr.length, key);
  }
});

test('French has no leftover or missing questions', () => {
  assert.deepEqual(Object.keys(FR).sort(), Object.keys(ES).sort());
  assert.deepEqual(Object.keys(STR.fr).sort(), Object.keys(STR.en).sort());
});

test('trouble breathing, a swelling throat and sudden vision loss open the 911 screen in every category', () => {
  for (const c of Object.values(CLUSTERS)) {
    for (const f of c.follow) {
      if (/breath|throat|vision loss/i.test(f.q)) assert.ok(f.er, f.q);
    }
  }
});

test('children get their own fever questions, not the adult one', () => {
  for (const key of ['respiratory', 'general']) {
    assert.ok(questionsFor(key, 'adult').some((f) => f.q.includes('103')));
    for (const who of ['newborn', 'infant', 'child']) {
      assert.ok(!questionsFor(key, who).some((f) => f.q.includes('103')), `${key} ${who}`);
    }
  }
});

test('no medicine is suggested for children or in pregnancy', () => {
  for (const c of Object.values(CLUSTERS)) {
    for (const who of ['newborn', 'infant', 'child', 'pregnant']) {
      assert.ok(!/over-the-counter|honey|anti-inflammatory|antihistamine/i.test(adviceFor([...c.selfcare, ...c.soon], who).join()), c.label);
    }
  }
});

test('Spanish keeps the emergency room and urgent care apart', () => {
  // "Urgencias" can mean either one, so the app never uses it alone.
  for (const text of [...Object.values(STR.es), ...Object.values(ES)]) {
    assert.doesNotMatch(text, /\burgencias\b/i, text);
  }
});
