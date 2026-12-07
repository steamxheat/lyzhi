import assert from 'node:assert/strict';
import { stat } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import { chromium, devices } from 'playwright';

const url = 'http://127.0.0.1:4173/';
const chromiumOptions = { channel: 'chrome', headless: true };
const browser = await chromium.launch({ ...chromiumOptions, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const noWebGL = await chromium.launch({ ...chromiumOptions, args: ['--disable-webgl'] });
const failures = [];
let passed = 0;

async function scenario(name, run, instance = browser, contextOptions = {}) {
  const context = await instance.newContext(contextOptions);
  const page = await context.newPage();
  const errors = [];
  const resources = [];
  page.setDefaultTimeout(7500);
  page.on('pageerror', error => errors.push(error.message));
  page.on('response', response => {
    if (response.url().startsWith(url) && response.status() >= 400) resources.push(response.url());
  });
  try {
    await run(page, context);
    assert.deepEqual(errors, []);
    assert.deepEqual(resources, []);
    passed++;
    console.log(`✔ ${name}`);
  } catch (error) {
    failures.push(name);
    console.error(`✘ ${name}\n${error.stack}`);
  } finally {
    await context.close();
  }
}

const button = (page, name) => page.getByRole('button', { name, exact: true });
const select = (page, label) => page.getByText(label, { exact: true }).click();
const yes = page => button(page, 'Да, пойдём').click();
const next = page => button(page, 'Дальше').click();
const step = async (page, label) => assert.equal(await page.locator('section:not([hidden]) h1').innerText(), label);

async function finish(page, meal = 'Суши и роллы', midnight = 'Дома с Бубликом') {
  await select(page, meal);
  await next(page);
  await select(page, midnight);
  await button(page, 'Открыть открытку').click();
  await page.locator('.final-print img').evaluate(image => image.decode());
  assert.equal(await page.locator('.itinerary-row').count(), 3);
}

await scenario('animated WebGL postcard and manual spin', async page => {
  await page.goto(url);
  await page.locator('.scene-window.live').waitFor();
  await button(page, 'Покрутить Бублика').click();
  assert.ok(await page.locator('#winter-scene').evaluate(canvas => canvas.width > 0));
  assert.equal(await page.locator('.flake').count(), 34);
});

await scenario('first view works without WebGL', async page => {
  await page.goto(url);
  assert.ok(await page.locator('#scene-window .scene-poster').isVisible());
  assert.ok(await button(page, 'Покрутить Бублика').isHidden());
  await yes(page);
  await step(page, 'Куда пойдём?');
}, noWebGL);

await scenario('reduced motion uses the black-eyed still', async page => {
  await page.goto(url);
  assert.equal(await page.locator('.scene-window.live').count(), 0);
  assert.ok(await page.locator('#scene-window .scene-poster').isVisible());
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.locator('.scene-window.live').waitFor();
}, browser, { reducedMotion: 'reduce' });

await scenario('decline, back, then accept', async page => {
  await page.goto(url);
  await button(page, 'Давай в другой раз').click();
  await step(page, 'Такого выбора нету.');
  assert.ok(await page.locator('.rider-window .scene-poster').isVisible());
  await button(page, 'К открытке').click();
  await yes(page);
  await step(page, 'Куда пойдём?');
}, browser, { reducedMotion: 'reduce' });

await scenario('keyboard focus and disabled continue', async page => {
  await page.goto(url);
  await yes(page);
  assert.ok(await button(page, 'Дальше').isDisabled());
  assert.equal(await page.evaluate(() => document.activeElement.id), 'chapter-title');
  await page.keyboard.press('Tab');
  assert.equal(await page.locator(':focus').getAttribute('type'), 'radio');
  await page.keyboard.press('Space');
  assert.ok(await button(page, 'Дальше').isEnabled());
}, browser, { reducedMotion: 'reduce' });

await scenario('cinema branch, reload, back, and verified showtime', async page => {
  await page.goto(url);
  await yes(page);
  await select(page, 'Спрячемся в кино');
  await next(page);
  await step(page, 'Что посмотрим?');
  assert.equal(await page.getByRole('radio').count(), 6);
  await select(page, 'Глобус: Двенадцатая ночь');
  await next(page);
  await page.goBack();
  assert.ok(await page.locator('input[value=globe]').isChecked());
  await page.reload();
  assert.ok(await page.locator('input[value=globe]').isChecked());
  await next(page);
  await finish(page);
  assert.match(await page.locator('.itinerary').innerText(), /17:00 · Аврора/);
}, browser, { reducedMotion: 'reduce' });

await scenario('switching from cinema to a walk removes a stale film', async page => {
  await page.goto(url);
  await yes(page);
  await select(page, 'Спрячемся в кино');
  await next(page);
  await select(page, 'Глобус: Двенадцатая ночь');
  await button(page, 'Назад').click();
  await select(page, 'Огни и ярмарка');
  await next(page);
  await step(page, 'Что будем есть?');
  await finish(page, 'Домашний стол', 'У огней в центре');
  assert.match(await page.locator('.itinerary').innerText(), /Огни и ярмарка/);
  assert.doesNotMatch(await page.locator('.itinerary').innerText(), /Аврора/);
}, browser, { reducedMotion: 'reduce' });

await scenario('plan is copied with the right date and choices', async (page, context) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.addInitScript(() => Object.defineProperty(navigator, 'share', { value: undefined }));
  await page.goto(url);
  await yes(page);
  await select(page, 'Новая Голландия');
  await next(page);
  await finish(page, 'Хинкали и хачапури');
  await button(page, 'Поделиться планом').click();
  await page.getByText('План скопирован.', { exact: false }).waitFor();
  const clipboard = await page.evaluate(() => navigator.clipboard.readText());
  assert.match(clipboard, /31 декабря 2026.*\n\nКуда идём — Новая Голландия/s);
  assert.match(clipboard, /Хинкали и хачапури/);
}, browser, { reducedMotion: 'reduce' });

await scenario('native share dismissal preserves the plan', async page => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'share', { value: async data => {
      window.sentPlan = data;
      throw new DOMException('Canceled', 'AbortError');
    } });
  });
  await page.goto(url);
  await yes(page);
  await select(page, 'Зимняя прогулка');
  await next(page);
  await finish(page, 'Бургеры', 'Короткая прогулка');
  await button(page, 'Поделиться планом').click();
  assert.match(await page.evaluate(() => window.sentPlan.text), /Бургеры/);
  assert.ok(await page.getByRole('textbox').isHidden());
}, browser, { reducedMotion: 'reduce' });

