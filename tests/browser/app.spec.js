const { test, expect } = require('@playwright/test');
const { once } = require('node:events');
const { readFileSync } = require('node:fs');
const { start } = require('./serve.js');

const axe = readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');

let pageErrors;
test.beforeEach(({ page }) => {
  pageErrors = [];
  page.on('pageerror', (error) => pageErrors.push(error.message));
});
test.afterEach(() => expect(pageErrors).toEqual([]));

const open = async (page) => {
  await page.goto('/');
  await expect(option(page, 'Mental health')).toBeVisible();
};
const option = (page, name) => page.locator('.opt:enabled', { hasText: name }).last();
const type = async (page, text) => {
  await page.fill('#input', text);
  await page.tap('#sendBtn');
};
// Answers the question on screen, then waits until the app has moved on.
const answer = async (page, name) => {
  await expect(option(page, name)).toBeVisible();
  const before = await page.locator('.opt').count();
  await option(page, name).tap();
  await expect.poll(async () => (await page.locator('.opt').count()) > before
    || (await page.locator('.card').count()) > 0).toBe(true);
};
const stream = (page) => page.locator('#stream');
const widthFits = (page) => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth);

test('the 911 screen appears without waiting', async ({ page }) => {
  await open(page);
  const shown = await page.evaluate(() => {
    document.getElementById('input').value = 'chest pain';
    document.getElementById('sendBtn').click();
    return !!document.querySelector('.card .callbtn');
  });
  expect(shown).toBe(true);
});

test('the 911 button and the page fit on a phone', async ({ page }) => {
  await open(page);
  await expect(page.locator('.call911')).toBeInViewport({ ratio: 1 });
  expect(await widthFits(page)).toBe(true);
});

test('the website can’t send anything to a server', async ({ page }) => {
  await open(page);
  const blocked = await page.evaluate(async () => {
    const seen = [];
    addEventListener('securitypolicyviolation', (event) => seen.push(event.effectiveDirective));
    await fetch('/index.html').catch(() => {});
    navigator.sendBeacon('/x', 'symptoms');
    new Image().src = 'https://example.com/x.png?symptoms';
    await new Promise((resolve) => setTimeout(resolve, 300));
    return seen;
  });
  expect(new Set(blocked)).toEqual(new Set(['connect-src', 'img-src']));
});

for (const text of ['my chest hurts', 'I can’t breathe', 'no puedo respirar']) {
  test(`"${text}" opens the 911 screen`, async ({ page }) => {
    await open(page);
    await type(page, text);
    await expect(page.locator('.card')).toContainText(/call 911 now|llame al 911 ahora/i);
    await expect(page.locator('.opt:enabled')).toHaveCount(0);
  });
}

for (const viewport of [{ width: 320, height: 568 }, { width: 390, height: 380 }, { width: 844, height: 390 }]) {
  test(`both 911 buttons are on screen at ${viewport.width}x${viewport.height} with the largest text`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.addInitScript(() => localStorage.setItem('hometriage-display', JSON.stringify({ lang: 'en', size: '1.5' })));
    await open(page);
    expect(await widthFits(page)).toBe(true);
    await expect(page.locator('.call911')).toBeInViewport({ ratio: 1 });
    await type(page, 'chest pain');
    await expect(page.locator('.card .callbtn')).toBeInViewport({ ratio: 1 });
    await expect(page.locator('#input')).not.toBeFocused();
  });
}

test('thoughts of self-harm show 988 as well', async ({ page }) => {
  await open(page);
  await answer(page, 'Mental health');
  await answer(page, /^Adult$/);
  await option(page, /^Yes$/).tap();
  await expect(page.locator('.card')).toContainText(/call 911 now/i);
  await expect(page.locator('.card a[href="tel:988"]')).toBeVisible();
  await expect(page.locator('.card a[href^="sms:988"]')).toBeVisible();
});

for (const [name, words] of [['rash', 'an itchy rash'], ['tooth', 'toothache'], ['eye', 'my eyes are red']]) {
  test(`a yes to the first ${name} question opens the 911 screen`, async ({ page }) => {
    await open(page);
    await type(page, words);
    await answer(page, /^Adult$/);
    await option(page, /^Yes$/).tap();
    await expect(page.locator('.card')).toContainText(/call 911 now/i);
  });
}

test('an emergency typed in the middle of the questions stops them', async ({ page }) => {
  await open(page);
  await type(page, 'I feel dizzy');
  await answer(page, /^Adult$/);
  await expect(option(page, /^No$/)).toBeVisible();
  await type(page, 'I can’t breathe');
  await expect(page.locator('.card')).toContainText(/call 911 now/i);
  await expect(page.locator('.opt:enabled')).toHaveCount(0);
});

test('a mild cough ends in self-care, with a summary to share', async ({ page }) => {
  await open(page);
  await type(page, 'I have a cough');
  await answer(page, /^Adult$/);
  await expect(option(page, /^No$/)).toBeVisible();
  for (let i = 0; i < 4; i++) await answer(page, /^No$/);
  await option(page, 'No, or').tap();
  await expect(page.locator('.card').first()).toContainText(/self-care/i);
  await page.getByRole('button', { name: /summary/i }).last().tap();
  await page.fill('#sumNotes', 'Started Monday <b>x</b>');
  await expect(page.locator('#sumView')).toContainText('I have a cough');
  await expect(page.locator('#sumView b')).toHaveCount(0);
});

test('the result says which answers led to it', async ({ page }) => {
  await page.goto('/');
  await expect(option(page, 'Mental health')).toBeVisible();
  await type(page, 'I have a cough');
  await answer(page, /^Adult$/);
  await answer(page, /^Yes$/);
  await answer(page, /^No$/);
  await answer(page, /^No$/);
  await answer(page, /^Not sure$/);
  const card = page.locator('.card');
  await expect(card).toContainText('You said yes to: Do you have a fever of 103°F');
  await expect(card).toContainText("You weren't sure about: Do you have a condition like asthma");
  await expect(card).not.toContainText('short of breath even at rest');
});

