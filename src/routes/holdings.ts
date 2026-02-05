import { Elysia, t } from 'elysia';
import { getHoldingsByPortfolio } from '../services/holding.service';
import { addOrUpdateHolding } from '../services/holding.service';
import { createTransaction } from '../services/transaction.service';
import type { CreateTransactionDto } from '../types';

export const holdingsRoutes = new Elysia({ prefix: '/holdings' })
  .get('/', async ({ query }) => {
    try {
      if (!query.portfolioId) {
        return { success: false, error: 'portfolioId is required' };
      }
      const holdings = await getHoldingsByPortfolio(query.portfolioId);
      return { success: true, data: holdings };
    } catch (error) {
      return { success: false, error: 'Failed to fetch holdings' };
    }
  })
  .post(
    '/',
    async ({ body }) => {
      try {
        const transactionDto: CreateTransactionDto = {
          portfolioId: body.portfolioId,
          type: 'BUY',
          symbol: body.symbol,
          quantity: body.quantity,
          price: body.price,
        };

        // Create transaction
        await createTransaction(transactionDto);

        // Update or create holding
        const holding = await addOrUpdateHolding(transactionDto);

        return { success: true, data: holding };
      } catch (error: any) {
        return { success: false, error: error.message || 'Failed to add holding' };
      }
    },
    {
      body: t.Object({
        portfolioId: t.String(),
        symbol: t.String(),
        quantity: t.Number(),
        price: t.Number(),
      }),
    }
  );
