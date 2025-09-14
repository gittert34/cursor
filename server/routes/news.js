const express = require('express');
const router = express.Router();

// GET /api/news - Get financial news
router.get('/', async (req, res) => {
  try {
    const { category = 'all', limit = 10 } = req.query;

    const news = [
      {
        id: 1,
        title: 'ЦБ РФ поднял ключевую ставку до 21%',
        summary: 'Банк России повысил ключевую ставку на 200 базисных пунктов до 21% годовых для борьбы с инфляцией.',
        content: 'Центральный банк России принял решение о повышении ключевой ставки до рекордного уровня...',
        category: 'monetary_policy',
        source: 'РБК',
        publishedAt: new Date(Date.now() - 3600000).toISOString(),
        url: 'https://example.com/news/1',
        sentiment: 'NEGATIVE',
        relevanceScore: 95,
        impactedSymbols: ['SBER', 'VTB', 'MOEX'],
        aiSummary: 'Повышение ставки негативно для акций банков и фондового рынка в целом, но может поддержать рубль.',
        tags: ['ключевая ставка', 'ЦБ РФ', 'инфляция']
      },
      {
        id: 2,
        title: 'Сбербанк показал рекордную прибыль за квартал',
        summary: 'Чистая прибыль Сбербанка в третьем квартале выросла на 15% до 450 млрд рублей.',
        content: 'Крупнейший банк России Сбербанк опубликовал финансовые результаты...',
        category: 'earnings',
        source: 'Ведомости',
        publishedAt: new Date(Date.now() - 7200000).toISOString(),
        url: 'https://example.com/news/2',
        sentiment: 'POSITIVE',
        relevanceScore: 88,
        impactedSymbols: ['SBER'],
        aiSummary: 'Сильные финансовые результаты поддерживают инвестиционную привлекательность акций Сбербанка.',
        tags: ['Сбербанк', 'прибыль', 'квартальные результаты']
      },
      {
        id: 3,
        title: 'Bitcoin достиг новой исторической отметки',
        summary: 'Цена Bitcoin превысила $95,000, обновив исторический максимум на фоне институционального спроса.',
        content: 'Первая криптовалюта мира продолжает рост, поддерживаемый...',
        category: 'crypto',
        source: 'CoinDesk',
        publishedAt: new Date(Date.now() - 10800000).toISOString(),
        url: 'https://example.com/news/3',
        sentiment: 'POSITIVE',
        relevanceScore: 82,
        impactedSymbols: ['BTC', 'ETH'],
        aiSummary: 'Рост Bitcoin может привлечь больше институциональных инвесторов в криптовалютный рынок.',
        tags: ['Bitcoin', 'ATH', 'криптовалюты']
      },
      {
        id: 4,
        title: 'Яндекс запускает новый финтех продукт',
        summary: 'Яндекс.Банк представил инновационную платформу для малого бизнеса с ИИ-аналитикой.',
        content: 'Технологический гигант Яндекс расширяет свое присутствие в финансовом секторе...',
        category: 'fintech',
        source: 'TechCrunch',
        publishedAt: new Date(Date.now() - 14400000).toISOString(),
        url: 'https://example.com/news/4',
        sentiment: 'POSITIVE',
        relevanceScore: 75,
        impactedSymbols: ['YNDX'],
        aiSummary: 'Новый продукт может увеличить долю Яндекса на рынке финансовых услуг.',
        tags: ['Яндекс', 'финтех', 'ИИ', 'малый бизнес']
      },
      {
        id: 5,
        title: 'Нефть Brent упала ниже $70 за баррель',
        summary: 'Цены на нефть снижаются на фоне опасений замедления экономического роста в Китае.',
        content: 'Цены на нефть марки Brent опустились ниже психологически важной отметки...',
        category: 'commodities',
        source: 'Bloomberg',
        publishedAt: new Date(Date.now() - 18000000).toISOString(),
        url: 'https://example.com/news/5',
        sentiment: 'NEGATIVE',
        relevanceScore: 70,
        impactedSymbols: ['LKOH', 'ROSN', 'TATN'],
        aiSummary: 'Падение цен на нефть негативно для российских нефтяных компаний.',
        tags: ['нефть', 'Brent', 'Китай', 'экономика']
      }
    ];

    // Filter by category if specified
    let filteredNews = news;
    if (category !== 'all') {
      filteredNews = news.filter(article => article.category === category);
    }

    // Limit results
    const limitedNews = filteredNews.slice(0, parseInt(limit));

    res.json({
      news: limitedNews,
      total: filteredNews.length,
      categories: [
        { id: 'all', name: 'Все новости', count: news.length },
        { id: 'monetary_policy', name: 'Денежная политика', count: 1 },
        { id: 'earnings', name: 'Отчетность', count: 1 },
        { id: 'crypto', name: 'Криптовалюты', count: 1 },
        { id: 'fintech', name: 'Финтех', count: 1 },
        { id: 'commodities', name: 'Сырье', count: 1 }
      ]
    });
  } catch (error) {
    console.error('Get news error:', error);
    res.status(500).json({ message: 'Ошибка получения новостей' });
  }
});