await scenario('blocked storage and clipboard have a manual fallback', async page => {
  await page.addInitScript(() => {
    Object.defineProperty(Storage.prototype, 'setItem', { value: () => { throw new Error('Blocked'); } });
    Object.defineProperty(navigator, 'clipboard', { value: undefined });
    Object.defineProperty(navigator, 'share', { value: undefined });
  });
  await page.goto(url);
  await yes(page);
  await select(page, '«Щелкунчик» в театре');
  await next(page);
  await finish(page, 'Пицца', 'Решим вдвоём');
  await button(page, 'Поделиться планом').click();
  const textBox = page.getByRole('textbox');
  await textBox.waitFor();
  assert.match(await textBox.inputValue(), /Михайловский театр · 18:00/);
}, browser, { reducedMotion: 'reduce' });

const previewIds = Array.from({ length: 7 }, (_, index) => 1974768177 + index * 10);
const previewHost = 'https://test.dzcdn.net';

async function stubPreviews(page, durationSeconds = .3) {
  const count = Math.round(16000 * durationSeconds);
  const clip = Buffer.alloc(44 + count * 2);
  clip.write('RIFF', 0);
  clip.writeUInt32LE(clip.length - 8, 4);
  clip.write('WAVEfmt ', 8);
  clip.writeUInt32LE(16, 16);
  clip.writeUInt16LE(1, 20);
  clip.writeUInt16LE(1, 22);
  clip.writeUInt32LE(16000, 24);
  clip.writeUInt32LE(32000, 28);
  clip.writeUInt16LE(2, 32);
  clip.writeUInt16LE(16, 34);
  clip.write('data', 36);
  clip.writeUInt32LE(count * 2, 40);
  for (let i = 0; i < count; i++) clip.writeInt16LE(Math.round(600 * Math.sin(i * .15)), 44 + i * 2);
  const played = [];
  await page.route('https://api.deezer.com/**', route => {
    const callback = new URL(route.request().url()).searchParams.get('callback');
    const data = previewIds.map(id => ({ id, preview: `${previewHost}/${id}.wav` }));
    return route.fulfill({ contentType: 'application/javascript', body: `${callback}(${JSON.stringify({ data })});` });
  });
  await page.route(`${previewHost}/**`, route => {
    played.push(Number(new URL(route.request().url()).pathname.split('.')[0].slice(1)));
    return route.fulfill({ contentType: 'audio/wav', headers: { 'Access-Control-Allow-Origin': '*' }, body: clip });
  });
  return played;
}

