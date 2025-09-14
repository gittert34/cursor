const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Начинаем заполнение базы данных...');

  // Создаем демо пользователя
  const demoUser = await prisma.user.create({
    data: {
      email: 'demo@finlit.ai',
      password: '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdlOrTNzNzP7iWO', // demo123
      firstName: 'Демо',
      lastName: 'Пользователь',
      isEmailVerified: true,
      level: 3,
      experience: 450,
      streakDays: 5,
      profile: {
        create: {
          monthlyIncome: 80000,
          monthlyExpenses: 50000,
          totalAssets: 500000,
          totalLiabilities: 200000,
          creditScore: 750,
          investmentAmount: 100000,
          investmentGoals: ['retirement', 'property'],
          timeHorizon: 'LONG_TERM',
        }
      },
      portfolio: {
        create: {
          totalValue: 12500,
          availableCash: 2500,
          totalReturn: 2500,
          totalReturnPercent: 25.0,
          positions: {
            create: [
              {
                symbol: 'SBER',
                quantity: 20,
                averagePrice: 250,
                currentPrice: 259.50,
                totalValue: 5190,
                unrealizedReturn: 190,
                assetType: 'STOCK',
              },
              {
                symbol: 'BTC',
                quantity: 0.1,
                averagePrice: 40000,
                currentPrice: 43250,
                totalValue: 4325,
                unrealizedReturn: 325,
                assetType: 'CRYPTO',
              },
              {
                symbol: 'YNDX',
                quantity: 1,
                averagePrice: 2300,
                currentPrice: 2450,
                totalValue: 2450,
                unrealizedReturn: 150,
                assetType: 'STOCK',
              }
            ]
          },
          trades: {
            create: [
              {
                symbol: 'SBER',
                type: 'BUY',
                quantity: 20,
                price: 250,
                totalAmount: 5000,
                assetType: 'STOCK',
                executedAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), // 7 дней назад
              },
              {
                symbol: 'BTC',
                type: 'BUY',
                quantity: 0.1,
                price: 40000,
                totalAmount: 4000,
                assetType: 'CRYPTO',
                executedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000), // 5 дней назад
              }
            ]
          }
        }
      },
      progress: {
        create: {
          currentModule: 'investing',
          completedModules: ['basics'],
          totalLessons: 20,
          completedLessons: 8,
          totalQuizzes: 10,
          passedQuizzes: 6,
          learningStreak: 5,
          lastStudyDate: new Date(),
        }
      }
    },
    include: {
      profile: true,
      portfolio: true,
      progress: true,
    }
  });

  // Создаем прогресс по урокам
  await prisma.lessonProgress.createMany({
    data: [
      {
        userId: demoUser.id,
        moduleId: 'basics',
        lessonId: 'money-basics',
        isCompleted: true,
        progress: 100,
        timeSpent: 900, // 15 минут
        completedAt: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000),
      },
      {
        userId: demoUser.id,
        moduleId: 'basics',
        lessonId: 'budgeting-intro',
        isCompleted: true,
        progress: 100,
        timeSpent: 1200, // 20 минут
        completedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
      },
      {
        userId: demoUser.id,
        moduleId: 'investing',
        lessonId: 'investment-basics',
        isCompleted: false,
        progress: 60,
        timeSpent: 600, // 10 минут
      }
    ]
  });

  // Создаем результаты квизов
  await prisma.quizResult.createMany({
    data: [
      {
        userId: demoUser.id,
        lessonId: 'money-basics',
        score: 2,
        maxScore: 2,
        passed: true,
        answers: { q1: 2, q2: true },
        timeSpent: 120,
      },
      {
        userId: demoUser.id,
        lessonId: 'budgeting-intro',
        score: 1,
        maxScore: 1,
        passed: true,
        answers: { q1: 2 },
        timeSpent: 90,
      }
    ]
  });

  // Создаем достижения
  await prisma.achievement.createMany({
    data: [
      {
        userId: demoUser.id,
        achievementId: 'first_lesson',
        title: 'Первые шаги',
        description: 'Завершите свой первый урок',
        iconUrl: '🎓',
        category: 'LEARNING',
        xpReward: 25,
        unlockedAt: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000),
      },
      {
        userId: demoUser.id,
        achievementId: 'first_trade',
        title: 'Первая сделка',
        description: 'Совершите первую виртуальную сделку',
        iconUrl: '💰',
        category: 'INVESTING',
        xpReward: 50,
        unlockedAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
      },
      {
        userId: demoUser.id,
        achievementId: 'level_3',
        title: 'Уровень 3',
        description: 'Достигните 3-го уровня',
        iconUrl: '⭐',
        category: 'MILESTONE',
        xpReward: 100,
        unlockedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
      }
    ]
  });

  // Создаем чат сессию
  const chatSession = await prisma.chatSession.create({
    data: {
      userId: demoUser.id,
      title: 'Консультация по инвестициям',
      messages: {
        create: [
          {
            role: 'USER',
            content: 'Привет! Хочу начать инвестировать, с чего лучше начать?',
          },
          {
            role: 'ASSISTANT',
            content: 'Привет! Отлично, что решили начать инвестировать! Для начала рекомендую:\n\n1. Создать резервный фонд (3-6 месячных расходов)\n2. Определить инвестиционные цели и горизонт\n3. Начать с диверсифицированного портфеля ETF\n4. Изучить основы анализа компаний\n\nУ вас уже есть опыт в инвестициях или это первые шаги?',
            metadata: {
              confidence: 0.9,
              suggestions: ['Создать резервный фонд', 'Изучить ETF', 'Определить цели'],
            },
          }
        ]
      }
    }
  });

  // Создаем AI инсайты
  await prisma.aIInsight.createMany({
    data: [
      {
        userId: demoUser.id,
        type: 'INVESTMENT_SUGGESTION',
        title: 'Рекомендация по диверсификации',
        content: 'Ваш портфель сконцентрирован в российских активах. Рассмотрите добавление международных ETF для снижения рисков.',
        confidence: 0.85,
        priority: 'MEDIUM',
        validUntil: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      },
      {
        userId: demoUser.id,
        type: 'EDUCATIONAL_TIP',
        title: 'Совет дня',
        content: 'Изучите урок "Диверсификация портфеля" - это поможет снизить риски ваших инвестиций.',
        confidence: 0.9,
        priority: 'HIGH',
        validUntil: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
      }
    ]
  });

  // Создаем финансовые цели
  await prisma.financialGoal.createMany({
    data: [
      {
        userId: demoUser.id,
        title: 'Резервный фонд',
        description: 'Накопить 6 месячных расходов на экстренные случаи',
        targetAmount: 300000,
        currentAmount: 150000,
        targetDate: new Date(Date.now() + 180 * 24 * 60 * 60 * 1000), // 6 месяцев
        category: 'EMERGENCY_FUND',
        priority: 'HIGH',
      },
      {
        userId: demoUser.id,
        title: 'Первоначальный взнос за квартиру',
        description: 'Накопить на первоначальный взнос для покупки квартиры',
        targetAmount: 1500000,
        currentAmount: 500000,
        targetDate: new Date(Date.now() + 730 * 24 * 60 * 60 * 1000), // 2 года
        category: 'HOME_PURCHASE',
        priority: 'MEDIUM',
      }
    ]
  });

  // Создаем бюджеты
  await prisma.budget.createMany({
    data: [
      {
        userId: demoUser.id,
        name: 'Продукты питания',
        category: 'FOOD_DINING',
        amount: 20000,
        period: 'MONTHLY',
        startDate: new Date(new Date().getFullYear(), new Date().getMonth(), 1),
        endDate: new Date(new Date().getFullYear(), new Date().getMonth() + 1, 0),
        spent: 15500,
        isActive: true,
      },
      {
        userId: demoUser.id,
        name: 'Развлечения',
        category: 'ENTERTAINMENT',
        amount: 10000,
        period: 'MONTHLY',
        startDate: new Date(new Date().getFullYear(), new Date().getMonth(), 1),
        endDate: new Date(new Date().getFullYear(), new Date().getMonth() + 1, 0),
        spent: 7200,
        isActive: true,
      }
    ]
  });

  // Создаем несколько транзакций
  await prisma.transaction.createMany({
    data: [
      {
        userId: demoUser.id,
        amount: -1200,
        description: 'Покупки в Пятерочке',
        category: 'FOOD_DINING',
        date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
        isRecurring: false,
        aiCategory: 'Продукты',
        aiInsight: 'Регулярная покупка продуктов питания',
      },
      {
        userId: demoUser.id,
        amount: -2500,
        description: 'Кинотеатр и ужин',
        category: 'ENTERTAINMENT',
        date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
        isRecurring: false,
        aiCategory: 'Развлечения',
      },
      {
        userId: demoUser.id,
        amount: 80000,
        description: 'Заработная плата',
        category: 'INCOME',
        date: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
        isRecurring: true,
        aiCategory: 'Доходы',
      }
    ]
  });

  // Добавляем рыночные данные для демо
  await prisma.marketData.createMany({
    data: [
      {
        symbol: 'SBER',
        name: 'ПАО Сбербанк',
        assetType: 'STOCK',
        price: 259.50,
        previousClose: 255.80,
        change: 3.70,
        changePercent: 1.45,
        volume: 1250000,
        marketCap: 5600000000000,
        rsi: 65.2,
        sma20: 252.30,
        sma50: 248.90,
        aiSentiment: 'POSITIVE',
        aiPrediction: 'BUY',
        aiConfidence: 0.75,
      },
      {
        symbol: 'BTC',
        name: 'Bitcoin',
        assetType: 'CRYPTO',
        price: 43250.00,
        previousClose: 42100.00,
        change: 1150.00,
        changePercent: 2.73,
        volume: 28500000000,
        rsi: 58.7,
        sma20: 41800.00,
        sma50: 40200.00,
        aiSentiment: 'POSITIVE',
        aiPrediction: 'HOLD',
        aiConfidence: 0.68,
      },
      {
        symbol: 'YNDX',
        name: 'Яндекс',
        assetType: 'STOCK',
        price: 2450.00,
        previousClose: 2380.00,
        change: 70.00,
        changePercent: 2.94,
        volume: 850000,
        rsi: 72.1,
        sma20: 2380.00,
        sma50: 2320.00,
        aiSentiment: 'VERY_POSITIVE',
        aiPrediction: 'BUY',
        aiConfidence: 0.82,
      }
    ]
  });

  // Добавляем новостные статьи
  await prisma.newsArticle.createMany({
    data: [
      {
        title: 'ЦБ РФ сохранил ключевую ставку на уровне 16%',
        summary: 'Центральный банк России принял решение оставить ключевую ставку без изменений на заседании совета директоров.',
        url: 'https://example.com/news/1',
        source: 'РИА Новости',
        author: 'Финансовый корреспондент',
        sentiment: 'NEUTRAL',
        relevanceScore: 0.9,
        impactedSymbols: ['SBER', 'GAZP', 'LKOH'],
        publishedAt: new Date(Date.now() - 2 * 60 * 60 * 1000),
      },
      {
        title: 'Bitcoin достиг нового локального максимума',
        summary: 'Первая криптовалюта обновила максимум за последние две недели на фоне роста институционального интереса.',
        url: 'https://example.com/news/2',
        source: 'CoinDesk',
        author: 'Крипто-аналитик',
        sentiment: 'POSITIVE',
        relevanceScore: 0.95,
        impactedSymbols: ['BTC', 'ETH'],
        publishedAt: new Date(Date.now() - 6 * 60 * 60 * 1000),
      }
    ]
  });

  console.log('✅ База данных успешно заполнена демо данными!');
  console.log(`👤 Демо пользователь: ${demoUser.email}`);
  console.log('🔑 Пароль: demo123');
  console.log(`📊 Создано достижений: 3`);
  console.log(`💰 Виртуальный портфель: ${demoUser.portfolio.totalValue} руб.`);
  console.log(`🎓 Уровень пользователя: ${demoUser.level}`);
}

main()
  .catch((e) => {
    console.error('❌ Ошибка при заполнении базы данных:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });




