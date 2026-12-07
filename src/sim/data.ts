import type {
  AssetCatalogItem,
  CountryConfig,
  InvestmentProduct,
  JobDefinition,
  LifeEvent,
  MajorOption,
  PetCatalogItem,
  RngFn,
} from './types';

export const COUNTRIES: CountryConfig[] = [
  {
    id: 'ru',
    name: 'Россия',
    cities: ['Москва', 'Санкт-Петербург', 'Казань', 'Екатеринбург', 'Новосибирск', 'Сочи'],
    costOfLiving: 9000,
    healthcareQuality: 72,
    namePool: 'ru',
  },
  {
    id: 'us',
    name: 'США',
    cities: ['Нью-Йорк', 'Сан-Франциско', 'Остин', 'Чикаго', 'Сиэтл'],
    costOfLiving: 16000,
    healthcareQuality: 78,
    namePool: 'en',
  },
  {
    id: 'de',
    name: 'Германия',
    cities: ['Берлин', 'Мюнхен', 'Гамбург', 'Кёльн'],
    costOfLiving: 13500,
    healthcareQuality: 88,
    namePool: 'de',
  },
  {
    id: 'jp',
    name: 'Япония',
    cities: ['Токио', 'Осака', 'Киото', 'Йокогама'],
    costOfLiving: 14000,
    healthcareQuality: 92,
    namePool: 'jp',
  },
  {
    id: 'fr',
    name: 'Франция',
    cities: ['Париж', 'Лион', 'Марсель', 'Бордо'],
    costOfLiving: 13000,
    healthcareQuality: 87,
    namePool: 'fr',
  },
  {
    id: 'br',
    name: 'Бразилия',
    cities: ['Сан-Паулу', 'Рио-де-Жанейро', 'Куритиба', 'Флорианополис'],
    costOfLiving: 7500,
    healthcareQuality: 68,
    namePool: 'br',
  },
];

export const NAME_POOLS: Record<
  CountryConfig['namePool'],
  { male: string[]; female: string[]; lastMale: string[]; lastFemale: string[] }
> = {
  ru: {
    male: ['Александр', 'Дмитрий', 'Максим', 'Артём', 'Илья', 'Михаил', 'Егор', 'Кирилл', 'Роман', 'Никита'],
    female: ['Анна', 'Мария', 'Екатерина', 'София', 'Дарья', 'Алина', 'Виктория', 'Полина', 'Ксения', 'Ольга'],
    lastMale: ['Иванов', 'Смирнов', 'Кузнецов', 'Волков', 'Соколов', 'Лебедев', 'Морозов', 'Новиков', 'Орлов'],
    lastFemale: ['Иванова', 'Смирнова', 'Кузнецова', 'Волкова', 'Соколова', 'Лебедева', 'Морозова', 'Новикова', 'Орлова'],
  },
  en: {
    male: ['Liam', 'Noah', 'Oliver', 'Ethan', 'Lucas', 'Mason', 'Henry', 'Jack'],
    female: ['Emma', 'Olivia', 'Sophia', 'Mia', 'Charlotte', 'Amelia', 'Harper', 'Grace'],
    lastMale: ['Carter', 'Bennett', 'Hayes', 'Brooks', 'Turner', 'Miller', 'Foster', 'Reed'],
    lastFemale: ['Carter', 'Bennett', 'Hayes', 'Brooks', 'Turner', 'Miller', 'Foster', 'Reed'],
  },
  de: {
    male: ['Lukas', 'Leon', 'Jonas', 'Felix', 'Maximilian', 'Julian', 'Tobias'],
    female: ['Hannah', 'Mia', 'Emma', 'Sofia', 'Lena', 'Clara', 'Laura'],
    lastMale: ['Müller', 'Weber', 'Schmidt', 'Wagner', 'Becker', 'Hoffmann', 'Richter'],
    lastFemale: ['Müller', 'Weber', 'Schmidt', 'Wagner', 'Becker', 'Hoffmann', 'Richter'],
  },
  jp: {
    male: ['Кэндзи', 'Харуто', 'Рэн', 'Юто', 'Сора', 'Такахиро', 'Даики'],
    female: ['Юи', 'Сакура', 'Аой', 'Хина', 'Мэй', 'Рико', 'Мию'],
    lastMale: ['Сато', 'Такахаси', 'Танака', 'Ватанабэ', 'Ито', 'Ямамото', 'Кобаяси'],
    lastFemale: ['Сато', 'Такахаси', 'Танака', 'Ватанабэ', 'Ито', 'Ямамото', 'Кобаяси'],
  },
  fr: {
    male: ['Люка', 'Габриэль', 'Лео', 'Рафаэль', 'Артур', 'Жюль', 'Антуан'],
    female: ['Камиль', 'Хлоя', 'Эмма', 'Манон', 'Леа', 'Жюли', 'Клара'],
    lastMale: ['Мартен', 'Бернар', 'Дюбуа', 'Тома', 'Робер', 'Лоран', 'Моро'],
    lastFemale: ['Мартен', 'Бернар', 'Дюбуа', 'Тома', 'Робер', 'Лоран', 'Моро'],
  },
  br: {
    male: ['Габриэл', 'Лукас', 'Матеус', 'Рафаэл', 'Бруно', 'Тиаго', 'Фелипе'],
    female: ['Жулия', 'Лариса', 'Камила', 'Беатрис', 'Мариана', 'Фернанда', 'София'],
    lastMale: ['Силва', 'Сантос', 'Оливейра', 'Соуза', 'Коста', 'Перейра', 'Алмейда'],
    lastFemale: ['Силва', 'Сантос', 'Оливейра', 'Соуза', 'Коста', 'Перейра', 'Алмейда'],
  },
};

