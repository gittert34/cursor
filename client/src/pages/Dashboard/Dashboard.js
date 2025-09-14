import React from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { 
  TrendingUpIcon, 
  AcademicCapIcon, 
  ChartBarIcon,
  CurrencyDollarIcon,
  FireIcon,
  StarIcon,
} from '@heroicons/react/outline';
import api from '../../utils/api';
import LoadingSpinner from '../../components/UI/LoadingSpinner';

const Dashboard = () => {
  const { data: portfolioData, isLoading: portfolioLoading } = useQuery(
    'portfolio',
    () => api.get('/portfolio').then(res => res.data)
  );

  const { data: progressData, isLoading: progressLoading } = useQuery(
    'learning-progress',
    () => api.get('/lessons/progress/summary').then(res => res.data)
  );

  const { data: marketData, isLoading: marketLoading } = useQuery(
    'market-overview',
    () => api.get('/market/overview').then(res => res.data)
  );

  if (portfolioLoading || progressLoading || marketLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div className="bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg p-6 text-white">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold mb-2">
              Добро пожаловать в FinLit AI! 👋
            </h1>
            <p className="text-blue-100 mb-4">
              Продолжайте изучать финансы и инвестиции с помощью нашего AI помощника
            </p>
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <FireIcon className="h-5 w-5 text-orange-300" />
                <span className="text-sm">Серия: 5 дней</span>
              </div>
              <div className="flex items-center space-x-2">
                <StarIcon className="h-5 w-5 text-yellow-300" />
                <span className="text-sm">Уровень 3</span>
              </div>
            </div>
          </div>
          <div className="hidden md:block">
            <img 
              src="/api/placeholder/120/120" 
              alt="Financial Learning" 
              className="w-24 h-24 rounded-full bg-white bg-opacity-20 p-4"
            />
          </div>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <StatsCard
          title="Портфель"
          value={`${portfolioData?.totalValue?.toLocaleString() || '0'} ₽`}
          change={portfolioData?.totalReturnPercent || 0}
          icon={ChartBarIcon}
          color="green"
        />
        <StatsCard
          title="Прогресс обучения"
          value={`${progressData?.completedLessons || 0}/${progressData?.totalLessons || 0}`}
          change={((progressData?.completedLessons || 0) / (progressData?.totalLessons || 1)) * 100}
          icon={AcademicCapIcon}
          color="blue"
          isPercentage={false}
        />
        <StatsCard
          title="Доходность"
          value={`${portfolioData?.totalReturn?.toFixed(0) || '0'} ₽`}
          change={portfolioData?.totalReturnPercent || 0}
          icon={TrendingUpIcon}
          color="purple"
        />
        <StatsCard
          title="XP Очки"
          value="1,250"
          change={15}
          icon={CurrencyDollarIcon}
          color="yellow"
        />
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Learning Progress */}
        <div className="lg:col-span-2">
          <LearningProgressCard progressData={progressData} />
        </div>

        {/* Portfolio Summary */}
        <div>
          <PortfolioSummaryCard portfolioData={portfolioData} />
        </div>
      </div>

      {/* Bottom Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Market Highlights */}
        <MarketHighlightsCard marketData={marketData} />

        {/* Recent Activities */}
        <RecentActivitiesCard />
      </div>

      {/* AI Recommendations */}
      <AIRecommendationsCard />
    </div>
  );
};

const StatsCard = ({ title, value, change, icon: Icon, color, isPercentage = true }) => {
  const colorClasses = {
    green: 'bg-green-50 text-green-600',
    blue: 'bg-blue-50 text-blue-600',
    purple: 'bg-purple-50 text-purple-600',
    yellow: 'bg-yellow-50 text-yellow-600',
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-600">{title}</p>
          <p className="text-2xl font-bold text-gray-900">{value}</p>
          <p className={`text-xs ${change >= 0 ? 'text-green-600' : 'text-red-600'} font-medium`}>
            {change >= 0 ? '+' : ''}{change.toFixed(1)}{isPercentage ? '%' : ''}
          </p>
        </div>
        <div className={`p-3 rounded-lg ${colorClasses[color]}`}>
          <Icon className="h-6 w-6" />
        </div>
      </div>
    </div>
  );
};

