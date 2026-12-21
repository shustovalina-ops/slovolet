window.slovoletContent = {
  guide: 'Привет! Добро пожаловать в Словолёт! В разделе «Задания» собирай слоги, слова и фразы из кубиков. Нажимай на динамик, чтобы проверить себя. В разделе «Урок» выполняй задания и собирай команду для полёта. В разделе «Прочитай сам» выбирай уровень, читай текст и отвечай на вопрос. За верные ответы получай звёзды. Нажми на звёзды, чтобы купить особых персонажей. В разделе «Команда» смотри свою коллекцию. Кнопка «Сброс» удаляет весь прогресс. Удачи!',
  templates: {
    syllable: {
      join: '',
      groups: [
        { name: 'Начало', tiles: ['м', 'с', 'н', 'р', 'л'] },
        { name: 'Конец', tiles: ['а', 'о', 'у', 'ы'] },
      ],
    },
    closed: {
      join: '',
      groups: [
        { name: 'Начало', tiles: ['со', 'но', 'ма', 'ко', 'сы', 'са', 'до', 'ды', 'ро', 'ра', 'ба'] },
        { name: 'Конец', tiles: ['м', 'н', 'к', 'т', 'р', 'с'] },
      ],
    },
    open: {
      join: '',
      groups: [
        { name: 'Первый слог', tiles: ['лу', 'ры', 'ру', 'ра', 'ла', 'ма', 'го', 'ги', 'но', 'по'] },
        { name: 'Второй слог', tiles: ['на', 'ба', 'ка', 'ма', 'па', 'ры', 'ри', 'ра'] },
      ],
    },
    phrase: {
      join: ' ',
      groups: [
        { name: 'Кто?', tiles: ['Мама', 'Папа', 'Рома', 'Мила'] },
        { name: 'Что делает?', tiles: ['моет', 'несёт', 'видит', 'мыла', 'взяла'] },
        { name: 'Что?', tiles: ['рыбу', 'раму', 'сумку', 'горы', 'куклу'] },
      ],
    },
    'soft-syllable': {
      join: '',
      groups: [
        { name: 'Согласная', tiles: ['м', 'л', 'н'] },
        { name: 'Гласная', tiles: ['а', 'я', 'у', 'ю', 'о', 'ё', 'ы', 'и'] },
      ],
    },
    'soft-word': {
      join: '',
      groups: [
        { name: 'Начало', tiles: ['м', 'л', 'н'] },
        { name: 'Гласная', tiles: ['а', 'я', 'у', 'ю', 'о', 'ё'] },
        { name: 'Конец', tiles: ['л', 'к', 'с'] },
      ],
    },
  },
  lessons: [
    {
      id: 'syllables', name: 'Слоги', icon: 'А', template: 'syllable',
      cards: [
        { id: 'copy-ma', type: 'copy', answer: ['м', 'а'] },
        { id: 'listen-so', type: 'listen', answer: ['с', 'о'] },
        { id: 'copy-mu', type: 'copy', answer: ['м', 'у'] },
        { id: 'listen-na', type: 'listen', answer: ['н', 'а'] },
        { id: 'read-mo', type: 'read', answer: ['м', 'о'], check: true },
        { id: 'read-sa', type: 'read', answer: ['с', 'а'], check: true },
        { id: 'copy-ra', type: 'copy', answer: ['р', 'а'] },
        { id: 'listen-no', type: 'listen', answer: ['н', 'о'] },
        { id: 'copy-ru', type: 'copy', answer: ['р', 'у'] },
        { id: 'listen-sy', type: 'listen', answer: ['с', 'ы'] },
        { id: 'read-nu', type: 'read', answer: ['н', 'у'], check: true },
        { id: 'copy-la', type: 'copy', answer: ['л', 'а'] },
        { id: 'listen-lo', type: 'listen', answer: ['л', 'о'] },
        { id: 'read-ly', type: 'read', answer: ['л', 'ы'], check: true },
      ],
    },
    {
      id: 'words', name: 'Короткие слова', icon: 'Аб', template: 'closed',
      cards: [
        { id: 'copy-som', type: 'copy', answer: ['со', 'м'], choices: [['но', 'со', 'ко'], ['н', 'к', 'м']] },
        { id: 'listen-son', type: 'listen', answer: ['со', 'н'], choices: [['со', 'сы', 'ма'], ['к', 'м', 'н']] },
        { id: 'change-sok', type: 'change', start: ['со', 'м'], answer: ['со', 'к'], choices: [['сы', 'со', 'ко'], ['м', 'н', 'к']] },
        { id: 'copy-mak', type: 'copy', answer: ['ма', 'к'] },
        { id: 'listen-syr', type: 'listen', answer: ['сы', 'р'] },
        { id: 'read-nos', type: 'read', answer: ['но', 'с'], check: true },
        { id: 'read-sam', type: 'read', answer: ['са', 'м'], check: true },
        { id: 'copy-kot', type: 'copy', answer: ['ко', 'т'] },
        { id: 'listen-dom', type: 'listen', answer: ['до', 'м'] },
        { id: 'change-dym', type: 'change', start: ['до', 'м'], answer: ['ды', 'м'], choices: [['до', 'ро', 'ды'], ['м', 'т', 'к']] },
        { id: 'read-kom', type: 'read', answer: ['ко', 'м'], check: true },
        { id: 'copy-rot', type: 'copy', answer: ['ро', 'т'] },
        { id: 'listen-rak', type: 'listen', answer: ['ра', 'к'] },
        { id: 'read-bak', type: 'read', answer: ['ба', 'к'], check: true },
      ],
    },
    {
      id: 'phrases', name: 'Слова и фразы', icon: 'Аа', template: 'open',
      cards: [
        { id: 'copy-luna', type: 'copy', answer: ['лу', 'на'] },
        { id: 'listen-ryba', type: 'listen', answer: ['ры', 'ба'] },
        { id: 'read-ruka', type: 'read', answer: ['ру', 'ка'], check: true },
        { id: 'copy-mother', type: 'copy', template: 'phrase', answer: ['Мама', 'несёт', 'сумку'] },
        { id: 'listen-father', type: 'listen', template: 'phrase', answer: ['Папа', 'моет', 'раму'] },
        { id: 'read-roma', type: 'read', template: 'phrase', answer: ['Рома', 'видит', 'рыбу'], check: true },
        { id: 'copy-gory', type: 'copy', answer: ['го', 'ры'] },
        { id: 'listen-giri', type: 'listen', answer: ['ги', 'ри'], choices: [['го', 'ги', 'но'], ['ри', 'ры', 'ра']] },
        { id: 'copy-nora', type: 'copy', answer: ['но', 'ра'] },
        { id: 'read-lapa', type: 'read', answer: ['ла', 'па'], check: true },
        { id: 'change-lama', type: 'change', start: ['ма', 'ма'], answer: ['ла', 'ма'], choices: [['ма', 'ла', 'ра'], ['ма', 'па', 'ра']] },
        { id: 'copy-mila', type: 'copy', template: 'phrase', answer: ['Мила', 'мыла', 'раму'] },
        { id: 'listen-bag', type: 'listen', template: 'phrase', answer: ['Мама', 'взяла', 'сумку'] },
        { id: 'read-mountains', type: 'read', template: 'phrase', answer: ['Рома', 'видит', 'горы'], check: true },
        { id: 'copy-doll', type: 'copy', template: 'phrase', answer: ['Мила', 'несёт', 'куклу'] },
      ],
    },
    {
      id: 'position', name: 'Твёрдо и мягко', icon: 'Я', template: 'soft-syllable',
      cards: [
        { id: 'change-mya', type: 'change', title: 'Поменяй гласную', start: ['м', 'а'], answer: ['м', 'я'], choices: [['м', 'л', 'н'], ['а', 'я', 'ё']] },
        { id: 'listen-lyu', type: 'listen', answer: ['л', 'ю'], choices: [['м', 'л', 'н'], ['ю', 'у', 'я']] },
        { id: 'change-myo', type: 'change', title: 'Поменяй гласную', start: ['м', 'о'], answer: ['м', 'ё'], choices: [['н', 'м', 'л'], ['о', 'ю', 'ё']] },
        { id: 'change-ni', type: 'change', title: 'Поменяй гласную', start: ['н', 'ы'], answer: ['н', 'и'], choices: [['л', 'н', 'м'], ['и', 'ы', 'я']] },
        { id: 'read-lya', type: 'read', answer: ['л', 'я'], check: true },
        { id: 'copy-mal', type: 'copy', template: 'soft-word', answer: ['м', 'а', 'л'] },
        { id: 'change-myal', type: 'change', title: 'Поменяй гласную', template: 'soft-word', start: ['м', 'а', 'л'], answer: ['м', 'я', 'л'], choices: [['м', 'л', 'н'], ['а', 'я', 'о'], ['к', 'л', 'с']] },
        { id: 'change-lyuk', type: 'change', title: 'Поменяй гласную', template: 'soft-word', start: ['л', 'у', 'к'], answer: ['л', 'ю', 'к'], choices: [['н', 'м', 'л'], ['ю', 'я', 'у'], ['л', 'к', 'с']] },
        { id: 'listen-nyos', type: 'listen', template: 'soft-word', answer: ['н', 'ё', 'с'], choices: [['н', 'л', 'м'], ['ё', 'о', 'а'], ['к', 'с', 'л']] },
        { id: 'read-lyuk', type: 'read', template: 'soft-word', answer: ['л', 'ю', 'к'], check: true },
      ],
    },
  ],
};

