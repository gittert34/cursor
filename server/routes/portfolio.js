const express = require('express');
const { PrismaClient } = require('@prisma/client');
const { asyncHandler, createError } = require('../middleware/errorHandler');
const { MarketService } = require('../services/marketService');
const { AIService } = require('../services/aiService');

const router = express.Router();
const prisma = new PrismaClient();

// @route   GET /api/portfolio
// @desc    Get user's virtual portfolio
// @access  Private
router.get('/', asyncHandler(async (req, res) => {
  const portfolio = await prisma.virtualPortfolio.findUnique({
    where: { userId: req.user.id },
    include: {
      positions: {
        orderBy: { updatedAt: 'desc' }
      },
      trades: {
        orderBy: { executedAt: 'desc' },
        take: 20
      }
    }
  });

  if (!portfolio) {
    // Create default portfolio if doesn't exist
    const newPortfolio = await prisma.virtualPortfolio.create({
      data: {
        userId: req.user.id,
        totalValue: 10000,
        availableCash: 10000,
      },
      include: {
        positions: true,
        trades: true
      }
    });
    return res.json(newPortfolio);
  }

  // Update current prices for positions
  const updatedPositions = await Promise.all(
    portfolio.positions.map(async (position) => {
      try {
        const currentPrice = await MarketService.getCurrentPrice(position.symbol, position.assetType);
        const totalValue = Number(position.quantity) * currentPrice;
        const unrealizedReturn = totalValue - (Number(position.quantity) * Number(position.averagePrice));

        // Update position in database
        await prisma.portfolioPosition.update({
          where: { id: position.id },
          data: {
            currentPrice,
            totalValue,
            unrealizedReturn,
          }
        });

        return {
          ...position,
          currentPrice,
          totalValue,
          unrealizedReturn,
          returnPercentage: ((currentPrice - Number(position.averagePrice)) / Number(position.averagePrice)) * 100
        };
      } catch (error) {
        console.error(`Error updating price for ${position.symbol}:`, error);
        return position;
      }
    })
  );

  // Calculate total portfolio value
  const totalPositionsValue = updatedPositions.reduce((sum, pos) => sum + (pos.totalValue || 0), 0);
  const newTotalValue = Number(portfolio.availableCash) + totalPositionsValue;
  const totalReturn = newTotalValue - 10000; // Starting amount
  const totalReturnPercent = (totalReturn / 10000) * 100;

  // Update portfolio totals
  await prisma.virtualPortfolio.update({
    where: { id: portfolio.id },
    data: {
      totalValue: newTotalValue,
      totalReturn,
      totalReturnPercent,
    }
  });

  res.json({
    ...portfolio,
    positions: updatedPositions,
    totalValue: newTotalValue,
    totalReturn,
    totalReturnPercent,
  });
}));

