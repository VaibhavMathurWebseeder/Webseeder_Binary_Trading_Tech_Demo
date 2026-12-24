
import type { Trade } from "@/types/trading";

interface TradeHistoryProps {
  trades: Trade[];
}

export default function TradeHistory({
  trades,
}: TradeHistoryProps) {
  const settledTrades = trades.filter(
    (trade) => trade.status !== "OPEN"
  );

  const getProfitLoss = (trade: Trade) => {
    if (trade.status === "WIN") {
      return trade.amount * trade.payoutRate;
    }

    if (trade.status === "LOSS") {
      return -trade.amount;
    }

    return 0;
  };

  return (
    <div>
      <div className="mb-3 flex items-center justify-between">
        <h2 className="font-semibold">
          Trade History
        </h2>

        <span className="text-xs text-slate-400">
          {settledTrades.length} completed
        </span>
      </div>

      {settledTrades.length === 0 ? (
        <p className="text-sm text-slate-500">
          No completed trades yet.
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full whitespace-nowrap text-left text-xs">

            <thead className="border-b border-slate-700 text-slate-400">
              <tr>
                <th className="p-2">Asset</th>
                <th className="p-2">Side</th>
                <th className="p-2">Amount</th>
                <th className="p-2">Entry</th>
                <th className="p-2">Exit</th>
                <th className="p-2">Result</th>
                <th className="p-2">Net P/L</th>
                <th className="p-2">Expiry</th>
              </tr>
            </thead>

            <tbody>
              {settledTrades.map((trade) => {
                const profitLoss = getProfitLoss(trade);

                return (
                  <tr
                    key={trade.id}
                    className="border-b border-slate-800 hover:bg-slate-800/50"
                  >
                    <td className="p-2">XAU/USD</td>

                    <td
                      className={`p-2 font-semibold ${
                        trade.direction === "BUY"
                          ? "text-green-400"
                          : "text-red-400"
                      }`}
                    >
                      {trade.direction}
                    </td>

                    <td className="p-2">
                      ₹{trade.amount}
                    </td>

                    <td className="p-2">
                      ${trade.entryPrice.toFixed(2)}
                    </td>

                    <td className="p-2">
                      ${trade.exitPrice?.toFixed(2) ?? "--"}
                    </td>

                    <td
                      className={`p-2 font-semibold ${
                        trade.status === "WIN"
                          ? "text-green-400"
                          : trade.status === "LOSS"
                            ? "text-red-400"
                            : "text-yellow-400"
                      }`}
                    >
                      {trade.status}
                    </td>

                    <td
                      className={`p-2 ${
                        profitLoss > 0
                          ? "text-green-400"
                          : profitLoss < 0
                            ? "text-red-400"
                            : "text-slate-400"
                      }`}
                    >
                      {profitLoss > 0
                        ? "+"
                        : profitLoss < 0
                          ? "-"
                          : ""}
                      ₹{Math.abs(profitLoss).toFixed(2)}
                    </td>

                    <td className="p-2 text-slate-400">
                      {new Date(
                        trade.expiryTime
                      ).toLocaleTimeString("en-IN")}
                    </td>
                  </tr>
                );
              })}
            </tbody>

          </table>
        </div>
      )}
    </div>
  );
}
