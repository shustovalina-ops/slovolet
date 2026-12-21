'use strict';

(() => {
  const { templates, lessons } = window.slovoletContent;
  const { slovoletAudioId: audioId, slovoletSpokenText: spokenText, slovoletCanSpeak: canSpeak } = window;
  const byId = new Map(lessons.map((lesson) => [lesson.id, lesson]));
  const storageKey = 'slovolet.progress.v2';
  const $ = (id) => document.getElementById(id);
  const taskContent = $('task-content');
  const assembly = $('assembly');
  const tray = $('tray');
  const feedback = $('feedback');
  const actions = $('exercise-actions');
  const instruction = $('instruction');
  const sample = $('sample');

  function load(key) {
    try { return JSON.parse(localStorage.getItem(key)) ?? {}; } catch { return {}; }
  }

  function save(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* Play is still available for this visit. */ }
  }

  const saved = load(storageKey);
  const previousOrder = ['syllables', 'words', 'phrases', 'position'];
  const storedStage = saved.stage ?? previousOrder[saved.lesson];
  const state = {
    stage: byId.has(storedStage) ? storedStage : 'syllables',
    positions: saved.positions ?? {},
    results: saved.results ?? {},
    cycles: saved.cycles ?? {},
    orders: saved.orders ?? {},
  };
  const wallet = window.slovoletStars;
  let course = null;
  let round = newRound();
  let playing = '';
  let audioEpoch = 0;

  function lessonPosition(lesson) { return state.positions[lesson.id] ?? 0; }
  function currentLesson() { return course ? byId.get(course.stage) : byId.get(state.stage); }
  function practiceCards(lesson) {
    const order = state.orders[lesson.id];
    if (!Array.isArray(order)) return lesson.cards;
    const byCard = new Map(lesson.cards.map((card) => [card.id, card]));
    const ordered = [];
    for (const id of order) {
      if (byCard.has(id)) {
        ordered.push(byCard.get(id));
        byCard.delete(id);
      }
    }
    return [...ordered, ...byCard.values()];
  }

  function shufflePractice(lesson) {
    const previous = practiceCards(lesson).map((card) => card.id);
    const shuffled = [...previous];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    // A replay should start with a different card, even if the shuffle happened to keep the first one.
    if (shuffled.length > 1 && shuffled[0] === previous[0]) {
      const j = 1 + Math.floor(Math.random() * (shuffled.length - 1));
      [shuffled[0], shuffled[j]] = [shuffled[j], shuffled[0]];
    }
    state.orders[lesson.id] = shuffled;
  }

  function currentCard() {
    const lesson = currentLesson();
    return course ? lesson.cards.find((card) => card.id === course.card) : practiceCards(lesson)[lessonPosition(lesson)];
  }
  function templateName() { return currentCard()?.template ?? currentLesson().template; }

  function newRound() {
    const card = currentCard();
    const start = card?.type === 'read' ? card.answer : card?.start;
    return {
      parts: start ? [...start] : templates[templateName()].groups.map(() => null),
      message: '', success: false, retried: false, heard: false, last: -1, wrong: '',
    };
  }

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

  function show(panel, title, inCourse = false) {
    if (panel !== 'builder') stopAudio();
    if (panel !== 'reading') window.slovoletReading?.stop();
    if (panel !== 'course') window.slovoletCourse?.stopAudio();
    for (const name of ['builder', 'reading', 'course', 'crew']) $(`${name}-panel`).hidden = name !== panel;
    const training = panel === 'builder' && !inCourse;
    $('page-title').textContent = title;
    const activeSection = inCourse || panel === 'course' ? 'open-course'
      : training ? 'open-builder' : panel === 'reading' ? 'open-reading' : null;
    for (const id of ['open-builder', 'open-course', 'open-reading']) {
      if (id === activeSection) $(id).setAttribute('aria-current', 'page');
      else $(id).removeAttribute('aria-current');
    }
    $('open-crew').setAttribute('aria-expanded', String(panel === 'crew'));
    document.querySelector('.shell').classList.toggle('is-reading', !training);
    window.scrollTo(0, 0);
  }

  window.slovoletUI = { element, button, action, show, load, save };

  function renderProgress() {
    const active = currentLesson();
    const card = currentCard();
    const maximum = course?.total ?? active.cards.length;
    const index = course?.index ?? lessonPosition(active);
    const done = course || state.cycles[active.id] ? Math.min(maximum, index + Number(round.success)) : active.cards.filter((item) => state.results[item.id]).length;
    wallet.render();
    $('lesson-tag').textContent = card?.group ? `${active.name} · ${card.group}` : active.name;
    $('counter').textContent = `${Math.min(index + 1, maximum)} из ${maximum}`;
    const meter = $('meter');
    meter.setAttribute('aria-valuenow', done);
    meter.setAttribute('aria-valuemax', maximum);
    const segments = Math.min(maximum, 30);
    meter.replaceChildren(...Array.from({ length: segments }, (_, number) => {
      const segment = element('span');
      const end = Math.ceil((number + 1) * maximum / segments);
      segment.classList.toggle('is-complete', end <= done);
      segment.classList.toggle('is-current', Math.floor(index * segments / maximum) === number);
      return segment;
    }));

    $('route-steps').replaceChildren(...lessons.map((lesson) => {
      const completed = lesson.cards.filter((item) => state.results[item.id]).length;
      const routeButton = button('', 'lesson', 'route-step');
      routeButton.dataset.stage = lesson.id;
      const selected = state.stage === lesson.id;
      if (selected) routeButton.setAttribute('aria-current', 'step');
      const icon = element('span', 'route-token', lesson.icon);
      icon.setAttribute('aria-hidden', 'true');
      const label = element('span');
      label.append(element('strong', '', lesson.name), element('small', '', `${completed} из ${lesson.cards.length} · +${wallet.rewards[lesson.id]} ★`));
      const complete = completed === lesson.cards.length;
      const marker = element('span', complete ? 'route-indicator is-done' : 'route-indicator', complete ? '✓' : selected ? '●' : '');
      marker.setAttribute('aria-hidden', 'true');
      routeButton.append(icon, label, marker);
      return routeButton;
    }));
  }

  function renderTask(card, key, phrase) {
    taskContent.replaceChildren();
    instruction.classList.toggle('sr-only', card.type === 'copy');
    if (card.type === 'listen') {
      instruction.textContent = 'Собери на слух';
      const replay = action(playing === 'target' ? 'Слушаем…' : 'Послушать задание', 'target', 'secondary', 'sound');
      replay.setAttribute('aria-pressed', String(playing === 'target'));
      taskContent.append(replay);
    } else if (card.type === 'read') {
      instruction.textContent = 'Прочитай вслух';
      taskContent.append(element('p', 'task-note', 'Послушай и сравни с образцом.'));
    } else {
      instruction.textContent = card.title ?? (card.type === 'change' ? 'Поменяй один кубик' : 'Карточка с образцом');
      const text = spokenText(key, card.answer);
      taskContent.append(element('p', `read-text${phrase ? ' is-phrase' : ''}`, phrase ? `${text}.` : text));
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

  function renderAssembly(key, type, phrase) {
    const many = round.parts.length >= 3;
    assembly.className = `assembly${type === 'read' ? ' is-read' : ''}${many ? ' has-three' : ''}`;
    const slots = element('div', `slots${phrase ? ' is-phrase' : ''}`);
    slots.setAttribute('role', 'group');
    slots.setAttribute('aria-label', type === 'read' ? 'Собранная карточка' : 'Твоя сборка');
    round.parts.forEach((part, index) => {
      if (part) {
        const kind = type === 'read' || round.success ? null : 'remove';
        slots.append(makeBrick(part, index, kind, kind && round.last === index));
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
    ear.disabled = !canSpeak(key, round.parts);
    assembly.replaceChildren(slots, ear);
  }

  function availableTiles(group, card, index) {
    if (card.choices) return card.choices[index];
    const answer = card.answer[index];
    const rotation = ((course?.index ?? lessonPosition(currentLesson())) + index) % group.tiles.length;
    const rotated = [...group.tiles.slice(rotation), ...group.tiles.slice(0, rotation)];
    const options = rotated.filter((value) => value !== answer).slice(0, 2);
    options.splice((rotation + 1) % 3, 0, answer);
    return options;
  }

  function renderTray(key, card, phrase) {
    tray.replaceChildren();
    if (card.type === 'read') return;
    const groups = element('div', `tray-grid${phrase ? ' is-phrase' : ''}${round.parts.length >= 3 ? ' has-three' : ''}`);
    templates[key].groups.forEach((group, index) => {
      const field = element('fieldset', 'tile-set');
      field.append(element('legend', '', group.name));
      const tiles = element('div', 'tiles');
      for (const value of availableTiles(group, card, index)) {
        const tile = makeBrick(value, index, 'place');
        tile.disabled = round.success;
        tile.setAttribute('aria-pressed', String(round.parts[index] === value));
        tiles.append(tile);
      }
      field.append(tiles);
      groups.append(field);
    });
    tray.append(groups);
  }

  function renderExercise(focus) {
    const card = currentCard();
    const key = templateName();
    if (!card) {
      renderComplete();
      return;
    }
    const phrase = templates[key].join === ' ';
    renderTask(card, key, phrase);
    renderAssembly(key, card.type, phrase);
    renderTray(key, card, phrase);
    let options = [];
    if (round.success) options = [action('Дальше', 'next')];
    else if (card.type === 'read') {
      if (round.heard) options = [action('Получилось!', 'independent'), action('Попробую ещё раз', 'retry', 'secondary')];
    } else {
      const check = action('Проверить', 'check');
      check.disabled = !round.parts.every(Boolean) || JSON.stringify(round.parts) === round.wrong;
      options = [check];
    }
    const incomplete = round.parts.some(Boolean) && !canSpeak(key, round.parts);
    const prompt = card.type === 'read' && round.heard ? 'Совпало с образцом?' : '';
    feedback.textContent = round.message || (incomplete ? 'Соедини буквы, чтобы услышать слог.' : prompt);
    feedback.classList.toggle('status-good', round.success);
    actions.replaceChildren(...options);
    if (focus) $('exercise').querySelector(`[data-focus="${CSS.escape(focus)}"]`)?.focus();
  }

  function renderComplete() {
    instruction.classList.remove('sr-only');
    instruction.textContent = 'Этап пройден!';
    taskContent.replaceChildren(element('span', 'success-art', '★'));
    assembly.className = 'assembly is-empty';
    assembly.replaceChildren();
    tray.replaceChildren();
    feedback.classList.remove('status-good');
    feedback.textContent = '';
    const next = lessons[lessons.indexOf(currentLesson()) + 1];
    const options = [action('Урок', 'course', next ? 'secondary' : 'primary'), action('Повторить', 'replay', 'tertiary')];
    if (next) options.unshift(action('Следующий этап', 'next-lesson'));
    actions.replaceChildren(...options);
  }

  function render() { renderProgress(); renderExercise(); }
  function remember() { course?.update(round); }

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
    const guide = origin === 'guide';
    const builderVisible = !$('builder-panel').hidden;
    const same = playing === origin;
    stopAudio();
    if (same) {
      if (builderVisible) renderExercise(guide ? undefined : origin);
      return;
    }
    const ticket = audioEpoch;
    playing = origin;
    if (guide) {
      window.slovoletReading?.stop();
      window.slovoletCourse?.stopAudio();
      $('play-guide').setAttribute('aria-pressed', 'true');
      $('guide-label').textContent = 'Остановить';
    }
    if (!guide && !round.success) round.message = '';
    if (builderVisible) renderExercise(guide ? undefined : origin);
    const finish = (failed) => {
      if (ticket !== audioEpoch) return;
      stopAudio();
      if (guide) {
        if (failed) $('guide-label').textContent = 'Нет звука';
        if (builderVisible) renderExercise();
        return;
      }
      const read = currentCard()?.type === 'read' && origin === 'assembly';
      if (read) round.heard = true;
      if (failed) round.message = 'Не удалось включить звук. Попробуй ещё раз.';
      remember();
      const focus = document.activeElement?.dataset.focus;
      renderExercise(read && focus === 'assembly' ? 'independent' : focus);
    };
    sample.onended = () => finish(false);
    sample.onerror = () => finish(true);
    sample.src = window.slovoletOfflineAudio?.[id] ?? `./assets/silero/${id}.mp3${guide ? '?v=10' : ''}`;
    try { await sample.play(); } catch { finish(true); }
  }

  function openLesson(id = state.stage, replay = false) {
    stopAudio();
    course = null;
    state.stage = id;
    if (replay) {
      shufflePractice(byId.get(id));
      state.positions[id] = 0;
      state.cycles[id] = (state.cycles[id] ?? 0) + 1;
    }
    round = newRound();
    save(storageKey, state);
    show('builder', 'Собери и прочитай');
    render();
    instruction.focus();
  }

  function openCourse(context) {
    stopAudio();
    course = context;
    round = context.round ?? newRound();
    show('builder', `Урок ${context.number}`, true);
    render();
    instruction.focus();
  }

  window.slovoletBuilder = { openCourse, openLesson, stopAudio };

  function award(result) {
    const card = currentCard();
    if (round.success) return;
    const stage = currentLesson().id;
    // The initial cycle preserves previously earned cards on migration. New cycles pay again.
    const cycle = state.cycles[stage] ?? 0;
    const token = course ? `lesson:${course.number}:${course.index}` : `practice:${stage}:${cycle}:${card.id}`;
    const awarded = wallet.earn(token, wallet.rewards[stage]);
    if (!state.results[card.id]) {
      state.results[card.id] = { result, source: card.type === 'read' ? 'self' : 'build' };
      save(storageKey, state);
    }
    round.success = true;
    round.message = awarded ? `Получилось! +${awarded} ★` : 'Получилось!';
    remember();
    renderProgress();
    renderExercise('next');
  }

  function modifyPart(group, value, focus) {
    stopAudio();
    round.parts[group] = value;
    round.last = value ? group : -1;
    round.message = '';
    remember();
    renderExercise(focus);
  }

  $('exercise').addEventListener('click', (event) => {
    const pressed = event.target.closest('button');
    if (!pressed || pressed.disabled) return;
    const key = templateName();
    switch (pressed.dataset.action) {
      case 'target': playClip(audioId(key, currentCard().answer), 'target'); break;
      case 'assembly': playClip(audioId(key, round.parts), 'assembly'); break;
      case 'place': modifyPart(Number(pressed.dataset.group), pressed.dataset.value, pressed.dataset.focus); break;
      case 'remove': modifyPart(Number(pressed.dataset.group), null, `place-${pressed.dataset.group}-${pressed.dataset.value}`); break;
      case 'check':
        stopAudio();
        if (round.parts.every((part, index) => part === currentCard().answer[index])) award(round.retried ? 'corrected' : 'independent');
        else {
          round.retried = true;
          round.wrong = JSON.stringify(round.parts);
          round.message = 'Пока не совпало. Замени кубик.';
          remember();
          renderExercise();
        }
        break;
      case 'retry':
        stopAudio();
        round.heard = false;
        round.retried = true;
        round.message = 'Прочитай ещё раз.';
        renderExercise('assembly');
        break;
      case 'independent': stopAudio(); award(round.retried ? 'corrected' : 'independent'); break;
      case 'next':
        if (course) course.next();
        else {
          state.positions[state.stage] = lessonPosition(currentLesson()) + 1;
          openLesson();
        }
        break;
      case 'replay': openLesson(state.stage, true); break;
      case 'next-lesson': openLesson(lessons[lessons.indexOf(currentLesson()) + 1].id); break;
      case 'course': window.slovoletCourse.open(); break;
    }
  });

  $('route-steps').addEventListener('click', (event) => {
    const pressed = event.target.closest('[data-stage]');
    if (pressed) openLesson(pressed.dataset.stage);
  });
  $('open-builder').addEventListener('click', () => {
    if (!$('open-builder').hasAttribute('aria-current')) openLesson();
  });
  $('open-reading').addEventListener('click', () => {
    if (!$('open-reading').hasAttribute('aria-current')) window.slovoletReading.open();
  });
  $('open-course').addEventListener('click', () => {
    if (!$('open-course').hasAttribute('aria-current')) window.slovoletCourse.open();
  });
  $('open-crew').addEventListener('click', () => window.slovoletCourse.openCrew());
  $('stars').addEventListener('click', () => window.slovoletCourse.openCrew(true));
  $('play-guide').addEventListener('click', () => playClip('guide', 'guide'));
  const dialog = $('reset-dialog');
  $('open-reset').addEventListener('click', () => {
    stopAudio();
    window.slovoletReading?.stop();
    window.slovoletCourse?.stopAudio();
    dialog.showModal();
  });
  $('confirm-reset').addEventListener('click', () => {
    try {
      for (const key of ['slovolet.progress.v1', storageKey, 'slovolet.reading.v1', 'slovolet.course.v1', wallet.key]) localStorage.removeItem(key);
    } catch { /* Storage can be unavailable. */ }
    location.reload();
  });

  render();
})();
