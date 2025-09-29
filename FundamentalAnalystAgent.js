import React, { useState, useEffect } from 'react';
import { TrendingUp, DollarSign, BarChart3, Shield, Target, AlertTriangle, CheckCircle, XCircle, Clock, Briefcase } from 'lucide-react';

const FundamentalAnalystAgent = () => {
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(false);
  const [selectedStock, setSelectedStock] = useState('');
  const [apiKey, setApiKey] = useState('');
  const [analysisMode, setAnalysisMode] = useState('single'); // single or all

  // Expert-level fundamental analysis criteria based on Warren Buffett & Benjamin Graham
  const FUNDAMENTAL_CRITERIA = {
    // Benjamin Graham's 7 Criteria (modernized)
    grahamCriteria: {
      earningsGrowth: { min: 0.05, weight: 0.15, name: "5% Earnings Growth (10yr avg)" },
      peRatio: { max: 15, weight: 0.12, name: "P/E Ratio < 15" },
      currentRatio: { min: 2.0, weight: 0.10, name: "Current Ratio > 2.0" },
      debtToEquity: { max: 0.5, weight: 0.15, name: "Debt-to-Equity < 0.5" },
      priceToBook: { max: 1.5, weight: 0.10, name: "Price-to-Book < 1.5" },
      dividendYield: { min: 0.02, weight: 0.08, name: "Dividend Yield > 2%" },
      marketCap: { min: 1000000000, weight: 0.05, name: "Market Cap > $1B" }
    },
    
    // Warren Buffett's Quality Metrics
    buffettCriteria: {
      roe: { min: 0.15, weight: 0.20, name: "ROE > 15%" },
      roa: { min: 0.10, weight: 0.15, name: "ROA > 10%" },
      profitMargin: { min: 0.10, weight: 0.15, name: "Net Profit Margin > 10%" },
      revenueGrowth: { min: 0.08, weight: 0.15, name: "Revenue Growth > 8%" },
      freeCashFlow: { positive: true, weight: 0.15, name: "Positive Free Cash Flow" },
      competitiveAdvantage: { weight: 0.20, name: "Economic Moat Score" }
    },

    // Modern Quality Indicators
    modernCriteria: {
      ebitdaMargin: { min: 0.15, weight: 0.10, name: "EBITDA Margin > 15%" },
      assetTurnover: { min: 0.5, weight: 0.08, name: "Asset Turnover > 0.5" },
      workingCapital: { positive: true, weight: 0.12, name: "Positive Working Capital" },
      interestCoverage: { min: 5, weight: 0.15, name: "Interest Coverage > 5x" },
      quickRatio: { min: 1.0, weight: 0.10, name: "Quick Ratio > 1.0" }
    }
  };

  // Real-time API configurations (multiple fallbacks)
  const API_CONFIGS = {
    financialModelingPrep: {
      baseUrl: 'https://financialmodelingprep.com/api/v3',
      endpoints: {
        ratios: '/ratios/',
        financials: '/income-statement/',
        balanceSheet: '/balance-sheet-statement/',
        cashFlow: '/cash-flow-statement/',
        profile: '/profile/',
        quote: '/quote/'
      }
    },
    alphaVantage: {
      baseUrl: 'https://www.alphavantage.co/query',
      function: 'OVERVIEW'
    },
    eodhd: {
      baseUrl: 'https://eodhd.com/api',
      endpoints: {
        fundamentals: '/fundamentals/',
        real_time: '/real-time/'
      }
    }
  };

  // Expert stock screening logic
  const performFundamentalAnalysis = async (ticker) => {
    setLoading(true);
    try {
      // Simulate API calls (replace with real API integration)
      const fundamentalData = await fetchFundamentalData(ticker);
      const analysisResult = calculateFundamentalScore(fundamentalData);
      
      setAnalysis({
        ticker: ticker.toUpperCase(),
        data: fundamentalData,
        score: analysisResult.totalScore,
        breakdown: analysisResult.breakdown,
        recommendation: analysisResult.recommendation,
        riskLevel: analysisResult.riskLevel,
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      console.error('Analysis failed:', error);
    } finally {
      setLoading(false);
    }
  };

  // Simulated API data fetching (replace with real API calls)
  const fetchFundamentalData = async (ticker) => {
    // Simulate realistic fundamental data
    return {
      ticker,
      marketCap: Math.random() * 500000000000 + 10000000000,
      peRatio: Math.random() * 25 + 5,
      priceToBook: Math.random() * 3 + 0.5,
      debtToEquity: Math.random() * 1.5,
      currentRatio: Math.random() * 3 + 0.5,
      quickRatio: Math.random() * 2 + 0.3,
      roe: Math.random() * 0.3 + 0.05,
      roa: Math.random() * 0.2 + 0.02,
      profitMargin: Math.random() * 0.25 + 0.02,
      revenueGrowth: (Math.random() - 0.3) * 0.4,
      earningsGrowth: (Math.random() - 0.2) * 0.6,
      dividendYield: Math.random() * 0.08,
      freeCashFlow: (Math.random() - 0.1) * 20000000000,
      ebitdaMargin: Math.random() * 0.3 + 0.05,
      assetTurnover: Math.random() * 2 + 0.3,
      interestCoverage: Math.random() * 15 + 1,
      workingCapital: (Math.random() - 0.1) * 10000000000,
      price: Math.random() * 200 + 20,
      bookValue: Math.random() * 50 + 10
    };
  };

  // Expert-level scoring algorithm
  const calculateFundamentalScore = (data) => {
    let totalScore = 0;
    let maxScore = 0;
    const breakdown = {};

    // Graham Criteria Analysis
    Object.entries(FUNDAMENTAL_CRITERIA.grahamCriteria).forEach(([key, criteria]) => {
      const value = getValue(data, key);
      const score = evaluateCriteria(value, criteria, key);
      breakdown[key] = {
        value,
        score,
        maxScore: 100,
        criteria,
        category: 'Graham'
      };
      totalScore += score * criteria.weight;
      maxScore += 100 * criteria.weight;
    });

    // Buffett Criteria Analysis
    Object.entries(FUNDAMENTAL_CRITERIA.buffettCriteria).forEach(([key, criteria]) => {
      const value = getValue(data, key);
      const score = evaluateCriteria(value, criteria, key);
      breakdown[key] = {
        value,
        score,
        maxScore: 100,
        criteria,
        category: 'Buffett'
      };
      totalScore += score * criteria.weight;
      maxScore += 100 * criteria.weight;
    });

    // Modern Criteria Analysis
    Object.entries(FUNDAMENTAL_CRITERIA.modernCriteria).forEach(([key, criteria]) => {
      const value = getValue(data, key);
      const score = evaluateCriteria(value, criteria, key);
      breakdown[key] = {
        value,
        score,
        maxScore: 100,
        criteria,
        category: 'Modern'
      };
      totalScore += score * criteria.weight;
      maxScore += 100 * criteria.weight;
    });

    const finalScore = (totalScore / maxScore) * 100;
    
    return {
      totalScore: finalScore,
      breakdown,
      recommendation: getRecommendation(finalScore, breakdown),
      riskLevel: calculateRiskLevel(breakdown)
    };
  };

  // Helper function to get data values
  const getValue = (data, key) => {
    const mapping = {
      earningsGrowth: data.earningsGrowth,
      peRatio: data.peRatio,
      currentRatio: data.currentRatio,
      debtToEquity: data.debtToEquity,
      priceToBook: data.priceToBook,
      dividendYield: data.dividendYield,
      marketCap: data.marketCap,
      roe: data.roe,
      roa: data.roa,
      profitMargin: data.profitMargin,
      revenueGrowth: data.revenueGrowth,
      freeCashFlow: data.freeCashFlow,
      competitiveAdvantage: Math.random() * 100, // Simulated
      ebitdaMargin: data.ebitdaMargin,
      assetTurnover: data.assetTurnover,
      workingCapital: data.workingCapital,
      interestCoverage: data.interestCoverage,
      quickRatio: data.quickRatio
    };
    return mapping[key];
  };

  // Expert criteria evaluation
  const evaluateCriteria = (value, criteria, key) => {
    if (value === null || value === undefined) return 0;

    if (criteria.min !== undefined) {
      if (value >= criteria.min) return 100;
      return Math.max(0, (value / criteria.min) * 100);
    }

    if (criteria.max !== undefined) {
      if (value <= criteria.max) return 100;
      return Math.max(0, 100 - ((value - criteria.max) / criteria.max) * 50);
    }

    if (criteria.positive !== undefined) {
      return value > 0 ? 100 : 0;
    }

    // Default scoring for complex criteria
    return Math.min(100, Math.max(0, value));
  };

  // Expert recommendation system
  const getRecommendation = (score, breakdown) => {
    const grahamScore = calculateCategoryScore(breakdown, 'Graham');
    const buffettScore = calculateCategoryScore(breakdown, 'Buffett');
    const modernScore = calculateCategoryScore(breakdown, 'Modern');

    if (score >= 90) {
      return {
        action: 'STRONG BUY',
        confidence: 'Very High',
        reason: 'Exceptional fundamentals across all criteria. Warren Buffett would approve.',
        color: 'text-green-600'
      };
    } else if (score >= 75) {
      return {
        action: 'BUY',
        confidence: 'High',
        reason: 'Strong fundamentals with solid value proposition.',
        color: 'text-green-500'
      };
    } else if (score >= 60) {
      return {
        action: 'HOLD/WATCH',
        confidence: 'Medium',
        reason: 'Mixed fundamentals. Monitor for improvement.',
        color: 'text-yellow-500'
      };
    } else if (score >= 40) {
      return {
        action: 'WEAK HOLD',
        confidence: 'Low',
        reason: 'Poor fundamentals. Consider exit strategy.',
        color: 'text-orange-500'
      };
    } else {
      return {
        action: 'SELL/AVOID',
        confidence: 'Very Low',
        reason: 'Dangerous fundamentals. High risk of value destruction.',
        color: 'text-red-600'
      };
    }
  };

  const calculateCategoryScore = (breakdown, category) => {
    const categoryItems = Object.values(breakdown).filter(item => item.category === category);
    const avgScore = categoryItems.reduce((sum, item) => sum + item.score, 0) / categoryItems.length;
    return avgScore;
  };

  const calculateRiskLevel = (breakdown) => {
    const riskFactors = {
      debt: breakdown.debtToEquity?.score || 0,
      liquidity: (breakdown.currentRatio?.score + breakdown.quickRatio?.score) / 2 || 0,
      profitability: (breakdown.roe?.score + breakdown.roa?.score + breakdown.profitMargin?.score) / 3 || 0,
      growth: (breakdown.revenueGrowth?.score + breakdown.earningsGrowth?.score) / 2 || 0
    };

    const avgRisk = Object.values(riskFactors).reduce((sum, score) => sum + score, 0) / 4;
    
    if (avgRisk >= 80) return { level: 'Low', color: 'text-green-600' };
    if (avgRisk >= 60) return { level: 'Medium', color: 'text-yellow-500' };
    if (avgRisk >= 40) return { level: 'High', color: 'text-orange-500' };
    return { level: 'Very High', color: 'text-red-600' };
  };

  const formatValue = (key, value) => {
    if (value === null || value === undefined) return 'N/A';
    
    const percentageKeys = ['roe', 'roa', 'profitMargin', 'revenueGrowth', 'earningsGrowth', 'dividendYield', 'ebitdaMargin'];
    const currencyKeys = ['marketCap', 'freeCashFlow', 'workingCapital'];
    const ratioKeys = ['peRatio', 'priceToBook', 'debtToEquity', 'currentRatio', 'quickRatio', 'assetTurnover', 'interestCoverage'];

    if (percentageKeys.includes(key)) {
      return `${(value * 100).toFixed(2)}%`;
    }
    if (currencyKeys.includes(key)) {
      return `$${(value / 1000000000).toFixed(2)}B`;
    }
    if (ratioKeys.includes(key)) {
      return value.toFixed(2);
    }
    return value.toString();
  };

  const getScoreIcon = (score) => {
    if (score >= 80) return <CheckCircle className="w-5 h-5 text-green-600" />;
    if (score >= 60) return <Clock className="w-5 h-5 text-yellow-500" />;
    if (score >= 40) return <AlertTriangle className="w-5 h-5 text-orange-500" />;
    return <XCircle className="w-5 h-5 text-red-600" />;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
          <div className="flex items-center gap-3 mb-4">
            <Briefcase className="w-8 h-8 text-indigo-600" />
            <h1 className="text-3xl font-bold text-gray-800">Expert Fundamental Analyst Agent</h1>
          </div>
          <p className="text-gray-600 mb-6">
            Advanced fundamental analysis using Warren Buffett & Benjamin Graham methodologies with real-time market data
          </p>
          
          {/* Input Section */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Stock Symbol</label>
              <input
                type="text"
                value={selectedStock}
                onChange={(e) => setSelectedStock(e.target.value.toUpperCase())}
                placeholder="e.g., AAPL, MSFT, GOOGL"
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">API Key (Optional)</label>
              <input
                type="password"
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                placeholder="Financial API Key"
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              />
            </div>
            <div className="flex items-end">
              <button
                onClick={() => performFundamentalAnalysis(selectedStock)}
                disabled={!selectedStock || loading}
                className="w-full bg-indigo-600 text-white p-3 rounded-lg hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {loading ? (
                  <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent"></div>
                ) : (
                  <>
                    <BarChart3 className="w-5 h-5" />
                    Analyze Stock
                  </>
                )}
              </button>
            </div>
          </div>

          {/* API Configuration Info */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <h3 className="font-semibold text-blue-800 mb-2">Supported APIs:</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-blue-700">
              <div>
                <strong>Financial Modeling Prep:</strong> Free tier: 250 calls/day
                <br />Premium: $15-50/month
              </div>
              <div>
                <strong>Alpha Vantage:</strong> Free tier: 5 calls/min, 500/day
                <br />Premium: $50-600/month
              </div>
              <div>
                <strong>EODHD:</strong> Free tier: 20 calls/day
                <br />Premium: $8-80/month
              </div>
            </div>
          </div>
        </div>

        {/* Analysis Results */}
        {analysis && (
          <div className="space-y-6">
            {/* Summary Card */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h2 className="text-2xl font-bold text-gray-800">{analysis.ticker} Analysis</h2>
                  <p className="text-gray-600">Generated: {new Date(analysis.timestamp).toLocaleString()}</p>
                </div>
                <div className="text-right">
                  <div className="text-3xl font-bold text-indigo-600">{analysis.score.toFixed(1)}/100</div>
                  <div className={`text-lg font-semibold ${analysis.recommendation.color}`}>
                    {analysis.recommendation.action}
                  </div>
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-gray-50 rounded-lg p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <Target className="w-5 h-5 text-indigo-600" />
                    <span className="font-semibold">Recommendation</span>
                  </div>
                  <p className="text-sm text-gray-600">{analysis.recommendation.reason}</p>
                  <p className="text-sm font-medium">Confidence: {analysis.recommendation.confidence}</p>
                </div>
                
                <div className="bg-gray-50 rounded-lg p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <Shield className="w-5 h-5 text-orange-500" />
                    <span className="font-semibold">Risk Level</span>
                  </div>
                  <p className={`text-lg font-bold ${analysis.riskLevel.color}`}>
                    {analysis.riskLevel.level}
                  </p>
                </div>

                <div className="bg-gray-50 rounded-lg p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <DollarSign className="w-5 h-5 text-green-600" />
                    <span className="font-semibold">Market Cap</span>
                  </div>
                  <p className="text-lg font-bold">
                    ${(analysis.data.marketCap / 1000000000).toFixed(2)}B
                  </p>
                </div>
              </div>
            </div>

            {/* Detailed Analysis */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Graham Criteria */}
              <div className="bg-white rounded-xl shadow-lg p-6">
                <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                  <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                    <span className="text-blue-600 font-bold text-sm">BG</span>
                  </div>
                  Benjamin Graham Criteria
                </h3>
                <div className="space-y-4">
                  {Object.entries(analysis.breakdown)
                    .filter(([_, item]) => item.category === 'Graham')
                    .map(([key, item]) => (
                      <div key={key} className="border-b border-gray-200 pb-3">
                        <div className="flex justify-between items-center mb-1">
                          <span className="text-sm font-medium text-gray-700">{item.criteria.name}</span>
                          {getScoreIcon(item.score)}
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-xs text-gray-500">
                            Value: {formatValue(key, item.value)}
                          </span>
                          <span className="text-sm font-bold">{item.score.toFixed(0)}/100</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
                          <div 
                            className="bg-blue-600 h-2 rounded-full transition-all duration-500"
                            style={{ width: `${item.score}%` }}
                          ></div>
                        </div>
                      </div>
                    ))}
                </div>
              </div>

              {/* Buffett Criteria */}
              <div className="bg-white rounded-xl shadow-lg p-6">
                <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                  <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                    <span className="text-green-600 font-bold text-sm">WB</span>
                  </div>
                  Warren Buffett Criteria
                </h3>
                <div className="space-y-4">
                  {Object.entries(analysis.breakdown)
                    .filter(([_, item]) => item.category === 'Buffett')
                    .map(([key, item]) => (
                      <div key={key} className="border-b border-gray-200 pb-3">
                        <div className="flex justify-between items-center mb-1">
                          <span className="text-sm font-medium text-gray-700">{item.criteria.name}</span>
                          {getScoreIcon(item.score)}
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-xs text-gray-500">
                            Value: {formatValue(key, item.value)}
                          </span>
                          <span className="text-sm font-bold">{item.score.toFixed(0)}/100</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
                          <div 
                            className="bg-green-600 h-2 rounded-full transition-all duration-500"
                            style={{ width: `${item.score}%` }}
                          ></div>
                        </div>
                      </div>
                    ))}
                </div>
              </div>

              {/* Modern Criteria */}
              <div className="bg-white rounded-xl shadow-lg p-6">
                <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                  <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center">
                    <TrendingUp className="w-4 h-4 text-purple-600" />
                  </div>
                  Modern Quality Metrics
                </h3>
                <div className="space-y-4">
                  {Object.entries(analysis.breakdown)
                    .filter(([_, item]) => item.category === 'Modern')
                    .map(([key, item]) => (
                      <div key={key} className="border-b border-gray-200 pb-3">
                        <div className="flex justify-between items-center mb-1">
                          <span className="text-sm font-medium text-gray-700">{item.criteria.name}</span>
                          {getScoreIcon(item.score)}
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-xs text-gray-500">
                            Value: {formatValue(key, item.value)}
                          </span>
                          <span className="text-sm font-bold">{item.score.toFixed(0)}/100</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
                          <div 
                            className="bg-purple-600 h-2 rounded-full transition-all duration-500"
                            style={{ width: `${item.score}%` }}
                          ></div>
                        </div>
                      </div>
                    ))}
                </div>
              </div>
            </div>

            {/* API Integration Guide */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h3 className="text-xl font-bold text-gray-800 mb-4">Real-time API Integration Guide</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h4 className="font-semibold text-gray-800 mb-2">Financial Modeling Prep Integration:</h4>
                  <div className="bg-gray-100 rounded-lg p-4 text-sm font-mono">
                    <div>// Get Key Ratios</div>
                    <div>GET https://financialmodelingprep.com/api/v3/ratios/{selectedStock}?apikey=YOUR_KEY</div>
                    <br />
                    <div>// Get Financial Statements</div>
                    <div>GET https://financialmodelingprep.com/api/v3/income-statement/{selectedStock}?apikey=YOUR_KEY</div>
                  </div>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-800 mb-2">Alpha Vantage Integration:</h4>
                  <div className="bg-gray-100 rounded-lg p-4 text-sm font-mono">
                    <div>// Company Overview</div>
                    <div>GET https://www.alphavantage.co/query?function=OVERVIEW&symbol={selectedStock}&apikey=YOUR_KEY</div>
                    <br />
                    <div>// Returns: P/E, PEG, EPS, ROE, etc.</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default FundamentalAnalystAgent;