(() => {
  const { templates, lessons } = window.slovoletContent;
  const [syllables, shortWords, phrases, position] = lessons;
  const wordBanks = [
    ['ли-са', 'ко-са', 'ко-за'], ['мо-ре', 'го-ре', 'мо-да'], ['ва-за', 'ба-за', 'ва-та'],
    ['но-га', 'по-ра', 'но-ра'], ['гру-ша', 'кры-ша', 'гру-да'],
    ['мо-ло-ко', 'мо-ло-ток', 'ко-ло-кол'], ['ма-ли-на', 'ка-ли-на', 'ма-ши-на', 'ка-би-на'],
    ['бе-рё-за', 'бе-се-да', 'за-ба-ва'], ['по-ми-дор', 'по-пу-гай', 'са-мо-лёт'],
    ['со-ба-ка', 'со-ро-ка', 'во-ро-на', 'ко-ро-ва'],
    ['че-ре-па-ха', 'па-у-ти-на'], ['ве-ло-си-пед', 'ку-ку-ру-за'], ['а-пель-си-ны', 'ба-ла-лай-ка'],
    ['у-че-ни-ца', 'пе-ре-ме-на'], ['му-ра-вей-ник', 'пи-а-ни-но'],
  ];
  const names = ['Первый слог', 'Второй слог', 'Третий слог', 'Четвёртый слог'];
  const newWords = wordBanks.flatMap((words, number) => {
    const parts = words.map((word) => word.split('-'));
    const template = `word-bank-${number + 1}`;
    templates[template] = {
      join: '',
      groups: parts[0].map((_, index) => ({ name: names[index], tiles: [...new Set(parts.map((word) => word[index]))] })),
    };
    return parts.map((answer, index) => ({ id: `build-word-${number + 1}-${index + 1}`, type: 'copy', template, answer }));
  });
  const phraseCards = phrases.cards.filter((card) => card.template === 'phrase');
  // Every combination in each bank forms a grammatical, meaningful sentence.
  const phraseBanks = [
    [['Лена', 'Петя', 'Соня'], ['читает', 'листает'], ['книгу', 'журнал', 'газету']],
    [['Вера', 'Миша', 'Оля'], ['рисует', 'раскрашивает'], ['ракету', 'машину', 'корабль']],
    [['Дима', 'Таня', 'Саша'], ['кормит', 'гладит'], ['кота', 'щенка', 'кролика']],
    [['Бабушка', 'Дедушка', 'Мама'], ['режет', 'моет'], ['яблоко', 'грушу', 'морковь']],
    [['Робот', 'Лёша', 'Нина'], ['строит', 'мастерит'], ['домик', 'башню', 'мост']],
    [['Космонавт', 'Пилот', 'Робот'], ['видит', 'изучает'], ['планету', 'комету', 'Луну']],
  ];
  const freshPhrases = phraseBanks.flatMap((bank, index) => {
    const template = `phrase-bank-${index + 1}`;
    templates[template] = { join: ' ', groups: bank.map((tiles, group) => ({ name: ['Кто?', 'Что делает?', 'Что?'][group], tiles })) };
    const combinations = bank[0].flatMap((subject) => bank[1].flatMap((verb) => bank[2].map((object) => [subject, verb, object])));
    return combinations.map((answer, turn) => ({
      id: `phrase-bank-${index + 1}-card-${turn + 1}`, template, answer,
      type: ['copy', 'listen', 'copy', 'read'][turn % 4],
      ...(turn % 4 === 3 ? { check: true } : {}),
    }));
  });
  // Keep the original route cards in place for learners returning mid-stage.
  phrases.cards.push(...newWords, ...freshPhrases);
  const hearing = {
    id: 'hearing', name: 'Распознавание на слух', icon: '♫', template: 'syllable', cards: [],
  };
  const listenCard = (id, template, answer, group) => ({ id, type: 'listen', template, answer, group });
  const syllableAnswers = [['р', 'а'], ['м', 'о'], ['с', 'у'], ['н', 'о'], ['л', 'ы']];
  hearing.cards.push(...syllableAnswers.map((answer, i) => listenCard(`hearing-syllable-${i + 1}`, 'syllable', answer, 'Слоги')));
  ['ко-за', 'но-га', 'ма-ли-на', 'мо-ло-ко', 'со-ба-ка'].forEach((word, index) => {
    const template = newWords.find((card) => card.answer.join('-') === word).template;
    hearing.cards.push(listenCard(`hearing-word-${index + 1}`, template, word.split('-'), 'Слова'));
  });
  const phraseAnswers = [
    ['Мама', 'несёт', 'сумку'], ['Папа', 'моет', 'раму'], ['Рома', 'видит', 'горы'],
    ['Мила', 'взяла', 'куклу'], ['Мама', 'моет', 'рыбу'],
  ];
  hearing.cards.push(...phraseAnswers.map((answer, index) => listenCard(`hearing-phrase-${index + 1}`, 'phrase', answer, 'Фразы')));
  lessons.splice(0, lessons.length, syllables, position, shortWords, phrases, hearing);

  window.slovoletCourseDeck = (index, random = false) => {
    const choose = (stage, cards, turn = index) => ({
      stage: stage.id,
      card: cards[random ? Math.floor(Math.random() * cards.length) : turn % cards.length].id,
    });
    const longWords = [2, 3, 4].map((length) => newWords.filter((card) => card.answer.length === length));
    return [
      choose(syllables, syllables.cards.filter((card) => card.type === 'copy')),
      choose(position, position.cards.filter((card) => card.type === 'change')),
      choose(shortWords, shortWords.cards.filter((card) => card.type === 'copy' || card.type === 'change')),
      choose(phrases, longWords[index % 3], Math.floor(index / 3)),
      choose(phrases, [...phraseCards, ...freshPhrases].filter((card) => card.type === 'copy' || card.type === 'listen')),
      ...['Слоги', 'Слова', 'Фразы'].map((group) => choose(hearing, hearing.cards.filter((card) => card.group === group))),
    ];
  };
})();

window.slovoletAudioId = (name, parts) => {
  const { groups } = window.slovoletContent.templates[name];
  return `${name}-${groups.map((group, index) => parts[index] == null ? 'x' : group.tiles.indexOf(parts[index])).join('-')}`;
};

window.slovoletSpokenText = (template, parts) => parts.filter(Boolean).join(window.slovoletContent.templates[template].join);
window.slovoletCanSpeak = (template, parts) => {
  const text = window.slovoletSpokenText(template, parts);
  return text.length > 1 && /[аеёиоуыэюя]/i.test(text);
};
