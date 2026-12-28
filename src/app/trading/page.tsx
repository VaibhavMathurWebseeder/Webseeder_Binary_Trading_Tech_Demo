"use client";

import { useState, useReducer, useRef, useEffect } from "react";

import Sidebar from "./_components/Sidebar";
import CandlestickChart from "./_components/CandlestickChart";
import TimeframeSelector from "./_components/TimeFrameSelector";
import TradingPanel from "./_components/TradingPanel";
import OpenTrades from "./_components/OpenTrades";
import TradeHistory from "./_components/TradeHistory";

import { useSimulation } from "@/components/simulation/useSimulation";
import LiveGoldPrice from "@/components/simulation/LiveGoldPrice";

import {
  tradingReducer,
  initialTradingState,
  PAYOUT_RATE,
  type TradingState,
} from "@/services/tradeEngine";

import type { Trade, TradeDirection } from "@/types/trading";

type DemoAction =
  | Parameters<typeof tradingReducer>[1]
  | { type: "VOID_OPEN_TRADES" };

function demoReducer(
  state: TradingState,
  action: DemoAction
): TradingState {
  if (action.type === "VOID_OPEN_TRADES") {
    const openTrades = state.trades.filter(
      (trade) => trade.status === "OPEN"
    );

    if (openTrades.length === 0) {
      return state;
    }

    const refund = openTrades.reduce(
      (sum, trade) => sum + trade.amount,
      0
    );

    return {
      balance: Math.round((state.balance + refund) * 100) / 100,

      trades: state.trades.map((trade) =>
        trade.status === "OPEN"
          ? {
              ...trade,
              exitPrice: trade.entryPrice,
              status: "DRAW" as const,
            }
          : trade
      ),
    };
  }

  return tradingReducer(state, action);
}

