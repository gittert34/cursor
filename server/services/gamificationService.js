const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

class GamificationService {
  // XP система и уровни
  static XP_REWARDS = {
    // Обучение
    LESSON_STARTED: 5,
    LESSON_COMPLETED: 20,
    QUIZ_PASSED: 15,
    QUIZ_PERFECT_SCORE: 30,
    MODULE_COMPLETED: 100,
    
    // Портфель и торговля
    FIRST_TRADE: 25,
    TRADE_EXECUTED: 10,
    PORTFOLIO_MILESTONE: 50,
    PROFIT_ACHIEVED: 30,
    
    // AI взаимодействие
    AI_CHAT_MESSAGE: 2,
    AI_ADVICE_FOLLOWED: 15,
    
    // Социальные действия
    DAILY_LOGIN: 10,
    STREAK_MILESTONE: 50,
    CHALLENGE_COMPLETED: 40,
    
    // Финансовое планирование
    BUDGET_CREATED: 20,
    GOAL_SET: 15,
    GOAL_ACHIEVED: 100,
    SAVINGS_MILESTONE: 75,
  };

  static LEVEL_THRESHOLDS = [
    0, 100, 250, 500, 850, 1300, 1900, 2600, 3450, 4450, 5600,
    7000, 8600, 10400, 12400, 14600, 17000, 19600, 22400, 25400, 30000
  ];

  static ACHIEVEMENTS_DEFINITIONS = {
    // Обучение
    'first_lesson': {
      id: 'first_lesson',
      title: 'Первые шаги',
      description: 'Завершите свой первый урок',
      icon: '🎓',
      category: 'LEARNING',
      xpReward: 25,
      condition: { type: 'lessons_completed', value: 1 }
    },
    'scholar': {
      id: 'scholar',
      title: 'Ученый',
      description: 'Завершите 10 уроков',
      icon: '📚',
      category: 'LEARNING',
      xpReward: 100,
      condition: { type: 'lessons_completed', value: 10 }
    },
    'financial_guru': {
      id: 'financial_guru',
      title: 'Финансовый гуру',
      description: 'Завершите все базовые модули',
      icon: '🧠',
      category: 'LEARNING',
      xpReward: 200,
      condition: { type: 'modules_completed', value: 3 }
    },
    'quiz_master': {
      id: 'quiz_master',
      title: 'Мастер викторин',
      description: 'Пройдите 20 викторин',
      icon: '🏆',
      category: 'LEARNING',
      xpReward: 150,
      condition: { type: 'quizzes_passed', value: 20 }
    },
    
    // Торговля
    'first_trade': {
      id: 'first_trade',
      title: 'Первая сделка',
      description: 'Совершите первую виртуальную сделку',
      icon: '💰',
      category: 'INVESTING',
      xpReward: 50,
      condition: { type: 'trades_count', value: 1 }
    },
    'active_trader': {
      id: 'active_trader',
      title: 'Активный трейдер',
      description: 'Совершите 50 сделок',
      icon: '📈',
      category: 'INVESTING',
      xpReward: 200,
      condition: { type: 'trades_count', value: 50 }
    },
    'portfolio_builder': {
      id: 'portfolio_builder',
      title: 'Строитель портфеля',
      description: 'Имейте 5+ различных активов в портфеле',
      icon: '🏗️',
      category: 'INVESTING',
      xpReward: 100,
      condition: { type: 'portfolio_diversity', value: 5 }
    },
    'profit_maker': {
      id: 'profit_maker',
      title: 'Прибыльный инвестор',
      description: 'Достигните +10% доходности',
      icon: '💎',
      category: 'INVESTING',
      xpReward: 300,
      condition: { type: 'portfolio_return', value: 10 }
    },
    
    // Стрики и активность
    'consistent_learner': {
      id: 'consistent_learner',
      title: 'Постоянный ученик',
      description: 'Обучайтесь 7 дней подряд',
      icon: '🔥',
      category: 'STREAK',
      xpReward: 100,
      condition: { type: 'learning_streak', value: 7 }
    },
    'dedication': {
      id: 'dedication',
      title: 'Преданность',
      description: 'Обучайтесь 30 дней подряд',
      icon: '⭐',
      category: 'STREAK',
      xpReward: 500,
      condition: { type: 'learning_streak', value: 30 }
    },
    
    // Уровни
    'level_5': {
      id: 'level_5',
      title: 'Уровень 5',
      description: 'Достигните 5-го уровня',
      icon: '🥉',
      category: 'MILESTONE',
      xpReward: 100,
      condition: { type: 'level_reached', value: 5 }
    },
    'level_10': {
      id: 'level_10',
      title: 'Уровень 10',
      description: 'Достигните 10-го уровня',
      icon: '🥈',
      category: 'MILESTONE',
      xpReward: 250,
      condition: { type: 'level_reached', value: 10 }
    },
    'level_20': {
      id: 'level_20',
      title: 'Уровень 20',
      description: 'Достигните максимального уровня',
      icon: '🥇',
      category: 'MILESTONE',
      xpReward: 500,
      condition: { type: 'level_reached', value: 20 }
    },
    
    // AI взаимодействие
    'ai_friend': {
      id: 'ai_friend',
      title: 'Друг AI',
      description: 'Отправьте 100 сообщений AI ассистенту',
      icon: '🤖',
      category: 'LEARNING',
      xpReward: 150,
      condition: { type: 'ai_messages_sent', value: 100 }
    },
    
    // Финансовое планирование
    'budget_master': {
      id: 'budget_master',
      title: 'Мастер бюджета',
      description: 'Создайте и поддерживайте бюджет 30 дней',
      icon: '📊',
      category: 'BUDGETING',
      xpReward: 200,
      condition: { type: 'budget_maintained_days', value: 30 }
    },
    'goal_setter': {
      id: 'goal_setter',
      title: 'Постановщик целей',
      description: 'Установите 5 финансовых целей',
      icon: '🎯',
      category: 'BUDGETING',
      xpReward: 100,
      condition: { type: 'goals_set', value: 5 }
    },
    'goal_achiever': {
      id: 'goal_achiever',
      title: 'Достигатель целей',
      description: 'Достигните 3 финансовые цели',
      icon: '🏁',
      category: 'BUDGETING',
      xpReward: 300,
      condition: { type: 'goals_achieved', value: 3 }
    }
  };

  static async awardExperience(userId, action, additionalXP = 0) {
    try {
      const baseXP = this.XP_REWARDS[action] || 0;
      const totalXP = baseXP + additionalXP;

      if (totalXP <= 0) return null;

      const user = await prisma.user.findUnique({
        where: { id: userId },
        select: { experience: true, level: true, firstName: true }
      });

      if (!user) return null;

      const newExperience = user.experience + totalXP;
      const newLevel = this.calculateLevel(newExperience);
      const leveledUp = newLevel > user.level;

      // Обновляем пользователя
      const updatedUser = await prisma.user.update({
        where: { id: userId },
        data: {
          experience: newExperience,
          level: newLevel,
        }
      });

      // Проверяем достижения
      await this.checkAchievements(userId);

      // Возвращаем результат
      return {
        xpGained: totalXP,
        newExperience,
        newLevel,
        leveledUp,
        levelUpReward: leveledUp ? newLevel * 50 : 0,
        user: updatedUser
      };

    } catch (error) {
      console.error('Error awarding experience:', error);
      return null;
    }
  }

  static calculateLevel(experience) {
    for (let i = this.LEVEL_THRESHOLDS.length - 1; i >= 0; i--) {
      if (experience >= this.LEVEL_THRESHOLDS[i]) {
        return i + 1;
      }
    }
    return 1;
  }

  static getXPForNextLevel(currentLevel) {
    if (currentLevel >= this.LEVEL_THRESHOLDS.length) {
      return null; // Максимальный уровень
    }
    return this.LEVEL_THRESHOLDS[currentLevel];
  }