const LearningProgressCard = ({ progressData }) => {
  const progressPercentage = ((progressData?.completedLessons || 0) / (progressData?.totalLessons || 1)) * 100;

  return (
    <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-900">Прогресс обучения</h3>
        <Link 
          to="/lessons"
          className="text-sm text-blue-600 hover:text-blue-500 font-medium"
        >
          Смотреть все
        </Link>
      </div>

      <div className="space-y-4">
        <div>
          <div className="flex justify-between text-sm text-gray-600 mb-2">
            <span>Общий прогресс</span>
            <span>{progressPercentage.toFixed(0)}%</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div 
              className="bg-gradient-to-r from-blue-500 to-purple-600 h-2 rounded-full transition-all duration-500"
              style={{ width: `${progressPercentage}%` }}
            ></div>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-4 text-center">
          <div>
            <p className="text-2xl font-bold text-gray-900">{progressData?.completedModules || 0}</p>
            <p className="text-xs text-gray-600">Модулей завершено</p>
          </div>
          <div>
            <p className="text-2xl font-bold text-gray-900">{progressData?.passedQuizzes || 0}</p>
            <p className="text-xs text-gray-600">Викторин пройдено</p>
          </div>
          <div>
            <p className="text-2xl font-bold text-gray-900">{progressData?.learningStreak || 0}</p>
            <p className="text-xs text-gray-600">Дней подряд</p>
          </div>
        </div>

        <div className="border-t pt-4">
          <h4 className="text-sm font-medium text-gray-900 mb-3">Рекомендуемые уроки</h4>
          <div className="space-y-2">
            <LessonItem 
              title="Диверсификация портфеля"
              duration="15 мин"
              difficulty="Средний"
            />
            <LessonItem 
              title="Анализ финансовых отчетов"
              duration="20 мин"
              difficulty="Продвинутый"
            />
          </div>
        </div>
      </div>
    </div>
  );
};

const LessonItem = ({ title, duration, difficulty }) => (
  <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors cursor-pointer">
    <div>
      <p className="text-sm font-medium text-gray-900">{title}</p>
      <p className="text-xs text-gray-500">{duration} • {difficulty}</p>
    </div>
    <div className="flex items-center space-x-2">
      <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded-full">
        Новый
      </span>
    </div>
  </div>
);

const PortfolioSummaryCard = ({ portfolioData }) => {
  return (
    <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-900">Портфель</h3>
        <Link 
          to="/portfolio"
          className="text-sm text-blue-600 hover:text-blue-500 font-medium"
        >
          Подробнее
        </Link>
      </div>

      <div className="space-y-4">
        <div className="text-center">
          <p className="text-3xl font-bold text-gray-900">
            {portfolioData?.totalValue?.toLocaleString() || '10,000'} ₽
          </p>
          <p className={`text-sm font-medium ${
            (portfolioData?.totalReturnPercent || 0) >= 0 ? 'text-green-600' : 'text-red-600'
          }`}>
            {(portfolioData?.totalReturnPercent || 0) >= 0 ? '+' : ''}
            {(portfolioData?.totalReturnPercent || 0).toFixed(2)}% за все время
          </p>
        </div>

        <div className="border-t pt-4">
          <h4 className="text-sm font-medium text-gray-900 mb-3">Топ позиции</h4>
          <div className="space-y-2">
            <PositionItem symbol="SBER" name="Сбербанк" value="25,430 ₽" change={2.3} />
            <PositionItem symbol="YNDX" name="Яндекс" value="18,250 ₽" change={-1.2} />
            <PositionItem symbol="BTC" name="Bitcoin" value="15,800 ₽" change={5.7} />
          </div>
        </div>
      </div>
    </div>
  );
};

