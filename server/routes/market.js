const express = require('express');
const { PrismaClient } = require('@prisma/client');
const { asyncHandler, createError } = require('../middleware/errorHandler');
const { MarketService } = require('../services/marketService');
const { AIService } = require('../services/aiService');

const router = express.Router();
const prisma = new PrismaClient();

// @route   GET /api/market/overview
// @desc    Get market overview with top movers
// @access  Private
router.get('/overview', asyncHandler(async (req, res) => {
  const { assetType = 'STOCK' } = req.query;

  try {
    const [topMovers, marketNews] = await Promise.all([
      MarketService.getTopMovers(assetType),
      MarketService.getMarketNews(5),
    ]);

    // Get user's watchlist if exists
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      select: { id: true }
    });

    res.json({
      assetType,
      topMovers,
      news: marketNews,
      lastUpdated: new Date(),
    });
  } catch (error) {
    console.error('Market overview error:', error);
    throw createError('Ошибка при загрузке обзора рынка', 500);
  }
}));

// @route   GET /api/market/search
// @desc    Search for assets
// @access  Private
router.get('/search', asyncHandler(async (req, res) => {
  const { q: query, assetType = 'STOCK', limit = 10 } = req.query;

  if (!query || query.trim().length < 2) {
    return res.json([]);
  }

  try {
    const results = await MarketService.searchAssets(query.trim(), assetType);
    res.json(results.slice(0, parseInt(limit)));
  } catch (error) {
    console.error('Asset search error:', error);
    res.json([]);
  }
}));

// @route   GET /api/market/quote/:symbol
// @desc    Get detailed quote for specific asset
// @access  Private
router.get('/quote/:symbol', asyncHandler(async (req, res) => {
  const { symbol } = req.params;
  const { assetType = 'STOCK' } = req.query;

  try {
    const marketData = await MarketService.getDetailedMarketData(symbol, assetType);
    
    if (!marketData) {
      throw createError('Актив не найден', 404);
    }

    // Get historical data for chart
    const historicalData = await MarketService.getHistoricalData(symbol, '1M', assetType);

    res.json({
      ...marketData,
      historical: historicalData.slice(-30), // Last 30 days
    });
  } catch (error) {
    console.error(`Quote error for ${symbol}:`, error);
    throw createError('Ошибка при загрузке котировки', 500);
  }
}));

// @route   GET /api/market/analysis/:symbol
// @desc    Get AI market analysis for specific asset
// @access  Private
router.get('/analysis/:symbol', asyncHandler(async (req, res) => {
  const { symbol } = req.params;
  const { assetType = 'STOCK' } = req.query;

  try {
    const [marketData, historicalData, relatedNews] = await Promise.all([
      MarketService.getDetailedMarketData(symbol, assetType),
      MarketService.getHistoricalData(symbol, '3M', assetType),
      MarketService.getMarketNews(10),
    ]);

    if (!marketData) {
      throw createError('Актив не найден', 404);
    }

    // Get user's financial profile for personalized analysis
    const userProfile = await prisma.financialProfile.findUnique({
      where: { userId: req.user.id },
    });

    const portfolio = await prisma.virtualPortfolio.findUnique({
      where: { userId: req.user.id },
      include: { positions: true },
    });

    // Generate AI analysis
    const aiAnalysis = await AIService.generateInvestmentAdvice({
      symbol,
      marketData,
      userProfile,
      portfolio,
      historicalData,
      news: relatedNews.filter(news => 
        news.impactedSymbols?.includes(symbol)
      ),
    });

    res.json({
      symbol,
      assetType,
      currentPrice: marketData.price,
      analysis: aiAnalysis,
      technicalIndicators: {
        rsi: marketData.rsi,
        sma20: marketData.sma20,
        sma50: marketData.sma50,
        trend: marketData.price > marketData.sma20 ? 'BULLISH' : 'BEARISH',
      },
      priceTargets: {
        support: marketData.price * 0.95,
        resistance: marketData.price * 1.05,
        target: aiAnalysis.targetPrice || marketData.price * 1.1,
      },
      lastUpdated: new Date(),
    });

  } catch (error) {
    console.error(`Analysis error for ${symbol}:`, error);
    
    // Return basic analysis on AI error
    const marketData = await MarketService.getDetailedMarketData(symbol, assetType);
    
    res.json({
      symbol,
      assetType,
      currentPrice: marketData?.price || 0,
      analysis: {
        recommendation: 'HOLD',
        confidence: 0.5,
        reasoning: 'Анализ временно недоступен',
        riskLevel: 'MEDIUM',
      },
      error: 'Ошибка при генерации AI анализа',
    });
  }
}));

