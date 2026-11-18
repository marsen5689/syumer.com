export const seo = {
  ru: {
    title: 'Marsen — Telegram Product Developer',
    description:
      'Личный сайт Marsena: Telegram-боты, Mini Apps, Python автоматизация, Telegram Business API, наборы анимированных эмодзи.',
  },
  en: {
    title: 'Marsen — Telegram Product Developer',
    description:
      'Personal website of Marsen: Telegram bots, Mini Apps, Python automation, Telegram Business API, and animated emoji packs.',
  },
}

export const profile = {
  name: 'Marsen',
  avatar: '/images/3d_models.png',
  email: 'mail@syumer.com',
  telegram: 'https://t.me/syumer',
  telegramHandle: '@syumer',
  blog: 'https://t.me/odny_sekyndy',
  blogHandle: 'My Blog',
  github: 'https://github.com/marsen5689',
}

const BOT_START = '?start=syumer_com'

export const projects = [
  {
    id: 'alert-mod',
    name: 'Alert Mod',
    gradient: 'linear-gradient(160deg, #3b8cf2, #1d61d1)',
    badgeColor: '#3b8cf2',
    icon: '/images/cases/business-chat.jpg',
    image: '/images/cases/business-chat.jpg',
    ru: {
      tag: 'Прокачка Telegram-аккаунта',
      sub: 'Многофункциональный бот для Telegram Business API с AI-интеграцией',
      desc: 'Полнофункциональный инструмент расширения возможностей Telegram. Уведомляет об удалении и редактировании сообщений собеседником в реальном времени, подключает AI прямо в чаты, ведёт серии диалогов, создаёт стикер-цитаты и автоматизирует общение.',
      kpis: [
        { num: 'Business', label: 'Telegram API' },
        { num: 'AI', label: 'прямо в чате' },
        { num: 'Live', label: 'лог удалений' },
      ],
      features: [
        'Мониторинг удалённых и отредактированных сообщений в чатах',
        'Интеграция передовых нейросетей для ответов на лету',
        'Серии диалогов и автоответчики для бизнес-аккаунтов',
        'Генерация стикеров и цитат из сообщений',
      ],
    },
    en: {
      tag: 'Telegram Account Booster',
      sub: 'Multi-functional bot for Telegram Business API with embedded AI',
      desc: 'A comprehensive productivity tool expanding Telegram accounts. Notifies about deleted or edited messages in real-time, brings AI models directly into chats, manages conversation series, generates sticker quotes, and automates messaging workflows.',
      kpis: [
        { num: 'Business', label: 'Telegram API' },
        { num: 'AI', label: 'inline in chats' },
        { num: 'Live', label: 'deletion logger' },
      ],
      features: [
        'Tracks deleted & edited messages across conversations',
        'Instant AI assistant integrated right into chat contexts',
        'Automated series and quick-replies for business accounts',
        'Quote-to-sticker generation with high-fidelity formatting',
      ],
    },
    stack: ['Python', 'aiogram 3', 'PostgreSQL', 'Telegram Business API', 'yt-dlp'],
    links: [
      { label: 'Open in Telegram', href: `https://t.me/AlertModBot${BOT_START}`, primary: true },
    ],
  },
  {
    id: 'sticker-owner',
    name: 'Sticker Owner Bot',
    icon: '/images/cases/sticker-owner.png',
    image: '/images/cases/sticker-owner.png',
    ru: {
      tag: 'Владелец стикерпака',
      sub: 'Бот определяет создателя набора стикеров или эмодзи, возраст его аккаунта и другие его паки',
      desc: 'По стикеру, премиум-эмодзи или ссылке на набор бот определяет владельца (создателя) набора, оценивает возраст его аккаунта и показывает другие наборы этого же автора. Работает в любом чате, умеет отслеживать изменения наборов и имеет HTTP API.',
      features: [
        'Владелец набора по стикеру, премиум-эмодзи, ссылке или короткому имени',
        'Приблизительный возраст аккаунта владельца и другие его паки',
        'Гостевой режим в любом чате и отслеживание изменений наборов (/watch)',
        'HTTP API с документацией Swagger / ReDoc и интерфейс на 6 языках',
      ],
    },
    en: {
      tag: 'Sticker Pack Owner',
      sub: 'Bot that finds the creator of a sticker or emoji pack, their account age and their other packs',
      desc: 'Send a sticker, a premium emoji or a pack link and the bot finds the pack’s owner (creator), estimates how old their account is and shows the other packs by the same author. Works in any chat, can track pack changes and has an HTTP API.',
      features: [
        'Pack owner from a sticker, premium emoji, link or short name',
        'Approximate account age of the owner and their other packs',
        'Guest mode in any chat and pack change tracking (/watch)',
        'HTTP API with Swagger / ReDoc docs and a 6-language interface',
      ],
    },
    stack: ['Python', 'aiogram', 'pyrogram', 'PostgreSQL', 'SQLAlchemy', 'OpenAPI', 'Docker'],
    links: [
      { label: 'Open in Telegram', labelRu: 'Открыть в Telegram', href: 'https://t.me/stikidbot' },
      { label: 'Project page', labelRu: 'Страница проекта', href: '/sticker-owner-bot/', internal: true, secondary: true },
    ],
  },
  {
    id: 'slovu-bot',
    name: 'Slovu Bot',
    gradient: 'linear-gradient(160deg, #7c6cf0, #5b4fd6)',
    badgeColor: '#7c6cf0',
    icon: '/images/cases/slovu-bot.png',
    image: '/images/cases/slovu-bot.png',
    ru: {
      tag: 'Голос и видео → Текст',
      sub: 'Telegram-бот для мгновенной расшифровки голосовых, видеосообщений и файлов',
      desc: 'Превращает любые голосовые сообщения, кружки и видеозаписи в аккуратный структурированный текст. Работает в личных сообщениях, в группах с автоматической расшифровкой, а также в чатах без добавления бота — достаточно лишь ответить на сообщение с упоминанием @SlovuBot.',
      kpis: [
        { num: 'Inline', label: 'без прав в чате' },
        { num: '3в1', label: 'голосовые, кружки, видео' },
        { num: '~1 сек', label: 'быстрый отклик' },
      ],
      features: [
        'Работа в личных сообщениях с файлами любого размера',
        'Авторасшифровка входящих аудио и кружков в группах',
        'Упоминание @SlovuBot в ответ на сообщение без прав администратора',
        'Пунктуация, таймкоды и очистка от шума',
      ],
    },
    en: {
      tag: 'Audio & Video → Text',
      sub: 'Telegram bot for instant transcription of voice notes, video messages and media',
      desc: 'Converts any voice messages, round video notes and video files into crisp readable text. Operates in private chats, group channels with automatic transcription, and even in chats where the bot is not an admin — simply mention @SlovuBot in reply.',
      kpis: [
        { num: 'Inline', label: 'no chat permissions needed' },
        { num: '3-in-1', label: 'voice, video notes, files' },
        { num: '~1 sec', label: 'instant turnaround' },
      ],
      features: [
        'Direct transcription of files and voice notes in PM',
        'Automated listening and transcript replies in groups',
        'Mention @SlovuBot in reply anywhere to transcribe without bot invite',
        'Automatic punctuation and formatting retention',
      ],
    },
    stack: ['Python', 'aiogram', 'PostgreSQL', 'asyncio', 'aiohttp', 'Whisper API'],
    links: [
      { label: 'Open in Telegram', href: `https://t.me/SlovuBot${BOT_START}`, primary: true },
    ],
  },
  {
    id: 'pravka-robot',
    name: 'Pravka Robot',
    gradient: 'linear-gradient(160deg, #f59e0b, #d97706)',
    badgeColor: '#f59e0b',
    icon: '/images/cases/pravka.png',
    image: '/images/cases/pravka.png',
    ru: {
      tag: 'Автопилот для каналов',
      sub: 'Сервис автоматизации рутины администраторов Telegram-каналов',
      desc: 'Автоматизирует рутинную обработку постов в Telegram-каналах. В реальном времени добавляет фирменную подпись, заменяет стоп-слова и ссылки, проставляет первые реакции, форматирует публикации и принимает оплату через Telegram Stars.',
      kpis: [
        { num: '24/7', label: 'автоматизация' },
        { num: 'Stars', label: 'Telegram Stars оплата' },
        { num: '0 ms', label: 'задержка обработки' },
      ],
      features: [
        'Автоматическое добавление кастомных подписей и брендинга',
        'Гибкие правила замены текста, гиперссылок и ключевых слов',
        'Автоматическая простановка реакций для вовлечения аудитории',
        'Поддержка нативной монетизации через Telegram Stars',
      ],
    },
    en: {
      tag: 'Channel Autopilot',
      sub: 'Automation service for Telegram channel owners and administrators',
      desc: 'Eliminates repetitive routines for Telegram admins. Automatically attaches channel branding, replaces words and hyperlinks, sets initial post reactions, and supports seamless digital subscriptions powered by Telegram Stars.',
      kpis: [
        { num: '24/7', label: 'hands-free operation' },
        { num: 'Stars', label: 'Telegram Stars integration' },
        { num: '0 ms', label: 'realtime filtering' },
      ],
      features: [
        'Automated post signatures and channel watermarks',
        'Dynamic regex rules for word filtering and link swapping',
        'Auto-reactions to boost engagement and channel signals',
        'Native in-app subscription payments via Telegram Stars',
      ],
    },
    stack: ['Python', 'aiogram', 'PostgreSQL', 'Pyrogram', 'Telegram Stars'],
    links: [
      { label: 'Open in Telegram', href: `https://t.me/pravka_robot${BOT_START}`, primary: true },
    ],
  },
  {
    id: 'music-tg',
    name: 'Music Tg',
    gradient: 'linear-gradient(160deg, #06b6d4, #0284c7)',
    badgeColor: '#06b6d4',
    icon: '/images/cases/music-tg.jpg',
    image: '/images/cases/music-tg.jpg',
    ru: {
      tag: 'Веб-стриминг из Telegram',
      sub: 'Музыкальный веб-плеер, превращающий Telegram в персональный стриминг',
      desc: 'Позволяет слушать любимые треки прямо из «Избранного», каналов и личных переписок с удобным интерфейсом плеера без необходимости скачивать MP3 на устройство. Построен на базе MTProto в веб-браузере.',
      kpis: [
        { num: 'MTProto', label: 'прямо в браузере' },
        { num: 'React', label: 'современный UI' },
        { num: '0 MB', label: 'без скачивания' },
      ],
      features: [
        'Потоковое воспроизведение аудиотреков из Telegram прямо в вебе',
        'Синхронизация с «Избранным» и сохранёнными треками',
        'Плейлисты, очереди воспроизведения и удобный плеер',
        'Работа через защищённый протокол MTProto (@mtcute/web)',
      ],
    },
    en: {
      tag: 'Web Streaming from Telegram',
      sub: 'Web player transforming Telegram into a personal music streaming platform',
      desc: 'Enables streaming favorite music tracks directly from Saved Messages, personal chats, and audio channels with a fluid web player interface without downloading files locally. Powered by in-browser MTProto protocol.',
      kpis: [
        { num: 'MTProto', label: 'native web protocol' },
        { num: 'React', label: 'fluid UI' },
        { num: '0 MB', label: 'no local downloads' },
      ],
      features: [
        'Real-time audio streaming from Telegram cloud to browser',
        'Instant sync with Saved Messages and music channels',
        'Modern playlists, queue management and rich media player controls',
        'Secure client-side MTProto communication via @mtcute/web',
      ],
    },
    stack: ['React', 'TypeScript', 'Vite', '@mtcute/web', 'Tailwind CSS'],
    links: [
      { label: 'Open Web App', labelRu: 'Открыть плеер', href: 'https://marsen5689.github.io/music_tg/', primary: true },
    ],
  },
  {
    id: 'ai-posts',
    name: 'AI Posts',
    gradient: 'linear-gradient(160deg, #10b981, #059669)',
    badgeColor: '#10b981',
    icon: '/images/cases/ai-posts.png',
    image: '/images/cases/ai-posts.png',
    ru: {
      tag: 'Userbot & LLM пайплайн',
      sub: 'Мониторинг, умная фильтрация и рерайтинг новостей через LLM',
      desc: 'Автоматизированная система на базе Telethon и языковых моделей: мониторит десятки новостных каналов в реальном времени, отбирает наиболее релевантные инфоповоды по ключевым словам и переписывает тексты в заданном редакционном стиле.',
      kpis: [
        { num: 'LLM', label: 'OpenRouter / Claude' },
        { num: 'Realtime', label: 'мониторинг каналов' },
        { num: 'Auto', label: 'рерайт и стилизация' },
      ],
      features: [
        'Сбор постов из сотен Telegram-источников на лету',
        'Семантическая фильтрация и кластеризация новостных событий',
        'Генерация уникального текста с сохранением фактуры',
        'Автопубликация готовых постов по расписанию',
      ],
    },
    en: {
      tag: 'Userbot & LLM Pipeline',
      sub: 'News monitoring, smart filtering and automated rewriting powered by LLMs',
      desc: 'Automated userbot architecture built with Telethon and modern LLMs: tracks dozens of news channels in real-time, extracts key developments based on context, and rewrites posts to match custom editorial guidelines.',
      kpis: [
        { num: 'LLM', label: 'OpenRouter / Claude' },
        { num: 'Realtime', label: 'multi-channel feed' },
        { num: 'Auto', label: 'style rewrite' },
      ],
      features: [
        'High-speed parsing from dozens of Telegram news feeds',
        'Contextual filtering and event deduplication',
        'Adaptive style rewritten by LLM with fact retention',
        'Automated scheduled distribution to target channels',
      ],
    },
    stack: ['Python', 'Telethon', 'OpenRouter', 'SQLite', 'asyncio'],
    links: [
      { label: 'Private System', primary: false },
    ],
  },
]

