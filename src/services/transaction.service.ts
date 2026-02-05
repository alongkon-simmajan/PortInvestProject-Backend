import { prisma } from '../utils/prisma';
import type { CreateTransactionDto } from '../types';

export async function createTransaction(data: CreateTransactionDto) {
  return await prisma.transaction.create({
    data: {
      portfolioId: data.portfolioId,
      type: data.type,
      symbol: data.symbol,
      quantity: data.quantity,
      price: data.price,
      date: data.date || new Date(),
    },
  });
}

export async function getTransactionsByPortfolio(portfolioId: string) {
  return await prisma.transaction.findMany({
    where: {
      portfolioId,
    },
    orderBy: {
      date: 'desc',
    },
  });
}

export async function getTransactionById(id: string) {
  return await prisma.transaction.findUnique({
    where: { id },
  });
}

export async function deleteTransaction(id: string) {
  return await prisma.transaction.delete({
    where: { id },
  });
}
