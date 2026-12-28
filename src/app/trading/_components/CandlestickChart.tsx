"use client";

import SimulationChart from "@/components/simulation/SimulationChart";
import type { Snapshot } from "@/components/simulation/useSimulation";
import type { Trade } from "@/types/trading";

interface ChartProps {
  timeframe: number;
  snapshot: Snapshot | null;
  trades: Trade[];
}

export default function CandlestickChart({
  timeframe,
  snapshot,
  trades,
}: ChartProps) {
  return (
    <SimulationChart
      snapshot={snapshot}
      timeframe={timeframe}
      trades={trades}
      className="h-full w-full"
    />
  );
}