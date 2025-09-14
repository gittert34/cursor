import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  TrendingUpIcon,
  TrendingDownIcon,
  PlusIcon,
  ChartBarIcon,
  CurrencyDollarIcon,
} from '@heroicons/react/outline';
import api from '../../utils/api';
import LoadingSpinner from '../../components/UI/LoadingSpinner';
import toast from 'react-hot-toast';

const Portfolio = () => {
  const [showTradeModal, setShowTradeModal] = useState(false);
  const [selectedAsset, setSelectedAsset] = useState(null);
  const queryClient = useQueryClient();

  const { data: portfolio, isLoading } = useQuery(
    'portfolio',
    () => api.get('/portfolio').then(res => res.data),
    { staleTime: 30 * 1000 } // 30 seconds
  );

  const { data: analysis } = useQuery(
    'portfolio-analysis',
    () => api.get('/portfolio/analysis').then(res => res.data),
    { staleTime: 5 * 60 * 1000 } // 5 minutes
  );

  const tradeMutation = useMutation(
    (tradeData) => api.post('/portfolio/trade', tradeData),
    {
      onSuccess: (data) => {
        toast.success(data.data.message);
        queryClient.invalidateQueries('portfolio');
        setShowTradeModal(false);
        setSelectedAsset(null);
      },
      onError: (error) => {
        toast.error(error.response?.data?.message || 'Ошибка при выполнении сделки');
      }
    }
  );

  const resetMutation = useMutation(
    () => api.post('/portfolio/reset'),
    {
      onSuccess: (data) => {
        toast.success(data.data.message);
        queryClient.invalidateQueries('portfolio');
      }
    }
  );

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner size="lg" text="Загрузка портфеля..." />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-green-500 to-blue-600 rounded-lg p-6 text-white">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold mb-2">📊 Виртуальный портфель</h1>
            <p className="text-green-100">
              Практикуйте инвестиции без риска с виртуальными деньгами
            </p>
          </div>
          <div className="hidden md:block text-right">
            <p className="text-2xl font-bold">
              {portfolio?.totalValue?.toLocaleString() || '0'} ₽
            </p>
            <p className={`text-sm ${
              (portfolio?.totalReturnPercent || 0) >= 0 ? 'text-green-200' : 'text-red-200'
            }`}>
              {(portfolio?.totalReturnPercent || 0) >= 0 ? '+' : ''}
              {(portfolio?.totalReturnPercent || 0).toFixed(2)}% за все время
            </p>
          </div>
        </div>
      </div>

      {/* Portfolio Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <StatsCard
          title="Общая стоимость"
          value={`${portfolio?.totalValue?.toLocaleString() || '0'} ₽`}
          change={portfolio?.totalReturnPercent || 0}
          icon={ChartBarIcon}
          isPercentage={true}
        />
        <StatsCard
          title="Доступные средства"
          value={`${portfolio?.availableCash?.toLocaleString() || '0'} ₽`}
          icon={CurrencyDollarIcon}
        />
        <StatsCard
          title="Доходность"
          value={`${portfolio?.totalReturn?.toLocaleString() || '0'} ₽`}
          change={portfolio?.totalReturnPercent || 0}
          icon={TrendingUpIcon}
          isPercentage={true}
        />
        <StatsCard
          title="Позиций"
          value={portfolio?.positions?.length || 0}
          icon={ChartBarIcon}
        />
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Positions */}
        <div className="lg:col-span-2">
          <PositionsCard 
            positions={portfolio?.positions || []}
            onTrade={(asset) => {
              setSelectedAsset(asset);
              setShowTradeModal(true);
            }}
          />
        </div>

        {/* Trading & Analysis */}
        <div className="space-y-6">
          <QuickTradeCard 
            availableCash={portfolio?.availableCash || 0}
            onTrade={() => setShowTradeModal(true)}
          />
          
          {analysis && (
            <AnalysisCard analysis={analysis} />
          )}
        </div>
      </div>

      {/* Recent Trades */}
      <RecentTradesCard trades={portfolio?.trades || []} />

      {/* Trade Modal */}
      {showTradeModal && (
        <TradeModal
          isOpen={showTradeModal}
          onClose={() => {
            setShowTradeModal(false);
            setSelectedAsset(null);
          }}
          selectedAsset={selectedAsset}
          availableCash={portfolio?.availableCash || 0}
          onTrade={(tradeData) => tradeMutation.mutate(tradeData)}
          isLoading={tradeMutation.isLoading}
        />
      )}

      {/* Reset Button */}
      <div className="flex justify-center">
        <button
          onClick={() => {
            if (window.confirm('Вы уверены, что хотите сбросить портфель? Все позиции будут проданы.')) {
              resetMutation.mutate();
            }
          }}
          disabled={resetMutation.isLoading}
          className="px-4 py-2 text-red-600 border border-red-300 rounded-lg hover:bg-red-50 transition-colors disabled:opacity-50"
        >
          {resetMutation.isLoading ? 'Сброс...' : 'Сбросить портфель'}
        </button>
      </div>
    </div>
  );
};

