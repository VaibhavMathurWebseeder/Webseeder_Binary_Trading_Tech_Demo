"use client";

import { useEffect, useReducer } from "react";
import SimulationChart from "../../components/simulation/SimulationChart";
import { useSimulation } from "../../components/simulation/useSimulation";
import TradingPanel from "../trading/_components/TradingPanel";
import OpenTrades from "../trading/_components/OpenTrades";
import TradeHistory from "../trading/_components/TradeHistory";
import {
  tradingReducer,
  initialTradingState,
  PAYOUT_RATE,
  type TradingState,
} from "@/services/tradeEngine";
import type { Trade, TradeDirection } from "@/types/trading";

type DemoAction =
  | Parameters<typeof tradingReducer>[1]
  | { type: "RESET_DEMO" }
  | { type: "VOID_OPEN_TRADES" };

function demoReducer(state: TradingState, action: DemoAction): TradingState {
  if (action.type === "RESET_DEMO") {
    return { balance: initialTradingState.balance, trades: [] };
  }
  if (action.type === "VOID_OPEN_TRADES") {
    const open = state.trades.filter((trade) => trade.status === "OPEN");
    if (open.length === 0) return state;
    return {
      balance: Math.round((state.balance + open.reduce((sum, trade) => sum + trade.amount, 0)) * 100) / 100,
      trades: state.trades.map((trade) =>
        trade.status === "OPEN" ? { ...trade, exitPrice: trade.entryPrice, status: "DRAW" as const } : trade
      ),
    };
  }
  return tradingReducer(state, action);
}

export default function SandboxPage() {
  const { snapshot, online } = useSimulation();
  const [state, dispatch] = useReducer(demoReducer, initialTradingState);
  const { balance, trades } = state;
  const price = snapshot?.price ?? null;
  const tickTime = snapshot?.timestamp ?? null;
  // A reset is an explicit operator event: refund any open demo positions.
  const lastReset = snapshot?.audit.find((event) => event.action === "Reset")?.time ?? null;
  const ready =
    online && typeof price === "number" && Number.isFinite(price) && price > 0 &&
    typeof tickTime === "number" && Number.isFinite(tickTime);
  const openCount = trades.filter((trade) => trade.status === "OPEN").length;

  useEffect(() => {
    if (!online) {
      dispatch({ type: "VOID_OPEN_TRADES" });
    }
  }, [online]);

  useEffect(() => {
    if (lastReset !== null) {
      dispatch({ type: "VOID_OPEN_TRADES" });
    }
  }, [lastReset]);

  useEffect(() => {
    if (!ready || price === null || tickTime === null) return;
    dispatch({ type: "SETTLE_TRADES", price, timestamp: tickTime });
  }, [ready, price, tickTime]);

  function handlePlaceTrade(direction: TradeDirection, amount: number, duration: number) {
    if (!ready || price === null || tickTime === null) return;
    if (direction !== "BUY" && direction !== "SELL") return;
    if (![30, 60, 300, 900].includes(duration)) return;
    if (!Number.isInteger(amount) || amount < 100 || amount > balance) return;

    const entryTime = Math.max(Date.now(), tickTime);
    const trade: Trade = {
      id: crypto.randomUUID(),
      direction,
      amount,
      entryPrice: Number(price.toFixed(2)),
      entryTime,
      expiryTime: entryTime + duration * 1000,
      payoutRate: PAYOUT_RATE,
      status: "OPEN",
    };
    dispatch({ type: "PLACE_TRADE", trade });
  }

  function resetDemo() {
    if (window.confirm("Reset this tab's virtual wallet and trading history?")) {
      dispatch({ type: "RESET_DEMO" });
    }
  }

  const money = (value: number) =>
    value.toLocaleString("en-US", { style: "currency", currency: "USD" });

  return (
    <main className="min-h-dvh bg-[#101722] text-white">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-700 px-4 py-4 sm:px-6">
        <div>
          <p className="text-xs font-bold tracking-widest text-emerald-400">VIRTUAL MARKET LAB</p>
          <h1 className="text-xl font-bold">Trading sandbox</h1>
        </div>
        <div>
          <p className="text-xs text-slate-400">DEMO-XAU-USD · Synthetic price</p>
          <p className="text-xl font-semibold text-emerald-400">{price === null ? "Waiting..." : money(price)}</p>
        </div>
        <div>
          <p className="text-xs text-slate-400">Virtual wallet balance</p>
          <p className="text-xl font-semibold">{money(balance)}</p>
        </div>
        <span className={online ? "text-sm text-emerald-400" : "text-sm text-amber-400"}>
          {online ? "● Connected" : "● Disconnected"}
        </span>
      </header>
      <div className="mx-4 my-4 rounded-lg border border-amber-700 bg-amber-950/40 p-3 text-sm text-amber-200 sm:mx-6">
        <strong>SIMULATION ONLY.</strong> An authorized operator controls these synthetic prices and may change trade results.
        All funds and payouts are fictional. No deposits, withdrawals or real rewards.
        This demo is independent of the genuine market feed.
      </div>
      <div className="grid gap-4 px-4 pb-6 sm:px-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="min-w-0 space-y-4">
          <section className="rounded-xl border border-slate-700 bg-[#192230] p-4">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-semibold">Synthetic candlestick chart</h2>
              <span className="rounded-md bg-slate-800 px-2 py-1 text-xs text-slate-300">5-second OHLC</span>
            </div>
            <SimulationChart snapshot={snapshot} />
            {!online && <p className="mt-3 text-sm text-amber-300">Price stream unavailable. Demo trades are disabled.</p>}
          </section>
          <section className="min-w-0 overflow-x-auto rounded-xl border border-slate-700 bg-[#192230] p-4">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-semibold">Virtual trade history</h2>
              <button type="button" onClick={resetDemo} className="rounded-md border border-slate-600 px-3 py-2 text-xs hover:bg-slate-700">Reset demo account</button>
            </div>
            <TradeHistory trades={trades} />
          </section>
        </div>
        <aside className="space-y-4">
          <section className="rounded-xl border border-slate-700 bg-[#192230] p-4">
            <h2 className="mb-3 font-semibold">Virtual trade controls</h2>
            <fieldset disabled={!ready} className={!ready ? "opacity-50" : ""}>
              <TradingPanel balance={balance} onPlaceTrade={handlePlaceTrade} />
            </fieldset>
            <p className="mt-3 text-xs leading-relaxed text-slate-400">
              Demo settlement uses the first received synthetic tick at or after expiry.
              Open positions are refunded as draws on a detected disconnection or simulation reset.
            </p>
          </section>
          <section className="rounded-xl border border-slate-700 bg-[#192230] p-4">
            <h2 className="mb-3 font-semibold">Open virtual trades ({openCount})</h2>
            <OpenTrades trades={trades} />
          </section>
        </aside>
      </div>
      <footer className="px-6 pb-6 text-xs text-slate-400">The virtual wallet and trade history are local to this browser tab and reset on refresh. This is a technology validation demo, not a market or financial service.</footer>
    </main>
  );
}
