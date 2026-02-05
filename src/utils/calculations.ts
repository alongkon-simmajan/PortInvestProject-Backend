import { Decimal } from '@prisma/client/runtime/library';
import type { PortfolioAnalytics } from '../types';

export function calculateAverageCost(
  oldQuantity: Decimal | number,
  oldPrice: Decimal | number,
  newQuantity: Decimal | number,
  newPrice: Decimal | number
): number {
  const oldQty = typeof oldQuantity === 'number' ? oldQuantity : oldQuantity.toNumber();
  const oldPrc = typeof oldPrice === 'number' ? oldPrice : oldPrice.toNumber();
  const newQty = typeof newQuantity === 'number' ? newQuantity : newQuantity.toNumber();
  const newPrc = typeof newPrice === 'number' ? newPrice : newPrice.toNumber();

  if (oldQty + newQty === 0) return 0;
  
  const totalCost = oldQty * oldPrc + newQty * newPrc;
  const totalQuantity = oldQty + newQty;
  
  return totalCost / totalQuantity;
}

export function calculatePortfolioAnalytics(
  holdings: Array<{
    symbol: string;
    quantity: Decimal | number;
    averageCost: Decimal | number;
    currentPrice?: number;
  }>
): PortfolioAnalytics {
  let totalCost = 0;
  let totalValue = 0;

  const holdingsWithValues = holdings.map((holding) => {
    const quantity = typeof holding.quantity === 'number' 
      ? holding.quantity 
      : holding.quantity.toNumber();
    const avgCost = typeof holding.averageCost === 'number' 
      ? holding.averageCost 
      : holding.averageCost.toNumber();
    const currentPrice = holding.currentPrice || 0;

    const costBasis = quantity * avgCost;
    const currentValue = quantity * currentPrice;
    const gainLoss = currentValue - costBasis;
    const gainLossPercent = costBasis > 0 ? (gainLoss / costBasis) * 100 : 0;

    totalCost += costBasis;
    totalValue += currentValue;

    return {
      symbol: holding.symbol,
      quantity,
      averageCost: avgCost,
      currentPrice,
      currentValue,
      costBasis,
      gainLoss,
      gainLossPercent,
      allocation: 0, // Will be calculated after totalValue is known
    };
  });

  // Calculate allocation percentages
  const holdingsWithAllocation = holdingsWithValues.map((holding) => ({
    ...holding,
    allocation: totalValue > 0 ? (holding.currentValue / totalValue) * 100 : 0,
  }));

  const unrealizedGainLoss = totalValue - totalCost;
  const unrealizedGainLossPercent = totalCost > 0 
    ? (unrealizedGainLoss / totalCost) * 100 
    : 0;

  return {
    totalValue,
    totalCost,
    unrealizedGainLoss,
    unrealizedGainLossPercent,
    holdings: holdingsWithAllocation,
  };
}
