import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { 
  StarIcon, 
  TrendingUpIcon, 
  FireIcon,
  AcademicCapIcon,
} from '@heroicons/react/outline';
import { StarIcon as StarSolidIcon } from '@heroicons/react/solid';
import api from '../../utils/api';
import LoadingSpinner from '../UI/LoadingSpinner';

const ProgressCard = ({ className = '' }) => {
  const { data: progress, isLoading } = useQuery(
    'gamification-progress',
    () => api.get('/gamification/progress').then(res => res.data),
    { staleTime: 5 * 60 * 1000 } // 5 minutes
  );

  if (isLoading) {
    return (
      <div className={`bg-white rounded-lg shadow-sm border border-gray-200 p-6 ${className}`}>
        <LoadingSpinner size="md" text="Загрузка прогресса..." />
      </div>
    );
  }

  if (!progress) {
    return null;
  }

  const { user, stats, achievements, nextAchievements } = progress;

  return (
    <div className={`bg-white rounded-lg shadow-sm border border-gray-200 p-6 ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-lg font-semibold text-gray-900">Ваш прогресс</h3>
          <p className="text-sm text-gray-600">Уровень {user.level} • {user.experience} XP</p>
        </div>
        <div className="flex items-center space-x-2">
          <div className="flex">
            {[...Array(5)].map((_, i) => (
              <StarSolidIcon
                key={i}
                className={`h-5 w-5 ${
                  i < Math.min(user.level, 5) ? 'text-yellow-400' : 'text-gray-300'
                }`}
              />
            ))}
          </div>
          {user.level > 5 && (
            <span className="text-sm font-medium text-blue-600">+{user.level - 5}</span>
          )}
        </div>
      </div>

      {/* Level Progress */}
      <div className="mb-6">
        <div className="flex justify-between text-sm text-gray-600 mb-2">
          <span>Прогресс до уровня {user.level + 1}</span>
          <span>{user.progressToNextLevel?.toFixed(1)}%</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-3">
          <div 
            className="bg-gradient-to-r from-blue-500 to-purple-600 h-3 rounded-full transition-all duration-500"
            style={{ width: `${Math.min(user.progressToNextLevel || 0, 100)}%` }}
          ></div>
        </div>
        {user.nextLevelXP && (
          <p className="text-xs text-gray-500 mt-1">
            {user.nextLevelXP - user.experience} XP до следующего уровня
          </p>
        )}
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 gap-4 mb-6">
        <StatItem
          icon={AcademicCapIcon}
          label="Уроков завершено"
          value={stats.lessons_completed}
          color="blue"
        />
        <StatItem
          icon={TrendingUpIcon}
          label="Сделок совершено"
          value={stats.trades_count}
          color="green"
        />
        <StatItem
          icon={FireIcon}
          label="Дней подряд"
          value={stats.learning_streak}
          color="orange"
        />
        <StatItem
          icon={StarIcon}
          label="Достижений"
          value={achievements.length}
          color="purple"
        />
      </div>

      {/* Recent Achievements */}
      {achievements.length > 0 && (
        <div className="mb-6">
          <h4 className="text-sm font-medium text-gray-900 mb-3">Последние достижения</h4>
          <div className="space-y-2">
            {achievements.slice(0, 3).map((achievement) => (
              <div 
                key={achievement.id}
                className="flex items-center space-x-3 p-2 bg-gray-50 rounded-lg"
              >
                <span className="text-lg">{achievement.iconUrl}</span>
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-900">{achievement.title}</p>
                  <p className="text-xs text-gray-600">{achievement.description}</p>
                </div>
                <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded-full">
                  +{achievement.xpReward} XP
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Next Achievements */}
      {nextAchievements.length > 0 && (
        <div>
          <h4 className="text-sm font-medium text-gray-900 mb-3">Ближайшие достижения</h4>
          <div className="space-y-2">
            {nextAchievements.slice(0, 2).map((achievement) => (
              <div 
                key={achievement.id}
                className="flex items-center space-x-3 p-2 border border-gray-200 rounded-lg"
              >
                <span className="text-lg opacity-50">{achievement.icon}</span>
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-700">{achievement.title}</p>
                  <p className="text-xs text-gray-500">{achievement.description}</p>
                  <div className="w-full bg-gray-200 rounded-full h-1 mt-1">
                    <div 
                      className="bg-blue-500 h-1 rounded-full"
                      style={{ 
                        width: `${Math.min(
                          (stats[achievement.condition.type] / achievement.condition.value) * 100,
                          99
                        )}%` 
                      }}
                    ></div>
                  </div>
                </div>
                <span className="text-xs text-gray-500">
                  {stats[achievement.condition.type]}/{achievement.condition.value}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

const StatItem = ({ icon: Icon, label, value, color }) => {
  const colorClasses = {
    blue: 'bg-blue-50 text-blue-600',
    green: 'bg-green-50 text-green-600',
    orange: 'bg-orange-50 text-orange-600',
    purple: 'bg-purple-50 text-purple-600',
  };

  return (
    <div className="text-center">
      <div className={`inline-flex items-center justify-center w-10 h-10 rounded-lg ${colorClasses[color]} mb-2`}>
        <Icon className="h-5 w-5" />
      </div>
      <p className="text-xl font-bold text-gray-900">{value}</p>
      <p className="text-xs text-gray-600">{label}</p>
    </div>
  );
};

export default ProgressCard;


