window.slovoletContent = {
  guide: 'Посмотри на верхнюю карточку. Собери ответ из цветных кубиков. Нажми на динамик рядом со сборкой и послушай, что получилось. В задании на слух сначала включи образец. Если сборка уже готова, прочитай её вслух.',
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

window.slovoletAudioId = (name, parts) => {
  const { groups } = window.slovoletContent.templates[name];
  return `${name}-${groups.map((group, index) => parts[index] == null ? 'x' : group.tiles.indexOf(parts[index])).join('-')}`;
};

window.slovoletSpokenText = (template, parts) => parts.filter(Boolean).join(window.slovoletContent.templates[template].join);
window.slovoletCanSpeak = (template, parts) => {
  const text = window.slovoletSpokenText(template, parts);
  return text.length > 1 && /[аеёиоуыэюя]/i.test(text);
};