export const PARENT_OCCUPATIONS = [
  'Инженер',
  'Учитель',
  'Врач',
  'Бухгалтер',
  'Предприниматель',
  'Архитектор',
  'Журналист',
  'Водитель',
  'Шеф-повар',
  'Юрист',
  'Дизайнер',
  'Фармацевт',
];

export const SKIN_TONES = ['#FDE2CE', '#F5CBA7', '#E5B887', '#C68642', '#8D5524'];
export const HAIR_COLORS = ['#1F1B18', '#4A3122', '#8C5835', '#D6A85E', '#A84228', '#334155'];
export const EYE_COLORS = ['#2E4A3D', '#2D4B73', '#4B3621', '#3B4252', '#5A4A42'];

export const UNIVERSITY_MAJORS: MajorOption[] = [
  {
    id: 'cs',
    name: 'Программирование и ИИ',
    tuitionPerYear: 6500,
    minSmarts: 60,
    description: 'Открывает путь к карьере разработчика, архитектора систем и технического директора.',
  },
  {
    id: 'medicine',
    name: 'Лечебное дело',
    tuitionPerYear: 9500,
    minSmarts: 72,
    description: 'Долгая и престижная подготовка для работы врачом, хирургом и главврачом.',
  },
  {
    id: 'law',
    name: 'Юриспруденция',
    tuitionPerYear: 7500,
    minSmarts: 65,
    description: 'Готовит корпоративных юристов, адвокатов и судей.',
  },
  {
    id: 'economics',
    name: 'Экономика и финансы',
    tuitionPerYear: 6000,
    minSmarts: 55,
    description: 'Фундамент для бизнеса, аналитики, управления и руководящих постов.',
  },
  {
    id: 'design',
    name: 'Дизайн и медиа',
    tuitionPerYear: 5500,
    minSmarts: 45,
    description: 'Творческая база для продуктового дизайна, арт-дирекшена и медиа.',
  },
  {
    id: 'journalism',
    name: 'Журналистика',
    tuitionPerYear: 5000,
    minSmarts: 50,
    description: 'Путь в прессу, документалистику и редакционное управление.',
  },
];

export const JOB_CATALOG: JobDefinition[] = [
  {
    id: 'pt_courier',
    title: 'Курьер',
    category: 'part_time',
    trackName: 'Подработка',
    requiredDegree: null,
    minAge: 14,
    minSmarts: 0,
    baseSalary: 6500,
    ladder: ['Курьер', 'Старший курьер'],
  },
  {
    id: 'pt_barista',
    title: 'Бариста',
    category: 'part_time',
    trackName: 'Подработка',
    requiredDegree: null,
    minAge: 16,
    minSmarts: 20,
    baseSalary: 8200,
    ladder: ['Бариста', 'Старший бариста'],
  },
  {
    id: 'pt_tutor',
    title: 'Репетитор',
    category: 'part_time',
    trackName: 'Подработка',
    requiredDegree: null,
    minAge: 16,
    minSmarts: 65,
    baseSalary: 11000,
    ladder: ['Репетитор', 'Частный преподаватель'],
  },
  {
    id: 'car_driver',
    title: 'Водитель',
    category: 'career',
    trackName: 'Транспорт',
    requiredDegree: null,
    minAge: 18,
    minSmarts: 25,
    baseSalary: 24000,
    ladder: ['Водитель', 'Персональный водитель', 'Руководитель автопарка'],
  },
  {
    id: 'car_chef',
    title: 'Помощник повара',
    category: 'career',
    trackName: 'Кулинария',
    requiredDegree: null,
    minAge: 18,
    minSmarts: 30,
    baseSalary: 26000,
    ladder: ['Помощник повара', 'Повар', 'Су-шеф', 'Шеф-повар', 'Владелец ресторана'],
  },
  {
    id: 'car_sales',
    title: 'Консультант по продажам',
    category: 'career',
    trackName: 'Бизнес',
    requiredDegree: null,
    minAge: 18,
    minSmarts: 35,
    baseSalary: 28000,
    ladder: ['Консультант по продажам', 'Менеджер по работе с клиентами', 'Руководитель отдела', 'Коммерческий директор'],
  },
  {
    id: 'car_swe',
    title: 'Младший разработчик',
    category: 'career',
    trackName: 'Технологии',
    requiredDegree: 'cs',
    minAge: 20,
    minSmarts: 65,
    baseSalary: 58000,
    ladder: ['Младший разработчик', 'Разработчик', 'Старший инженер', 'Руководитель разработки', 'Технический директор'],
  },
  {
    id: 'car_doctor',
    title: 'Врач-ординатор',
    category: 'career',
    trackName: 'Медицина',
    requiredDegree: 'medicine',
    minAge: 21,
    minSmarts: 72,
    baseSalary: 62000,
    ladder: ['Врач-ординатор', 'Терапевт', 'Хирург', 'Заведующий отделением', 'Главный врач'],
  },
  {
    id: 'car_lawyer',
    title: 'Помощник юриста',
    category: 'career',
    trackName: 'Право',
    requiredDegree: 'law',
    minAge: 21,
    minSmarts: 68,
    baseSalary: 54000,
    ladder: ['Помощник юриста', 'Юрист', 'Адвокат', 'Старший партнёр', 'Судья'],
  },
  {
    id: 'car_analyst',
    title: 'Финансовый аналитик',
    category: 'career',
    trackName: 'Финансы',
    requiredDegree: 'economics',
    minAge: 21,
    minSmarts: 60,
    baseSalary: 52000,
    ladder: ['Финансовый аналитик', 'Старший аналитик', 'Инвестиционный менеджер', 'Вице-президент', 'Генеральный директор'],
  },
  {
    id: 'car_designer',
    title: 'Дизайнер интерфейсов',
    category: 'career',
    trackName: 'Дизайн',
    requiredDegree: 'design',
    minAge: 20,
    minSmarts: 50,
    baseSalary: 44000,
    ladder: ['Дизайнер интерфейсов', 'Продуктовый дизайнер', 'Ведущий дизайнер', 'Арт-директор', 'Креативный директор'],
  },
  {
    id: 'car_journalist',
    title: 'Корреспондент',
    category: 'career',
    trackName: 'Медиа',
    requiredDegree: 'journalism',
    minAge: 20,
    minSmarts: 55,
    baseSalary: 38000,
    ladder: ['Корреспондент', 'Обозреватель', 'Выпускающий редактор', 'Главный редактор'],
  },
  {
    id: 'car_streamer',
    title: 'Начинающий стример',
    category: 'career',
    trackName: 'Медиа и Слава',
    requiredDegree: null,
    minAge: 18,
    minSmarts: 35,
    baseSalary: 22000,
    ladder: ['Начинающий стример', 'Популярный блогер', 'Топ-инфлюенсер', 'Медиазвезда'],
  },
  {
    id: 'car_actor',
    title: 'Актёр массовки',
    category: 'career',
    trackName: 'Кино и Сцена',
    requiredDegree: null,
    minAge: 18,
    minSmarts: 35,
    baseSalary: 25000,
    ladder: ['Актёр массовки', 'Театральный актёр', 'Актёр главных ролей', 'Кинозвезда'],
  },
];