test('typing at "Who is this for?" keeps its buttons working', async ({ page }) => {
  await open(page);
  await type(page, 'I have a cough');
  await expect(option(page, /^Adult$/)).toBeVisible();
  await type(page, 'my son');
  await expect(stream(page)).toContainText('Please use the buttons above');
  await answer(page, /^Adult$/);
  await expect(option(page, /^Yes$/)).toBeVisible();
});

test('an emergency after a result cannot be undone with the old button', async ({ page }) => {
  await open(page);
  await type(page, 'I have a cough');
  await answer(page, /^Adult$/);
  await answer(page, /^Yes$/);
  for (let i = 0; i < 3; i++) await answer(page, /^No$/);
  await expect(page.locator('.restart')).toHaveCount(2);
  await type(page, 'chest pain');
  await expect(page.locator('.card a.callbtn[href="tel:911"]')).toBeVisible();
  await expect(page.locator('.card .abroad')).toContainText('local emergency number');
  await expect(page.locator('.restart')).toHaveCount(1);
  await expect(page.locator('.restart')).toContainText('Start over');
});

test('starting over while a message is loading leaves nothing of the old visit', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await open(page);
  await type(page, 'chest pain');
  await expect(page.locator('.restart')).toBeVisible();
  await type(page, 'I have a cough');
  await page.evaluate(() => start());
  await expect(option(page, 'Mental health')).toBeVisible();
  await expect(stream(page)).not.toContainText('Sounds like');
  expect(errors).toEqual([]);
});

test('adding an age after the result updates it', async ({ page }) => {
  await open(page);
  await type(page, 'I have a cough');
  await answer(page, /^Adult$/);
  for (let i = 0; i < 4; i++) await answer(page, /^No$/);
  await option(page, 'No, or').tap();
  await expect(page.locator('.card.green')).toBeVisible();
  await page.tap('#setBtn');
  await page.fill('#ageIn', '80');
  await page.tap('#setSave');
  await expect(page.locator('.card.amber')).toContainText('Your age or health conditions raise the level of care');
  await expect(page.locator('.card')).toHaveCount(1);
  await expect(page.locator('.restart')).toHaveCount(2);
});

/* Stands in for an iPhone's voice: silent until speech starts from a tap, and silent right after a cancel. */
const iphoneVoice = (aloud) => {
  localStorage.setItem('hometriage-display', JSON.stringify({ lang: 'en', size: '1', aloud }));
  window.spoken = [];
  window.muted = false;
  window.slowStart = 10; // ms between speak() and the first sound
  Object.defineProperty(navigator, 'audioSession', { value: { type: 'auto' } });
  let allowed = false;
  let cancelled = -1e9;
  let current = null;
  window.SpeechSynthesisUtterance = class { constructor(text) { this.text = text; } };
  const voice = {
    speaking: false, pending: false, paused: false, resume() {}, getVoices: () => [{ lang: 'en-US', localService: true }],
    speak(u) {
      if (window.event?.isTrusted && /touchend|click|keydown/.test(window.event.type)) allowed = true;
      if (!allowed || window.muted || performance.now() - cancelled < 200) return;
      current = u;
      voice.speaking = true;
      setTimeout(() => {
        if (current !== u) return;
        window.spoken.push(u.text);
        u.onstart?.();
        setTimeout(() => { if (current === u) { voice.speaking = false; current = null; u.onend?.({ type: 'end' }); } }, window.quick ? 5 : 220);
      }, window.slowStart);
    },
    cancel() { cancelled = performance.now(); voice.speaking = false; current = null; },
  };
  Object.defineProperty(window, 'speechSynthesis', { value: voice });
};
const spoken = (page) => page.evaluate(() => window.spoken.join('\n'));

test('read aloud says the message and its choices, but not Yes and No', async ({ page }) => {
  await page.addInitScript(iphoneVoice, false);
  await open(page);
  await page.tap('#aloudBtn');
  await expect.poll(() => spoken(page)).toContain('Read aloud is on.');
  await type(page, 'asdf');
  await expect.poll(() => spoken(page)).toContain('Headache. Skin, rash, wound.');
  await type(page, 'I have a cough');
  await answer(page, /^Adult$/);
  await expect(option(page, /^No$/)).toBeVisible();
  await expect.poll(() => spoken(page)).toMatch(/3 days\?$/);
  await page.tap('#aloudBtn');
  await expect(page.locator('#aloudBtn')).toHaveAttribute('aria-pressed', 'false');
  await page.evaluate(() => { window.spoken = []; });
  await page.tap('#aloudBtn');
  await expect.poll(() => spoken(page)).toMatch(/^Read aloud is on\.\n[^]*3 days\?$/); // then the question that is waiting
  await type(page, 'chest pain');
  await expect.poll(() => spoken(page)).toContain('911');
});

test('read aloud left on from last time starts with the first tap', async ({ page }) => {
  await page.addInitScript(iphoneVoice, true);
  await open(page);
  expect(await spoken(page)).toBe('');
  await page.tap('#aloudBtn'); // nothing has been read yet, so this must not turn it off
  await expect(page.locator('#aloudBtn')).toHaveAttribute('aria-pressed', 'true');
  await expect.poll(() => spoken(page)).toContain('not a diagnosis');

  await page.reload();
  await expect(option(page, 'Mental health')).toBeVisible();
  await option(page, 'Cough or cold').tap();
  await expect.poll(() => spoken(page)).toContain('Who is this for?');
});

test('read aloud turned on in Settings starts right away', async ({ page }) => {
  await page.addInitScript(iphoneVoice, false);
  await open(page);
  await page.tap('#setBtn');
  await page.locator('#aloudChk').check({ force: true });
  await page.tap('#setSave');
  await expect.poll(() => spoken(page)).toContain('Read aloud is on.');
});