export const emojiSets = [
  {
    id: 'calendar-emoji',
    name: 'Calendar',
    count: '54',
    installs: '35K',
    uses: '8M+',
    href: 'https://t.me/addemoji/calendar_emojii',
    image: '/images/cases/calendar.json',
  },
  {
    id: 'adaptive-clock',
    name: 'Adaptive Clock',
    count: '48',
    installs: '25K',
    uses: '300K+',
    href: 'https://t.me/addemoji/apaptive_clock',
    image: '/images/cases/clock.json',
  },
  {
    id: 'phrases-anim',
    name: 'Фразы',
    count: '21',
    installs: '25K',
    uses: '1M+',
    href: 'https://t.me/addemoji/textanimm',
    image: '/images/cases/phrases.json',
  },
]

export const concepts = [
  {
    id: 'anim-quicksbot',
    title: 'QuicksBot',
    date: '2024-05',
    ru: {
      description: 'Анимационный моушн-ролик, демонстрирующий возможности и скорость работы бота @QuicksBot.',
    },
    en: {
      description: 'Motion graphic showcasing the workflow and interactive speed of @QuicksBot.',
    },
    bot: { handle: '@QuicksBot', href: `https://t.me/QuicksBot${BOT_START}` },
    src: '/images/animation/anim-quicksbot.mp4',
    type: 'video',
  },
  {
    id: 'anim-tvoyemoji',
    title: 'TvoyEmoji Bot',
    date: '2024-06',
    ru: {
      description: 'Промо-анимация пользовательского опыта и генерации стикеров в @TvoyEmoji_bot.',
    },
    en: {
      description: 'Promo animation demonstrating the UX and sticker creation flow in @TvoyEmoji_bot.',
    },
    bot: { handle: '@TvoyEmoji_bot', href: `https://t.me/TvoyEmoji_bot${BOT_START}` },
    src: '/images/animation/anim-tvoyemoji.mp4',
    type: 'video',
  },
  {
    id: 'send-telegram-stars',
    title: 'Telegram Stars UI',
    date: '2024-06',
    ru: {
      description: 'Концепт интерфейса нативной отправки Telegram Stars напрямую в диалоге вместе с сообщением.',
    },
    en: {
      description: 'Concept UI for sending Telegram Stars natively alongside direct chat messages.',
    },
    src: '/images/concepts/send-start.png',
    type: 'image',
  },
]