  static async checkAchievements(userId) {
    try {
      const userStats = await this.getUserStats(userId);
      const newAchievements = [];

      for (const [achievementId, achievement] of Object.entries(this.ACHIEVEMENTS_DEFINITIONS)) {
        // Проверяем, есть ли уже это достижение у пользователя
        const existingAchievement = await prisma.achievement.findUnique({
          where: {
            userId_achievementId: {
              userId,
              achievementId,
            }
          }
        });

        if (!existingAchievement && this.checkAchievementCondition(achievement.condition, userStats)) {
          // Создаем новое достижение
          const newAchievement = await prisma.achievement.create({
            data: {
              userId,
              achievementId: achievement.id,
              title: achievement.title,
              description: achievement.description,
              iconUrl: achievement.icon,
              category: achievement.category,
              xpReward: achievement.xpReward,
            }
          });

          // Добавляем XP за достижение
          await this.awardExperience(userId, 'ACHIEVEMENT_UNLOCKED', achievement.xpReward);

          newAchievements.push(newAchievement);
        }
      }

      return newAchievements;
    } catch (error) {
      console.error('Error checking achievements:', error);
      return [];
    }
  }

  static async getUserStats(userId) {
    const [
      user,
      lessonProgress,
      quizResults,
      trades,
      portfolio,
      chatMessages,
      goals,
      budgets
    ] = await Promise.all([
      prisma.user.findUnique({ where: { id: userId } }),
      prisma.lessonProgress.findMany({ where: { userId, isCompleted: true } }),
      prisma.quizResult.findMany({ where: { userId, passed: true } }),
      prisma.virtualTrade.findMany({ where: { portfolio: { userId } } }),
      prisma.virtualPortfolio.findUnique({ 
        where: { userId },
        include: { positions: true }
      }),
      prisma.chatMessage.findMany({ 
        where: { 
          session: { userId },
          role: 'USER'
        }
      }),
      prisma.financialGoal.findMany({ where: { userId } }),
      prisma.budget.findMany({ where: { userId } })
    ]);

    const completedGoals = goals.filter(g => g.isCompleted);
    const portfolioReturn = portfolio ? Number(portfolio.totalReturnPercent) : 0;

    return {
      level_reached: user?.level || 1,
      lessons_completed: lessonProgress.length,
      modules_completed: [...new Set(lessonProgress.map(p => p.moduleId))].length,
      quizzes_passed: quizResults.length,
      trades_count: trades.length,
      portfolio_diversity: portfolio?.positions?.length || 0,
      portfolio_return: portfolioReturn,
      learning_streak: user?.streakDays || 0,
      ai_messages_sent: chatMessages.length,
      goals_set: goals.length,
      goals_achieved: completedGoals.length,
      budget_maintained_days: this.calculateBudgetMaintainedDays(budgets),
    };
  }

  static checkAchievementCondition(condition, userStats) {
    const statValue = userStats[condition.type];
    return statValue >= condition.value;
  }

  static calculateBudgetMaintainedDays(budgets) {
    if (budgets.length === 0) return 0;
    
    const activeBudget = budgets.find(b => b.isActive);
    if (!activeBudget) return 0;

    const daysSinceCreation = Math.floor(
      (new Date() - new Date(activeBudget.createdAt)) / (1000 * 60 * 60 * 24)
    );
    
    return Math.max(0, daysSinceCreation);
  }

