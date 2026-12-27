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
  '\n({ CLUSTERS, ES, MATCH_ES, STR, MISSION, PRIVACY, detectCluster });';
const { CLUSTERS, ES, MATCH_ES, STR, MISSION, PRIVACY, detectCluster } = vm.runInNewContext(code);

test('every question and piece of advice has a Spanish version', () => {
  for (const c of Object.values(CLUSTERS)) {
    for (const text of [c.label, ...c.follow.map((f) => f.q), ...c.selfcare, ...c.soon]) {
      assert.ok(ES[text], `missing Spanish for: ${text}`);
    }
  }
  assert.deepEqual(Object.keys(MATCH_ES).sort(), Object.keys(CLUSTERS).sort());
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
  for (const c of Object.values(CLUSTERS)) {
    for (const f of c.follow.filter((x) => x.bump)) {
      assert.ok(f.src?.length, `missing source for: ${f.q}`);
      for (const url of f.src) assert.match(url, /^https:\/\/(medlineplus\.gov|www\.(cdc|nimh\.nih|nidcd\.nih)\.gov)\//);
    }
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
  respiratory: ['I have a cough', 'sore throat and stuffy nose', 'tengo tos', 'me duele la garganta'],
  gi: ['my stomach hurts', 'náuseas y vómito'],
  head: ['I have a migraine', 'me duele la cabeza'],
  skin: ['an itchy rash', 'tengo un sarpullido'],
  urinary: ['it burns when I pee', 'ardor al orinar'],
  musculoskeletal: ['my knees hurt', 'me duele la espalda'],
  eye: ['my eyes are red', 'veo borroso'],
  ear: ['my ear hurts', 'me duele el oído'],
  dental: ['toothache', 'me duele una muela'],
  mentalHealth: ['I feel anxious', 'tengo mucha ansiedad'],
  injury: ['I burned my hand', 'me caí ayer'],
  dizziness: ['I feel dizzy', 'estoy mareada'],
  general: ['I am so tired', 'tengo fiebre'],
};
for (const [key, texts] of Object.entries(CASES)) {
  for (const text of texts) {
    test(`${key}: ${text}`, () => assert.equal(detectCluster(text).key, key));
  }
}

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

test('small talk does not pick a category', () => {
  for (const text of ['hello', 'thank you', 'what can you do', 'who made this', 'hola', 'it hurts']) {
    assert.equal(detectCluster(text).key, null, text);
  }
});

test('Spanish keeps the emergency room and urgent care apart', () => {
  // "Urgencias" can mean either one, so the app never uses it alone.
  for (const text of [...Object.values(STR.es), ...Object.values(ES)]) {
    assert.doesNotMatch(text, /\burgencias\b/i, text);
  }
});
