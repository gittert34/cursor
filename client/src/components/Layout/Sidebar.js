import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { 
  HomeIcon,
  AcademicCapIcon,
  ChartBarIcon,
  TrendingUpIcon,
  ChatIcon,
  TrophyIcon,
  CogIcon,
  QuestionMarkCircleIcon,
} from '@heroicons/react/outline';

const Sidebar = () => {
  const location = useLocation();

  const navigation = [
    {
      name: 'Главная',
      href: '/dashboard',
      icon: HomeIcon,
      description: 'Обзор финансов и прогресса',
    },
    {
      name: 'Обучение',
      href: '/lessons',
      icon: AcademicCapIcon,
      description: 'Уроки финансовой грамотности',
    },
    {
      name: 'Портфель',
      href: '/portfolio',
      icon: ChartBarIcon,
      description: 'Виртуальные инвестиции',
    },
    {
      name: 'Рынок',
      href: '/market',
      icon: TrendingUpIcon,
      description: 'Анализ рынка и котировки',
    },
    {
      name: 'AI Помощник',
      href: '/chat',
      icon: ChatIcon,
      description: 'Чат с финансовым ассистентом',
    },
    {
      name: 'Достижения',
      href: '/gamification',
      icon: TrophyIcon,
      description: 'Прогресс и геймификация',
    },
  ];

  const secondaryNavigation = [
    {
      name: 'Помощь',
      href: '/help',
      icon: QuestionMarkCircleIcon,
    },
    {
      name: 'Настройки',
      href: '/settings',
      icon: CogIcon,
    },
  ];

  const isActivePath = (href) => {
    if (href === '/dashboard') {
      return location.pathname === '/' || location.pathname === '/dashboard';
    }
    return location.pathname.startsWith(href);
  };

  return (
    <div className="hidden md:flex md:w-64 md:flex-col md:fixed md:inset-y-0 pt-16">
      <div className="flex-1 flex flex-col min-h-0 bg-white border-r border-gray-200">
        <div className="flex-1 flex flex-col pt-5 pb-4 overflow-y-auto">
          <nav className="mt-5 flex-1 px-2 space-y-1">
            {navigation.map((item) => {
              const isActive = isActivePath(item.href);
              return (
                <Link
                  key={item.name}
                  to={item.href}
                  className={`${
                    isActive
                      ? 'bg-blue-50 border-r-2 border-blue-500 text-blue-700'
                      : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                  } group flex items-center px-2 py-3 text-sm font-medium rounded-l-md transition-colors duration-200`}
                >
                  <item.icon
                    className={`${
                      isActive ? 'text-blue-500' : 'text-gray-400 group-hover:text-gray-500'
                    } mr-3 flex-shrink-0 h-5 w-5`}
                  />
                  <div className="flex-1">
                    <div className="font-medium">{item.name}</div>
                    {item.description && (
                      <div className="text-xs text-gray-500 mt-0.5">
                        {item.description}
                      </div>
                    )}
                  </div>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Secondary navigation */}
        <div className="flex-shrink-0 border-t border-gray-200 p-4">
          <div className="space-y-1">
            {secondaryNavigation.map((item) => {
              const isActive = isActivePath(item.href);
              return (
                <Link
                  key={item.name}
                  to={item.href}
                  className={`${
                    isActive
                      ? 'bg-gray-100 text-gray-900'
                      : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                  } group flex items-center px-2 py-2 text-sm font-medium rounded-md`}
                >
                  <item.icon className="text-gray-400 group-hover:text-gray-500 mr-3 flex-shrink-0 h-4 w-4" />
                  {item.name}
                </Link>
              );
            })}
          </div>

          {/* Progress indicator */}
          <div className="mt-6 p-3 bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-gray-700">Прогресс обучения</span>
              <span className="text-sm text-gray-500">65%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div 
                className="bg-gradient-to-r from-blue-500 to-purple-600 h-2 rounded-full transition-all duration-300"
                style={{ width: '65%' }}
              ></div>
            </div>
            <p className="text-xs text-gray-600 mt-2">
              Завершено 13 из 20 уроков
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;
