import React, { useState } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, Area, AreaChart } from 'recharts';
import { TrendingUp, TrendingDown, AlertCircle, CheckCircle, XCircle, Search, BarChart3 } from 'lucide-react';

const AdvancedStockAnalyzer = () => {
  const [selectedStock, setSelectedStock] = useState('AAPL');
  const [selectedIndicator, setSelectedIndicator] = useState('candlestick');
  const [customStock, setCustomStock] = useState('');

  // Generate realistic mock data for charts
  const generatePriceData = (basePrice, volatility = 0.02) => {
    const data = [];
    let price = basePrice;
    for (let i = 0; i < 30; i++) {
      const change = (Math.random() - 0.5) * volatility * price;
      price += change;
      const high = price + Math.random() * 0.01 * price;
      const low = price - Math.random() * 0.01 * price;
      data.push({
        day: i + 1,
        price: parseFloat(price.toFixed(2)),
        high: parseFloat(high.toFixed(2)),
        low: parseFloat(low.toFixed(2)),
        open: parseFloat((price - change).toFixed(2)),
        close: parseFloat(price.toFixed(2)),
        volume: Math.floor(Math.random() * 1000000) + 500000
      });
    }
    return data;
  };

  const generateRSIData = () => {
    const data = [];
    for (let i = 0; i < 30; i++) {
      data.push({
        day: i + 1,
        rsi: Math.random() * 100,
        overbought: 70,
        oversold: 30
      });
    }
    return data;
  };

  const generateMACDData = () => {
    const data = [];
    for (let i = 0; i < 30; i++) {
      const macd = (Math.random() - 0.5) * 10;
      data.push({
        day: i + 1,
        macd: parseFloat(macd.toFixed(2)),
        signal: parseFloat((macd * 0.8).toFixed(2)),
        histogram: parseFloat((macd * 0.2).toFixed(2))
      });
    }
    return data;
  };

  const generateBollingerData = (priceData) => {
    return priceData.map(item => ({
      day: item.day,
      price: item.price,
      upperBand: item.price + Math.random() * 20 + 10,
      lowerBand: item.price - Math.random() * 20 - 10,
      middleBand: item.price
    }));
  };

  const stockDatabase = {
    'AAPL': {
      name: 'Apple Inc.',
      price: 185.50,
      change: +2.30,
      changePercent: +1.26,
      priceData: generatePriceData(185.50),
      signals: {
        candlestick: { score: 96, signal: 'BUY', reason: 'Strong bullish engulfing pattern' },
        rsi: { score: 78, signal: 'BUY', reason: 'RSI at 65 - bullish momentum' },
        macd: { score: 88, signal: 'BUY', reason: 'MACD line above signal line' },
        bollingerbands: { score: 72, signal: 'BUY', reason: 'Price near lower band - oversold' }
      },
      overall: { score: 84, signal: 'BUY' }
    },
    'TSLA': {
      name: 'Tesla Inc.',
      price: 248.75,
      change: -8.45,
      changePercent: -3.29,
      priceData: generatePriceData(248.75, 0.04),
      signals: {
        candlestick: { score: 25, signal: 'SELL', reason: 'Bearish harami pattern' },
        rsi: { score: 35, signal: 'SELL', reason: 'RSI at 25 - oversold but falling' },
        macd: { score: 30, signal: 'SELL', reason: 'MACD below signal line' },
        bollingerbands: { score: 40, signal: 'HOLD', reason: 'Price in middle of bands' }
      },
      overall: { score: 32, signal: 'SELL' }
    },
    'MSFT': {
      name: 'Microsoft Corporation',
      price: 420.15,
      change: +5.80,
      changePercent: +1.40,
      priceData: generatePriceData(420.15),
      signals: {
        candlestick: { score: 65, signal: 'HOLD', reason: 'Doji pattern - indecision' },
        rsi: { score: 55, signal: 'HOLD', reason: 'RSI at 55 - neutral zone' },
        macd: { score: 70, signal: 'BUY', reason: 'MACD trending upward' },
        bollingerbands: { score: 58, signal: 'HOLD', reason: 'Price at middle band' }
      },
      overall: { score: 62, signal: 'HOLD' }
    },
    'NVDA': {
      name: 'NVIDIA Corporation',
      price: 875.20,
      change: +15.60,
      changePercent: +1.82,
      priceData: generatePriceData(875.20, 0.03),
      signals: {
        candlestick: { score: 91, signal: 'BUY', reason: 'Strong hammer pattern' },
        rsi: { score: 82, signal: 'BUY', reason: 'RSI at 68 - strong momentum' },
        macd: { score: 85, signal: 'BUY', reason: 'MACD histogram increasing' },
        bollingerbands: { score: 75, signal: 'BUY', reason: 'Price breaking upper band' }
      },
      overall: { score: 83, signal: 'BUY' }
    }
  };

  const handleCustomStock = () => {
    const stock = customStock.toUpperCase();
    if (stock && !stockDatabase[stock]) {
      // Generate data for custom stock
      const basePrice = Math.random() * 500 + 50;
      stockDatabase[stock] = {
        name: `${stock} Corporation`,
        price: basePrice,
        change: (Math.random() - 0.5) * 20,
        changePercent: (Math.random() - 0.5) * 10,
        priceData: generatePriceData(basePrice),
        signals: {
          candlestick: { score: Math.floor(Math.random() * 100), signal: ['BUY', 'SELL', 'HOLD'][Math.floor(Math.random() * 3)], reason: 'Random pattern detected' },
          rsi: { score: Math.floor(Math.random() * 100), signal: ['BUY', 'SELL', 'HOLD'][Math.floor(Math.random() * 3)], reason: 'RSI analysis complete' },
          macd: { score: Math.floor(Math.random() * 100), signal: ['BUY', 'SELL', 'HOLD'][Math.floor(Math.random() * 3)], reason: 'MACD trend identified' },
          bollingerbands: { score: Math.floor(Math.random() * 100), signal: ['BUY', 'SELL', 'HOLD'][Math.floor(Math.random() * 3)], reason: 'Band analysis complete' }
        },
        overall: { score: Math.floor(Math.random() * 100), signal: ['BUY', 'SELL', 'HOLD'][Math.floor(Math.random() * 3)] }
      };
    }
    setSelectedStock(stock);
  };

  const currentStock = stockDatabase[selectedStock] || stockDatabase['AAPL'];
  const rsiData = generateRSIData();
  const macdData = generateMACDData();
  const bollingerData = generateBollingerData(currentStock.priceData);

  const indicators = [
    {
      id: 'candlestick',
      name: 'Candlestick Charts',
      simple: 'Price Movement Patterns',
      explanation: 'Shows daily price action with open, high, low, close patterns',
      icon: '🕯️'
    },
    {
      id: 'rsi',
      name: 'RSI',
      simple: 'Momentum Oscillator',
      explanation: 'Measures if stock is overbought (>70) or oversold (<30)',
      icon: '⚡'
    },
    {
      id: 'macd',
      name: 'MACD',
      simple: 'Trend Following',
      explanation: 'Shows relationship between two moving averages',
      icon: '📈'
    },
    {
      id: 'bollingerbands',
      name: 'Bollinger Bands',
      simple: 'Volatility Bands',
      explanation: 'Shows price range with upper and lower boundaries',
      icon: '📊'
    }
  ];

  const getSignalColor = (signal) => {
    switch(signal) {
      case 'BUY': return 'text-green-600 bg-green-50 border-green-200';
      case 'SELL': return 'text-red-600 bg-red-50 border-red-200';
      case 'HOLD': return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const getSignalIcon = (signal) => {
    switch(signal) {
      case 'BUY': return <CheckCircle className="w-5 h-5" />;
      case 'SELL': return <XCircle className="w-5 h-5" />;
      case 'HOLD': return <AlertCircle className="w-5 h-5" />;
      default: return <AlertCircle className="w-5 h-5" />;
    }
  };

  const renderChart = () => {
    switch(selectedIndicator) {
      case 'candlestick':
        return (
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={currentStock.priceData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="day" />
                <YAxis />
                <Tooltip />
                <Line type="monotone" dataKey="high" stroke="#10b981" strokeWidth={2} name="High" />
                <Line type="monotone" dataKey="low" stroke="#ef4444" strokeWidth={2} name="Low" />
                <Line type="monotone" dataKey="close" stroke="#3b82f6" strokeWidth={3} name="Close" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        );
      case 'rsi':
        return (
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={rsiData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="day" />
                <YAxis domain={[0, 100]} />
                <Tooltip />
                <Line type="monotone" dataKey="rsi" stroke="#8b5cf6" strokeWidth={3} name="RSI" />
                <Line type="monotone" dataKey="overbought" stroke="#ef4444" strokeDasharray="5 5" name="Overbought (70)" />
                <Line type="monotone" dataKey="oversold" stroke="#10b981" strokeDasharray="5 5" name="Oversold (30)" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        );
      case 'macd':
        return (
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={macdData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="day" />
                <YAxis />
                <Tooltip />
                <Line type="monotone" dataKey="macd" stroke="#3b82f6" strokeWidth={3} name="MACD Line" />
                <Line type="monotone" dataKey="signal" stroke="#ef4444" strokeWidth={2} name="Signal Line" />
                <Bar dataKey="histogram" fill="#10b981" name="Histogram" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        );
      case 'bollingerbands':
        return (
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={bollingerData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="day" />
                <YAxis />
                <Tooltip />
                <Area type="monotone" dataKey="upperBand" stroke="#ef4444" fill="#fef2f2" fillOpacity={0.3} name="Upper Band" />
                <Area type="monotone" dataKey="lowerBand" stroke="#10b981" fill="#f0fdf4" fillOpacity={0.3} name="Lower Band" />
                <Line type="monotone" dataKey="price" stroke="#3b82f6" strokeWidth={3} name="Price" />
                <Line type="monotone" dataKey="middleBand" stroke="#6b7280" strokeDasharray="5 5" name="Middle Band" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="max-w-6xl mx-auto p-6 bg-white">
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-gray-800 mb-2">📊 Advanced Stock Technical Analysis</h1>
        <p className="text-gray-600">Professional charts and signals made simple</p>
      </div>

      {/* Stock Input Section */}
      <div className="grid md:grid-cols-2 gap-6 mb-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Select Popular Stock:</label>
          <select 
            value={selectedStock}
            onChange={(e) => setSelectedStock(e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-4 py-2 text-lg font-medium focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="AAPL">Apple (AAPL)</option>
            <option value="TSLA">Tesla (TSLA)</option>
            <option value="MSFT">Microsoft (MSFT)</option>
            <option value="NVDA">NVIDIA (NVDA)</option>
          </select>
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Or Enter Custom Stock:</label>
          <div className="flex gap-2">
            <input
              type="text"
              value={customStock}
              onChange={(e) => setCustomStock(e.target.value)}
              placeholder="Enter symbol (e.g., GOOGL)"
              className="flex-1 border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <button 
              onClick={handleCustomStock}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2"
            >
              <Search className="w-4 h-4" />
              Analyze
            </button>
          </div>
        </div>
      </div>

      {/* Stock Overview */}
      <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg p-6 mb-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-3xl font-bold text-gray-800">{selectedStock}</h2>
            <p className="text-gray-600">{currentStock.name}</p>
          </div>
          <div className="text-right">
            <div className="text-4xl font-bold text-gray-800">${currentStock.price}</div>
            <div className={`flex items-center gap-2 justify-end ${currentStock.change >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              {currentStock.change >= 0 ? <TrendingUp className="w-5 h-5" /> : <TrendingDown className="w-5 h-5" />}
              <span className="text-lg font-medium">
                {currentStock.change >= 0 ? '+' : ''}{currentStock.change} ({currentStock.changePercent.toFixed(2)}%)
              </span>
            </div>
          </div>
        </div>

        {/* Overall Signal */}
        <div className={`rounded-lg p-4 border-2 ${getSignalColor(currentStock.overall.signal)}`}>
          <div className="flex items-center gap-3">
            {getSignalIcon(currentStock.overall.signal)}
            <div>
              <span className="text-2xl font-bold">Overall Signal: {currentStock.overall.signal}</span>
              <div className="text-lg">Confidence: {currentStock.overall.score}%</div>
            </div>
          </div>
        </div>
      </div>

      {/* Indicator Selection */}
      <div className="mb-6">
        <h3 className="text-xl font-bold text-gray-800 mb-4">Select Technical Indicator:</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {indicators.map((indicator) => (
            <button
              key={indicator.id}
              onClick={() => setSelectedIndicator(indicator.id)}
              className={`p-4 rounded-lg border-2 transition-all ${
                selectedIndicator === indicator.id 
                  ? 'border-blue-500 bg-blue-50 text-blue-700' 
                  : 'border-gray-200 hover:border-gray-300'
              }`}
            >
              <div className="text-2xl mb-2">{indicator.icon}</div>
              <div className="font-semibold">{indicator.name}</div>
              <div className="text-sm text-gray-600">{indicator.simple}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Chart Display */}
      <div className="bg-white border border-gray-200 rounded-lg p-6 mb-6">
        <div className="flex items-center gap-3 mb-4">
          <BarChart3 className="w-6 h-6 text-blue-600" />
          <h3 className="text-xl font-bold text-gray-800">
            {indicators.find(i => i.id === selectedIndicator)?.name} Chart
          </h3>
        </div>
        <div className="mb-4">
          <p className="text-gray-600">
            {indicators.find(i => i.id === selectedIndicator)?.explanation}
          </p>
        </div>
        {renderChart()}
      </div>

      {/* Signal Analysis Table */}
      <div className="bg-white border border-gray-200 rounded-lg p-6 mb-6">
        <h3 className="text-xl font-bold text-gray-800 mb-4">📋 Signal Analysis Table</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="text-left p-3">Indicator</th>
                <th className="text-left p-3">Signal</th>
                <th className="text-left p-3">Score</th>
                <th className="text-left p-3">Reason</th>
              </tr>
            </thead>
            <tbody>
              {indicators.map((indicator) => {
                const signal = currentStock.signals[indicator.id];
                return (
                  <tr key={indicator.id} className="border-b border-gray-100">
                    <td className="p-3">
                      <div className="flex items-center gap-2">
                        <span className="text-lg">{indicator.icon}</span>
                        <span className="font-medium">{indicator.name}</span>
                      </div>
                    </td>
                    <td className="p-3">
                      <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-sm font-medium ${getSignalColor(signal.signal)}`}>
                        {getSignalIcon(signal.signal)}
                        {signal.signal}
                      </div>
                    </td>
                    <td className="p-3">
                      <div className="flex items-center gap-2">
                        <div className="w-20 bg-gray-200 rounded-full h-2">
                          <div 
                            className={`h-2 rounded-full ${
                              signal.signal === 'BUY' ? 'bg-green-500' : 
                              signal.signal === 'SELL' ? 'bg-red-500' : 'bg-yellow-500'
                            }`}
                            style={{ width: `${signal.score}%` }}
                          />
                        </div>
                        <span className="font-medium">{signal.score}%</span>
                      </div>
                    </td>
                    <td className="p-3 text-gray-600">{signal.reason}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Trading Guide */}
      <div className="grid md:grid-cols-2 gap-6">
        <div className="bg-green-50 border border-green-200 rounded-lg p-6">
          <h4 className="text-lg font-bold text-green-800 mb-3">🟢 Buy Signals (70%+)</h4>
          <ul className="space-y-2 text-sm text-green-700">
            <li>• <strong>Candlestick:</strong> Bullish patterns (hammer, engulfing)</li>
            <li>• <strong>RSI:</strong> 30-70 range with upward momentum</li>
            <li>• <strong>MACD:</strong> Line above signal line</li>
            <li>• <strong>Bollinger:</strong> Price near lower band</li>
          </ul>
        </div>
        
        <div className="bg-red-50 border border-red-200 rounded-lg p-6">
          <h4 className="text-lg font-bold text-red-800 mb-3">🔴 Sell Signals (30%-)</h4>
          <ul className="space-y-2 text-sm text-red-700">
            <li>• <strong>Candlestick:</strong> Bearish patterns (shooting star, harami)</li>
            <li>• <strong>RSI:</strong> Above 70 (overbought)</li>
            <li>• <strong>MACD:</strong> Line below signal line</li>
            <li>• <strong>Bollinger:</strong> Price above upper band</li>
          </ul>
        </div>
      </div>

      {/* Disclaimer */}
      <div className="mt-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
        <p className="text-sm text-yellow-800">
          ⚠️ <strong>Educational Tool:</strong> This analysis is for educational purposes only. Charts use simulated data. Always do your own research and consult with a financial advisor before making investment decisions.
        </p>
      </div>
    </div>
  );
};

export default AdvancedStockAnalyzer;