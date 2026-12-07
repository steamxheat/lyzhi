import { shuffle } from './plans.js';

const tracks = new Map([
  [1974768177, 'Гана'],
  [1974768187, 'Забудь'],
  [1974768197, 'Хайперпоп'],
  [1974768207, '2к16'],
  [1974768217, 'Бла-бла-бла'],
  [1974768227, 'Чёрная экономика'],
  [1974768237, 'Божественный план'],
]);

const readSetting = (key, fallback) => {
  try {
    return localStorage.getItem('do-polunochi:' + key) ?? fallback;
  } catch {
    return fallback;
  }
};

function setSetting(key, value) {
  try {
    localStorage.setItem('do-polunochi:' + key, String(value));
  } catch {
    // The volume and play state still apply to this visit.
  }
}

function loadPreviews() {
  const callback = 'doPolunochiDeezer';
  return new Promise((resolve, reject) => {
    const script = document.createElement('script');
    const timer = setTimeout(() => {
      clean();
      reject(new Error('Preview catalogue timed out'));
    }, 7500);
    function clean() {
      clearTimeout(timer);
      script.remove();
      window[callback] = () => {};
    }
    window[callback] = response => {
      clean();
      const available = new Map();
      for (const track of Array.isArray(response?.data) ? response.data : []) {
        if (!tracks.has(track.id) || typeof track.preview !== 'string') continue;
        try {
          const url = new URL(track.preview);
          if (url.protocol === 'https:' && url.hostname.endsWith('.dzcdn.net')) available.set(track.id, url.href);
        } catch {
          // A malformed catalogue entry must not interrupt other tracks.
        }
      }
      if (available.size) resolve(available);
      else reject(new Error('No previews available'));
    };
    script.onerror = () => {
      clean();
      reject(new Error('Preview catalogue unavailable'));
    };
    script.src = `https://api.deezer.com/album/368004497/tracks?output=jsonp&callback=${callback}`;
    script.async = true;
    document.head.append(script);
  });
}

const panel = document.querySelector('#soundtrack');
const toggle = document.querySelector('#music-toggle');
const start = document.querySelector('#music-play');
const next = document.querySelector('#music-next');
const title = document.querySelector('#track-title');
const status = document.querySelector('#music-status');
const slider = document.querySelector('#sound-volume');
const volumeLabel = document.querySelector('#sound-volume-label');
const Audio = window.AudioContext || window.webkitAudioContext;

const savedVolume = Number(readSetting('volume', '.25'));
let volume = Number.isFinite(savedVolume) ? Math.min(1, Math.max(0, savedVolume)) : .25;
let wantsMusic = readSetting('music-paused', 'false') !== 'true';
let context;
let gain;
let source;
let catalog;
let catalogUntil = 0;
let loadingCatalog;
let queue = [];
let track;
let offset = 0;
let started = 0;
let buffer;
let job = 0;
let filling = false;
let unavailable = false;
let playAttempts = 0;

function render(message) {
  title.textContent = tracks.get(track) || 'Heronwater · 2022';
  if (!Audio || unavailable) status.textContent = 'Фрагменты сейчас недоступны. Полный альбом можно открыть по ссылке.';
  else if (message) status.textContent = message;
  else if (source) status.textContent = 'Фрагменты Deezer · вперемешку';
  else if (!wantsMusic) status.textContent = 'Музыка на паузе';
  else if (context?.state !== 'running') status.textContent = 'Звук включится после первого нажатия.';
  else status.textContent = 'Загрузка трека…';
  start.disabled = !Audio;
  const playing = Boolean(source || (wantsMusic && filling && context?.state === 'running'));
  start.textContent = playing ? 'Пауза' : 'Включить';
  toggle.classList.toggle('is-playing', Boolean(source));
  toggle.setAttribute('aria-label', source ? 'Музыка играет, открыть настройки' : 'Музыка');
}

function configureGain() {
  slider.value = Math.round(volume * 100);
  volumeLabel.value = `${slider.value}%`;
  if (gain) gain.gain.setTargetAtTime(volume, context.currentTime, .02);
}