// @route   POST /api/portfolio/trade
// @desc    Execute a virtual trade
// @access  Private
router.post('/trade', asyncHandler(async (req, res) => {
  const { symbol, type, quantity, assetType = 'STOCK' } = req.body;

  if (!symbol || !type || !quantity || quantity <= 0) {
    throw createError('Некорректные параметры сделки', 400);
  }

  if (!['BUY', 'SELL'].includes(type)) {
    throw createError('Тип сделки должен быть BUY или SELL', 400);
  }

  // Get current market price
  const currentPrice = await MarketService.getCurrentPrice(symbol, assetType);
  
  if (!currentPrice || currentPrice <= 0) {
    throw createError('Не удалось получить текущую цену актива', 400);
  }

  const totalAmount = quantity * currentPrice;

  // Get user's portfolio
  const portfolio = await prisma.virtualPortfolio.findUnique({
    where: { userId: req.user.id },
    include: { positions: true }
  });

  if (!portfolio) {
    throw createError('Портфель не найден', 404);
  }

  // Check if user has enough cash for BUY or enough shares for SELL
  if (type === 'BUY') {
    if (Number(portfolio.availableCash) < totalAmount) {
      throw createError('Недостаточно средств для покупки', 400);
    }
  } else if (type === 'SELL') {
    const existingPosition = portfolio.positions.find(p => p.symbol === symbol);
    if (!existingPosition || Number(existingPosition.quantity) < quantity) {
      throw createError('Недостаточно акций для продажи', 400);
    }
  }

  try {
    // Execute trade in transaction
    const result = await prisma.$transaction(async (tx) => {
      // Create trade record
      const trade = await tx.virtualTrade.create({
        data: {
          portfolioId: portfolio.id,
          symbol,
          type,
          quantity,
          price: currentPrice,
          totalAmount,
          assetType,
        }
      });

      if (type === 'BUY') {
        // Update or create position
        const existingPosition = await tx.portfolioPosition.findUnique({
          where: {
            portfolioId_symbol: {
              portfolioId: portfolio.id,
              symbol,
            }
          }
        });

        if (existingPosition) {
          // Update existing position
          const newQuantity = Number(existingPosition.quantity) + quantity;
          const newAveragePrice = (
            (Number(existingPosition.quantity) * Number(existingPosition.averagePrice)) + 
            (quantity * currentPrice)
          ) / newQuantity;

          await tx.portfolioPosition.update({
            where: { id: existingPosition.id },
            data: {
              quantity: newQuantity,
              averagePrice: newAveragePrice,
              currentPrice,
              totalValue: newQuantity * currentPrice,
            }
          });
        } else {
          // Create new position
          await tx.portfolioPosition.create({
            data: {
              portfolioId: portfolio.id,
              symbol,
              quantity,
              averagePrice: currentPrice,
              currentPrice,
              totalValue: totalAmount,
              assetType,
            }
          });
        }

        // Update portfolio cash
        await tx.virtualPortfolio.update({
          where: { id: portfolio.id },
          data: {
            availableCash: Number(portfolio.availableCash) - totalAmount,
          }
        });
      } else if (type === 'SELL') {
        const existingPosition = await tx.portfolioPosition.findUnique({
          where: {
            portfolioId_symbol: {
              portfolioId: portfolio.id,
              symbol,
            }
          }
        });

        const newQuantity = Number(existingPosition.quantity) - quantity;
        
        if (newQuantity <= 0) {
          // Remove position completely
          await tx.portfolioPosition.delete({
            where: { id: existingPosition.id }
          });
        } else {
          // Update position
          await tx.portfolioPosition.update({
            where: { id: existingPosition.id },
            data: {
              quantity: newQuantity,
              currentPrice,
              totalValue: newQuantity * currentPrice,
            }
          });
        }

        // Update portfolio cash
        await tx.virtualPortfolio.update({
          where: { id: portfolio.id },
          data: {
            availableCash: Number(portfolio.availableCash) + totalAmount,
          }
        });
      }

      return trade;
    });

    // Award XP for trading
    await awardExperience(req.user.id, type === 'BUY' ? 10 : 8);

    res.json({
      trade: result,
      message: `Сделка выполнена: ${type} ${quantity} ${symbol} по цене ${currentPrice}`,
    });

  } catch (error) {
    console.error('Trade execution error:', error);
    throw createError('Ошибка при выполнении сделки', 500);
  }
}));

// @route   GET /api/portfolio/analysis
// @desc    Get AI portfolio analysis
// @access  Private
router.get('/analysis', asyncHandler(async (req, res) => {
  const portfolio = await prisma.virtualPortfolio.findUnique({
    where: { userId: req.user.id },
    include: {
      positions: true,
      trades: {
        orderBy: { executedAt: 'desc' },
        take: 10,
      }
    }
  });

  if (!portfolio) {
    throw createError('Портфель не найден', 404);
  }

  const userProfile = await prisma.financialProfile.findUnique({
    where: { userId: req.user.id },
  });

  try {
    // Get market data for portfolio positions
    const marketData = await Promise.all(
      portfolio.positions.map(async (position) => {
        const data = await MarketService.getDetailedMarketData(position.symbol, position.assetType);
        return { symbol: position.symbol, ...data };
      })
    );

    // Generate AI analysis
    const analysis = await AIService.generatePortfolioAnalysis({
      portfolio,
      userProfile,
      marketData,
    });

    res.json({
      portfolio: {
        totalValue: portfolio.totalValue,
        totalReturn: portfolio.totalReturn,
        totalReturnPercent: portfolio.totalReturnPercent,
        positionsCount: portfolio.positions.length,
        diversification: calculateDiversificationScore(portfolio.positions),
      },
      analysis,
      recommendations: analysis.recommendations || [],
      riskAssessment: analysis.riskAssessment || 'MEDIUM',
    });

  } catch (error) {
    console.error('Portfolio analysis error:', error);
    res.json({
      portfolio: {
        totalValue: portfolio.totalValue,
        totalReturn: portfolio.totalReturn,
        totalReturnPercent: portfolio.totalReturnPercent,
      },
      analysis: {
        summary: 'Анализ портфеля временно недоступен',
        recommendations: ['Продолжайте обучение и практику торговли'],
      },
      error: 'Ошибка при генерации анализа',
    });
  }
}));

