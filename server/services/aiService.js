const OpenAI = require('openai');

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

class AIService {
  static async generateFinancialAdvice({ userMessage, userContext, previousMessages = [], context = {} }) {
    try {
      const systemPrompt = this.buildSystemPrompt(userContext);
      
      const messages = [
        { role: 'system', content: systemPrompt },
        ...previousMessages.slice(-8), // Keep last 8 messages for context
        { role: 'user', content: userMessage },
      ];

      const completion = await openai.chat.completions.create({
        model: process.env.OPENAI_MODEL || 'gpt-4',
        messages,
        temperature: 0.7,
        max_tokens: 1000,
        presence_penalty: 0.6,
        frequency_penalty: 0.3,
      });

      const response = completion.choices[0].message.content;
      
      // Extract suggestions and action items using simple parsing
      const suggestions = this.extractSuggestions(response);
      const actionItems = this.extractActionItems(response);
      
      return {
        content: response,
        confidence: 0.85, // Default confidence score
        suggestions,
        actionItems,
      };
    } catch (error) {
      console.error('OpenAI API Error:', error);
      throw new Error('Ошибка при генерации ответа AI');
    }
  }

  static async generateQuickAnswer({ question, userContext, context = {} }) {
    try {
      const systemPrompt = this.buildQuickAnswerPrompt(userContext);
      
      const completion = await openai.chat.completions.create({
        model: process.env.OPENAI_MODEL || 'gpt-4',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: question },
        ],
        temperature: 0.5,
        max_tokens: 500,
      });

      const response = completion.choices[0].message.content;
      const suggestions = this.extractSuggestions(response);
      