export const PET_CATALOG: PetCatalogItem[] = [
  {
    species: 'cat',
    speciesName: 'Кот из приюта',
    price: 250,
    upkeep: 400,
    maxAge: 17,
    defaultNames: ['Барсик', 'Мурка', 'Персик', 'Симба', 'Луна'],
  },
  {
    species: 'dog',
    speciesName: 'Весёлый пёс',
    price: 450,
    upkeep: 650,
    maxAge: 14,
    defaultNames: ['Рекс', 'Чарли', 'Бим', 'Лаки', 'Арчи'],
  },
  {
    species: 'parrot',
    speciesName: 'Говорящий попугай',
    price: 600,
    upkeep: 300,
    maxAge: 28,
    defaultNames: ['Кеша', 'Рио', 'Коко', 'Флинт'],
  },
  {
    species: 'iguana',
    speciesName: 'Экзотическая игуана',
    price: 1800,
    upkeep: 500,
    maxAge: 19,
    defaultNames: ['Годзилла', 'Спайк', 'Драко', 'Зевс'],
  },
];

export const ASSET_CATALOG: AssetCatalogItem[] = [
  {
    id: 'veh_used_sedan',
    name: 'Подержанный седан',
    category: 'vehicle',
    price: 7500,
    upkeep: 900,
    happinessBonus: 3,
    description: 'Надёжная машина на каждый день без лишних трат.',
  },
  {
    id: 'veh_ev_cross',
    name: 'Городской электрокроссовер',
    category: 'vehicle',
    price: 38000,
    upkeep: 1800,
    happinessBonus: 7,
    description: 'Тихий ход, автопилот и экономия на топливе.',
  },
  {
    id: 'veh_sport',
    name: 'Спортивное купе',
    category: 'vehicle',
    price: 95000,
    upkeep: 4500,
    happinessBonus: 12,
    description: 'Притягивает взгляды на каждом светофоре.',
  },
  {
    id: 'veh_yacht',
    name: 'Морская яхта',
    category: 'vehicle',
    price: 420000,
    upkeep: 22000,
    happinessBonus: 18,
    description: 'Круизы по побережью и статус высшей лиги.',
  },
  {
    id: 'prop_studio',
    name: 'Студия в спальном районе',
    category: 'property',
    price: 68000,
    upkeep: 1600,
    happinessBonus: 6,
    description: 'Первое собственное жильё с уютной кухней.',
  },
  {
    id: 'prop_apartment',
    name: 'Просторные апартаменты в центре',
    category: 'property',
    price: 210000,
    upkeep: 4200,
    happinessBonus: 11,
    description: 'Панорамные окна, пешая доступность до делового квартала.',
  },
  {
    id: 'prop_cottage',
    name: 'Загородный коттедж с садом',
    category: 'property',
    price: 480000,
    upkeep: 8500,
    happinessBonus: 15,
    description: 'Тишина, собственный участок и веранда для гостей.',
  },
  {
    id: 'prop_villa',
    name: 'Вилла на побережье',
    category: 'property',
    price: 1350000,
    upkeep: 24000,
    happinessBonus: 22,
    description: 'Бассейн с видом на закат и абсолютная приватность.',
  },
];

export const INVESTMENT_PRODUCTS: InvestmentProduct[] = [
  {
    id: 'inv_bonds',
    name: 'Государственные облигации',
    ticker: 'GOVB',
    unitPrice: 1000,
    volatility: 0.03,
    expectedReturn: 0.05,
    description: 'Спокойный защитный инструмент со стабильным доходом.',
  },
  {
    id: 'inv_index',
    name: 'Широкий индекс рынка',
    ticker: 'INDX',
    unitPrice: 2500,
    volatility: 0.14,
    expectedReturn: 0.09,
    description: 'Диверсифицированный портфель крупнейших компаний.',
  },
  {
    id: 'inv_tech',
    name: 'Фонд технологий будущего',
    ticker: 'TECH',
    unitPrice: 5000,
    volatility: 0.25,
    expectedReturn: 0.13,
    description: 'Высокий потенциал роста при заметных колебаниях цены.',
  },
  {
    id: 'inv_crypto',
    name: 'Цифровые активы',
    ticker: 'CRYP',
    unitPrice: 1000,
    volatility: 0.45,
    expectedReturn: 0.15,
    description: 'Экстремальная волатильность: от удвоения капитала до резкой просадки.',
  },
];

