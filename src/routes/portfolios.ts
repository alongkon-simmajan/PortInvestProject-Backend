import { Elysia, t } from 'elysia';
import {
  getAllPortfolios,
  getPortfolioById,
  createPortfolio,
  updatePortfolio,
  deletePortfolio,
} from '../services/portfolio.service';
import { getHoldingsByPortfolio } from '../services/holding.service';
import { getMultipleQuotes } from '../services/market-data.service';
import { calculatePortfolioAnalytics } from '../utils/calculations';

export const portfoliosRoutes = new Elysia({ prefix: '/portfolios' })
  .get('/', async () => {
    try {
      const portfolios = await getAllPortfolios();
      return { success: true, data: portfolios };
    } catch (error) {
      return { success: false, error: 'Failed to fetch portfolios' };
    }
  })
  .get('/:id', async ({ params }) => {
    try {
      const portfolio = await getPortfolioById(params.id);
      if (!portfolio) {
        return { success: false, error: 'Portfolio not found' };
      }
      return { success: true, data: portfolio };
    } catch (error) {
      return { success: false, error: 'Failed to fetch portfolio' };
    }
  })
  .post(
    '/',
    async ({ body }) => {
      try {
        const portfolio = await createPortfolio(body);
        return { success: true, data: portfolio };
      } catch (error) {
        return { success: false, error: 'Failed to create portfolio' };
      }
    },
    {
      body: t.Object({
        name: t.String(),
        description: t.Optional(t.String()),
      }),
    }
  )
  .put(
    '/:id',
    async ({ params, body }) => {
      try {
        const portfolio = await updatePortfolio(params.id, body);
        return { success: true, data: portfolio };
      } catch (error) {
        return { success: false, error: 'Failed to update portfolio' };
      }
    },
    {
      body: t.Object({
        name: t.Optional(t.String()),
        description: t.Optional(t.String()),
      }),
    }
  )
  .delete('/:id', async ({ params }) => {
    try {
      await deletePortfolio(params.id);
      return { success: true, message: 'Portfolio deleted successfully' };
    } catch (error) {
      return { success: false, error: 'Failed to delete portfolio' };
    }
  })
  .get('/:id/analytics', async ({ params }) => {
    try {
      const holdings = await getHoldingsByPortfolio(params.id);
      
      if (holdings.length === 0) {
        return {
          success: true,
          data: {
            totalValue: 0,
            totalCost: 0,
            unrealizedGainLoss: 0,
            unrealizedGainLossPercent: 0,
            holdings: [],
          },
        };
      }

      // Get current prices for all holdings
      const symbols = holdings.map((h) => h.symbol);
      const quotes = await getMultipleQuotes(symbols);

      // Map holdings with current prices
      const holdingsWithPrices = holdings.map((holding) => ({
        symbol: holding.symbol,
        quantity: holding.quantity,
        averageCost: holding.averageCost,
        currentPrice: quotes.get(holding.symbol)?.price || 0,
      }));

      const analytics = calculatePortfolioAnalytics(holdingsWithPrices);

      return { success: true, data: analytics };
    } catch (error) {
      console.error('Error calculating analytics:', error);
      return { success: false, error: 'Failed to calculate portfolio analytics' };
    }
  });
