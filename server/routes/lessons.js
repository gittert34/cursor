const express = require('express');
const { PrismaClient } = require('@prisma/client');
const { asyncHandler, createError } = require('../middleware/errorHandler');
const { LessonService } = require('../services/lessonService');

const router = express.Router();
const prisma = new PrismaClient();

// @route   GET /api/lessons/modules
// @desc    Get all lesson modules with progress
// @access  Private
router.get('/modules', asyncHandler(async (req, res) => {
  const modules = await LessonService.getAllModules();
  
  // Get user's progress for each module
  const userProgress = await prisma.learningProgress.findUnique({
    where: { userId: req.user.id },
  });

  const modulesWithProgress = modules.map(module => ({
    ...module,
    isCompleted: userProgress?.completedModules?.includes(module.id) || false,
    isLocked: LessonService.isModuleLocked(module.id, userProgress?.completedModules || []),
  }));

  res.json(modulesWithProgress);
}));

// @route   GET /api/lessons/modules/:moduleId
// @desc    Get specific module with lessons
// @access  Private
router.get('/modules/:moduleId', asyncHandler(async (req, res) => {
  const { moduleId } = req.params;
  
  const module = await LessonService.getModuleById(moduleId);
  
  if (!module) {
    throw createError('Модуль не найден', 404);
  }

  // Check if user has access to this module
  const userProgress = await prisma.learningProgress.findUnique({
    where: { userId: req.user.id },
  });

  if (LessonService.isModuleLocked(moduleId, userProgress?.completedModules || [])) {
    throw createError('Модуль заблокирован. Завершите предыдущие модули.', 403);
  }

  // Get user's lesson progress
  const lessonProgress = await prisma.lessonProgress.findMany({
    where: {
      userId: req.user.id,
      moduleId,
    },
  });

  const progressMap = lessonProgress.reduce((acc, progress) => {
    acc[progress.lessonId] = progress;
    return acc;
  }, {});

  const moduleWithProgress = {
    ...module,
    lessons: module.lessons.map(lesson => ({
      ...lesson,
      progress: progressMap[lesson.id] || null,
      isLocked: LessonService.isLessonLocked(lesson.id, progressMap),
    })),
  };

  res.json(moduleWithProgress);
}));

// @route   GET /api/lessons/:lessonId
// @desc    Get specific lesson content
// @access  Private
router.get('/:lessonId', asyncHandler(async (req, res) => {
  const { lessonId } = req.params;
  
  const lesson = await LessonService.getLessonById(lessonId);
  
  if (!lesson) {
    throw createError('Урок не найден', 404);
  }

  // Check if user has access to this lesson
  const moduleId = lesson.moduleId;
  const userProgress = await prisma.learningProgress.findUnique({
    where: { userId: req.user.id },
  });

  if (LessonService.isModuleLocked(moduleId, userProgress?.completedModules || [])) {
    throw createError('Модуль заблокирован', 403);
  }

  const lessonProgress = await prisma.lessonProgress.findMany({
    where: {
      userId: req.user.id,
      moduleId,
    },
  });

  const progressMap = lessonProgress.reduce((acc, progress) => {
    acc[progress.lessonId] = progress;
    return acc;
  }, {});

  if (LessonService.isLessonLocked(lessonId, progressMap)) {
    throw createError('Урок заблокирован. Завершите предыдущие уроки.', 403);
  }

  // Get or create lesson progress
  let progress = await prisma.lessonProgress.findUnique({
    where: {
      userId_moduleId_lessonId: {
        userId: req.user.id,
        moduleId,
        lessonId,
      },
    },
  });

  if (!progress) {
    progress = await prisma.lessonProgress.create({
      data: {
        userId: req.user.id,
        moduleId,
        lessonId,
        progress: 0,
      },
    });
  }

  res.json({
    ...lesson,
    userProgress: progress,
  });
}));

// @route   POST /api/lessons/:lessonId/progress
// @desc    Update lesson progress
// @access  Private
router.post('/:lessonId/progress', asyncHandler(async (req, res) => {
  const { lessonId } = req.params;
  const { progress, timeSpent = 0, completed = false } = req.body;

  if (progress < 0 || progress > 100) {
    throw createError('Прогресс должен быть от 0 до 100', 400);
  }

  const lesson = await LessonService.getLessonById(lessonId);
  if (!lesson) {
    throw createError('Урок не найден', 404);
  }

  const moduleId = lesson.moduleId;

  // Update lesson progress
  const updatedProgress = await prisma.lessonProgress.upsert({
    where: {
      userId_moduleId_lessonId: {
        userId: req.user.id,
        moduleId,
        lessonId,
      },
    },
    update: {
      progress: Math.max(progress, 0),
      timeSpent: { increment: timeSpent },
      isCompleted: completed || progress >= 100,
      completedAt: completed || progress >= 100 ? new Date() : null,
    },
    create: {
      userId: req.user.id,
      moduleId,
      lessonId,
      progress,
      timeSpent,
      isCompleted: completed || progress >= 100,
      completedAt: completed || progress >= 100 ? new Date() : null,
    },
  });

  // Award XP for progress
  let xpReward = 0;
  if (completed || progress >= 100) {
    xpReward = lesson.xpReward || 20;
    await awardExperience(req.user.id, xpReward);
  } else if (progress >= 50 && (updatedProgress.progress < 50)) {
    // Milestone at 50%
    xpReward = 5;
    await awardExperience(req.user.id, xpReward);
  }

  // Check if module is completed
  if (completed || progress >= 100) {
    await checkModuleCompletion(req.user.id, moduleId);
  }

  res.json({
    progress: updatedProgress,
    xpAwarded: xpReward,
  });
}));

