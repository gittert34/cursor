const express = require('express');
const { PrismaClient } = require('@prisma/client');
const { asyncHandler, createError } = require('../middleware/errorHandler');
const { AIService } = require('../services/aiService');
const { MarketService } = require('../services/marketService');

const router = express.Router();
const prisma = new PrismaClient();

// @route   GET /api/chat/sessions
// @desc    Get user's chat sessions
// @access  Private
router.get('/sessions', asyncHandler(async (req, res) => {
  const sessions = await prisma.chatSession.findMany({
    where: { userId: req.user.id },
    include: {
      messages: {
        take: 1,
        orderBy: { createdAt: 'desc' },
        select: {
          content: true,
          createdAt: true,
        }
      }
    },
    orderBy: { updatedAt: 'desc' },
  });

  res.json(sessions);
}));

// @route   POST /api/chat/sessions
// @desc    Create new chat session
// @access  Private
router.post('/sessions', asyncHandler(async (req, res) => {
  const { title } = req.body;

  const session = await prisma.chatSession.create({
    data: {
      userId: req.user.id,
      title: title || 'Новый чат',
    }
  });

  res.status(201).json(session);
}));

// @route   GET /api/chat/sessions/:sessionId/messages
// @desc    Get messages from a chat session
// @access  Private
router.get('/sessions/:sessionId/messages', asyncHandler(async (req, res) => {
  const { sessionId } = req.params;
  const { page = 1, limit = 50 } = req.query;

  // Verify session belongs to user
  const session = await prisma.chatSession.findFirst({
    where: {
      id: sessionId,
      userId: req.user.id,
    }
  });

  if (!session) {
    throw createError('Сессия чата не найдена', 404);
  }

  const messages = await prisma.chatMessage.findMany({
    where: { sessionId },
    orderBy: { createdAt: 'asc' },
    skip: (page - 1) * limit,
    take: parseInt(limit),
  });

  res.json(messages);
}));

// @route   POST /api/chat/sessions/:sessionId/messages
// @desc    Send message and get AI response
// @access  Private
router.post('/sessions/:sessionId/messages', asyncHandler(async (req, res) => {
  const { sessionId } = req.params;
  const { content, context = {} } = req.body;

  if (!content || content.trim().length === 0) {
    throw createError('Сообщение не может быть пустым', 400);
  }

  // Verify session belongs to user
  const session = await prisma.chatSession.findFirst({
    where: {
      id: sessionId,
      userId: req.user.id,
    }
  });

  if (!session) {
    throw createError('Сессия чата не найдена', 404);
  }

  // Get user's financial context
  const userContext = await getUserFinancialContext(req.user.id);

  // Save user message
  const userMessage = await prisma.chatMessage.create({
    data: {
      sessionId,
      role: 'USER',
      content: content.trim(),
      metadata: context,
    }
  });

  try {
    // Get previous messages for context
    const previousMessages = await prisma.chatMessage.findMany({
      where: { sessionId },
      orderBy: { createdAt: 'asc' },
      take: 10, // Last 10 messages for context
    });

    // Generate AI response
    const aiResponse = await AIService.generateFinancialAdvice({
      userMessage: content,
      userContext,
      previousMessages: previousMessages.map(msg => ({
        role: msg.role.toLowerCase(),
        content: msg.content,
      })),
      context,
    });

    // Save AI response
    const assistantMessage = await prisma.chatMessage.create({
      data: {
        sessionId,
        role: 'ASSISTANT',
        content: aiResponse.content,
        metadata: {
          confidence: aiResponse.confidence,
          suggestions: aiResponse.suggestions,
          actionItems: aiResponse.actionItems,
        },
      }
    });

    // Update session title if it's the first message
    if (previousMessages.length === 0) {
      const title = await AIService.generateChatTitle(content);
      await prisma.chatSession.update({
        where: { id: sessionId },
        data: { 
          title: title || content.substring(0, 50) + '...',
          updatedAt: new Date(),
        },
      });
    }

    // Award XP for using AI assistant
    await awardExperience(req.user.id, 5);

    res.json({
      userMessage,
      assistantMessage,
      suggestions: aiResponse.suggestions,
      actionItems: aiResponse.actionItems,
    });

  } catch (error) {
    console.error('AI Service Error:', error);
    
    // Save error message
    const errorMessage = await prisma.chatMessage.create({
      data: {
        sessionId,
        role: 'ASSISTANT',
        content: 'Извините, произошла ошибка при обработке вашего запроса. Попробуйте позже.',
        metadata: { error: true },
      }
    });

    res.json({
      userMessage,
      assistantMessage: errorMessage,
      error: 'Временные проблемы с AI сервисом',
    });
  }
}));

