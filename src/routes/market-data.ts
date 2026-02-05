import { Elysia, t } from 'elysia';
import {
  getStockQuote,
  getMultipleQuotes,
  getHistoricalData,
  getIndexData,
} from '../services/market-data.service';

export const marketDataRoutes = new Elysia({ prefix: '/market' })
  .get('/quote/:symbol', async ({ params }) => {
    try {
      const quote = await getStockQuote(params.symbol);
      if (!quote) {
        return { success: false, error: 'Quote not found' };
      }
      return { success: true, data: quote };
    } catch (error) {
      return { success: false, error: 'Failed to fetch quote' };
    }
  })
  .post(
    '/quotes',
    async ({ body }) => {
      try {
        // Validate input
        if (!body.symbols || !Array.isArray(body.symbols) || body.symbols.length === 0) {
          return { success: false, error: 'Symbols array is required and cannot be empty' };
        }

        const quotes = await getMultipleQuotes(body.symbols);
        const quotesArray = Array.from(quotes.values());
        
        // Return success even if some quotes failed (partial success)
        return { 
          success: true, 
          data: quotesArray,
          message: quotesArray.length < body.symbols.length 
            ? `Fetched ${quotesArray.length} of ${body.symbols.length} quotes` 
            : undefined
        };
      } catch (error: any) {
        console.error('Error in /quotes endpoint:', error);
        return { 
          success: false, 
          error: error.message || 'Failed to fetch quotes',
          details: 'Check if FMP_API_KEY is set in .env file'
        };
      }
    },
    {
      body: t.Object({
        symbols: t.Array(t.String()),
      }),
    }
  )
  .get('/historical/:symbol', async ({ params, query }) => {
    try {
      const days = query.days ? parseInt(query.days as string) : 30;
      const data = await getHistoricalData(params.symbol, days);
      return { success: true, data };
    } catch (error) {
      return { success: false, error: 'Failed to fetch historical data' };
    }
  })
  .get('/index/:symbol', async ({ params }) => {
    try {
      const indexSymbol = params.symbol || '^GSPC';
      const data = await getIndexData(indexSymbol);
      if (!data) {
        return { success: false, error: 'Index data not found' };
      }
      return { success: true, data };
    } catch (error) {
      return { success: false, error: 'Failed to fetch index data' };
    }
  })
  .get('/stream', async ({ set }) => {
    // SSE endpoint for real-time price updates
    set.headers = {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      'Connection': 'keep-alive',
    };

    return new ReadableStream({
      async start(controller) {
        const encoder = new TextEncoder();
        
        const sendEvent = (data: any) => {
          const message = `data: ${JSON.stringify(data)}\n\n`;
          controller.enqueue(encoder.encode(message));
        };

        // This is a basic implementation
        // In production, you'd want to:
        // 1. Accept symbols from query params
        // 2. Set up proper interval
        // 3. Handle client disconnections
        sendEvent({ type: 'connected', message: 'SSE connection established' });

        // Keep connection alive
        const interval = setInterval(() => {
          sendEvent({ type: 'ping', timestamp: Date.now() });
        }, 30000);

        // Cleanup on close
        return () => {
          clearInterval(interval);
        };
      },
    });
  });