// @route   POST /api/lessons/:lessonId/quiz
// @desc    Submit quiz answers
// @access  Private
router.post('/:lessonId/quiz', asyncHandler(async (req, res) => {
  const { lessonId } = req.params;
  const { answers, timeSpent = 0 } = req.body;

  if (!answers || typeof answers !== 'object') {
    throw createError('Ответы на викторину обязательны', 400);
  }

  const lesson = await LessonService.getLessonById(lessonId);
  if (!lesson || !lesson.quiz) {
    throw createError('Викторина не найдена', 404);
  }

  // Calculate score
  const quizResult = LessonService.calculateQuizScore(lesson.quiz, answers);

  // Save quiz result
  const result = await prisma.quizResult.create({
    data: {
      userId: req.user.id,
      lessonId,
      score: quizResult.score,
      maxScore: quizResult.maxScore,
      passed: quizResult.passed,
      answers,
      timeSpent,
    },
  });

  // Award XP for quiz completion
  let xpReward = 0;
  if (quizResult.passed) {
    xpReward = Math.round((quizResult.score / quizResult.maxScore) * 30);
    await awardExperience(req.user.id, xpReward);

    // Mark lesson as completed if quiz passed
    await prisma.lessonProgress.upsert({
      where: {
        userId_moduleId_lessonId: {
          userId: req.user.id,
          moduleId: lesson.moduleId,
          lessonId,
        },
      },
      update: {
        isCompleted: true,
        progress: 100,
        completedAt: new Date(),
      },
      create: {
        userId: req.user.id,
        moduleId: lesson.moduleId,
        lessonId,
        isCompleted: true,
        progress: 100,
        completedAt: new Date(),
      },
    });

    await checkModuleCompletion(req.user.id, lesson.moduleId);
  }

  res.json({
    result,
    feedback: quizResult.feedback,
    correctAnswers: quizResult.correctAnswers,
    xpAwarded: xpReward,
  });
}));

// @route   GET /api/lessons/progress/summary
// @desc    Get user's learning progress summary
// @access  Private
router.get('/progress/summary', asyncHandler(async (req, res) => {
  const progress = await prisma.learningProgress.findUnique({
    where: { userId: req.user.id },
  });

  const lessonProgress = await prisma.lessonProgress.findMany({
    where: { userId: req.user.id },
  });

  const quizResults = await prisma.quizResult.findMany({
    where: { userId: req.user.id },
    orderBy: { createdAt: 'desc' },
  });

  const modules = await LessonService.getAllModules();
  
  const summary = {
    totalModules: modules.length,
    completedModules: progress?.completedModules?.length || 0,
    totalLessons: modules.reduce((sum, module) => sum + module.lessons.length, 0),
    completedLessons: lessonProgress.filter(p => p.isCompleted).length,
    totalQuizzes: modules.reduce((sum, module) => 
      sum + module.lessons.filter(lesson => lesson.quiz).length, 0
    ),
    passedQuizzes: quizResults.filter(r => r.passed).length,
    learningStreak: progress?.learningStreak || 0,
    lastStudyDate: progress?.lastStudyDate,
    weeklyProgress: await getWeeklyProgress(req.user.id),
  };

  res.json(summary);
}));

// Helper functions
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

async function checkModuleCompletion(userId, moduleId) {
  try {
    const module = await LessonService.getModuleById(moduleId);
    if (!module) return;

    const lessonProgress = await prisma.lessonProgress.findMany({
      where: {
        userId,
        moduleId,
      },
    });

    const completedLessons = lessonProgress.filter(p => p.isCompleted).length;
    const totalLessons = module.lessons.length;

    if (completedLessons >= totalLessons) {
      // Module completed
      await prisma.learningProgress.upsert({
        where: { userId },
        update: {
          completedModules: {
            push: moduleId,
          },
          totalLessons: { increment: totalLessons },
          completedLessons: { increment: completedLessons },
        },
        create: {
          userId,
          completedModules: [moduleId],
          totalLessons,
          completedLessons,
        },
      });

      // Award module completion XP
      await awardExperience(userId, 100);

      // Create achievement
      await prisma.achievement.create({
        data: {
          userId,
          achievementId: `module_${moduleId}`,
          title: `Модуль "${module.title}" завершен`,
          description: `Вы успешно завершили модуль "${module.title}"`,
          category: 'LEARNING',
          xpReward: 100,
        },
      });
    }
  } catch (error) {
    console.error('Error checking module completion:', error);
  }
}

async function getWeeklyProgress(userId) {
  const oneWeekAgo = new Date();
  oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);

  const weeklyData = await prisma.lessonProgress.findMany({
    where: {
      userId,
      updatedAt: { gte: oneWeekAgo },
    },
    select: {
      updatedAt: true,
      timeSpent: true,
      isCompleted: true,
    },
  });

  const dailyStats = {};
  for (let i = 6; i >= 0; i--) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    const dateKey = date.toISOString().split('T')[0];
    dailyStats[dateKey] = {
      timeSpent: 0,
      lessonsCompleted: 0,
    };
  }

  weeklyData.forEach(progress => {
    const dateKey = progress.updatedAt.toISOString().split('T')[0];
    if (dailyStats[dateKey]) {
      dailyStats[dateKey].timeSpent += progress.timeSpent;
      if (progress.isCompleted) {
        dailyStats[dateKey].lessonsCompleted += 1;
      }
    }
  });

  return Object.entries(dailyStats).map(([date, stats]) => ({
    date,
    ...stats,
  }));
}

module.exports = router;



