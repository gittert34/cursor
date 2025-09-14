import React from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  AcademicCapIcon,
  ClockIcon,
  StarIcon,
  LockClosedIcon,
  CheckCircleIcon,
} from '@heroicons/react/outline';
import api from '../../utils/api';
import LoadingSpinner from '../../components/UI/LoadingSpinner';

const Lessons = () => {
  const { data: modules, isLoading } = useQuery(
    'lesson-modules',
    () => api.get('/lessons/modules').then(res => res.data),
    { staleTime: 10 * 60 * 1000 }
  );

  const { data: progressSummary } = useQuery(
    'learning-progress-summary',
    () => api.get('/lessons/progress/summary').then(res => res.data),
    { staleTime: 5 * 60 * 1000 }
  );

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner size="lg" text="Загрузка уроков..." />
      </div>
    );
  }

  const getDifficultyColor = (difficulty) => {
    switch (difficulty) {
      case 'BEGINNER':
        return 'bg-green-100 text-green-800';
      case 'INTERMEDIATE':
        return 'bg-yellow-100 text-yellow-800';
      case 'ADVANCED':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getDifficultyText = (difficulty) => {
    switch (difficulty) {
      case 'BEGINNER':
        return 'Начинающий';
      case 'INTERMEDIATE':
        return 'Средний';
      case 'ADVANCED':
        return 'Продвинутый';
      default:
        return 'Неизвестно';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg p-6 text-white">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold mb-2">📚 Обучение</h1>
            <p className="text-blue-100">
              Изучайте финансовую грамотность с интерактивными уроками и квизами
            </p>
          </div>
          {progressSummary && (
            <div className="hidden md:block text-right">
              <p className="text-2xl font-bold">
                {Math.round(((progressSummary.completedLessons || 0) / (progressSummary.totalLessons || 1)) * 100)}%
              </p>
              <p className="text-blue-200 text-sm">прогресс</p>
            </div>
          )}
        </div>
      </div>

      {/* Progress Overview */}
      {progressSummary && (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Ваш прогресс</h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="text-center">
              <p className="text-2xl font-bold text-blue-600">{progressSummary.completedModules || 0}</p>
              <p className="text-sm text-gray-600">Модулей завершено</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-green-600">{progressSummary.completedLessons || 0}</p>
              <p className="text-sm text-gray-600">Уроков пройдено</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-purple-600">{progressSummary.passedQuizzes || 0}</p>
              <p className="text-sm text-gray-600">Викторин сдано</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-orange-600">{progressSummary.learningStreak || 0}</p>
              <p className="text-sm text-gray-600">Дней подряд</p>
            </div>
          </div>

          {/* Weekly Progress Chart */}
          {progressSummary.weeklyProgress && (
            <div className="mt-6">
              <h3 className="text-sm font-medium text-gray-900 mb-3">Активность за неделю</h3>
              <div className="flex items-end space-x-2">
                {progressSummary.weeklyProgress.map((day, index) => (
                  <div key={index} className="flex-1 text-center">
                    <div 
                      className="bg-blue-500 rounded-t"
                      style={{ 
                        height: `${Math.max((day.timeSpent / 60), 2)}px`,
                        maxHeight: '60px'
                      }}
                    ></div>
                    <p className="text-xs text-gray-500 mt-1">
                      {new Date(day.date).toLocaleDateString('ru-RU', { weekday: 'short' })}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Modules Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
        {modules?.map((module) => (
          <ModuleCard key={module.id} module={module} />
        ))}
      </div>

      {/* Recommendations */}
      <div className="bg-gradient-to-r from-green-50 to-blue-50 rounded-lg p-6 border border-green-200">
        <div className="flex items-center space-x-3 mb-4">
          <div className="w-10 h-10 bg-green-500 rounded-full flex items-center justify-center">
            <span className="text-white text-lg">💡</span>
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-900">Рекомендации</h3>
            <p className="text-sm text-gray-600">Персональные советы для эффективного обучения</p>
          </div>
        </div>
        
        <div className="space-y-3">
          <div className="flex items-start space-x-3">
            <CheckCircleIcon className="h-5 w-5 text-green-500 mt-0.5" />
            <p className="text-sm text-gray-700">
              Занимайтесь регулярно - хотя бы 15 минут в день для лучшего усвоения материала
            </p>
          </div>
          <div className="flex items-start space-x-3">
            <CheckCircleIcon className="h-5 w-5 text-green-500 mt-0.5" />
            <p className="text-sm text-gray-700">
              Практикуйте полученные знания в виртуальном портфеле
            </p>
          </div>
          <div className="flex items-start space-x-3">
            <CheckCircleIcon className="h-5 w-5 text-green-500 mt-0.5" />
            <p className="text-sm text-gray-700">
              Задавайте вопросы AI ассистенту для лучшего понимания концепций
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

const ModuleCard = ({ module }) => {
  const completedLessons = module.lessons?.filter(lesson => lesson.progress?.isCompleted).length || 0;
  const totalLessons = module.lessons?.length || 0;
  const progressPercent = totalLessons > 0 ? (completedLessons / totalLessons) * 100 : 0;

  return (
    <div className={`bg-white rounded-lg shadow-sm border-2 transition-all duration-200 hover:shadow-md ${
      module.isLocked 
        ? 'border-gray-200 opacity-75' 
        : module.isCompleted 
          ? 'border-green-200 bg-green-50' 
          : 'border-gray-200 hover:border-blue-300'
    }`}>
      <div className="p-6">
        {/* Header */}
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center space-x-3">
            <span className="text-3xl">{module.icon}</span>
            <div>
              <h3 className={`text-lg font-semibold ${
                module.isLocked ? 'text-gray-500' : 'text-gray-900'
              }`}>
                {module.title}
              </h3>
              <div className="flex items-center space-x-2 mt-1">
                <span className={`text-xs px-2 py-1 rounded-full ${getDifficultyColor(module.difficulty)}`}>
                  {getDifficultyText(module.difficulty)}
                </span>
                <div className="flex items-center text-xs text-gray-500">
                  <ClockIcon className="h-3 w-3 mr-1" />
                  {module.estimatedTime} мин
                </div>
              </div>
            </div>
          </div>
          
          {module.isLocked ? (
            <LockClosedIcon className="h-6 w-6 text-gray-400" />
          ) : module.isCompleted ? (
            <CheckCircleIcon className="h-6 w-6 text-green-500" />
          ) : (
            <div className="w-6 h-6 border-2 border-gray-300 rounded-full"></div>
          )}
        </div>

        {/* Description */}
        <p className={`text-sm mb-4 ${
          module.isLocked ? 'text-gray-400' : 'text-gray-600'
        }`}>
          {module.description}
        </p>

        {/* Progress */}
        <div className="mb-4">
          <div className="flex justify-between text-sm text-gray-600 mb-2">
            <span>Прогресс</span>
            <span>{completedLessons}/{totalLessons}</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div 
              className={`h-2 rounded-full transition-all duration-300 ${
                module.isCompleted 
                  ? 'bg-green-500' 
                  : 'bg-blue-500'
              }`}
              style={{ width: `${progressPercent}%` }}
            ></div>
          </div>
        </div>

        {/* Prerequisites */}
        {module.prerequisites && module.prerequisites.length > 0 && (
          <div className="mb-4">
            <p className="text-xs text-gray-500 mb-1">Требования:</p>
            <div className="flex flex-wrap gap-1">
              {module.prerequisites.map((prereq, index) => (
                <span 
                  key={index}
                  className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded"
                >
                  {prereq}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Action Button */}
        <div className="pt-4 border-t border-gray-200">
          {module.isLocked ? (
            <button 
              disabled
              className="w-full py-2 px-4 bg-gray-100 text-gray-500 rounded-lg cursor-not-allowed text-sm"
            >
              Заблокировано
            </button>
          ) : (
            <Link
              to={`/lessons/${module.id}`}
              className={`block w-full py-2 px-4 rounded-lg text-sm font-medium text-center transition-colors ${
                module.isCompleted
                  ? 'bg-green-100 text-green-700 hover:bg-green-200'
                  : 'bg-blue-500 text-white hover:bg-blue-600'
              }`}
            >
              {module.isCompleted ? 'Повторить' : completedLessons > 0 ? 'Продолжить' : 'Начать'}
            </Link>
          )}
        </div>
      </div>
    </div>
  );
};

const getDifficultyColor = (difficulty) => {
  switch (difficulty) {
    case 'BEGINNER':
      return 'bg-green-100 text-green-800';
    case 'INTERMEDIATE':
      return 'bg-yellow-100 text-yellow-800';
    case 'ADVANCED':
      return 'bg-red-100 text-red-800';
    default:
      return 'bg-gray-100 text-gray-800';
  }
};

const getDifficultyText = (difficulty) => {
  switch (difficulty) {
    case 'BEGINNER':
      return 'Начинающий';
    case 'INTERMEDIATE':
      return 'Средний';
    case 'ADVANCED':
      return 'Продвинутый';
    default:
      return 'Неизвестно';
  }
};

export default Lessons;


