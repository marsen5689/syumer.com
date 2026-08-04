export const seo = {
  title: 'Marsen - Portfolio',
  description:
    'Сайт Арсена Мурадяна: Telegram-боты, мини-приложения, автоматизация, наборы эмодзи и анимации.',
}

export const profile = {
  name: 'Marsen',
  initials: 'MM',
  role: 'Telegram Product Developer',
  about:
    '4+ года в программировании, веб- и моушн-дизайне. 3+ года — Telegram-боты и системы автоматизации.',
  contacts: [
    {
      label: 'Telegram',
      href: 'https://t.me/syumer',
      handle: '@syumer',
    },
    {
      label: 'Blog',
      href: 'https://t.me/odny_sekyndy',
      handle: 'My Blog',
    },
  ],
}

// Ссылки на ботов всегда несут метку источника ?start=syumer_com.
const BOT_START = '?start=syumer_com'

export const projects = [
  {
    id: 'alert-mod',
    name: 'Alert Mod',
    description: 'Многофункциональный Telegram-бот прокачки телеграм аккаунта',
    value: 'Бот умеет: уведомлять про удаление/редактирование сообщений собеседником, спрашивать у AI прямо в чате, вести серии общений, создавать стикер-цитаты и многое другое.',
    stack: ['Python', 'aiogram', 'PostgreSQL', 'yt-dlp', 'Telegram Business API'],
    image: '/images/cases/business-chat.jpg',
    links: [{ label: 'Open bot', href: `https://t.me/AlertModBot${BOT_START}` }],
  },
  {
    id: 'slovu-bot',
    name: 'Slovu Bot',
    description: 'Telegram-бот, который превращает голосовые, кружки и видео в текст.',
    value:
      'В личке — просто пришли файл. В группе бот сам отвечает расшифровкой на голосовые и кружки, а любое другое сообщение разберёт, если ответить на него ником @SlovuBot. Так же он работает и в чатах, где его нет вообще: ответил ником — получил текст, добавлять бота и выдавать права не нужно.',
    stack: ['Python', 'aiogram', 'PostgreSQL', 'aiohttp', 'asyncio'],
    image: '/images/cases/slovu-bot.png',
    links: [{ label: 'Open bot', href: `https://t.me/SlovuBot${BOT_START}` }],
  },
  {
    id: 'pravka-robot',
    name: 'Pravka Robot',
    description: 'Сервис для автоматического ведения Telegram-каналов.',
    value: 'Снимает рутинную работу с админов телеграм-каналов. Умеет: автоматически добавлять подпись, заменять слова, вшивать ссылки, ставить первую реакцию и многое другое.',
    stack: ['Python', 'aiogram', 'PostgreSQL', 'Pyrogram', 'Telegram Stars'],
    image: '/images/cases/pravka.png',
    links: [{ label: 'Open bot', href: `https://t.me/pravka_robot${BOT_START}` }],
  },
  {
    id: 'music-tg',
    name: 'Music Tg',
    description: 'Веб-плеер, превращающий Telegram в персональный музыкальный стриминг.',
    value: 'Позволяет слушать любимые треки из Избранного, личных чатов и каналов с удобным интерфейсом без необходимости скачивания.',
    stack: ['React', 'TypeScript', 'Vite', '@mtcute/web'],
    image: '/images/cases/music-tg.jpg',
    // Это веб-приложение, а не бот, поэтому метки ?start здесь нет.
    links: [{ label: 'Open app', href: 'https://marsen5689.github.io/music_tg/' }],
  },
  {
    id: 'ai-posts',
    name: 'AI Posts',
    description: 'Userbot-пайплайн для мониторинга, фильтрации и переписывания новостей.',
    value: 'Бот анализирует десятки телеграм каналов, отбирает по ключевым словам посты и выполняет настроенные сценарии.',
    stack: ['Python', 'Telethon', 'SQLite', 'OpenRouter', 'asyncio'],
    image: '/images/cases/ai-posts.png',
    links: [{ label: 'Private' }],
  },
]

export const emojiSets = [
  {
    id: 'calendar-emoji',
    name: 'Calendar',
    count: '54',
    installs: '35K',
    uses: '4M+',
    href: 'https://t.me/addemoji/calendar_emojii',
    image: '/images/cases/calendar.json',
  },
  {
    id: 'adaptive-clock',
    name: 'Adaptive Clock',
    installs: '25K',
    uses: '300K+',
    count: '48',
    href: 'https://t.me/addemoji/apaptive_clock',
    image: '/images/cases/clock.json',
  },
  {
    id: 'phrases-anim',
    name: 'Фразы',
    installs: '25K',
    uses: '1M+',
    count: '21',
    href: 'https://t.me/addemoji/textanimm',
    image: '/images/cases/phrases.json',
  },
]

// Раздел «Концепты и анимации».
// Файлы кладите в public/images/concepts/ или public/images/animation/
// и указывайте путь в src. Даты сейчас проставлены по дате добавления
// файлов — замените на настоящие даты создания.
export const concepts = [
  {
    id: 'send-telegram-stars',
    title: 'Отправка Telegram Stars',
    date: '2026-08-03',
    description: '⭐️ Концепция того, как могла бы выглядеть отправка "Telegram Stars" вместе с сообщением.',
    src: '/images/concepts/send-start.png',
    type: 'image',
  },
  {
    id: 'anim-tvoyemoji',
    title: 'TvoyEmoji Bot',
    date: '2026-08-04',
    description: 'Анимация, демонстрирующая работу бота @TvoyEmoji_bot.',
    // Ник из description становится ссылкой на бота.
    bot: { handle: '@TvoyEmoji_bot', href: `https://t.me/TvoyEmoji_bot${BOT_START}` },
    src: '/images/animation/anim-tvoyemoji.mp4',
    type: 'video',
  },
  {
    id: 'anim-quicksbot',
    title: 'QuicksBot',
    date: '2026-08-04',
    description: 'Анимация, демонстрирующая работу бота @QuicksBot.',
    bot: { handle: '@QuicksBot', href: `https://t.me/QuicksBot${BOT_START}` },
    src: '/images/animation/anim-quicksbot.mp4',
    type: 'video',
  },
]

export const designWorks = [
  // Раскомментируйте или добавьте свои работы, когда будете готовы отобразить их на сайте:
  // {
  //   id: 'promo-1',
  //   title: 'Telegram App Promo',
  //   type: 'video', // 'video' или 'image'
  //   src: '/images/design/promo.mp4',
  // },
  // {
  //   id: 'concept-1',
  //   title: 'UI Concept',
  //   type: 'image', // 'video' или 'image'
  //   src: '/images/design/concept.png',
  // },
]