export const QUIET_YEAR_FLAVORS: Array<{ minAge: number; maxAge: number; text: string }> = [
  { minAge: 1, maxAge: 3, text: 'Вы научились уверенно бегать и обожаете строить башни из кубиков.' },
  { minAge: 1, maxAge: 3, text: 'Вы произнесли свои первые длинные фразы и с интересом изучаете всё вокруг.' },
  { minAge: 1, maxAge: 3, text: 'Ваша любимая игра сейчас — прятки и раскрашивание альбома карандашами.' },
  { minAge: 4, maxAge: 5, text: 'Вы с удовольствием ходите на прогулки и задаёте родителям сотни вопросов.' },
  { minAge: 4, maxAge: 5, text: 'Вы научились кататься на велосипеде с дополнительными колёсами.' },
  { minAge: 6, maxAge: 10, text: 'Учебный год прошёл живо: вы подружились с одноклассниками и увлеклись рисованием.' },
  { minAge: 6, maxAge: 10, text: 'Вы с интересом читаете приключенческие книги и собираете коллекции наклеек.' },
  { minAge: 6, maxAge: 10, text: 'Летние каникулы запомнились долгими прогулками и играми во дворе.' },
  { minAge: 11, maxAge: 15, text: 'Вы много времени проводите за музыкой, играми и спорами с друзьями.' },
  { minAge: 11, maxAge: 15, text: 'Вы увлеклись спортом и начали вести личный дневник с планами на будущее.' },
  { minAge: 16, maxAge: 18, text: 'Вы всерьёз задумываетесь о будущей профессии и строите планы на самостоятельную жизнь.' },
  { minAge: 16, maxAge: 18, text: 'Свободное время вы посвящаете подготовке к экзаменам и встречам с друзьями.' },
  { minAge: 19, maxAge: 29, text: 'Год пролетел в ритме больших надежд, новых знакомств и поиска своего призвания.' },
  { minAge: 19, maxAge: 29, text: 'Вы пробуете новые хобби, учитесь распоряжаться бюджетом и строите планы на будущее.' },
  { minAge: 30, maxAge: 49, text: 'Повседневные заботы чередуются с тёплыми семейными вечерами и планами на отпуск.' },
  { minAge: 30, maxAge: 49, text: 'Вы находите баланс между делами, саморазвитием и встречами с близкими.' },
  { minAge: 50, maxAge: 64, text: 'Вы цените спокойствие, проверенных друзей и мудрость накопленного опыта.' },
  { minAge: 50, maxAge: 64, text: 'Год прошёл размеренно: вы больше внимания уделяете здоровью и любимым увлечениям.' },
  { minAge: 65, maxAge: 120, text: 'Вы наслаждаетесь неспешными утренними прогулками, книгами и воспоминаниями.' },
  { minAge: 65, maxAge: 120, text: 'Тёплые встречи с близкими и тихие вечера приносят вам особое умиротворение.' },
];

