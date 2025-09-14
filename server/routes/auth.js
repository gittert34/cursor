const express = require('express');
const bcrypt = require('bcryptjs');
const Joi = require('joi');
const { PrismaClient } = require('@prisma/client');
const { generateToken } = require('../middleware/auth');
const { asyncHandler, createError } = require('../middleware/errorHandler');

const router = express.Router();
const prisma = new PrismaClient();

// Validation schemas
const registerSchema = Joi.object({
  email: Joi.string().email().required().messages({
    'string.email': 'Некорректный формат email',
    'any.required': 'Email обязателен'
  }),
  password: Joi.string().min(6).required().messages({
    'string.min': 'Пароль должен содержать минимум 6 символов',
    'any.required': 'Пароль обязателен'
  }),
  firstName: Joi.string().min(2).max(50).required().messages({
    'string.min': 'Имя должно содержать минимум 2 символа',
    'string.max': 'Имя не может быть длиннее 50 символов',
    'any.required': 'Имя обязательно'
  }),
  lastName: Joi.string().min(2).max(50).optional().messages({
    'string.min': 'Фамилия должна содержать минимум 2 символа',
    'string.max': 'Фамилия не может быть длиннее 50 символов'
  }),
});

const loginSchema = Joi.object({
  email: Joi.string().email().required().messages({
    'string.email': 'Некорректный формат email',
    'any.required': 'Email обязателен'
  }),
  password: Joi.string().required().messages({
    'any.required': 'Пароль обязателен'
  }),
});

// @route   POST /api/auth/register
// @desc    Register new user
// @access  Public
router.post('/register', asyncHandler(async (req, res) => {
  const { error, value } = registerSchema.validate(req.body);
  
  if (error) {
    throw createError(error.details[0].message, 400);
  }

  const { email, password, firstName, lastName } = value;

  // Check if user already exists
  const existingUser = await prisma.user.findUnique({
    where: { email: email.toLowerCase() }
  });

  if (existingUser) {
    throw createError('Пользователь с таким email уже существует', 400);
  }

  // Hash password
  const saltRounds = 12;
  const hashedPassword = await bcrypt.hash(password, saltRounds);

  // Create user with financial profile and virtual portfolio
  const user = await prisma.user.create({
    data: {
      email: email.toLowerCase(),
      password: hashedPassword,
      firstName,
      lastName,
      profile: {
        create: {}
      },
      portfolio: {
        create: {
          totalValue: 10000,
          availableCash: 10000,
        }
      },
      progress: {
        create: {}
      }
    },
    select: {
      id: true,
      email: true,
      firstName: true,
      lastName: true,
      level: true,
      experience: true,
      createdAt: true,
    }
  });

  // Generate JWT token
  const token = generateToken(user.id);

  res.status(201).json({
    message: 'Регистрация успешна',
    user,
    token,
  });
}));

// @route   POST /api/auth/login
// @desc    Login user
// @access  Public
router.post('/login', asyncHandler(async (req, res) => {
  const { error, value } = loginSchema.validate(req.body);
  
  if (error) {
    throw createError(error.details[0].message, 400);
  }

  const { email, password } = value;

  // Find user
  const user = await prisma.user.findUnique({
    where: { email: email.toLowerCase() },
    select: {
      id: true,
      email: true,
      password: true,
      firstName: true,
      lastName: true,
      avatar: true,
      level: true,
      experience: true,
      streakDays: true,
      lastActiveDate: true,
    }
  });

  if (!user) {
    throw createError('Неверный email или пароль', 401);
  }

  // Check password
  const isPasswordValid = await bcrypt.compare(password, user.password);
  
  if (!isPasswordValid) {
    throw createError('Неверный email или пароль', 401);
  }

  // Update last active date and calculate streak
  const today = new Date();
  const lastActive = new Date(user.lastActiveDate);
  const daysDiff = Math.floor((today - lastActive) / (1000 * 60 * 60 * 24));
  
  let newStreakDays = user.streakDays;
  if (daysDiff === 1) {
    // Continue streak
    newStreakDays += 1;
  } else if (daysDiff > 1) {
    // Reset streak
    newStreakDays = 1;
  }
  // If daysDiff === 0, keep current streak

  const updatedUser = await prisma.user.update({
    where: { id: user.id },
    data: {
      lastActiveDate: today,
      streakDays: newStreakDays,
    },
    select: {
      id: true,
      email: true,
      firstName: true,
      lastName: true,
      avatar: true,
      level: true,
      experience: true,
      streakDays: true,
    }
  });

  // Generate JWT token
  const token = generateToken(user.id);

  res.json({
    message: 'Вход выполнен успешно',
    user: updatedUser,
    token,
  });
}));

// @route   POST /api/auth/forgot-password
// @desc    Send password reset email
// @access  Public
router.post('/forgot-password', asyncHandler(async (req, res) => {
  const { email } = req.body;

  if (!email) {
    throw createError('Email обязателен', 400);
  }

  const user = await prisma.user.findUnique({
    where: { email: email.toLowerCase() }
  });

  // Always return success to prevent email enumeration
  res.json({
    message: 'Если учетная запись существует, письмо для сброса пароля было отправлено'
  });

  // TODO: Implement email sending logic here
  // if (user) {
  //   // Generate reset token and send email
  // }
}));

// @route   GET /api/auth/me
// @desc    Get current user
// @access  Private
router.get('/me', require('../middleware/auth').validateToken, asyncHandler(async (req, res) => {
  const user = await prisma.user.findUnique({
    where: { id: req.user.id },
    select: {
      id: true,
      email: true,
      firstName: true,
      lastName: true,
      avatar: true,
      level: true,
      experience: true,
      streakDays: true,
      timezone: true,
      language: true,
      currency: true,
      riskTolerance: true,
      isEmailVerified: true,
      createdAt: true,
    }
  });

  res.json(user);
}));

module.exports = router;

