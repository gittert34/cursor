// Lesson content and structure service
class LessonService {
  static getAllModules() {
    return [
      {
        id: 'basics',
        title: 'Основы финансовой грамотности',
        description: 'Изучите базовые принципы управления личными финансами',
        difficulty: 'BEGINNER',
        estimatedTime: 120, // minutes
        icon: '📚',
        prerequisites: [],
        lessons: [
          {
            id: 'money-basics',
            title: 'Что такое деньги и как они работают',
            description: 'Понимание природы денег и их функций в экономике',
            duration: 15,
            type: 'THEORY',
            xpReward: 20,
            content: {
              introduction: 'Деньги - это средство обмена, мера стоимости и средство накопления богатства.',
              sections: [
                {
                  title: 'Функции денег',
                  content: `
                    <h3>Основные функции денег:</h3>
                    <ol>
                      <li><strong>Средство обмена</strong> - деньги упрощают торговлю</li>
                      <li><strong>Мера стоимости</strong> - позволяют сравнивать ценность товаров</li>
                      <li><strong>Средство накопления</strong> - сохраняют ценность во времени</li>
                    </ol>
                  `,
                  examples: [
                    'Вместо обмена 10 яблок на 1 курицу, мы используем деньги',
                    'Цена в рублях показывает относительную ценность товаров',
                    'Сбережения в банке - это накопление денег на будущее'
                  ]
                },
                {
                  title: 'Виды денег',
                  content: `
                    <h3>Современные формы денег:</h3>
                    <ul>
                      <li><strong>Наличные</strong> - банкноты и монеты</li>
                      <li><strong>Безналичные</strong> - деньги на банковских счетах</li>
                      <li><strong>Цифровые</strong> - электронные платежи, криптовалюты</li>
                    </ul>
                  `
                }
              ],
              keyTakeaways: [
                'Деньги облегчают торговлю и экономические отношения',
                'Существуют различные формы денег: от наличных до цифровых',
                'Понимание денег - основа финансовой грамотности'
              ]
            },
            quiz: {
              questions: [
                {
                  id: 'q1',
                  type: 'multiple_choice',
                  question: 'Какая из функций НЕ является основной функцией денег?',
                  options: [
                    'Средство обмена',
                    'Мера стоимости',
                    'Источник прибыли',
                    'Средство накопления'
                  ],
                  correctAnswer: 2,
                  explanation: 'Источник прибыли не является основной функцией денег. Основные функции: средство обмена, мера стоимости и средство накопления.'
                },
                {
                  id: 'q2',
                  type: 'true_false',
                  question: 'Безналичные деньги существуют только в электронном виде на банковских счетах.',
                  correctAnswer: true,
                  explanation: 'Безналичные деньги действительно существуют только в электронном виде и отражаются в записях банков.'
                }
              ],
              passingScore: 70
            }
          },
          {
            id: 'budgeting-intro',
            title: 'Основы составления бюджета',
            description: 'Научитесь планировать доходы и расходы',
            duration: 20,
            type: 'PRACTICAL',
            xpReward: 25,
            content: {
              introduction: 'Бюджет - это план ваших доходов и расходов на определенный период.',
              sections: [
                {
                  title: 'Правило 50/30/20',
                  content: `
                    <h3>Популярная схема распределения дохода:</h3>
                    <ul>
                      <li><strong>50%</strong> - обязательные расходы (аренда, еда, коммунальные)</li>
                      <li><strong>30%</strong> - желания (развлечения, рестораны, покупки)</li>
                      <li><strong>20%</strong> - сбережения и инвестиции</li>
                    </ul>
                  `,
                  interactive: {
                    type: 'calculator',
                    description: 'Рассчитайте распределение вашего дохода',
                    fields: ['monthlyIncome'],
                    calculation: 'budget_50_30_20'
                  }
                },
                {
                  title: 'Отслеживание расходов',
                  content: `
                    <h3>Способы учета трат:</h3>
                    <ol>
                      <li>Мобильные приложения</li>
                      <li>Таблицы Excel/Google Sheets</li>
                      <li>Бумажный дневник</li>
                      <li>Банковские уведомления</li>
                    </ol>
                  `
                }
              ],
              keyTakeaways: [
                'Бюджет помогает контролировать финансы',
                'Правило 50/30/20 - хорошая отправная точка',
                'Важно отслеживать все расходы'
              ]
            },
            quiz: {
              questions: [
                {
                  id: 'q1',
                  type: 'multiple_choice',
                  question: 'Согласно правилу 50/30/20, сколько процентов дохода рекомендуется откладывать?',
                  options: ['10%', '15%', '20%', '25%'],
                  correctAnswer: 2,
                  explanation: 'По правилу 50/30/20 рекомендуется откладывать 20% дохода на сбережения и инвестиции.'
                }
              ],
              passingScore: 70
            }
          }
        ]
      },
      {
        id: 'investing',
        title: 'Введение в инвестирование',
        description: 'Основы инвестиций и управления рисками',
        difficulty: 'INTERMEDIATE',
        estimatedTime: 180,
        icon: '📈',
        prerequisites: ['basics'],
        lessons: [
          {
            id: 'investment-basics',
            title: 'Что такое инвестиции',
            description: 'Понятие инвестиций, виды активов и принципы инвестирования',
            duration: 25,
            type: 'THEORY',
            xpReward: 30,
            content: {
              introduction: 'Инвестиции - это вложение денег с целью получения дохода в будущем.',
              sections: [
                {
                  title: 'Виды инвестиций',
                  content: `
                    <h3>Основные типы инвестиционных активов:</h3>
                    <ul>
                      <li><strong>Акции</strong> - доли в компаниях</li>
                      <li><strong>Облигации</strong> - долговые ценные бумаги</li>
                      <li><strong>Недвижимость</strong> - физические объекты</li>
                      <li><strong>Товары</strong> - золото, нефть, сельхозпродукты</li>
                      <li><strong>Криптовалюты</strong> - цифровые активы</li>
                    </ul>
                  `
                },
                {
                  title: 'Риск и доходность',
                  content: `
                    <h3>Основной принцип инвестирования:</h3>
                    <p>Чем выше потенциальная доходность, тем выше риск потерь.</p>
                    <h4>Пирамида риска:</h4>
                    <ol>
                      <li>Банковские вклады (низкий риск, низкая доходность)</li>
                      <li>Государственные облигации</li>
                      <li>Корпоративные облигации</li>
                      <li>Акции крупных компаний</li>
                      <li>Акции растущих компаний</li>
                      <li>Криптовалюты (высокий риск, высокая потенциальная доходность)</li>
                    </ol>
                  `
                }
              ]
            }
          }
        ]
      },
      {
        id: 'crypto',
        title: 'Криптовалюты и DeFi',
        description: 'Введение в мир цифровых активов и децентрализованных финансов',
        difficulty: 'ADVANCED',
        estimatedTime: 200,
        icon: '₿',
        prerequisites: ['basics', 'investing'],
        lessons: [
          {
            id: 'crypto-basics',
            title: 'Основы криптовалют',
            description: 'Что такое криптовалюты и как они работают',
            duration: 30,
            type: 'THEORY',
            xpReward: 35
          }
        ]
      }
    ];
  }

