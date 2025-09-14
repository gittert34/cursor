import React, { useState, useRef, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  PaperAirplaneIcon,
  PlusIcon,
  ChatIcon,
  UserIcon,
  LightBulbIcon,
} from '@heroicons/react/outline';
import api from '../../utils/api';
import LoadingSpinner from '../../components/UI/LoadingSpinner';
import toast from 'react-hot-toast';

const Chat = () => {
  const [selectedSession, setSelectedSession] = useState(null);
  const [newMessage, setNewMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);
  const queryClient = useQueryClient();

  const { data: sessions, isLoading: sessionsLoading } = useQuery(
    'chat-sessions',
    () => api.get('/chat/sessions').then(res => res.data),
    { staleTime: 5 * 60 * 1000 }
  );

  const { data: messages, isLoading: messagesLoading } = useQuery(
    ['chat-messages', selectedSession],
    () => selectedSession 
      ? api.get(`/chat/sessions/${selectedSession}/messages`).then(res => res.data)
      : Promise.resolve([]),
    { enabled: !!selectedSession }
  );

  const createSessionMutation = useMutation(
    (title) => api.post('/chat/sessions', { title }),
    {
      onSuccess: (data) => {
        queryClient.invalidateQueries('chat-sessions');
        setSelectedSession(data.data.id);
      }
    }
  );

  const sendMessageMutation = useMutation(
    ({ sessionId, content }) => api.post(`/chat/sessions/${sessionId}/messages`, { content }),
    {
      onMutate: () => setIsTyping(true),
      onSuccess: (data) => {
        queryClient.invalidateQueries(['chat-messages', selectedSession]);
        setNewMessage('');
        setIsTyping(false);
        
        // Award XP notification could be added here
        if (data.data.userMessage) {
          toast.success('+2 XP за вопрос AI ассистенту');
        }
      },
      onError: () => {
        setIsTyping(false);
        toast.error('Ошибка при отправке сообщения');
      }
    }
  );

  const quickQuestionMutation = useMutation(
    (question) => api.post('/chat/quick-question', { question }),
    {
      onSuccess: (data) => {
        toast.success('Ответ получен!');
        // Could display answer in a modal or notification
      }
    }
  );

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleCreateSession = () => {
    createSessionMutation.mutate('Новый чат');
  };

  const handleSendMessage = (e) => {
    e.preventDefault();
    
    if (!newMessage.trim()) return;
    
    if (!selectedSession) {
      // Create session and send message
      const sessionTitle = newMessage.slice(0, 50);
      createSessionMutation.mutate(sessionTitle);
      // Message will be sent after session is created
      return;
    }

    sendMessageMutation.mutate({
      sessionId: selectedSession,
      content: newMessage.trim()
    });
  };

  // Auto-send message after session creation
  useEffect(() => {
    if (selectedSession && newMessage.trim() && createSessionMutation.isSuccess) {
      sendMessageMutation.mutate({
        sessionId: selectedSession,
        content: newMessage.trim()
      });
    }
  }, [selectedSession, createSessionMutation.isSuccess]);

  const quickQuestions = [
    "Как начать инвестировать с небольшой суммой?",
    "Что такое диверсификация портфеля?",
    "Как составить личный бюджет?",
    "В чем разница между акциями и облигациями?",
    "Стоит ли инвестировать в криптовалюты?",
    "Как рассчитать доходность инвестиций?"
  ];

  return (
    <div className="flex h-[calc(100vh-8rem)] bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
      {/* Sidebar */}
      <div className="w-80 border-r border-gray-200 flex flex-col">
        {/* Header */}
        <div className="p-4 border-b border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">🤖 AI Ассистент</h2>
            <button
              onClick={handleCreateSession}
              disabled={createSessionMutation.isLoading}
              className="p-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
            >
              <PlusIcon className="h-4 w-4" />
            </button>
          </div>
          
          <div className="bg-blue-50 p-3 rounded-lg">
            <p className="text-sm text-blue-800">
              Задавайте вопросы о финансах, инвестициях и получайте персональные советы!
            </p>
          </div>
        </div>

        {/* Sessions List */}
        <div className="flex-1 overflow-y-auto">
          {sessionsLoading ? (
            <div className="p-4">
              <LoadingSpinner size="md" text="Загрузка чатов..." />
            </div>
          ) : sessions?.length === 0 ? (
            <div className="p-4 text-center text-gray-500">
              <ChatIcon className="h-8 w-8 mx-auto mb-2 text-gray-300" />
              <p className="text-sm">Нет активных чатов</p>
              <p className="text-xs">Создайте новый чат</p>
            </div>
          ) : (
            <div className="p-2 space-y-1">
              {sessions?.map((session) => (
                <button
                  key={session.id}
                  onClick={() => setSelectedSession(session.id)}
                  className={`w-full text-left p-3 rounded-lg transition-colors ${
                    selectedSession === session.id
                      ? 'bg-blue-100 text-blue-900'
                      : 'hover:bg-gray-100 text-gray-700'
                  }`}
                >
                  <p className="font-medium text-sm truncate">
                    {session.title || 'Безымянный чат'}
                  </p>
                  <p className="text-xs text-gray-500 mt-1">
                    {new Date(session.updatedAt).toLocaleDateString('ru-RU')}
                  </p>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Quick Questions */}
        <div className="p-4 border-t border-gray-200">
          <h3 className="text-sm font-medium text-gray-900 mb-2">💡 Популярные вопросы</h3>
          <div className="space-y-1">
            {quickQuestions.slice(0, 3).map((question, index) => (
              <button
                key={index}
                onClick={() => setNewMessage(question)}
                className="w-full text-left text-xs text-gray-600 hover:text-blue-600 p-2 hover:bg-gray-50 rounded transition-colors"
              >
                {question}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Chat Area */}
      <div className="flex-1 flex flex-col">
        {!selectedSession ? (
          <EmptyState onQuestionSelect={setNewMessage} questions={quickQuestions} />
        ) : (
          <>
            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {messagesLoading ? (
                <div className="flex items-center justify-center h-full">
                  <LoadingSpinner size="lg" text="Загрузка сообщений..." />
                </div>
              ) : (
                <>
                  {messages?.map((message) => (
                    <MessageBubble key={message.id} message={message} />
                  ))}
                  
                  {isTyping && (
                    <div className="flex items-start space-x-3">
                      <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center">
                        <span className="text-white text-sm">🤖</span>
                      </div>
                      <div className="bg-gray-100 rounded-lg px-4 py-2">
                        <div className="flex space-x-1">
                          <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                          <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{animationDelay: '0.1s'}}></div>
                          <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
                        </div>
                      </div>
                    </div>
                  )}
                  
                  <div ref={messagesEndRef} />
                </>
              )}
            </div>

            {/* Message Input */}
            <div className="border-t border-gray-200 p-4">
              <form onSubmit={handleSendMessage} className="flex space-x-3">
                <input
                  type="text"
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  placeholder="Задайте вопрос финансовому ассистенту..."
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  disabled={sendMessageMutation.isLoading}
                />
                <button
                  type="submit"
                  disabled={!newMessage.trim() || sendMessageMutation.isLoading}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {sendMessageMutation.isLoading ? (
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <PaperAirplaneIcon className="h-5 w-5" />
                  )}
                </button>
              </form>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

const EmptyState = ({ onQuestionSelect, questions }) => {
  return (
    <div className="flex-1 flex items-center justify-center p-8">
      <div className="text-center max-w-md">
        <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <ChatIcon className="h-8 w-8 text-blue-600" />
        </div>
        
        <h3 className="text-xl font-semibold text-gray-900 mb-2">
          Добро пожаловать в AI чат!
        </h3>
        
        <p className="text-gray-600 mb-6">
          Персональный финансовый консультант готов ответить на ваши вопросы
        </p>

        <div className="space-y-2">
          <p className="text-sm font-medium text-gray-900 mb-3">Попробуйте спросить:</p>
          {questions.slice(0, 4).map((question, index) => (
            <button
              key={index}
              onClick={() => onQuestionSelect(question)}
              className="block w-full text-left p-3 bg-gray-50 hover:bg-gray-100 rounded-lg transition-colors text-sm text-gray-700"
            >
              <LightBulbIcon className="h-4 w-4 inline mr-2 text-yellow-500" />
              {question}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

const MessageBubble = ({ message }) => {
  const isUser = message.role === 'USER';
  
  return (
    <div className={`flex items-start space-x-3 ${isUser ? 'flex-row-reverse space-x-reverse' : ''}`}>
      {/* Avatar */}
      <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
        isUser ? 'bg-blue-600' : 'bg-green-500'
      }`}>
        {isUser ? (
          <UserIcon className="h-5 w-5 text-white" />
        ) : (
          <span className="text-white text-sm">🤖</span>
        )}
      </div>

      {/* Message Content */}
      <div className={`max-w-xs lg:max-w-md xl:max-w-lg ${isUser ? 'ml-auto' : ''}`}>
        <div className={`px-4 py-2 rounded-lg ${
          isUser 
            ? 'bg-blue-600 text-white' 
            : 'bg-gray-100 text-gray-900'
        }`}>
          <p className="text-sm whitespace-pre-wrap">{message.content}</p>
        </div>
        
        {/* Metadata */}
        <div className="mt-1 flex items-center space-x-2 text-xs text-gray-500">
          <span>{new Date(message.createdAt).toLocaleTimeString('ru-RU', { 
            hour: '2-digit', 
            minute: '2-digit' 
          })}</span>
          
          {message.metadata?.confidence && (
            <span className="text-green-600">
              Уверенность: {Math.round(message.metadata.confidence * 100)}%
            </span>
          )}
        </div>

        {/* AI Suggestions */}
        {message.metadata?.suggestions && message.metadata.suggestions.length > 0 && (
          <div className="mt-2 space-y-1">
            <p className="text-xs text-gray-600 font-medium">Рекомендации:</p>
            {message.metadata.suggestions.map((suggestion, index) => (
              <div key={index} className="text-xs bg-blue-50 text-blue-800 p-2 rounded">
                💡 {suggestion}
              </div>
            ))}
          </div>
        )}

        {/* Action Items */}
        {message.metadata?.actionItems && message.metadata.actionItems.length > 0 && (
          <div className="mt-2 space-y-1">
            <p className="text-xs text-gray-600 font-medium">Действия:</p>
            {message.metadata.actionItems.map((action, index) => (
              <div key={index} className="text-xs bg-green-50 text-green-800 p-2 rounded">
                ✅ {action}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Chat;


