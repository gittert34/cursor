const axios = require('axios');

class MarketService {
  static async getCurrentPrice(symbol, assetType = 'STOCK') {
    try {
      switch (assetType) {
        case 'STOCK':
          return await this.getStockPrice(symbol);
        case 'CRYPTO':
          return await this.getCryptoPrice(symbol);
        case 'ETF':
          return await this.getStockPrice(symbol); // ETFs use same API as stocks
        default:
          throw new Error(`Неподдерживаемый тип актива: ${assetType}`);
      }
    } catch (error) {
      console.error(`Error fetching price for ${symbol}:`, error);
      // Return mock data for demo purposes
      return this.getMockPrice(symbol, assetType);
    }
  }

  static async getStockPrice(symbol) {
    // Using Alpha Vantage API for stock prices
    const apiKey = process.env.ALPHA_VANTAGE_API_KEY;
    
    if (!apiKey) {
      return this.getMockPrice(symbol, 'STOCK');
    }

    try {
      const response = await axios.get('https://www.alphavantage.co/query', {
        params: {
          function: 'GLOBAL_QUOTE',
          symbol: symbol,
          apikey: apiKey,
        },
        timeout: 10000,
      });

      const quote = response.data['Global Quote'];
      if (quote && quote['05. price']) {
        return parseFloat(quote['05. price']);
      }

      throw new Error('Invalid response format');
    } catch (error) {
      console.error('Alpha Vantage API error:', error);
      return this.getMockPrice(symbol, 'STOCK');
    }
  }

  static async getCryptoPrice(symbol) {
    // Using CoinAPI for crypto prices
    const apiKey = process.env.COINAPI_KEY;
    
    if (!apiKey) {
      return this.getMockPrice(symbol, 'CRYPTO');
    }

    try {
      const response = await axios.get(`https://rest.coinapi.io/v1/exchangerate/${symbol}/USD`, {
        headers: {
          'X-CoinAPI-Key': apiKey,
        },
        timeout: 10000,
      });

      if (response.data && response.data.rate) {
        return response.data.rate;
      }

      throw new Error('Invalid response format');
    } catch (error) {
      console.error('CoinAPI error:', error);
      return this.getMockPrice(symbol, 'CRYPTO');
    }
  }

  static async getDetailedMarketData(symbol, assetType = 'STOCK') {
    try {
      const price = await this.getCurrentPrice(symbol, assetType);
      
      // For demo purposes, generate mock technical indicators
      const mockData = this.generateMockTechnicalData(price, symbol);
      
      return {
        symbol,
        price,
        assetType,
        ...mockData,
        lastUpdated: new Date(),
      };
    } catch (error) {
      console.error(`Error fetching detailed data for ${symbol}:`, error);
      return this.getMockDetailedData(symbol, assetType);
    }
  }

  static async getMarketNews(limit = 10) {
    try {
      // In production, you would use a real news API like NewsAPI, Alpha Vantage News, etc.
      // For demo, return mock news data
      return this.getMockNews(limit);
    } catch (error) {
      console.error('Error fetching market news:', error);
      return [];
    }
  }

  static async getTopMovers(assetType = 'STOCK') {
    try {
      // In production, fetch from real API
      return this.getMockTopMovers(assetType);
    } catch (error) {
      console.error('Error fetching top movers:', error);
      return [];
    }
  }

  static async searchAssets(query, assetType = 'STOCK') {
    try {
      // In production, use real search API
      return this.getMockSearchResults(query, assetType);
    } catch (error) {
      console.error('Error searching assets:', error);
      return [];
    }
  }

  static async getHistoricalData(symbol, period = '1M', assetType = 'STOCK') {
    try {
      // In production, fetch from real API
      return this.getMockHistoricalData(symbol, period, assetType);
    } catch (error) {
      console.error('Error fetching historical data:', error);
      return [];
    }
  }

