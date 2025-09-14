const express = require('express');
const router = express.Router();

// GET /api/analytics/overview - Get analytics overview
router.get('/overview', async (req, res) => {
  try {
    const overview = {
      financialHealth: {
        score: 78,
        trend: 'improving',
        factors: [
          { name: 'Коэффициент сбережений', score: 85, weight: 0.3 },
          { name: 'Соотношение долга к доходу', score: 72, weight: 0.25 },
          { name: 'Экстренный фонд', score: 65, weight: 0.2 },
          { name: 'Инвестиционная диверсификация', score: 90, weight: 0.25 }
        ]
      },
      spendingPatterns: {
        monthlyAverage: 75000,
        topCategories: [
          { category: 'Продукты', amount: 20000, percentage: 26.7 },
          { category: 'Жилье', amount: 25000, percentage: 33.3 },
          { category: 'Транспорт', amount: 15000, percentage: 20.0 },
          { category: 'Развлечения', amount: 8000, percentage: 10.7 }
        ],
        trends: {
          thisMonth: 72000,
          lastMonth: 78000,
          changePercentage: -7.7
        }
      },
      savingsAnalysis: {
        currentRate: 25.0,
        targetRate: 30.0,
        monthlyTrend: [
          { month: 'Янв', amount: 20000, rate: 22.0 },
          { month: 'Фев', amount: 22000, rate: 24.0 },
          { month: 'Мар', amount: 25000, rate: 25.0 },
          { month: 'Апр', amount: 23000, rate: 23.5 },
          { month: 'Май', amount: 27000, rate: 26.5 },
          { month: 'Июн', amount: 25000, rate: 25.0 }
        ]
      },
      recommendations: [
        {
          type: 'savings',
          priority: 'high',
          title: 'Увеличьте экстренный фонд',
          description: 'У вас есть 2.5 месячных расхода в экстренном фонде. Рекомендуется иметь 3-6 месяцев.',
          action: 'Добавляйте 5000₽ ежемесячно в экстренный фонд'
        },
        {
          type: 'spending',
          priority: 'medium',
          title: 'Оптимизируйте расходы на развлечения',
          description: 'Ваши траты на развлечения выросли на 15% за последние 3 месяца.',
          action: 'Установите лимит 8000₽ в месяц на развлечения'
        },
        {
          type: 'investment',
          priority: 'medium',
          title: 'Рассмотрите инвестиции в облигации',
          description: 'Ваш портфель на 80% состоит из акций. Добавление облигаций снизит риски.',
          action: 'Перебалансируйте портфель: 70% акции, 30% облигации'
        }
      ]
    };

    res.json(overview);
  } catch (error) {
    console.error('Get analytics overview error:', error);
    res.status(500).json({ message: 'Ошибка получения аналитики' });
  }
});

// GET /api/analytics/spending - Get spending analysis
router.get('/spending', async (req, res) => {
  try {
    const { period = '6months' } = req.query;

    const spendingData = {
      period,
      totalSpent: 450000,
      averageMonthly: 75000,
      categoryBreakdown: [
        { category: 'Жилье', amount: 150000, percentage: 33.3 },
        { category: 'Продукты', amount: 120000, percentage: 26.7 },
        { category: 'Транспорт', amount: 90000, percentage: 20.0 },
        { category: 'Развлечения', amount: 48000, percentage: 10.7 },
        { category: 'Здоровье', amount: 24000, percentage: 5.3 },
        { category: 'Прочее', amount: 18000, percentage: 4.0 }
      ],
      monthlyTrend: [
        { month: 'Янв', amount: 78000 },
        { month: 'Фев', amount: 72000 },
        { month: 'Мар', amount: 80000 },
        { month: 'Апр', amount: 74000 },
        { month: 'Май', amount: 71000 },
        { month: 'Июн', amount: 75000 }
      ],
      insights: [
        'Ваши расходы снизились на 8% по сравнению с прошлым кварталом',
        'Самая экономная категория: Здоровье (-25% за полгода)',
        'Увеличились расходы на: Развлечения (+15%)',
        'Стабильные расходы: Жилье, Продукты'
      ]
    };

    res.json(spendingData);
  } catch (error) {
    console.error('Get spending analysis error:', error);
    res.status(500).json({ message: 'Ошибка анализа расходов' });
  }
});

// GET /api/analytics/income - Get income analysis
router.get('/income', async (req, res) => {
  try {
    const incomeData = {
      totalIncome: 600000,
      averageMonthly: 100000,
      sources: [
        { source: 'Основная работа', amount: 510000, percentage: 85.0 },
        { source: 'Фриланс', amount: 60000, percentage: 10.0 },
        { source: 'Инвестиции', amount: 24000, percentage: 4.0 },
        { source: 'Прочее', amount: 6000, percentage: 1.0 }
      ],
      monthlyTrend: [
        { month: 'Янв', amount: 95000 },
        { month: 'Фев', amount: 100000 },
        { month: 'Мар', amount: 105000 },
        { month: 'Апр', amount: 98000 },
        { month: 'Май', amount: 102000 },
        { month: 'Июн', amount: 100000 }
      ],
      growth: {
        yearly: 8.5,
        quarterly: 2.3,
        trend: 'stable'
      }
    };

    res.json(incomeData);
  } catch (error) {
    console.error('Get income analysis error:', error);
    res.status(500).json({ message: 'Ошибка анализа доходов' });
  }
});

module.exports = router;


