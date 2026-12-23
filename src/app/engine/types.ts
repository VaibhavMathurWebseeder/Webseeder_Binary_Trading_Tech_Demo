export interface Trade {
  id: number;
  userId: number;
  direction: "BUY" | "SELL";
  amount: number;
  payoutRate: number;
  status: "ACTIVE" | "SETTLED";
}