test('when the voice never starts, the app says what to try', async ({ page }) => {
  await page.addInitScript(iphoneVoice, false);
  await open(page);
  await page.evaluate(() => { window.muted = true; });
  await page.tap('#aloudBtn');
  await expect(page.locator('#voiceNote')).toContainText('Silent Mode', { timeout: 8000 });
  await page.evaluate(() => { window.muted = false; });
  await page.tap('#aloudBtn');
  await expect(page.locator('#voiceNote')).toBeHidden();
  await page.tap('#aloudBtn');
  await expect.poll(() => spoken(page)).toContain('Read aloud is on.');
});

test('read aloud is heard with Silent Mode on, and leaves the sound settings alone once off', async ({ page }) => {
  await page.addInitScript(iphoneVoice, false);
  await open(page);
  const session = () => page.evaluate(() => navigator.audioSession.type);
  await page.tap('#aloudBtn');
  await expect.poll(() => spoken(page)).toContain('Read aloud is on.');
  expect(await session()).toBe('playback'); // an iPhone plays 'auto' speech silently in Silent Mode
  await page.tap('#aloudBtn');
  await expect(page.locator('#aloudBtn')).toHaveAttribute('aria-pressed', 'false');
  expect(await session()).toBe('auto');
});

test('a voice that is slow to start is not cut off', async ({ page }) => {
  await page.addInitScript(iphoneVoice, false);
  await open(page);
  await page.evaluate(() => { window.slowStart = 4000; }); // an iPhone loading its voice the first time
  await page.tap('#aloudBtn');
  await expect.poll(() => page.evaluate(() => window.spoken[0]), { timeout: 8000 }).toBe('Read aloud is on.');
  await expect(page.locator('#voiceNote')).toBeHidden();
});

test('the 911 button stays on screen when the keyboard covers part of the page', async ({ page }) => {
  await page.addInitScript(() => {
    const view = Object.assign(new EventTarget(), { height: innerHeight, scale: 1 });
    Object.defineProperty(window, 'visualViewport', { value: view });
    window.keyboard = (height, scale = 1) => { Object.assign(view, { height, scale }); view.dispatchEvent(new Event('resize')); };
  });
  await open(page);
  const height = () => page.evaluate(() => document.body.getBoundingClientRect().height);
  const full = await height();
  await page.evaluate(() => window.keyboard(330));
  expect(await height()).toBe(330);
  await expect(page.locator('header a[href="tel:911"]')).toBeInViewport({ ratio: 1 });
  expect((await page.locator('#sendBtn').boundingBox()).y).toBeLessThan(330);
  await page.evaluate(() => window.keyboard(330, 2)); // zoomed in, not a keyboard
  expect(await height()).toBe(full);
  await page.evaluate(() => window.keyboard(innerHeight));
  expect(await height()).toBe(full);
});

test('a trusted contact without a usable phone number is not saved silently', async ({ page }) => {
  await open(page);
  await page.tap('#setBtn');
  await page.fill('#cName', 'Sam');
  await page.fill('#cPhone', '555');
  await page.tap('#setSave');
  await expect(page.locator('#phoneErr')).toContainText('at least 7 digits');
  await expect(page.locator('#cPhone')).toBeFocused();
  await page.fill('#cName', '');
  await page.fill('#cPhone', '+1 555 010 1234');
  await page.tap('#setSave');
  await expect(page.locator('#setModal')).toBeHidden();
  await type(page, 'chest pain');
  await expect(page.locator('.card a[href="tel:+15550101234"]')).toContainText('Call my contact');
});

test('an earlier summary keeps the health details it was made with', async ({ page }) => {
  await open(page);
  const setAge = async (age) => { await page.tap('#setBtn'); await page.fill('#ageIn', age); await page.tap('#setSave'); };
  await setAge('41');
  await type(page, 'chest pain');
  await expect(page.locator('.card')).toHaveCount(1);
  await type(page, 'seizure');
  await expect(page.locator('.card')).toHaveCount(2);
  await setAge('72');
  const summary = async (i) => {
    await page.locator('.card').nth(i).getByRole('button', { name: /summary/i }).tap();
    const text = await page.locator('#sumView').innerText();
    await page.tap('#sumClose');
    return text;
  };
  expect(await summary(0)).toContain('Age: 41');
  expect(await summary(1)).toContain('Age: 72');
});

test('a summary that cannot be copied or shared says so', async ({ page }) => {
  await page.addInitScript(() => {
    const refuse = async () => { throw new DOMException('refused', window.refusal || 'NotAllowedError'); };
    Object.defineProperty(navigator, 'share', { value: refuse, configurable: true });
    Object.defineProperty(navigator, 'clipboard', { value: { writeText: refuse }, configurable: true });
    document.execCommand = () => false;
  });
  await open(page);
  await type(page, 'chest pain');
  await page.getByRole('button', { name: 'Summary for my doctor' }).tap();
  const message = page.locator('#sumMsg');
  await expect(message).toBeHidden();
  await page.locator('#sumCopy').tap();
  await expect(message).toContainText('take a screenshot');
  await expect(page.locator('#sumCopy')).toHaveText('Copy');

  // Closing the share sheet is a choice, not a failure.
  await page.evaluate(() => { window.refusal = 'AbortError'; });
  await page.locator('#sumShare').tap();
  await expect(message).toBeHidden();
  await page.evaluate(() => { window.refusal = 'NotAllowedError'; });
  await page.locator('#sumShare').tap();
  await expect(message).toContainText('take a screenshot');
});

test('phone keyboards fit what is being typed', async ({ page }) => {
  await open(page);
  await expect(page.locator('#input')).toHaveAttribute('enterkeyhint', 'send');
  await expect(page.locator('#ageIn')).toHaveAttribute('inputmode', 'numeric');
  // Safari zooms in on fields with text smaller than 16px.
  const small = await page.evaluate(() => [...document.querySelectorAll('input:not([type=checkbox]),textarea,select')]
    .filter((e) => parseFloat(getComputedStyle(e).fontSize) < 16).map((e) => e.id));
  expect(small).toEqual([]);
});

