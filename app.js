'use strict';

const { templates, lessons } = window.slovoletContent;
const audioId = window.slovoletAudioId;
const spokenText = window.slovoletSpokenText;
const canSpeak = window.slovoletCanSpeak;
const storageKey = 'slovolet.progress.v2';
const $ = (id) => document.getElementById(id);
const taskContent = $('task-content');
const assembly = $('assembly');
const tray = $('tray');
const feedback = $('feedback');
const actions = $('exercise-actions');
const instruction = $('instruction');
const adultDialog = $('adult-dialog');
const sample = $('sample');

const legacy = loadProgress('slovolet.progress.v1');
const saved = loadProgress(storageKey);
const state = {
  lesson: lessons[saved.lesson] ? saved.lesson : 0,
  positions: saved.positions ?? {},
  results: saved.results ?? {},
  adult: saved.adult ?? Boolean(legacy.adult),
};
const legacyStars = Object.keys(legacy.results ?? {}).length;
let round = newRound();
let freeRound = null;
let freeTemplate = '';
let playing = '';
let audioEpoch = 0;

function loadProgress(key) {
  try { return JSON.parse(localStorage.getItem(key)) ?? {}; } catch { return {}; }
}

function saveProgress() {
  try { localStorage.setItem(storageKey, JSON.stringify(state)); } catch {
    // The current session is usable when permanent storage is blocked.
  }
}

function lessonPosition(lesson) { return state.positions[lesson.id] ?? 0; }

function currentCard() {
  const lesson = lessons[state.lesson];
  return lesson.cards[lessonPosition(lesson)];
}

function templateName() {
  return freeTemplate || currentCard()?.template || lessons[state.lesson].template;
}

function newRound(template) {
  const card = template ? null : currentCard();
  const key = template || card?.template || lessons[state.lesson].template;
  const start = card?.type === 'read' ? card.answer : card?.start;
  return {
    parts: start ? [...start] : templates[key].groups.map(() => null),
    message: '', success: false, retried: false, heard: false, manual: false, last: -1,
  };
}

function activeRound() { return freeRound ?? round; }

function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function button(text, kind, style = '', icon) {
  const node = element('button', style);
  node.type = 'button';
  node.dataset.action = kind;
  node.dataset.focus = kind;
  if (icon) {
    const glyph = element('span', `${icon}-icon`);
    glyph.setAttribute('aria-hidden', 'true');
    node.append(glyph);
  }
  if (text) node.append(document.createTextNode(text));
  return node;
}

function action(text, kind, style = 'primary', icon) {
  return button(text, kind, `action ${style}`, icon);
}

function renderProgress() {
  const active = lessons[state.lesson];
  const index = lessonPosition(active);
  const total = legacyStars + Object.keys(state.results).length;
  $('star-count').textContent = total;
  $('stars').setAttribute('aria-label', `Звёзд собрано: ${total}`);
  $('lesson-tag').textContent = freeRound ? 'Свободная сборка' : active.name;
  $('counter').textContent = freeRound ? '' : `${Math.min(index + 1, active.cards.length)} из ${active.cards.length}`;
  const meter = $('meter');
  meter.hidden = Boolean(freeRound);
  meter.setAttribute('aria-valuenow', active.cards.filter((card) => state.results[card.id]).length);
  meter.setAttribute('aria-valuemax', active.cards.length);
  meter.replaceChildren(...active.cards.map((card, number) => {
    const segment = element('span');
    segment.classList.toggle('is-complete', Boolean(state.results[card.id]));
    segment.classList.toggle('is-current', index === number);
    return segment;
  }));

  $('route-steps').replaceChildren(...lessons.map((lesson, number) => {
    const done = lesson.cards.filter((card) => state.results[card.id]).length;
    const routeButton = button('', 'lesson', 'route-step');
    routeButton.dataset.index = number;
    if (!freeRound && state.lesson === number) routeButton.setAttribute('aria-current', 'step');
    const icon = element('span', 'route-token', lesson.icon);
    icon.setAttribute('aria-hidden', 'true');
    const name = element('span');
    name.append(element('strong', '', lesson.name), element('small', '', `${done} из ${lesson.cards.length} карточек`));
    const complete = done === lesson.cards.length;
    const marker = element('span', complete ? 'route-indicator is-done' : 'route-indicator', complete ? '✓' : state.lesson === number && !freeRound ? '●' : '');
    marker.setAttribute('aria-hidden', 'true');
    routeButton.append(icon, name, marker);
    return routeButton;
  }));
  $('toggle-free').lastElementChild.textContent = freeRound ? 'Вернуться к маршруту' : 'Свободная сборка';
}

const freeLabels = { syllable: 'Слоги', closed: 'Короткие слова', open: 'Два слога', phrase: 'Фразы', 'soft-syllable': 'Твёрдые и мягкие слоги', 'soft-word': 'Твёрдые и мягкие слова' };

