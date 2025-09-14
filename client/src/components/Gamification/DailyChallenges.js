import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { 
  CheckCircleIcon,
  ClockIcon,
  FireIcon,
  GiftIcon,
} from '@heroicons/react/outline';
import { CheckCircleIcon as CheckCircleSolid } from '@heroicons/react/solid';
import api from '../../utils/api';
import LoadingSpinner from '../UI/LoadingSpinner';
import toast from 'react-hot-toast';

const DailyChallenges = ({ onXPGain }) => {
  const [checkedIn, setCheckedIn] = useState(false);
  const queryClient = useQueryClient();

  const { data: challenges, isLoading } = useQuery(
    'daily-challenges',
    () => api.get('/gamification/challenges').then(res => res.data),
    { staleTime: 10 * 60 * 1000 } // 10 minutes
  );

  const checkInMutation = useMutation(
    () => api.post('/gamification/check-in'),
    {
      onSuccess: (data) => {
        setCheckedIn(true);
        queryClient.invalidateQueries('gamification-progress');
        
        if (data.data.xpAwarded > 0) {
          toast.success(`Серия обновлена! +${data.data.xpAwarded} XP`);
          onXPGain?.(data.data.xpAwarded, 'Ежедневная серия');
        } else {
          toast.success('Вы уже отмечались сегодня!');
        }
      },
      onError: (error) => {
        toast.error('Ошибка при отметке');
      }
    }
  );

  const handleCheckIn = () => {
    checkInMutation.mutate();
  };

  if (isLoading) {
    return (
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <LoadingSpinner size="md" text="Загрузка заданий..." />
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-gradient-to-r from-orange-400 to-red-500 rounded-lg flex items-center justify-center">
            <FireIcon className="h-6 w-6 text-white" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-900">Ежедневные задания</h3>
            <p className="text-sm text-gray-600">
              {new Date().toLocaleDateString('ru-RU', { 
                weekday: 'long', 
                day: 'numeric', 
                month: 'long' 
              })}
            </p>
          </div>
        </div>
        
        {/* Daily Check-in Button */}
        <button
          onClick={handleCheckIn}
          disabled={checkedIn || checkInMutation.isLoading}
          className={`flex items-center space-x-2 px-4 py-2 rounded-lg font-medium transition-all ${
            checkedIn 
              ? 'bg-green-100 text-green-700 cursor-not-allowed'
              : 'bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white'
          }`}
        >
          {checkInMutation.isLoading ? (
            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
          ) : checkedIn ? (
            <CheckCircleSolid className="h-4 w-4" />
          ) : (
            <GiftIcon className="h-4 w-4" />
          )}
          <span className="text-sm">
            {checkedIn ? 'Отмечено' : 'Отметиться'}
          </span>
        </button>
      </div>

      {/* Challenges List */}
      <div className="space-y-4">
        {challenges?.challenges?.map((challenge) => (
          <ChallengeItem 
            key={challenge.id} 
            challenge={challenge} 
            onComplete={() => {
              // Handle challenge completion
              queryClient.invalidateQueries('daily-challenges');
              onXPGain?.(challenge.xpReward, challenge.title);
            }}
          />
        ))}
      </div>

      {/* Progress Summary */}
      <div className="mt-6 pt-4 border-t border-gray-200">
        <div className="flex items-center justify-between">
          <span className="text-sm text-gray-600">Прогресс дня:</span>
          <span className="text-sm font-medium text-gray-900">
            {challenges?.challenges?.filter(c => c.progress >= c.target).length || 0} из{' '}
            {challenges?.challenges?.length || 0}
          </span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
          <div 
            className="bg-gradient-to-r from-green-400 to-blue-500 h-2 rounded-full transition-all duration-500"
            style={{ 
              width: `${
                challenges?.challenges?.length > 0 
                  ? (challenges.challenges.filter(c => c.progress >= c.target).length / challenges.challenges.length) * 100
                  : 0
              }%` 
            }}
          ></div>
        </div>
      </div>

      {/* Streak Info */}
      <div className="mt-4 p-3 bg-gradient-to-r from-orange-50 to-red-50 rounded-lg">
        <div className="flex items-center space-x-2">
          <FireIcon className="h-5 w-5 text-orange-500" />
          <span className="text-sm font-medium text-gray-900">
            Серия: 5 дней подряд
          </span>
        </div>
        <p className="text-xs text-gray-600 mt-1">
          Продолжайте заходить каждый день, чтобы получать бонусные XP!
        </p>
      </div>
    </div>
  );
};

const ChallengeItem = ({ challenge, onComplete }) => {
  const isCompleted = challenge.progress >= challenge.target;
  const progressPercent = Math.min((challenge.progress / challenge.target) * 100, 100);

  return (
    <div className={`p-4 rounded-lg border-2 transition-all ${
      isCompleted 
        ? 'border-green-200 bg-green-50' 
        : 'border-gray-200 bg-white hover:border-gray-300'
    }`}>
      <div className="flex items-start space-x-4">
        {/* Challenge Icon */}
        <div className={`flex-shrink-0 w-12 h-12 rounded-lg flex items-center justify-center ${
          isCompleted 
            ? 'bg-green-100 text-green-600' 
            : 'bg-gray-100 text-gray-600'
        }`}>
          {isCompleted ? (
            <CheckCircleSolid className="h-6 w-6" />
          ) : (
            <span className="text-xl">{challenge.icon}</span>
          )}
        </div>

        {/* Challenge Info */}
        <div className="flex-1">
          <div className="flex items-start justify-between">
            <div>
              <h4 className={`font-semibold ${
                isCompleted ? 'text-green-900' : 'text-gray-900'
              }`}>
                {challenge.title}
              </h4>
              <p className={`text-sm ${
                isCompleted ? 'text-green-700' : 'text-gray-600'
              }`}>
                {challenge.description}
              </p>
            </div>
            <div className="text-right">
              <span className={`text-sm font-medium ${
                isCompleted ? 'text-green-600' : 'text-gray-500'
              }`}>
                +{challenge.xpReward} XP
              </span>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="mt-3">
            <div className="flex justify-between text-xs text-gray-500 mb-1">
              <span>Прогресс</span>
              <span>{challenge.progress}/{challenge.target}</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div 
                className={`h-2 rounded-full transition-all duration-300 ${
                  isCompleted 
                    ? 'bg-green-500' 
                    : 'bg-blue-500'
                }`}
                style={{ width: `${progressPercent}%` }}
              ></div>
            </div>
          </div>

          {/* Status */}
          <div className="mt-2 flex items-center justify-between">
            <div className="flex items-center space-x-2">
              {isCompleted ? (
                <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded-full">
                  Завершено
                </span>
              ) : (
                <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded-full">
                  В процессе
                </span>
              )}
            </div>
            
            {!isCompleted && (
              <div className="flex items-center space-x-1 text-xs text-gray-500">
                <ClockIcon className="h-3 w-3" />
                <span>До конца дня</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DailyChallenges;


