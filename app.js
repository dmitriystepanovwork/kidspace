import { angleFromPointer, illumination, normalize, orbitMarkup, phaseMarkup, updateModel } from './moon.js';

const app = document.querySelector('#app');
const storageKey = 'kidspace-family-v1';
const moonTitle = 'Почему Луна меняет форму?';
const cover = './moon-cover.webp';
const icons = {
  arrow: '<path d="M4 12h15m-6-6 6 6-6 6"/>',
  back: '<path d="M20 12H5m6 6-6-6 6-6"/>',
  left: '<path d="m15 5-7 7 7 7"/>',
  right: '<path d="m9 5 7 7-7 7"/>',
  shield: '<path d="M12 22s7-3.5 7-10V5l-7-3-7 3v7c0 6.5 7 10 7 10Z"/><path d="m9 12 2 2 4-4"/>',
  play: '<path d="m9 5 11 7-11 7V5Z" fill="currentColor" stroke-linejoin="round"/>',
  pause: '<path d="M9 5v14m6-14v14" stroke-width="3"/>',
  home: '<path d="m3 10 9-7 9 7v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z"/><path d="M9 21v-7h6v7"/>',
  video: '<rect x="3" y="4" width="18" height="16" rx="4"/><path d="m10 8 5 4-5 4V8Z"/>',
  short: '<rect x="6" y="2.5" width="12" height="19" rx="3"/><path d="m10 9 4 3-4 3V9Z"/>',
  game: '<path d="M7.8 6.5h8.4c2.3 0 3.5 1.4 4 3.4l1 4.8c.8 3.6-1.7 4.8-3.8 2.7L15 15H9l-2.4 2.4c-2.1 2.1-4.6.9-3.8-2.7l1-4.8c.5-2 1.7-3.4 4-3.4Z"/><path d="M6.5 11h4m-2-2v4m7-1.5h.01m2.5-1.5h.01"/>',
  search: '<circle cx="10.8" cy="10.8" r="6.1"/><path d="m16 16 4 4"/>',
  kids: '<circle cx="12" cy="12" r="8.6"/><path d="M9 10h.01m6 0h.01m-6 4a3.4 3.4 0 0 0 6 0"/>',
  spark: '<path d="M12 2C12.7 8.2 15.8 11.3 22 12C15.8 12.7 12.7 15.8 12 22C11.3 15.8 8.2 12.7 2 12C8.2 11.3 11.3 8.2 12 2Z"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l3 2"/>',
  chart: '<path d="M4 20h16M6 16v-4m6 4V6m6 10V9"/>',
  sliders: '<path d="M6 4v5m0 4v7m6-16v9m0 4v3m6-16v2m0 4v10M4 9h4m2 8h4m2-11h4"/>',
  history: '<path d="M7 4h10a2 2 0 0 1 2 2v14H7a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Zm1 5h8m-8 4h8m-8 4h4"/>',
  phone: '<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18.5h2"/>',
  check: '<path d="m5 12 4 4L19 6"/>',
  lock: '<rect x="5" y="10" width="14" height="11" rx="3"/><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 4v3"/>',
  grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
  refresh: '<path d="M20 11a8 8 0 0 0-13.5-5.5L4 8m0-5v5h5m-5 5a8 8 0 0 0 13.5 5.5L20 16m-5 0h5v5"/>',
  moon: '<path d="M20.5 14.5A8.9 8.9 0 0 1 9.5 3.4a8.9 8.9 0 1 0 11 11.1Z"/>'
};

const icon = (name, cls = '') => '<svg class="icon ' + cls + '" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + icons[name] + '</svg>';
const brand = () => '<a class="brand" href="#" aria-label="KidSpace, главная"><img src="./sun.svg" alt="" width="46" height="46"><span>KidSpace</span></a>';
const avatar = () => '<span class="avatar" aria-hidden="true">Л</span>';
const star = (style) => '<span class="deco-star ' + style + '" aria-hidden="true">' + icon('spark') + '</span>';
const link = (href, label, style = 'primary', symbol = '', trailing = false) =>
  '<a class="button ' + style + '" href="#' + href + '">' + (symbol && !trailing ? icon(symbol) : '') + '<span>' + label + '</span>' + (symbol && trailing ? icon(symbol) : '') + '</a>';

const parentTabs = [
  ['roditel', 'Обзор', 'chart'],
  ['roditel/limity', 'Приложения и лимиты', 'sliders'],
  ['roditel/zanyatiya', 'Занятия в KidSpace', 'history']
];
const childTabs = [
  ['rebenok', 'Главная', 'home'],
  ['rebenok/korotkie', 'Короткие видео', 'short'],
  ['rebenok/zadaniya', 'Задания', 'game'],
  ['rebenok/poisk', 'Поиск', 'search']
];
const apps = [
  { id: 'youtube', label: 'YouTube', icon: 'play', tone: 'rose' },
  { id: 'kidspace', label: 'KidSpace', icon: 'sun', tone: 'yellow' },
  { id: 'racing', label: 'Гонки', icon: 'game', tone: 'blue' }
];
const screenTime = [
  [27, 19, 9], [36, 24, 12], [21, 32, 9], [47, 25, 19], [16, 27, 8], [25, 34, 15], [38, 24, 16]
];
const materials = [
  { kind: 'video', name: moonTitle, meta: 'Познавательный ролик', href: 'rebenok/luna', keys: 'луна луны космос форма фазы ролик видео' },
  { kind: 'game', name: 'Фазы Луны', meta: 'Интерактивная практика', href: 'rebenok/fazy-luny', keys: 'луна луны космос форма фазы игра задание практика' },
  { kind: 'short', name: 'Луна за 18 секунд', meta: 'Короткое видео', href: 'rebenok/korotkie', keys: 'луна луны космос форма фазы короткое видео' }
];

