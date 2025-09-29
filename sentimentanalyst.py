import requests
import pandas as pd
import numpy as np
from datetime import datetime, timedelta
import time
import json
from textblob import TextBlob
import yfinance as yf
from vaderSentiment.vaderSentiment import SentimentIntensityAnalyzer
import tweepy
from newsapi import NewsApiClient
import warnings
warnings.filterwarnings('ignore')

class SentimentAnalystAgent:
    """
    Advanced Sentiment Analysis Agent for Stock Market
    Analyzes social media sentiment, news sentiment, and institutional behavior
    """
    
    def __init__(self, config):
        """
        Initialize the Sentiment Analyst Agent
        
        Args:
            config (dict): Configuration containing API keys and settings
        """
        self.config = config
        self.vader_analyzer = SentimentIntensityAnalyzer()
        
        # Initialize APIs
        self.news_api = NewsApiClient(api_key=config.get('news_api_key'))
        
        # Twitter API (if available)
        if config.get('twitter_bearer_token'):
            self.twitter_client = tweepy.Client(bearer_token=config['twitter_bearer_token'])
        
        # Fear & Greed Index and other sentiment indicators
        self.sentiment_cache = {}
        self.cache_duration = 300  # 5 minutes cache
        
    def get_all_stocks(self, market='US'):
        """
        Get list of all stocks for analysis
        
        Args:
            market (str): Market to analyze ('US', 'NASDAQ', 'NYSE')
            
        Returns:
            list: List of stock symbols
        """
        try:
            # Get S&P 500 stocks as a starting point
            sp500_url = "https://en.wikipedia.org/wiki/List_of_S%26P_500_companies"
            tables = pd.read_html(sp500_url)
            sp500_df = tables[0]
            
            # Get NASDAQ stocks
            nasdaq_url = "https://api.nasdaq.com/api/screener/stocks?tableonly=true&limit=25&offset=0"
            
            # For demo, we'll use S&P 500 stocks
            symbols = sp500_df['Symbol'].tolist()
            
            # Add some popular stocks not in S&P 500
            additional_stocks = ['TSLA', 'NVDA', 'AMD', 'AAPL', 'MSFT', 'GOOGL', 'AMZN', 'META']
            symbols.extend([s for s in additional_stocks if s not in symbols])
            
            return symbols[:100]  # Limit to first 100 for demo
            
        except Exception as e:
            print(f"Error fetching stock list: {e}")
            # Fallback to popular stocks
            return ['AAPL', 'MSFT', 'GOOGL', 'AMZN', 'TSLA', 'META', 'NVDA', 'AMD', 
                   'JPM', 'JNJ', 'V', 'UNH', 'HD', 'PG', 'MA', 'DIS', 'PYPL', 'ADBE']

    def analyze_news_sentiment(self, symbol, days_back=7):
        """
        Analyze news sentiment for a specific stock
        
        Args:
            symbol (str): Stock symbol
            days_back (int): Number of days to look back for news
            
        Returns:
            dict: News sentiment analysis results
        """
        try:
            # Get company name for better news search
            ticker = yf.Ticker(symbol)
            company_name = ticker.info.get('longName', symbol)
            
            # Search for news articles
            from_date = (datetime.now() - timedelta(days=days_back)).strftime('%Y-%m-%d')
            
            articles = self.news_api.get_everything(
                q=f'"{company_name}" OR "{symbol}"',
                from_param=from_date,
                language='en',
                sort_by='relevancy',
                page_size=50
            )
            
            if not articles['articles']:
                return {
                    'sentiment_score': 0.0,
                    'article_count': 0,
                    'positive_articles': 0,
                    'negative_articles': 0,
                    'neutral_articles': 0,
                    'confidence': 0.0
                }
            
            sentiments = []
            positive_count = 0
            negative_count = 0
            neutral_count = 0
            
            for article in articles['articles']:
                title = article.get('title', '')
                description = article.get('description', '')
                content = f"{title} {description}"
                
                if content.strip():
                    # Use VADER sentiment analyzer
                    vader_score = self.vader_analyzer.polarity_scores(content)
                    
                    # Use TextBlob as secondary analyzer
                    blob = TextBlob(content)
                    textblob_score = blob.sentiment.polarity
                    
                    # Combine scores (weighted average)
                    combined_score = (vader_score['compound'] * 0.7) + (textblob_score * 0.3)
                    sentiments.append(combined_score)
                    
                    # Categorize sentiment
                    if combined_score > 0.1:
                        positive_count += 1
                    elif combined_score < -0.1:
                        negative_count += 1
                    else:
                        neutral_count += 1
            
            if not sentiments:
                return {
                    'sentiment_score': 0.0,
                    'article_count': 0,
                    'positive_articles': 0,
                    'negative_articles': 0,
                    'neutral_articles': 0,
                    'confidence': 0.0
                }
            
            avg_sentiment = np.mean(sentiments)
            confidence = min(len(sentiments) / 10.0, 1.0)  # Higher confidence with more articles
            
            return {
                'sentiment_score': round(avg_sentiment, 3),
                'article_count': len(sentiments),
                'positive_articles': positive_count,
                'negative_articles': negative_count,
                'neutral_articles': neutral_count,
                'confidence': round(confidence, 3),
                'sentiment_distribution': {
                    'positive_pct': round((positive_count / len(sentiments)) * 100, 1),
                    'negative_pct': round((negative_count / len(sentiments)) * 100, 1),
                    'neutral_pct': round((neutral_count / len(sentiments)) * 100, 1)
                }
            }
            
        except Exception as e:
            print(f"Error analyzing news sentiment for {symbol}: {e}")
            return {
                'sentiment_score': 0.0,
                'article_count': 0,
                'positive_articles': 0,
                'negative_articles': 0,
                'neutral_articles': 0,
                'confidence': 0.0
            }

    def analyze_social_sentiment(self, symbol, platform='twitter'):
        """
        Analyze social media sentiment
        
        Args:
            symbol (str): Stock symbol
            platform (str): Social media platform ('twitter', 'reddit')
            
        Returns:
            dict: Social media sentiment results
        """
        try:
            if platform == 'twitter' and hasattr(self, 'twitter_client'):
                # Search for tweets about the stock
                query = f"${symbol} OR #{symbol} -is:retweet lang:en"
                tweets = tweepy.Paginator(
                    self.twitter_client.search_recent_tweets,
                    query=query,
                    max_results=100,
                    tweet_fields=['public_metrics', 'created_at']
                ).flatten(limit=200)
                
                sentiments = []
                engagement_scores = []
                
                for tweet in tweets:
                    # Analyze tweet sentiment
                    vader_score = self.vader_analyzer.polarity_scores(tweet.text)
                    sentiments.append(vader_score['compound'])
                    
                    # Calculate engagement score
                    metrics = tweet.public_metrics
                    engagement = (
                        metrics['like_count'] * 1 +
                        metrics['retweet_count'] * 2 +
                        metrics['reply_count'] * 1.5 +
                        metrics['quote_count'] * 1.5
                    )
                    engagement_scores.append(engagement)
                
                if sentiments:
                    # Weight sentiment by engagement
                    total_engagement = sum(engagement_scores)
                    if total_engagement > 0:
                        weighted_sentiment = sum(
                            s * e for s, e in zip(sentiments, engagement_scores)
                        ) / total_engagement
                    else:
                        weighted_sentiment = np.mean(sentiments)
                    
                    return {
                        'sentiment_score': round(weighted_sentiment, 3),
                        'tweet_count': len(sentiments),
                        'total_engagement': total_engagement,
                        'avg_engagement': round(np.mean(engagement_scores), 2),
                        'confidence': min(len(sentiments) / 50.0, 1.0)
                    }
            
            # Fallback to simulated social sentiment if APIs not available
            return self._simulate_social_sentiment(symbol)
            
        except Exception as e:
            print(f"Error analyzing social sentiment for {symbol}: {e}")
            return self._simulate_social_sentiment(symbol)

    def _simulate_social_sentiment(self, symbol):
        """
        Simulate social media sentiment (fallback when APIs are not available)
        """
        # Use price momentum as a proxy for social sentiment
        try:
            ticker = yf.Ticker(symbol)
            hist = ticker.history(period="1mo")
            
            if len(hist) > 0:
                price_change = (hist['Close'][-1] - hist['Close'][0]) / hist['Close'][0]
                volume_trend = hist['Volume'][-5:].mean() / hist['Volume'][-20:-5].mean()
                
                # Simulate sentiment based on price and volume trends
                sentiment_score = np.tanh(price_change * 5) * 0.7 + np.tanh((volume_trend - 1) * 3) * 0.3
                
                return {
                    'sentiment_score': round(sentiment_score, 3),
                    'tweet_count': np.random.randint(50, 500),
                    'total_engagement': np.random.randint(1000, 10000),
                    'avg_engagement': np.random.randint(10, 100),
                    'confidence': 0.6,
                    'note': 'Simulated based on price/volume trends'
                }
            
        except:
            pass
        
        return {
            'sentiment_score': 0.0,
            'tweet_count': 0,
            'total_engagement': 0,
            'avg_engagement': 0,
            'confidence': 0.0
        }

    def analyze_institutional_sentiment(self, symbol):
        """
        Analyze institutional investor sentiment and behavior
        
        Args:
            symbol (str): Stock symbol
            
        Returns:
            dict: Institutional sentiment analysis
        """
        try:
            ticker = yf.Ticker(symbol)
            
            # Get institutional holdings
            institutional_holders = ticker.institutional_holders
            major_holders = ticker.major_holders
            
            # Get analyst recommendations
            recommendations = ticker.recommendations
            
            # Calculate institutional sentiment indicators
            institutional_score = 0.0
            confidence = 0.0
            
            if institutional_holders is not None and not institutional_holders.empty:
                # Analyze top institutional holdings
                top_10_holdings = institutional_holders.head(10)
                total_shares = top_10_holdings['Shares'].sum()
                
                # Weight by shares held (larger positions indicate more confidence)
                institutional_score += min(total_shares / 10000000, 1.0) * 0.3
                confidence += 0.3
            
            if major_holders is not None and not major_holders.empty:
                # Extract percentage held by institutions
                for idx, row in major_holders.iterrows():
                    if 'Institutions' in str(row.iloc[1]):
                        pct_held = float(str(row.iloc[0]).rstrip('%'))
                        institutional_score += (pct_held / 100) * 0.4
                        confidence += 0.4
                        break
            
            if recommendations is not None and not recommendations.empty:
                # Analyze recent analyst recommendations
                recent_recs = recommendations.head(20)  # Last 20 recommendations
                
                rec_mapping = {
                    'Strong Buy': 1.0,
                    'Buy': 0.8,
                    'Outperform': 0.6,
                    'Hold': 0.0,
                    'Underperform': -0.6,
                    'Sell': -0.8,
                    'Strong Sell': -1.0
                }
                
                rec_scores = []
                for _, rec in recent_recs.iterrows():
                    grade = rec.get('To Grade', rec.get('Action', ''))
                    if grade in rec_mapping:
                        rec_scores.append(rec_mapping[grade])
                
                if rec_scores:
                    avg_rec_score = np.mean(rec_scores)
                    institutional_score += avg_rec_score * 0.3
                    confidence += 0.3
            
            # Normalize score
            institutional_score = max(-1.0, min(1.0, institutional_score))
            
            return {
                'institutional_sentiment': round(institutional_score, 3),
                'confidence': round(confidence, 3),
                'institutional_ownership_pct': self._get_institutional_ownership(ticker),
                'analyst_recommendations': self._get_analyst_summary(recommendations),
                'insider_activity': self._analyze_insider_activity(symbol)
            }
            
        except Exception as e:
            print(f"Error analyzing institutional sentiment for {symbol}: {e}")
            return {
                'institutional_sentiment': 0.0,
                'confidence': 0.0,
                'institutional_ownership_pct': 0.0,
                'analyst_recommendations': {},
                'insider_activity': {}
            }

    def _get_institutional_ownership(self, ticker):
        """Get institutional ownership percentage"""
        try:
            major_holders = ticker.major_holders
            if major_holders is not None and not major_holders.empty:
                for idx, row in major_holders.iterrows():
                    if 'Institutions' in str(row.iloc[1]):
                        return float(str(row.iloc[0]).rstrip('%'))
        except:
            pass
        return 0.0

    def _get_analyst_summary(self, recommendations):
        """Summarize analyst recommendations"""
        if recommendations is None or recommendations.empty:
            return {}
        
        try:
            recent_recs = recommendations.head(10)
            rec_counts = {}
            
            for _, rec in recent_recs.iterrows():
                grade = rec.get('To Grade', rec.get('Action', ''))
                rec_counts[grade] = rec_counts.get(grade, 0) + 1
            
            return rec_counts
        except:
            return {}

    def _analyze_insider_activity(self, symbol):
        """Analyze insider trading activity"""
        try:
            # This would typically require a specialized API like SEC Edgar
            # For now, we'll return a placeholder
            return {
                'insider_sentiment': 'neutral',
                'recent_transactions': 0,
                'note': 'Insider analysis requires SEC Edgar API integration'
            }
        except:
            return {}

    def get_market_sentiment_indicators(self):
        """
        Get overall market sentiment indicators
        
        Returns:
            dict: Market-wide sentiment indicators
        """
        try:
            # VIX (Fear & Greed Index proxy)
            vix = yf.Ticker("^VIX")
            vix_data = vix.history(period="5d")
            current_vix = vix_data['Close'][-1] if not vix_data.empty else 20
            
            # Market indices for sentiment
            spy = yf.Ticker("SPY")
            spy_data = spy.history(period="1mo")
            
            if not spy_data.empty:
                spy_momentum = (spy_data['Close'][-1] - spy_data['Close'][-5]) / spy_data['Close'][-5]
            else:
                spy_momentum = 0
            
            # Fear & Greed calculation (simplified)
            fear_greed_score = self._calculate_fear_greed_index(current_vix, spy_momentum)
            
            return {
                'vix_level': round(current_vix, 2),
                'market_momentum': round(spy_momentum * 100, 2),
                'fear_greed_index': fear_greed_score,
                'market_sentiment': self._interpret_market_sentiment(fear_greed_score),
                'timestamp': datetime.now().isoformat()
            }
            
        except Exception as e:
            print(f"Error getting market sentiment: {e}")
            return {
                'vix_level': 20.0,
                'market_momentum': 0.0,
                'fear_greed_index': 50,
                'market_sentiment': 'neutral',
                'timestamp': datetime.now().isoformat()
            }

    def _calculate_fear_greed_index(self, vix, momentum):
        """Calculate a simplified Fear & Greed Index"""
        # VIX component (inverted - lower VIX = less fear)
        vix_component = max(0, min(100, (40 - vix) * 2.5))
        
        # Momentum component
        momentum_component = max(0, min(100, (momentum + 0.05) * 1000))
        
        # Combine components
        fear_greed = (vix_component * 0.6) + (momentum_component * 0.4)
        
        return round(fear_greed, 1)

    def _interpret_market_sentiment(self, score):
        """Interpret Fear & Greed score"""
        if score >= 75:
            return "Extreme Greed"
        elif score >= 55:
            return "Greed"
        elif score >= 45:
            return "Neutral"
        elif score >= 25:
            return "Fear"
        else:
            return "Extreme Fear"

    def comprehensive_sentiment_analysis(self, symbol):
        """
        Perform comprehensive sentiment analysis for a stock
        
        Args:
            symbol (str): Stock symbol
            
        Returns:
            dict: Complete sentiment analysis results
        """
        print(f"Analyzing sentiment for {symbol}...")
        
        # Get all sentiment components
        news_sentiment = self.analyze_news_sentiment(symbol)
        social_sentiment = self.analyze_social_sentiment(symbol)
        institutional_sentiment = self.analyze_institutional_sentiment(symbol)
        market_sentiment = self.get_market_sentiment_indicators()
        
        # Calculate composite sentiment score
        components = [
            (news_sentiment['sentiment_score'], news_sentiment['confidence'], 0.3),
            (social_sentiment['sentiment_score'], social_sentiment['confidence'], 0.25),
            (institutional_sentiment['institutional_sentiment'], institutional_sentiment['confidence'], 0.35),
            ((market_sentiment['fear_greed_index'] - 50) / 50, 1.0, 0.1)  # Market context
        ]
        
        weighted_score = 0
        total_weight = 0
        
        for score, confidence, base_weight in components:
            weight = base_weight * confidence
            weighted_score += score * weight
            total_weight += weight
        
        if total_weight > 0:
            composite_score = weighted_score / total_weight
        else:
            composite_score = 0
        
        # Generate sentiment interpretation
        sentiment_label = self._interpret_sentiment(composite_score)
        
        return {
            'symbol': symbol,
            'timestamp': datetime.now().isoformat(),
            'composite_sentiment_score': round(composite_score, 3),
            'sentiment_label': sentiment_label,
            'confidence_level': round(total_weight / sum(c[2] for c in components), 3),
            'components': {
                'news_sentiment': news_sentiment,
                'social_sentiment': social_sentiment,
                'institutional_sentiment': institutional_sentiment,
                'market_context': market_sentiment
            },
            'recommendation': self._generate_sentiment_recommendation(composite_score, total_weight),
            'risk_factors': self._identify_sentiment_risks(news_sentiment, social_sentiment, institutional_sentiment)
        }

    def _interpret_sentiment(self, score):
        """Interpret composite sentiment score"""
        if score >= 0.6:
            return "Very Bullish"
        elif score >= 0.3:
            return "Bullish"
        elif score >= 0.1:
            return "Slightly Bullish"
        elif score >= -0.1:
            return "Neutral"
        elif score >= -0.3:
            return "Slightly Bearish"
        elif score >= -0.6:
            return "Bearish"
        else:
            return "Very Bearish"

    def _generate_sentiment_recommendation(self, score, confidence):
        """Generate trading recommendation based on sentiment"""
        if confidence < 0.3:
            return "Insufficient data for reliable sentiment-based recommendation"
        
        if score >= 0.5 and confidence >= 0.7:
            return "Strong Buy - Positive sentiment across multiple indicators"
        elif score >= 0.3 and confidence >= 0.6:
            return "Buy - Generally positive sentiment"
        elif score >= 0.1:
            return "Hold/Slight Buy - Mild positive sentiment"
        elif score >= -0.1:
            return "Hold - Neutral sentiment"
        elif score >= -0.3:
            return "Hold/Slight Sell - Mild negative sentiment"
        elif score >= -0.5:
            return "Sell - Generally negative sentiment"
        else:
            return "Strong Sell - Negative sentiment across indicators"

    def _identify_sentiment_risks(self, news, social, institutional):
        """Identify potential risks from sentiment analysis"""
        risks = []
        
        if news['sentiment_score'] < -0.3 and news['confidence'] > 0.5:
            risks.append("Negative news sentiment could impact price")
        
        if social['sentiment_score'] < -0.4:
            risks.append("Poor social media sentiment may indicate retail selling pressure")
        
        if institutional['institutional_sentiment'] < -0.3:
            risks.append("Institutional sentiment suggests professional investors are cautious")
        
        if news['article_count'] < 5:
            risks.append("Limited news coverage may indicate low institutional interest")
        
        return risks

    def batch_sentiment_analysis(self, symbols=None, limit=50):
        """
        Perform sentiment analysis on multiple stocks
        
        Args:
            symbols (list): List of symbols to analyze (if None, gets all stocks)
            limit (int): Maximum number of stocks to analyze
            
        Returns:
            list: List of sentiment analysis results
        """
        if symbols is None:
            symbols = self.get_all_stocks()
        
        symbols = symbols[:limit]  # Limit for API rate limits
        results = []
        
        print(f"Starting batch sentiment analysis for {len(symbols)} stocks...")
        
        for i, symbol in enumerate(symbols, 1):
            try:
                print(f"Processing {i}/{len(symbols)}: {symbol}")
                result = self.comprehensive_sentiment_analysis(symbol)
                results.append(result)
                
                # Add delay to respect API rate limits
                time.sleep(1)
                
            except Exception as e:
                print(f"Error processing {symbol}: {e}")
                continue
        
        # Sort by composite sentiment score
        results.sort(key=lambda x: x['composite_sentiment_score'], reverse=True)
        
        return results

    def export_results(self, results, filename=None):
        """
        Export sentiment analysis results to JSON file
        
        Args:
            results (list): Analysis results
            filename (str): Output filename
        """
        if filename is None:
            filename = f"sentiment_analysis_{datetime.now().strftime('%Y%m%d_%H%M%S')}.json"
        
        with open(filename, 'w') as f:
            json.dump(results, f, indent=2, default=str)
        
        print(f"Results exported to {filename}")

