import { backStep, chapters, emptyPlan, nextStep, reachable, sanitizePlan, schedule, shareText } from './plans.js';
import './music.js';

const key = 'do-polunochi:v1';
const card = document.querySelector('#card');
const screens = Object.fromEntries([...card.querySelectorAll('section')].map(section => [section.id, section]));
const heading = () => card.querySelector('section:not([hidden]) h1');
const icon = name => `<svg class="icon" aria-hidden="true"><use href="#i-${name}"/></svg>`;
const sourceLink = option => option.link
  ? `<a class="source" href="${option.link}" target="_blank" rel="noopener noreferrer">${option.source}</a>`
  : '';

let plan = emptyPlan();
let current = 'invite';
let scene;
let sceneLoading = false;
let rider;
let riderLoading = false;
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

try {
  plan = sanitizePlan(JSON.parse(localStorage.getItem(key)));
} catch {
  // A stale saved value can be replaced when a new choice is made.
}

function remember() {
  try {
    localStorage.setItem(key, JSON.stringify(plan));
  } catch {
    // The current page continues to work when local storage is unavailable.
  }
}

function updatePreview() {
  const box = document.querySelector('#option-detail');
  const selected = chapters[current].options[plan[current]];
  box.hidden = !selected;
  box.innerHTML = selected ? `<p>${selected.plan}</p>${sourceLink(selected)}` : '';
  document.querySelector('[data-next]').disabled = !selected;
}

function renderChapter() {
  const { title, prompt, options } = chapters[current];
  const steps = plan.route === 'cinema'
    ? ['route', 'screening', 'food', 'midnight']
    : ['route', 'food', 'midnight'];
  const position = steps.indexOf(current);
  const trail = steps.map((step, index) => {
    const label = { route: 'Маршрут', screening: 'Сеанс', food: 'Ужин', midnight: 'Полночь' }[step];
    return `<li ${position === index ? 'aria-current="step"' : ''} class="${index < position ? 'done' : ''}"><span></span>${label}</li>`;
  }).join('');

  screens.chapter.innerHTML = `
    <div class="chapter-copy reveal">
      <ol class="trail" aria-label="Шаги приглашения">${trail}</ol>
      <h1 id="chapter-title" tabindex="-1">${title}</h1>
      <p class="chapter-prompt">${prompt}</p>
      <div class="chapter-stamp" aria-hidden="true">
        <time datetime="2026-12-31">31 <em>дек.</em></time>
        <span>Санкт-Петербург</span>
      </div>
    </div>
    <div class="chapter-main reveal">
      <fieldset class="options">
        <legend class="sr-only">${title}</legend>
        ${Object.entries(options).map(([id, option]) => `
          <label class="option">
            <input type="radio" name="${current}" value="${id}" ${plan[current] === id ? 'checked' : ''}>
            <span class="option-icon">${icon(option.icon || (current === 'food' ? 'food' : 'film'))}</span>
            <span class="option-copy"><strong>${option.title}</strong><small>${option.detail}</small></span>
            <span class="radio-mark" aria-hidden="true"></span>
          </label>
        `).join('')}
      </fieldset>
      <div class="option-detail" id="option-detail" aria-live="polite"></div>
      <div class="chapter-actions">
        <button class="button quiet" type="button" data-go="${backStep(current, plan)}">Назад</button>
        <button class="button primary" type="button" data-next>${current === 'midnight' ? 'Открыть открытку' : 'Дальше'}</button>
      </div>
    </div>`;
  updatePreview();
}

function renderEnding() {
  const items = schedule(plan);
  screens.ending.innerHTML = `
    <div class="final-copy reveal">
      <div class="seal-line" aria-hidden="true"><span></span>${icon('spark')}<span></span></div>
      <h1 id="ending-title" tabindex="-1">До встречи<br><em>в новом году.</em></h1>
      <p class="chapter-prompt">Теперь у нас есть план. И маленькая открытка на память.</p>
      <dl class="itinerary">
        ${items.map(option => `
          <div class="itinerary-row">
            ${icon(option.icon)}
            <div><dt>${option.label}</dt><dd><strong>${option.title}</strong><small>${option.detail}</small>${sourceLink(option)}</dd></div>
          </div>`).join('')}
      </dl>
      <p class="final-note">Сверим время, билеты и заказ еды ближе к вечеру.</p>
      <div class="invite-actions final-actions">
        <button class="button primary" type="button" data-share>${icon('heart')}Поделиться планом</button>
        <button class="button quiet" type="button" data-go="route">Изменить выбор</button>
      </div>
      <p class="share-status" role="status"></p>
      <textarea class="share-text" hidden readonly aria-label="Текст плана для отправки"></textarea>
    </div>
    <figure class="final-picture reveal">
      <div class="final-print">
        <img src="./assets/heart.webp" width="1000" height="800" alt="Две руки сложены сердечком, внутри выглядывает чёрный мопс Бублик на фоне новогодних огоньков.">
      </div>
      <figcaption>Вместе — самое то. ${icon('heart')}</figcaption>
    </figure>`;
}

