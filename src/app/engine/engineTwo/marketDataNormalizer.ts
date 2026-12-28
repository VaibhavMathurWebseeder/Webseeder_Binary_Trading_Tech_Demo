import type {
    RawMarketData,
    NormalizedMarketData,
  } from "../types";
  
  export const normalizeMarketData = (
    data: RawMarketData
  ): NormalizedMarketData => {
    return {
      asset: `${data.symbol}/${data.currency}`,
      price: data.price,
      timestamp: Date.parse(data.updatedAt),
      receivedAt: Date.now(),
      source: "gold-api",
    };
  };
  