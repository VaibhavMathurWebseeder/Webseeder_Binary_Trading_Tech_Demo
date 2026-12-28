import type {
    NormalizedMarketData,
    MarketTick,
  } from "../types";
  
  export const prepareCandleData = (
    data: NormalizedMarketData
  ): MarketTick => {
    return {
      asset: data.asset,
      price: data.price,
      timestamp: data.timestamp,
      source: data.source,
    };
  };