await scenario('music starts on the first ordinary tap and plays all seven previews without repeats', async page => {
  const played = await stubPreviews(page);
  await page.goto(url);
  assert.equal(played.length, 0);
  await yes(page);
  await page.locator('#music-toggle.is-playing').waitFor();
  for (let index = 0; index < 70 && played.length < 7; index++) await new Promise(resolve => setTimeout(resolve, 55));
  assert.equal(new Set(played.slice(0, 7)).size, 7);
}, browser, { reducedMotion: 'reduce' });

await scenario('music volume persists, closing the panel keeps playing, and Pause keeps it paused', async page => {
  await stubPreviews(page, 8);
  await page.goto(url);
  await page.locator('#music-toggle').click();
  await page.locator('#music-toggle.is-playing').waitFor();
  await page.getByRole('slider', { name: 'Громкость' }).fill('37');
  assert.equal(await page.locator('#sound-volume-label').innerText(), '37%');
  await page.keyboard.press('Escape');
  assert.ok(await page.locator('#soundtrack').isHidden());
  assert.equal(await page.locator('#music-toggle.is-playing').count(), 1);
  await page.locator('#music-toggle').click();
  await button(page, 'Пауза').click();
  assert.equal(await page.locator('#music-toggle.is-playing').count(), 0);
  await page.reload();
  await page.locator('#music-toggle').click();
  assert.equal(await page.locator('#sound-volume').inputValue(), '37');
  assert.ok(await page.getByText('Музыка на паузе').isVisible());
  await button(page, 'Включить').click();
  await page.locator('#music-toggle.is-playing').waitFor();
  const first = await page.locator('#track-title').innerText();
  await button(page, 'Следующий трек').click();
  assert.notEqual(await page.locator('#track-title').innerText(), first);
}, browser, { reducedMotion: 'reduce' });

await scenario('a missing catalog leaves the invitation usable', async page => {
  await page.route('https://api.deezer.com/**', route => route.fulfill({
    contentType: 'application/javascript', body: 'doPolunochiDeezer({data:[]});',
  }));
  await page.goto(url);
  await page.locator('#music-toggle').click();
  await page.getByText('Фрагменты сейчас недоступны.', { exact: false }).waitFor();
  await page.keyboard.press('Escape');
  await yes(page);
  await step(page, 'Куда пойдём?');
}, browser, { reducedMotion: 'reduce' });

await scenario('the playful response animates an independent 3D scene, and back preserves the choices', async page => {
  await page.goto(url);
  await yes(page);
  await select(page, 'Зимняя прогулка');
  await button(page, 'Назад').click();
  await button(page, 'Давай в другой раз').click();
  await page.locator('#rider-window.live').waitFor();
  await button(page, 'Повторить скачку').click();
  await step(page, 'Такого выбора нету.');
  await button(page, 'К открытке').click();
  await yes(page);
  assert.ok(await page.locator('input[value=city]').isChecked());
});

for (const [width, height] of [[320, 568], [390, 844], [768, 1024], [1440, 900]]) {
  await scenario(`no horizontal overflow at ${width}px, including the final photo`, async page => {
    await page.goto(url);
    const fits = () => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth);
    assert.ok(await fits());
    await yes(page);
    await select(page, 'Зимняя прогулка');
    await next(page);
    assert.ok(await fits());
    await finish(page);
    assert.ok(await fits());
  }, browser, { ...devices['iPhone 13'], viewport: { width, height }, reducedMotion: 'reduce' });
}

const standalone = process.argv[2];
if (standalone) {
  await stat(standalone);
  await scenario('standalone HTML works from disk with no network', async page => {
    await page.route('http://**', route => route.abort());
    await page.route('https://**', route => route.abort());
    await page.goto(pathToFileURL(standalone).href);
    await yes(page);
    await select(page, 'Зимняя прогулка');
    await next(page);
    await finish(page);
    assert.match(await page.locator('.final-print img').getAttribute('src'), /^data:image\/webp/);
  }, browser, { reducedMotion: 'reduce' });
}

await Promise.all([browser.close(), noWebGL.close()]);
console.log(`${passed} browser scenarios passed.`);
assert.deepEqual(failures, []);
