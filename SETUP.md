# 🚀 Быстрый запуск FinLit AI

## ✅ Что уже сделано:
- Вся структура проекта создана
- Схема базы данных готова
- Все API эндпоинты реализованы
- Frontend компоненты созданы
- Система геймификации настроена
- Демо данные подготовлены

## 📋 Что нужно от вас:

### 1. 🗄️ Настройка PostgreSQL
Создайте базу данных любым способом:
- Локально установленный PostgreSQL
- Docker контейнер
- Облачный сервис (например, Supabase, Railway)

**Нужны данные подключения:**
- Хост (например: localhost)
- Порт (обычно 5432)
- Имя базы данных (например: finlit_db)
- Пользователь и пароль

### 2. 🤖 OpenAI API ключ
**Обязательно нужен для AI функций:**
1. Зайдите на https://platform.openai.com/
2. Создайте аккаунт
3. Сгенерируйте API ключ
4. Скиньте ключ (начинается с sk-)

### 3. 📊 API ключи для рыночных данных (опционально)
**Для реальных котировок (иначе будут демо данные):**
- **Alpha Vantage** (бесплатно): https://www.alphavantage.co/support/#api-key
- **CoinAPI** (бесплатно 100 запросов/день): https://www.coinapi.io/

### 4. 🏦 Plaid API (опционально)
**Для интеграции с банками (можно пропустить):**
- Регистрация на https://dashboard.plaid.com/
- Client ID и Secret для sandbox

## 🔧 Последовательность запуска:

### Шаг 1: Установка зависимостей
```bash
npm install
cd server && npm install
cd ../client && npm install
cd ..
```

### Шаг 2: Настройка .env
Переименуйте `server/config.env` в `server/.env` и заполните:
```env
DATABASE_URL="postgresql://user:password@host:port/database"
OPENAI_API_KEY="sk-ваш-ключ"
JWT_SECRET="любая-случайная-строка-32-символа"
```

### Шаг 3: Инициализация БД
```bash
cd server
npm run db:generate
npm run db:push
npm run db:seed
```

### Шаг 4: Запуск
```bash
npm run dev
```

Приложение будет доступно на http://localhost:3000

## 👤 Демо аккаунт:
- **Email:** demo@finlit.ai
- **Пароль:** demo123

## 📝 Что скинуть мне:

1. **DATABASE_URL** - строка подключения к PostgreSQL
2. **OPENAI_API_KEY** - ключ OpenAI (обязательно)
3. **ALPHA_VANTAGE_API_KEY** - для акций (опционально)
4. **COINAPI_KEY** - для крипты (опционально)
5. **PLAID_CLIENT_ID и PLAID_SECRET** - для банков (опционально)

Минимум нужны первые два пункта для запуска!




