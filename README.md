# FinLit AI - Приложение финансовой грамотности с ИИ

Современное веб-приложение для изучения финансовой грамотности с персонализированным AI помощником, виртуальной торговлей и интерактивными уроками.

## 🌟 Особенности

### 📚 Интерактивное обучение
- Модульная система уроков с адаптивной сложностью
- Интерактивные квизы и практические задания
- Прогрессивная система разблокировки контента
- Персонализированные рекомендации на основе прогресса

### 🤖 AI Финансовый Консультант
- Персональный чат-ассистент на базе GPT-4
- Анализ финансового профиля пользователя
- Индивидуальные инвестиционные рекомендации
- Объяснение сложных финансовых концепций

### 📈 Виртуальная торговля
- Симулятор инвестиций с реальными рыночными данными
- Портфельный анализ и отслеживание производительности
- Безрисковая практика торговли акциями и криптовалютами
- AI анализ рыночных трендов и настроений

### 🎮 Геймификация
- Система уровней и опыта (XP)
- Достижения и бейджи за прогресс
- Ежедневные задачи и челленджи
- Трекинг серий обучения

### 📊 Управление финансами
- Интеграция с банковскими счетами (Plaid API)
- Автоматическая категоризация трат
- Персональное бюджетирование
- Отслеживание финансовых целей

## 🛠 Технологический стек

### Backend
- **Node.js** + **Express** - REST API сервер
- **PostgreSQL** + **Prisma** - База данных и ORM
- **OpenAI GPT-4** - AI консультант
- **Redis** - Кэширование и сессии
- **JWT** - Аутентификация

### Frontend  
- **React 18** - Пользовательский интерфейс
- **Tailwind CSS** - Стилизация
- **React Query** - Управление состоянием сервера
- **Zustand** - Локальное состояние
- **Recharts** - Графики и визуализация

### Внешние API
- **Alpha Vantage** - Котировки акций
- **CoinAPI** - Криптовалютные данные  
- **Plaid** - Банковская интеграция
- **NewsAPI** - Финансовые новости

## 🚀 Быстрый старт

### Предварительные требования
- Node.js 18+ и npm
- PostgreSQL 14+
- Redis (опционально для продакшена)

### 1. Клонирование и установка

```bash
# Клонируйте репозиторий
git clone <repository-url>
cd finlit-ai-app

# Установите зависимости для сервера
cd server
npm install

# Установите зависимости для клиента
cd ../client
npm install

# Вернитесь в корневую директорию
cd ..
npm install
```

### 2. Настройка переменных среды

Создайте файл `server/.env` на основе `server/env.example`:

```bash
# Скопируйте пример конфигурации
cp server/env.example server/.env
```

Заполните необходимые переменные:

```env
# База данных
DATABASE_URL="postgresql://username:password@localhost:5432/finlit_db"

# JWT
JWT_SECRET="your-super-secret-jwt-key"

# OpenAI
OPENAI_API_KEY="your-openai-api-key"

# Рыночные данные (опционально)
ALPHA_VANTAGE_API_KEY="your-alpha-vantage-key"
COINAPI_KEY="your-coinapi-key"

# Банковская интеграция (опционально)
PLAID_CLIENT_ID="your-plaid-client-id"
PLAID_SECRET="your-plaid-secret"
```

### 3. Настройка базы данных

```bash
cd server

# Генерация Prisma клиента
npx prisma generate

# Применение миграций
npx prisma db push

# Заполнение начальными данными (опционально)
npx prisma db seed
```

### 4. Запуск в режиме разработки

```bash
# Из корневой директории - запустить и сервер, и клиент
npm run dev

# Или отдельно:
# Сервер (порт 5000)
cd server && npm run dev

# Клиент (порт 3000)  
cd client && npm start
```

Приложение будет доступно по адресу: http://localhost:3000

## 📁 Структура проекта

