'use strict';

(() => {
  const key = 'slovolet.stars.v1';
  const maximum = 1000;
  const rewards = { syllables: 1, position: 2, words: 2, phrases: 3, hearing: 4 };
  function read(name) {
    try { return JSON.parse(localStorage.getItem(name)); } catch { return null; }
  }
  const initial = Math.min(maximum, ['slovolet.progress.v1', 'slovolet.progress.v2']
    .reduce((sum, name) => sum + Object.keys(read(name)?.results ?? {}).length, 0));
  const oldResults = read('slovolet.progress.v2')?.results ?? {};
  const claimed = {};
  for (const stage of window.slovoletContent.lessons) {
    for (const card of stage.cards) {
      if (oldResults[card.id]) claimed[`practice:${stage.id}:0:${card.id}`] = true;
    }
  }
  const fallback = { balance: initial, claimed, owned: [] };
  let memory = read(key) ?? fallback;
  function current() { return read(key) ?? memory; }
  function save(wallet) {
    memory = wallet;
    try { localStorage.setItem(key, JSON.stringify(wallet)); } catch { /* Continue during this visit. */ }
    render();
  }
  function render() {
    const amount = current().balance;
    document.getElementById('star-count').textContent = `${amount} / ${maximum}`;
    document.getElementById('stars').setAttribute('aria-label', `Обмен звёзд. ${amount} из ${maximum} звёзд`);
  }
  function earn(token, points) {
    const wallet = current();
    if (wallet.claimed[token]) return 0;
    const awarded = Math.min(maximum - wallet.balance, points);
    wallet.balance += awarded;
    wallet.claimed[token] = true;
    save(wallet);
    const stars = document.getElementById('stars');
    stars.classList.remove('bump');
    requestAnimationFrame(() => requestAnimationFrame(() => stars.classList.add('bump')));
    return awarded;
  }
  function buy(id) {
    const character = window.slovoletBonusCharacters.find((item) => item.id === id);
    const wallet = current();
    if (!character || wallet.owned.includes(id) || wallet.balance < character.price) return false;
    wallet.balance -= character.price;
    wallet.owned.push(id);
    save(wallet);
    return true;
  }
  window.slovoletStars = {
    key, rewards, maximum, render, earn, buy,
    balance: () => current().balance,
    owns: (id) => current().owned.includes(id),
    readingReward: (level) => [5, 7, 10][level - 1],
  };
  save(memory);
})();