const initialState = () => ({
  limits: { youtube: { allowed: true, limit: null }, kidspace: { allowed: true, limit: null }, racing: { allowed: true, limit: 30 } },
  records: {},
  games: {},
  orbitHintShown: false
});

function loadState() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    if (saved) {
      const defaults = initialState();
      return {
        limits: { ...defaults.limits, ...saved.limits },
        records: saved.records || {},
        games: saved.games || {},
        orbitHintShown: saved.orbitHintShown === true
      };
    }
  } catch {
    return initialState();
  }
  return initialState();
}

let state = loadState();
let selectedDay = 6;
let route = '';
let stopView = () => {};

function save() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(state));
  } catch {
    const status = app.querySelector('#storage-status');
    if (status) status.hidden = false;
  }
}

function dayKey(date = new Date()) {
  return [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0')].join('-');
}
function dateAt(index) {
  const date = new Date();
  date.setDate(date.getDate() + index - 6);
  return date;
}
function formatTime(total) {
  const hours = Math.floor(total / 60);
  const minutes = total % 60;
  return hours ? hours + ' ч' + (minutes ? ' ' + minutes + ' мин' : '') : minutes + ' мин';
}
function minuteWord(count) {
  if (count % 100 >= 11 && count % 100 <= 14) return 'минут';
  if (count % 10 === 1) return 'минута';
  return count % 10 >= 2 && count % 10 <= 4 ? 'минуты' : 'минут';
}
function todayUsage(id) {
  return screenTime[6][apps.findIndex((item) => item.id === id)];
}
function ruleFor(id) {
  const rule = state.limits[id];
  if (!rule.allowed) return { usable: false, text: 'Доступ закрыт родителем', tone: 'blocked' };
  if (rule.limit === null) return { usable: true, text: 'Без лимита', tone: 'free' };
  const left = Math.max(0, rule.limit - todayUsage(id));
  return left ? { usable: true, text: 'Осталось ' + left + ' ' + minuteWord(left), tone: 'available' }
    : { usable: false, text: 'Лимит на сегодня исчерпан', tone: 'expired' };
}
function recordForToday() {
  const today = dayKey();
  state.records[today] ||= { watched: false, videoStarted: false, started: false, progress: 0, shortWatched: false };
  return state.records[today];
}
function currentGame() {
  const today = dayKey();
  state.games[today] ||= { angle: 90, round: 0, done: false };
  return state.games[today];
}

function lessonFeature(fake = false) {
  return '<article class="child-feature">' +
    '<img class="feature-art" src="' + cover + '" alt="" width="900" height="600">' +
    '<div class="feature-caption"><div>' + (!fake ? '<span class="feature-kicker">Узнай новое</span>' : '') +
    '<' + (fake ? 'strong' : 'h2') + '>' + moonTitle + '</' + (fake ? 'strong' : 'h2') + '></div>' +
    (fake ? '<span class="preview-play">' + icon('play') + '</span>' : link('rebenok/luna', 'Смотреть', 'white', 'play')) +
    '</div></article>';
}
function parentExample() {
  const minutes = todayUsage('youtube');
  const rule = ruleFor('youtube');
  return '<a class="parent-example" href="#roditel/limity">' +
    '<span class="parent-example-title"><span class="section-icon lilac">' + icon('shield') +
    '</span><strong>Кабинет родителя</strong>' + icon('arrow', 'parent-example-arrow') + '</span>' +
    '<span class="parent-example-usage">YouTube · ' + minutes + ' ' + minuteWord(minutes) + ' сегодня</span>' +
    '<span class="rule-pill ' + rule.tone + '">' + rule.text + '</span></a>';
}
function homePage() {
  return '<header class="site-header"><div class="site-width header-inner">' + brand() +
    '<nav class="site-nav" aria-label="На сайте"><a href="#zanyatie">Занятие про Луну</a>' +
    link('roditel', 'Для родителей', 'header-button', 'shield') + '</nav></div></header>' +
    '<main class="site-width landing" id="content"><section class="landing-hero">' +
    '<div class="hero-copy"><div class="hero-tag">' + icon('spark') + ' Демо приложения</div>' +
    '<h1 tabindex="-1">Видео и игры <br>для детей <span>4–8 лет</span></h1>' +
    '<p>Ребёнок смотрит познавательные ролики и пробует новое в игре. Родитель видит его занятия и управляет экранным временем.</p>' +
    '<div class="hero-actions">' + link('roditel', 'Кабинет родителя', 'primary', 'shield') +
    link('rebenok', 'Детский режим', 'white', 'kids') + '</div></div>' +
    '<div class="hero-visual"><span class="hero-halo" aria-hidden="true"></span><span class="hero-orbit" aria-hidden="true"></span>' +
    star('star-one') + star('star-two') + star('star-three') + '<span class="hero-dot" aria-hidden="true"></span>' +
    '<a class="interface-preview" href="#rebenok" aria-label="Открыть детский режим KidSpace">' +
    '<div aria-hidden="true"><div class="preview-top"><div><img src="./sun.svg" alt="">KidSpace</div>' + avatar() + '</div>' +
    '<div class="preview-body"><div class="preview-greeting">Привет, Лёша! <span>✦</span></div>' +
    lessonFeature(true) + '</div><div class="preview-nav">' + childTabs.map(([, label, symbol], index) =>
      '<span' + (!index ? ' class="current"' : '') + '>' + icon(symbol) + '<small>' + label + '</small></span>').join('') +
    '</div></div></a></div></section>' +
    '<section class="landing-lesson" id="zanyatie" aria-labelledby="lesson-heading">' +
    parentExample() + '<div class="example-lesson"><div class="example-text"><span class="eyebrow">' + icon('moon') + ' Занятие про космос</span>' +
    '<h2 id="lesson-heading" tabindex="-1">' + moonTitle + '</h2><p>Посмотри ролик, а потом найди серп и полную Луну в игре.</p></div>' +
    link('rebenok/luna', 'Попробовать занятие', 'primary', 'arrow', true) + '</div></section></main>' +
    '<footer class="site-width site-footer"><img width="26" height="26" alt="" src="./sun.svg"> KidSpace · школьный проект</footer>';
}

function appMark(item) {
  return '<span class="app-mark ' + item.tone + '">' + (item.icon === 'sun' ? '<img src="./sun.svg" alt="">' : icon(item.icon)) + '</span>';
}
function navLinks(items, active) {
  return items.map(([href, label, symbol]) => '<a href="#' + href + '"' +
    (href === active ? ' class="active" aria-current="page"' : '') + '>' + icon(symbol) + '<span>' + label + '</span></a>').join('');
}
function appHeader(child) {
  return '<header class="app-header"><div class="app-width header-inner">' + brand() +
    (child
      ? '<a class="profile-link' + (route === 'rebenok/profil' ? ' current-profile' : '') + '" href="#rebenok/profil" aria-label="Профиль Лёши">' + avatar() + '</a>'
      : link('rebenok', 'Детский режим', 'header-button', 'kids')) +
    '</div></header>';
}
function parentPage() {
  const active = route === 'roditel/predprosmotr' ? 'roditel/limity' : route;
  return appHeader(false) + '<main class="app-width parent-page" id="content">' +
    '<section class="parent-hero"><div><span class="mode-tag">' + icon('shield') + ' Демоданные</span>' +
    '<h1 tabindex="-1">Кабинет родителя</h1></div>' +
    '<div class="family">' + avatar() + '<div><strong>Лёша, 6 лет</strong><span>' + icon('check') +
    ' Профиль ребёнка подключён</span></div></div></section>' +
    '<nav class="parent-tabs" aria-label="Кабинет родителя">' + navLinks(parentTabs, active) + '</nav>' +
    '<div id="parent-pane">' + parentPane() + '</div></main>';
}
function parentPane() {
  if (route === 'roditel/limity') return limitsPage();
  if (route === 'roditel/zanyatiya') return historyPage();
  if (route === 'roditel/predprosmotr') return previewPage(false);
  return overviewPage();
}
function overviewPage() {
  const selectedDate = dateAt(selectedDay);
  const today = selectedDay === 6;
  const selectedTime = screenTime[selectedDay];
  const shortDate = new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'long' });
  const weekday = new Intl.DateTimeFormat('ru-RU', { weekday: 'short' });
  const total = (times) => times.reduce((sum, value) => sum + value, 0);
  const peak = Math.max(...screenTime.map(total));
  return '<section class="overview-grid"><article class="panel chart-panel"><div class="panel-head"><div><h2>Экранное время</h2>' +
    '<p>Последние 7 дней</p></div><span class="section-icon lilac">' + icon('chart') + '</span></div>' +
    '<div class="time-summary" aria-live="polite"><strong>' + formatTime(total(selectedTime)) + '</strong><span>' +
    (today ? 'Сегодня, ' : '') + shortDate.format(selectedDate) + '</span></div>' +
    '<div class="bars" role="group" aria-label="Выберите день">' + screenTime.map((times, i) => {
      const date = dateAt(i);
      return '<button type="button" data-day="' + i + '" aria-pressed="' + (i === selectedDay) + '" aria-label="' +
        (i === 6 ? 'Сегодня, ' : '') + shortDate.format(date) + ', ' + formatTime(total(times)) + '">' +
        '<span class="bar-track"><span class="bar" style="--bar-height:' + (total(times) / peak * 100).toFixed(1) + '%"></span></span>' +
        '<span class="day-label">' + (i === 6 ? 'Сегодня' : weekday.format(date)) + '</span></button>';
    }).join('') + '</div></article>' +
    '<article class="panel usage-panel"><div class="panel-head"><div><h2>По приложениям</h2><p>Статистика устройства</p></div>' +
    '<span class="section-icon blue">' + icon('phone') + '</span></div>' +
    '<ul class="usage-list">' + apps.map((item, index) => '<li>' + appMark(item) + '<span>' + item.label + '</span><strong>' +
      formatTime(selectedTime[index]) + '</strong></li>').join('') + '</ul>' +
    link('roditel/zanyatiya', 'Посмотреть занятия в KidSpace', 'text-link', 'arrow', true) + '</article></section>';
}