```
finlit-ai-app/
├── server/                 # Backend API
│   ├── routes/            # API маршруты
│   ├── services/          # Бизнес-логика
│   ├── middleware/        # Middleware функции
│   ├── prisma/           # Схема БД и миграции
│   └── index.js          # Точка входа сервера
├── client/                # Frontend React приложение
│   ├── src/
│   │   ├── components/   # React компоненты
│   │   ├── pages/        # Страницы приложения
│   │   ├── store/        # Zustand стор
│   │   ├── utils/        # Утилиты и API клиент
│   │   └── App.js        # Главный компонент
│   └── public/           # Статические файлы
└── README.md             # Документация
```

## 🎯 Основные API эндпоинты

### Аутентификация
- `POST /api/auth/register` - Регистрация
- `POST /api/auth/login` - Вход
- `GET /api/auth/me` - Профиль пользователя

### Обучение
- `GET /api/lessons/modules` - Список модулей
- `GET /api/lessons/:lessonId` - Содержимое урока
- `POST /api/lessons/:lessonId/progress` - Обновление прогресса
- `POST /api/lessons/:lessonId/quiz` - Отправка ответов квиза

### AI Чат
- `GET /api/chat/sessions` - Сессии чата
- `POST /api/chat/sessions/:sessionId/messages` - Отправка сообщения
- `POST /api/chat/quick-question` - Быстрый вопрос

### Портфель
- `GET /api/portfolio` - Виртуальный портфель
- `POST /api/portfolio/trade` - Выполнение сделки
- `GET /api/portfolio/analysis` - AI анализ портфеля

### Рынок
- `GET /api/market/overview` - Обзор рынка
- `GET /api/market/quote/:symbol` - Котировка актива
- `GET /api/market/analysis/:symbol` - AI анализ актива

## 🔧 Разработка

### Полезные команды

```bash
# Проверка линтера
npm run lint

# Запуск тестов
npm test

# Сборка для продакшена
npm run build

# Просмотр схемы БД
cd server && npx prisma studio
```

### Добавление новых уроков

1. Отредактируйте `server/services/lessonService.js`
2. Добавьте новый модуль или урок в структуру данных
3. Обновите навигацию в `client/src/components/Layout/Sidebar.js`

### Настройка AI промптов

Промпты для AI настраиваются в `server/services/aiService.js`:
- `buildSystemPrompt()` - Базовый промпт для чата
- `buildQuickAnswerPrompt()` - Промпт для быстрых ответов

## 🌐 Развертывание

### Подготовка к продакшену

1. Установите переменные среды продакшена
2. Настройте PostgreSQL и Redis
3. Получите API ключи для внешних сервисов

### Dockerfile

```dockerfile
# Пример Dockerfile для сервера
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
EXPOSE 5000
CMD ["npm", "start"]
```

### Docker Compose

```yaml
version: '3.8'
services:
  app:
    build: .
    ports:
      - "5000:5000"
    environment:
      - DATABASE_URL=postgresql://user:pass@db:5432/finlit
    depends_on:
      - db
      - redis
  
  db:
    image: postgres:14
    environment:
      POSTGRES_DB: finlit
      POSTGRES_USER: user
      POSTGRES_PASSWORD: pass
    volumes:
      - postgres_data:/var/lib/postgresql/data
  
  redis:
    image: redis:7-alpine

volumes:
  postgres_data:
```

## 🤝 Вклад в развитие

1. Форкните репозиторий
2. Создайте ветку для новой функции (`git checkout -b feature/AmazingFeature`)
3. Внесите изменения (`git commit -m 'Add some AmazingFeature'`)
4. Отправьте в ветку (`git push origin feature/AmazingFeature`)
5. Откройте Pull Request

## 📝 Лицензия

Этот проект распространяется под лицензией MIT. См. файл `LICENSE` для подробной информации.

## 🆘 Поддержка

Если у вас есть вопросы или проблемы:

1. Проверьте [Issues](../../issues) на GitHub
2. Создайте новый Issue с подробным описанием
3. Свяжитесь с командой разработки

## 🔮 Планы развития

- [ ] Мобильное приложение (React Native)
- [ ] Интеграция с российскими брокерами
- [ ] Расширенные алгоритмы машинного обучения
- [ ] Социальные функции и сообщества
- [ ] Поддержка мультивалютности
- [ ] Интеграция с налоговыми сервисами

---

Создано с ❤️ для улучшения финансовой грамотности




#   c u r s o r  
 