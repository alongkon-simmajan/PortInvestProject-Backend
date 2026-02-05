import { Elysia, t } from 'elysia';
import { prisma } from '../utils/prisma';

export const watchlistRoutes = new Elysia({ prefix: '/watchlist' })
  .get('/', async () => {
    try {
      const watchlist = await prisma.watchlist.findMany({
        orderBy: {
          addedAt: 'desc',
        },
      });
      return { success: true, data: watchlist };
    } catch (error) {
      return { success: false, error: 'Failed to fetch watchlist' };
    }
  })
  .post(
    '/',
    async ({ body }) => {
      try {
        // Check if symbol already exists
        const existing = await prisma.watchlist.findUnique({
          where: { symbol: body.symbol },
        });

        if (existing) {
          return { success: false, error: 'Symbol already in watchlist' };
        }

        const item = await prisma.watchlist.create({
          data: {
            symbol: body.symbol,
          },
        });

        return { success: true, data: item };
      } catch (error: any) {
        return { success: false, error: error.message || 'Failed to add to watchlist' };
      }
    },
    {
      body: t.Object({
        symbol: t.String(),
      }),
    }
  )
  .delete('/:symbol', async ({ params }) => {
    try {
      await prisma.watchlist.delete({
        where: { symbol: params.symbol },
      });
      return { success: true, message: 'Removed from watchlist' };
    } catch (error) {
      return { success: false, error: 'Failed to remove from watchlist' };
    }
  });
