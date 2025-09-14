import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  TrendingUpIcon,
  TrendingDownIcon,
  SearchIcon,
  StarIcon,
  ChartBarIcon,
} from '@heroicons/react/outline';
import api from '../../utils/api';
import LoadingSpinner from '../../components/UI/LoadingSpinner';

const Market = () => {
  const [selectedTab, setSelectedTab] = useState('stocks');
  const [searchQuery, setSearchQuery] = useState('');

  const { data: marketOverview, isLoading } = useQuery(
    ['market-overview', selectedTab],
    () => api.get(`/market/overview?assetType=${selectedTab.toUpperCase()}`).then(res => res.data),
    { staleTime: 30 * 1000 }
  );

  const { data: sentiment } = useQuery(
    ['market-sentiment', selectedTab],
    () => api.get(`/market/sentiment?assetType=${selectedTab.toUpperCase()}`).then(res => res.data),
    { staleTime: 5 * 60 * 1000 }
  );

  const tabs = [
    { id: 'stocks', name: 'Акции', icon: '📈' },
    { id: 'crypto', name: 'Криптовалюты', icon: '₿' },
    { id: 'etf', name: 'ETF', icon: '📊' },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-indigo-500 to-purple-600 rounded-lg p-6 text-white">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold mb-2">📊 Анализ рынка</h1>
            <p className="text-indigo-100">
              Актуальные котировки, AI анализ и рыночные тренды
            </p>
          </div>
          {sentiment && (
            <div className="hidden md:block text-right">
              <p className="text-lg font-semibold">
                Настроение: {getSentimentText(sentiment.sentiment)}
              </p>
              <p className="text-indigo-200 text-sm">
                Уверенность: {Math.round((sentiment.confidence || 0) * 100)}%
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Market Sentiment */}
      {sentiment && (
        <div className={`rounded-lg p-6 border-2 ${getSentimentColor(sentiment.sentiment)}`}>
          <div className="flex items-center space-x-3 mb-4">
            <span className="text-2xl">{getSentimentEmoji(sentiment.sentiment)}</span>
            <div>
              <h3 className="text-lg font-semibold text-gray-900">
                Рыночное настроение: {getSentimentText(sentiment.sentiment)}
              </h3>
              <p className="text-sm text-gray-600">
                AI анализ на основе новостей и данных
              </p>
            </div>
          </div>
          
          {sentiment.analysis && (
            <p className="text-gray-700 mb-4">{sentiment.analysis}</p>
          )}
          
          {sentiment.recommendations && sentiment.recommendations.length > 0 && (
            <div>
              <h4 className="font-medium text-gray-900 mb-2">Рекомендации:</h4>
              <ul className="space-y-1">
                {sentiment.recommendations.map((rec, index) => (
                  <li key={index} className="text-sm text-gray-700">• {rec}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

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
                  <span>{tab.icon}</span>
                  <span>{tab.name}</span>
                </div>
              </button>
            ))}
          </nav>
        </div>

        {/* Search */}
        <div className="p-6 border-b border-gray-200">
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <SearchIcon className="h-5 w-5 text-gray-400" />
            </div>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
              placeholder={`Поиск ${tabs.find(t => t.id === selectedTab)?.name.toLowerCase()}...`}
            />
          </div>
        </div>

        {/* Content */}
        <div className="p-6">
          {isLoading ? (
            <div className="flex items-center justify-center h-64">
              <LoadingSpinner size="lg" text="Загрузка данных..." />
            </div>
          ) : (
            <div className="space-y-6">
              {/* Top Movers */}
              <TopMoversSection 
                movers={marketOverview?.topMovers || []}
                searchQuery={searchQuery}
              />
              
              {/* News */}
              <NewsSection news={marketOverview?.news || []} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const TopMoversSection = ({ movers, searchQuery }) => {
  const filteredMovers = movers.filter(mover =>
    mover.symbol.toLowerCase().includes(searchQuery.toLowerCase()) ||
    mover.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div>
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Активные позиции</h3>
      
      {filteredMovers.length === 0 ? (
        <div className="text-center py-8">
          <ChartBarIcon className="h-12 w-12 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500">
            {searchQuery ? 'Активы не найдены' : 'Нет данных'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredMovers.map((mover) => (
            <AssetCard key={mover.symbol} asset={mover} />
          ))}
        </div>
      )}
    </div>
  );
};

const AssetCard = ({ asset }) => {
  const isPositive = asset.changePercent >= 0;

  return (
    <div className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow cursor-pointer">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center">
            <span className="text-sm font-medium text-gray-600">
              {asset.symbol.slice(0, 2)}
            </span>
          </div>
          <div>
            <h4 className="font-medium text-gray-900">{asset.symbol}</h4>
            <p className="text-xs text-gray-500">{asset.name}</p>
          </div>
        </div>
        
        <button className="p-1 hover:bg-gray-100 rounded">
          <StarIcon className="h-4 w-4 text-gray-400" />
        </button>
      </div>

      <div className="flex items-center justify-between">
        <div>
          <p className="text-lg font-semibold text-gray-900">
            {asset.price.toLocaleString()} ₽
          </p>
          <div className={`flex items-center space-x-1 ${
            isPositive ? 'text-green-600' : 'text-red-600'
          }`}>
            {isPositive ? (
              <TrendingUpIcon className="h-4 w-4" />
            ) : (
              <TrendingDownIcon className="h-4 w-4" />
            )}
            <span className="text-sm font-medium">
              {isPositive ? '+' : ''}{asset.changePercent.toFixed(2)}%
            </span>
          </div>
        </div>
        
        <div className="text-right">
          <p className="text-sm text-gray-600">
            {isPositive ? '+' : ''}{asset.change?.toFixed(2)} ₽
          </p>
          <p className="text-xs text-gray-500">24ч</p>
        </div>
      </div>

      {/* Mini Chart Placeholder */}
      <div className="mt-3 h-8 bg-gray-50 rounded flex items-end justify-center space-x-1">
        {[...Array(8)].map((_, i) => (
          <div
            key={i}
            className={`w-1 rounded-t ${
              isPositive ? 'bg-green-400' : 'bg-red-400'
            }`}
            style={{ height: `${Math.random() * 20 + 10}px` }}
          ></div>
        ))}
      </div>
    </div>
  );
};

const NewsSection = ({ news }) => {
  return (
    <div>
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Новости рынка</h3>
      
      {news.length === 0 ? (
        <p className="text-gray-500 text-center py-8">Нет свежих новостей</p>
      ) : (
        <div className="space-y-4">
          {news.map((article) => (
            <div
              key={article.id}
              className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition-colors"
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <h4 className="font-medium text-gray-900 mb-2">
                    {article.title}
                  </h4>
                  <p className="text-sm text-gray-600 mb-3">
                    {article.summary}
                  </p>
                  <div className="flex items-center space-x-4 text-xs text-gray-500">
                    <span>{article.source}</span>
                    <span>{new Date(article.publishedAt).toLocaleDateString('ru-RU')}</span>
                    {article.sentiment && (
                      <span className={`px-2 py-1 rounded-full ${
                        article.sentiment === 'POSITIVE' ? 'bg-green-100 text-green-700' :
                        article.sentiment === 'NEGATIVE' ? 'bg-red-100 text-red-700' :
                        'bg-gray-100 text-gray-700'
                      }`}>
                        {getSentimentText(article.sentiment)}
                      </span>
                    )}
                  </div>
                </div>
                
                {article.impactedSymbols && article.impactedSymbols.length > 0 && (
                  <div className="ml-4">
                    <div className="flex flex-wrap gap-1">
                      {article.impactedSymbols.slice(0, 3).map((symbol) => (
                        <span
                          key={symbol}
                          className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded"
                        >
                          {symbol}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

// Helper functions
const getSentimentText = (sentiment) => {
  switch (sentiment) {
    case 'VERY_POSITIVE': return 'Очень позитивное';
    case 'POSITIVE': return 'Позитивное';
    case 'NEUTRAL': return 'Нейтральное';
    case 'NEGATIVE': return 'Негативное';
    case 'VERY_NEGATIVE': return 'Очень негативное';
    default: return 'Неизвестно';
  }
};

const getSentimentEmoji = (sentiment) => {
  switch (sentiment) {
    case 'VERY_POSITIVE': return '🚀';
    case 'POSITIVE': return '😊';
    case 'NEUTRAL': return '😐';
    case 'NEGATIVE': return '😕';
    case 'VERY_NEGATIVE': return '😰';
    default: return '❓';
  }
};

const getSentimentColor = (sentiment) => {
  switch (sentiment) {
    case 'VERY_POSITIVE': return 'bg-green-50 border-green-300';
    case 'POSITIVE': return 'bg-green-50 border-green-200';
    case 'NEUTRAL': return 'bg-gray-50 border-gray-200';
    case 'NEGATIVE': return 'bg-red-50 border-red-200';
    case 'VERY_NEGATIVE': return 'bg-red-50 border-red-300';
    default: return 'bg-gray-50 border-gray-200';
  }
};

export default Market;


