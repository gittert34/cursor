const errorHandler = (err, req, res, next) => {
  console.error('Error Stack:', err.stack);

  // Prisma errors
  if (err.code === 'P2002') {
    return res.status(400).json({
      error: 'Конфликт данных',
      message: 'Запись с такими данными уже существует',
      field: err.meta?.target?.[0] || 'unknown'
    });
  }

  if (err.code === 'P2025') {
    return res.status(404).json({
      error: 'Не найдено',
      message: 'Запрашиваемая запись не найдена'
    });
  }

  // Validation errors
  if (err.name === 'ValidationError') {
    return res.status(400).json({
      error: 'Ошибка валидации',
      message: err.message,
      details: err.details
    });
  }

  // JWT errors
  if (err.name === 'JsonWebTokenError') {
    return res.status(401).json({
      error: 'Недействительный токен',
      message: 'Токен поврежден'
    });
  }

  if (err.name === 'TokenExpiredError') {
    return res.status(401).json({
      error: 'Токен истек',
      message: 'Необходимо войти в систему заново'
    });
  }

  // Rate limiting
  if (err.status === 429) {
    return res.status(429).json({
      error: 'Слишком много запросов',
      message: 'Попробуйте позже'
    });
  }

  // File upload errors
  if (err.code === 'LIMIT_FILE_SIZE') {
    return res.status(400).json({
      error: 'Файл слишком большой',
      message: 'Максимальный размер файла превышен'
    });
  }

  // MongoDB/Database connection errors
  if (err.name === 'MongoError' || err.name === 'MongooseError') {
    return res.status(503).json({
      error: 'Ошибка базы данных',
      message: 'Временные проблемы с базой данных'
    });
  }

  // External API errors
  if (err.isAxiosError) {
    const statusCode = err.response?.status || 500;
    return res.status(statusCode >= 500 ? 503 : statusCode).json({
      error: 'Ошибка внешнего API',
      message: 'Проблемы с внешним сервисом',
      service: err.config?.baseURL || 'unknown'
    });
  }

  // OpenAI API errors
  if (err.type === 'invalid_request_error') {
    return res.status(400).json({
      error: 'Ошибка AI сервиса',
      message: 'Некорректный запрос к AI'
    });
  }

  if (err.type === 'rate_limit_exceeded') {
    return res.status(429).json({
      error: 'Превышен лимит AI запросов',
      message: 'Попробуйте позже'
    });
  }

  // Default error
  const statusCode = err.statusCode || err.status || 500;
  res.status(statusCode).json({
    error: statusCode >= 500 ? 'Внутренняя ошибка сервера' : 'Ошибка запроса',
    message: err.message || 'Что-то пошло не так',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
};

const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

const createError = (message, statusCode = 500, details = {}) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  error.details = details;
  return error;
};

module.exports = {
  errorHandler,
  asyncHandler,
  createError,
};

