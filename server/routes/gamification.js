const express = require('express');
const { PrismaClient } = require('@prisma/client');
const { asyncHandler, createError } = require('../middleware/errorHandler');
const { GamificationService } = require('../services/gamificationService');

const router = express.Router();
const prisma = new PrismaClient();

// @route   GET /api/gamification/progress
// @desc    Get user's gamification progress
// @access  Private
router.get('/progress', asyncHandler(async (req, res) => {
  const progress = await GamificationService.getUserProgress(req.user.id);
  
  if (!progress) {
    throw createError('Не удалось получить прогресс пользователя', 500);
  }

  res.json(progress);
}));

// @route   GET /api/gamification/achievements
// @desc    Get user's achievements
// @access  Private
router.get('/achievements', asyncHandler(async (req, res) => {
  const achievements = await prisma.achievement.findMany({
    where: { userId: req.user.id },
    orderBy: { unlockedAt: 'desc' },
  });

  const allAchievements = Object.values(GamificationService.ACHIEVEMENTS_DEFINITIONS);
  const userStats = await GamificationService.getUserStats(req.user.id);

  const achievementsWithProgress = allAchievements.map(achievement => {
    const unlocked = achievements.find(a => a.achievementId === achievement.id);
    const progress = GamificationService.checkAchievementCondition(
      achievement.condition, 
      userStats
    );

    return {
      ...achievement,
      isUnlocked: !!unlocked,
      unlockedAt: unlocked?.unlockedAt,
      progress: progress ? 100 : Math.min(
        (userStats[achievement.condition.type] / achievement.condition.value) * 100,
        99
      ),
    };
  });

  res.json({
    achievements: achievementsWithProgress,
    unlockedCount: achievements.length,
    totalCount: allAchievements.length,
    categories: ['LEARNING', 'INVESTING', 'STREAK', 'MILESTONE', 'BUDGETING'],
  });
}));

// @route   GET /api/gamification/leaderboard
// @desc    Get leaderboard
// @access  Private
router.get('/leaderboard', asyncHandler(async (req, res) => {
  const { type = 'level', limit = 50 } = req.query;

  const leaderboard = await GamificationService.getLeaderboard(type, parseInt(limit));
  
  // Найти позицию текущего пользователя
  const userPosition = leaderboard.findIndex(user => user.id === req.user.id);
  
  res.json({
    leaderboard,
    userPosition: userPosition >= 0 ? userPosition + 1 : null,
    type,
  });
}));

// @route   GET /api/gamification/challenges
// @desc    Get daily challenges
// @access  Private
router.get('/challenges', asyncHandler(async (req, res) => {
  const challenges = await GamificationService.getDailyChallenges(req.user.id);
  
  res.json({
    challenges,
    date: new Date().toISOString().split('T')[0],
  });
}));

// @route   POST /api/gamification/check-in
// @desc    Daily check-in to update streak
// @access  Private
router.post('/check-in', asyncHandler(async (req, res) => {
  const result = await GamificationService.updateDailyStreak(req.user.id);
  
  if (!result) {
    throw createError('Ошибка при обновлении ежедневной серии', 500);
  }

  res.json({
    message: result.xpAwarded > 0 ? 'Ежедневная серия обновлена!' : 'Вы уже отмечались сегодня',
    streakDays: result.streakDays,
    xpAwarded: result.xpAwarded,
    user: result.user,
  });
}));

// @route   POST /api/gamification/award-xp
// @desc    Award XP for specific action (internal use)
// @access  Private
router.post('/award-xp', asyncHandler(async (req, res) => {
  const { action, additionalXP = 0 } = req.body;

  if (!action) {
    throw createError('Действие обязательно', 400);
  }

  const result = await GamificationService.awardExperience(
    req.user.id, 
    action, 
    additionalXP
  );

  if (!result) {
    throw createError('Ошибка при начислении опыта', 500);
  }

  res.json({
    message: 'Опыт начислен успешно',
    ...result,
  });
}));

