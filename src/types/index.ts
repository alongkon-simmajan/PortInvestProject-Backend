export type TransactionType = 'BUY' | 'SELL';

export interface CreatePortfolioDto {
  name: string;
  description?: string;
}

export interface UpdatePortfolioDto {
  name?: string;
  description?: string;
}

export interface CreateTransactionDto {
  portfolioId: string;
  type: TransactionType;
  symbol: string;
  quantity: number;
  price: number;
  date?: Date;
}

export interface CreateHoldingDto {
  portfolioId: string;
  symbol: string;
  quantity: number;
  price: number;
}

export interface PortfolioAnalytics {
  totalValue: number;
  totalCost: number;
  unrealizedGainLoss: number;
  unrealizedGainLossPercent: number;
  holdings: Array<{
    symbol: string;
    quantity: number;
    averageCost: number;
    currentPrice: number;
    currentValue: number;
    costBasis: number;
    gainLoss: number;
    gainLossPercent: number;
    allocation: number;
  }>;
}

export interface MarketQuote {
  symbol: string;
  price: number;
  change: number;
  changePercent: number;
  volume?: number;
  timestamp?: number;
}

export interface HistoricalDataPoint {
  date: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}
