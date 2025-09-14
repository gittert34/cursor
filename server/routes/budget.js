const express = require('express');
const router = express.Router();

// GET /api/budget - Get user budget
router.get('/', async (req, res) => {
  try {
    // Mock budget data for demo
    const budget = {
      totalIncome: 100000,
      totalExpenses: 75000,
      categories: [
        { name: 'Продукты', budgeted: 20000, spent: 18500, percentage: 92.5 },
        { name: 'Транспорт', budgeted: 15000, spent: 14200, percentage: 94.7 },
        { name: 'Развлечения', budgeted: 10000, spent: 8900, percentage: 89.0 },
        { name: 'Коммунальные', budgeted: 12000, spent: 11800, percentage: 98.3 },
        { name: 'Здоровье', budgeted: 8000, spent: 5600, percentage: 70.0 },
      ],
      monthlyGoals: {
        savingsTarget: 25000,
        currentSavings: 24500,
        progressPercentage: 98.0
      },
      insights: [
        'Вы тратите на 7.5% меньше запланированного бюджета',
        'Категория "Здоровье" недоиспользована на 30%',
        'Почти достигли цели по сбережениям на этот месяц!'
      ]
    };

    res.json(budget);
  } catch (error) {
    console.error('Get budget error:', error);
    res.status(500).json({ message: 'Ошибка получения бюджета' });
  }
});

// POST /api/budget/category - Add/update budget category
router.post('/category', async (req, res) => {
  try {
    const { name, amount } = req.body;

    // Mock response
    res.json({ 
      message: 'Категория бюджета обновлена',
      category: { name, amount, id: Date.now() }
    });
  } catch (error) {
    console.error('Update budget category error:', error);
    res.status(500).json({ message: 'Ошибка обновления категории' });
  }
});

// GET /api/budget/transactions - Get recent transactions
router.get('/transactions', async (req, res) => {
  try {
    const transactions = [
      {
        id: 1,
        date: new Date().toISOString(),
        description: 'Покупка продуктов в Пятерочке',
        amount: -2500,
        category: 'Продукты'
      },
      {
        id: 2,
        date: new Date(Date.now() - 86400000).toISOString(),
        description: 'Заправка автомобиля',
        amount: -3200,
        category: 'Транспорт'
      },
      {
        id: 3,
        date: new Date(Date.now() - 172800000).toISOString(),
        description: 'Зарплата',
        amount: 85000,
        category: 'Доходы'
      }
    ];

    res.json(transactions);
  } catch (error) {
    console.error('Get transactions error:', error);
    res.status(500).json({ message: 'Ошибка получения транзакций' });
  }
});

module.exports = router;


