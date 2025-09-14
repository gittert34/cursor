# 🚀 БЫСТРЫЙ ЗАПУСК ДЕМО

## ⚠️ **Проблема с подключением к Supabase PostgreSQL**

Для быстрого запуска демо сделаем так:

### 🔧 **1. Временно используем SQLite:**

Откройте файл `server/.env` и замените DATABASE_URL на:
```env
DATABASE_URL="file:./dev.db"
```

### 🚀 **2. Запуск приложения:**

```bash
# В папке server:
cd server
npm run db:generate
npm run db:push
npm run db:seed

# Запуск сервера:
npm start
```

```bash
# В другом терминале для клиента:
cd client
npm install
npm start
```

---

## 🎯 **РЕЗУЛЬТАТ:**

- **Frontend:** http://localhost:3000
- **Backend:** http://localhost:5000
- **Демо аккаунт:** demo@finlit.ai / demo123

---

## 📝 **Полная настройка PostgreSQL (опционально):**

Для продакшена нужно получить реальный пароль БД из Supabase:

1. Зайти в https://app.supabase.com/project/pgypjlpggylqiekfmpjj/settings/database
2. Найти Database Password
3. Заменить в DATABASE_URL:
   ```env
   DATABASE_URL="postgresql://postgres:[РЕАЛЬНЫЙ_ПАРОЛЬ]@db.pgypjlpggylqiekfmpjj.supabase.co:5432/postgres"
   ```

**Пока что давайте запустим демо с SQLite - это займет 2 минуты!** ⚡


