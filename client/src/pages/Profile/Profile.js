import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  UserIcon,
  CogIcon,
  ChartBarIcon,
  AcademicCapIcon,
  TrophyIcon,
  StarIcon,
} from '@heroicons/react/outline';
import { useAuthStore } from '../../store/authStore';
import api from '../../utils/api';
import LoadingSpinner from '../../components/UI/LoadingSpinner';
import toast from 'react-hot-toast';

const Profile = () => {
  const { user, updateUser } = useAuthStore();
  const [activeTab, setActiveTab] = useState('profile');
  const queryClient = useQueryClient();

  const { data: progress } = useQuery(
    'user-progress',
    () => api.get('/gamification/progress').then(res => res.data),
    { staleTime: 5 * 60 * 1000 }
  );

  const { data: achievements } = useQuery(
    'user-achievements',
    () => api.get('/gamification/achievements').then(res => res.data),
    { staleTime: 10 * 60 * 1000 }
  );

  const tabs = [
    { id: 'profile', name: 'Профиль', icon: UserIcon },
    { id: 'progress', name: 'Прогресс', icon: ChartBarIcon },
    { id: 'achievements', name: 'Достижения', icon: TrophyIcon },
    { id: 'settings', name: 'Настройки', icon: CogIcon },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-500 to-pink-600 rounded-lg p-6 text-white">
        <div className="flex items-center space-x-4">
          <div className="w-20 h-20 bg-white bg-opacity-20 rounded-full flex items-center justify-center">
            <span className="text-3xl font-bold text-white">
              {user?.firstName?.charAt(0)?.toUpperCase()}
            </span>
          </div>
          <div>
            <h1 className="text-3xl font-bold">
              {user?.firstName} {user?.lastName}
            </h1>
            <p className="text-purple-100">
              Уровень {user?.level} • {user?.experience} XP
            </p>
            <div className="flex items-center space-x-4 mt-2">
              <div className="flex items-center space-x-1">
                <StarIcon className="h-4 w-4 text-yellow-300" />
                <span className="text-sm">{progress?.achievements?.length || 0} достижений</span>
              </div>
              <div className="flex items-center space-x-1">
                <AcademicCapIcon className="h-4 w-4 text-blue-300" />
                <span className="text-sm">{progress?.stats?.lessons_completed || 0} уроков</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="border-b border-gray-200">
          <nav className="-mb-px flex space-x-8 px-6">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                  activeTab === tab.id
                    ? 'border-purple-500 text-purple-600'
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
          {activeTab === 'profile' && <ProfileTab user={user} />}
          {activeTab === 'progress' && <ProgressTab progress={progress} />}
          {activeTab === 'achievements' && <AchievementsTab achievements={achievements} />}
          {activeTab === 'settings' && <SettingsTab user={user} updateUser={updateUser} />}
        </div>
      </div>
    </div>
  );
};

const ProfileTab = ({ user }) => {
  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Основная информация</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Имя
            </label>
            <p className="text-gray-900">{user?.firstName}</p>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Фамилия
            </label>
            <p className="text-gray-900">{user?.lastName || 'Не указана'}</p>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Email
            </label>
            <p className="text-gray-900">{user?.email}</p>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Дата регистрации
            </label>
            <p className="text-gray-900">
              {user?.createdAt ? new Date(user.createdAt).toLocaleDateString('ru-RU') : 'Неизвестно'}
            </p>
          </div>
        </div>
      </div>

      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Предпочтения</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Валюта
            </label>
            <p className="text-gray-900">{user?.currency || 'RUB'}</p>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Язык
            </label>
            <p className="text-gray-900">{user?.language === 'ru' ? 'Русский' : user?.language}</p>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Толерантность к риску
            </label>
            <p className="text-gray-900">
              {user?.riskTolerance === 'CONSERVATIVE' ? 'Консервативная' :
               user?.riskTolerance === 'MODERATE' ? 'Умеренная' :
               user?.riskTolerance === 'AGGRESSIVE' ? 'Агрессивная' : 'Не указана'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

const ProgressTab = ({ progress }) => {
  if (!progress) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner size="lg" text="Загрузка прогресса..." />
      </div>
    );
  }

  const { user, stats } = progress;

  return (
    <div className="space-y-6">
      {/* Level Progress */}
      <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Уровень и опыт</h3>
        
        <div className="flex items-center justify-between mb-4">
          <div>
            <p className="text-3xl font-bold text-blue-600">Уровень {user?.level}</p>
            <p className="text-gray-600">{user?.experience} XP</p>
          </div>
          <div className="text-right">
            <p className="text-lg font-semibold text-gray-900">
              {user?.progressToNextLevel?.toFixed(1)}%
            </p>
            <p className="text-sm text-gray-600">до следующего уровня</p>
          </div>
        </div>

        <div className="w-full bg-gray-200 rounded-full h-3">
          <div 
            className="bg-gradient-to-r from-blue-500 to-purple-600 h-3 rounded-full transition-all duration-500"
            style={{ width: `${user?.progressToNextLevel || 0}%` }}
          ></div>
        </div>

        {user?.nextLevelXP && (
          <p className="text-sm text-gray-600 mt-2">
            {user.nextLevelXP - user.experience} XP до уровня {user.level + 1}
          </p>
        )}
      </div>

      {/* Learning Stats */}
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Статистика обучения</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <StatCard
            title="Модулей завершено"
            value={stats?.modules_completed || 0}
            icon="📚"
            color="blue"
          />
          <StatCard
            title="Уроков пройдено"
            value={stats?.lessons_completed || 0}
            icon="🎓"
            color="green"
          />
          <StatCard
            title="Викторин сдано"
            value={stats?.quizzes_passed || 0}
            icon="🧠"
            color="purple"
          />
          <StatCard
            title="Дней подряд"
            value={stats?.learning_streak || 0}
            icon="🔥"
            color="orange"
          />
        </div>
      </div>

      {/* Trading Stats */}
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Торговая активность</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <StatCard
            title="Сделок совершено"
            value={stats?.trades_count || 0}
            icon="💰"
            color="green"
          />
          <StatCard
            title="Активов в портфеле"
            value={stats?.portfolio_diversity || 0}
            icon="📊"
            color="blue"
          />
          <StatCard
            title="Доходность"
            value={`${(stats?.portfolio_return || 0).toFixed(1)}%`}
            icon="📈"
            color="purple"
          />
          <StatCard
            title="AI сообщений"
            value={stats?.ai_messages_sent || 0}
            icon="🤖"
            color="indigo"
          />
        </div>
      </div>
    </div>
  );
};