// @route   DELETE /api/chat/sessions/:sessionId
// @desc    Delete chat session
// @access  Private
router.delete('/sessions/:sessionId', asyncHandler(async (req, res) => {
  const { sessionId } = req.params;

  // Verify session belongs to user
  const session = await prisma.chatSession.findFirst({
    where: {
      id: sessionId,
      userId: req.user.id,
    }
  });

  if (!session) {
    throw createError('Сессия чата не найдена', 404);
  }

  await prisma.chatSession.delete({
    where: { id: sessionId },
  });

  res.json({ message: 'Сессия чата удалена' });
}));

// @route   POST /api/chat/quick-question
// @desc    Quick AI question without creating session
// @access  Private
router.post('/quick-question', asyncHandler(async (req, res) => {
  const { question, context = {} } = req.body;

  if (!question || question.trim().length === 0) {
    throw createError('Вопрос не может быть пустым', 400);
  }

  try {
    const userContext = await getUserFinancialContext(req.user.id);
    
    const aiResponse = await AIService.generateQuickAnswer({
      question: question.trim(),
      userContext,
      context,
    });

    // Award XP for using AI assistant
    await awardExperience(req.user.id, 2);

    res.json({
      answer: aiResponse.content,
      confidence: aiResponse.confidence,
      suggestions: aiResponse.suggestions,
    });

  } catch (error) {
    console.error('AI Quick Question Error:', error);
    throw createError('Ошибка при обработке вопроса', 500);
  }
}));

// Helper functions
async function getUserFinancialContext(userId) {
  const [user, profile, portfolio, recentTransactions, budgets, goals] = await Promise.all([
    prisma.user.findUnique({
      where: { id: userId },
      select: {
        firstName: true,
        level: true,
        experience: true,
        riskTolerance: true,
        currency: true,
      }
    }),
    prisma.financialProfile.findUnique({
      where: { userId },
    }),
    prisma.virtualPortfolio.findUnique({
      where: { userId },
      include: {
        positions: true,
      }
    }),
    prisma.transaction.findMany({
      where: { userId },
      orderBy: { date: 'desc' },
      take: 20,
    }),
    prisma.budget.findMany({
      where: { 
        userId,
        isActive: true,
      }
    }),
    prisma.financialGoal.findMany({
      where: { 
        userId,
        isCompleted: false,
      }
    }),
  ]);

  return {
    user,
    profile,
    portfolio,
    recentTransactions,
    budgets,
    goals,
  };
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

    // Check for level up achievements
    if (newLevel > user.level) {
      await checkLevelUpAchievements(userId, newLevel);
    }
  } catch (error) {
    console.error('Error awarding experience:', error);
  }
}

async function checkLevelUpAchievements(userId, newLevel) {
  const milestones = [5, 10, 20, 30, 50, 100];
  
  for (const milestone of milestones) {
    if (newLevel >= milestone) {
      await prisma.achievement.upsert({
        where: {
          userId_achievementId: {
            userId,
            achievementId: `level_${milestone}`,
          }
        },
        update: {},
        create: {
          userId,
          achievementId: `level_${milestone}`,
          title: `Уровень ${milestone}`,
          description: `Достигнут уровень ${milestone}`,
          category: 'MILESTONE',
          xpReward: milestone * 10,
        },
      });
    }
  }
}

module.exports = router;



