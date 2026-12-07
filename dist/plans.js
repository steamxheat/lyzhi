const fairLink = 'https://visit-petersburg.ru/event/ezhegodnaya-rozhdestvenskaya-yarmarka-v-sankt-peterburge-2026/';
const filmLink = 'https://saint-petersburg.theatrehd.com/ru/whats-on';

export const routes = {
  fair: {
    title: 'Огни и ярмарка', detail: 'Манежная → Малая Садовая → Дворцовая',
    icon: 'tree', plan: 'Встретимся днём на Манежной, возьмём что-нибудь горячее и дойдём до ёлки на Дворцовой. Сверим часы ярмарки на 31 декабря ближе к дате.',
    link: fairLink, source: 'Городская афиша ярмарки',
  },
  cinema: {
    title: 'Спрячемся в кино', detail: 'Тёплый зал и сеансы на 31 декабря',
    icon: 'film', plan: 'Выберем конкретный кинопоказ, а после оставим время на ужин.',
  },
  island: {
    title: 'Новая Голландия', detail: 'Остров, зимний двор и горячее какао',
    icon: 'cup', plan: 'Заглянем на остров днём, пройдёмся до «Бутылки» и согреемся какао. Перед выходом сверим часы острова и кафе. Запасная прогулка — по набережной Мойки.',
    link: 'https://www.newhollandsp.ru/', source: 'График Новой Голландии',
  },
  ballet: {
    title: '«Щелкунчик» в театре', detail: 'Михайловский театр · 18:00',
    icon: 'theatre', plan: 'Нарядимся и сходим на вечерний балет. После — ужин. Если мест уже не будет, можно выбрать «Щелкунчика» на экране в ветке «Кино».',
    link: 'https://mikhailovsky.ru/afisha/performances/detail/2775314/', source: 'Расписание Михайловского театра',
  },
  city: {
    title: 'Зимняя прогулка', detail: 'Исаакиевская → Мойка → Дворцовая',
    icon: 'city', plan: 'Пройдём по центру своим темпом. Сделаем пару фотографий у огней и, если замёрзнем, свернём на горячий чай.',
    link: 'https://yandex.ru/maps/?text=Исаакиевская%20площадь%20Санкт-Петербург', source: 'Исаакиевская на карте',
  },
};

export const screenings = {
  nureyev: { title: 'Нуреев: Щелкунчик', detail: '12:00 · Синема 5 Шкиперский', plan: 'Балет Венской оперы на большом экране. После показа гуляем у воды или едем в центр.', link: filmLink, source: 'Сеансы TheatreHD' },
  dresden: { title: 'Дрезден: Щелкунчик', detail: '12:00 · Формула Кино Галерея', plan: 'Балет в записи. После можно пройтись по Невскому и дождаться огней.', link: filmLink, source: 'Сеансы TheatreHD' },
  lenfilm: { title: 'Дрезден: Щелкунчик', detail: '14:00 · Ленфильм', plan: 'Праздничный балет на экране, потом немного прогуляемся по Петроградской стороне.', link: filmLink, source: 'Сеансы TheatreHD' },
  mariinsky: { title: 'Мариинский театр: Щелкунчик', detail: '15:00 · Родина', plan: 'Запись балета Мариинского театра. После кинопоказа до ярмарки всего несколько минут пешком.', link: filmLink, source: 'Сеансы TheatreHD' },
  globe: { title: 'Глобус: Двенадцатая ночь', detail: '17:00 · Аврора', plan: 'Комедия Шекспира с английской дорожкой и русскими субтитрами. После показа уже пора за ужином.', link: filmLink, source: 'Сеансы TheatreHD' },
  later: { title: 'Выберем фильм ближе к дате', detail: 'Киноафиша на 31 декабря', plan: 'Сверим свежие сеансы и дождёмся подходящего фильма. Если в городе время не подойдёт, устроим кино с пледом.', link: 'https://www.afisha.ru/spb/cinema/avrora-3049/movie/31-12-2026/', source: 'Киноафиша «Авроры»' },
};

export const foods = {
  sushi: { title: 'Суши и роллы', detail: 'Большой сет на двоих', plan: 'Возьмём один сет с любимыми роллами, имбирь и соевый соус. Лучше оформить заказ на удобное время заранее.' },
  pizza: { title: 'Пицца', detail: 'Половина твоя, половина моя', plan: 'Возьмём две любимые начинки или одну пиццу на двоих и добавим что-нибудь к чаю.' },
  burgers: { title: 'Бургеры', detail: 'С картошкой и любимыми соусами', plan: 'Закажем два бургера и картошку на двоих. Заберём ужин по дороге, если доставка в этот вечер недоступна.' },
  khinkali: { title: 'Хинкали и хачапури', detail: 'Горячий грузинский ужин', plan: 'Выберем пару начинок для хинкали и разделим один хачапури. Проверим, кто работает 31-го вечером.' },
  homemade: { title: 'Домашний стол', detail: 'Оливье, мандарины и что любим', plan: 'Купим продукты заранее и устроим маленький домашний Новый год с тем, что нравится нам обоим.' },
  surprise: { title: 'Удиви меня', detail: 'Меню оставим сюрпризом', plan: 'Я подберу меню и заранее спрошу, чего тебе точно не хочется.' },
};

