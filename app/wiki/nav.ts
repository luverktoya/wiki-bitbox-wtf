// Sidebar order, section colors and page titles of the BitBox wiki.
// Page bodies live in app/wiki/content/<section>/<slug>.md.

export interface WikiNavPage {
  slug: string
  title: string
  icon: string
}

export interface WikiNavSection {
  id: string
  title: string
  icon: string
  /** Описание раздела: страница раздела, карточка на главной и meta description. */
  description: string
  /** Скриншот раздела из public/shots (без расширения). */
  cover: string
  /** Two-stop gradient of the in-game system color. */
  color: [string, string]
  pages: WikiNavPage[]
}

export const wikiNav: WikiNavSection[] = [
  {
    id: 'start', title: 'Начало', icon: 'home', cover: 'start-about-spawn',
    description: 'С чего начать на BitBox: как зайти на сервер, пройти обучение, какие команды и правила знать в первый день.',
    color: ['#6ddeff', '#2baeff'],
    pages: [
      { slug: 'about', title: 'О BitBox', icon: 'info' },
      { slug: 'first-steps', title: 'Первые шаги', icon: 'star' },
      { slug: 'commands', title: 'Команды', icon: 'terminal' },
      { slug: 'rules', title: 'Правила', icon: 'scale' },
      { slug: 'faq', title: 'Частые вопросы', icon: 'help' }
    ]
  },
  {
    id: 'economy', title: 'Экономика', icon: 'coins', cover: 'economy-exchange-plate',
    description: 'Валюты BitBox, обмен блоков на Bitcoin и биточки, меню /shop, магазины спавна, аукцион и переводы.',
    color: ['#ffd024', '#ff9c09'],
    pages: [
      { slug: 'currencies', title: 'Валюты', icon: 'coins' },
      { slug: 'shop', title: 'Меню /shop', icon: 'store' },
      { slug: 'exchange', title: 'Скупщик и обмен', icon: 'swap' },
      { slug: 'spawn-shops', title: 'Магазины спавна', icon: 'store' },
      { slug: 'auction', title: 'Аукцион', icon: 'gavel' },
      { slug: 'pay', title: 'Переводы', icon: 'send' }
    ]
  },
  {
    id: 'mining', title: 'Добыча', icon: 'pickaxe', cover: 'mining-newbie-mine-general',
    description: 'Кирки и их зачарования, шахта новичков, шахты бокса, локации 1–8, автообмен блоков и блок-бустер.',
    color: ['#5ff23a', '#14c94f'],
    pages: [
      { slug: 'pickaxes', title: 'Кирки', icon: 'pickaxe' },
      { slug: 'newbie-mine', title: 'Шахта новичков', icon: 'mountain' },
      { slug: 'autocraft', title: 'Автообмен 9→1', icon: 'grid' },
      { slug: 'mines', title: 'Шахты бокса', icon: 'mountain' },
      { slug: 'locations', title: 'Локации 1–8', icon: 'map' },
      { slug: 'pickaxe-enchants', title: 'Зачарования кирок', icon: 'sparkles' },
      { slug: 'booster', title: 'Блок-бустер', icon: 'zap' }
    ]
  },
  {
    id: 'gear', title: 'Снаряжение', icon: 'shield', cover: 'gear-enchants-table',
    description: 'Сеты и их открытие после вайпа, особые зачарования, артефакты и руны, шалкеры, питомцы и кастомные предметы.',
    color: ['#c77dff', '#8a4dff'],
    pages: [
      { slug: 'sets', title: 'Сеты', icon: 'shield' },
      { slug: 'sets-unlock', title: 'Открытие сетов', icon: 'lock' },
      { slug: 'enchants', title: 'Особые зачарования', icon: 'sparkles' },
      { slug: 'artifacts', title: 'Артефакты и руны', icon: 'gem' },
      { slug: 'custom-items', title: 'Кастомные предметы', icon: 'package' },
      { slug: 'shulkers', title: 'Шалкеры', icon: 'box' },
      { slug: 'pets', title: 'Питомцы', icon: 'bird' }
    ]
  },
  {
    id: 'pvp', title: 'PvP и кланы', icon: 'sword', cover: 'gear-sets-lore',
    description: 'Как устроен бой на BitBox: ограничения в PvP, кланы с банком и хранилищем, личные и клановые базы.',
    color: ['#ff6a5f', '#e8263b'],
    pages: [
      { slug: 'combat', title: 'Ограничения в бою', icon: 'sword' },
      { slug: 'clans', title: 'Кланы', icon: 'users' },
      { slug: 'bases', title: 'Базы', icon: 'castle' },
      { slug: 'duels', title: 'Дуэли', icon: 'swords' }
    ]
  },
  {
    id: 'events', title: 'Ивенты', icon: 'calendar', cover: 'events-pinata-llama',
    description: 'Все ивенты BitBox и их расписание: маяк, рейд, капсула времени, таргет, молитва, пиньята, данж и раздача ключей.',
    color: ['#ffb04a', '#ff7a1a'],
    pages: [
      { slug: 'schedule', title: 'Расписание', icon: 'calendar' },
      { slug: 'beacon', title: 'Маяк', icon: 'beacon' },
      { slug: 'raid', title: 'Рейд-ивент', icon: 'skull' },
      { slug: 'capsule', title: 'Капсула времени', icon: 'hourglass' },
      { slug: 'mega-beacon', title: 'Мега-маяк', icon: 'beacon' },
      { slug: 'target', title: 'Таргет-ивент', icon: 'target' },
      { slug: 'molitva', title: 'Молитва', icon: 'sun' },
      { slug: 'pinata', title: 'Пиньята', icon: 'gift' },
      { slug: 'dungeon', title: 'Данж', icon: 'door' },
      { slug: 'keyall', title: 'Раздача ключей', icon: 'key' }
    ]
  },
  {
    id: 'progress', title: 'Прокачка', icon: 'trophy', cover: 'start-rules-menu',
    description: 'Батлпасс, ежедневные задания и награды, привязка Discord и Telegram и бонусы за неё.',
    color: ['#fff23a', '#ffa62a'],
    pages: [
      { slug: 'battlepass', title: 'Батлпасс', icon: 'trophy' },
      { slug: 'daily', title: 'Задания', icon: 'check' },
      { slug: 'linking', title: 'Привязка Discord и Telegram', icon: 'link' }
    ]
  },
  {
    id: 'donate', title: 'Донат', icon: 'crown', cover: 'donate-customization-collection',
    description: 'Что дают привилегии и подписка BIT+, кастомизация, код автора и клиент Pulse Visuals.',
    color: ['#ff5fa8', '#c53dff'],
    pages: [
      { slug: 'privileges', title: 'Привилегии', icon: 'crown' },
      { slug: 'bitplus', title: 'Подписка BIT+', icon: 'star' },
      { slug: 'customization', title: 'Кастомизация', icon: 'palette' },
      { slug: 'author-code', title: 'Код автора', icon: 'tag' },
      { slug: 'pulse', title: 'Pulse Visuals', icon: 'eye' }
    ]
  }
]