export default function TradingPage() {
  const [timeframe, setTimeframe] = useState(60);

  const [tradingState, dispatch] = useReducer(
    demoReducer,
    initialTradingState
  );

  const { balance, trades } = tradingState;

  // Shared backend simulation feed
  const { snapshot, online } = useSimulation();

  const currentPrice = snapshot?.price ?? null;
  const tickTime = snapshot?.timestamp ?? null;

  const lastReset =
    snapshot?.audit.find(
      (event) => event.action === "Reset"
    )?.time ?? null;

  // Validate simulation connection and price
  const ready =
    online &&
    currentPrice !== null &&
    Number.isFinite(currentPrice) &&
    currentPrice > 0 &&
    tickTime !== null &&
    Number.isFinite(tickTime);

  const chartRef = useRef<HTMLDivElement>(null);
  const walletRef = useRef<HTMLDivElement>(null);
  const historyRef = useRef<HTMLDivElement>(null);

  // Refund open virtual trades on disconnection
  useEffect(() => {
    if (!online) {
      dispatch({
        type: "VOID_OPEN_TRADES",
      });
    }
  }, [online]);

  // Refund open virtual trades on simulation reset
  useEffect(() => {
    if (lastReset !== null) {
      dispatch({
        type: "VOID_OPEN_TRADES",
      });
    }
  }, [lastReset]);

  // Settle virtual trades using backend simulation ticks
  useEffect(() => {
    if (
      !ready ||
      currentPrice === null ||
      tickTime === null
    ) {
      return;
    }

    dispatch({
      type: "SETTLE_TRADES",
      price: currentPrice,
      timestamp: tickTime,
    });
  }, [ready, currentPrice, tickTime]);

  // Place virtual trade
  const handlePlaceTrade = (
    direction: TradeDirection,
    amount: number,
    duration: number
  ) => {
    if (
      !ready ||
      currentPrice === null ||
      tickTime === null
    ) {
      return;
    }

    if (direction !== "BUY" && direction !== "SELL") {
      return;
    }

    if (![30, 60, 300, 900].includes(duration)) {
      return;
    }

    if (
      !Number.isInteger(amount) ||
      amount < 100 ||
      amount > balance
    ) {
      return;
    }

    const entryTime = Math.max(Date.now(), tickTime);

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

  const hasOpenTrades = trades.some(
    (trade) => trade.status === "OPEN"
  );

  // Timeframe selection
  const handleTimeframeChange = (value: number) => {
    if (hasOpenTrades) return;

    if (!Number.isFinite(value) || value < 5) return;

    setTimeframe(value);
  };

  // Sidebar navigation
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
          "Simulation only. An authorized operator controls synthetic prices. All trading funds and payouts are fictional."
        );
        break;
    }
  };

  return (
    <div className="flex min-h-dvh flex-col bg-[#101722] text-white lg:h-dvh lg:overflow-hidden">

      {/* Header */}
      <header className="flex min-h-16 shrink-0 flex-wrap items-center justify-between gap-3 border-b border-slate-700 px-4 py-3 lg:px-6">

        {/* Platform Title */}
        <div>
          <h1 className="text-xl font-bold">
            Trading Platform
          </h1>

          <p className="text-xs text-amber-400">
            Virtual Simulation
          </p>
        </div>

        {/* Actual Gold Market Reference */}
        <LiveGoldPrice />

        {/* Synthetic Trading Price */}
        <div>
          <p className="text-xs text-slate-400">
            Operator-controlled Demo Price
          </p>

          <p className="text-xl font-semibold text-green-400">
            {currentPrice === null
              ? "Waiting..."
              : `$${currentPrice.toFixed(2)}`}
          </p>
        </div>

        {/* Virtual Wallet Balance */}
        <div>
          <p className="text-xs text-slate-400">
            Virtual Account Balance
          </p>

          <p className="text-xl font-semibold">
            {balance.toLocaleString("en-US", {
              style: "currency",
              currency: "USD",
            })}
          </p>
        </div>

        {/* WebSocket Status */}
        <div>
          <p className="text-xs text-slate-400">
            Simulation Connection
          </p>

          <span
            className={
              online
                ? "text-sm text-green-400"
                : "text-sm text-red-400"
            }
          >
            {online ? "Connected" : "Disconnected"}
          </span>
        </div>
      </header>

      {/* Simulation Disclosure */}
      <div className="shrink-0 border-b border-amber-800 bg-amber-950/40 px-4 py-3 text-xs text-amber-200">
        <strong>SIMULATION ONLY:</strong> An authorized operator
        controls synthetic prices and may change virtual trade
        outcomes. All balances and payouts are fictional.
        No deposits, withdrawals or real financial rewards.
        The actual gold market reference is displayed separately.
      </div>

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

          {!online && (
            <div className="bg-red-950/40 p-3 text-sm text-red-300">
              Simulation server disconnected.
              Virtual trading is unavailable.
            </div>
          )}

          <div
            ref={chartRef}
            className="h-100 min-h-0 lg:h-auto lg:flex-1"
          >
            <CandlestickChart
              timeframe={timeframe}
              snapshot={snapshot}
              trades={trades}
            />
          </div>

          {/* Trade History */}
          <div
            ref={historyRef}
            className="h-44 shrink-0 overflow-auto border-t border-slate-700 p-4"
          >
            <h2 className="mb-2 font-semibold">
              Virtual Trade History
            </h2>

            {trades.length === 0 ? (
              <p className="text-sm text-slate-400">
                No virtual trades placed yet.
              </p>
            ) : (
              <TradeHistory trades={trades} />
            )}
          </div>
        </section>

        {/* Trading Panel */}
        <aside className="w-full shrink-0 overflow-y-auto border-t border-slate-700 bg-[#192230] p-4 lg:w-72 lg:border-l lg:border-t-0">

          <div ref={walletRef}>
            <fieldset
              disabled={!ready}
              className={!ready ? "opacity-50" : ""}
            >
              <TradingPanel
                balance={balance}
                onPlaceTrade={handlePlaceTrade}
              />
            </fieldset>
          </div>

          <div className="my-5 border-t border-slate-700" />

          {/* Open Trades */}
          <OpenTrades trades={trades} />

          <p className="mt-4 text-xs text-slate-400">
            Virtual trades are settled using synthetic backend
            price updates. Open positions are refunded on a
            detected connection loss or simulation reset.
            Wallet and trade history are local to this browser tab.
          </p>
        </aside>
      </main>
    </div>
  );
}