function limitsPage() {
  return '<section><div class="section-heading"><div><h2>Приложения и лимиты</h2><p>Настройки демонстрационного телефона Лёши</p></div>' +
    link('roditel/predprosmotr', 'Предпросмотр для ребёнка', 'secondary', 'phone') + '</div>' +
    '<div class="limit-list">' + apps.map((item) => {
      const rule = state.limits[item.id];
      return '<article class="panel limit-panel" data-app="' + item.id + '"><div class="limit-app">' + appMark(item) +
        '<div><h3>' + item.label + '</h3><p>Сегодня · ' + formatTime(todayUsage(item.id)) + '</p></div></div>' +
        '<div class="limit-editor"><button class="switch-row" type="button" role="switch" aria-label="Доступ к ' + item.label +
        '" aria-checked="' + rule.allowed + '" data-action="toggle"><span>Доступ</span><span class="switch" aria-hidden="true"></span></button>' +
        '<form class="limit-form" novalidate><label for="limit-' + item.id + '">Дневной лимит, мин</label>' +
        '<div class="input-row"><input id="limit-' + item.id + '" name="minutes" type="text" inputmode="numeric" autocomplete="off"' +
        ' aria-describedby="error-' + item.id + '" value="' + (rule.limit ?? '') + '" placeholder="Без лимита">' +
        '<button class="button secondary small" type="submit">Сохранить</button></div>' +
        '<p class="form-error" id="error-' + item.id + '" role="alert" hidden></p></form></div>' +
        '<div class="limit-footer"><span data-rule class="rule-pill ' + ruleFor(item.id).tone + '" aria-live="polite">' +
        ruleFor(item.id).text + '</span><button class="button text-link small" data-action="unlimit" type="button"' +
        (rule.limit === null ? ' hidden' : '') + '>Снять лимит</button></div></article>';
    }).join('') + '</div></section>';
}