function targetText(card, key) {
  const word = spokenText(key, card.answer);
  return key === 'phrase' ? `${word}.` : word;
}

function renderTask(card, key, type) {
  taskContent.replaceChildren();
  instruction.classList.toggle('sr-only', type === 'copy');
  if (type === 'free') {
    instruction.textContent = 'Собери что хочешь';
    const selector = element('div', 'free-selector');
    selector.setAttribute('aria-label', 'Длина сборки');
    for (const [id, label] of Object.entries(freeLabels)) {
      const choice = button(label, 'free-template');
      choice.dataset.template = id;
      choice.dataset.focus = `template-${id}`;
      choice.setAttribute('aria-pressed', String(key === id));
      selector.append(choice);
    }
    taskContent.append(selector);
  } else if (type === 'listen') {
    instruction.textContent = 'Собери на слух';
    const replay = action(playing === 'target' ? 'Слушаем…' : 'Послушать задание', 'target', 'secondary', 'sound');
    replay.setAttribute('aria-pressed', String(playing === 'target'));
    taskContent.append(replay);
  } else if (type === 'read') {
    instruction.textContent = 'Прочитай вслух';
    taskContent.append(element('p', 'task-note', 'Затем нажми на динамик и сравни с образцом.'));
  } else {
    instruction.textContent = card.title ?? (type === 'change' ? 'Поменяй один кубик' : 'Карточка с образцом');
    taskContent.append(element('p', `read-text${key === 'phrase' ? ' is-phrase' : ''}`, targetText(card, key)));
  }
}

function makeBrick(value, group, kind, last = false) {
  const style = `brick${last ? ' is-last' : ''}`;
  const tile = kind ? button(value, kind, style) : element('span', style, value);
  tile.dataset.group = group;
  if (kind) {
    tile.dataset.value = value;
    tile.dataset.focus = `${kind}-${group}-${value}`;
    tile.setAttribute('aria-label', kind === 'remove' ? `Убрать кубик «${value}»` : `Кубик «${value}»`);
  }
  return tile;
}

function renderAssembly(key, type, current) {
  const three = templates[key].groups.length === 3;
  assembly.className = `assembly${type === 'read' ? ' is-read' : ''}${three ? ' has-three' : ''}`;
  const slots = element('div', `slots${key === 'phrase' ? ' is-phrase' : ''}`);
  slots.setAttribute('role', 'group');
  slots.setAttribute('aria-label', type === 'read' ? 'Собранная карточка' : 'Твоя сборка');
  current.parts.forEach((part, index) => {
    if (part) {
      const kind = type === 'read' || current.success ? null : 'remove';
      slots.append(makeBrick(part, index, kind, kind && current.last === index));
    } else {
      const slot = element('span', 'slot', '+');
      slot.setAttribute('aria-label', `Пустое место. ${templates[key].groups[index].name}`);
      slots.append(slot);
    }
  });
  const ear = button('', 'assembly', 'ear', 'sound');
  ear.setAttribute('aria-label', 'Послушать сборку');
  ear.title = 'Послушать сборку';
  ear.setAttribute('aria-pressed', String(playing === 'assembly'));
  ear.disabled = !canSpeak(key, current.parts);
  assembly.replaceChildren(slots, ear);
}

function availableTiles(group, card, index) {
  if (freeRound) return group.tiles;
  if (card.choices) return card.choices[index];
  const answer = card.answer[index];
  const rotation = (lessonPosition(lessons[state.lesson]) + index) % group.tiles.length;
  const rotated = [...group.tiles.slice(rotation), ...group.tiles.slice(0, rotation)];
  const options = rotated.filter((value) => value !== answer).slice(0, 2);
  options.splice((rotation + 1) % 3, 0, answer);
  return options;
}

function renderTray(key, card, type, current) {
  tray.replaceChildren();
  if (type === 'read') return;
  const groups = element('div', `tray-grid${key === 'phrase' ? ' is-phrase' : ''}${templates[key].groups.length === 3 ? ' has-three' : ''}`);
  for (const [index, group] of templates[key].groups.entries()) {
    const field = element('fieldset', 'tile-set');
    field.append(element('legend', '', group.name));
    const tiles = element('div', 'tiles');
    for (const value of availableTiles(group, card, index)) {
      const tile = makeBrick(value, index, 'place');
      tile.disabled = current.success;
      tile.setAttribute('aria-pressed', String(current.parts[index] === value));
      tiles.append(tile);
    }
    field.append(tiles);
    groups.append(field);
  }
  tray.append(groups);
}

