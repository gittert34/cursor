import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { StarIcon, TrophyIcon } from '@heroicons/react/solid';

// Компонент для отображения уведомлений о получении XP и достижениях
const XPNotification = ({ notifications, onRemove }) => {
  return (
    <div className="fixed top-20 right-4 z-50 space-y-2">
      <AnimatePresence>
        {notifications.map((notification) => (
          <NotificationItem
            key={notification.id}
            notification={notification}
            onRemove={onRemove}
          />
        ))}
      </AnimatePresence>
    </div>
  );
};

const NotificationItem = ({ notification, onRemove }) => {
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsVisible(false);
      setTimeout(() => onRemove(notification.id), 300);
    }, notification.duration || 4000);

    return () => clearTimeout(timer);
  }, [notification.id, notification.duration, onRemove]);

  const handleClick = () => {
    setIsVisible(false);
    setTimeout(() => onRemove(notification.id), 300);
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: 100, scale: 0.8 }}
      animate={{ 
        opacity: isVisible ? 1 : 0, 
        x: isVisible ? 0 : 100, 
        scale: isVisible ? 1 : 0.8 
      }}
      exit={{ opacity: 0, x: 100, scale: 0.8 }}
      transition={{ type: "spring", stiffness: 400, damping: 25 }}
      onClick={handleClick}
      className="cursor-pointer"
    >
      {notification.type === 'xp' && (
        <XPNotificationCard notification={notification} />
      )}
      {notification.type === 'achievement' && (
        <AchievementNotificationCard notification={notification} />
      )}
      {notification.type === 'level_up' && (
        <LevelUpNotificationCard notification={notification} />
      )}
    </motion.div>
  );
};

const XPNotificationCard = ({ notification }) => {
  return (
    <div className="bg-gradient-to-r from-blue-500 to-purple-600 text-white p-4 rounded-lg shadow-lg min-w-[300px]">
      <div className="flex items-center space-x-3">
        <div className="flex-shrink-0">
          <div className="w-10 h-10 bg-white bg-opacity-20 rounded-full flex items-center justify-center">
            <StarIcon className="h-6 w-6 text-yellow-300" />
          </div>
        </div>
        <div className="flex-1">
          <p className="font-semibold text-sm">
            +{notification.xp} XP
          </p>
          <p className="text-xs text-blue-100">
            {notification.message || 'Опыт получен!'}
          </p>
        </div>
      </div>
    </div>
  );
};

const AchievementNotificationCard = ({ notification }) => {
  return (
    <div className="bg-gradient-to-r from-yellow-400 to-orange-500 text-white p-4 rounded-lg shadow-lg min-w-[300px]">
      <div className="flex items-center space-x-3">
        <div className="flex-shrink-0">
          <div className="w-12 h-12 bg-white bg-opacity-20 rounded-full flex items-center justify-center">
            <span className="text-2xl">{notification.icon || '🏆'}</span>
          </div>
        </div>
        <div className="flex-1">
          <p className="font-bold text-sm">Достижение разблокировано!</p>
          <p className="font-semibold text-sm">{notification.title}</p>
          <p className="text-xs text-yellow-100">{notification.description}</p>
          <p className="text-xs text-yellow-200 mt-1">+{notification.xp} XP</p>
        </div>
      </div>
    </div>
  );
};

const LevelUpNotificationCard = ({ notification }) => {
  return (
    <div className="bg-gradient-to-r from-green-400 to-blue-500 text-white p-4 rounded-lg shadow-lg min-w-[320px]">
      <div className="flex items-center space-x-3">
        <div className="flex-shrink-0">
          <div className="w-12 h-12 bg-white bg-opacity-20 rounded-full flex items-center justify-center">
            <TrophyIcon className="h-8 w-8 text-yellow-300" />
          </div>
        </div>
        <div className="flex-1">
          <p className="font-bold text-lg">Новый уровень!</p>
          <p className="font-semibold">Уровень {notification.newLevel}</p>
          <p className="text-xs text-green-100">
            +{notification.levelBonus} бонусных XP
          </p>
        </div>
      </div>
      
      {/* Celebration particles effect */}
      <div className="absolute inset-0 pointer-events-none">
        {[...Array(6)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-2 h-2 bg-yellow-300 rounded-full"
            initial={{ 
              opacity: 1,
              x: Math.random() * 280 + 20,
              y: Math.random() * 60 + 20,
              scale: 1
            }}
            animate={{ 
              opacity: 0,
              y: -20,
              scale: 0
            }}
            transition={{ 
              duration: 1.5,
              delay: Math.random() * 0.5
            }}
          />
        ))}
      </div>
    </div>
  );
};

// Hook для управления уведомлениями
export const useXPNotifications = () => {
  const [notifications, setNotifications] = useState([]);

  const addNotification = (notification) => {
    const id = Date.now() + Math.random();
    const newNotification = {
      id,
      ...notification,
    };
    
    setNotifications(prev => [...prev, newNotification]);
    
    return id;
  };

  const removeNotification = (id) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  const showXPGain = (xp, message) => {
    return addNotification({
      type: 'xp',
      xp,
      message,
      duration: 3000,
    });
  };

  const showAchievement = (achievement) => {
    return addNotification({
      type: 'achievement',
      title: achievement.title,
      description: achievement.description,
      icon: achievement.icon,
      xp: achievement.xpReward,
      duration: 5000,
    });
  };

  const showLevelUp = (newLevel, levelBonus) => {
    return addNotification({
      type: 'level_up',
      newLevel,
      levelBonus,
      duration: 4000,
    });
  };

  return {
    notifications,
    removeNotification,
    showXPGain,
    showAchievement,
    showLevelUp,
  };
};

export default XPNotification;




