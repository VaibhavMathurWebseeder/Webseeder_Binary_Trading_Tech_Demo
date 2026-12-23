import { getActiveTrades } from "../source";
const trades = await getActiveTrades();

// Helper function to get total buy investment
export const totalBuyInvestment = async () => {
  return trades
    .filter((trade) => trade.direction === "BUY")
    .reduce((sum, trade) => sum + trade.amount, 0);
};
// Helper function to get total sell investment
export const totalSellInvestment = async () => {
  return trades
    .filter((trade) => trade.direction === "SELL")
    .reduce((sum, trade) => sum + trade.amount, 0);
};
export const payoutIfBuyWins = async () => {
  const investment = await totalBuyInvestment();

  const payoutRate = 80;

  const profit = investment * (payoutRate / 100);

  const payout = investment + profit;

  return payout;
};
export const payoutIfSellWins = async () => {
  const investment = await totalSellInvestment();

  const payoutRate = 80;

  const profit = investment * (payoutRate / 100);

  const payout = investment + profit;

  return payout;
};
export const calculateFinancialLiability = async () => {
  const buyInvestment = await totalBuyInvestment();
  const sellInvestment = await totalSellInvestment();

  const totalInvestment = buyInvestment + sellInvestment;

  const grossLiabilityIfBuyWins = await payoutIfBuyWins();
  const grossLiabilityIfSellWins = await payoutIfSellWins();

  const fundingShortfallIfBuyWins = Math.max(
    0,
    grossLiabilityIfBuyWins - totalInvestment,
  );

  const fundingShortfallIfSellWins = Math.max(
    0,
    grossLiabilityIfSellWins - totalInvestment,
  );

  return {
    totalInvestment,
    grossLiabilityIfBuyWins,
    grossLiabilityIfSellWins,
    fundingShortfallIfBuyWins,
    fundingShortfallIfSellWins,
  };
};

export const calculatePlatformExposure = async () => {
  const buyInvestment = await totalBuyInvestment();
  const sellInvestment = await totalSellInvestment();

  const liability = await calculateFinancialLiability();

  return {
    totalBuyInvestment: buyInvestment,
    totalSellInvestment: sellInvestment,
    ...liability,
  };
};
