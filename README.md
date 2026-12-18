# CRM приложение (amoCRM Clone) на Next.js + Turso

Полнофункциональное CRM-приложение в стиле amoCRM с базой данных Turso (libSQL), готовое к развертыванию на Vercel.

## 🚀 Возможности

- **Контакты** — создание, редактирование, поиск, статусы
- **Компании** — управление компаниями
- **Воронки продаж** — Kanban-доска с этапами
- **Сделки** — таблица с фильтрацией
- **Звонки** — журнал звонков
- **Дашборд** — статистика в реальном времени
- **База данных** — Turso (libSQL, SQLite в облаке)
- **Деплой** — готово для Vercel

## 🛠 Технологии

- **Next.js 14** (App Router)
- **React 18** + TypeScript
- **Turso** (`@libsql/client`) — serverless SQLite
- **CSS** — без фреймворков, чистый CSS с переменными
- **Vercel** — развертывание

## 📦 Установка и запуск локально

```bash
# 1. Клонируйте проект
git clone <your-repo>
cd crm-app

# 2. Установите зависимости
npm install

# 3. Настройте переменные окружения
cp .env.example .env.local
# Отредактируйте .env.local - добавьте TURSO_DATABASE_URL и TURSO_AUTH_TOKEN
# Для локальной разработки без Turso:
# TURSO_DATABASE_URL=file:local.db

# 4. Инициализируйте базу данных
npm run db:init

# 5. Запустите dev-сервер
npm run dev

# Откройте http://localhost:3000
```

## 🗄 Настройка Turso

1. Зарегистрируйтесь на [turso.tech](https://turso.tech)
2. Создайте базу данных: `turso db create crm-db`
3. Получите URL и токен: `turso db show crm-db --url` и `turso db tokens create crm-db`
4. Добавьте в `.env.local`:
   ```
   TURSO_DATABASE_URL=libsql://your-db.turso.io
   TURSO_AUTH_TOKEN=your-token
   ```

Для локальной разработки без Turso используйте:
```
TURSO_DATABASE_URL=file:local.db
```
(файл `local.db` создастся автоматически)

## 📁 Структура проекта

```
├── app/
│   ├── page.tsx           # Дашборд
│   ├── layout.tsx         # Корневой layout + Sidebar
│   ├── contacts/page.tsx  # Контакты
│   ├── companies/page.tsx # Компании
│   ├── pipelines/page.tsx # Воронки (Kanban)
│   ├── deals/page.tsx     # Сделки
│   ├── calls/page.tsx     # Звонки
│   └── api/               # API routes
│       ├── contacts/
│       ├── companies/
│       ├── pipelines/
│       ├── stages/
│       ├── deals/
│       ├── calls/
│       └── stats/
├── components/            # UI компоненты
├── lib/
│   ├── turso.ts          # Клиент Turso
│   ├── api.ts            # Хелперы API
│   ├── types.ts          # TypeScript типы
│   └── utils.ts          # Утилиты
├── scripts/
│   └── init-db.mjs       # Инициализация БД
├── schema.sql            # SQL схема
├── styles.css            # Глобальные стили
└── vercel.json           # Конфиг Vercel
```

## 🚀 Деплой на Vercel

### Вариант 1: Через Vercel CLI

```bash
npm i -g vercel
vercel
# Следуйте инструкциям, добавьте env vars в Vercel Dashboard
```

### Вариант 2: Через GitHub + Vercel Dashboard

1. Запушьте в GitHub
2. В [Vercel Dashboard](https://vercel.com/dashboard) → Add New Project → Import
3. Добавьте Environment Variables:
   - `TURSO_DATABASE_URL`
   - `TURSO_AUTH_TOKEN`
4. Deploy

Vercel автоматически определит Next.js и настроит всё нужное.

### Настройка переменных на Vercel

В Settings → Environment Variables добавьте:
```
TURSO_DATABASE_URL = libsql://your-db.turso.io
TURSO_AUTH_TOKEN = your-auth-token
```

## 📝 Доступные скрипты

| Команда | Описание |
|---------|----------|
| `npm run dev` | Запуск dev-сервера |
| `npm run build` | Production сборка |
| `npm run start` | Запуск production сервера |
| `npm run lint` | ESLint проверка |
| `npm run db:init` | Инициализация схемы БД |

## 🎨 Кастомизация

### Цветовая схема
Измените CSS переменные в `styles.css`:
```css
:root {
  --primary: #1890ff;
  --success: #52c41a;
  --warning: #faad14;
  --error: #ff4d4f;
  /* ... */
}
```

### Добавление полей
1. Добавьте колонку в `schema.sql`
2. Обновите `scripts/init-db.mjs` или запустите миграцию
3. Добавьте поле в форму компонента

## 🔧 Возможные проблемы

### База не подключается
- Проверьте `TURSO_DATABASE_URL` и `TURSO_AUTH_TOKEN`
- Для локального файла используйте `file:local.db`
- Убедитесь, что токен имеет права на чтение/запись

### Сборка падает на Vercel
- Проверьте, что все env vars добавлены в Vercel
- Проверьте логи сборки в Vercel Dashboard

### TypeScript ошибки
- Запустите `npm run build` локально для проверки
- Убедитесь, что `tsconfig.json` корректен

## 📄 Лицензия

MIT — используйте свободно для своих проектов.

---

Сделано как копия amoCRM для обучения и реальных проектов.