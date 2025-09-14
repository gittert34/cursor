# 🚀 ФИНАЛЬНАЯ ИНСТРУКЦИЯ ПО ЗАПУСКУ

## ✅ ВСЕ ГОТОВО! Осталось только:

### 1. 📝 ОТПРАВЬТЕ МНЕ ЭТИ ДАННЫЕ:

**ОБЯЗАТЕЛЬНО (минимум для запуска):**
- `DATABASE_URL` - строка подключения к PostgreSQL
  - Формат: `postgresql://username:password@host:port/database_name`
  - Пример: `postgresql://postgres:mypassword@localhost:5432/finlit_db`

- `OPENAI_API_KEY` - ключ OpenAI для AI функций
  - Получить на: https://platform.openai.com/
  - Формат: `sk-...`

**ОПЦИОНАЛЬНО (для лучшего опыта):**
- `ALPHA_VANTAGE_API_KEY` - для реальных котировок акций
- `COINAPI_KEY` - для криптовалют  
- `PLAID_CLIENT_ID` и `PLAID_SECRET` - для банковской интеграции

### 2. 🎯 ПОШАГОВЫЙ ЗАПУСК:

```bash
# 1. Установка зависимостей
npm install
cd server && npm install  
cd ../client && npm install
cd ..

# 2. Настройка .env (я создам после ваших данных)
# server/.env будет создан с вашими ключами

# 3. Инициализация базы данных  
cd server
npm run db:generate
npm run db:push
npm run db:seed

# 4. ЗАПУСК ПРИЛОЖЕНИЯ
cd ..
npm run dev
```

### 3. 🌐 РЕЗУЛЬТАТ:
- **Приложение:** http://localhost:3000
- **API:** http://localhost:5000
- **Демо аккаунт:** demo@finlit.ai / demo123

---

## 📋 ЧТО СКИНУТЬ:

### PostgreSQL база данных:
```
HOST: ваш_хост (localhost если локально)
PORT: ваш_порт (обычно 5432)  
DATABASE: имя_базы
USERNAME: имя_пользователя
PASSWORD: пароль
```

### OpenAI ключ:
```
OPENAI_API_KEY: sk-ваш-ключ-openai
```

### Опционально - рыночные данные:
```
ALPHA_VANTAGE_API_KEY: ваш-ключ
COINAPI_KEY: ваш-ключ
```

**СКИНЬТЕ ЭТИ ДАННЫЕ - И Я СРАЗУ СОЗДАМ ГОТОВЫЙ .ENV ФАЙЛ!**

После этого можно будет запускать приложение одной командой `npm run dev` ⚡