test('on a wide screen the chat scrolls from the side margins too', async ({ page, browserName, isMobile }) => {
  test.skip(browserName === 'webkit' && isMobile, 'mobile WebKit has no mouse wheel');
  await page.setViewportSize({ width: 1200, height: 500 });
  await open(page);
  await type(page, 'sore throat');
  const stream = page.locator('#stream');
  await expect.poll(() => stream.evaluate((el) => el.scrollTop)).toBeGreaterThan(0);
  await page.waitForTimeout(600);
  await page.mouse.move(40, 250);
  await page.mouse.wheel(0, -2000);
  await expect.poll(() => stream.evaluate((el) => el.scrollTop)).toBe(0);
});

test('the 911 buttons keep an edge in high contrast mode', async ({ page, browserName }) => {
  test.skip(browserName === 'webkit', 'Safari has no forced colors mode');
  await page.emulateMedia({ forcedColors: 'active' });
  await open(page);
  await type(page, 'chest pain');
  for (const selector of ['header .call911', '.card .callbtn']) {
    await expect(page.locator(selector)).toHaveCSS('border-top-width', '3px');
  }
});

test('a double tap answers only one question', async ({ page }) => {
  await open(page);
  await type(page, 'I have a cough');
  await answer(page, /^Adult$/);
  await option(page, /^No$/).evaluate((button) => { button.click(); button.click(); });
  await expect(option(page, /^No$/)).toBeVisible();
  expect(await page.evaluate('state.qIndex')).toBe(1);
});

test('a fever in a baby under 3 months leads to urgent care, with no medicine advice', async ({ page }) => {
  await open(page);
  await type(page, 'fever');
  await answer(page, 'under 3');
  for (const name of [/^No$/, /^No$/, /^Yes$/, /^No$/, /^No$/, /^No$/]) await answer(page, name);
  await option(page, /^No$/).tap();
  await expect(page.locator('.card').first()).toContainText(/urgent care today/i);
  await expect(stream(page)).not.toContainText(/over-the-counter/i);
});

test('a fever with an emergency sign in pregnancy opens the 911 screen', async ({ page }) => {
  await open(page);
  await type(page, 'fever');
  await answer(page, 'Pregnant');
  await option(page, /^Yes$/).tap();
  await expect(page.locator('.card')).toContainText(/call 911 now/i);
});

test('the last answer can be changed, before and after the result', async ({ page }) => {
  await open(page);
  await type(page, 'I have a cough');
  await answer(page, /^Adult$/);
  await expect(option(page, /^No$/)).toBeVisible();
  await expect(option(page, 'Change last answer')).toHaveCount(0);
  await answer(page, 'Not sure');
  const scoreAfterFirst = await page.evaluate('state.score');
  await answer(page, 'Change last answer');
  expect(await page.evaluate('[state.qIndex, state.answers.length].join()')).toBe('0,0');
  expect(await page.evaluate('state.score')).toBeLessThan(scoreAfterFirst);
  for (let i = 0; i < 4; i++) await answer(page, /^No$/);
  await option(page, 'No, or').tap();
  await expect(page.locator('.card')).toContainText(/self-care/i);

  await page.locator('.restart', { hasText: 'Change last answer' }).tap();
  await expect(page.locator('.card')).toHaveCount(0);
  await option(page, 'Yes, I').tap();
  await expect(page.locator('.card')).not.toContainText(/self-care/i);
  await expect(page.locator('.card')).toHaveCount(1);
});

test('typing during the greeting is not talked over', async ({ page }) => {
  // The greeting takes its longest and the 911 screen its shortest time to appear.
  await page.addInitScript(() => { let calls = 0; Math.random = () => (calls++ ? 0 : 0.999); });
  await page.goto('/');
  await type(page, 'chest pain');
  await expect(page.locator('.card')).toContainText(/call 911 now/i);
  await page.waitForTimeout(2000);
  await expect(page.locator('.opt:enabled')).toHaveCount(0);
  await expect(page.locator('.card .callbtn')).toBeInViewport({ ratio: 1 });
});

test('a slow AI answer never continues past an emergency', async ({ page }) => {
  await page.addInitScript(() => {
    window.claude = { complete: () => new Promise((resolve) => { window.replyNow = () => resolve('{"emergency":false,"emergencyReason":"","category":"skin","restated":"a rash"}'); }) };
  });
  await open(page);
  await type(page, 'something odd');
  await page.waitForFunction(() => window.replyNow);
  await type(page, 'I can’t breathe');
  await expect(page.locator('.card')).toContainText(/call 911 now/i);
  await page.evaluate(() => window.replyNow());
  await page.waitForTimeout(2000);
  await expect(page.locator('.opt:enabled')).toHaveCount(0);
  expect(await page.evaluate('state.phase')).toBe('done');
});

test('questions can be answered by typing or speaking', async ({ page }) => {
  await open(page);
  await type(page, 'I have a cough');
  await answer(page, /^Adult$/);
  for (const [index, words] of ['nope', 'nah', 'No.', 'not at all'].entries()) {
    await expect(option(page, /^No$/)).toBeVisible();
    await type(page, words);
    await expect.poll(() => page.evaluate('state.answers.length')).toBe(index + 1);
  }
  await expect(option(page, 'No, or')).toBeVisible();
  await type(page, 'yeah');
  await expect(page.locator('.card')).toBeVisible();
  expect(await page.evaluate('state.answers.map((a) => a.val).join() + "|" + (state.condBump > 0) + "|" + state.words')).toBe('false,false,false,false|true|I have a cough');
  expect(await page.evaluate(() => ['I don’t know', 'Claro', 'no, since Monday'].map((t) => window.eval('typedReply')(t)))).toEqual(['unsure', 'yes', null]);
  const kinds = await page.evaluate(() => Object.fromEntries([
    'I think so', 'She does', 'Creo que sí', 'Not at all', "No, it doesn't", 'Nunca', "I don't think so", 'A little', 'A veces',
  ].map((t) => [t, window.eval('typedReply')(t)])));
  expect(kinds).toEqual({
    'I think so': 'yes', 'She does': 'yes', 'Creo que sí': 'yes', 'Not at all': 'no', "No, it doesn't": 'no', Nunca: 'no',
    "I don't think so": 'unsure', 'A little': 'unsure', 'A veces': 'unsure',
  });
});