function applyLimitChange(card, updateValue = false) {
  const id = card.dataset.app;
  const rule = state.limits[id];
  const result = ruleFor(id);
  const pill = card.querySelector('[data-rule]');
  pill.className = 'rule-pill ' + result.tone;
  pill.textContent = result.text;
  card.querySelector('[role="switch"]').setAttribute('aria-checked', rule.allowed);
  card.querySelector('[data-action="unlimit"]').hidden = rule.limit === null;
  const field = card.querySelector('input');
  if (updateValue) {
    field.value = rule.limit ?? '';
    field.removeAttribute('aria-invalid');
    card.querySelector('.form-error').hidden = true;
  }
  save();
}

function historyPage() {
  const group = new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'long' });
  const today = dayKey();
  const yesterday = dayKey(dateAt(5));
  const keys = [...new Set([today, yesterday, ...Object.keys(state.records)])].sort().reverse();
  return '<section class="activity"><div class="section-heading"><div><h2>Занятия в KidSpace</h2><p>Ролики и задания Лёши в приложении</p></div></div>' +
    keys.map((key) => {
      const entry = state.records[key] || {};
      const isToday = key === today;
      let rows = '';
      if (entry.watched || entry.videoStarted || entry.started) {
        const videoText = entry.watched ? 'Ролик просмотрен' :
          entry.videoStarted ? 'Ролик не досмотрен' : 'Ролик не просмотрен';
        const practiceText = entry.started ? 'Практика ' + entry.progress + ' из 2' : 'Практика ещё не начата';
        rows += historyRow('moon', 'lilac', moonTitle, videoText + ' · ' + practiceText);
      }
      if (entry.shortWatched) rows += historyRow('short', 'blue', 'Луна за 18 секунд', 'Короткое видео просмотрено');
      if (key === yesterday) rows += historyRow('check', 'yellow', 'Цвета вокруг нас', 'Задание выполнено · Пример занятия');
      if (!rows && !isToday) return '';
      const date = new Date(key + 'T12:00:00');
      const label = isToday ? 'Сегодня' : key === yesterday ? 'Вчера' : group.format(date);
      return '<div class="history-group"><h3>' + label + '</h3>' +
        (rows ? '<div class="panel history-panel">' + rows + '</div>' :
          '<div class="panel history-empty"><span class="section-icon lilac">' + icon('moon') + '</span><div><strong>Сегодняшнее занятие ещё не начато</strong>' +
          '<p>Здесь появится результат занятия про Луну.</p></div>' + link('rebenok/luna', 'Открыть ролик', 'secondary', 'play') + '</div>') + '</div>';
    }).join('') + '</section>';
}
function historyRow(symbol, tone, title, detail) {
  return '<div class="history-row"><span class="section-icon ' + tone + '">' + icon(symbol) + '</span><div><strong>' +
    title + '</strong><p>' + detail + '</p></div></div>';
}

