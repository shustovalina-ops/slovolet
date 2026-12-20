(() => {
  window.slovoletFarewell = 'Молодец! Ты прошёл все уроки и собрал отличную команду. Теперь ты читаешь увереннее! Отправляйся в космическое путешествие, открывай новые миры, ищи сокровища и читай смело!';

  const groups = {
    elite: { label: 'Элитный отряд', skin: '#ffd181', background: '#e7e8ff', roster: [
      ['Командир Стриж', '#3159c9', '#a8e2ff', 'visor', '◆', 'beacon'],
      ['Пилот Гром', '#343b71', '#ffc15b', 'crest', 'ϟ', 'jet'],
      ['Разведчик Искра', '#b43967', '#ffbeaa', 'scope', '✦', 'scanner'],
      ['Капитан Тайфун', '#148297', '#a2ffe3', 'hood', '◈', 'radio'],
      ['Навигатор Орбит', '#6b4bc9', '#d4bfff', 'pilot', '◎', 'beacon'],
      ['Агент Туман', '#485e78', '#a8c5d7', 'hood', '◇', 'scanner'],
      ['Страж Рубеж', '#b73342', '#ffd67d', 'crest', '★', 'shield'],
      ['Охранник Метеор', '#263d9f', '#f7a8d5', 'pilot', '✷', 'shield'],
      ['Связист Эхо', '#437049', '#b8e870', 'headset', '≋', 'radio'],
      ['Пилот Вихрь', '#e46b42', '#ffe49c', 'visor', '✸', 'jet'],
      ['Страж Атлас', '#263a63', '#9cc7ff', 'hawk', '▲', 'shield'],
      ['Агент Фотон', '#14a9a4', '#ffb45c', 'scope', '◉', 'scanner'],
      ['Капитан Север', '#6673ad', '#cbf3ff', 'hawk', '✧', 'beacon'],
      ['Разведчик Сокол', '#a15ab4', '#ffc9ec', 'pilot', '⌁', 'jet'],
      ['Пилот Комета', '#b03768', '#fff1b7', 'crest', '☄', 'jet'],
      ['Штурман Маяк', '#246ee0', '#e5eaff', 'headset', '✿', 'radio'],
      ['Командир Орион', '#51497c', '#ffe1a0', 'hawk', '✴', 'shield'],
      ['Агент Сигма', '#287b64', '#b5f4c4', 'scope', 'Σ', 'scanner'],
      ['Страж Гранит', '#4a5263', '#ff9f89', 'visor', '▰', 'shield'],
      ['Разведчик Луч', '#7566da', '#faf0a7', 'headset', '✺', 'radio'],
    ] },
    mechanic: { label: 'Механики', skin: '#efbb86', background: '#fff0d6', roster: [
      ['Мастер Болтик', '#c6682e', '#ffdb83', 'cap', '⊕', 'wrench'],
      ['Инженер Шестерёнка', '#347b6d', '#f5e486', 'goggles', '✿', 'toolbox'],
      ['Мастер Паяльник', '#75519b', '#f6bc8a', 'beret', 'ϟ', 'torch'],
      ['Техник Пружинка', '#b44a72', '#ffd1ac', 'curls', '≈', 'wrench'],
      ['Механик Гайка', '#3578aa', '#ffdb6f', 'goggles', '⬡', 'toolbox'],
      ['Мастер Заклёпка', '#905348', '#ffad88', 'cap', '••', 'torch'],
      ['Инженер Мотор', '#546277', '#b0eede', 'headset', '◈', 'radio'],
      ['Техник Резьба', '#b17c2d', '#fff19d', 'beret', '⌁', 'wrench'],
      ['Мастер Искрик', '#1f7d8d', '#a9e9e2', 'curls', '✦', 'torch'],
      ['Инженер Спица', '#735e5b', '#eecbff', 'goggles', '◆', 'toolbox'],
    ] },
    alien: { label: 'Смешные инопланетяне', skin: '#b8e775', background: '#e9faf0', roster: [
      ['Космический Плюх', '#287978', '#e2ff92', 'antenna', '✳', 'orb', '#b8e775'],
      ['Мистер Ушастик', '#7e4ebd', '#eed6ff', 'ears', '♥', 'beacon', '#e79aef'],
      ['Пузырь Горошек', '#d07140', '#fde782', 'trio', '•••', 'orb', '#8fe9da'],
      ['Профессор Бульк', '#5567b3', '#a2e8ff', 'orbit', '◎', 'scanner', '#ffae88'],
      ['Звёздный Хрум', '#537344', '#ffdb7b', 'horns', '✸', 'toolbox', '#c4a6ff'],
    ] },
  };
  window.slovoletCrewGroups = Object.fromEntries(Object.entries(groups).map(([key, group]) => [key, group.label]));
  window.slovoletCharacters = Object.entries(groups).flatMap(([group, { roster, skin, background }]) => roster.map((entry, index) => {
    const [name, suit, accent, headgear, badge, gear, tone = skin] = entry;
    return { id: `${group}-${index + 1}`, group, name, suit, accent, headgear, badge, gear, tone, background };
  }));
  window.slovoletBonusCharacters = [
    { id: 'bonus-robot', name: 'Робот Квант', suit: '#617e99', accent: '#50f4f3', tone: '#c2d9ed', background: '#e1f9ff', headgear: 'robot', badge: '◎', gear: 'scanner', price: 80 },
    { id: 'bonus-cat', name: 'Космокот Марс', suit: '#e77b35', accent: '#ffe393', tone: '#f9c47a', background: '#ffecdc', headgear: 'cat', badge: '✦', gear: 'jet', price: 120 },
    { id: 'bonus-dragon', name: 'Лунный дракон', suit: '#754bce', accent: '#b6ff9a', tone: '#b8e798', background: '#e3f9e2', headgear: 'dragon', badge: '✷', gear: 'orb', price: 160 },
    { id: 'bonus-time', name: 'Хранитель времени', suit: '#22355a', accent: '#8cdeff', tone: '#e8c695', background: '#e8e7fc', headgear: 'time', badge: '⌛', gear: 'orb', price: 220 },
    { id: 'bonus-gold', name: 'Золотой капитан', suit: '#bd861b', accent: '#fff28a', tone: '#ffd88a', background: '#fff1bc', headgear: 'gold', badge: '★', gear: 'shield', price: 300 },
  ];
})();
