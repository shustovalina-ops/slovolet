'use strict';

(() => {
  const { element, action, show, load, save } = window.slovoletUI;
  const characters = window.slovoletCharacters;
  const bonus = window.slovoletBonusCharacters;
  const wallet = window.slovoletStars;
  const labels = window.slovoletCrewGroups;
  const passages = window.slovoletReadingCards.filter((card) => (card.level ?? 1) === 1);
  const storageKey = 'slovolet.course.v1';
  const previous = load(storageKey);
  const owned = characters.filter(({ id }) => Array.isArray(previous.owned) && previous.owned.includes(id)).map(({ id }) => id);
  const resumed = previous.run;
  const progress = {
    completed: previous.completed ?? 0,
    owned,
    run: resumed ? { number: resumed.number, cards: resumed.cards, index: resumed.index, round: resumed.round, attempt: resumed.attempt } : null,
    reward: owned.includes(previous.reward?.id) ? { id: previous.reward.id, number: previous.reward.number } : null,
    launched: Boolean(previous.launched && owned.length === characters.length),
    lastPassage: previous.lastPassage ?? null,
  };
  const coursePanel = document.getElementById('course-panel');
  const crewPanel = document.getElementById('crew-panel');
  const audio = document.getElementById('launch-audio');
  let playback = 0;

  function portrait(character) {
    const figure = element('div', `minifig head-${character.headgear} gear-${character.gear}${character.price ? ' bonus-fig' : ''}`);
    figure.setAttribute('aria-hidden', 'true');
    for (const [name, color] of Object.entries({ suit: character.suit, accent: character.accent, skin: character.tone, sky: character.background })) {
      figure.style.setProperty(`--${name}`, color);
    }
    figure.append(element('i', 'fig-shadow'), element('i', 'fig-leg fig-leg-left'), element('i', 'fig-leg fig-leg-right'),
      element('i', 'fig-arm fig-arm-left'), element('i', 'fig-arm fig-arm-right'), element('i', 'fig-body', character.badge),
      element('i', 'fig-head'), element('i', 'fig-top'), element('i', 'fig-gear'));
    if (character.price) figure.prepend(element('i', 'fig-special'));
    return figure;
  }

  function store() { save(storageKey, progress); }
  function crewComplete() { return progress.owned.length === characters.length; }

  function rocket(className = 'course-rocket') {
    const image = element('img', className);
    image.src = window.slovoletOfflineImages?.rocket ?? './assets/rocket.png';
    image.alt = '';
    return image;
  }

  function mystery() {
    const figure = element('div', 'crew-mystery', '?');
    figure.setAttribute('aria-hidden', 'true');
    return figure;
  }

  function start() {
    const index = progress.completed;
    const repeat = crewComplete();
    const lastPassage = progress.lastPassage ?? passages[(index + passages.length - 1) % passages.length].id;
    const candidates = passages.filter(({ id }) => id !== lastPassage);
    const passage = repeat ? candidates[Math.floor(Math.random() * candidates.length)] : passages[index % passages.length];
    progress.reward = null;
    progress.run = {
      number: index + 1,
      cards: window.slovoletCourseDeck(index, repeat),
      index: 0,
      round: null,
      attempt: { id: passage.id, phase: 'read', answer: null },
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
        attempt: run.attempt, total, update, number: run.number,
        finish() { if (progress.run === run) finish(run); },
      });
    } else {
      const index = run.index;
      const active = () => progress.run === run && run.index === index;
      window.slovoletBuilder.openCourse({
        ...run.cards[index], number: run.number, index, total, round: run.round,
        update(round) { if (active()) { run.round = round; store(); } },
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
    const character = characters.find(({ id }) => !progress.owned.includes(id));
    if (character) progress.owned.push(character.id);
    progress.reward = character ? { id: character.id, number: run.number } : null;
    progress.completed += 1;
    progress.lastPassage = run.attempt.id;
    progress.run = null;
    store();
    open();
  }

  function open() {
    if (progress.run) { resume(); return; }
    const reward = progress.reward;
    if (progress.launched || (crewComplete() && !reward)) { renderLaunch(); return; }
    show('course', reward ? `Урок ${reward.number} завершён` : `Урок ${progress.completed + 1}`);
    const card = element('div', reward ? 'course-card reward-card' : 'course-card');
    const controls = element('div', 'reading-controls');
    if (reward) {
      const character = characters.find(({ id }) => id === reward.id);
      if (character) card.append(portrait(character), element('h2', '', character.name), element('p', 'crew-tier', labels[character.group]));
      card.append(element('p', 'course-result', `${progress.owned.length} из ${characters.length} в команде`));
      controls.append(crewComplete() ? action('Запустить ракету', 'launch') : action('Следующий урок', 'next-course'), action('Команда', 'crew', 'secondary'));
    } else {
      card.append(rocket(), element('h2', '', 'От слогов до текста'), element('p', 'course-result', `${window.slovoletCourseDeck(progress.completed).length + 1} заданий`));
      controls.append(action('Начать урок', 'next-course'));
    }
    card.append(controls);
    coursePanel.replaceChildren(card);
    controls.querySelector('button').focus();
  }

  function renderLaunch() {
    stopAudio();
    show('course', progress.launched ? 'Космическое путешествие' : 'Команда собрана!');
    const card = element('div', 'course-card launch-card');
    card.append(rocket('course-rocket launch-rocket'));
    const controls = element('div', 'reading-controls');
    if (progress.launched) {
      card.append(element('p', 'launch-message', window.slovoletFarewell));
      const status = element('p', 'course-result');
      status.id = 'launch-status';
      status.setAttribute('role', 'status');
      status.hidden = true;
      card.append(status);
      controls.append(action('Послушать ещё раз', 'farewell', 'primary', 'sound'));
    } else {
      controls.append(action('Запустить ракету', 'launch'));
    }
    controls.append(action('Продолжить тренировки', 'next-course', 'secondary'), action('Команда', 'crew', 'secondary'));
    card.append(controls);
    coursePanel.replaceChildren(card);
    controls.querySelector('button').focus();
  }

  function stopAudio() {
    playback += 1;
    audio.pause();
  }

  async function playFarewell() {
    window.slovoletBuilder.stopAudio();
    stopAudio();
    const attempt = playback;
    const status = document.getElementById('launch-status');
    if (status) status.hidden = true;
    audio.src = window.slovoletOfflineAudio?.['course-farewell'] ?? './assets/silero/course-farewell.mp3';
    try { await audio.play(); } catch {
      if (attempt === playback && status) {
        status.textContent = 'Не удалось включить озвучку.';
        status.hidden = false;
      }
    }
  }

  function launch() {
    if (!crewComplete()) return;
    progress.launched = true;
    store();
    renderLaunch();
    playFarewell();
  }

  function openCrew(shop = false) {
    show('crew', 'Команда полёта');
    const total = characters.filter(({ id }) => progress.owned.includes(id)).length;
    const purchased = bonus.filter(({ id }) => wallet.owns(id)).length;
    crewPanel.replaceChildren(element('p', 'crew-total', `${total + purchased} из ${characters.length + bonus.length} в команде`));
    const shopSection = element('section', 'crew-group star-shop');
    shopSection.id = 'star-shop';
    const shopHeader = element('div', 'crew-heading');
    shopHeader.append(element('h2', '', 'Звёздный отряд'), element('span', 'counter', `${purchased} из ${bonus.length}`));
    shopSection.append(shopHeader, element('p', 'shop-balance', `Твои звёзды: ${wallet.balance().toLocaleString('ru-RU')} ★`));
    const shopGrid = element('ul', 'crew-grid shop-grid');
    for (const character of bonus) {
      const unlocked = wallet.owns(character.id);
      const card = element('li', `crew-card shop-card${unlocked ? ' unlocked' : ''}`);
      card.dataset.character = character.id;
      card.append(unlocked ? portrait(character) : mystery(), element('strong', '', character.name));
      if (unlocked) card.append(element('span', 'shop-owned', '✓ В команде'));
      else {
        const purchase = action(`${character.price} ★`, 'buy-character', 'primary');
        purchase.dataset.character = character.id;
        purchase.disabled = wallet.balance() < character.price;
        purchase.setAttribute('aria-label', `Получить ${character.name} за ${character.price} звёзд`);
        card.append(purchase);
      }
      shopGrid.append(card);
    }
    shopSection.append(shopGrid);
    if (shop) crewPanel.append(shopSection);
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
        if (unlocked) card.append(portrait(character), element('strong', '', character.name));
        else card.append(mystery(), element('span', 'sr-only', 'Закрытый персонаж'));
        grid.append(card);
      });
      section.append(header, grid);
      crewPanel.append(section);
    }
    const finale = element('section', 'crew-group crew-finale');
    finale.append(element('h2', '', 'Ракета'));
    if (crewComplete()) {
      finale.append(rocket('crew-rocket'), action(progress.launched ? 'Напутствие' : 'Запустить ракету', 'crew-rocket', 'secondary'));
    } else {
      finale.append(mystery(), element('p', 'course-result', 'Откроется после 35 уроков.'));
    }
    crewPanel.append(finale);
    if (!shop) crewPanel.append(shopSection);
    const heading = crewPanel.querySelector('h2');
    heading.tabIndex = -1;
    heading.focus({ preventScroll: true });
  }

  coursePanel.addEventListener('click', (event) => {
    const command = event.target.closest('button')?.dataset.action;
    if (command === 'next-course') start();
    else if (command === 'crew') openCrew();
    else if (command === 'launch') launch();
    else if (command === 'farewell') playFarewell();
  });
  crewPanel.addEventListener('click', (event) => {
    const pressed = event.target.closest('button');
    if (pressed?.dataset.action === 'buy-character') {
      if (wallet.buy(pressed.dataset.character)) openCrew(true);
      return;
    }
    if (pressed?.dataset.action !== 'crew-rocket') return;
    if (progress.launched) renderLaunch();
    else launch();
  });
  window.slovoletCourse = { open, openCrew, stopAudio };
})();