function getCatalog() {
  if (catalog && Date.now() < catalogUntil) return Promise.resolve(catalog);
  if (!loadingCatalog) {
    loadingCatalog = loadPreviews().then(previews => {
      catalog = previews;
      catalogUntil = Date.now() + 7 * 60 * 1000;
      return catalog;
    }).finally(() => { loadingCatalog = null; });
  }
  return loadingCatalog;
}

async function getBuffer(id) {
  for (let attempt = 0; attempt < 2; attempt++) {
    const previews = await getCatalog();
    const url = previews.get(id);
    if (!url) throw new Error('Track preview missing');
    const response = await fetch(url, { signal: AbortSignal.timeout(8500) });
    if (response.ok) return context.decodeAudioData(await response.arrayBuffer());
    if (response.status !== 401 && response.status !== 403) break;
    catalogUntil = 0;
  }
  throw new Error('Track preview unavailable');
}

function drawTrack() {
  if (!queue.length) {
    queue = shuffle([...tracks.keys()]);
    if (queue[0] === track) queue.push(queue.shift());
  }
  return queue.shift();
}

function stopBuffer() {
  if (!source) return;
  offset += Math.max(0, context.currentTime - started);
  source.onended = null;
  source.stop();
  source.disconnect();
  source = null;
}

function advance() {
  stopBuffer();
  job++;
  track = drawTrack();
  offset = 0;
  buffer = null;
  filling = false;
  render();
  playCurrent();
}

async function playCurrent() {
  if (!wantsMusic || context?.state !== 'running' || source || filling || unavailable) return;
  if (!track) track = drawTrack();
  const id = job;
  filling = true;
  render();
  try {
    const decoded = buffer || await getBuffer(track);
    if (id !== job) return;
    filling = false;
    buffer = decoded;
    playAttempts = 0;
    if (!wantsMusic || context.state !== 'running') return render();
    source = context.createBufferSource();
    source.buffer = buffer;
    source.connect(gain);
    started = context.currentTime;
    source.start(0, Math.min(offset, Math.max(0, buffer.duration - .01)));
    source.onended = () => {
      source.disconnect();
      source = null;
      advance();
    };
    render();
  } catch {
    if (id !== job) return;
    filling = false;
    playAttempts++;
    if (playAttempts >= tracks.size || !catalog) {
      unavailable = true;
      render();
    } else advance();
  }
}

function activate() {
  if (!Audio || !wantsMusic || unavailable) return;
  try {
    if (!context) {
      context = new Audio();
      gain = context.createGain();
      gain.connect(context.destination);
      gain.gain.value = volume;
      context.addEventListener('statechange', () => {
        render();
        playCurrent();
      });
    }
    if (context.state === 'running') playCurrent();
    else context.resume().then(playCurrent).catch(() => render());
  } catch {
    unavailable = true;
    render();
  }
}

function setPanel(open) {
  toggle.setAttribute('aria-expanded', String(open));
  panel.hidden = !open;
  if (open) start.focus();
  else toggle.focus();
}

toggle.addEventListener('click', () => setPanel(panel.hidden));
document.querySelector('#music-close').addEventListener('click', () => setPanel(false));
start.addEventListener('click', () => {
  if (source || (wantsMusic && filling && !unavailable)) {
    wantsMusic = false;
    stopBuffer();
  } else {
    wantsMusic = true;
    unavailable = false;
    playAttempts = 0;
    activate();
  }
  setSetting('music-paused', !wantsMusic);
  render();
});
next.addEventListener('click', () => {
  unavailable = false;
  playAttempts = 0;
  advance();
  wantsMusic = true;
  setSetting('music-paused', false);
  activate();
  render();
});
slider.addEventListener('input', () => {
  volume = Number(slider.value) / 100;
  setSetting('volume', volume);
  configureGain();
});

function tryAfterGesture(event) {
  if (event.type === 'keydown' && (event.key === 'Escape' || event.repeat)) return;
  if (event.target.closest?.('#music-play, #music-next')) return;
  if (context?.state === 'running') return;
  activate();
}

document.addEventListener('click', tryAfterGesture);
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && !panel.hidden) setPanel(false);
  tryAfterGesture(event);
});

configureGain();
render();
if (wantsMusic) {
  activate();
  if (Audio) getCatalog().catch(() => {});
}
