import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { 
  TrophyIcon,
  ChartBarIcon,
  UserGroupIcon,
  CalendarIcon,
  StarIcon,
} from '@heroicons/react/outline';
import api from '../../utils/api';
import ProgressCard from '../../components/Gamification/ProgressCard';
import AchievementsModal from '../../components/Gamification/AchievementsModal';
import DailyChallenges from '../../components/Gamification/DailyChallenges';
import XPNotification, { useXPNotifications } from '../../components/Gamification/XPNotification';
import LoadingSpinner from '../../components/UI/LoadingSpinner';

const GamificationPage = () => {
  const [showAchievements, setShowAchievements] = useState(false);
  const [selectedTab, setSelectedTab] = useState('overview');
  
  const {
    notifications,
    removeNotification,
    showXPGain,
    showAchievement,
    showLevelUp,
  } = useXPNotifications();

  const { data: stats, isLoading: statsLoading } = useQuery(
    'gamification-stats',
    () => api.get('/gamification/stats').then(res => res.data),
    { staleTime: 5 * 60 * 1000 }
  );

  const { data: leaderboard, isLoading: leaderboardLoading } = useQuery(
    'leaderboard',
    () => api.get('/gamification/leaderboard?limit=10').then(res => res.data),
    { staleTime: 5 * 60 * 1000 }
  );

  const { data: rewards, isLoading: rewardsLoading } = useQuery(
    'rewards',
    () => api.get('/gamification/rewards').then(res => res.data),
    { staleTime: 10 * 60 * 1000 }
  );

  const tabs = [
    { id: 'overview', name: 'Обзор', icon: ChartBarIcon },
    { id: 'achievements', name: 'Достижения', icon: TrophyIcon },
    { id: 'leaderboard', name: 'Рейтинг', icon: UserGroupIcon },
    { id: 'challenges', name: 'Задания', icon: CalendarIcon },
    { id: 'rewards', name: 'Награды', icon: StarIcon },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-500 to-blue-600 rounded-lg p-6 text-white">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold mb-2">🎮 Геймификация</h1>
            <p className="text-purple-100">
              Развивайтесь, достигайте целей и получайте награды за обучение!
            </p>
          </div>
          <div className="hidden md:block">
            <div className="text-right">
              <p className="text-2xl font-bold">{stats?.currentStreak || 0} 🔥</p>
              <p className="text-purple-200 text-sm">дней подряд</p>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="border-b border-gray-200">
          <nav className="-mb-px flex space-x-8 px-6">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setSelectedTab(tab.id)}
                className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                  selectedTab === tab.id
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <div className="flex items-center space-x-2">
                  <tab.icon className="h-5 w-5" />
                  <span>{tab.name}</span>
                </div>
              </button>
            ))}
          </nav>
        </div>

        {/* Tab Content */}
        <div className="p-6">
          {selectedTab === 'overview' && (
            <OverviewTab 
              stats={stats} 
              isLoading={statsLoading}
              onShowAchievements={() => setShowAchievements(true)}
            />
          )}
          {selectedTab === 'achievements' && (
            <AchievementsTab onShowModal={() => setShowAchievements(true)} />
          )}
          {selectedTab === 'leaderboard' && (
            <LeaderboardTab 
              leaderboard={leaderboard} 
              isLoading={leaderboardLoading}
            />
          )}
          {selectedTab === 'challenges' && (
            <ChallengesTab onXPGain={showXPGain} />
          )}
          {selectedTab === 'rewards' && (
            <RewardsTab 
              rewards={rewards} 
              isLoading={rewardsLoading}
            />
          )}
        </div>
      </div>

      {/* Modals */}
      <AchievementsModal
        isOpen={showAchievements}
        onClose={() => setShowAchievements(false)}
      />

      {/* Notifications */}
      <XPNotification
        notifications={notifications}
        onRemove={removeNotification}
      />
    </div>
  );
};

const OverviewTab = ({ stats, isLoading, onShowAchievements }) => {
  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner size="lg" text="Загрузка статистики..." />
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Progress Card */}
      <div className="lg:col-span-2">
        <ProgressCard />
      </div>

      {/* Quick Stats */}
      <div className="space-y-4">
        <div className="bg-gradient-to-r from-green-50 to-blue-50 p-4 rounded-lg">
          <h3 className="font-semibold text-gray-900 mb-3">Статистика</h3>
          <div className="space-y-3">
            <StatRow label="Общее время обучения" value={`${stats?.totalTimeSpentMinutes || 0} мин`} />
            <StatRow label="Средний балл викторин" value={`${stats?.averageQuizScore || 0}%`} />
            <StatRow label="Уровень вовлеченности" value={stats?.engagementLevel || 'Низкий'} />
            <StatRow label="Эффективность обучения" value={`${stats?.learningEfficiency || 0}%`} />
          </div>
        </div>

        <button
          onClick={onShowAchievements}
          className="w-full bg-gradient-to-r from-yellow-400 to-orange-500 hover:from-yellow-500 hover:to-orange-600 text-white font-medium py-3 px-4 rounded-lg transition-all"
        >
          🏆 Все достижения
        </button>
      </div>
    </div>
  );
};

const StatRow = ({ label, value }) => (
  <div className="flex justify-between items-center">
    <span className="text-sm text-gray-600">{label}:</span>
    <span className="text-sm font-medium text-gray-900">{value}</span>
  </div>
);

