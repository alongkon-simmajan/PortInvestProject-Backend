import { Decimal } from '@prisma/client/runtime/library';
import { prisma } from '../utils/prisma';
import { calculateAverageCost } from '../utils/calculations';
import type { CreateTransactionDto } from '../types';

export async function addOrUpdateHolding(transaction: CreateTransactionDto) {
  const { portfolioId, symbol, quantity, price, type } = transaction;

  // Find existing holding
  const existingHolding = await prisma.holding.findUnique({
    where: {
      portfolioId_symbol: {
        portfolioId,
        symbol,
      },
    },
  });

  if (type === 'BUY') {
    if (existingHolding) {
      // Calculate new average cost
      const newAverageCost = calculateAverageCost(
        existingHolding.quantity,
        existingHolding.averageCost,
        quantity,
        price
      );

      // Update holding
      const updatedHolding = await prisma.holding.update({
        where: {
          id: existingHolding.id,
        },
        data: {
          quantity: {
            increment: quantity,
          },
          averageCost: newAverageCost,
        },
      });

      return updatedHolding;
    } else {
      // Create new holding
      const newHolding = await prisma.holding.create({
        data: {
          portfolioId,
          symbol,
          quantity,
          averageCost: price,
        },
      });

      return newHolding;
    }
  } else if (type === 'SELL') {
    if (!existingHolding) {
      throw new Error(`No holding found for symbol ${symbol} in portfolio`);
    }

    const currentQuantity = existingHolding.quantity.toNumber();
    const sellQuantity = typeof quantity === 'number' ? quantity : quantity.toNumber();

    if (currentQuantity < sellQuantity) {
      throw new Error(
        `Insufficient shares. You have ${currentQuantity} shares but trying to sell ${sellQuantity}`
      );
    }

    const newQuantity = currentQuantity - sellQuantity;

    if (newQuantity === 0) {
      // Delete holding if all shares are sold
      await prisma.holding.delete({
        where: {
          id: existingHolding.id,
        },
      });
      return null;
    } else {
      // Update quantity, average cost remains the same
      const updatedHolding = await prisma.holding.update({
        where: {
          id: existingHolding.id,
        },
        data: {
          quantity: newQuantity,
        },
      });

      return updatedHolding;
    }
  }

  throw new Error(`Invalid transaction type: ${type}`);
}

export async function getHoldingsByPortfolio(portfolioId: string) {
  return await prisma.holding.findMany({
    where: {
      portfolioId,
    },
    orderBy: {
      symbol: 'asc',
    },
  });
}

export async function deleteHolding(holdingId: string) {
  return await prisma.holding.delete({
    where: {
      id: holdingId,
    },
  });
}