      return {
        content: response,
        confidence: 0.8,
        suggestions,
      };
    } catch (error) {
      console.error('OpenAI Quick Answer Error:', error);
      throw new Error('Ошибка при генерации быстрого ответа AI');
    }
  }

  static async generateChatTitle(firstMessage) {
    try {
      const completion = await openai.chat.completions.create({
        model: 'gpt-3.5-turbo',
        messages: [
          {
            role: 'system',
            content: 'Создай краткий заголовок (максимум 50 символов) для чата на основе первого сообщения пользователя. Отвечай только заголовком без дополнительного текста.'
          },
          { role: 'user', content: firstMessage },
        ],
        temperature: 0.3,
        max_tokens: 50,
      });

      return completion.choices[0].message.content.trim();
    } catch (error) {
      console.error('Error generating chat title:', error);
      return null;
    }
  }

  static async analyzeMarketSentiment(marketData, newsData) {
    try {
      const prompt = `
Проанализируй настроения рынка на основе следующих данных:

Рыночные данные:
${JSON.stringify(marketData, null, 2)}

Новости:
${newsData.map(news => `- ${news.title}: ${news.summary}`).join('\n')}

Предоставь:
1. Общее настроение рынка (VERY_NEGATIVE, NEGATIVE, NEUTRAL, POSITIVE, VERY_POSITIVE)
2. Ключевые факторы влияния
3. Краткий анализ (до 200 слов)
4. Рекомендации для инвесторов

Отвечай в формате JSON:
{
  "sentiment": "...",
  "confidence": 0.85,
  "keyFactors": ["..."],
  "analysis": "...",
  "recommendations": ["..."]
}
`;

      const completion = await openai.chat.completions.create({
        model: process.env.OPENAI_MODEL || 'gpt-4',
        messages: [{ role: 'user', content: prompt }],
        temperature: 0.3,
        max_tokens: 800,
      });

      return JSON.parse(completion.choices[0].message.content);
    } catch (error) {
      console.error('Error analyzing market sentiment:', error);
      return {
        sentiment: 'NEUTRAL',
        confidence: 0.5,
        keyFactors: [],
        analysis: 'Не удалось провести анализ настроений рынка',
        recommendations: [],
      };
    }
  }

  static async generateInvestmentAdvice({ symbol, marketData, userProfile, portfolio }) {
    try {
      const prompt = `
Как финансовый консультант, проанализируй инвестиционную возможность:

Актив: ${symbol}
Текущие данные:
- Цена: ${marketData.price}
- Изменение: ${marketData.changePercent}%
- Объем: ${marketData.volume}
- RSI: ${marketData.rsi}

Профиль пользователя:
- Толерантность к риску: ${userProfile.riskTolerance}
- Временной горизонт: ${userProfile.timeHorizon}
- Месячный доход: ${userProfile.monthlyIncome}

Текущий портфель:
${portfolio?.positions?.map(p => `${p.symbol}: ${p.quantity} шт.`).join('\n') || 'Пустой'}

Предоставь рекомендацию в формате JSON:
{
  "recommendation": "BUY|SELL|HOLD",
  "confidence": 0.85,
  "targetPrice": 100.50,
  "reasoning": "...",
  "riskLevel": "LOW|MEDIUM|HIGH",
  "suggestedAmount": "в рублях",
  "timeHorizon": "краткосрочно|среднесрочно|долгосрочно"
}
`;

      const completion = await openai.chat.completions.create({
        model: process.env.OPENAI_MODEL || 'gpt-4',
        messages: [{ role: 'user', content: prompt }],
        temperature: 0.4,
        max_tokens: 600,
      });

      return JSON.parse(completion.choices[0].message.content);
    } catch (error) {
      console.error('Error generating investment advice:', error);
      return {
        recommendation: 'HOLD',
        confidence: 0.5,
        reasoning: 'Не удалось провести анализ инвестиционной возможности',
        riskLevel: 'MEDIUM',
      };
    }
  }

  static buildSystemPrompt(userContext) {
    const { user, profile, portfolio, budgets, goals } = userContext;
    
    return `Ты — личный финансовый консультант и эксперт по инвестициям, который помогает пользователям с финансовой грамотностью.

Информация о пользователе:
- Имя: ${user?.firstName || 'Пользователь'}
- Уровень: ${user?.level || 1}
- Толерантность к риску: ${user?.riskTolerance || 'MODERATE'}
- Валюта: ${user?.currency || 'RUB'}

Финансовый профиль:
- Месячный доход: ${profile?.monthlyIncome ? `${profile.monthlyIncome} руб.` : 'не указан'}
- Месячные расходы: ${profile?.monthlyExpenses ? `${profile.monthlyExpenses} руб.` : 'не указаны'}
- Активы: ${profile?.totalAssets ? `${profile.totalAssets} руб.` : 'не указаны'}

Виртуальный портфель:
- Общая стоимость: ${portfolio?.totalValue ? `${portfolio.totalValue} руб.` : 'не создан'}
- Доступные средства: ${portfolio?.availableCash ? `${portfolio.availableCash} руб.` : '0 руб.'}
- Доходность: ${portfolio?.totalReturnPercent ? `${portfolio.totalReturnPercent}%` : '0%'}

Активные бюджеты: ${budgets?.length || 0}
Финансовые цели: ${goals?.length || 0}

ПРАВИЛА ОТВЕТОВ:
1. Отвечай на русском языке понятно и дружелюбно
2. Используй конкретные примеры и цифры когда возможно
3. Давай практические советы, а не общие рекомендации
4. Учитывай уровень пользователя и его финансовую ситуацию
5. При необходимости предлагай пошаговые действия
6. Если нужна дополнительная информация — спрашивай
7. Всегда упоминай о рисках при инвестиционных советах
8. Поощряй изучение финансовой грамотности

Если пользователь спрашивает про конкретные активы, предупреждай что это не финансовый совет и нужно проводить собственное исследование.`;
  }

  static buildQuickAnswerPrompt(userContext) {
    const { user } = userContext;
    
    return `Ты — финансовый эксперт. Дай краткий, но полезный ответ на вопрос пользователя.

Пользователь: ${user?.firstName || 'Пользователь'} (уровень ${user?.level || 1})
Толерантность к риску: ${user?.riskTolerance || 'MODERATE'}

Отвечай кратко (до 300 слов), по существу, на русском языке. Фокусируйся на практических советах.`;
  }

  static extractSuggestions(response) {
    // Simple extraction of suggestions from response
    const suggestionPatterns = [
      /рекомендую:?\s*(.+?)(?:\n|$)/gi,
      /предлагаю:?\s*(.+?)(?:\n|$)/gi,
      /совет:?\s*(.+?)(?:\n|$)/gi,
      /попробуйте:?\s*(.+?)(?:\n|$)/gi,
    ];

    const suggestions = [];
    
    for (const pattern of suggestionPatterns) {
      const matches = response.matchAll(pattern);
      for (const match of matches) {
        if (match[1] && match[1].length > 10) {
          suggestions.push(match[1].trim());
        }
      }
    }

    return suggestions.slice(0, 3); // Return max 3 suggestions
  }

  static extractActionItems(response) {
    // Extract numbered lists or action-oriented sentences
    const actionPatterns = [
      /\d+\.\s*(.+?)(?:\n|$)/g,
      /[-•]\s*(.+?)(?:\n|$)/g,
    ];

    const actions = [];
    
    for (const pattern of actionPatterns) {
      const matches = response.matchAll(pattern);
      for (const match of matches) {
        if (match[1] && match[1].length > 10) {
          actions.push(match[1].trim());
        }
      }
    }

    return actions.slice(0, 5); // Return max 5 action items
  }
}

module.exports = { AIService };