function previewPage(child) {
  return '<section class="device-panel panel"><div class="section-heading"><div><' + (child ? 'h1 tabindex="-1"' : 'h2') + '>' +
    (child ? 'Мои приложения' : 'Предпросмотр для ребёнка') + '</' + (child ? 'h1' : 'h2') +
    '><p>Так Лёша видит правила доступа на своём демотелефоне.</p></div>' +
    link(child ? 'rebenok/profil' : 'roditel/limity', child ? 'В профиль' : 'К настройкам', 'secondary', 'back') + '</div>' +
    '<div class="device-grid">' + apps.map((item) => {
      const info = ruleFor(item.id);
      return '<button type="button" class="device-app ' + (info.usable ? '' : 'is-locked') + '" data-open-app="' + item.id + '">' +
        appMark(item) + '<strong>' + item.label + '</strong><span class="rule-pill ' + info.tone + '">' +
        (!info.usable ? icon('lock') : '') + info.text + '</span></button>';
    }).join('') + '</div><p class="device-message" role="status" hidden></p></section>';
}

function childPage() {
  const active = childTabs.some(([href]) => href === route)
    ? route
    : route === 'rebenok/fazy-luny' ? 'rebenok/zadaniya' : 'rebenok';
  return appHeader(true) + '<main class="app-width child-page" id="content">' + childContent() + '</main>' +
    '<nav class="child-tabs" aria-label="Детский режим">' + navLinks(childTabs, active) + '</nav>';
}
function childContent() {
  if (route === 'rebenok/profil') return profilePage();
  if (route === 'rebenok/prilozheniya') return previewPage(true);
  if (!ruleFor('kidspace').usable) {
    return '<section class="panel locked-page"><span class="section-icon lilac">' + icon('lock') + '</span>' +
      '<h1 tabindex="-1">KidSpace пока закрыт</h1><p>' + ruleFor('kidspace').text + '</p>' +
      link('rebenok/prilozheniya', 'Мои приложения', 'primary', 'grid') + '</section>';
  }
  switch (route) {
    case 'rebenok/korotkie': return shortPage();
    case 'rebenok/zadaniya': return catalogPage();
    case 'rebenok/poisk': return searchPage();
    case 'rebenok/luna': return videoPage();
    case 'rebenok/fazy-luny': return gamePage();
    default: return childHome();
  }
}