const StatCard = ({ title, value, icon, color }) => {
  const colorClasses = {
    blue: 'bg-blue-50 text-blue-600',
    green: 'bg-green-50 text-green-600',
    purple: 'bg-purple-50 text-purple-600',
    orange: 'bg-orange-50 text-orange-600',
    indigo: 'bg-indigo-50 text-indigo-600',
  };

  return (
    <div className="bg-white p-4 rounded-lg border border-gray-200">
      <div className={`w-10 h-10 rounded-lg ${colorClasses[color]} flex items-center justify-center mb-2`}>
        <span className="text-lg">{icon}</span>
      </div>
      <p className="text-2xl font-bold text-gray-900">{value}</p>
      <p className="text-sm text-gray-600">{title}</p>
    </div>
  );
};

const AchievementsTab = ({ achievements }) => {
  if (!achievements) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner size="lg" text="Загрузка достижений..." />
      </div>
    );
  }

  const unlockedAchievements = achievements.achievements?.filter(a => a.isUnlocked) || [];
  const recentAchievements = unlockedAchievements
    .sort((a, b) => new Date(b.unlockedAt) - new Date(a.unlockedAt))
    .slice(0, 6);

  return (
    <div className="space-y-6">
      {/* Summary */}
      <div className="bg-yellow-50 rounded-lg p-6 border border-yellow-200">
        <div className="flex items-center space-x-3 mb-4">
          <TrophyIcon className="h-8 w-8 text-yellow-600" />
          <div>
            <h3 className="text-lg font-semibold text-gray-900">Достижения</h3>
            <p className="text-gray-600">
              {achievements.unlockedCount} из {achievements.totalCount} разблокировано
            </p>
          </div>
        </div>
        
        <div className="w-full bg-yellow-200 rounded-full h-2">
          <div 
            className="bg-yellow-500 h-2 rounded-full transition-all duration-500"
            style={{ 
              width: `${(achievements.unlockedCount / achievements.totalCount) * 100}%` 
            }}
          ></div>
        </div>
      </div>

      {/* Recent Achievements */}
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Последние достижения</h3>
        
        {recentAchievements.length === 0 ? (
          <div className="text-center py-8">
            <TrophyIcon className="h-12 w-12 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500">Достижений пока нет</p>
            <p className="text-sm text-gray-400">Продолжайте обучение!</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {recentAchievements.map((achievement) => (
              <div key={achievement.id} className="bg-white p-4 rounded-lg border border-gray-200 shadow-sm">
                <div className="flex items-center space-x-3 mb-2">
                  <span className="text-2xl">{achievement.icon}</span>
                  <div>
                    <h4 className="font-medium text-gray-900">{achievement.title}</h4>
                    <p className="text-xs text-gray-500">
                      {new Date(achievement.unlockedAt).toLocaleDateString('ru-RU')}
                    </p>
                  </div>
                </div>
                <p className="text-sm text-gray-600 mb-2">{achievement.description}</p>
                <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded-full">
                  +{achievement.xpReward} XP
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

const SettingsTab = ({ user, updateUser }) => {
  const [settings, setSettings] = useState({
    firstName: user?.firstName || '',
    lastName: user?.lastName || '',
    currency: user?.currency || 'RUB',
    language: user?.language || 'ru',
    riskTolerance: user?.riskTolerance || 'MODERATE',
  });

  const handleSave = () => {
    // In a real app, you would send this to the server
    updateUser(settings);
    toast.success('Настройки сохранены');
  };

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Персональная информация</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Имя
            </label>
            <input
              type="text"
              value={settings.firstName}
              onChange={(e) => setSettings({...settings, firstName: e.target.value})}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Фамилия
            </label>
            <input
              type="text"
              value={settings.lastName}
              onChange={(e) => setSettings({...settings, lastName: e.target.value})}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            />
          </div>
        </div>
      </div>

      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Предпочтения</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Валюта
            </label>
            <select
              value={settings.currency}
              onChange={(e) => setSettings({...settings, currency: e.target.value})}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            >
              <option value="RUB">Рубль (₽)</option>
              <option value="USD">Доллар ($)</option>
              <option value="EUR">Евро (€)</option>
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Язык
            </label>
            <select
              value={settings.language}
              onChange={(e) => setSettings({...settings, language: e.target.value})}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            >
              <option value="ru">Русский</option>
              <option value="en">English</option>
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Толерантность к риску
            </label>
            <select
              value={settings.riskTolerance}
              onChange={(e) => setSettings({...settings, riskTolerance: e.target.value})}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            >
              <option value="CONSERVATIVE">Консервативная</option>
              <option value="MODERATE">Умеренная</option>
              <option value="AGGRESSIVE">Агрессивная</option>
            </select>
          </div>
        </div>
      </div>

      <div className="flex justify-end">
        <button
          onClick={handleSave}
          className="px-6 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
        >
          Сохранить изменения
        </button>
      </div>
    </div>
  );
};

export default Profile;


