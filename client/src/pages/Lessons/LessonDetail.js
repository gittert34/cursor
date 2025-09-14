import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  ArrowLeftIcon,
  ClockIcon,
  CheckCircleIcon,
  StarIcon,
} from '@heroicons/react/outline';
import api from '../../utils/api';
import LoadingSpinner from '../../components/UI/LoadingSpinner';
import toast from 'react-hot-toast';

const LessonDetail = () => {
  const { lessonId } = useParams();
  const [currentSection, setCurrentSection] = useState(0);
  const [showQuiz, setShowQuiz] = useState(false);
  const [quizAnswers, setQuizAnswers] = useState({});
  const queryClient = useQueryClient();

  const { data: lesson, isLoading } = useQuery(
    ['lesson', lessonId],
    () => api.get(`/lessons/${lessonId}`).then(res => res.data),
    { enabled: !!lessonId }
  );

  const progressMutation = useMutation(
    (data) => api.post(`/lessons/${lessonId}/progress`, data),
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['lesson', lessonId]);
        queryClient.invalidateQueries('learning-progress-summary');
      }
    }
  );

  const quizMutation = useMutation(
    (data) => api.post(`/lessons/${lessonId}/quiz`, data),
    {
      onSuccess: (data) => {
        toast.success(data.data.result.passed ? 'Викторина пройдена!' : 'Попробуйте еще раз');
        queryClient.invalidateQueries(['lesson', lessonId]);
        queryClient.invalidateQueries('learning-progress-summary');
        if (data.data.xpAwarded > 0) {
          toast.success(`+${data.data.xpAwarded} XP`);
        }
      }
    }
  );

  const handleProgressUpdate = (progress, completed = false) => {
    progressMutation.mutate({
      progress,
      completed,
      timeSpent: 30, // Simplified time tracking
    });
  };

  const handleQuizSubmit = () => {
    if (!lesson?.quiz) return;

    const requiredAnswers = lesson.quiz.questions.length;
    const providedAnswers = Object.keys(quizAnswers).length;

    if (providedAnswers < requiredAnswers) {
      toast.error('Ответьте на все вопросы');
      return;
    }

    quizMutation.mutate({
      answers: quizAnswers,
      timeSpent: 120, // 2 minutes for quiz
    });
  };

  const handleQuizAnswer = (questionId, answer) => {
    setQuizAnswers(prev => ({
      ...prev,
      [questionId]: answer
    }));
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner size="lg" text="Загрузка урока..." />
      </div>
    );
  }

  if (!lesson) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">Урок не найден</p>
        <Link to="/lessons" className="text-blue-600 hover:text-blue-500 mt-4 inline-block">
          Вернуться к урокам
        </Link>
      </div>
    );
  }

  const sections = lesson.content?.sections || [];
  const currentSectionData = sections[currentSection];
  const isLastSection = currentSection === sections.length - 1;
  const hasQuiz = lesson.quiz && lesson.quiz.questions.length > 0;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center space-x-4">
        <Link 
          to="/lessons"
          className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
        >
          <ArrowLeftIcon className="h-5 w-5 text-gray-600" />
        </Link>
        <div className="flex-1">
          <h1 className="text-2xl font-bold text-gray-900">{lesson.title}</h1>
          <p className="text-gray-600">{lesson.description}</p>
        </div>
        <div className="flex items-center space-x-4 text-sm text-gray-500">
          <div className="flex items-center space-x-1">
            <ClockIcon className="h-4 w-4" />
            <span>{lesson.duration} мин</span>
          </div>
          <div className="flex items-center space-x-1">
            <StarIcon className="h-4 w-4" />
            <span>+{lesson.xpReward} XP</span>
          </div>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
        <div className="flex justify-between text-sm text-gray-600 mb-2">
          <span>Прогресс урока</span>
          <span>{lesson.userProgress?.progress || 0}%</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div 
            className="bg-blue-500 h-2 rounded-full transition-all duration-300"
            style={{ width: `${lesson.userProgress?.progress || 0}%` }}
          ></div>
        </div>
      </div>

      {/* Content */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        {!showQuiz ? (
          <div className="p-6">
            {/* Introduction */}
            {currentSection === 0 && lesson.content?.introduction && (
              <div className="mb-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
                <p className="text-blue-800">{lesson.content.introduction}</p>
              </div>
            )}

            {/* Current Section */}
            {currentSectionData && (
              <div className="space-y-6">
                <h2 className="text-xl font-semibold text-gray-900">
                  {currentSectionData.title}
                </h2>
                
                <div 
                  className="prose prose-blue max-w-none"
                  dangerouslySetInnerHTML={{ __html: currentSectionData.content }}
                />

                {/* Examples */}
                {currentSectionData.examples && (
                  <div className="bg-green-50 rounded-lg p-4 border border-green-200">
                    <h3 className="font-medium text-green-900 mb-2">Примеры:</h3>
                    <ul className="space-y-2">
                      {currentSectionData.examples.map((example, index) => (
                        <li key={index} className="text-green-800">• {example}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Interactive Elements */}
                {currentSectionData.interactive && (
                  <div className="bg-yellow-50 rounded-lg p-4 border border-yellow-200">
                    <h3 className="font-medium text-yellow-900 mb-2">Интерактивное задание:</h3>
                    <p className="text-yellow-800">{currentSectionData.interactive.description}</p>
                    {/* Here you would implement actual interactive elements */}
                  </div>
                )}
              </div>
            )}

            {/* Key Takeaways */}
            {isLastSection && lesson.content?.keyTakeaways && (
              <div className="mt-8 p-4 bg-purple-50 rounded-lg border border-purple-200">
                <h3 className="font-medium text-purple-900 mb-2">Ключевые выводы:</h3>
                <ul className="space-y-2">
                  {lesson.content.keyTakeaways.map((takeaway, index) => (
                    <li key={index} className="text-purple-800 flex items-start space-x-2">
                      <CheckCircleIcon className="h-4 w-4 text-purple-600 mt-0.5 flex-shrink-0" />
                      <span>{takeaway}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Navigation */}
            <div className="flex justify-between items-center mt-8 pt-6 border-t border-gray-200">
              <button
                onClick={() => setCurrentSection(Math.max(0, currentSection - 1))}
                disabled={currentSection === 0}
                className="px-4 py-2 text-gray-600 bg-gray-100 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-200 transition-colors"
              >
                Назад
              </button>

              <span className="text-sm text-gray-500">
                {currentSection + 1} из {sections.length}
              </span>

              {isLastSection ? (
                <div className="space-x-2">
                  {hasQuiz ? (
                    <button
                      onClick={() => setShowQuiz(true)}
                      className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
                    >
                      Пройти викторину
                    </button>
                  ) : (
                    <button
                      onClick={() => handleProgressUpdate(100, true)}
                      disabled={progressMutation.isLoading}
                      className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50"
                    >
                      {progressMutation.isLoading ? 'Сохранение...' : 'Завершить урок'}
                    </button>
                  )}
                </div>
              ) : (
                <button
                  onClick={() => {
                    setCurrentSection(currentSection + 1);
                    handleProgressUpdate(((currentSection + 2) / sections.length) * 100);
                  }}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  Далее
                </button>
              )}
            </div>
          </div>
        ) : (
          <QuizComponent 
            quiz={lesson.quiz}
            answers={quizAnswers}
            onAnswerChange={handleQuizAnswer}
            onSubmit={handleQuizSubmit}
            onBack={() => setShowQuiz(false)}
            isLoading={quizMutation.isLoading}
          />
        )}
      </div>
    </div>
  );
};

const QuizComponent = ({ quiz, answers, onAnswerChange, onSubmit, onBack, isLoading }) => {
  if (!quiz || !quiz.questions) return null;

  return (
    <div className="p-6">
      <h2 className="text-xl font-semibold text-gray-900 mb-6">Викторина</h2>
      
      <div className="space-y-6">
        {quiz.questions.map((question, index) => (
          <div key={question.id} className="border border-gray-200 rounded-lg p-4">
            <h3 className="font-medium text-gray-900 mb-3">
              {index + 1}. {question.question}
            </h3>
            
            {question.type === 'multiple_choice' && (
              <div className="space-y-2">
                {question.options.map((option, optionIndex) => (
                  <label key={optionIndex} className="flex items-center space-x-2 cursor-pointer">
                    <input
                      type="radio"
                      name={question.id}
                      value={optionIndex}
                      checked={answers[question.id] === optionIndex}
                      onChange={(e) => onAnswerChange(question.id, parseInt(e.target.value))}
                      className="text-blue-600 focus:ring-blue-500"
                    />
                    <span className="text-gray-700">{option}</span>
                  </label>
                ))}
              </div>
            )}
            
            {question.type === 'true_false' && (
              <div className="space-y-2">
                <label className="flex items-center space-x-2 cursor-pointer">
                  <input
                    type="radio"
                    name={question.id}
                    value="true"
                    checked={answers[question.id] === true}
                    onChange={() => onAnswerChange(question.id, true)}
                    className="text-blue-600 focus:ring-blue-500"
                  />
                  <span className="text-gray-700">Верно</span>
                </label>
                <label className="flex items-center space-x-2 cursor-pointer">
                  <input
                    type="radio"
                    name={question.id}
                    value="false"
                    checked={answers[question.id] === false}
                    onChange={() => onAnswerChange(question.id, false)}
                    className="text-blue-600 focus:ring-blue-500"
                  />
                  <span className="text-gray-700">Неверно</span>
                </label>
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="flex justify-between items-center mt-8 pt-6 border-t border-gray-200">
        <button
          onClick={onBack}
          className="px-4 py-2 text-gray-600 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
        >
          Вернуться к уроку
        </button>

        <button
          onClick={onSubmit}
          disabled={isLoading}
          className="px-6 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors disabled:opacity-50"
        >
          {isLoading ? 'Проверка...' : 'Отправить ответы'}
        </button>
      </div>
    </div>
  );
};

export default LessonDetail;


