"use client";
import Sidebar from "./_components/Sidebar";
import { useRef } from "react";
import { useState, useReducer, useCallback } from "react";
import CandlestickChart from "./_components/CandlestickChart";
import TimeframeSelector from "../trading/_components/TimeFrameSelector";
import TradingPanel from "./_components/TradingPanel";
import OpenTrades from "./_components/OpenTrades";
import TradeHistory from "./_components/TradeHistory";
import {
  tradingReducer,
  initialTradingState,
  PAYOUT_RATE,
} from "@/services/tradeEngine";

import type { Trade, TradeDirection } from "@/types/trading";

export default function TradingPage() {
  const [timeframe, setTimeframe] = useState(60);
  const [tradingState, dispatch] = useReducer(
    tradingReducer,
    initialTradingState,
  );

  const { balance, trades } = tradingState;
  const [currentPrice, setCurrentPrice] = useState<number | null>(null);
  const chartRef = useRef<HTMLDivElement>(null);
  const walletRef = useRef<HTMLDivElement>(null);
  const historyRef = useRef<HTMLDivElement>(null);
  const handlePriceUpdate = useCallback((price: number) => {
    if (!Number.isFinite(price) || price <= 0) {
      return;
    }

    setCurrentPrice(price);

    dispatch({
      type: "SETTLE_TRADES",
      price,
      timestamp: Date.now(),
    });
  }, []);
  const handlePlaceTrade = (
    direction: TradeDirection,
    amount: number,
    duration: number,
  ) => {
    if (currentPrice === null) return;

    if (![30, 60, 300, 900].includes(duration)) {
      return;
    }

    const entryTime = Date.now();

    const newTrade: Trade = {
      id: crypto.randomUUID(),
      direction,
      amount,
      entryPrice: Number(currentPrice.toFixed(2)),
      entryTime,
      expiryTime: entryTime + duration * 1000,
      payoutRate: PAYOUT_RATE,
      status: "OPEN",
    };

    dispatch({
      type: "PLACE_TRADE",
      trade: newTrade,
    });
  };
  const hasOpenTrades = trades.some((trade) => trade.status === "OPEN");

  const handleTimeframeChange = (value: number) => {
    if (hasOpenTrades) return;

    setTimeframe(value);
  };
  const handleNavigation = (section: string) => {
    switch (section) {
      case "trading":
        chartRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "nearest",
        });
        break;

      case "wallet":
        walletRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "nearest",
        });
        break;

      case "history":
        historyRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "nearest",
        });
        break;

      case "help":
        alert(
          "Demo trading platform. All funds and market prices are simulated.",
        );
        break;
    }
  };
  return (
    <div className="flex min-h-dvh flex-col bg-[#101722] text-white lg:h-dvh lg:overflow-hidden">
      {/* Header */}
      <header className="flex min-h-16 shrink-0 flex-wrap items-center justify-between gap-3 border-b border-slate-700 px-4 py-3 lg:px-6">
        {/* Platform Title */}
        <h1 className="text-xl font-bold">Trading Platform</h1>

        {/* Live Gold Price */}
        <div>
          <p className="text-xs text-slate-400">XAU/USD · Simulated Price</p>

          <p className="text-xl font-semibold text-green-400">
            {currentPrice === null
              ? "Loading..."
              : `$${currentPrice.toFixed(2)}`}
          </p>
        </div>

        {/* Virtual Wallet Balance */}
        <div>
          <p className="text-xs text-slate-400">Demo Account</p>

          <p className="text-xl font-semibold">
            {balance.toLocaleString("en-IN", {
              style: "currency",
              currency: "INR",
            })}
          </p>
        </div>
      </header>

      {/* Main Dashboard */}
      <main className="flex min-h-0 flex-1 flex-col lg:flex-row">
        {/* Sidebar */}
        <aside className="w-16 shrink-0 border-r border-slate-700 bg-[#192230]">
          <div className="hidden lg:flex">
            <Sidebar onNavigate={handleNavigation} />
          </div>
        </aside>

        {/* Chart Section */}
        <section className="flex min-w-0 flex-1 flex-col">
          <div className="flex min-h-14 items-center border-b border-slate-700 px-3">
            <TimeframeSelector
              timeframe={timeframe}
              onTimeframeChange={handleTimeframeChange}
            />

            {hasOpenTrades && (
              <span className="ml-3 text-xs text-yellow-400">
                Timeframe locked during open trades
              </span>
            )}
          </div>
          <div
  ref={chartRef}
  className="h-100 min-h-0 lg:h-auto lg:flex-1"
>
  <CandlestickChart
    timeframe={timeframe}
    onPriceUpdate={handlePriceUpdate}
    trades={trades}
  />
</div>

          <div className="h-36 overflow-auto border-t border-slate-700 p-4">
            <h2 className="mb-2 font-semibold">Trades</h2>

            {trades.length === 0 && (
              <p className="text-sm text-slate-400">No trades placed yet.</p>
            )}
            <div
              ref={historyRef}
              className="h-44 shrink-0 overflow-auto border-t border-slate-700 p-4"
            >
              <TradeHistory trades={trades} />
            </div>
          </div>
        </section>

        {/* Trading Panel */}
        <aside className="w-full shrink-0 overflow-y-auto border-t border-slate-700 bg-[#192230] p-4 lg:w-72 lg:border-l lg:border-t-0">
          <div ref={walletRef}>
            <TradingPanel balance={balance} onPlaceTrade={handlePlaceTrade} />
          </div>

          <div className="my-5 border-t border-slate-700" />

          <OpenTrades trades={trades} />
        </aside>
      </main>
    </div>
  );
}