  // Mock data generators for demo purposes
  static getMockPrice(symbol, assetType) {
    const mockPrices = {
      // Russian stocks
      'SBER': 259.50,
      'GAZP': 173.20,
      'LKOH': 6245.00,
      'YNDX': 2450.00,
      'ROSN': 515.80,
      'NVTK': 1156.00,
      'TCSG': 3890.00,
      'AFLT': 58.40,
      'MTSS': 295.60,
      'MGNT': 4820.00,
      
      // US stocks
      'AAPL': 175.20,
      'MSFT': 338.50,
      'GOOGL': 125.30,
      'AMZN': 142.80,
      'TSLA': 238.50,
      'NVDA': 485.20,
      'META': 298.70,
      'NFLX': 445.30,
      
      // Crypto
      'BTC': 43250.00,
      'ETH': 2680.50,
      'BNB': 315.20,
      'ADA': 0.48,
      'SOL': 98.70,
      'XRP': 0.52,
      'DOT': 7.35,
      'AVAX': 37.80,
    };

    let basePrice = mockPrices[symbol];
    if (!basePrice) {
      basePrice = assetType === 'CRYPTO' ? 100 + Math.random() * 1000 : 50 + Math.random() * 500;
    }

    // Add some random variation (±5%)
    const variation = (Math.random() - 0.5) * 0.1;
    return basePrice * (1 + variation);
  }

  static generateMockTechnicalData(price, symbol) {
    return {
      previousClose: price * (0.98 + Math.random() * 0.04),
      change: (Math.random() - 0.5) * price * 0.05,
      changePercent: (Math.random() - 0.5) * 5,
      volume: Math.floor(Math.random() * 1000000) + 100000,
      marketCap: Math.floor(price * (Math.random() * 1000000000 + 100000000)),
      rsi: 30 + Math.random() * 40, // RSI between 30-70
      sma20: price * (0.95 + Math.random() * 0.1),
      sma50: price * (0.90 + Math.random() * 0.2),
      ema12: price * (0.98 + Math.random() * 0.04),
      ema26: price * (0.96 + Math.random() * 0.08),
    };
  }

  static getMockDetailedData(symbol, assetType) {
    const price = this.getMockPrice(symbol, assetType);
    return {
      symbol,
      price,
      assetType,
      ...this.generateMockTechnicalData(price, symbol),
      lastUpdated: new Date(),
    };
  }

  static getMockNews(limit) {
    const mockNews = [
      {
        id: '1',
        title: 'ЦБ РФ сохранил ключевую ставку на уровне 16%',
        summary: 'Центральный банк России принял решение оставить ключевую ставку без изменений на заседании совета директоров.',
        content: 'Центральный банк России на заседании совета директоров принял решение сохранить ключевую ставку на уровне 16% годовых...',
        url: '#',
        source: 'РИА Новости',
        author: 'Финансовый корреспондент',
        publishedAt: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 hours ago
        sentiment: 'NEUTRAL',
        relevanceScore: 0.9,
        impactedSymbols: ['SBER', 'GAZP', 'LKOH'],
      },
      {
        id: '2',
        title: 'Акции технологических компаний показывают рост',
        summary: 'Бумаги IT-сектора выросли на фоне позитивных квартальных отчетов и прогнозов аналитиков.',
        content: 'Акции технологических компаний продолжают демонстрировать положительную динамику...',
        url: '#',
        source: 'Интерфакс',
        author: 'Аналитик рынка',
        publishedAt: new Date(Date.now() - 4 * 60 * 60 * 1000), // 4 hours ago
        sentiment: 'POSITIVE',
        relevanceScore: 0.8,
        impactedSymbols: ['YNDX', 'TCSG'],
      },
      {
        id: '3',
        title: 'Bitcoin достиг нового локального максимума',
        summary: 'Первая криптовалюта обновила максимум за последние две недели на фоне роста институционального интереса.',
        content: 'Bitcoin продолжает укреплять позиции, достигнув отметки в $43,500...',
        url: '#',
        source: 'CoinDesk',
        author: 'Крипто-аналитик',
        publishedAt: new Date(Date.now() - 6 * 60 * 60 * 1000), // 6 hours ago
        sentiment: 'POSITIVE',
        relevanceScore: 0.95,
        impactedSymbols: ['BTC', 'ETH'],
      }
    ];

    return mockNews.slice(0, limit);
  }