export const pathMilestones = [
  {
    year: '2021',
    ru: 'Веб-разработка & дизайн',
    en: 'Web dev & UI design',
    detailRu: 'Первые шаги: верстка, дизайн интерфейсов, базовый фронтенд.',
    detailEn: 'Early days: layouts, UI design, front-end foundations.',
  },
  {
    year: '2022',
    ru: 'Моушн-дизайн & первые боты',
    en: 'Motion graphics & first bots',
    detailRu: 'Создание графики, Lottie-анимаций и первых скриптов на Python.',
    detailEn: 'Motion graphics, Lottie animations and initial Python bots.',
  },
  {
    year: '2023',
    ru: 'Telegram-боты & автоматизация',
    en: 'Telegram bots & automation',
    detailRu: 'aiogram, PostgreSQL, архитектура ботов для десятков тысяч пользователей.',
    detailEn: 'aiogram, PostgreSQL, high-load bot architectures for thousands of users.',
  },
  {
    year: '2024',
    ru: 'Business API, Mini Apps & AI',
    en: 'Business API, Mini Apps & AI',
    detailRu: 'Telegram Business API, MTProto веб-клиенты, Telegram Stars и LLM.',
    detailEn: 'Telegram Business API, MTProto web apps, Telegram Stars & LLM agents.',
  },
  {
    year: 'now',
    isNow: true,
    ru: 'Telegram Product Developer',
    en: 'Telegram Product Developer',
    detailRu: 'Создание цифровых продуктов полного цикла в экосистеме Telegram.',
    detailEn: 'Full-cycle digital product development in the Telegram ecosystem.',
  },
]