const PositionItem = ({ symbol, name, value, change }) => (
  <div className="flex items-center justify-between">
    <div className="flex items-center space-x-2">
      <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center">
        <span className="text-xs font-medium text-gray-600">{symbol.slice(0, 2)}</span>
      </div>
      <div>
        <p className="text-sm font-medium text-gray-900">{symbol}</p>
        <p className="text-xs text-gray-500">{name}</p>
      </div>
    </div>
    <div className="text-right">
      <p className="text-sm font-medium text-gray-900">{value}</p>
      <p className={`text-xs ${change >= 0 ? 'text-green-600' : 'text-red-600'}`}>
        {change >= 0 ? '+' : ''}{change}%
      </p>
    </div>
  </div>
);

const MarketHighlightsCard = ({ marketData }) => {
  return (
    <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-900">Обзор рынка</h3>
        <Link 
          to="/market"
          className="text-sm text-blue-600 hover:text-blue-500 font-medium"
        >
          Перейти к рынку
        </Link>
      </div>

      <div className="space-y-3">
        {marketData?.topMovers?.slice(0, 4).map((stock, index) => (
          <div key={index} className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center">
                <span className="text-xs font-medium text-gray-600">
                  {stock.symbol.slice(0, 2)}
                </span>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-900">{stock.symbol}</p>
                <p className="text-xs text-gray-500">{stock.name}</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-sm font-medium text-gray-900">
                {stock.price?.toLocaleString()} ₽
              </p>
              <p className={`text-xs ${stock.changePercent >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                {stock.changePercent >= 0 ? '+' : ''}{stock.changePercent?.toFixed(2)}%
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

const RecentActivitiesCard = () => {
  const activities = [
    { type: 'lesson', title: 'Завершен урок "Основы бюджетирования"', time: '2 часа назад' },
    { type: 'trade', title: 'Куплено 10 акций SBER', time: '5 часов назад' },
    { type: 'achievement', title: 'Получен бейдж "Первые шаги"', time: '1 день назад' },
    { type: 'quiz', title: 'Пройдена викторина по инвестициям', time: '2 дня назад' },
  ];

  const getIcon = (type) => {
    switch (type) {
      case 'lesson': return '📚';
      case 'trade': return '💰';
      case 'achievement': return '🏆';
      case 'quiz': return '🧠';
      default: return '📊';
    }
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Последние активности</h3>
      
      <div className="space-y-3">
        {activities.map((activity, index) => (
          <div key={index} className="flex items-start space-x-3">
            <div className="flex-shrink-0">
              <span className="text-lg">{getIcon(activity.type)}</span>
            </div>
            <div className="flex-1">
              <p className="text-sm text-gray-900">{activity.title}</p>
              <p className="text-xs text-gray-500">{activity.time}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

const AIRecommendationsCard = () => {
  return (
    <div className="bg-gradient-to-r from-purple-50 to-blue-50 p-6 rounded-lg border border-purple-200">
      <div className="flex items-center space-x-3 mb-4">
        <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-blue-500 rounded-full flex items-center justify-center">
          <span className="text-white text-lg">🤖</span>
        </div>
        <div>
          <h3 className="text-lg font-semibold text-gray-900">AI Рекомендации</h3>
          <p className="text-sm text-gray-600">Персональные советы на основе вашей активности</p>
        </div>
      </div>
      
      <div className="space-y-3">
        <div className="bg-white p-4 rounded-lg border border-gray-200">
          <p className="text-sm text-gray-800 mb-2">
            💡 Рекомендуем изучить урок "Диверсификация портфеля" - это поможет снизить риски ваших инвестиций.
          </p>
          <Link 
            to="/lessons"
            className="text-sm text-blue-600 hover:text-blue-500 font-medium"
          >
            Начать урок →
          </Link>
        </div>
        
        <div className="bg-white p-4 rounded-lg border border-gray-200">
          <p className="text-sm text-gray-800 mb-2">
            📈 Ваш портфель показывает хорошие результаты! Возможно, стоит рассмотреть реинвестирование прибыли.
          </p>
          <Link 
            to="/chat"
            className="text-sm text-blue-600 hover:text-blue-500 font-medium"
          >
            Обсудить с AI →
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;


