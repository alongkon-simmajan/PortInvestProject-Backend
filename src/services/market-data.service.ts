import type { MarketQuote, HistoricalDataPoint } from '../types';

// Yahoo Finance API - using direct API calls (no package needed)
// Yahoo Finance doesn't require API key - it's free!

// Dynamic import for yahoo-finance2 (if available)
let yahooFinance: any = null;

async function getYahooFinance() {
  if (!yahooFinance) {
    try {
      yahooFinance = await import('yahoo-finance2');
      return yahooFinance.default || yahooFinance;
    } catch (error) {
      console.warn('yahoo-finance2 package not available, using direct API calls');
      return null;
    }
  }
  return yahooFinance.default || yahooFinance;
}

// Direct Yahoo Finance API call (fallback)
async function getYahooQuoteDirect(symbol: string): Promise<MarketQuote | null> {
  try {
    // Yahoo Finance query endpoint
    const url = `https://query1.finance.yahoo.com/v8/finance/chart/${symbol}?interval=1d&range=1d`;
    const response = await fetch(url);

    if (!response.ok) {
      return null;
    }

    const data: any = await response.json();
    
    if (!data?.chart?.result || data.chart.result.length === 0) {
      return null;
    }

    const result = data.chart.result[0];
    const meta = result.meta;
    const regularMarketPrice = meta.regularMarketPrice;
    const previousClose = meta.previousClose || regularMarketPrice;
    const change = regularMarketPrice - previousClose;
    const changePercent = previousClose !== 0 ? (change / previousClose) * 100 : 0;

    return {
      symbol: meta.symbol,
      price: regularMarketPrice,
      change: change,
      changePercent: changePercent,
      volume: meta.regularMarketVolume,
      timestamp: meta.regularMarketTime ? meta.regularMarketTime * 1000 : undefined,
    };
  } catch (error: any) {
    console.error(`Error fetching quote for ${symbol} via direct API:`, error.message || error);
    return null;
  }
}

export async function getStockQuote(symbol: string): Promise<MarketQuote | null> {
  try {
    // Remove ^ prefix for Yahoo Finance (e.g., ^GSPC -> GSPC)
    const cleanSymbol = symbol.replace(/^\^/, '');
    
    // Try using yahoo-finance2 package first
    const yf = await getYahooFinance();
    if (yf) {
      try {
        const quote = await yf.quote(cleanSymbol);
        
        if (!quote || !quote.regularMarketPrice) {
          return null;
        }

        const regularMarketPrice = quote.regularMarketPrice;
        const previousClose = quote.regularMarketPreviousClose || regularMarketPrice;
        const change = regularMarketPrice - previousClose;
        const changePercent = previousClose !== 0 ? (change / previousClose) * 100 : 0;

        return {
          symbol: quote.symbol,
          price: regularMarketPrice,
          change: change,
          changePercent: changePercent,
          volume: quote.regularMarketVolume,
          timestamp: quote.regularMarketTime ? new Date(quote.regularMarketTime).getTime() : undefined,
        };
      } catch (error) {
        // Fallback to direct API
        return await getYahooQuoteDirect(cleanSymbol);
      }
    }
    
    // Fallback to direct API call
    return await getYahooQuoteDirect(cleanSymbol);
  } catch (error: any) {
    console.error(`Error fetching quote for ${symbol}:`, error.message || error);
    return null;
  }
}

export async function getMultipleQuotes(symbols: string[]): Promise<Map<string, MarketQuote>> {
  const quotesMap = new Map<string, MarketQuote>();
  
  // Return empty map if no symbols provided
  if (!symbols || symbols.length === 0) {
    return quotesMap;
  }

  // Yahoo Finance supports batch requests
  try {
    // Clean symbols (remove ^ prefix)
    const cleanSymbols = symbols.map(s => s.replace(/^\^/, ''));
    
    // Fetch quotes in parallel with rate limiting
    const quotePromises = cleanSymbols.map(async (symbol, index) => {
      // Add small delay to avoid rate limiting
      if (index > 0) {
        await new Promise(resolve => setTimeout(resolve, 100 * index));
      }
      return getStockQuote(symbol);
    });

    const quotes = await Promise.all(quotePromises);
    
    quotes.forEach((quote) => {
      if (quote) {
        quotesMap.set(quote.symbol, quote);
      }
    });
  } catch (error: any) {
    console.error('Error fetching multiple quotes:', error.message || error);
    
    // Fallback to individual requests
    for (const symbol of symbols) {
      try {
        const quote = await getStockQuote(symbol);
        if (quote) {
          quotesMap.set(quote.symbol, quote);
        }
        // Add delay to avoid rate limiting
        await new Promise(resolve => setTimeout(resolve, 200));
      } catch (err) {
        console.error(`Failed to fetch quote for ${symbol}:`, err);
      }
    }
  }

  return quotesMap;
}

