import { Elysia, t } from 'elysia';
import {
  createTransaction,
  getTransactionsByPortfolio,
  deleteTransaction,
} from '../services/transaction.service';
import { addOrUpdateHolding } from '../services/holding.service';
import type { CreateTransactionDto } from '../types';

export const transactionsRoutes = new Elysia({ prefix: '/transactions' })
  .get('/', async ({ query }) => {
    try {
      if (!query.portfolioId) {
        return { success: false, error: 'portfolioId is required' };
      }
      const transactions = await getTransactionsByPortfolio(query.portfolioId);
      return { success: true, data: transactions };
    } catch (error) {
      return { success: false, error: 'Failed to fetch transactions' };
    }
  })
  .post(
    '/',
    async ({ body }) => {
      try {
        const transactionDto: CreateTransactionDto = {
          portfolioId: body.portfolioId,
          type: body.type,
          symbol: body.symbol,
          quantity: body.quantity,
          price: body.price,
          date: body.date ? new Date(body.date) : undefined,
        };

        // Create transaction
        const transaction = await createTransaction(transactionDto);

        // Update holding
        await addOrUpdateHolding(transactionDto);

        return { success: true, data: transaction };
      } catch (error: any) {
        return { success: false, error: error.message || 'Failed to create transaction' };
      }
    },
    {
      body: t.Object({
        portfolioId: t.String(),
        type: t.Union([t.Literal('BUY'), t.Literal('SELL')]),
        symbol: t.String(),
        quantity: t.Number(),
        price: t.Number(),
        date: t.Optional(t.String()),
      }),
    }
  )
  .delete('/:id', async ({ params }) => {
    try {
      await deleteTransaction(params.id);
      // Note: In a production app, you'd want to recalculate holdings here
      return { success: true, message: 'Transaction deleted successfully' };
    } catch (error) {
      return { success: false, error: 'Failed to delete transaction' };
    }
  });
