export interface Trade {
  id: number;
  userId: number;
  direction: "BUY" | "SELL";
  amount: number;
  payoutRate: number;
  status: "ACTIVE" | "SETTLED";
}
export interface RawMarketData {
  symbol: string;
  currency: string;
  price: number;
  updatedAt: string;
}
export interface NormalizedMarketData {
  asset: string;
  price: number;
  timestamp: number;
  receivedAt: number;
  source: string;
}
export interface MarketTick {
  asset: string;
  price: number;
  timestamp: number;
  source: string;
}