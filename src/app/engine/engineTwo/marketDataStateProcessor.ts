import type { NormalizedMarketData } from "../types";

let lastAcceptedMarketData: NormalizedMarketData | null = null;

export const processMarketDataState = (data: NormalizedMarketData) => {
  if (lastAcceptedMarketData !== null) {
    if (data.timestamp < lastAcceptedMarketData.timestamp) {
      return {
        accepted: false,
        reason: "OUT_OF_ORDER_DATA",
      };
    }

    if (data.timestamp === lastAcceptedMarketData.timestamp) {
      return {
        accepted: false,
        reason:
          data.price === lastAcceptedMarketData.price
            ? "DUPLICATE_DATA"
            : "TIMESTAMP_CONFLICT",
      };
    }
  }

  lastAcceptedMarketData = { ...data };

  return {
    accepted: true,
    reason: null,
  };
};