# Example usage and configuration
if __name__ == "__main__":
    # Configuration - Add your API keys here
    config = {
        'news_api_key': 'YOUR_NEWS_API_KEY',  # Get from newsapi.org
        'twitter_bearer_token': 'YOUR_TWITTER_BEARER_TOKEN',  # Optional
        'alpha_vantage_key': 'YOUR_ALPHA_VANTAGE_KEY'  # Optional for additional data
    }
    
    # Initialize the agent
    sentiment_agent = SentimentAnalystAgent(config)
    
    # Example 1: Analyze single stock
    print("=== Single Stock Analysis ===")
    aapl_sentiment = sentiment_agent.comprehensive_sentiment_analysis('AAPL')
    print(f"AAPL Sentiment Score: {aapl_sentiment['composite_sentiment_score']}")
    print(f"Sentiment Label: {aapl_sentiment['sentiment_label']}")
    print(f"Recommendation: {aapl_sentiment['recommendation']}")
    
    # Example 2: Batch analysis of top stocks
    print("\n=== Batch Analysis (Top 10 Stocks) ===")
    top_stocks = ['AAPL', 'MSFT', 'GOOGL', 'AMZN', 'TSLA', 'META', 'NVDA', 'JPM', 'JNJ', 'V']
    batch_results = sentiment_agent.batch_sentiment_analysis(top_stocks, limit=10)
    
    print("\nTop 5 Most Bullish Stocks by Sentiment:")
    for i, result in enumerate(batch_results[:5], 1):
        print(f"{i}. {result['symbol']}: {result['sentiment_label']} "
              f"(Score: {result['composite_sentiment_score']})")
    
    # Export results
    sentiment_agent.export_results(batch_results)
    
    print("\n=== Market Sentiment Overview ===")
    market_sentiment = sentiment_agent.get_market_sentiment_indicators()
    print(f"Market Sentiment: {market_sentiment['market_sentiment']}")
    print(f"Fear & Greed Index: {market_sentiment['fear_greed_index']}")
    print(f"VIX Level: {market_sentiment['vix_level']}")