// @route   GET /api/gamification/stats
// @desc    Get detailed user statistics
// @access  Private
router.get('/stats', asyncHandler(async (req, res) => {
  const stats = await GamificationService.getUserStats(req.user.id);
  
  // Получить дополнительную статистику
  const [
    totalTimeSpent,
    averageQuizScore,
    bestStreak,
    totalXPEarned
  ] = await Promise.all([
    prisma.lessonProgress.aggregate({
      where: { userId: req.user.id },
      _sum: { timeSpent: true },
    }),
    prisma.quizResult.aggregate({
      where: { userId: req.user.id },
      _avg: { score: true },
    }),
    prisma.user.findUnique({
      where: { id: req.user.id },
      select: { streakDays: true, experience: true },
    }),
    // Можно добавить отслеживание общего заработанного XP
    Promise.resolve(0)
  ]);

  const detailedStats = {
    ...stats,
    totalTimeSpentMinutes: Math.round((totalTimeSpent._sum.timeSpent || 0) / 60),
    averageQuizScore: Math.round(averageQuizScore._avg.score || 0),
    currentStreak: bestStreak?.streakDays || 0,
    totalExperience: bestStreak?.experience || 0,
    
    // Вычисляемые метрики
    learningEfficiency: stats.lessons_completed > 0 
      ? Math.round((stats.quizzes_passed / stats.lessons_completed) * 100)
      : 0,
    
    investmentActivity: stats.trades_count > 0 ? 'Активный' : 'Начинающий',
    
    engagementLevel: this.calculateEngagementLevel(stats),
  };

  res.json(detailedStats);
}));

// @route   GET /api/gamification/rewards
// @desc    Get available rewards and milestones
// @access  Private
router.get('/rewards', asyncHandler(async (req, res) => {
  const user = await prisma.user.findUnique({
    where: { id: req.user.id },
    select: { level: true, experience: true }
  });

  const nextLevel = user.level + 1;
  const nextLevelXP = GamificationService.getXPForNextLevel(user.level);
  const currentLevelXP = GamificationService.LEVEL_THRESHOLDS[user.level - 1] || 0;

  // Награды за уровни
  const levelRewards = [];
  for (let level = user.level + 1; level <= Math.min(user.level + 5, 20); level++) {
    levelRewards.push({
      level,
      xpRequired: GamificationService.LEVEL_THRESHOLDS[level - 1],
      rewards: [
        `${level * 50} бонусных XP`,
        level % 5 === 0 ? 'Специальный бейдж' : 'Новые возможности',
        level >= 10 ? 'Доступ к продвинутым функциям' : null,
      ].filter(Boolean),
    });
  }

  // Близкие достижения
  const userStats = await GamificationService.getUserStats(req.user.id);
  const nearbyAchievements = Object.values(GamificationService.ACHIEVEMENTS_DEFINITIONS)
    .filter(achievement => {
      const currentValue = userStats[achievement.condition.type] || 0;
      const requiredValue = achievement.condition.value;
      return currentValue < requiredValue && currentValue >= requiredValue * 0.5;
    })
    .map(achievement => ({
      ...achievement,
      currentProgress: userStats[achievement.condition.type] || 0,
      progressPercentage: Math.round(
        ((userStats[achievement.condition.type] || 0) / achievement.condition.value) * 100
      ),
    }));

  res.json({
    currentLevel: user.level,
    currentXP: user.experience,
    nextLevel,
    nextLevelXP,
    xpToNextLevel: nextLevelXP ? nextLevelXP - user.experience : 0,
    progressToNextLevel: nextLevelXP 
      ? Math.round(((user.experience - currentLevelXP) / (nextLevelXP - currentLevelXP)) * 100)
      : 100,
    levelRewards,
    nearbyAchievements,
  });
}));

// Helper function
function calculateEngagementLevel(stats) {
  let score = 0;
  
  // Обучение (40% веса)
  score += Math.min(stats.lessons_completed * 2, 40);
  
  // Торговля (30% веса)
  score += Math.min(stats.trades_count * 0.5, 30);
  
  // Серии (20% веса)
  score += Math.min(stats.learning_streak * 2, 20);
  
  // AI взаимодействие (10% веса)
  score += Math.min(stats.ai_messages_sent * 0.1, 10);

  if (score >= 80) return 'Очень высокий';
  if (score >= 60) return 'Высокий';
  if (score >= 40) return 'Средний';
  if (score >= 20) return 'Низкий';
  return 'Очень низкий';
}

module.exports = router;




