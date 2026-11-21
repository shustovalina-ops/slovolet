'use strict';

(() => {
  const passages = window.slovoletReadingCards;
  const byId = new Map(passages.map((card) => [card.id, card]));
  const storageKey = 'slovolet.reading.v1';
  const panel = document.getElementById('reading-panel');
  const builder = document.getElementById('builder-panel');
  const screen = panel.closest('main');
  const toggle = document.getElementById('open-reading');
  const stage = document.getElementById('reading-stage');
  const counter = document.getElementById('reading-counter');
  const status = document.getElementById('reading-status');
  const audio = document.getElementById('reading-audio');
  const progress = restore();
  let audioVersion = 0;

  function restore() {
    const empty = { mode: 'practice', seen: {}, practice: null, practiceResults: {}, sprint: null, result: null, history: [] };
    try {
      const previous = JSON.parse(localStorage.getItem(storageKey));
      if (!previous || !['practice', 'sprint'].includes(previous.mode)) return empty;
      const result = { ...empty, ...previous };
      if (result.practice && !byId.has(result.practice.id)) result.practice = null;
      if (result.sprint && !result.sprint.deck.every((id) => byId.has(id))) result.sprint = null;
      return result;
    } catch { return empty; }
  }

  function save() {
    try { localStorage.setItem(storageKey, JSON.stringify(progress)); } catch {
      // Practice remains available when saving is disabled in the browser.
    }
  }

  function choose(count, excluded = []) {
    return passages.filter((card) => !excluded.includes(card.id))
      .map((card) => ({ id: card.id, seen: progress.seen[card.id] ?? 0, tie: Math.random() }))
      .sort((a, b) => a.seen - b.seen || a.tie - b.tie)
      .slice(0, count).map(({ id }) => id);
  }

  function markSeen(id) {
    progress.seen[id] = (progress.seen[id] ?? 0) + 1;
  }

  function newPractice() {
    const excluded = [...(progress.sprint?.deck ?? []), progress.practice?.id];
    const id = Object.keys(progress.seen).length ? choose(1, excluded)[0] : passages[0].id;
    progress.practice = { id, phase: 'read', answer: null };
    markSeen(id);
  }

  function newSprint(size) {
    const deck = choose(size, [progress.practice?.id]);
    progress.sprint = { deck, index: 0, answers: [], phase: 'read' };
    progress.result = null;
    markSeen(deck[0]);
  }

  function el(tag, text, css) {
    const node = document.createElement(tag);
    if (text) node.textContent = text;
    if (css) node.className = css;
    return node;
  }

  function control(text, action, css = 'action primary') {
    const node = el('button', text, css);
    node.type = 'button';
    node.dataset.readingAction = action;
    return node;
  }

  function row(...buttons) {
    const node = el('div', '', 'reading-controls');
    node.append(...buttons);
    return node;
  }

  function current() {
    const sprint = progress.mode === 'sprint' ? progress.sprint : null;
    if (sprint) return { card: byId.get(sprint.deck[sprint.index]), attempt: sprint, answer: sprint.answers[sprint.index], sprint };
    const attempt = progress.practice;
    return { card: byId.get(attempt.id), attempt, answer: attempt.answer, sprint: null };
  }

  function renderPassage() {
    const { card, attempt, answer, sprint } = current();
    const passage = el('p', card.text, 'reading-passage');
    passage.tabIndex = -1;
    counter.textContent = sprint ? `${sprint.index + 1} из ${sprint.deck.length}` : '';
    stage.append(passage);
    if (attempt.phase === 'read') {
      stage.append(row(control('Прочитал', 'question')));
      return;
    }

    const section = el('section', '', 'reading-question');
    const head = el('div', '', 'reading-question-head');
    const heading = el('h2', card.question);
    heading.tabIndex = -1;
    heading.id = 'reading-question-title';
    section.setAttribute('aria-labelledby', heading.id);
    const speaker = control('', 'replay', 'ear');
    speaker.setAttribute('aria-label', 'Послушать вопрос');
    speaker.setAttribute('aria-pressed', 'false');
    const glyph = el('span', '', 'sound-icon');
    glyph.setAttribute('aria-hidden', 'true');
    speaker.append(glyph);
    head.append(heading, speaker);

    const options = el('div', '', 'answer-list');
    const answered = attempt.phase === 'answered';
    card.options.forEach((option, index) => {
      const choice = control(option, 'answer', 'answer-choice');
      choice.dataset.answer = index;
      if (answered) {
        choice.disabled = true;
        choice.classList.toggle('is-correct', index === card.correct);
        choice.classList.toggle('is-chosen', index === answer);
      }
      options.append(choice);
    });
    section.append(head, options);
    if (answered) {
      const correct = answer === card.correct;
      const feedback = el('p', correct ? 'Верно!' : `Ответ: ${card.options[card.correct]}.`, `reading-feedback${correct ? ' is-correct' : ''}`);
      const next = !sprint ? 'Новый отрывок' : sprint.index === sprint.deck.length - 1 ? 'Результат' : 'Дальше';
      section.append(feedback, row(control(next, 'next')));
    }
    stage.append(section);
  }

  function renderSprintEnd() {
    const result = progress.result;
    const box = el('div', '', 'sprint-result');
    const summary = el('h2', `${result.correct} из ${result.size}`);
    summary.tabIndex = -1;
    box.append(summary, el('p', 'Верных ответов'));
    if (result.previous !== null) {
      const improved = result.correct > result.previous;
      box.append(el('p', `Прошлый спринт: ${result.previous} из ${result.size}.`, improved ? 'score-delta' : ''));
    } else {
      box.append(el('p', 'Первый результат сохранён.'));
    }
    box.append(row(control('Новый спринт', 'reset')));
    stage.append(box);
  }

  function render(focus) {
    panel.querySelectorAll('[data-reading]').forEach((button) => {
      button.setAttribute('aria-pressed', String(button.dataset.reading === progress.mode));
    });
    stage.replaceChildren();
    counter.textContent = '';
    if (progress.mode === 'practice' || progress.sprint) renderPassage();
    else if (progress.result) renderSprintEnd();
    else {
      const box = el('div', '', 'sprint-setup');
      box.append(el('h2', 'Сколько карточек?'), row(control('5 карточек', 'start-five'), control('10 карточек', 'start-ten', 'action secondary')));
      stage.append(box);
    }
    if (focus) stage.querySelector(focus)?.focus();
  }

  function stopQuestion() {
    audioVersion += 1;
    audio.pause();
    audio.onended = null;
    audio.onerror = null;
    stage.querySelector('[data-reading-action="replay"]')?.setAttribute('aria-pressed', 'false');
    status.textContent = '';
  }

  async function playQuestion(card) {
    stopQuestion();
    const version = audioVersion;
    const speaker = stage.querySelector('[data-reading-action="replay"]');
    speaker?.setAttribute('aria-pressed', 'true');
    const finish = (failed) => {
      if (version !== audioVersion) return;
      stopQuestion();
      if (failed) status.textContent = 'Звук не включился. Вопрос виден на экране.';
    };
    const id = `reading-${card.id}`;
    audio.src = window.slovoletOfflineAudio?.[id] ?? `./assets/silero/${id}.mp3`;
    audio.onended = () => finish(false);
    audio.onerror = () => finish(true);
    try { await audio.play(); } catch { finish(true); }
  }

  function open() {
    if (!panel.hidden) return;
    document.dispatchEvent(new Event('slovolet:reading-open'));
    if (progress.mode === 'practice' && !progress.practice) newPractice();
    document.getElementById('page-title').textContent = 'Прочитай сам';
    document.getElementById('play-guide').hidden = true;
    toggle.textContent = 'К кубикам';
    toggle.setAttribute('aria-expanded', 'true');
    builder.hidden = true;
    panel.hidden = false;
    screen.classList.add('is-reading');
    save();
    render('.reading-passage, .sprint-result h2');
  }

  function close() {
    if (panel.hidden) return;
    stopQuestion();
    document.getElementById('page-title').textContent = 'Собери и прочитай';
    document.getElementById('play-guide').hidden = false;
    toggle.textContent = 'Прочитай сам';
    toggle.setAttribute('aria-expanded', 'false');
    panel.hidden = true;
    builder.hidden = false;
    screen.classList.remove('is-reading');
  }

  window.slovoletReading = { open, close };
  toggle.setAttribute('aria-expanded', 'false');
  toggle.addEventListener('click', () => panel.hidden ? open() : close());

  function finishSprint(sprint) {
    const size = sprint.deck.length;
    const correct = sprint.deck.filter((id, i) => byId.get(id).correct === sprint.answers[i]).length;
    const previous = progress.history.find((item) => item.size === size)?.correct ?? null;
    progress.result = { size, correct, previous };
    progress.history = [{ size, correct }, ...progress.history].slice(0, 20);
    progress.sprint = null;
  }

  panel.addEventListener('click', (event) => {
    const pressed = event.target.closest('button');
    if (!pressed) return;
    if (pressed.dataset.reading) {
      stopQuestion();
      progress.mode = pressed.dataset.reading;
      if (progress.mode === 'practice' && !progress.practice) newPractice();
      save();
      render();
      return;
    }
    const action = pressed.dataset.readingAction;
    if (action === 'start-five' || action === 'start-ten') {
      newSprint(action === 'start-five' ? 5 : 10);
      save();
      render('.reading-passage');
      return;
    }
    if (action === 'reset') {
      progress.result = null;
      save();
      render('[data-reading-action="start-five"]');
      return;
    }
    const { card, attempt, sprint } = current();
    if (action === 'question') {
      attempt.phase = 'question';
      save();
      render('#reading-question-title');
      playQuestion(card);
    } else if (action === 'replay') {
      playQuestion(card);
    } else if (action === 'answer' && attempt.phase === 'question') {
      stopQuestion();
      const answer = Number(pressed.dataset.answer);
      if (sprint) sprint.answers[sprint.index] = answer;
      else {
        attempt.answer = answer;
        progress.practiceResults[card.id] ??= answer === card.correct;
      }
      attempt.phase = 'answered';
      save();
      render('[data-reading-action="next"]');
      status.textContent = answer === card.correct ? 'Верно!' : `Ответ: ${card.options[card.correct]}.`;
    } else if (action === 'next' && attempt.phase === 'answered') {
      stopQuestion();
      if (!sprint) newPractice();
      else if (sprint.index === sprint.deck.length - 1) finishSprint(sprint);
      else {
        sprint.index += 1;
        sprint.phase = 'read';
        markSeen(sprint.deck[sprint.index]);
      }
      save();
      render('.reading-passage, .sprint-result h2');
    }
  });

  document.getElementById('open-adult').addEventListener('click', () => {
    stopQuestion();
    const node = document.getElementById('reading-adult-stats');
    node.replaceChildren();
    const entries = Object.values(progress.practiceResults);
    const previous = [5, 10].map((size) => progress.history.find((item) => item.size === size)).filter(Boolean);
    if (!entries.length && !previous.length) return;
    node.append(el('h3', 'Понимание текста'));
    const stats = el('div', '', 'adult-stats');
    const add = (label, value) => {
      const line = el('p', '', 'stat');
      line.append(el('strong', label), el('span', value));
      stats.append(line);
    };
    if (entries.length) add('Один отрывок', `${entries.filter(Boolean).length} из ${entries.length}`);
    previous.forEach(({ correct, size }) => add(`Последний спринт на ${size}`, `${correct} из ${size}`));
    node.append(stats);
  });
})();
