
import type { Trade } from "@/types/trading";

export const PAYOUT_RATE = 0.8;

export interface TradingState {
  balance: number;
  trades: Trade[];
}

export const initialTradingState: TradingState = {
  balance: 10000,
  trades: [],
};

type TradingAction =
  | {
      type: "PLACE_TRADE";
      trade: Trade;
    }
  | {
      type: "SETTLE_TRADES";
      price: number;
      timestamp: number;
    };

const roundMoney = (amount: number) =>
  Math.round(amount * 100) / 100;

export function tradingReducer(
  state: TradingState,
  action: TradingAction
): TradingState {
  switch (action.type) {

    case "PLACE_TRADE": {
      const trade = action.trade;

      if (
        !Number.isInteger(trade.amount) ||
        trade.amount < 100 ||
        trade.amount > state.balance ||
        !Number.isFinite(trade.entryPrice) ||
        trade.entryPrice <= 0
      ) {
        return state;
      }

      return {
        balance: roundMoney(
          state.balance - trade.amount
        ),
        trades: [trade, ...state.trades],
      };
    }

    case "SETTLE_TRADES": {
      let balance = state.balance;
      let changed = false;

      const exitPrice = Number(
        action.price.toFixed(2)
      );

      const trades = state.trades.map((trade): Trade => {

        // Ignore already settled trades
        if (trade.status !== "OPEN") {
          return trade;
        }

        // Ignore trades that have not expired
        if (action.timestamp < trade.expiryTime) {
          return trade;
        }

        changed = true;

        // DRAW: refund investment
        if (exitPrice === trade.entryPrice) {
          balance += trade.amount;

          return {
            ...trade,
            exitPrice,
            status: "DRAW",
          };
        }

        const isWin =
          (trade.direction === "BUY" &&
            exitPrice > trade.entryPrice) ||
          (trade.direction === "SELL" &&
            exitPrice < trade.entryPrice);

        if (isWin) {
          balance +=
            trade.amount * (1 + trade.payoutRate);
        }

        return {
          ...trade,
          exitPrice,
          status: isWin ? "WIN" : "LOSS",
        };
      });

      if (!changed) return state;

      return {
        balance: roundMoney(balance),
        trades,
      };
    }

    default:
      return state;
  }
}