  static getModuleById(moduleId) {
    const modules = this.getAllModules();
    return modules.find(module => module.id === moduleId);
  }

  static getLessonById(lessonId) {
    const modules = this.getAllModules();
    
    for (const module of modules) {
      const lesson = module.lessons.find(lesson => lesson.id === lessonId);
      if (lesson) {
        return {
          ...lesson,
          moduleId: module.id,
          moduleTitle: module.title,
        };
      }
    }
    
    return null;
  }

  static isModuleLocked(moduleId, completedModules) {
    const module = this.getModuleById(moduleId);
    if (!module || !module.prerequisites || module.prerequisites.length === 0) {
      return false;
    }

    return !module.prerequisites.every(prereq => completedModules.includes(prereq));
  }

  static isLessonLocked(lessonId, lessonProgressMap) {
    const lesson = this.getLessonById(lessonId);
    if (!lesson) return true;

    const module = this.getModuleById(lesson.moduleId);
    if (!module) return true;

    const lessonIndex = module.lessons.findIndex(l => l.id === lessonId);
    if (lessonIndex === 0) return false; // First lesson is never locked

    // Check if previous lesson is completed
    const previousLesson = module.lessons[lessonIndex - 1];
    const previousProgress = lessonProgressMap[previousLesson.id];
    
    return !previousProgress || !previousProgress.isCompleted;
  }

  static calculateQuizScore(quiz, userAnswers) {
    if (!quiz || !quiz.questions || !userAnswers) {
      return {
        score: 0,
        maxScore: 0,
        passed: false,
        feedback: [],
        correctAnswers: {}
      };
    }

    let score = 0;
    const maxScore = quiz.questions.length;
    const feedback = [];
    const correctAnswers = {};

    quiz.questions.forEach((question, index) => {
      const userAnswer = userAnswers[question.id];
      const isCorrect = this.checkAnswer(question, userAnswer);
      
      correctAnswers[question.id] = question.correctAnswer;
      
      if (isCorrect) {
        score += 1;
        feedback.push({
          questionId: question.id,
          correct: true,
          explanation: question.explanation
        });
      } else {
        feedback.push({
          questionId: question.id,
          correct: false,
          explanation: question.explanation,
          correctAnswer: question.correctAnswer
        });
      }
    });

    const percentage = (score / maxScore) * 100;
    const passed = percentage >= (quiz.passingScore || 70);

    return {
      score,
      maxScore,
      percentage: Math.round(percentage),
      passed,
      feedback,
      correctAnswers
    };
  }

  static checkAnswer(question, userAnswer) {
    switch (question.type) {
      case 'multiple_choice':
        return userAnswer === question.correctAnswer;
      case 'true_false':
        return userAnswer === question.correctAnswer;
      case 'text':
        // Simple text comparison (could be enhanced with fuzzy matching)
        return userAnswer?.toLowerCase().trim() === question.correctAnswer?.toLowerCase().trim();
      default:
        return false;
    }
  }

  static getModuleProgress(moduleId, lessonProgressMap) {
    const module = this.getModuleById(moduleId);
    if (!module) return { completed: 0, total: 0, percentage: 0 };

    const total = module.lessons.length;
    const completed = module.lessons.filter(lesson => {
      const progress = lessonProgressMap[lesson.id];
      return progress && progress.isCompleted;
    }).length;

    return {
      completed,
      total,
      percentage: total > 0 ? Math.round((completed / total) * 100) : 0
    };
  }

  static getRecommendedNextLesson(userId, userProgress) {
    const modules = this.getAllModules();
    
    // Find the first incomplete lesson in an unlocked module
    for (const module of modules) {
      if (this.isModuleLocked(module.id, userProgress.completedModules || [])) {
        continue;
      }

      for (const lesson of module.lessons) {
        const lessonProgress = userProgress.lessonProgress?.[lesson.id];
        if (!lessonProgress || !lessonProgress.isCompleted) {
          return {
            moduleId: module.id,
            moduleTitle: module.title,
            lessonId: lesson.id,
            lessonTitle: lesson.title,
            difficulty: module.difficulty,
            estimatedTime: lesson.duration,
          };
        }
      }
    }

    return null; // All lessons completed
  }
}

module.exports = { LessonService };