test('a trusted contact added from the 911 screen gets a call button at once', async ({ page }) => {
  await open(page);
  await type(page, 'chest pain');
  await page.locator('.card').getByRole('button', { name: 'Add a trusted contact' }).tap();
  await page.fill('#cName', 'Sam <b>');
  await page.fill('#cPhone', '(555) 010-1234');
  await page.tap('#setSave');
  await expect(page.locator('.card a[href="tel:5550101234"]')).toContainText('Sam <b>');
  await expect(page.locator('.card a[href^="sms:5550101234"]')).toHaveAttribute('href', /chest%20pain/);
  await expect(page.locator('.card a[href="tel:5550101234"]')).toBeFocused();
  const text = decodeURIComponent(await page.locator('.card a[href^="sms:555"]').first().getAttribute('href'));
  expect(text).toMatch(/body=I may need help right away\. Please call me\.\n\nHomeTriage check/);
});

const withAI = (page, reply) => page.addInitScript((r) => {
  window.claude = { complete: () => (r === null ? new Promise(() => {}) : Promise.resolve(r)) };
}, reply);

test('988 is shown when the AI notices self-harm that no keyword matched', async ({ page }) => {
  await withAI(page, '{"emergency":true,"selfHarm":true,"emergencyReason":"You may be in crisis.","category":"mentalHealth","restated":""}');
  await open(page);
  await type(page, 'everyone would manage fine without me');
  await expect(page.locator('.card a[href="tel:988"]')).toBeVisible();
});

test('a second problem in the description gets its own check', async ({ page }) => {
  await open(page);
  await type(page, 'I have a cough and a headache');
  await answer(page, /^Adult$/);
  const finish = async (cards) => {
    await expect(option(page, /^No$/)).toBeVisible();
    for (let i = 0; i < 8 && await page.locator('.card').count() < cards; i++) {
      const before = await page.locator('.opt').count();
      await option(page, /^No$|^No, or/).tap();
      await expect.poll(async () => (await page.locator('.opt').count()) > before || (await page.locator('.card').count()) >= cards).toBe(true);
    }
    await expect(page.locator('.card')).toHaveCount(cards);
  };
  await finish(1);
  await option(page, 'Check: cough').tap();
  await expect(option(page, /^Not sure$/)).toBeVisible();
  await finish(2);
  await expect(option(page, 'Check:')).toHaveCount(0);
});

test('every category button starts its own questions', async ({ page }) => {
  await open(page);
  const start = { 'Physical pain or injury': 'injury', 'Muscle, joint or back': 'musculoskeletal', 'Mental health': 'mentalHealth', 'Cough or cold': 'respiratory', 'Stomach or nausea': 'gi' };
  const more = { Headache: 'head', 'Skin / rash / wound': 'skin', 'Eyes / vision': 'eye', 'Ear / hearing': 'ear', 'Tooth / mouth': 'dental', Allergies: 'allergy', 'Dizziness / faint': 'dizziness', 'Urinary / burning': 'urinary', 'Just feel unwell': 'general' };
  // Taps every button that is on screen, one after the other, each time as a new visit.
  const tapAll = () => page.evaluate(() => Object.fromEntries([...document.querySelectorAll('.opt:enabled')]
    .map((button) => {
      window.eval('newVisit()');
      button.disabled = false;
      button.click();
      return [button.textContent, window.eval('state.cluster')];
    }).filter(([, cluster]) => cluster)));
  expect(await tapAll()).toEqual(start);
  await page.reload();
  await expect(option(page, 'Mental health')).toBeVisible();
  await type(page, 'something odd');
  await expect(option(page, 'Just feel unwell')).toBeVisible();
  await expect(page.locator('.msg.bot').last()).toContainText('If it could be an emergency, call 911 now.');
  expect(await tapAll()).toEqual({ ...start, ...more });
});

test('a health condition makes a result more urgent, and the summary lists it', async ({ page }) => {
  await open(page);
  await page.tap('#setBtn');
  await page.fill('#ageIn', '70');
  await page.check('#condBox input[value="heart"]');
  await page.tap('#setSave');
  await type(page, 'I feel dizzy');
  await answer(page, /^Adult$/);
  for (let i = 0; i < 8 && !(await page.locator('.card').count()); i++) await answer(page, /^No$/);
  await expect(page.locator('.card')).toContainText('Seek urgent care today');
  await expect(page.locator('.card')).toContainText('Your age or health conditions');
  await page.getByRole('button', { name: 'Summary for my doctor' }).tap();
  await expect(page.locator('#sumView')).toContainText('Age: 70');
  await expect(page.locator('#sumView')).toContainText('Heart condition');
});

test('voice typing adds to what is written, and nothing is sent until the person sends it', async ({ page }) => {
  await page.addInitScript(() => {
    window.SpeechRecognition = class {
      start() { window.mic = this; }
      stop() { this.onend(); }
    };
  });
  await open(page);
  await page.fill('#input', 'Since Monday');
  await page.tap('#micBtn');
  await expect(page.locator('#micBtn')).toHaveClass(/rec/);
  await page.evaluate(() => window.mic.onresult({ results: [[{ transcript: 'I have a ' }], [{ transcript: 'cough' }]] }));
  await expect(page.locator('#input')).toHaveValue('Since Monday I have a cough');
  await page.tap('#micBtn');
  await expect(page.locator('#micBtn')).not.toHaveClass(/rec/);
  await expect(page.locator('.msg.me')).toHaveCount(0);
  await page.evaluate(() => window.mic.onerror({ error: 'not-allowed' }));
  await expect(page.locator('.msg.bot').last()).toContainText(/microphone/i);
});

