'use strict';

(() => {
  const { element, action, button, show, load, save } = window.slovoletUI;
  const passages = window.slovoletReadingCards;
  const byId = new Map(passages.map((card) => [card.id, card]));
  const storageKey = 'slovolet.reading.v1';
  const previous = load(storageKey);
  const progress = {
    seen: previous.seen ?? {},
    practice: byId.has(previous.practice?.id) ? previous.practice : null,
    practiceResults: previous.practiceResults ?? {},
  };
  const counter = document.getElementById('reading-counter');
  const stage = document.getElementById('reading-stage');
  const status = document.getElementById('reading-status');
  const audio = document.getElementById('reading-audio');
  const vowels = /[аеёиоуыэюя]/i;
  const sonority = (letter) => letter === 'й' ? 3 : /[лмнр]/.test(letter) ? 2 : 1;
  const syllableExceptions = {
    дождя: [3], долго: [3], держала: [3, 5], нашёл: [2], нашла: [2],
    сказка: [3], солнце: [4], вернулась: [3, 5], маленькая: [2, 6, 8],
  };
  let exam = null;
  let audioVersion = 0;

  function syllables(word) {
    const lower = word.toLowerCase();
    const known = syllableExceptions[lower];
    const centers = [...lower.matchAll(/[аеёиоуыэюя]/g)].map(({ index }) => index);
    if (centers.length < 2) return [word];
    const breaks = known ?? centers.slice(1).map((next, index) => {
      const left = centers[index] + 1;
      const consonants = [];
      for (let i = left; i < next; i += 1) {
        if (lower[i] !== 'ь' && lower[i] !== 'ъ') consonants.push(i);
      }
      for (let i = consonants.length - 2; i >= 0; i -= 1) {
        if (sonority(lower[consonants[i]]) > sonority(lower[consonants[i + 1]])) return consonants[i + 1];
      }
      return left;
    });
    return [0, ...breaks].map((left, index) => word.slice(left, breaks[index] ?? word.length));
  }

  function renderBlocks(text) {
    const passage = element('p', 'reading-passage');
    passage.tabIndex = -1;
    passage.append(element('span', 'sr-only', text));
    const rail = element('span', 'reading-blocks');
    rail.setAttribute('aria-hidden', 'true');
    for (const token of text.split(/\s+/)) {
      const wrap = element('span', 'reading-word');
      const match = token.match(/^([а-яё]+)(.*)$/i);
      if (!match) {
        wrap.textContent = token;
      } else {
        const [, word, punctuation] = match;
        for (const chunk of syllables(word)) {
          wrap.append(element('span', `reading-brick${vowels.test(chunk) ? '' : ' short'}`, chunk));
        }
        if (punctuation) wrap.append(element('span', 'reading-punctuation', punctuation));
      }
      rail.append(wrap);
    }
    passage.append(rail);
    return passage;
  }

  function newPractice() {
    const last = progress.practice?.id;
    const ranked = passages.filter((card) => card.id !== last).map((card) => ({
      id: card.id, seen: progress.seen[card.id] ?? 0, tie: Math.random(),
    })).sort((a, b) => a.seen - b.seen || a.tie - b.tie);
    const id = Object.keys(progress.seen).length ? ranked[0].id : passages[0].id;
    progress.practice = { id, phase: 'read', answer: null };
    progress.seen[id] = (progress.seen[id] ?? 0) + 1;
    save(storageKey, progress);
  }

  function current() { return exam?.attempt ?? progress.practice; }

  function render(focus) {
    const attempt = current();
    const card = byId.get(attempt.id);
    stage.replaceChildren(renderBlocks(card.text));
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
        const feedback = element('p', `reading-feedback${correct ? ' is-correct' : ''}`, correct ? 'Верно!' : `Ответ: ${card.options[card.correct]}.`);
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
        if (exam) exam.answer(correct);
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
