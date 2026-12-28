import type { NormalizedMarketData } from "../types";

const MAX_DATA_AGE = 60000;
const MAX_FUTURE_OFFSET = 2000;

export const checkMarketDataQuality = (
  data: NormalizedMarketData
) => {
  const dataAge = Date.now() - data.timestamp;

  if (dataAge < -MAX_FUTURE_OFFSET) {
    return {
      isValid: false,
      reason: "FUTURE_TIMESTAMP",
      dataAge,
    };
  }

  if (dataAge > MAX_DATA_AGE) {
    return {
      isValid: false,
      reason: "STALE_DATA",
      dataAge,
    };
  }

  return {
    isValid: true,
    reason: null,
    dataAge,
  };
};