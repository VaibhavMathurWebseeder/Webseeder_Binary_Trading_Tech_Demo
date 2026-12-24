"use client";

import { useState } from "react";
import CandlestickChart from "./_components/CandlestickChart";
import TimeframeSelector from "../trading/_components/TimeFrameSelector";

export default function TradingPage() {
  const [timeframe, setTimeframe] = useState(60);
  return (
    <div className="flex h-screen flex-col overflow-hidden bg-[#101722] text-white">
      {/* Header */}
      <header className="flex h-16 shrink-0 items-center justify-between border-b border-slate-700 px-6">
        <h1 className="text-xl font-bold">Trading Platform</h1>

        <div>
          <p className="text-xs text-slate-400">Demo Account</p>
          <p className="text-xl font-semibold">₹10,000.00</p>
        </div>
      </header>

      {/* Main Dashboard */}
      <main className="flex min-h-0 flex-1">
        {/* Sidebar */}
        <aside className="w-16 shrink-0 border-r border-slate-700 bg-[#192230]">
          Sidebar
        </aside>

        {/* Chart Section */}
        <section className="flex min-w-0 flex-1 flex-col">
          <div className="flex min-h-14 items-center border-b border-slate-700 px-3">
            <TimeframeSelector
              timeframe={timeframe}
              onTimeframeChange={setTimeframe}
            />
          </div>

          <div className="min-h-0 flex-1">
            <CandlestickChart timeframe={timeframe} />
          </div>

          <div className="h-36 overflow-auto border-t border-slate-700 p-4">
            Trade History
          </div>
        </section>

        {/* Trading Panel */}
        <aside className="w-64 shrink-0 overflow-y-auto border-l border-slate-700 bg-[#192230] p-4">
          Trading Panel
        </aside>
      </main>
    </div>
  );
}
