# Alternative Stock API Providers

Since Financial Modeling Prep API v3 endpoints are legacy and may not be available for free tier users, here are alternative options:

## 1. Alpha Vantage (Recommended for Free Tier)
- **Website**: https://www.alphavantage.co/
- **Free Tier**: 5 API calls per minute, 500 calls per day
- **Endpoints**:
  - Quote: `https://www.alphavantage.co/query?function=GLOBAL_QUOTE&symbol={SYMBOL}&apikey={API_KEY}`
  - Historical: `https://www.alphavantage.co/query?function=TIME_SERIES_DAILY&symbol={SYMBOL}&apikey={API_KEY}`

## 2. Yahoo Finance (Unofficial - Free)
- **Package**: `yahoo-finance2` (npm)
- **No API key required**
- **Rate limits**: Moderate (be respectful)

## 3. Polygon.io
- **Website**: https://polygon.io/
- **Free Tier**: Limited but available
- **Good for**: Real-time and historical data

## 4. Twelve Data
- **Website**: https://twelvedata.com/
- **Free Tier**: 800 calls/day
- **Good for**: Real-time quotes

## Implementation Example (Alpha Vantage)

To switch to Alpha Vantage, update `market-data.service.ts`:

```typescript
const ALPHA_VANTAGE_API_KEY = process.env.ALPHA_VANTAGE_API_KEY || '';
const ALPHA_VANTAGE_BASE_URL = 'https://www.alphavantage.co/query';

export async function getStockQuote(symbol: string): Promise<MarketQuote | null> {
  try {
    const url = `${ALPHA_VANTAGE_BASE_URL}?function=GLOBAL_QUOTE&symbol=${symbol}&apikey=${ALPHA_VANTAGE_API_KEY}`;
    const response = await fetch(url);
    const data = await response.json();
    
    if (data['Global Quote']) {
      const quote = data['Global Quote'];
      return {
        symbol: quote['01. symbol'],
        price: parseFloat(quote['05. price']),
        change: parseFloat(quote['09. change']),
        changePercent: parseFloat(quote['10. change percent'].replace('%', '')),
      };
    }
    return null;
  } catch (error) {
    console.error(`Error fetching quote for ${symbol}:`, error);
    return null;
  }
}
```

## Current Status

The current implementation uses Financial Modeling Prep API v4. If you encounter 403 errors:
1. Check your FMP subscription status
2. Visit https://site.financialmodelingprep.com/developer/docs for latest API docs
3. Consider switching to one of the alternatives above
