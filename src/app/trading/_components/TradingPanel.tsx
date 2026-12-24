
"use client";

import { useState } from "react";
import { ArrowUp, ArrowDown, Plus, Minus } from "lucide-react";
import type { TradeDirection } from "@/types/trading";

interface TradingPanelProps {
  balance: number;
  onPlaceTrade: (
    direction: TradeDirection,
    amount: number,
    duration: number
  ) => void;
}

const PAYOUT_RATE = 0.8;

export default function TradingPanel({
  balance,
  onPlaceTrade,
}: TradingPanelProps) {
  const [amount, setAmount] = useState("1000");
  const [duration, setDuration] = useState(300);

  const investment = Number(amount);

  const isValidAmount =
    Number.isFinite(investment) &&
    Number.isInteger(investment) &&
    investment >= 100 &&
    investment <= balance;

  const profit = isValidAmount
    ? investment * PAYOUT_RATE
    : 0;

  const payout = isValidAmount
    ? investment + profit
    : 0;

  const formatCurrency = (value: number) =>
    value.toLocaleString("en-IN", {
      style: "currency",
      currency: "INR",
    });

  const handleTrade = (direction: TradeDirection) => {
    if (!isValidAmount) return;

    onPlaceTrade(direction, investment, duration);
  };

  return (
    <div className="flex flex-col gap-5">

      {/* Asset */}
      <div>
        <h2 className="text-lg font-semibold">XAU/USD</h2>
        <p className="text-xs text-slate-400">
          Gold · Demo Trading
        </p>
      </div>

      {/* Trade Duration */}
      <div>
        <label
          htmlFor="duration"
          className="mb-2 block text-sm text-slate-400"
        >
          Trade Duration
        </label>

        <select
          id="duration"
          value={duration}
          onChange={(e) =>
            setDuration(Number(e.target.value))
          }
          className="w-full rounded-md border border-slate-700 bg-slate-800 p-3 text-white"
        >
          <option value={30}>30 Seconds</option>
          <option value={60}>1 Minute</option>
          <option value={300}>5 Minutes</option>
          <option value={900}>15 Minutes</option>
        </select>
      </div>

      {/* Investment Amount */}
      <div>
        <label
          htmlFor="investment"
          className="mb-2 block text-sm text-slate-400"
        >
          Investment Amount (₹)
        </label>

        <div className="flex items-center gap-2">

          <button
            type="button"
            onClick={() =>
              setAmount(String(Math.max(100, investment - 100)))
            }
            className="rounded-md bg-slate-700 p-3 hover:bg-slate-600"
          >
            <Minus size={16} />
          </button>

          <input
            id="investment"
            type="number"
            min={100}
            max={balance}
            step={1}
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="w-full min-w-0 rounded-md border border-slate-700 bg-slate-800 p-3 text-center outline-none"
          />

          <button
            type="button"
            disabled={investment + 100 > balance}
            onClick={() =>
              setAmount(String(investment + 100))
            }
            className="rounded-md bg-slate-700 p-3 hover:bg-slate-600 disabled:opacity-40"
          >
            <Plus size={16} />
          </button>

        </div>

        {!isValidAmount && (
          <p className="mt-2 text-xs text-red-400">
            Enter a whole amount between ₹100 and
            your available balance.
          </p>
        )}
      </div>

      {/* Potential Payout */}
      <div className="rounded-lg border border-slate-700 bg-slate-800/50 p-4">
        <div className="flex justify-between text-sm text-slate-400">
          <span>Payout Rate</span>
          <span className="text-green-400">80%</span>
        </div>

        <p className="mt-3 text-xs text-slate-400">
          Potential Payout
        </p>

        <p className="text-2xl font-bold text-green-400">
          {formatCurrency(payout)}
        </p>

        <p className="mt-1 text-xs text-slate-400">
          Profit: {formatCurrency(profit)}
        </p>
      </div>

      {/* BUY Button */}
      <button
        type="button"
        disabled={!isValidAmount}
        onClick={() => handleTrade("BUY")}
        className="flex items-center justify-center gap-2 rounded-lg bg-green-600 py-4 font-bold transition hover:bg-green-500 disabled:cursor-not-allowed disabled:opacity-40"
      >
        <ArrowUp size={20} />
        BUY
      </button>

      {/* SELL Button */}
      <button
        type="button"
        disabled={!isValidAmount}
        onClick={() => handleTrade("SELL")}
        className="flex items-center justify-center gap-2 rounded-lg bg-red-600 py-4 font-bold transition hover:bg-red-500 disabled:cursor-not-allowed disabled:opacity-40"
      >
        <ArrowDown size={20} />
        SELL
      </button>

      {/* Available Balance */}
      <div className="border-t border-slate-700 pt-4">
        <p className="text-xs text-slate-400">
          Available Balance
        </p>

        <p className="text-lg font-semibold">
          {formatCurrency(balance)}
        </p>
      </div>

    </div>
  );
}
