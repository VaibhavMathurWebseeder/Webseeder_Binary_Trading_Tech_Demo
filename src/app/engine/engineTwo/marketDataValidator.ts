import { RawMarketData } from "../types"

export const validateMarketData = (
  data: unknown
): data is RawMarketData => {

  if (typeof data !== "object" || data === null) {
    return false;
  }

  const marketData = data as Record<string, unknown>;

  if (marketData.symbol !== "XAU") {
    return false;
  }

  if (marketData.currency !== "USD") {
    return false;
  }

  if (
    typeof marketData.price !== "number" ||
    !Number.isFinite(marketData.price) ||
    marketData.price <= 0
  ) {
    return false;
  }

  if (
    typeof marketData.updatedAt !== "string" ||
    !Number.isFinite(Date.parse(marketData.updatedAt))
  ) {
    return false;
  }

  return true;
};