function visualTile(kind) {
  if (kind === 'video') return '<img class="tile-video" src="' + cover + '" width="900" height="600" alt="">';
  if (kind === 'game') {
    return '<span class="tile-art tile-game" aria-hidden="true"><span class="tile-orbit"></span><span class="tile-planet"></span>' + star('tile-star') + '</span>';
  }
  return '<span class="tile-art tile-short" aria-hidden="true"><span class="tile-crescent"></span>' + star('tile-star') + '</span>';
}
function materialCard(item) {
  return '<a class="material-card ' + item.kind + '" href="#' + item.href + '">' + visualTile(item.kind) +
    '<div class="material-info"><span>' + item.meta + '</span><strong>' + item.name + '</strong></div><span class="item-arrow">' +
    icon('arrow') + '</span></a>';
}
function childHome() {
  return '<section class="child-intro"><h1 tabindex="-1">Привет, Лёша! <span aria-hidden="true">✦</span></h1><p>Что узнаем сегодня?</p></section>' +
    lessonFeature() + '<section class="child-picks"><h2>Попробуй ещё</h2><div class="materials">' +
    materialCard(materials[2]) + materialCard(materials[1]) + '</div></section>';
}
function catalogPage() {
  return '<section><div class="child-intro"><h1 tabindex="-1">Задания</h1><p>Попробуй найти разные фазы Луны.</p></div>' +
    '<div class="materials">' + materialCard(materials[1]) + '</div></section>';
}
function searchPage() {
  return '<section><div class="child-intro"><h1 tabindex="-1">Поиск</h1></div>' +
    '<div class="search-box">' + icon('search') + '<input type="search" id="search-materials" placeholder="Например, Луна" aria-label="Найти занятие"></div>' +
    '<p id="search-state" role="status" class="search-state">Все занятия</p><div class="materials" id="search-results">' +
    materials.map(materialCard).join('') + '</div></section>';
}
function profilePage() {
  return '<section class="panel profile-panel">' + avatar() + '<h1 tabindex="-1">Лёша, 6 лет</h1>' +
    '<p class="profile-connected">' + icon('check') + ' Профиль связан с родителем</p>' +
    '<div class="profile-actions">' + link('roditel', 'В кабинет родителя', 'primary', 'shield') +
    link('rebenok/prilozheniya', 'Мои приложения', 'secondary', 'grid') +
    '<button class="button text-link" type="button" data-action="ask-reset">' + icon('refresh') + ' Сбросить демо</button></div>' +
    '<dialog id="reset-dialog"><form method="dialog"><h2>Сбросить демо?</h2><p>Настройки лимитов и результаты занятий вернутся к исходным.</p>' +
    '<div class="dialog-actions"><button class="button secondary" value="cancel" autofocus>Отмена</button>' +
    '<button class="button primary" value="reset">Сбросить</button></div></form></dialog></section>';
}
function videoPage() {
  const watched = state.records[dayKey()]?.watched;
  return '<section class="lesson-page">' + link('rebenok', 'К занятиям', 'text-link go-back', 'back') +
    '<div class="child-intro"><h1 tabindex="-1">' + moonTitle + '</h1></div>' +
    '<div class="video-shell"><video id="moon-video" controls playsinline preload="metadata" poster="' + cover +
    '" aria-label="' + moonTitle + '"><source src="./moon-phases.mp4" type="video/mp4">Этот браузер не воспроизводит MP4.</video></div>' +
    '<p id="video-error" role="status" hidden>Ролик не загрузился. Обнови страницу или перейди к заданию.</p>' +
    '<div class="lesson-actions"><div id="video-done"' + (watched ? '' : ' hidden') + '>' +
    '<span id="watched-status" class="rule-pill free" role="status">' + icon('check') + ' Ролик просмотрен</span>' +
    link('rebenok/fazy-luny', 'Практика', 'primary', 'game') + '</div>' +
    link('rebenok/fazy-luny', 'Перейти к заданию', 'text-link', 'arrow', true) + '</div></section>';
}
function shortPage() {
  const watched = state.records[dayKey()]?.shortWatched;
  return '<section class="short-page"><div class="child-intro"><h1 tabindex="-1">Короткие видео</h1></div>' +
    '<div class="short-layout"><div class="short-screen"><div class="short-timer" aria-hidden="true"><span></span></div>' +
    '<div class="short-title"><span>18 секунд</span><h2>Луна меняет форму</h2></div>' +
    orbitMarkup('short-orbit', 0) + '<div class="short-phase">' + phaseMarkup('short-phase', 0) + '</div>' +
    '<p id="short-caption" aria-live="polite">Как Луну видно с Земли?</p></div><div class="short-controls">' +
    '<button type="button" id="short-play" class="button primary">' + icon('play') + '<span>Смотреть</span></button>' +
    '<div id="short-done"' + (watched ? '' : ' hidden') + '>' + link('rebenok/fazy-luny', 'Практика', 'secondary', 'game') + '</div></div></div></section>';
}
function gamePage() {
  const game = currentGame();
  const record = recordForToday();
  if (!record.started) {
    record.started = true;
    save();
  }
  if (game.done) {
    return '<section class="panel game-complete"><div class="success-art">' + phaseMarkup('success', 180) +
      star('success-left') + star('success-right') + '</div><span class="rule-pill free">' + icon('check') +
      ' Практика 2 из 2</span><h1 tabindex="-1">Готово!</h1><p>Ты нашёл серп и полную Луну</p><div class="complete-actions">' +
      '<button class="button secondary" type="button" data-action="repeat">' + icon('refresh') + ' Ещё раз</button>' +
      link('roditel/zanyatiya', 'В кабинет родителя', 'primary', 'shield') + '</div></section>';
  }
  const second = game.round === 1;
  return '<section class="game-page">' + link('rebenok/zadaniya', 'К заданиям', 'text-link go-back', 'back') +
    '<div class="game-heading"><div><h1 tabindex="-1">Фазы Луны</h1><p>Двигай Луну вокруг Земли.</p></div>' +
    '<span class="progress-chip" aria-label="Готово ' + game.round + ' из 2"><span class="progress-dots" aria-hidden="true"><i' +
    (second ? ' class="filled"' : '') + '></i><i></i></span><b>' + game.round + ' из 2</b></span></div>' +
    '<div class="task-banner"><div class="sample-phase">' + phaseMarkup('target', second ? 180 : 46) +
    '</div><div><span class="eyebrow">Образец</span><h2>' + (second ? 'Теперь найди полную Луну' : 'Сделай тонкий серп') +
    '</h2></div></div><div class="game-boards">' +
    '<div class="orbit-board"><h3>Орбита Луны</h3>' +
    orbitMarkup('game-orbit', game.angle, true) +
    '<div class="orbit-controls"><button class="angle-button" type="button" data-turn="-15" aria-label="Повернуть против часовой стрелки">' +
    icon('left') + '</button><span>Двигай Луну по дорожке</span><button class="angle-button" type="button" data-turn="15" aria-label="Повернуть по часовой стрелке">' +
    icon('right') + '</button></div></div><div class="view-board"><h3>Вид с Земли</h3>' +
    '<div id="earth-view" role="img" aria-label="' + phaseLabel(game.angle) + '">' + phaseMarkup('view', game.angle) +
    '</div></div></div><div class="check-row"><p id="game-feedback" role="status"></p>' +
    '<button type="button" class="button primary" id="check-phase">' + icon('check') + ' Проверить</button></div></section>';
}

function phaseLabel(angle) {
  const lit = illumination(angle);
  if (lit < 0.03) return 'Почти тёмная Луна';
  if (lit < 0.36) return 'Серп';
  if (lit < 0.64) return 'Половина Луны освещена';
  if (lit < 0.94) return 'Освещена большая часть Луны';
  return 'Полная Луна';
}