// @route   GET /api/market/chart/:symbol
// @desc    Get chart data for asset
// @access  Private
router.get('/chart/:symbol', asyncHandler(async (req, res) => {
  const { symbol } = req.params;
  const { period = '1M', assetType = 'STOCK' } = req.query;

  const validPeriods = ['1W', '1M', '3M', '1Y'];
  if (!validPeriods.includes(period)) {
    throw createError('Некорректный период. Доступны: 1W, 1M, 3M, 1Y', 400);
  }

  try {
    const chartData = await MarketService.getHistoricalData(symbol, period, assetType);
    
    if (!chartData || chartData.length === 0) {
      throw createError('Данные для графика не найдены', 404);
    }

    // Calculate additional chart metrics
    const prices = chartData.map(d => d.close);
    const minPrice = Math.min(...prices);
    const maxPrice = Math.max(...prices);
    const firstPrice = prices[0];
    const lastPrice = prices[prices.length - 1];
    const totalReturn = ((lastPrice - firstPrice) / firstPrice) * 100;

    res.json({
      symbol,
      period,
      data: chartData,
      stats: {
        minPrice,
        maxPrice,
        totalReturn: totalReturn.toFixed(2),
        volatility: calculateVolatility(prices),
        dataPoints: chartData.length,
      },
    });

  } catch (error) {
    console.error(`Chart error for ${symbol}:`, error);
    throw createError('Ошибка при загрузке данных графика', 500);
  }
}));

// @route   GET /api/market/news
// @desc    Get market news
// @access  Private
router.get('/news', asyncHandler(async (req, res) => {
  const { limit = 20, category, symbol } = req.query;

  try {
    let news = await MarketService.getMarketNews(parseInt(limit));

    // Filter by symbol if specified
    if (symbol) {
      news = news.filter(article => 
        article.impactedSymbols?.includes(symbol.toUpperCase())
      );
    }

    res.json({
      news,
      total: news.length,
      lastUpdated: new Date(),
    });

  } catch (error) {
    console.error('News error:', error);
    res.json({
      news: [],
      total: 0,
      error: 'Ошибка при загрузке новостей',
    });
  }
}));

// @route   POST /api/market/alerts
// @desc    Create price alert
// @access  Private
router.post('/alerts', asyncHandler(async (req, res) => {
  const { symbol, assetType = 'STOCK', alertType, targetPrice, condition } = req.body;

  if (!symbol || !alertType || !targetPrice) {
    throw createError('Символ, тип алерта и целевая цена обязательны', 400);
  }

  const validAlertTypes = ['PRICE_ABOVE', 'PRICE_BELOW', 'CHANGE_PERCENT'];
  if (!validAlertTypes.includes(alertType)) {
    throw createError('Некорректный тип алерта', 400);
  }

  // In a real app, you would save this to database and check periodically
  // For demo, just return success
  res.json({
    message: 'Алерт создан успешно',
    alert: {
      id: 'demo_alert_' + Date.now(),
      symbol,
      assetType,
      alertType,
      targetPrice,
      condition,
      isActive: true,
      createdAt: new Date(),
    },
  });
}));

// @route   GET /api/market/sentiment
// @desc    Get market sentiment analysis
// @access  Private
router.get('/sentiment', asyncHandler(async (req, res) => {
  const { assetType = 'STOCK' } = req.query;

  try {
    const [marketData, news] = await Promise.all([
      MarketService.getTopMovers(assetType),
      MarketService.getMarketNews(20),
    ]);

    // Generate sentiment analysis using AI
    const sentimentAnalysis = await AIService.analyzeMarketSentiment(marketData, news);

    res.json({
      assetType,
      sentiment: sentimentAnalysis.sentiment,
      confidence: sentimentAnalysis.confidence,
      keyFactors: sentimentAnalysis.keyFactors,
      analysis: sentimentAnalysis.analysis,
      recommendations: sentimentAnalysis.recommendations,
      lastUpdated: new Date(),
    });

  } catch (error) {
    console.error('Sentiment analysis error:', error);
    res.json({
      assetType,
      sentiment: 'NEUTRAL',
      confidence: 0.5,
      analysis: 'Анализ настроений временно недоступен',
      error: 'Ошибка при анализе настроений рынка',
    });
  }
}));

// Helper functions
function calculateVolatility(prices) {
  if (prices.length < 2) return 0;
  
  const returns = [];
  for (let i = 1; i < prices.length; i++) {
    returns.push((prices[i] - prices[i - 1]) / prices[i - 1]);
  }
  
  const mean = returns.reduce((sum, ret) => sum + ret, 0) / returns.length;
  const variance = returns.reduce((sum, ret) => sum + Math.pow(ret - mean, 2), 0) / returns.length;
  
  return Math.sqrt(variance) * Math.sqrt(252) * 100; // Annualized volatility in %
}

module.exports = router;




