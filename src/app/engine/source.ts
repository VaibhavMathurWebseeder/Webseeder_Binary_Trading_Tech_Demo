import type { Trade } from "./types";

export const mockTrades: Trade[] = [
  {
    id: 1,
    userId: 101,
    direction: "BUY",
    amount: 5000,
    payoutRate: 80,
    status: "ACTIVE",
  },
  {
    id: 2,
    userId: 102,
    direction: "SELL",
    amount: 3000,
    payoutRate: 80,
    status: "ACTIVE",
  },
  {
    id: 3,
    userId: 103,
    direction: "BUY",
    amount: 7000,
    payoutRate: 80,
    status: "ACTIVE",
  },
  {
    id: 4,
    userId: 104,
    direction: "SELL",
    amount: 4000,
    payoutRate: 80,
    status: "ACTIVE",
  },
  {
    id: 5,
    userId: 101,
    direction: "BUY",
    amount: 2000,
    payoutRate: 80,
    status: "SETTLED",
  },
  {
    id: 6,
    userId: 105,
    direction: "SELL",
    amount: 6000,
    payoutRate: 80,
    status: "ACTIVE",
  },
];

export async function getActiveTrades(): Promise<Trade[]> {
  return mockTrades.filter((trade) =>trade.status === "ACTIVE");
}
