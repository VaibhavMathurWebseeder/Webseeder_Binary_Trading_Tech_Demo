
"use client";

import { useEffect, useState } from "react";
import type { Trade } from "@/types/trading";

interface OpenTradesProps {
  trades: Trade[];
}

export default function OpenTrades({
  trades,
}: OpenTradesProps) {
    const [now, setNow] = useState<number | null>(null);

    useEffect(() => {
      setNow(Date.now());
    
      const timer = setInterval(() => {
        setNow(Date.now());
      }, 1000);
    
      return () => clearInterval(timer);
    }, []);
  const openTrades = trades.filter(
    (trade) => trade.status === "OPEN"
  );

  const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;

    return `${String(minutes).padStart(2, "0")}:${String(
      remainingSeconds
    ).padStart(2, "0")}`;
  };

  return (
    <div className="flex flex-col gap-3">

      <div className="flex items-center justify-between">
        <h2 className="font-semibold">
          Open Trades
        </h2>

        <span className="text-xs text-slate-400">
          {openTrades.length} active
        </span>
      </div>

      {openTrades.length === 0 && (
        <p className="text-sm text-slate-500">
          No active trades.
        </p>
      )}

      {openTrades.map((trade) => {
        const currentTime = now ?? trade.entryTime;
        const remaining = Math.max(
            0,
            Math.ceil((trade.expiryTime - currentTime) / 1000)
          );
          
          const progress = Math.min(
            100,
            Math.max(
              0,
              ((trade.expiryTime - currentTime) /
                (trade.expiryTime - trade.entryTime)) *
                100
            )
          );

        return (
          <div
            key={trade.id}
            className="rounded-lg border border-slate-700 bg-slate-800 p-3"
          >
            <div className="mb-3 flex justify-between">
              <span
                className={
                  trade.direction === "BUY"
                    ? "font-bold text-green-400"
                    : "font-bold text-red-400"
                }
              >
                {trade.direction}
              </span>

              <span className="font-semibold">
                ₹{trade.amount.toLocaleString("en-IN")}
              </span>
            </div>

            <div className="flex justify-between text-xs text-slate-400">
              <span>Asset</span>
              <span>XAU/USD</span>
            </div>

            <div className="mt-2 flex justify-between text-xs text-slate-400">
              <span>Entry Price</span>
              <span>${trade.entryPrice.toFixed(2)}</span>
            </div>

            <div className="mt-2 flex justify-between text-xs text-slate-400">
              <span>Potential Payout</span>

              <span className="text-green-400">
                ₹
                {(
                  trade.amount *
                  (1 + trade.payoutRate)
                ).toFixed(2)}
              </span>
            </div>

            <div className="mt-3 flex items-center justify-between">
              <span className="text-xs text-slate-400">
                Time Remaining
              </span>

              <span className="font-mono font-bold text-yellow-400">
                {remaining === 0
                  ? "Settling..."
                  : formatTime(remaining)}
              </span>
            </div>

            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-700">
              <div
                className="h-full rounded-full bg-yellow-500 transition-all duration-1000"
                style={{ width: `${progress}%` }}
              />
            </div>

          </div>
        );
      })}

    </div>
  );
}
