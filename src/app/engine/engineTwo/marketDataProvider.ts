import axios from "axios";
import { validateMarketData } from "./marketDataValidator";
import type { RawMarketData } from "../types"

const MARKET_API_URL = process.env.MARKET_API_URL;

export const fetchMarketData = async (): Promise<RawMarketData> => {
  if (!MARKET_API_URL) {
    throw new Error("MARKET_API_URL is not configured");
  }

  const response = await axios.get(MARKET_API_URL, {
    timeout: 20000,
    signal: AbortSignal.timeout(20000),
  });

  const data: unknown = response.data;

  if (!validateMarketData(data)) {
    throw new Error("Invalid market data received");
  }

  return data;
};