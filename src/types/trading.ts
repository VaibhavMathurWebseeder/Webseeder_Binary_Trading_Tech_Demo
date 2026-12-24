import type { UTCTimestamp } from "lightweight-charts";

export interface Candle {
  time: UTCTimestamp;
  open: number;
  high: number;
  low: number;
  close: number;
}
export type TradeDirection = "BUY" | "SELL";

export type TradeStatus = "OPEN" | "WIN" | "LOSS" | "DRAW";

export interface Trade {
  id: string;
  direction: TradeDirection;
  amount: number;
  entryPrice: number;
  entryTime: number;
  expiryTime: number;
  payoutRate: number;
  status: TradeStatus;
  exitPrice?: number;
}