/** Per-event accent colors (each event keeps its own in-game color). */
export const wikiPageColors: Record<string, [string, string]> = {
  'events/beacon': ['#4fe0ff', '#14a8e6'],
  'events/mega-beacon': ['#3fd2ff', '#2f7bff'],
  'events/raid': ['#ff4b4b', '#c3142d'],
  'events/capsule': ['#7dffb0', '#16c98a'],
  'events/target': ['#c08bff', '#8a3dff'],
  'events/molitva': ['#ffe14d', '#ffb800'],
  'events/pinata': ['#ff7ad1', '#ff3d8b'],
  'events/dungeon': ['#9aa4ff', '#5b4dff'],
  'events/keyall': ['#ffd36b', '#ff9c2a']
}

export interface WikiFlatPage extends WikiNavPage {
  section: WikiNavSection
  path: string
  key: string
  color: [string, string]
}

export const wikiFlat: WikiFlatPage[] = wikiNav.flatMap(section =>
  section.pages.map(page => ({
    ...page,
    section,
    key: `${section.id}/${page.slug}`,
    path: `/${section.id}/${page.slug}`,
    color: wikiPageColors[`${section.id}/${page.slug}`] ?? section.color
  }))
)

/** Главной страницы нет: корень сайта ведёт на первую статью. */
export const FIRST_PAGE = wikiFlat[0]!.path