const StatsCard = ({ title, value, change, icon: Icon, isPercentage = false }) => {
  return (
    <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-600">{title}</p>
          <p className="text-2xl font-bold text-gray-900">{value}</p>
          {change !== undefined && (
            <p className={`text-xs ${change >= 0 ? 'text-green-600' : 'text-red-600'} font-medium`}>
              {change >= 0 ? '+' : ''}{change.toFixed(2)}{isPercentage ? '%' : ''}
            </p>
          )}
        </div>
        <div className="p-3 rounded-lg bg-blue-50 text-blue-600">
          <Icon className="h-6 w-6" />
        </div>
      </div>
    </div>
  );
};

const PositionsCard = ({ positions, onTrade }) => {
  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200">
      <div className="p-6 border-b border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900">Мои позиции</h3>
      </div>
      
      <div className="p-6">
        {positions.length === 0 ? (
          <div className="text-center py-8">
            <ChartBarIcon className="h-12 w-12 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500 mb-4">У вас пока нет позиций</p>
            <button
              onClick={() => onTrade(null)}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Совершить первую сделку
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {positions.map((position) => (
              <div
                key={position.id}
                className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
              >
                <div className="flex items-center space-x-4">
                  <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center">
                    <span className="text-sm font-medium text-gray-600">
                      {position.symbol.slice(0, 2)}
                    </span>
                  </div>
                  <div>
                    <h4 className="font-medium text-gray-900">{position.symbol}</h4>
                    <p className="text-sm text-gray-600">
                      {position.quantity} {position.assetType === 'CRYPTO' ? 'монет' : 'акций'}
                    </p>
                  </div>
                </div>
                
                <div className="text-right">
                  <p className="font-semibold text-gray-900">
                    {position.totalValue?.toLocaleString()} ₽
                  </p>
                  <p className={`text-sm ${
                    (position.unrealizedReturn || 0) >= 0 ? 'text-green-600' : 'text-red-600'
                  }`}>
                    {(position.unrealizedReturn || 0) >= 0 ? '+' : ''}
                    {(position.unrealizedReturn || 0).toLocaleString()} ₽
                  </p>
                </div>
                
                <button
                  onClick={() => onTrade(position)}
                  className="px-3 py-1 text-sm text-blue-600 border border-blue-300 rounded hover:bg-blue-50 transition-colors"
                >
                  Торговать
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

const QuickTradeCard = ({ availableCash, onTrade }) => {
  const popularAssets = [
    { symbol: 'SBER', name: 'Сбербанк', type: 'STOCK', price: 259.50 },
    { symbol: 'BTC', name: 'Bitcoin', type: 'CRYPTO', price: 43250.00 },
    { symbol: 'YNDX', name: 'Яндекс', type: 'STOCK', price: 2450.00 },
  ];

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200">
      <div className="p-6 border-b border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900">Быстрая торговля</h3>
        <p className="text-sm text-gray-600">Доступно: {availableCash.toLocaleString()} ₽</p>
      </div>
      
      <div className="p-6 space-y-3">
        {popularAssets.map((asset) => (
          <div
            key={asset.symbol}
            className="flex items-center justify-between p-3 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors cursor-pointer"
            onClick={() => onTrade(asset)}
          >
            <div>
              <p className="font-medium text-gray-900">{asset.symbol}</p>
              <p className="text-xs text-gray-500">{asset.name}</p>
            </div>
            <div className="text-right">
              <p className="text-sm font-medium">{asset.price.toLocaleString()} ₽</p>
              <p className="text-xs text-green-600">+2.3%</p>
            </div>
          </div>
        ))}
        
        <button
          onClick={() => onTrade(null)}
          className="w-full mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center justify-center space-x-2"
        >
          <PlusIcon className="h-4 w-4" />
          <span>Найти актив</span>
        </button>
      </div>
    </div>
  );
};

const AnalysisCard = ({ analysis }) => {
  return (
    <div className="bg-gradient-to-r from-purple-50 to-blue-50 rounded-lg border border-purple-200 p-6">
      <div className="flex items-center space-x-3 mb-4">
        <div className="w-10 h-10 bg-purple-500 rounded-full flex items-center justify-center">
          <span className="text-white text-lg">🤖</span>
        </div>
        <div>
          <h3 className="font-semibold text-gray-900">AI Анализ</h3>
          <p className="text-sm text-gray-600">Рекомендации для вашего портфеля</p>
        </div>
      </div>
      
      {analysis.analysis && (
        <div className="space-y-3">
          <p className="text-sm text-gray-800">{analysis.analysis.summary}</p>
          
          {analysis.recommendations && analysis.recommendations.length > 0 && (
            <div>
              <p className="text-sm font-medium text-gray-900 mb-2">Рекомендации:</p>
              <ul className="space-y-1">
                {analysis.recommendations.slice(0, 3).map((rec, index) => (
                  <li key={index} className="text-xs text-gray-700">• {rec}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

const RecentTradesCard = ({ trades }) => {
  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200">
      <div className="p-6 border-b border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900">Последние сделки</h3>
      </div>
      
      <div className="p-6">
        {trades.length === 0 ? (
          <p className="text-gray-500 text-center py-4">Сделок пока нет</p>
        ) : (
          <div className="space-y-3">
            {trades.slice(0, 5).map((trade) => (
              <div
                key={trade.id}
                className="flex items-center justify-between py-2"
              >
                <div className="flex items-center space-x-3">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                    trade.type === 'BUY' ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'
                  }`}>
                    {trade.type === 'BUY' ? (
                      <TrendingUpIcon className="h-4 w-4" />
                    ) : (
                      <TrendingDownIcon className="h-4 w-4" />
                    )}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-900">
                      {trade.type === 'BUY' ? 'Покупка' : 'Продажа'} {trade.symbol}
                    </p>
                    <p className="text-xs text-gray-500">
                      {new Date(trade.executedAt).toLocaleDateString('ru-RU')}
                    </p>
                  </div>
                </div>
                
                <div className="text-right">
                  <p className="text-sm font-medium text-gray-900">
                    {trade.quantity} × {trade.price.toLocaleString()} ₽
                  </p>
                  <p className="text-xs text-gray-500">
                    {trade.totalAmount.toLocaleString()} ₽
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

const TradeModal = ({ isOpen, onClose, selectedAsset, availableCash, onTrade, isLoading }) => {
  const [tradeType, setTradeType] = useState('BUY');
  const [symbol, setSymbol] = useState(selectedAsset?.symbol || '');
  const [quantity, setQuantity] = useState('');
  const [assetType, setAssetType] = useState(selectedAsset?.assetType || 'STOCK');

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (!symbol || !quantity || parseFloat(quantity) <= 0) {
      toast.error('Заполните все поля корректно');
      return;
    }

    onTrade({
      symbol: symbol.toUpperCase(),
      type: tradeType,
      quantity: parseFloat(quantity),
      assetType,
    });
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-md w-full">
        <div className="p-6 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">Новая сделка</h3>
        </div>
        
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Тип сделки
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setTradeType('BUY')}
                className={`py-2 px-4 rounded-lg border ${
                  tradeType === 'BUY'
                    ? 'bg-green-100 border-green-300 text-green-700'
                    : 'bg-gray-100 border-gray-300 text-gray-700'
                }`}
              >
                Покупка
              </button>
              <button
                type="button"
                onClick={() => setTradeType('SELL')}
                className={`py-2 px-4 rounded-lg border ${
                  tradeType === 'SELL'
                    ? 'bg-red-100 border-red-300 text-red-700'
                    : 'bg-gray-100 border-gray-300 text-gray-700'
                }`}
              >
                Продажа
              </button>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Символ актива
            </label>
            <input
              type="text"
              value={symbol}
              onChange={(e) => setSymbol(e.target.value)}
              placeholder="SBER, BTC, YNDX..."
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Тип актива
            </label>
            <select
              value={assetType}
              onChange={(e) => setAssetType(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="STOCK">Акция</option>
              <option value="CRYPTO">Криптовалюта</option>
              <option value="ETF">ETF</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Количество
            </label>
            <input
              type="number"
              step="0.01"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              placeholder="1.0"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <div className="bg-gray-50 p-3 rounded-lg">
            <p className="text-sm text-gray-600">
              Доступно: {availableCash.toLocaleString()} ₽
            </p>
          </div>

          <div className="flex space-x-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2 px-4 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Отмена
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className="flex-1 py-2 px-4 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
            >
              {isLoading ? 'Выполнение...' : 'Выполнить'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Portfolio;