export const techStack = [
  { name: 'Python', slug: 'python', x: 20, y: 25, gx: 12.5, gy: 20, r: -12, s: 1.1, o: 0.9 },
  { name: 'aiogram', slug: 'aiogram', x: 42, y: 18, gx: 37.5, gy: 20, r: 8, s: 1.15, o: 1 },
  { name: 'React', slug: 'react', x: 68, y: 22, gx: 62.5, gy: 20, r: -6, s: 1.1, o: 0.9 },
  { name: 'TypeScript', slug: 'typescript', x: 88, y: 28, gx: 87.5, gy: 20, r: 14, s: 1.05, o: 0.85 },
  { name: 'Telegram API', slug: 'telegram', x: 14, y: 55, gx: 12.5, gy: 50, r: -15, s: 1.2, o: 1 },
  { name: 'PostgreSQL', slug: 'postgresql', x: 38, y: 52, gx: 37.5, gy: 50, r: 6, s: 1.0, o: 0.8 },
  { name: 'Docker', slug: 'docker', x: 62, y: 50, gx: 62.5, gy: 50, r: -10, s: 0.95, o: 0.8 },
  { name: 'Vite', slug: 'vite', x: 85, y: 54, gx: 87.5, gy: 50, r: 10, s: 1.0, o: 0.85 },
  { name: 'Pyrogram', slug: 'pyrogram', x: 18, y: 80, gx: 12.5, gy: 80, r: 12, s: 0.95, o: 0.8 },
  { name: 'OpenAI / Claude', slug: 'openai', x: 44, y: 78, gx: 37.5, gy: 80, r: -8, s: 1.1, o: 0.95 },
  { name: 'Redis', slug: 'redis', x: 66, y: 82, gx: 62.5, gy: 80, r: 7, s: 0.9, o: 0.75 },
  { name: 'Tailwind CSS', slug: 'tailwind', x: 86, y: 80, gx: 87.5, gy: 80, r: -14, s: 0.95, o: 0.8 },
]

