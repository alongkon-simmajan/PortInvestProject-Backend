import { prisma } from '../utils/prisma';
import type { CreatePortfolioDto, UpdatePortfolioDto } from '../types';

export async function getAllPortfolios() {
  return await prisma.portfolio.findMany({
    orderBy: {
      createdAt: 'desc',
    },
  });
}

export async function getPortfolioById(id: string) {
  return await prisma.portfolio.findUnique({
    where: { id },
    include: {
      holdings: {
        orderBy: {
          symbol: 'asc',
        },
      },
      transactions: {
        orderBy: {
          date: 'desc',
        },
        take: 10, // Latest 10 transactions
      },
    },
  });
}

export async function createPortfolio(data: CreatePortfolioDto) {
  return await prisma.portfolio.create({
    data,
  });
}

export async function updatePortfolio(id: string, data: UpdatePortfolioDto) {
  return await prisma.portfolio.update({
    where: { id },
    data,
  });
}

export async function deletePortfolio(id: string) {
  return await prisma.portfolio.delete({
    where: { id },
  });
}