// @route   GET /api/portfolio/performance
// @desc    Get portfolio performance metrics
// @access  Private
router.get('/performance', asyncHandler(async (req, res) => {
  const { period = '1M' } = req.query;

  const portfolio = await prisma.virtualPortfolio.findUnique({
    where: { userId: req.user.id },
    include: {
      trades: {
        orderBy: { executedAt: 'asc' }
      }
    }
  });

  if (!portfolio) {
    throw createError('Портфель не найден', 404);
  }

  // Calculate performance metrics
  const performance = calculatePerformanceMetrics(portfolio.trades, period);

  res.json({
    period,
    metrics: {
      totalReturn: portfolio.totalReturn,
      totalReturnPercent: portfolio.totalReturnPercent,
      totalTrades: portfolio.trades.length,
      profitableTrades: performance.profitableTrades,
      winRate: performance.winRate,
      avgTradeReturn: performance.avgTradeReturn,
      maxDrawdown: performance.maxDrawdown,
      sharpeRatio: performance.sharpeRatio,
    },
    chartData: performance.chartData,
  });
}));

// @route   POST /api/portfolio/reset
// @desc    Reset virtual portfolio to initial state
// @access  Private
router.post('/reset', asyncHandler(async (req, res) => {
  await prisma.$transaction(async (tx) => {
    // Delete all positions and trades
    await tx.portfolioPosition.deleteMany({
      where: { portfolio: { userId: req.user.id } }
    });
    
    await tx.virtualTrade.deleteMany({
      where: { portfolio: { userId: req.user.id } }
    });

    // Reset portfolio values
    await tx.virtualPortfolio.update({
      where: { userId: req.user.id },
      data: {
        totalValue: 10000,
        availableCash: 10000,
        totalReturn: 0,
        totalReturnPercent: 0,
      }
    });
  });

  res.json({
    message: 'Портфель сброшен к начальному состоянию',
    newBalance: 10000,
  });
}));

// Helper functions
function calculateDiversificationScore(positions) {
  if (positions.length === 0) return 0;
  if (positions.length === 1) return 20;
  
  // Simple diversification score based on number of positions and asset types
  const assetTypes = new Set(positions.map(p => p.assetType));
  const baseScore = Math.min(positions.length * 10, 60);
  const diversityBonus = assetTypes.size * 10;
  
  return Math.min(baseScore + diversityBonus, 100);
}

function calculatePerformanceMetrics(trades, period) {
  // Simplified performance calculation
  const profitableTrades = trades.filter(trade => {
    // This is simplified - in reality would need to match buy/sell pairs
    return trade.type === 'SELL';
  }).length;

  const winRate = trades.length > 0 ? (profitableTrades / trades.length) * 100 : 0;

  // Generate sample chart data (in real app, this would be calculated from historical data)
  const chartData = generateSampleChartData(period);

  return {
    profitableTrades,
    winRate: winRate.toFixed(2),
    avgTradeReturn: 0, // Would be calculated from actual P&L
    maxDrawdown: 0,
    sharpeRatio: 0,
    chartData,
  };
}

function generateSampleChartData(period) {
  const days = period === '1W' ? 7 : period === '1M' ? 30 : 90;
  const data = [];
  let value = 10000;

  for (let i = 0; i < days; i++) {
    const date = new Date();
    date.setDate(date.getDate() - (days - i));
    
    // Random walk for demo
    value += (Math.random() - 0.5) * 200;
    
    data.push({
      date: date.toISOString().split('T')[0],
      value: Math.round(value),
      return: ((value - 10000) / 10000) * 100,
    });
  }

  return data;
}

async function awardExperience(userId, xpAmount) {
  try {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { experience: true, level: true },
    });

    const newExperience = user.experience + xpAmount;
    const newLevel = Math.floor(newExperience / 100) + 1;
    
    const updateData = { experience: newExperience };
    if (newLevel > user.level) {
      updateData.level = newLevel;
    }

    await prisma.user.update({
      where: { id: userId },
      data: updateData,
    });
  } catch (error) {
    console.error('Error awarding experience:', error);
  }
}

module.exports = router;