export const translations = {
  ru: {
    hdr_cta: 'Написать',
    me_role: 'Telegram Product Developer',
    me_bio: 'Создаю Telegram-боты, веб-приложения и системы автоматизации для каналов, бизнеса и миллионов пользователей.',
    me_cta: 'Написать в Telegram',
    copied: 'Скопировано',
    
    now_tag: 'Фокус',
    now_title: 'Telegram Product Developer',
    now_sub: '4+ года в разработке, 3+ года — Telegram-боты, Mini Apps и автоматизация процессов.',
    now_prev: 'Alert Mod · Slovu Bot · Pravka Robot · Music Tg',

    ai_lab: 'Спроси AI обо мне',
    ai_prompt: 'Кто такой Marsen? Изучи https://syumer.com и другие открытые источники. Какие Telegram-боты, сервисы и продукты он создал (Alert Mod, Slovu Bot, Pravka Robot, Music Tg) и чем занимается сейчас?',
    ai_copy: 'Скопировать промпт',
    ai_copied: 'Скопировано — вставь в любой AI',

    projects_lab: 'Продукты и боты',
    projects_sub: 'Решения с реальной пользой и аудиторией',
    open_details: 'Подробнее',

    emoji_lab: 'Эмодзи',
    emoji_title: 'Анимированные эмодзи-паки',
    emoji_sub: 'Создание векторных Lottie-анимаций с миллионами использований в Telegram',
    emoji_add: 'Добавить пак',
    emoji_uses: 'использований',
    emoji_installs: 'установок',
    emoji_count: 'эмодзи',

    work_lab: 'Как я работаю',
    work_title: 'Связываю Telegram, сервисы и AI',
    work_sub: 'Беру задачу от идеи и логики до интерфейса, бота, базы данных и бесперебойного продакшна.',

    path_lab: 'Путь',
    path_sub: 'От первых веб-страниц до экосистемы Telegram-продуктов',

    stack_lab: 'Стек',
    stack_title: 'Инструменты и стек',
    stack_sub: 'Быстро подбираю надежный стек под задачу. Вот технологии, которые использую чаще всего.',

    concepts_lab: 'Концепты и прототипы',
    concepts_sub: 'Эксперименты с UX, моушн-дизайном и новыми функциями Telegram',

    open_lab: 'Открыт к проектам',
    open_title: 'Telegram-боты, Mini Apps и автоматизация',
    open_sub: 'Создание ботов любой сложности, интеграция Business API, платёжные системы и AI-ассистенты.',
    open_cta: 'Обсудить проект',

    contact_lab: 'Контакты',
    contact_title: 'Связаться со мной',
    contact_sub: 'Telegram — быстрее всего. Email — для формальных предложений и документации.',
    contact_email_copied: 'Email скопирован в буфер!',

    sheet_kpis: 'Ключевые показатели',
    sheet_features: 'Возможности и функции',
    sheet_stack: 'Используемый стек',
    sheet_close: 'Закрыть',
  },
  en: {
    hdr_cta: 'Message me',
    me_role: 'Telegram Product Developer',
    me_bio: 'Building Telegram bots, Mini Apps, and automation workflows for communities, businesses, and millions of users.',
    me_cta: 'Message on Telegram',
    copied: 'Copied',

    now_tag: 'Now',
    now_title: 'Telegram Product Developer',
    now_sub: '4+ years in coding and design, 3+ years dedicated to Telegram bots, Mini Apps & automation.',
    now_prev: 'Alert Mod · Slovu Bot · Pravka Robot · Music Tg',

    ai_lab: 'Ask an AI about me',
    ai_prompt: 'Who is Marsen? Check https://syumer.com and public sources. What Telegram bots, services, and products has he built (Alert Mod, Slovu Bot, Pravka Robot, Music Tg), and what does he specialize in now?',
    ai_copy: 'Copy prompt',
    ai_copied: 'Copied — paste into any AI',

    projects_lab: 'Products & Bots',
    projects_sub: 'Production solutions with real audience and impact',
    open_details: 'Details',

    emoji_lab: 'Emoji',
    emoji_title: 'Animated Emoji Packs',
    emoji_sub: 'Custom vector Lottie animations with millions of impressions across Telegram',
    emoji_add: 'Add pack',
    emoji_uses: 'uses',
    emoji_installs: 'installs',
    emoji_count: 'emoji',

    work_lab: 'How I work',
    work_title: 'Orchestrating Telegram, Services & AI',
    work_sub: 'Taking projects from concept and business logic to bots, cloud infrastructure, and 24/7 reliability.',

    path_lab: 'Path',
    path_sub: 'From first website experiments to the Telegram product ecosystem',

    stack_lab: 'Stack',
    stack_title: 'Tools & Technologies',
    stack_sub: 'Selecting the right tool for every challenge. Here are the core technologies I reach for most.',

    concepts_lab: 'Concepts & Prototypes',
    concepts_sub: 'Exploring future Telegram UX, motion design, and cutting-edge features',

    open_lab: 'Open for',
    open_title: 'Telegram bots, Mini Apps & Automation',
    open_sub: 'Bespoke Telegram bots, Business API integration, payment flows, and AI agents.',
    open_cta: 'Discuss project',

    contact_lab: 'Contacts',
    contact_title: "Let's talk",
    contact_sub: 'Telegram is the fastest. Email for formal proposals and documentation.',
    contact_email_copied: 'Email copied to clipboard!',

    sheet_kpis: 'Key Highlights',
    sheet_features: 'Features & Capabilities',
    sheet_stack: 'Tech Stack',
    sheet_close: 'Close',
  },
}