  static getMockTopMovers(assetType) {
    const stockMovers = [
      { symbol: 'YNDX', name: 'Яндекс', price: 2450.00, change: 125.30, changePercent: 5.38 },
      { symbol: 'TCSG', name: 'Тинькофф', price: 3890.00, change: -78.20, changePercent: -1.97 },
      { symbol: 'SBER', name: 'Сбербанк', price: 259.50, change: 8.70, changePercent: 3.47 },
      { symbol: 'GAZP', name: 'Газпром', price: 173.20, change: -5.40, changePercent: -3.02 },
      { symbol: 'LKOH', name: 'Лукойл', price: 6245.00, change: 245.80, changePercent: 4.10 },
    ];

    const cryptoMovers = [
      { symbol: 'BTC', name: 'Bitcoin', price: 43250.00, change: 1850.30, changePercent: 4.47 },
      { symbol: 'ETH', name: 'Ethereum', price: 2680.50, change: -125.20, changePercent: -4.46 },
      { symbol: 'SOL', name: 'Solana', price: 98.70, change: 8.90, changePercent: 9.91 },
      { symbol: 'ADA', name: 'Cardano', price: 0.48, change: -0.025, changePercent: -4.95 },
      { symbol: 'DOT', name: 'Polkadot', price: 7.35, change: 0.65, changePercent: 9.70 },
    ];

    return assetType === 'CRYPTO' ? cryptoMovers : stockMovers;
  }

  static getMockSearchResults(query, assetType) {
    const allAssets = {
      STOCK: [
        { symbol: 'SBER', name: 'ПАО Сбербанк', sector: 'Финансы' },
        { symbol: 'GAZP', name: 'Газпром', sector: 'Энергетика' },
        { symbol: 'LKOH', name: 'Лукойл', sector: 'Энергетика' },
        { symbol: 'YNDX', name: 'Яндекс', sector: 'Технологии' },
        { symbol: 'TCSG', name: 'Тинькофф', sector: 'Финансы' },
        { symbol: 'AAPL', name: 'Apple Inc.', sector: 'Технологии' },
        { symbol: 'MSFT', name: 'Microsoft Corp.', sector: 'Технологии' },
        { symbol: 'GOOGL', name: 'Alphabet Inc.', sector: 'Технологии' },
      ],
      CRYPTO: [
        { symbol: 'BTC', name: 'Bitcoin', sector: 'Криптовалюта' },
        { symbol: 'ETH', name: 'Ethereum', sector: 'Криптовалюта' },
        { symbol: 'BNB', name: 'Binance Coin', sector: 'Криптовалюта' },
        { symbol: 'ADA', name: 'Cardano', sector: 'Криптовалюта' },
        { symbol: 'SOL', name: 'Solana', sector: 'Криптовалюта' },
        { symbol: 'XRP', name: 'Ripple', sector: 'Криптовалюта' },
      ]
    };

    const assets = allAssets[assetType] || allAssets.STOCK;
    
    return assets.filter(asset => 
      asset.symbol.toLowerCase().includes(query.toLowerCase()) ||
      asset.name.toLowerCase().includes(query.toLowerCase())
    ).slice(0, 10);
  }

  static getMockHistoricalData(symbol, period, assetType) {
    const days = period === '1W' ? 7 : period === '1M' ? 30 : period === '3M' ? 90 : 365;
    const currentPrice = this.getMockPrice(symbol, assetType);
    const data = [];

    let price = currentPrice * 0.9; // Start 10% lower
    
    for (let i = 0; i < days; i++) {
      const date = new Date();
      date.setDate(date.getDate() - (days - i));
      
      // Random walk with slight upward trend
      const change = (Math.random() - 0.45) * price * 0.03;
      price = Math.max(price + change, currentPrice * 0.5);
      
      const volume = Math.floor(Math.random() * 500000) + 100000;
      
      data.push({
        date: date.toISOString().split('T')[0],
        open: price * (0.995 + Math.random() * 0.01),
        high: price * (1 + Math.random() * 0.03),
        low: price * (0.97 + Math.random() * 0.02),
        close: price,
        volume,
      });
    }

    // Ensure last price matches current price
    if (data.length > 0) {
      data[data.length - 1].close = currentPrice;
    }

    return data;
  }

  static async updateMarketDataCache() {
    // This would be called by a cron job to update cached market data
    try {
      console.log('Updating market data cache...');
      
      // In production, fetch real data and update database
      const symbols = ['SBER', 'GAZP', 'LKOH', 'YNDX', 'BTC', 'ETH'];
      
      for (const symbol of symbols) {
        const assetType = ['BTC', 'ETH'].includes(symbol) ? 'CRYPTO' : 'STOCK';
        const data = await this.getDetailedMarketData(symbol, assetType);
        
        // Update database with new data
        // await prisma.marketData.upsert({...});
        console.log(`Updated ${symbol}: $${data.price}`);
      }
      
      console.log('Market data cache updated successfully');
    } catch (error) {
      console.error('Error updating market data cache:', error);
    }
  }
}

module.exports = { MarketService };




