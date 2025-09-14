const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const compression = require('compression');
const rateLimit = require('express-rate-limit');
require('dotenv').config();

// Route imports
const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/users');
const chatRoutes = require('./routes/chat');
const lessonRoutes = require('./routes/lessons');
const portfolioRoutes = require('./routes/portfolio');
const marketRoutes = require('./routes/market');
const budgetRoutes = require('./routes/budget');
const analyticsRoutes = require('./routes/analytics');
const newsRoutes = require('./routes/news');
const gamificationRoutes = require('./routes/gamification');

// Middleware imports
const { errorHandler } = require('./middleware/errorHandler');
const { validateToken } = require('./middleware/auth');

const app = express();
const PORT = process.env.PORT || 5000;

// Security middleware
app.use(helmet());
app.use(compression());

// Rate limiting
const limiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000, // 15 minutes
  max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS) || 100,
  message: 'Слишком много запросов, попробуйте позже',
  standardHeaders: true,
  legacyHeaders: false,
});
app.use('/api/', limiter);

// CORS configuration
app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:3000',
  credentials: true,
}));

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Logging
if (process.env.NODE_ENV !== 'production') {
  app.use(morgan('dev'));
}

// Health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'OK',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV,
  });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', validateToken, userRoutes);
app.use('/api/chat', validateToken, chatRoutes);
app.use('/api/lessons', validateToken, lessonRoutes);
app.use('/api/portfolio', validateToken, portfolioRoutes);
app.use('/api/market', validateToken, marketRoutes);
app.use('/api/budget', validateToken, budgetRoutes);
app.use('/api/analytics', validateToken, analyticsRoutes);
app.use('/api/news', validateToken, newsRoutes);
app.use('/api/gamification', validateToken, gamificationRoutes);

// Serve static files in production
if (process.env.NODE_ENV === 'production') {
  app.use(express.static('client/build'));
  
  app.get('*', (req, res) => {
    res.sendFile(path.resolve(__dirname, '..', 'client', 'build', 'index.html'));
  });
}

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    error: 'Эндпоинт не найден',
    message: `Маршрут ${req.originalUrl} не существует`,
  });
});

// Error handling middleware
app.use(errorHandler);

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM received, shutting down gracefully');
  process.exit(0);
});

process.on('SIGINT', () => {
  console.log('SIGINT received, shutting down gracefully');
  process.exit(0);
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Сервер запущен на порту ${PORT}`);
  console.log(`🌍 Окружение: ${process.env.NODE_ENV}`);
  console.log(`📚 API документация: http://localhost:${PORT}/api/docs`);
});

module.exports = app;