const AchievementsTab = ({ onShowModal }) => {
  return (
    <div className="text-center py-12">
      <TrophyIcon className="h-16 w-16 text-yellow-500 mx-auto mb-4" />
      <h3 className="text-xl font-semibold text-gray-900 mb-2">Ваши достижения</h3>
      <p className="text-gray-600 mb-6">
        Отслеживайте свой прогресс и разблокируйте новые достижения
      </p>
      <button
        onClick={onShowModal}
        className="bg-gradient-to-r from-yellow-400 to-orange-500 hover:from-yellow-500 hover:to-orange-600 text-white font-medium py-3 px-6 rounded-lg transition-all"
      >
        Посмотреть все достижения
      </button>
    </div>
  );
};

const LeaderboardTab = ({ leaderboard, isLoading }) => {
  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner size="lg" text="Загрузка рейтинга..." />
      </div>
    );
  }

  return (
    <div>
      <h3 className="text-lg font-semibold text-gray-900 mb-6">Топ пользователей</h3>
      <div className="space-y-3">
        {leaderboard?.leaderboard?.map((user, index) => (
          <div
            key={user.id}
            className={`flex items-center space-x-4 p-4 rounded-lg ${
              index < 3 
                ? 'bg-gradient-to-r from-yellow-50 to-orange-50 border border-yellow-200'
                : 'bg-gray-50'
            }`}
          >
            <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm ${
              index === 0 ? 'bg-yellow-400 text-white' :
              index === 1 ? 'bg-gray-400 text-white' :
              index === 2 ? 'bg-orange-400 text-white' : 'bg-gray-200 text-gray-600'
            }`}>
              {index + 1}
            </div>
            
            <div className="flex-1">
              <p className="font-medium text-gray-900">{user.displayName}</p>
              <p className="text-sm text-gray-600">Уровень {user.level}</p>
            </div>
            
            <div className="text-right">
              <p className="font-semibold text-gray-900">{user.experience} XP</p>
              <p className="text-xs text-gray-500">🔥 {user.streakDays} дней</p>
            </div>
          </div>
        ))}
      </div>

      {leaderboard?.userPosition && (
        <div className="mt-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
          <p className="text-sm text-blue-800">
            Ваша позиция: <span className="font-semibold">#{leaderboard.userPosition}</span>
          </p>
        </div>
      )}
    </div>
  );
};

const ChallengesTab = ({ onXPGain }) => {
  return (
    <div>
      <DailyChallenges onXPGain={onXPGain} />
    </div>
  );
};

const RewardsTab = ({ rewards, isLoading }) => {
  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner size="lg" text="Загрузка наград..." />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Current Progress */}
      <div className="bg-gradient-to-r from-blue-50 to-purple-50 p-6 rounded-lg">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Текущий прогресс</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="text-center">
            <p className="text-2xl font-bold text-blue-600">{rewards?.currentLevel}</p>
            <p className="text-sm text-gray-600">Уровень</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-purple-600">{rewards?.currentXP}</p>
            <p className="text-sm text-gray-600">Общий XP</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-green-600">{rewards?.xpToNextLevel}</p>
            <p className="text-sm text-gray-600">XP до уровня</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-orange-600">{rewards?.progressToNextLevel}%</p>
            <p className="text-sm text-gray-600">Прогресс</p>
          </div>
        </div>

        <div className="mt-4">
          <div className="w-full bg-gray-200 rounded-full h-3">
            <div 
              className="bg-gradient-to-r from-blue-500 to-purple-600 h-3 rounded-full transition-all duration-500"
              style={{ width: `${rewards?.progressToNextLevel || 0}%` }}
            ></div>
          </div>
        </div>
      </div>

      {/* Upcoming Rewards */}
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Будущие награды</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {rewards?.levelRewards?.slice(0, 4).map((reward) => (
            <div key={reward.level} className="p-4 border border-gray-200 rounded-lg">
              <div className="flex items-center justify-between mb-2">
                <h4 className="font-semibold text-gray-900">Уровень {reward.level}</h4>
                <span className="text-sm text-gray-500">{reward.xpRequired} XP</span>
              </div>
              <ul className="text-sm text-gray-600 space-y-1">
                {reward.rewards.map((rewardText, index) => (
                  <li key={index} className="flex items-center space-x-2">
                    <span className="w-1.5 h-1.5 bg-blue-500 rounded-full"></span>
                    <span>{rewardText}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      {/* Nearby Achievements */}
      {rewards?.nearbyAchievements?.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Близкие достижения</h3>
          <div className="space-y-3">
            {rewards.nearbyAchievements.map((achievement) => (
              <div key={achievement.id} className="p-4 border border-gray-200 rounded-lg">
                <div className="flex items-center space-x-3">
                  <span className="text-2xl">{achievement.icon}</span>
                  <div className="flex-1">
                    <h4 className="font-medium text-gray-900">{achievement.title}</h4>
                    <p className="text-sm text-gray-600 mb-2">{achievement.description}</p>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div 
                        className="bg-blue-500 h-2 rounded-full"
                        style={{ width: `${achievement.progressPercentage}%` }}
                      ></div>
                    </div>
                    <p className="text-xs text-gray-500 mt-1">
                      {achievement.currentProgress}/{achievement.condition.value} ({achievement.progressPercentage}%)
                    </p>
                  </div>
                  <span className="text-sm font-medium text-green-600">
                    +{achievement.xpReward} XP
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default GamificationPage;