function wireVideo() {
  const video = app.querySelector('#moon-video');
  if (!video) return;
  const size = () => {
    if (video.videoWidth && video.videoHeight) {
      const ratio = video.videoWidth / video.videoHeight;
      video.style.setProperty('--video-ratio', ratio);
      video.style.setProperty('--video-width', Math.round(Math.min(900, ratio * 535)) + 'px');
    }
  };
  video.addEventListener('loadedmetadata', size);
  if (video.readyState >= 1) size();
  const error = () => { app.querySelector('#video-error').hidden = false; };
  video.addEventListener('error', error);
  video.querySelector('source').addEventListener('error', error);
  video.addEventListener('playing', () => {
    const record = recordForToday();
    if (record.videoStarted) return;
    record.videoStarted = true;
    save();
  }, { once: true });
  video.addEventListener('ended', () => {
    recordForToday().watched = true;
    save();
    app.querySelector('#video-done').hidden = false;
  });
  stopView = () => video.pause();
}

function wireShort() {
  const button = app.querySelector('#short-play');
  if (!button) return;
  const total = 18000;
  const captions = [
    'Солнце освещает половину Луны.',
    'С Земли видна только часть освещённой стороны.',
    'Сначала виден тонкий серп, потом — половина.',
    'Напротив Солнца видна полная Луна.'
  ];
  const model = app.querySelector('[data-orbit="short-orbit"]');
  const phase = app.querySelector('[data-phase="short-phase"]');
  const track = app.querySelector('.short-timer span');
  const caption = app.querySelector('#short-caption');
  let elapsed = 0;
  let last = 0;
  let frame = 0;
  let playing = false;

  function tick(now) {
    if (!playing) return;
    if (last) elapsed = Math.min(total, elapsed + now - last);
    last = now;
    updateModel(model, phase, elapsed / total * 180);
    track.style.width = elapsed / total * 100 + '%';
    const line = captions[Math.min(3, Math.floor(elapsed / 4500))];
    if (caption.textContent !== line) caption.textContent = line;
    if (elapsed === total) {
      playing = false;
      recordForToday().shortWatched = true;
      save();
      button.innerHTML = icon('refresh') + '<span>Смотреть снова</span>';
      app.querySelector('#short-done').hidden = false;
      return;
    }
    frame = requestAnimationFrame(tick);
  }
  button.addEventListener('click', () => {
    if (playing) {
      playing = false;
      cancelAnimationFrame(frame);
      button.innerHTML = icon('play') + '<span>Продолжить</span>';
      return;
    }
    if (elapsed === total) elapsed = 0;
    last = 0;
    playing = true;
    button.innerHTML = icon('pause') + '<span>Пауза</span>';
    frame = requestAnimationFrame(tick);
  });
  stopView = () => cancelAnimationFrame(frame);
}

function wireGame() {
  const svg = app.querySelector('[data-orbit="game-orbit"]');
  if (!svg) return;
  if (!state.orbitHintShown) {
    const hint = svg.querySelector('.moon-grab-hint');
    hint.addEventListener('animationstart', () => {
      state.orbitHintShown = true;
      save();
    }, { once: true });
    svg.querySelector('.orbital-moon').classList.add('show-grab-hint');
  }
  const view = app.querySelector('#earth-view');
  const phase = view.querySelector('svg');
  const feedback = app.querySelector('#game-feedback');
  const game = currentGame();
  let moving = null;

  function move(angle) {
    game.angle = normalize(angle);
    updateModel(svg, phase, game.angle);
    view.setAttribute('aria-label', phaseLabel(game.angle));
    feedback.textContent = '';
  }
  function usePointer(event) {
    const angle = angleFromPointer(svg, event);
    if (angle !== null) move(angle);
  }
  svg.addEventListener('pointerdown', (event) => {
    if (event.button !== 0 || moving !== null) return;
    moving = event.pointerId;
    svg.setPointerCapture(moving);
    usePointer(event);
  });
  svg.addEventListener('pointermove', (event) => {
    if (moving === event.pointerId) usePointer(event);
  });
  function endPointer(event) {
    if (moving !== event.pointerId) return;
    moving = null;
    save();
  }
  svg.addEventListener('pointerup', endPointer);
  svg.addEventListener('pointercancel', endPointer);
  app.querySelectorAll('[data-turn]').forEach((button) => {
    button.addEventListener('click', () => {
      move(game.angle + Number(button.dataset.turn));
      save();
    });
  });
  app.querySelector('#check-phase').addEventListener('click', () => {
    const lit = illumination(game.angle);
    const correct = game.round === 0 ? lit >= 0.055 && lit <= 0.25 : lit >= 0.94;
    if (!correct) {
      feedback.textContent = game.round === 0
        ? 'Подведи Луну ближе к Солнцу и сравни с образцом.'
        : 'Попробуй сторону орбиты напротив Солнца.';
      return;
    }
    game.round += 1;
    game.done = game.round === 2;
    const record = recordForToday();
    record.progress = Math.max(record.progress, game.round);
    save();
    render(true);
    if (!game.done) app.querySelector('#game-feedback').textContent = 'Серп найден! Теперь ищи полную Луну.';
  });
}