export const endings = {
  home: { title: 'Дома с Бубликом', detail: 'Плед, куранты и фото на память', icon: 'home', plan: 'Вернёмся домой пораньше, загадаем желание под куранты и сделаем фото втроём.' },
  lights: { title: 'У огней в центре', detail: 'Термос и ночной Петербург', icon: 'city', plan: 'Погуляем в центре с термосом. Место и дорогу домой сверим по городскому расписанию, а если там будет слишком людно, вернёмся домой к курантам.', link: fairLink, source: 'Городская афиша' },
  quiet: { title: 'Короткая прогулка', detail: 'Свежий воздух перед курантами', icon: 'spark', plan: 'Пройдёмся рядом с домом, загадаем по желанию и вернёмся в тепло. Бублика возьмём, если ему комфортно.' },
  together: { title: 'Решим вдвоём', detail: 'Оставим место для спонтанности', icon: 'heart', plan: 'К вечеру сверимся с погодой и настроением. Пусть самым важным будет то, что мы вместе.' },
};

export const chapters = {
  route: { title: 'Куда пойдём?', prompt: 'Выбери, с чего начнём наш вечер.', options: routes },
  screening: { title: 'Что посмотрим?', prompt: 'Показы на 31 декабря. Перед покупкой сверим сеанс и наличие мест.', options: screenings },
  food: { title: 'Что будем есть?', prompt: 'Что вкусного приготовим или закажем на новогоднюю ночь?', options: foods },
  midnight: { title: 'Где встретим полночь?', prompt: 'Последний выбор перед первым тостом.', options: endings },
};

export const emptyPlan = () => ({ rsvp: '', route: '', screening: '', food: '', midnight: '' });

function item(options, key) {
  return typeof key === 'string' && Object.hasOwn(options, key) ? options[key] : undefined;
}

export function sanitizePlan(value) {
  const clean = emptyPlan();
  if (!value || !['yes', 'later'].includes(value.rsvp)) return clean;
  clean.rsvp = value.rsvp;
  if (clean.rsvp === 'later') return clean;
  for (const [key, { options }] of Object.entries(chapters)) {
    if (item(options, value[key])) clean[key] = value[key];
  }
  if (clean.route !== 'cinema') clean.screening = '';
  return clean;
}

export function nextStep(key, plan) {
  if (key === 'route') return plan.route === 'cinema' ? 'screening' : 'food';
  return { screening: 'food', food: 'midnight', midnight: 'ending' }[key];
}

export function backStep(key, plan) {
  if (key === 'food') return plan.route === 'cinema' ? 'screening' : 'route';
  return { route: 'invite', screening: 'route', midnight: 'food', ending: 'midnight' }[key];
}

export function reachable(key, plan) {
  if (key === 'invite' || (key === 'later' && plan.rsvp)) return key;
  if (plan.rsvp !== 'yes') return 'invite';
  if (key === 'route' || !plan.route) return 'route';
  if (plan.route === 'cinema' && (key === 'screening' || !plan.screening)) return 'screening';
  if (key === 'food' || !plan.food) return 'food';
  if (key === 'midnight' || !plan.midnight) return 'midnight';
  return 'ending';
}

export function schedule(plan) {
  const route = item(routes, plan.route);
  const showing = plan.route === 'cinema' ? item(screenings, plan.screening) : undefined;
  const food = item(foods, plan.food);
  const midnight = item(endings, plan.midnight);
  if (!route || (plan.route === 'cinema' && !showing) || !food || !midnight) return [];
  return [
    { ...showing || route, label: 'Куда идём', icon: showing ? 'film' : route.icon },
    { ...food, label: 'Что едим', icon: 'food' },
    { ...midnight, label: 'Где в полночь' },
  ];
}

export function shareText(plan) {
  const items = schedule(plan);
  if (!items.length) return '';
  return ['Да, пойдём на свидание! ♥', '31 декабря 2026 · Санкт-Петербург', '', ...items.map(
    ({ label, title, detail }) => `${label} — ${title} (${detail}).`,
  )].join('\n');
}

export function shuffle(items, random = Math.random) {
  const result = [...items];
  for (let index = result.length - 1; index > 0; index--) {
    const pick = Math.floor(random() * (index + 1));
    [result[index], result[pick]] = [result[pick], result[index]];
  }
  return result;
}