// GET /api/news/summary - Get AI-generated daily summary
router.get('/summary', async (req, res) => {
  try {
    const summary = {
      date: new Date().toISOString().split('T')[0],
      marketSentiment: 'MIXED',
      keyEvents: [
        'ЦБ РФ повысил ключевую ставку до 21%',
        'Сбербанк показал рекордную квартальную прибыль',
        'Bitcoin обновил исторический максимум'
      ],
      marketImpact: {
        stocks: 'Смешанная динамика. Банковский сектор под давлением из-за высоких ставок.',
        bonds: 'Рост доходности на фоне ужесточения денежно-кредитной политики.',
        currencies: 'Рубль может укрепиться благодаря высоким ставкам.',
        crypto: 'Продолжение роста Bitcoin привлекает внимание инвесторов.'
      },
      aiInsights: [
        'Высокие процентные ставки делают депозиты более привлекательными по сравнению с акциями',
        'Рекордная прибыль банков свидетельствует о здоровье финансового сектора',
        'Рост криптовалют может указывать на поиск альтернативных активов'
      ],
      recommendations: [
        'Рассмотрите увеличение доли облигаций в портфеле',
        'Будьте осторожны с акциями, чувствительными к процентным ставкам',
        'Следите за динамикой рубля для валютных инвестиций'
      ]
    };

    res.json(summary);
  } catch (error) {
    console.error('Get news summary error:', error);
    res.status(500).json({ message: 'Ошибка получения сводки новостей' });
  }
});

// GET /api/news/:id - Get specific news article
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    // Mock detailed article
    const article = {
      id: parseInt(id),
      title: 'ЦБ РФ поднял ключевую ставку до 21%',
      summary: 'Банк России повысил ключевую ставку на 200 базисных пунктов до 21% годовых для борьбы с инфляцией.',
      content: `
        <p>Центральный банк России принял решение о повышении ключевой ставки до рекордного уровня в 21% годовых. Это решение было принято на заседании Совета директоров ЦБ РФ.</p>
        
        <h3>Причины повышения ставки</h3>
        <p>Основной причиной такого решения стал высокий уровень инфляции, который превышает целевые показатели центрального банка. Инфляционные ожидания остаются повышенными, что требует более жестких мер денежно-кредитной политики.</p>
        
        <h3>Влияние на экономику</h3>
        <p>Повышение ключевой ставки повлияет на различные сегменты экономики:</p>
        <ul>
          <li>Кредитование станет дороже для физических и юридических лиц</li>
          <li>Депозиты станут более привлекательными для населения</li>
          <li>Возможно замедление экономического роста</li>
          <li>Рубль может укрепиться</li>
        </ul>
        
        <h3>Прогнозы экспертов</h3>
        <p>Аналитики ожидают, что высокие ставки будут сохраняться в течение нескольких кварталов, пока инфляция не снизится до целевых значений.</p>
      `,
      category: 'monetary_policy',
      source: 'РБК',
      author: 'Экономическая редакция',
      publishedAt: new Date(Date.now() - 3600000).toISOString(),
      updatedAt: new Date(Date.now() - 3600000).toISOString(),
      url: 'https://example.com/news/1',
      sentiment: 'NEGATIVE',
      relevanceScore: 95,
      impactedSymbols: ['SBER', 'VTB', 'MOEX'],
      tags: ['ключевая ставка', 'ЦБ РФ', 'инфляция'],
      relatedArticles: [2, 5],
      socialMetrics: {
        views: 15420,
        shares: 312,
        comments: 89
      }
    };

    res.json(article);
  } catch (error) {
    console.error('Get news article error:', error);
    res.status(500).json({ message: 'Ошибка получения статьи' });
  }
});

module.exports = router;