function wireSearch() {
  const field = app.querySelector('#search-materials');
  field?.addEventListener('input', () => {
    const query = field.value.trim().toLocaleLowerCase('ru-RU');
    const matches = materials.filter((item) => (item.name + ' ' + item.keys).toLocaleLowerCase('ru-RU').includes(query));
    app.querySelector('#search-results').innerHTML = matches.map(materialCard).join('');
    app.querySelector('#search-state').textContent = !query ? 'Все занятия' :
      matches.length ? 'Результатов — ' + matches.length : 'Ничего не нашлось. Попробуй поискать «Луна».';
  });
}
function wireReset() {
  const dialog = app.querySelector('#reset-dialog');
  dialog?.addEventListener('close', () => {
    if (dialog.returnValue !== 'reset') return;
    state = initialState();
    selectedDay = 6;
    save();
    location.hash = '';
  });
}

function currentRoute() {
  const hash = location.hash.slice(1).replace(/\/$/, '');
  const extras = ['zanyatie', 'roditel/predprosmotr', 'rebenok/profil', 'rebenok/prilozheniya', 'rebenok/luna', 'rebenok/fazy-luny'];
  return [ ...parentTabs, ...childTabs ].some(([path]) => path === hash) || extras.includes(hash) ? hash : '';
}
function render(focus = false) {
  stopView();
  stopView = () => {};
  const previous = route;
  route = currentRoute();
  if (route.startsWith('roditel') && !previous.startsWith('roditel')) selectedDay = 6;
  const parent = route.startsWith('roditel');
  const child = route.startsWith('rebenok');
  document.body.className = child ? 'child-body' : parent ? 'parent-body' : 'site-body';
  app.innerHTML = '<p id="storage-status" class="storage-warning" role="alert" hidden>Браузер не сохранил изменения. Они доступны, пока эта страница открыта.</p>' +
    (parent ? parentPage() : child ? childPage() : homePage());
  document.title = (parent ? 'Кабинет родителя — KidSpace' : child ? 'Детский режим — KidSpace' : 'KidSpace — видео и игры для детей 4–8 лет');
  wireVideo();
  wireShort();
  wireGame();
  wireSearch();
  wireReset();
  if (route === 'zanyatie') {
    app.querySelector('#zanyatie').scrollIntoView();
    if (focus) app.querySelector('#lesson-heading').focus({ preventScroll: true });
  } else if (focus) {
    window.scrollTo(0, 0);
    app.querySelector('h1')?.focus({ preventScroll: true });
  }
}

app.addEventListener('submit', (event) => {
  const form = event.target.closest('.limit-form');
  if (!form) return;
  event.preventDefault();
  const card = form.closest('[data-app]');
  const field = form.elements.minutes;
  const value = field.value.trim();
  const error = form.querySelector('.form-error');
  const minutes = Number(value);
  if (!/^\d+$/.test(value) || minutes < 1 || minutes > 1440) {
    error.textContent = 'Введите целое число от 1 до 1440 минут.';
    error.hidden = false;
    field.setAttribute('aria-invalid', 'true');
    return;
  }
  state.limits[card.dataset.app].limit = minutes;
  applyLimitChange(card, true);
});

app.addEventListener('click', (event) => {
  const target = event.target.closest('button');
  if (!target) return;
  if ('day' in target.dataset) {
    selectedDay = Number(target.dataset.day);
    const pane = app.querySelector('#parent-pane');
    pane.innerHTML = overviewPage();
    pane.querySelector('[data-day="' + selectedDay + '"]').focus({ preventScroll: true });
  }
  if ('openApp' in target.dataset) {
    const id = target.dataset.openApp;
    const status = app.querySelector('.device-message');
    const info = ruleFor(id);
    if (info.usable && id === 'kidspace') {
      location.hash = 'rebenok';
      return;
    }
    status.hidden = false;
    const item = apps.find((candidate) => candidate.id === id);
    status.textContent = item.label + ' · ' + (info.usable ? 'Приложение доступно. ' : '') + info.text;
  }
  switch (target.dataset.action) {
    case 'toggle': {
      const card = target.closest('[data-app]');
      const rule = state.limits[card.dataset.app];
      rule.allowed = !rule.allowed;
      applyLimitChange(card);
      break;
    }
    case 'unlimit': {
      const card = target.closest('[data-app]');
      state.limits[card.dataset.app].limit = null;
      applyLimitChange(card, true);
      card.querySelector('input').focus();
      break;
    }
    case 'ask-reset': {
      const dialog = app.querySelector('#reset-dialog');
      dialog.returnValue = '';
      dialog.showModal();
      break;
    }
    case 'repeat':
      state.games[dayKey()] = { angle: 90, round: 0, done: false };
      save();
      render(true);
      break;
  }
});

addEventListener('hashchange', () => {
  if (currentRoute() !== route) render(true);
});
addEventListener('storage', (event) => {
  if (event.key !== storageKey && event.key !== null) return;
  const previousRule = ruleFor('kidspace').usable;
  state = loadState();
  if (route === '' || route === 'zanyatie') {
    app.querySelector('.parent-example').outerHTML = parentExample();
    return;
  }
  if (route.startsWith('roditel') || route === 'rebenok/prilozheniya' ||
      route === 'rebenok/fazy-luny' || previousRule !== ruleFor('kidspace').usable) render();
});
render();
