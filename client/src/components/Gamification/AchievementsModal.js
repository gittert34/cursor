import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { 
  XIcon, 
  CheckCircleIcon,
  LockClosedIcon,
  TrophyIcon,
} from '@heroicons/react/outline';
import api from '../../utils/api';
import LoadingSpinner from '../UI/LoadingSpinner';

const AchievementsModal = ({ isOpen, onClose }) => {
  const [selectedCategory, setSelectedCategory] = useState('all');

  const { data: achievementsData, isLoading } = useQuery(
    'achievements',
    () => api.get('/gamification/achievements').then(res => res.data),
    { enabled: isOpen, staleTime: 10 * 60 * 1000 }
  );

  if (!isOpen) return null;

  const categories = [
    { id: 'all', name: 'Все', icon: '🏆' },
    { id: 'LEARNING', name: 'Обучение', icon: '📚' },
    { id: 'INVESTING', name: 'Инвестиции', icon: '📈' },
    { id: 'STREAK', name: 'Серии', icon: '🔥' },
    { id: 'MILESTONE', name: 'Этапы', icon: '🎯' },
    { id: 'BUDGETING', name: 'Бюджет', icon: '💰' },
  ];

  const filteredAchievements = achievementsData?.achievements?.filter(
    achievement => selectedCategory === 'all' || achievement.category === selectedCategory
  ) || [];

  const unlockedCount = filteredAchievements.filter(a => a.isUnlocked).length;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div className="flex items-center space-x-3">
            <TrophyIcon className="h-8 w-8 text-yellow-500" />
            <div>
              <h2 className="text-2xl font-bold text-gray-900">Достижения</h2>
              <p className="text-sm text-gray-600">
                {achievementsData?.unlockedCount || 0} из {achievementsData?.totalCount || 0} разблокировано
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <XIcon className="h-6 w-6 text-gray-500" />
          </button>
        </div>

        {/* Content */}
        <div className="flex h-[calc(90vh-5rem)]">
          {/* Sidebar */}
          <div className="w-64 border-r border-gray-200 p-4">
            <div className="space-y-2">
              {categories.map((category) => {
                const categoryCount = category.id === 'all' 
                  ? achievementsData?.achievements?.length || 0
                  : achievementsData?.achievements?.filter(a => a.category === category.id).length || 0;
                
                const categoryUnlocked = category.id === 'all'
                  ? achievementsData?.unlockedCount || 0
                  : achievementsData?.achievements?.filter(a => a.category === category.id && a.isUnlocked).length || 0;

                return (
                  <button
                    key={category.id}
                    onClick={() => setSelectedCategory(category.id)}
                    className={`w-full flex items-center justify-between p-3 rounded-lg text-left transition-colors ${
                      selectedCategory === category.id
                        ? 'bg-blue-50 text-blue-700 border border-blue-200'
                        : 'hover:bg-gray-50 text-gray-700'
                    }`}
                  >
                    <div className="flex items-center space-x-3">
                      <span className="text-lg">{category.icon}</span>
                      <span className="font-medium">{category.name}</span>
                    </div>
                    <span className="text-xs text-gray-500">
                      {categoryUnlocked}/{categoryCount}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Progress Overview */}
            <div className="mt-6 p-4 bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg">
              <h3 className="text-sm font-medium text-gray-900 mb-2">Общий прогресс</h3>
              <div className="w-full bg-gray-200 rounded-full h-2 mb-2">
                <div 
                  className="bg-gradient-to-r from-blue-500 to-purple-600 h-2 rounded-full transition-all duration-500"
                  style={{ 
                    width: `${((achievementsData?.unlockedCount || 0) / (achievementsData?.totalCount || 1)) * 100}%` 
                  }}
                ></div>
              </div>
              <p className="text-xs text-gray-600">
                {Math.round(((achievementsData?.unlockedCount || 0) / (achievementsData?.totalCount || 1)) * 100)}% завершено
              </p>
            </div>
          </div>

          {/* Main Content */}
          <div className="flex-1 p-6 overflow-y-auto">
            {isLoading ? (
              <div className="flex items-center justify-center h-64">
                <LoadingSpinner size="lg" text="Загрузка достижений..." />
              </div>
            ) : (
              <div>
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-lg font-semibold text-gray-900">
                    {categories.find(c => c.id === selectedCategory)?.name || 'Все достижения'}
                  </h3>
                  <span className="text-sm text-gray-600">
                    {unlockedCount} из {filteredAchievements.length}
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {filteredAchievements.map((achievement) => (
                    <AchievementCard 
                      key={achievement.id} 
                      achievement={achievement} 
                    />
                  ))}
                </div>

                {filteredAchievements.length === 0 && (
                  <div className="text-center py-12">
                    <TrophyIcon className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                    <p className="text-gray-500">Нет достижений в этой категории</p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

const AchievementCard = ({ achievement }) => {
  const isUnlocked = achievement.isUnlocked;
  const progress = achievement.progress || 0;

  return (
    <div className={`relative p-4 rounded-lg border-2 transition-all duration-200 ${
      isUnlocked 
        ? 'border-green-200 bg-green-50 shadow-sm' 
        : 'border-gray-200 bg-white hover:border-gray-300'
    }`}>
      {/* Achievement Icon */}
      <div className="flex items-start space-x-4">
        <div className={`relative flex-shrink-0 ${isUnlocked ? '' : 'opacity-50'}`}>
          <span className="text-3xl">{achievement.icon}</span>
          {isUnlocked && (
            <CheckCircleIcon className="absolute -top-1 -right-1 h-5 w-5 text-green-500 bg-white rounded-full" />
          )}
          {!isUnlocked && progress < 100 && (
            <LockClosedIcon className="absolute -top-1 -right-1 h-4 w-4 text-gray-400 bg-white rounded-full p-0.5" />
          )}
        </div>

        <div className="flex-1">
          <h4 className={`font-semibold mb-1 ${
            isUnlocked ? 'text-gray-900' : 'text-gray-600'
          }`}>
            {achievement.title}
          </h4>
          <p className={`text-sm mb-3 ${
            isUnlocked ? 'text-gray-700' : 'text-gray-500'
          }`}>
            {achievement.description}
          </p>

          {/* Progress Bar */}
          {!isUnlocked && progress > 0 && (
            <div className="mb-3">
              <div className="flex justify-between text-xs text-gray-500 mb-1">
                <span>Прогресс</span>
                <span>{Math.round(progress)}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-blue-500 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${Math.min(progress, 100)}%` }}
                ></div>
              </div>
            </div>
          )}

          {/* Reward */}
          <div className="flex items-center justify-between">
            <span className={`text-xs px-2 py-1 rounded-full ${
              isUnlocked 
                ? 'bg-green-100 text-green-700' 
                : 'bg-gray-100 text-gray-600'
            }`}>
              {achievement.category.replace('_', ' ').toLowerCase()}
            </span>
            <span className={`text-sm font-medium ${
              isUnlocked ? 'text-green-600' : 'text-gray-500'
            }`}>
              +{achievement.xpReward} XP
            </span>
          </div>

          {/* Unlock Date */}
          {isUnlocked && achievement.unlockedAt && (
            <p className="text-xs text-gray-500 mt-2">
              Получено {new Date(achievement.unlockedAt).toLocaleDateString('ru-RU')}
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export default AchievementsModal;