// Direct Yahoo Finance historical data API
async function getYahooHistoricalDirect(
  symbol: string,
  days: number
): Promise<HistoricalDataPoint[]> {
  try {
    const cleanSymbol = symbol.replace(/^\^/, '');
    const range = days <= 5 ? '5d' : days <= 30 ? '1mo' : days <= 90 ? '3mo' : '1y';
    
    const url = `https://query1.finance.yahoo.com/v8/finance/chart/${cleanSymbol}?interval=1d&range=${range}`;
    const response = await fetch(url);

    if (!response.ok) {
      return [];
    }

    const data: any = await response.json();
    
    if (!data?.chart?.result || data.chart.result.length === 0) {
      return [];
    }

    const result = data.chart.result[0];
    const timestamps = result.timestamp || [];
    const quotes = result.indicators?.quote?.[0] || {};

    if (!timestamps.length || !quotes.open) {
      return [];
    }

    return timestamps
      .map((timestamp: number, index: number) => ({
        date: new Date(timestamp * 1000).toISOString().split('T')[0],
        open: quotes.open[index] || 0,
        high: quotes.high[index] || 0,
        low: quotes.low[index] || 0,
        close: quotes.close[index] || 0,
        volume: quotes.volume[index] || 0,
      }))
      .filter((item: HistoricalDataPoint) => item.close > 0) // Filter out invalid data
      .sort((a: HistoricalDataPoint, b: HistoricalDataPoint) => a.date.localeCompare(b.date));
  } catch (error: any) {
    console.error(`Error fetching historical data for ${symbol} via direct API:`, error.message || error);
    return [];
  }
}

export async function getHistoricalData(
  symbol: string,
  days: number = 30
): Promise<HistoricalDataPoint[]> {
  try {
    // Remove ^ prefix for Yahoo Finance
    const cleanSymbol = symbol.replace(/^\^/, '');
    
    // Try using yahoo-finance2 package first
    const yf = await getYahooFinance();
    if (yf) {
      try {
        const endDate = new Date();
        const startDate = new Date();
        startDate.setDate(startDate.getDate() - days);

        const result = await yf.historical(cleanSymbol, {
          period1: Math.floor(startDate.getTime() / 1000),
          period2: Math.floor(endDate.getTime() / 1000),
          interval: '1d',
        });

        if (result && Array.isArray(result) && result.length > 0) {
          // Convert to our format and sort by date (oldest first)
          return result
            .map((item: any) => ({
              date: item.date.toISOString().split('T')[0],
              open: item.open || 0,
              high: item.high || 0,
              low: item.low || 0,
              close: item.close || 0,
              volume: item.volume || 0,
            }))
            .sort((a, b) => a.date.localeCompare(b.date));
        }
      } catch (error) {
        // Fallback to direct API
        return await getYahooHistoricalDirect(symbol, days);
      }
    }
    
    // Fallback to direct API call
    return await getYahooHistoricalDirect(symbol, days);
  } catch (error: any) {
    console.error(`Error fetching historical data for ${symbol}:`, error.message || error);
    return [];
  }
}

export async function getIndexData(symbol: string = '^GSPC'): Promise<MarketQuote | null> {
  // Yahoo Finance uses different symbols for indices
  // ^GSPC (S&P 500) -> ^GSPC works, or try SPY (ETF)
  const variations = [symbol, symbol.replace(/^\^/, ''), 'SPY'];
  
  for (const sym of variations) {
    try {
      const quote = await getStockQuote(sym);
      if (quote) {
        return quote;
      }
    } catch (err) {
      // Continue to next variation
    }
  }
  
  return null;
}