async function enableScene() {
  if (scene || sceneLoading || reducedMotion.matches) return;
  sceneLoading = true;
  try {
    const { mountScene } = await import('./scene.js');
    scene = mountScene(document.querySelector('#scene-window'));
    scene?.activate(current === 'invite');
  } catch {
    // The local still image also covers browsers without WebGL.
  }
}

async function enableRider() {
  if (riderLoading || reducedMotion.matches) return;
  riderLoading = true;
  try {
    const { mountRider } = await import('./scene.js');
    rider = mountRider(document.querySelector('#rider-window'));
    rider.activate(current === 'later');
  } catch {
    // The local still image also covers browsers without WebGL.
  }
}

function show(requested, { focus = true, saveHistory = true } = {}) {
  const next = reachable(requested, plan);
  if (saveHistory && current !== next) history.pushState({ inviteStep: next }, '');
  current = next;
  const sectionName = Object.hasOwn(chapters, current) ? 'chapter' : current;
  if (sectionName === 'chapter') renderChapter();
  if (sectionName === 'ending') renderEnding();
  for (const [id, section] of Object.entries(screens)) section.hidden = id !== sectionName;
  if (sectionName === 'invite') enableScene();
  if (sectionName === 'later') enableRider();
  scene?.activate(sectionName === 'invite');
  rider?.activate(sectionName === 'later');
  if (focus) {
    heading().focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }
}

function tryCopy(text) {
  if (navigator.clipboard?.writeText) return navigator.clipboard.writeText(text);
  return Promise.reject(new Error('Clipboard unavailable'));
}

async function share(button) {
  const text = shareText(plan);
  const status = screens.ending.querySelector('.share-status');
  const manual = screens.ending.querySelector('.share-text');
  button.disabled = true;
  try {
    await sendOrCopy(text, status, manual);
  } finally {
    button.disabled = false;
  }
}

async function sendOrCopy(text, status, manual) {

  if (navigator.share) {
    try {
      await navigator.share({ title: 'До полуночи', text });
      return;
    } catch (error) {
      if (error.name === 'AbortError') return;
    }
  }

  try {
    await tryCopy(text);
    status.textContent = 'План скопирован. Отправь его мне в чате.';
    manual.hidden = true;
  } catch {
    status.textContent = 'Скопируй этот текст и отправь мне в чате.';
    manual.value = text;
    manual.hidden = false;
    manual.focus();
    manual.select();
  }
}

document.addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button) return;
  if (button.dataset.rsvp) {
    if (button.dataset.rsvp === 'later') {
      if (plan.rsvp !== 'yes') plan = { ...emptyPlan(), rsvp: 'later' };
    } else {
      plan.rsvp = 'yes';
    }
    remember();
    show(button.dataset.rsvp === 'yes' ? 'route' : 'later');
  } else if (button.dataset.go) {
    show(button.dataset.go);
  } else if (button.hasAttribute('data-next') && plan[current]) {
    show(nextStep(current, plan));
  } else if (button.hasAttribute('data-share')) {
    share(button);
  }
});

card.addEventListener('change', event => {
  const { target } = event;
  if (!target.matches('input[type="radio"]') || target.name !== current) return;
  if (current === 'route' && plan.route !== target.value) plan.screening = '';
  plan[current] = target.value;
  remember();
  updatePreview();
});

window.addEventListener('popstate', event => {
  const previous = event.state?.inviteStep;
  show(previous ?? 'invite', { saveHistory: false });
});

const initialStep = history.state?.inviteStep ?? (
  plan.rsvp === 'yes' ? reachable('ending', plan) : 'invite'
);
history.replaceState({ inviteStep: reachable(initialStep, plan) }, '');
show(initialStep, { focus: false, saveHistory: false });

reducedMotion.addEventListener('change', () => {
  if (reducedMotion.matches) return;
  if (current === 'invite') enableScene();
  if (current === 'later') enableRider();
});