export const LIFE_EVENTS: LifeEvent[] = [
  // Childhood 1-5
  {
    id: 'child_dog',
    title: 'Щенок во дворе',
    description: 'На прогулке к вам подбежал весёлый лохматый щенок и радостно виляет хвостом.',
    category: 'childhood',
    minAge: 2,
    maxAge: 5,
    choices: [
      {
        id: 'pet',
        label: 'Погладить щенка',
        resolve: () => ({
          logText: 'Вы радостно поиграли со щенком, и настроение взлетело до небес.',
          tone: 'positive',
          statsDelta: { happiness: 8 },
          karmaDelta: 3,
        }),
      },
      {
        id: 'pull_tail',
        label: 'Дёрнуть за хвост',
        resolve: () => ({
          logText: 'Щенок испуганно тявкнул и царапнул вас за палец. Родители сделали выговор.',
          tone: 'negative',
          statsDelta: { health: -6, happiness: -5 },
          karmaDelta: -6,
        }),
      },
      {
        id: 'ignore',
        label: 'Пройти мимо к горке',
        resolve: () => ({
          logText: 'Вы спокойно пошли кататься с горки.',
          tone: 'neutral',
          statsDelta: { happiness: 2 },
        }),
      },
    ],
  },
  {
    id: 'child_vaccine',
    title: 'Визит в поликлинику',
    description: 'Медсестра готовит прививку по графику. Вы смотрите на шприц с подозрением.',
    category: 'health',
    minAge: 2,
    maxAge: 6,
    choices: [
      {
        id: 'brave',
        label: 'Храбро потерпеть',
        resolve: () => ({
          logText: 'Вы даже не заплакали! Врач похвалил вас и подарил наклейку.',
          tone: 'positive',
          statsDelta: { health: 6, happiness: 4 },
        }),
      },
      {
        id: 'cry',
        label: 'Устроить громкий концерт',
        resolve: () => ({
          logText: 'Прививку всё равно сделали, но вы расстроились из-за слёз.',
          tone: 'neutral',
          statsDelta: { health: 4, happiness: -4 },
        }),
      },
    ],
  },

  // School 6-12
  {
    id: 'school_bully',
    title: 'Стычка на перемене',
    description: 'Старшеклассник отобрал ваш рюкзак и требует отдать карманные деньги.',
    category: 'school',
    minAge: 7,
    maxAge: 14,
    choices: [
      {
        id: 'stand_up',
        label: 'Дать твёрдый отпор',
        resolve: (_s, rng) =>
          rng() > 0.45
            ? {
                logText: 'Вы не испугались и громко осадили задиру. Одноклассники зауважали вас.',
                tone: 'positive',
                statsDelta: { happiness: 8, health: -2 },
                karmaDelta: 4,
              }
            : {
                logText: 'Силы оказались неравны — вы получили пару синяков, но отстояли своё.',
                tone: 'warning',
                statsDelta: { health: -10, happiness: -4 },
              },
      },
      {
        id: 'tell_teacher',
        label: 'Позвать дежурного учителя',
        resolve: () => ({
          logText: 'Учитель быстро разобрался в ситуации и вернул рюкзак.',
          tone: 'neutral',
          statsDelta: { smarts: 3, happiness: 2 },
        }),
      },
      {
        id: 'give_in',
        label: 'Отдать мелочь, чтобы отстал',
        resolve: () => ({
          logText: 'Вы избежали драки, но весь вечер чувствовали досаду.',
          tone: 'negative',
          statsDelta: { happiness: -9 },
        }),
      },
    ],
  },
  {
    id: 'school_olympiad',
    title: 'Школьная олимпиада',
    description: 'Учитель предлагает вам представлять класс на городской олимпиаде по логике.',
    category: 'school',
    minAge: 8,
    maxAge: 17,
    choices: [
      {
        id: 'prepare',
        label: 'Готовиться и участвовать',
        resolve: (state, rng) => {
          const success = state.stats.smarts + rng() * 30 > 80;
          return success
            ? {
                logText: 'Вы заняли призовое место на олимпиаде! Семья гордится вашим успехом.',
                tone: 'milestone',
                statsDelta: { smarts: 9, happiness: 10 },
                schoolPerfDelta: 14,
              }
            : {
                logText: 'Призового места взять не удалось, но сама подготовка здорово прокачала знания.',
                tone: 'positive',
                statsDelta: { smarts: 5, happiness: 2 },
                schoolPerfDelta: 6,
              };
        },
      },
      {
        id: 'skip',
        label: 'Отказаться и погулять с друзьями',
        resolve: () => ({
          logText: 'Вы предпочли свободное время и отлично провели выходные.',
          tone: 'neutral',
          statsDelta: { happiness: 5 },
          schoolPerfDelta: -4,
        }),
      },
    ],
  },

  // Teen 13-17
  {
    id: 'teen_party',
    title: 'Вечеринка без взрослых',
    description: 'Одноклассник позвал на шумную вечеринку в пустую квартиру в пятницу вечером.',
    category: 'teen',
    minAge: 14,
    maxAge: 18,
    choices: [
      {
        id: 'go_moderate',
        label: 'Пойти, но вести себя разумно',
        resolve: () => ({
          logText: 'Вы отлично пообщались, потанцевали и вернулись домой вовремя.',
          tone: 'positive',
          statsDelta: { happiness: 9, looks: 2 },
        }),
      },
      {
        id: 'go_wild',
        label: 'Уйти в полный отрыв',
        resolve: (_s, rng) =>
          rng() > 0.5
            ? {
                logText: 'Соседи вызвали полицию! Обошлось предупреждением, но родители в ярости.',
                tone: 'negative',
                statsDelta: { happiness: -8, health: -5 },
                karmaDelta: -8,
              }
            : {
                logText: 'Вечеринка стала легендой школы, но утром жутко болела голова.',
                tone: 'warning',
                statsDelta: { happiness: 6, health: -7 },
              },
      },
      {
        id: 'stay_home',
        label: 'Остаться дома и почитать',
        resolve: () => ({
          logText: 'Тихий вечер с книгой и чаем прошёл продуктивно.',
          tone: 'neutral',
          statsDelta: { smarts: 4, happiness: 2 },
          schoolPerfDelta: 4,
        }),
      },
    ],
  },
  {
    id: 'teen_startup',
    title: 'Первый мини-проект',
    description: 'Вы с приятелем придумали, как делать стильные обложки и сайты на заказ для местных заведений.',
    category: 'teen',
    minAge: 15,
    maxAge: 21,
    choices: [
      {
        id: 'launch',
        label: 'Взяться за первые заказы',
        resolve: (_s, rng) => {
          const earn = Math.round(600 + rng() * 1400);
          return {
            logText: `Первые клиенты остались довольны! Вы заработали $${earn.toLocaleString('ru-RU')}.`,
            tone: 'positive',
            moneyDelta: earn,
            statsDelta: { smarts: 5, happiness: 8 },
          };
        },
      },
      {
        id: 'postpone',
        label: 'Отложить идею на потом',
        resolve: () => ({
          logText: 'Идея так и осталась в заметках.',
          tone: 'neutral',
        }),
      },
    ],
  },

  // Adult 18-60
  {
    id: 'adult_wallet',
    title: 'Забытый бумажник',
    description: 'На скамейке в парке вы заметили дорогой кожаный бумажник с крупной суммой наличных и документами.',
    category: 'random',
    minAge: 16,
    maxAge: 80,
    choices: [
      {
        id: 'return_wallet',
        label: 'Найти владельца и вернуть',
        resolve: (_s, rng) =>
          rng() > 0.4
            ? {
                logText: 'Благодарный владелец оказался влиятельным человеком и вручил $500 в награду.',
                tone: 'positive',
                moneyDelta: 500,
                statsDelta: { happiness: 10 },
                karmaDelta: 15,
              }
            : {
                logText: 'Владелец искренне поблагодарил вас. На душе стало светло.',
                tone: 'positive',
                statsDelta: { happiness: 7 },
                karmaDelta: 12,
              },
      },
      {
        id: 'keep_cash',
        label: 'Забрать наличные себе',
        resolve: () => ({
          logText: 'Вы присвоили $850, но чувство вины долго не давало покоя.',
          tone: 'warning',
          moneyDelta: 850,
          statsDelta: { happiness: -4 },
          karmaDelta: -18,
        }),
      },
    ],
  },
  {
    id: 'adult_startup_offer',
    title: 'Приглашение в стартап',
    description: 'Знакомый зовёт вложиться в перспективный сервис доставки здоровой еды.',
    category: 'finance',
    minAge: 21,
    maxAge: 62,
    condition: (s) => s.money >= 5000,
    choices: [
      {
        id: 'invest_5k',
        label: 'Вложить $5 000',
        resolve: (_s, rng) =>
          rng() > 0.48
            ? {
                logText: 'Стартап выстрелил и вышел в прибыль! Ваша доля принесла $16 500.',
                tone: 'milestone',
                moneyDelta: 11500,
                statsDelta: { happiness: 12 },
              }
            : {
                logText: 'Конкуренция оказалась слишком жёсткой — стартап закрылся, вложения сгорели.',
                tone: 'negative',
                moneyDelta: -5000,
                statsDelta: { happiness: -9 },
              },
      },
      {
        id: 'decline',
        label: 'Вежливо отказаться',
        resolve: () => ({
          logText: 'Вы сохранили сбережения в безопасности.',
          tone: 'neutral',
          statsDelta: { smarts: 2 },
        }),
      },
    ],
  },
  {
    id: 'career_overtime',
    title: 'Срочный дедлайн',
    description: 'Руководство просит остаться на две недели допоздна, чтобы спасти важный контракт.',
    category: 'career',
    minAge: 19,
    maxAge: 65,
    condition: (s) => s.job !== null && !s.isRetired,
    choices: [
      {
        id: 'hero_work',
        label: 'Выложиться на максимум',
        resolve: (state) => {
          const bonus = Math.round((state.job?.salary ?? 20000) * 0.15);
          return {
            logText: `Проект сдан в срок! Вы получили премию $${bonus.toLocaleString('ru-RU')}, но устали.`,
            tone: 'positive',
            moneyDelta: bonus,
            statsDelta: { health: -5, happiness: 3 },
            jobPerfDelta: 16,
          };
        },
      },
      {
        id: 'delegate',
        label: 'Предложить перераспределить задачи',
        resolve: () => ({
          logText: 'Команда помогла закрыть проект без выгорания. Коллеги оценили здравый подход.',
          tone: 'positive',
          statsDelta: { smarts: 3, happiness: 4 },
          jobPerfDelta: 6,
        }),
      },
      {
        id: 'refuse',
        label: 'Отказаться ради личного времени',
        resolve: () => ({
          logText: 'Вы сохранили силы, но начальник запомнил ваш отказ.',
          tone: 'warning',
          statsDelta: { health: 3, happiness: 3 },
          jobPerfDelta: -10,
        }),
      },
    ],
  },
  {
    id: 'health_back_pain',
    title: 'Сигнал организма',
    description: 'После долгой сидячей работы у вас появилась неприятная тяжесть и боли в спине.',
    category: 'health',
    minAge: 26,
    maxAge: 75,
    choices: [
      {
        id: 'physio',
        label: 'Пройти курс массажа и ЛФК ($1 200)',
        resolve: (s) =>
          s.money >= 1200
            ? {
                logText: 'Курс помог мгновенно: спина больше не беспокоит, осанка выпрямилась.',
                tone: 'positive',
                moneyDelta: -1200,
                statsDelta: { health: 10, happiness: 5 },
              }
            : {
                logText: 'На платный курс не хватило средств, пришлось делать домашнюю гимнастику.',
                tone: 'neutral',
                statsDelta: { health: 3 },
              },
      },
      {
        id: 'ignore_pain',
        label: 'Перетерпеть, само пройдёт',
        resolve: () => ({
          logText: 'Боль перешла в хронический дискомфорт.',
          tone: 'negative',
          statsDelta: { health: -10, happiness: -6 },
          diseaseAdd: 'Боль в спине',
        }),
      },
    ],
  },
  {
    id: 'romance_chance',
    title: 'Неожиданное знакомство',
    description: 'В уютной кофейне вы разговорились с обаятельным человеком за соседним столиком.',
    category: 'romance',
    minAge: 18,
    maxAge: 65,
    choices: [
      {
        id: 'coffee_chat',
        label: 'Обменяться контактами и прогуляться',
        resolve: () => ({
          logText: 'Вы провели вдохновляющий вечер и зарядились отличным настроением.',
          tone: 'positive',
          statsDelta: { happiness: 10, looks: 2 },
        }),
      },
      {
        id: 'polite_nod',
        label: 'Ограничиться вежливой улыбкой',
        resolve: () => ({
          logText: 'Вы спокойно допили кофе и отправились по делам.',
          tone: 'neutral',
        }),
      },
    ],
  },
  {
    id: 'random_viral',
    title: 'Случайный успех в сети',
    description: 'Ваша ироничная заметка и фото с прогулки неожиданно набрали сотни тысяч просмотров.',
    category: 'random',
    minAge: 16,
    maxAge: 75,
    choices: [
      {
        id: 'monetize',
        label: 'Запустить рекламу и монетизировать',
        resolve: (_s, rng) => {
          const earned = Math.round(1200 + rng() * 3500);
          return {
            logText: `Бренды прислали пару рекламных предложений! Вы заработали $${earned.toLocaleString('ru-RU')}.`,
            tone: 'positive',
            moneyDelta: earned,
            statsDelta: { happiness: 8 },
          };
        },
      },
      {
        id: 'keep_private',
        label: 'Закрыть профиль, чтобы не мешало жизни',
        resolve: () => ({
          logText: 'Вы сохранили личное пространство и спокойный сон.',
          tone: 'neutral',
          statsDelta: { happiness: 4 },
        }),
      },
    ],
  },
  {
    id: 'senior_memoir',
    title: 'Семейные воспоминания',
    description: 'Родные просят вас записать истории вашей молодости и семейные рецепты в альбом.',
    category: 'random',
    minAge: 60,
    maxAge: 105,
    choices: [
      {
        id: 'write_book',
        label: 'Посвятить зиму написанию мемуаров',
        resolve: () => ({
          logText: 'Рукопись получилась тёплой и искренней. Вся семья зачитывается ею вечерами.',
          tone: 'milestone',
          statsDelta: { happiness: 12, smarts: 5 },
          karmaDelta: 10,
        }),
      },
      {
        id: 'tell_stories',
        label: 'Лучше рассказывать истории за ужином',
        resolve: () => ({
          logText: 'Живые рассказы за большим столом сблизили всю семью.',
          tone: 'positive',
          statsDelta: { happiness: 8 },
        }),
      },
    ],
  },
  {
    id: 'health_flu',
    title: 'Сезонная простуда',
    description: 'На улице промозглая погода, и к вечеру у вас поднялась температура.',
    category: 'health',
    minAge: 5,
    maxAge: 95,
    choices: [
      {
        id: 'rest_tea',
        label: 'Отлежаться дома с чаем и лекарствами',
        resolve: () => ({
          logText: 'Через несколько дней покоя вы полностью восстановились.',
          tone: 'positive',
          statsDelta: { health: 2, happiness: -2 },
        }),
      },
      {
        id: 'push_through',
        label: 'Игнорировать симптомы и бежать по делам',
        resolve: () => ({
          logText: 'Болезнь затянулась и дала осложнение на самочувствие.',
          tone: 'negative',
          statsDelta: { health: -12, happiness: -6 },
          diseaseAdd: 'Ослабленный иммунитет',
        }),
      },
    ],
  },
  {
    id: 'child_talent',
    title: 'Творческий кружок',
    description: 'Родители предлагают записать вас в секцию на выбор в этом году.',
    category: 'childhood',
    minAge: 4,
    maxAge: 9,
    choices: [
      {
        id: 'chess',
        label: 'Шахматный клуб',
        resolve: () => ({
          logText: 'Партии в шахматы здорово прокачали логику и усидчивость.',
          tone: 'positive',
          statsDelta: { smarts: 8, happiness: 3 },
        }),
      },
      {
        id: 'swim',
        label: 'Секция плавания',
        resolve: () => ({
          logText: 'Регулярные тренировки в бассейне укрепили иммунитет и осанку.',
          tone: 'positive',
          statsDelta: { health: 9, looks: 3, happiness: 4 },
        }),
      },
      {
        id: 'theater',
        label: 'Театральная студия',
        resolve: () => ({
          logText: 'Вы выступили на первом утреннике и сорвали аплодисменты!',
          tone: 'positive',
          statsDelta: { happiness: 9, looks: 4 },
        }),
      },
    ],
  },
  {
    id: 'school_cheat',
    title: 'Сложная контрольная',
    description: 'Перед итоговым тестом сосед по парте предлагает списать со шпаргалки.',
    category: 'school',
    minAge: 10,
    maxAge: 17,
    choices: [
      {
        id: 'honest',
        label: 'Решать всё самостоятельно',
        resolve: (s) => ({
          logText:
            s.stats.smarts >= 60
              ? 'Вы справились без подсказок и получили твёрдую пятёрку!'
              : 'Было непросто, но вы честно заработали свою оценку.',
          tone: s.stats.smarts >= 60 ? 'positive' : 'neutral',
          statsDelta: { smarts: 4 },
          schoolPerfDelta: s.stats.smarts >= 60 ? 10 : 3,
          karmaDelta: 5,
        }),
      },
      {
        id: 'cheat',
        label: 'Воспользоваться шпаргалкой',
        resolve: (_s, rng) =>
          rng() > 0.45
            ? {
                logText: 'Никто ничего не заметил — вы получили отличную оценку.',
                tone: 'warning',
                schoolPerfDelta: 8,
                karmaDelta: -7,
              }
            : {
                logText: 'Преподаватель заметил шпаргалку и аннулировал работу!',
                tone: 'negative',
                statsDelta: { happiness: -9 },
                schoolPerfDelta: -12,
                karmaDelta: -8,
              },
      },
    ],
  },
  {
    id: 'teen_license',
    title: 'Экзамен по вождению',
    description: 'Вам исполнилось восемнадцать, и можно попробовать сдать на водительские права.',
    category: 'teen',
    minAge: 18,
    maxAge: 23,
    choices: [
      {
        id: 'take_test',
        label: 'Сдать теорию и практику ($300)',
        resolve: (s, rng) => {
          if (s.money < 300) {
            return {
              logText: 'На автошколу пока не хватило средств.',
              tone: 'neutral',
            };
          }
          return rng() > 0.25
            ? {
                logText: 'Вы сдали с первого раза и получили водительские права!',
                tone: 'milestone',
                moneyDelta: -300,
                statsDelta: { happiness: 12 },
              }
            : {
                logText: 'Волнение на параллельной парковке подвело — придётся пересдать позже.',
                tone: 'warning',
                moneyDelta: -300,
                statsDelta: { happiness: -5 },
              };
        },
      },
      {
        id: 'skip_license',
        label: 'Пока пользоваться транспортом',
        resolve: () => ({
          logText: 'Вы сэкономили деньги и время.',
          tone: 'neutral',
        }),
      },
    ],
  },
  {
    id: 'random_bill',
    title: 'Находка на тротуаре',
    description: 'Вы заметили на мокром асфальте аккуратно сложенную купюру $200. Рядом никого нет.',
    category: 'random',
    minAge: 12,
    maxAge: 90,
    choices: [
      {
        id: 'take_it',
        label: 'Забрать себе на удачу',
        resolve: () => ({
          logText: 'Приятный сюрприз! Вы положили $200 в карман.',
          tone: 'positive',
          moneyDelta: 200,
          statsDelta: { happiness: 5 },
        }),
      },
      {
        id: 'donate_it',
        label: 'Отдать на благотворительность',
        resolve: () => ({
          logText: 'Вы перевели находку в приют для животных. На душе стало тепло.',
          tone: 'positive',
          statsDelta: { happiness: 7 },
          karmaDelta: 14,
        }),
      },
    ],
  },
  {
    id: 'adult_aunt_gift',
    title: 'Наследство от тёти',
    description: 'Дальняя родственница, с которой вы тепло переписывались, оставила вам небольшой сундук с вещами и сбережениями.',
    category: 'finance',
    minAge: 24,
    maxAge: 68,
    choices: [
      {
        id: 'keep_savings',
        label: 'Принять наследство',
        resolve: (_s, rng) => {
          const sum = Math.round(4000 + rng() * 14000);
          return {
            logText: `Наследство составило ${'$' + sum.toLocaleString('ru-RU')}! Отличная финансовая подушка.`,
            tone: 'milestone',
            moneyDelta: sum,
            statsDelta: { happiness: 10 },
          };
        },
      },
    ],
  },
  {
    id: 'adult_tax_audit',
    title: 'Налоговая проверка',
    description: 'В вашем отчёте за прошлый год обнаружилась неточность на $1 500.',
    category: 'finance',
    minAge: 23,
    maxAge: 75,
    condition: (s) => s.money >= 2500,
    choices: [
      {
        id: 'pay_fine',
        label: 'Оплатить доначисление ($1 500)',
        resolve: () => ({
          logText: 'Вы оперативно закрыли вопрос с налоговой без последствий.',
          tone: 'warning',
          moneyDelta: -1500,
          karmaDelta: 4,
        }),
      },
      {
        id: 'hire_accountant',
        label: 'Нанять юриста для спора ($600)',
        resolve: (_s, rng) =>
          rng() > 0.45
            ? {
                logText: 'Юрист доказал ошибку ведомства! Вы заплатили только гонорар $600.',
                tone: 'positive',
                moneyDelta: -600,
                statsDelta: { happiness: 6 },
              }
            : {
                logText: 'Спор проигран — пришлось заплатить и юристу, и штраф ($2 100).',
                tone: 'negative',
                moneyDelta: -2100,
                statsDelta: { happiness: -7 },
              },
      },
    ],
  },
  {
    id: 'career_rival',
    title: 'Конкурент в отделе',
    description: 'Коллега пытается выдать ваши идеи на совещании за свои собственные.',
    category: 'career',
    minAge: 20,
    maxAge: 65,
    condition: (s) => s.job !== null && !s.isRetired,
    choices: [
      {
        id: 'present_facts',
        label: 'Спокойно показать исходные наработки руководителю',
        resolve: () => ({
          logText: 'Факты оказались на вашей стороне! Начальник оценил ваш профессионализм.',
          tone: 'positive',
          statsDelta: { happiness: 6, smarts: 2 },
          jobPerfDelta: 14,
        }),
      },
      {
        id: 'confront_loudly',
        label: 'Устроить громкий скандал при всех',
        resolve: () => ({
          logText: 'Правда вскрылась, но резкость подпортила атмосферу в команде.',
          tone: 'warning',
          statsDelta: { happiness: -4 },
          jobPerfDelta: -5,
        }),
      },
    ],
  },
  {
    id: 'random_marathon',
    title: 'Городской забег',
    description: 'В эти выходные в центре города проходит благотворительный полумарафон.',
    category: 'health',
    minAge: 16,
    maxAge: 70,
    choices: [
      {
        id: 'run_race',
        label: 'Пробежать дистанцию',
        resolve: (s) =>
          s.stats.health >= 50
            ? {
                logText: 'Вы пересекли финишную черту с медалью и мощным зарядом бодрости!',
                tone: 'milestone',
                statsDelta: { health: 8, happiness: 11, looks: 3 },
                karmaDelta: 5,
              }
            : {
                logText: 'На середине дистанции сбилось дыхание, пришлось сойти на шаг.',
                tone: 'warning',
                statsDelta: { health: -3, happiness: -2 },
              },
      },
      {
        id: 'cheer',
        label: 'Прийти поддержать бегунов',
        resolve: () => ({
          logText: 'Атмосфера праздника подарила отличное настроение на весь день.',
          tone: 'positive',
          statsDelta: { happiness: 5 },
        }),
      },
    ],
  },
];

export const DISEASES = [
  'Сезонная аллергия',
  'Высокое давление',
  'Боль в спине',
  'Хроническая усталость',
  'Мигрень',
];

export function pickRandom<T>(arr: readonly T[], rng: RngFn): T {
  return arr[Math.floor(rng() * arr.length)];
}
