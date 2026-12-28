import { calculatePlatformExposure } from "../engineOne/exposureEngine"

export const processExposureData = async () => {
  const exposure = await calculatePlatformExposure();

  const {
    totalBuyInvestment,
    totalSellInvestment,
    totalInvestment,
  } = exposure;

  const exposureImbalance = Math.abs(
    totalBuyInvestment - totalSellInvestment
  );

  const buyExposurePercentage =
    totalInvestment > 0
      ? (totalBuyInvestment / totalInvestment) * 100
      : 0;

  const sellExposurePercentage =
    totalInvestment > 0
      ? (totalSellInvestment / totalInvestment) * 100
      : 0;

  const dominantSide =
    totalBuyInvestment > totalSellInvestment
      ? "BUY"
      : totalSellInvestment > totalBuyInvestment
        ? "SELL"
        : "BALANCED";

  return {
    ...exposure,
    exposureImbalance,
    buyExposurePercentage,
    sellExposurePercentage,
    dominantSide,
  };
};