function readControls(current) {
  if (state.adult && (current.manual || current.heard)) {
    return [action('Самостоятельно', 'independent'), action('Сам исправился', 'corrected', 'secondary'), action('С подсказкой', 'assisted', 'tertiary')];
  }
  if (state.adult) return [action('Отметить чтение', 'manual', 'secondary')];
  if (current.heard || current.manual) {
    return [action('Получилось!', 'independent'), action('Попробую ещё раз', 'retry', 'secondary')];
  }
  return [];
}

function renderExercise(focus) {
  const card = currentCard();
  const key = templateName();
  const current = activeRound();
  const type = freeRound ? 'free' : card?.type;
  if (!type) {
    renderComplete();
    return;
  }
  renderTask(card, key, type);
  renderAssembly(key, type, current);
  renderTray(key, card, type, current);

  let options = [];
  if (current.success) options = [action('Дальше', 'next')];
  else if (type === 'read') options = readControls(current);
  else if (type === 'free') {
    const clear = action('Очистить сборку', 'clear', 'secondary');
    clear.disabled = !current.parts.some(Boolean);
    options = [clear];
  } else {
    const check = action('Проверить', 'check');
    check.disabled = !current.parts.every(Boolean);
    options = [check];
  }
  const readFeedback = current.heard ? (state.adult ? 'Как ребёнок прочитал?' : 'Совпало с образцом?') : '';
  const incomplete = current.parts.some(Boolean) && !canSpeak(key, current.parts);
  feedback.textContent = current.message || (incomplete ? 'Соедини согласную и гласную, чтобы услышать слог.' : readFeedback);
  feedback.classList.toggle('status-good', current.success);
  actions.replaceChildren(...options);
  if (focus) $('exercise').querySelector(`[data-focus="${CSS.escape(focus)}"]`)?.focus();
}

function renderComplete() {
  instruction.classList.remove('sr-only');
  instruction.textContent = 'Участок маршрута пройден!';
  const star = element('span', 'success-art', '★');
  star.setAttribute('aria-hidden', 'true');
  taskContent.replaceChildren(star);
  assembly.className = 'assembly is-empty';
  assembly.replaceChildren();
  tray.replaceChildren();
  feedback.classList.remove('status-good');
  const allDone = lessons.every((lesson) => lesson.cards.every((card) => state.results[card.id]));
  feedback.textContent = allDone ? 'Созвездие собрано!' : 'Можно продолжить полёт по маршруту.';
  const last = state.lesson === lessons.length - 1;
  const options = [action('Прочитай сам', 'open-reading', last ? 'primary' : 'secondary'), action('Пройти ещё раз', 'replay', 'tertiary')];
  if (!last) options.unshift(action('Следующий участок', 'next-lesson'));
  actions.replaceChildren(...options);
}

function render() { renderProgress(); renderExercise(); }

function stopAudio() {
  audioEpoch += 1;
  playing = '';
  sample.onended = null;
  sample.onerror = null;
  sample.pause();
  $('play-guide').setAttribute('aria-pressed', 'false');
  $('guide-label').textContent = 'Как играть';
}

async function playClip(id, origin) {
  const same = playing === origin;
  stopAudio();
  if (same) { renderExercise(origin); return; }
  const current = activeRound();
  const ticket = audioEpoch;
  playing = origin;
  if (origin === 'guide') {
    $('play-guide').setAttribute('aria-pressed', 'true');
    $('guide-label').textContent = 'Остановить';
  }
  if (!current.success) current.message = '';
  renderExercise(origin);

  function finish(failed) {
    if (ticket !== audioEpoch) return;
    stopAudio();
    const reading = !freeRound && currentCard()?.type === 'read' && origin === 'assembly';
    if (reading) { current.heard = !failed; current.manual = failed; }
    if (failed) current.message = 'Не удалось включить звук. Попробуй ещё раз.';
    const focus = document.activeElement?.dataset.focus;
    renderExercise(reading && focus === 'assembly' ? 'independent' : focus);
  }

  sample.onended = () => finish(false);
  sample.onerror = () => finish(true);
  sample.src = window.slovoletOfflineAudio?.[id] ?? `./assets/silero/${id}.mp3`;
  try { await sample.play(); } catch { finish(true); }
}

function openLesson(index, replay = false) {
  window.slovoletReading?.close();
  stopAudio();
  state.lesson = index;
  freeRound = null;
  freeTemplate = '';
  if (replay) state.positions[lessons[index].id] = 0;
  round = newRound();
  saveProgress();
  render();
  instruction.focus();
}

function award(result, source) {
  const card = currentCard();
  if (!state.results[card.id]) {
    state.results[card.id] = { result, source };
    saveProgress();
    renderProgress();
    const stars = $('stars');
    stars.classList.remove('bump');
    requestAnimationFrame(() => requestAnimationFrame(() => stars.classList.add('bump')));
  }
  round.success = true;
  round.message = card.title === 'Поменяй гласную'
    ? 'Получилось! Послушай, как теперь звучит первая согласная.'
    : source === 'build' ? 'Получилось!' : 'Чтение отмечено.';
  renderExercise('next');
}

