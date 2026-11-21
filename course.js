'use strict';

(() => {
  const { element, action, show, load, save } = window.slovoletUI;
  const characters = window.slovoletCharacters;
  const labels = window.slovoletCrewGroups;
  const passages = window.slovoletReadingCards;
  const storageKey = 'slovolet.course.v1';
  const previous = load(storageKey);
  const progress = { completed: previous.completed ?? 0, owned: previous.owned ?? [], run: previous.run ?? null, reward: previous.reward ?? null };
  const coursePanel = document.getElementById('course-panel');
  const crewPanel = document.getElementById('crew-panel');
  const plurals = new Intl.PluralRules('ru');

  function portrait(character) {
    const figure = element('div', `minifig head-${character.headgear} gear-${character.gear}`);
    figure.setAttribute('aria-hidden', 'true');
    for (const [name, color] of Object.entries({ suit: character.suit, accent: character.accent, skin: character.tone, sky: character.background })) {
      figure.style.setProperty(`--${name}`, color);
    }
    figure.append(element('i', 'fig-shadow'), element('i', 'fig-leg fig-leg-left'), element('i', 'fig-leg fig-leg-right'),
      element('i', 'fig-arm fig-arm-left'), element('i', 'fig-arm fig-arm-right'), element('i', 'fig-body', character.badge),
      element('i', 'fig-head'), element('i', 'fig-top'), element('i', 'fig-gear'));
    return figure;
  }

  function store() { save(storageKey, progress); }

  function start() {
    const index = progress.completed;
    progress.reward = null;
    progress.run = {
      number: index + 1,
      cards: window.slovoletCourseDeck(index),
      index: 0,
      round: null,
      errors: 0,
      attempt: { id: passages[index % passages.length].id, phase: 'read', answer: null },
    };
    store();
    resume();
  }

  function resume() {
    const run = progress.run;
    const total = run.cards.length + 1;
    const update = () => { if (progress.run === run) store(); };
    if (run.index === run.cards.length) {
      window.slovoletReading.open({
        attempt: run.attempt, total, update,
        answer(correct) {
          if (progress.run !== run) return;
          if (!correct) run.errors += 1;
          store();
        },
        finish() { if (progress.run === run) finish(run); },
      });
    } else {
      const index = run.index;
      const active = () => progress.run === run && run.index === index;
      window.slovoletBuilder.openCourse({
        ...run.cards[index], number: run.number, index, total, round: run.round,
        update(round) { if (active()) { run.round = round; store(); } },
        mistake(round) { if (active()) { run.round = round; run.errors += 1; store(); } },
        next() {
          if (!active() || !run.round?.success) return;
          run.index += 1;
          run.round = null;
          store();
          resume();
        },
      });
    }
  }

  function finish(run) {
    if (run.attempt.phase !== 'answered') return;
    const tier = run.errors === 0 ? 'elite' : run.errors === 1 ? 'mechanic' : 'alien';
    const group = characters.filter(({ group }) => group === tier);
    const unseen = group.filter(({ id }) => !progress.owned.includes(id));
    const pool = unseen.length ? unseen : group;
    const character = pool[Math.floor(Math.random() * pool.length)];
    if (!progress.owned.includes(character.id)) progress.owned.push(character.id);
    progress.reward = { id: character.id, errors: run.errors, number: run.number };
    progress.completed += 1;
    progress.run = null;
    store();
    open();
  }

  function open() {
    if (progress.run) { resume(); return; }
    const reward = progress.reward;
    show('course', reward ? `Урок ${reward.number} завершён` : `Урок ${progress.completed + 1}`);
    const card = element('div', reward ? 'course-card reward-card' : 'course-card');
    const controls = element('div', 'reading-controls');
    if (reward) {
      const character = characters.find(({ id }) => id === reward.id);
      if (character) card.append(portrait(character), element('h2', '', character.name), element('p', 'crew-tier', labels[character.group]));
      const word = { one: 'ошибка', few: 'ошибки', many: 'ошибок' }[plurals.select(reward.errors)] ?? 'ошибок';
      card.append(element('p', 'course-result', `${reward.errors} ${word}`));
      controls.append(action('Следующий урок', 'next-course'), action('Команда', 'crew', 'secondary'));
    } else {
      const image = element('img', 'course-rocket');
      image.src = window.slovoletOfflineImages?.rocket ?? './assets/rocket.png';
      image.alt = '';
      card.append(image, element('h2', '', 'От слогов до текста'), element('p', 'course-result', `${window.slovoletCourseDeck(progress.completed).length + 1} заданий`));
      controls.append(action('Начать урок', 'next-course'));
    }
    card.append(controls);
    coursePanel.replaceChildren(card);
    controls.querySelector('button').focus();
  }

  function openCrew() {
    show('crew', 'Команда полёта');
    const total = characters.filter(({ id }) => progress.owned.includes(id)).length;
    crewPanel.replaceChildren(element('p', 'crew-total', `${total} из ${characters.length} в команде`));
    for (const [tier, label] of Object.entries(labels)) {
      const group = characters.filter(({ group }) => group === tier);
      const owned = group.filter(({ id }) => progress.owned.includes(id)).length;
      const section = element('section', 'crew-group');
      const title = element('h2', '', label);
      const header = element('div', 'crew-heading');
      header.append(title, element('span', 'counter', `${owned} из ${group.length}`));
      const grid = element('ul', 'crew-grid');
      group.forEach((character) => {
        const unlocked = progress.owned.includes(character.id);
        const card = element('li', `crew-card${unlocked ? ' unlocked' : ''}`);
        card.dataset.character = character.id;
        card.append(portrait(character), element('strong', '', character.name), element('span', 'sr-only', unlocked ? 'В команде' : 'Пока не в команде'));
        grid.append(card);
      });
      section.append(header, grid);
      crewPanel.append(section);
    }
    const heading = crewPanel.querySelector('h2');
    heading.tabIndex = -1;
    heading.focus({ preventScroll: true });
  }

  coursePanel.addEventListener('click', (event) => {
    const command = event.target.closest('button')?.dataset.action;
    if (command === 'next-course') start();
    else if (command === 'crew') openCrew();
  });
  window.slovoletCourse = { open, openCrew };
})();