test('Enter sends, and Shift+Enter starts a new line', async ({ page }) => {
  await open(page);
  await page.focus('#input');
  await page.keyboard.type('I have');
  await page.keyboard.press('Shift+Enter');
  await page.keyboard.type('a cough');
  await expect(page.locator('.msg.me')).toHaveCount(0);
  await page.keyboard.press('Enter');
  await answer(page, /^Adult$/);
  await expect(page.locator('.msg.me')).not.toHaveCount(0);
  await expect(option(page, /^No$/)).toBeVisible();
});

test('the AI also reads what is typed in the middle of the questions', async ({ page }) => {
  await page.addInitScript(() => {
    window.claude = { complete: async (prompt) => (prompt.includes('all going dark')
      ? '{"emergency":true,"emergencyReason":"This needs help now.","category":"unknown"}'
      : '{"emergency":false,"category":"respiratory","restated":""}') };
  });
  await open(page);
  await type(page, 'I have a cough');
  await answer(page, /^Adult$/);
  await expect(option(page, /^No$/)).toBeVisible();
  await type(page, 'since Monday');
  await expect(stream(page)).toContainText('Please use the buttons above');
  await expect(page.locator('.card')).toHaveCount(0);
  await type(page, 'now it is all going dark');
  await expect(page.locator('.card')).toContainText('This needs help now.');
  await expect(page.locator('.opt:enabled')).toHaveCount(0);
});

for (const [problem, reply] of [['has no category', '{"emergency":false,"category":"unknown","restated":""}'], ['is not JSON', 'Sorry, I can’t help.']]) {
  test(`keywords take over when the AI's reply ${problem}`, async ({ page }) => {
    await withAI(page, reply);
    await open(page);
    await type(page, 'I have a cough');
    await expect(option(page, /^Adult$/)).toBeVisible();
    expect(await page.evaluate('state.cluster')).toBe('respiratory');
  });
}

for (const reply of ['Sorry, I cannot help.', 'null', '{"category":"toString"}', '{"category":"unknown","restated":{"a":1}}']) {
  test(`keywords take over when the AI replies ${reply}`, async ({ page }) => {
    await withAI(page, reply);
    await open(page);
    await type(page, 'I have a cough');
    await answer(page, /^Adult$/);
    await expect(option(page, /^No$/)).toBeVisible();
    await expect(stream(page)).toContainText('cough, cold or sore throat');
    await expect(stream(page)).not.toContainText('object');
  });
}

test('keywords take over when the AI never answers', async ({ page }) => {
  await page.clock.install();
  await withAI(page, null);
  await page.goto('/');
  await page.clock.runFor(3000);
  await type(page, 'I have a cough');
  await page.clock.runFor(16000);
  await page.clock.runFor(3000);
  await expect(option(page, /^Adult$/)).toBeVisible();
});

test('Spanish leaves no English behind', async ({ page }) => {
  await open(page);
  await page.tap('#setBtn');
  await page.selectOption('#langSel', 'es');
  await page.tap('#setSave');
  await expect(option(page, 'Salud mental')).toBeVisible();
  await type(page, 'tengo tos');
  await answer(page, /^Adulto$/);
  await expect(option(page, /^No$/)).toBeVisible();
  for (let i = 0; i < 4; i++) await answer(page, /^No$/);
  await option(page, 'No, o').tap();
  await expect(page.locator('.card').first()).toBeVisible();
  await expect(stream(page)).not.toContainText(/\b(the|your|with|and)\b/i);
});

test('display choices are remembered, and the largest text still fits', async ({ page }) => {
  await open(page);
  await page.tap('#setBtn');
  await page.selectOption('#sizeSel', '1.5');
  await page.check('#darkChk');
  await page.tap('#setSave');
  await page.reload();
  await expect(option(page, 'Mental health')).toBeVisible();
  expect(await page.evaluate('SIZE + DARK')).toBe('1.5true');
  expect(await widthFits(page)).toBe(true);
  await expect(page.locator('.call911')).toBeInViewport({ ratio: 1 });
});

test('what the AI writes is shown as text, never as HTML', async ({ page }) => {
  await page.addInitScript(() => {
    window.claude = { complete: async () => '{"emergency":false,"emergencyReason":"","category":"skin","restated":"odd <img src=x>"}' };
  });
  await open(page);
  await type(page, 'weird feeling');
  await expect(stream(page)).toContainText('<img src=x>');
  await expect(page.locator('#stream img')).toHaveCount(0);
});

test('a voice that ends at once counts as silent, and Settings shows it', async ({ page }) => {
  await page.addInitScript(iphoneVoice, false);
  await open(page);
  await page.evaluate(() => { window.quick = true; });
  await page.tap('#aloudBtn');
  await expect(page.locator('#voiceNote')).toContainText('Silent Mode');
  await page.tap('#setBtn');
  await expect(page.locator('#version')).toHaveText(/^Version \d+\.\d+\.\d{4} · 🔊 ✗ 1$/);
});

test('an open app loads a newer version when someone comes back, but never during a visit', async ({ page }) => {
  const state = { published: Date.parse('2026-12-27T10:00:00Z') };
  const server = start(0, state);
  await once(server, 'listening');
  const back = () => page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
  try {
    await page.goto(`http://localhost:${server.address().port}/`);
    await expect(option(page, 'Mental health')).toBeVisible();
    await page.evaluate(() => navigator.serviceWorker.ready.then(() => true));
    await expect.poll(() => page.evaluate(() => !!navigator.serviceWorker.controller)).toBe(true);
    await page.evaluate(() => { window.old = true; });
    await back();
    await page.waitForTimeout(500);
    expect(await page.evaluate(() => window.old)).toBe(true); // same version

    state.published += 60000;
    await page.fill('#input', 'I have a');
    await back();
    await page.waitForTimeout(500);
    expect(await page.evaluate(() => window.old)).toBe(true); // someone is typing

    await page.fill('#input', '');
    await type(page, 'I have a cough');
    await back();
    await page.waitForTimeout(500);
    expect(await page.evaluate(() => window.old)).toBe(true); // a visit has started

    await page.evaluate(() => start());
    await expect(option(page, 'Mental health')).toBeVisible();
    await back();
    await expect.poll(() => page.evaluate(() => window.old).catch(() => true)).toBeUndefined();
    await expect(option(page, 'Mental health')).toBeVisible();
  } finally {
    server.closeAllConnections();
    server.close();
  }
});