  static async updateDailyStreak(userId) {
    try {
      const user = await prisma.user.findUnique({
        where: { id: userId },
        select: { lastActiveDate: true, streakDays: true }
      });

      if (!user) return null;

      const today = new Date();
      const lastActive = new Date(user.lastActiveDate);
      const daysDiff = Math.floor((today - lastActive) / (1000 * 60 * 60 * 24));

      let newStreakDays = user.streakDays;
      let xpAwarded = 0;

      if (daysDiff === 1) {
        // Продолжаем серию
        newStreakDays += 1;
        xpAwarded = this.XP_REWARDS.DAILY_LOGIN;
        
        // Бонус за серии
        if (newStreakDays % 7 === 0) {
          xpAwarded += this.XP_REWARDS.STREAK_MILESTONE;
        }
      } else if (daysDiff > 1) {
        // Сбрасываем серию
        newStreakDays = 1;
        xpAwarded = this.XP_REWARDS.DAILY_LOGIN;
      } else if (daysDiff === 0) {
        // Уже заходил сегодня
        return { streakDays: newStreakDays, xpAwarded: 0 };
      }

      const updatedUser = await prisma.user.update({
        where: { id: userId },
        data: {
          lastActiveDate: today,
          streakDays: newStreakDays,
          experience: { increment: xpAwarded },
        }
      });

      await this.checkAchievements(userId);

      return {
        streakDays: newStreakDays,
        xpAwarded,
        user: updatedUser
      };

    } catch (error) {
      console.error('Error updating daily streak:', error);
      return null;
    }
  }

  static async getLeaderboard(type = 'level', limit = 100) {
    try {
      const orderBy = type === 'level' 
        ? [{ level: 'desc' }, { experience: 'desc' }]
        : [{ experience: 'desc' }];

      const users = await prisma.user.findMany({
        select: {
          id: true,
          firstName: true,
          lastName: true,
          avatar: true,
          level: true,
          experience: true,
          streakDays: true,
        },
        orderBy,
        take: limit,
      });

      return users.map((user, index) => ({
        ...user,
        rank: index + 1,
        displayName: `${user.firstName} ${user.lastName?.charAt(0) || ''}`.trim(),
      }));

    } catch (error) {
      console.error('Error getting leaderboard:', error);
      return [];
    }
  }

  static async getUserProgress(userId) {
    try {
      const [user, achievements, stats] = await Promise.all([
        prisma.user.findUnique({ where: { id: userId } }),
        prisma.achievement.findMany({ 
          where: { userId },
          orderBy: { unlockedAt: 'desc' }
        }),
        this.getUserStats(userId)
      ]);

      const nextLevelXP = this.getXPForNextLevel(user.level);
      const currentLevelXP = this.LEVEL_THRESHOLDS[user.level - 1] || 0;
      const progressToNextLevel = nextLevelXP 
        ? ((user.experience - currentLevelXP) / (nextLevelXP - currentLevelXP)) * 100
        : 100;

      // Найдем следующие достижения
      const nextAchievements = Object.values(this.ACHIEVEMENTS_DEFINITIONS)
        .filter(achievement => 
          !achievements.find(a => a.achievementId === achievement.id) &&
          !this.checkAchievementCondition(achievement.condition, stats)
        )
        .slice(0, 3);

      return {
        user: {
          ...user,
          progressToNextLevel: Math.min(progressToNextLevel, 100),
          nextLevelXP,
          currentLevelXP,
        },
        achievements,
        stats,
        nextAchievements,
        totalAchievements: Object.keys(this.ACHIEVEMENTS_DEFINITIONS).length,
        unlockedAchievements: achievements.length,
      };

    } catch (error) {
      console.error('Error getting user progress:', error);
      return null;
    }
  }

  static async getDailyChallenges(userId) {
    const today = new Date().toISOString().split('T')[0];
    
    // Генерируем ежедневные задания на основе текущей даты
    const challenges = [
      {
        id: `daily_lesson_${today}`,
        title: 'Ежедневное обучение',
        description: 'Завершите один урок',
        progress: 0,
        target: 1,
        xpReward: 30,
        type: 'lesson_completion',
        icon: '📚',
      },
      {
        id: `daily_trade_${today}`,
        title: 'Торговая активность',
        description: 'Совершите 3 сделки',
        progress: 0,
        target: 3,
        xpReward: 50,
        type: 'trade_execution',
        icon: '💰',
      },
      {
        id: `daily_ai_${today}`,
        title: 'AI консультация',
        description: 'Задайте 5 вопросов AI ассистенту',
        progress: 0,
        target: 5,
        xpReward: 25,
        type: 'ai_interaction',
        icon: '🤖',
      },
    ];

    // TODO: Получить реальный прогресс из БД
    return challenges;
  }
}

module.exports = { GamificationService };




