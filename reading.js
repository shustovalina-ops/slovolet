'use strict';

(() => {
  const { element, action, button, show, load, save } = window.slovoletUI;
  const passages = window.slovoletReadingCards;
  const byId = new Map(passages.map((card) => [card.id, card]));
  const wallet = window.slovoletStars;
  const storageKey = 'slovolet.reading.v1';
  const previous = load(storageKey);
  const progress = {
    seen: previous.seen ?? {},
    practice: byId.has(previous.practice?.id) ? previous.practice : null,
    practiceResults: previous.practiceResults ?? {},
    level: [1, 2, 3].includes(previous.level) ? previous.level : 1,
    practiceByLevel: previous.practiceByLevel ?? {},
  };
  if (progress.practice) progress.practiceByLevel[progress.level] = progress.practice;
  const counter = document.getElementById('reading-counter');
  const stage = document.getElementById('reading-stage');
  const status = document.getElementById('reading-status');
  const audio = document.getElementById('reading-audio');
  const vowels = /[аеёиоуыэюя]/gi;
  const longerPrepositions = new Set(['после', 'перед', 'через']);
  let exam = null;
  let audioVersion = 0;

  function renderBlocks(text) {
    const passage = element('p', 'reading-passage');
    passage.tabIndex = -1;
    passage.append(element('span', 'sr-only', text));
    const rail = element('span', 'reading-blocks');
    rail.setAttribute('aria-hidden', 'true');
    for (const token of text.split(/\s+/)) {
      const wrap = element('span', 'reading-word');
      const match = token.match(/^([а-яё]+(?:-[а-яё]+)*)(.*)$/i);
      if (!match) {
        wrap.textContent = token;
      } else {
        const [, word, punctuation] = match;
        const brick = element('span', 'reading-brick', word);
        const syllables = word.match(vowels)?.length ?? 0;
        brick.dataset.syllables = longerPrepositions.has(word.toLowerCase()) ? 1 : Math.max(1, Math.min(4, syllables));
        wrap.append(brick);
        if (punctuation) wrap.append(element('span', 'reading-punctuation', punctuation));
      }
      rail.append(wrap);
    }
    passage.append(rail);
    return passage;
  }

  function newPractice(level = progress.level) {
    const last = progress.practice?.id;
    const pool = passages.filter((card) => (card.level ?? 1) === level);
    const ranked = pool.filter((card) => card.id !== last).map((card) => ({
      id: card.id, seen: progress.seen[card.id] ?? 0, tie: Math.random(),
    })).sort((a, b) => a.seen - b.seen || a.tie - b.tie);
    const id = pool.some((card) => progress.seen[card.id]) ? ranked[0]?.id ?? pool[0].id : pool[0].id;
    progress.seen[id] = (progress.seen[id] ?? 0) + 1;
    progress.practice = { id, phase: 'read', answer: null, token: `reading:${id}:${progress.seen[id]}` };
    progress.practiceByLevel[level] = progress.practice;
    save(storageKey, progress);
  }

  function current() { return exam?.attempt ?? progress.practice; }

  function render(focus) {
    const attempt = current();
    const card = byId.get(attempt.id);
    stage.replaceChildren();
    if (!exam) {
      const levels = element('div', 'reading-levels');
      levels.setAttribute('role', 'group');
      levels.setAttribute('aria-label', 'Уровень чтения');
      for (const level of [1, 2, 3]) {
        const choice = button(`Уровень ${level}`, 'level');
        choice.dataset.level = level;
        choice.setAttribute('aria-pressed', String(level === progress.level));
        choice.append(element('small', '', `+${wallet.readingReward(level)} ★`));
        levels.append(choice);
      }
      stage.append(levels);
    }
    stage.append(renderBlocks(card.text));
    counter.textContent = exam ? `${exam.total} из ${exam.total}` : '';
    counter.parentElement.hidden = !exam;
    if (attempt.phase === 'read') {
      const row = element('div', 'reading-controls');
      row.append(action('Прочитал', 'question'));
      stage.append(row);
    } else {
      const section = element('section', 'reading-question');
      const head = element('div', 'reading-question-head');
      const heading = element('h2', '', card.question);
      heading.tabIndex = -1;
      heading.id = 'reading-question-title';
      section.setAttribute('aria-labelledby', heading.id);
      const speaker = button('', 'replay-question', 'ear', 'sound');
      speaker.setAttribute('aria-label', 'Послушать вопрос');
      speaker.setAttribute('aria-pressed', 'false');
      head.append(heading, speaker);

      const options = element('div', 'answer-list');
      const answered = attempt.phase === 'answered';
      card.options.forEach((option, index) => {
        const choice = button(option, 'answer', 'answer-choice');
        choice.dataset.answer = index;
        if (answered) {
          choice.disabled = true;
          choice.classList.toggle('is-correct', index === card.correct);
          choice.classList.toggle('is-chosen', index === attempt.answer);
        }
        options.append(choice);
      });
      section.append(head, options);
      if (answered) {
        const correct = attempt.answer === card.correct;
        const feedback = element('p', `reading-feedback${correct ? ' is-correct' : ''}`, correct ? `Верно!${attempt.awarded ? ` +${attempt.awarded} ★` : ''}` : `Ответ: ${card.options[card.correct]}.`);
        const row = element('div', 'reading-controls');
        row.append(action(exam ? 'Получить персонажа' : 'Новый отрывок', 'next'));
        section.append(feedback, row);
      }
      stage.append(section);
    }
    if (focus) stage.querySelector(focus)?.focus();
  }

  function stop() {
    audioVersion += 1;
    audio.pause();
    audio.onended = null;
    audio.onerror = null;
    stage.querySelector('[data-action="replay-question"]')?.setAttribute('aria-pressed', 'false');
    status.textContent = '';
  }

  async function playQuestion(card) {
    window.slovoletBuilder.stopAudio();
    stop();
    const version = audioVersion;
    stage.querySelector('[data-action="replay-question"]')?.setAttribute('aria-pressed', 'true');
    const finish = (failed) => {
      if (version !== audioVersion) return;
      stop();
      if (failed) status.textContent = 'Звук не включился. Вопрос виден на экране.';
    };
    const id = `reading-${card.id}`;
    audio.src = window.slovoletOfflineAudio?.[id] ?? `./assets/silero/${id}.mp3`;
    audio.onended = () => finish(false);
    audio.onerror = () => finish(true);
    try { await audio.play(); } catch { finish(true); }
  }

  function open(context = null) {
    stop();
    exam = context;
    if (!exam && !progress.practice) newPractice();
    show('reading', exam ? 'Проверь себя' : 'Прочитай сам', Boolean(exam));
    render('.reading-passage');
  }

  window.slovoletReading = { open, stop };

  stage.addEventListener('click', (event) => {
    const pressed = event.target.closest('button');
    if (!pressed || pressed.disabled) return;
    const attempt = current();
    const card = byId.get(attempt.id);
    switch (pressed.dataset.action) {
      case 'level': {
        if (exam) return;
        const level = Number(pressed.dataset.level);
        if (level === progress.level || ![1, 2, 3].includes(level)) return;
        stop();
        progress.level = level;
        progress.practice = progress.practiceByLevel[level] ?? null;
        if (!byId.has(progress.practice?.id)) newPractice(level);
        else save(storageKey, progress);
        render('.reading-passage');
        break;
      }
      case 'question':
        attempt.phase = 'question';
        if (exam) exam.update();
        else save(storageKey, progress);
        render('#reading-question-title');
        playQuestion(card);
        break;
      case 'replay-question': playQuestion(card); break;
      case 'answer': {
        if (attempt.phase !== 'question') return;
        stop();
        attempt.answer = Number(pressed.dataset.answer);
        attempt.phase = 'answered';
        const correct = attempt.answer === card.correct;
        const token = exam ? `lesson:${exam.number}:reading` : attempt.token ?? `reading:${card.id}:${progress.seen[card.id] ?? 1}`;
        attempt.awarded = correct ? wallet.earn(token, wallet.readingReward(card.level ?? 1)) : 0;
        if (exam) exam.update();
        else {
          progress.practiceResults[card.id] ??= correct;
          save(storageKey, progress);
        }
        render('[data-action="next"]');
        status.textContent = correct ? 'Верно!' : `Ответ: ${card.options[card.correct]}.`;
        break;
      }
      case 'next':
        if (attempt.phase !== 'answered') return;
        stop();
        if (exam) exam.finish();
        else {
          newPractice();
          render('.reading-passage');
        }
        break;
    }
  });
})();