test('feedback is offered with a result and in Settings, but not on the 911 screen', async ({ page }) => {
  await open(page);
  await type(page, 'I have a cough');
  await answer(page, /^Adult$/);
  for (let i = 0; i < 4; i++) await answer(page, /^No$/);
  await option(page, 'No, or').tap();
  await expect(page.locator('.card .feedback')).toHaveAttribute('href', /^https:\/\/github\.com\/.*\/issues\/new\/choose$/);
  await page.tap('#setBtn');
  await page.locator('#lblFeedback').tap();
  await expect(page.locator('#feedbackText')).toContainText('leave out your name and health details');
  await page.keyboard.press('Escape');
  await type(page, 'chest pain');
  await expect(page.locator('.card').last()).toContainText(/call 911 now/i);
  await expect(page.locator('.card').last().locator('.feedback')).toHaveCount(0);
});

test('works without a connection after the first visit', async ({ page }) => {
  // Shuts the server down. Playwright's offline switch can't reload a page in WebKit.
  const server = start(0);
  await once(server, 'listening');
  const url = `http://localhost:${server.address().port}/`;
  await page.goto(url);
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => true));
  await expect.poll(() => page.evaluate(() => !!navigator.serviceWorker.controller)).toBe(true);
  server.closeAllConnections();
  await new Promise((resolve) => { server.close(resolve); });
  await page.goto(url);
  await expect(option(page, 'Mental health')).toBeVisible();
  await type(page, 'I can’t breathe');
  await expect(page.locator('.card')).toContainText(/call 911 now/i);
});

test('says when there is no connection', async ({ page, context }) => {
  await open(page);
  await expect(page.locator('#offline')).toBeHidden();
  await context.setOffline(true);
  await expect(page.locator('#offline')).toBeVisible();
  await context.setOffline(false);
  await expect(page.locator('#offline')).toBeHidden();
});

for (const problem of ['stalled', 'broken']) {
  test(`opens the saved copy when the connection is ${problem}`, async ({ page }) => {
    const state = {};
    const server = start(0, state);
    await once(server, 'listening');
    const url = `http://localhost:${server.address().port}/`;
    try {
      await page.goto(url);
      await page.evaluate(() => navigator.serviceWorker.ready.then(() => true));
      await expect.poll(() => page.evaluate(() => !!navigator.serviceWorker.controller)).toBe(true);
      state[problem] = true;
      await page.goto(url, { waitUntil: 'commit', timeout: 10000 });
      await expect(option(page, 'Mental health')).toBeVisible({ timeout: 10000 });
    } finally {
      server.closeAllConnections();
      server.close();
    }
  });
}

test('settings can be saved or closed without scrolling', async ({ page }) => {
  await open(page);
  await page.tap('#setBtn');
  await expect(page.locator('#setSave')).toBeInViewport({ ratio: 1 });
  await page.check('#darkChk');
  await page.tap('#setClose');
  await expect(page.locator('#setModal')).toBeHidden();
  expect(await page.evaluate('DARK')).toBe(false);
});

test('printing shows the summary when it is open, and otherwise the conversation', async ({ page }) => {
  await open(page);
  await type(page, 'chest pain');
  await expect(page.locator('.card')).toBeVisible();
  await page.emulateMedia({ media: 'print' });
  await expect(page.locator('.card')).toBeVisible();
  await expect(page.locator('#sumModal')).toBeHidden();
  await page.emulateMedia({ media: null });
  await page.locator('.card').getByRole('button', { name: /summary/i }).tap();
  await expect(page.locator('#sumPrint')).toBeInViewport({ ratio: 1 });
  await page.emulateMedia({ media: 'print' });
  await expect(page.locator('#sumView')).toContainText('chest pain');
  await expect(page.locator('.card')).toBeHidden();
  await expect(page.locator('#sumPrint')).toBeHidden();
});

test('dark mode follows the phone until someone chooses', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await open(page);
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.tap('#setBtn');
  await page.uncheck('#darkChk');
  await page.tap('#setSave');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
});

test('Back closes an open screen and keeps the visit', async ({ page }) => {
  await open(page);
  await type(page, 'I have a cough');
  await answer(page, /^Adult$/);
  await answer(page, /^No$/);
  await page.tap('#setBtn');
  await page.evaluate(() => history.back());
  await expect(page.locator('#setModal')).toBeHidden();
  expect(await page.evaluate('state.answers.length')).toBe(1);

  // Closing with the button leaves nothing behind for Back to undo.
  const before = await page.evaluate(() => history.state);
  await page.tap('#setBtn');
  await page.tap('#setClose');
  await expect.poll(() => page.evaluate(() => history.state)).toEqual(before);
  await page.tap('#setBtn');
  await expect(page.locator('#setModal')).toBeVisible();
  await page.evaluate(() => history.back());
  await expect(page.locator('#setModal')).toBeHidden();
});

test('the keyboard stays inside an open dialog and returns when it closes', async ({ page }) => {
  await open(page);
  await page.focus('#setBtn');
  await page.keyboard.press('Enter');
  await expect(page.locator('#setModal')).toBeVisible();
  for (let i = 0; i < 25; i++) {
    await page.keyboard.press('Tab');
    expect(await page.evaluate(() => document.activeElement === document.body
      || !!document.activeElement.closest('#setModal'))).toBe(true);
  }
  await page.keyboard.press('Escape');
  await expect(page.locator('#setBtn')).toBeFocused();
});