function modifyPart(group, value, focus) {
  const current = activeRound();
  stopAudio();
  current.parts[group] = value;
  current.last = value ? group : -1;
  current.message = '';
  renderExercise(focus);
}

$('exercise').addEventListener('click', (event) => {
  const pressed = event.target.closest('button');
  if (!pressed) return;
  const current = activeRound();
  const key = templateName();
  switch (pressed.dataset.action) {
    case 'target': playClip(audioId(key, currentCard().answer), 'target'); break;
    case 'assembly': playClip(audioId(key, current.parts), 'assembly'); break;
    case 'place': modifyPart(Number(pressed.dataset.group), pressed.dataset.value, pressed.dataset.focus); break;
    case 'remove': modifyPart(Number(pressed.dataset.group), null, `place-${pressed.dataset.group}-${pressed.dataset.value}`); break;
    case 'check':
      stopAudio();
      if (current.parts.every((part, index) => part === currentCard().answer[index])) award(current.retried ? 'corrected' : 'independent', 'build');
      else {
        current.retried = true;
        current.message = 'Пока не совпало. Попробуй заменить кубик.';
        renderExercise('check');
      }
      break;
    case 'retry':
      stopAudio();
      current.heard = false;
      current.manual = false;
      current.retried = true;
      current.message = 'Прочитай ещё раз и сравни с образцом.';
      renderExercise('assembly');
      break;
    case 'manual': current.manual = true; current.message = 'Как ребёнок прочитал?'; renderExercise('independent'); break;
    case 'independent':
    case 'corrected':
    case 'assisted': {
      stopAudio();
      const mark = pressed.dataset.action === 'independent' && current.retried ? 'corrected' : pressed.dataset.action;
      award(mark, state.adult ? 'adult' : 'self');
      break;
    }
    case 'next':
      state.positions[lessons[state.lesson].id] = lessonPosition(lessons[state.lesson]) + 1;
      openLesson(state.lesson);
      break;
    case 'replay': openLesson(state.lesson, true); break;
    case 'next-lesson': openLesson(state.lesson + 1); break;
    case 'open-reading': window.slovoletReading?.open(); break;
    case 'clear':
    case 'free-template':
      stopAudio();
      freeTemplate = pressed.dataset.template ?? freeTemplate;
      freeRound = newRound(freeTemplate);
      renderExercise(pressed.dataset.focus);
      break;
  }
});

$('route-steps').addEventListener('click', (event) => {
  const pressed = event.target.closest('[data-index]');
  if (pressed) openLesson(Number(pressed.dataset.index));
});

$('toggle-free').addEventListener('click', () => {
  window.slovoletReading?.close();
  stopAudio();
  if (freeRound) {
    freeRound = null;
    freeTemplate = '';
  } else {
    freeTemplate = templateName();
    freeRound = newRound(freeTemplate);
  }
  render();
  instruction.focus();
});

$('play-guide').addEventListener('click', () => playClip('guide', 'guide'));

function renderAdultStats() {
  const checks = lessons.flatMap((lesson) => lesson.cards).filter((card) => card.check);
  const results = checks.map((card) => state.results[card.id]).filter(Boolean);
  const rows = [['Отметка взрослого', 'adult'], ['Самооценка ребёнка', 'self']].map(([label, source]) => {
    const marks = results.filter((mark) => mark.source === source);
    const count = (result) => marks.filter((mark) => mark.result === result).length;
    const row = element('div', 'stat');
    row.append(element('strong', '', label), element('span', '', `${count('independent')} самостоятельно из ${marks.length}`));
    if (marks.length) row.append(element('small', '', `После повтора: ${count('corrected')} · С подсказкой: ${count('assisted')}`));
    return row;
  });
  const built = Object.values(state.results).filter((mark) => mark.source === 'build');
  const buildRow = element('div', 'stat');
  buildRow.append(element('strong', '', 'Сборки'), element('span', '', `${built.filter((mark) => mark.result === 'independent').length} с первого раза из ${built.length}`));
  $('adult-stats').replaceChildren(...rows, buildRow);
  if (legacyStars) $('adult-stats').append(element('p', 'report-history', `Звёзды первой версии сохранены: ${legacyStars}.`));
}

$('open-adult').addEventListener('click', () => {
  stopAudio();
  renderExercise();
  $('adult-mode').checked = state.adult;
  renderAdultStats();
  adultDialog.showModal();
});

$('adult-mode').addEventListener('change', (event) => {
  state.adult = event.target.checked;
  saveProgress();
  renderExercise();
});

document.addEventListener('slovolet:reading-open', stopAudio);

render();