for (const dark of [false, true]) {
  test(`no known accessibility problems, ${dark ? 'dark' : 'light'}`, async ({ page }) => {
    await page.addInitScript((d) => localStorage.setItem('hometriage-display',
      JSON.stringify({ lang: 'en', size: '1', dark: d })), dark);
    const audit = async (screen) => {
      await page.evaluate(() => Promise.all(document.getAnimations().map((a) => a.finished.catch(() => {}))));
      const problems = await page.evaluate(() => window.axe.run().then((r) => r.violations.map((v) => `${v.id}: ${v.nodes[0].target}`)));
      expect(problems, screen).toEqual([]);
    };
    await open(page);
    await page.evaluate(axe);
    await audit('start');
    await page.tap('#setBtn');
    await audit('settings');
    await page.keyboard.press('Escape');
    await type(page, 'chest pain');
    await expect(page.locator('.card')).toBeVisible();
    await audit('911');
  });
}

test('French leaves no English behind', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('hometriage-display', JSON.stringify({ lang: 'fr', size: '1' })));
  await page.goto('/');
  await expect(option(page, 'Santé mentale')).toBeVisible();
  await type(page, 'je tousse');
  await answer(page, /^Adulte$/);
  await expect(option(page, /^Non$/)).toBeVisible();
  for (let i = 0; i < 4; i++) await answer(page, /^Non$/);
  await option(page, 'Non, ou').tap();
  await expect(page.locator('.card').first()).toBeVisible();
  await expect(stream(page)).not.toContainText(/\b(the|your|with|and)\b/i);
});

test('the questions for a baby are in French', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('hometriage-display', JSON.stringify({ lang: 'fr', size: '1' })));
  await page.goto('/');
  await expect(option(page, 'Santé mentale')).toBeVisible();
  await type(page, 'fièvre');
  await answer(page, /^Bébé de moins de 3 mois$/);
  for (let i = 0; i < 2; i++) await answer(page, /^Non$/);
  await expect(stream(page)).toContainText('38 °C');
  await expect(stream(page)).not.toContainText(/\b(the|your|with|and)\b/i);
});

test('"je n’arrive pas à respirer" opens the 911 screen in French', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('hometriage-display', JSON.stringify({ lang: 'fr', size: '1' })));
  await page.goto('/');
  await expect(option(page, 'Santé mentale')).toBeVisible();
  await type(page, 'je n’arrive pas à respirer');
  await expect(page.locator('.card a.callbtn[href="tel:911"]')).toBeInViewport({ ratio: 1 });
});

test('the package demo shows the result as someone types', async ({ page }) => {
  await page.goto('/packages/emergency-red-flags/demo.html');
  const result = page.locator('#result');
  await expect(result).toContainText('"breathing"');
  await page.fill('#text', 'I have a mild cough');
  await expect(result).toContainText('"emergency": false');
  await page.evaluate(axe);
  expect(await page.evaluate(() => window.axe.run().then((r) => r.violations.map((v) => v.id)))).toEqual([]);
});

test('a message taller than the screen is shown from its top', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 420 });
  await open(page);
  await type(page, 'something odd');
  await expect(option(page, 'Just feel unwell')).toBeAttached();
  await expect(page.getByText('If it could be an emergency, call 911 now.')).toBeInViewport({ ratio: 1 });
});

test('the keyboard and screen reader keep their place after an answer', async ({ page }) => {
  await open(page);
  await expect(page.locator('body')).toBeFocused(); // so that the greeting is read first
  await type(page, 'cough');
  await answer(page, /^Adult$/);
  await answer(page, 'No');
  const answers = page.getByRole('group').last();
  await expect(answers).toContainText('Change last answer');
  await expect(answers).toBeFocused();
  await type(page, 'chest pain');
  await expect(page.locator('.card.red .tier')).toBeFocused();
  await expect(page.getByRole('img', { name: 'You' }).last()).toBeVisible();
});

test('an answer that starts with yes counts, and its details reach the summary', async ({ page }) => {
  await open(page);
  await type(page, 'cough');
  await answer(page, /^Adult$/);
  await expect(option(page, 'Yes')).toBeVisible();
  await type(page, 'Yes, since Monday');
  await expect(page.locator('.msg.bot').last()).toContainText('short of breath');
  await type(page, 'no but it hurts a bit');
  await expect(page.locator('.msg.bot').last()).toContainText("couldn't read that as an answer");
  await answer(page, 'No');
  await answer(page, 'No');
  await answer(page, 'No');
  await page.getByRole('button', { name: 'Summary for my doctor' }).tap();
  await expect(page.locator('#sumView')).toContainText('Yes, since Monday');
  await expect(page.locator('#sumView')).toContainText('Answered yes');
});

test('the app answers in the language someone types', async ({ page }) => {
  await open(page);
  await type(page, 'tengo tos desde ayer');
  await expect(page.getByText('Cambié a español.')).toBeVisible();
  await answer(page, /^Adulto$/);
  await expect(option(page, 'No sé')).toBeVisible();
  await expect(page.locator('html')).toHaveAttribute('lang', 'es');
  await page.reload();
  await expect(option(page, 'Mental health')).toBeVisible();
  await type(page, 'mi mama no puede respirar');
  await expect(page.locator('.card.red')).toContainText('Toque para llamar al 911');
  await expect(page.getByText('Cambié a español.')).toHaveCount(0);
  await type(page, 'I have a cough since Monday');
  await expect(page.getByText("I've switched to English.")).toBeVisible();
  await page.reload();
  await expect(option(page, 'Mental health')).toBeVisible();
  await type(page, "je n'arrive plus à respirer");
  await expect(page.locator('html')).toHaveAttribute('lang', 'fr');
  await expect(page.locator('.card.red')).toBeVisible();
});
