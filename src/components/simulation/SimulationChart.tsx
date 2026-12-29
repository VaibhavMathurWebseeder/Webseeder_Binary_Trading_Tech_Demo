"use client";

import { useEffect, useRef } from "react";
import {
  createChart,
  CandlestickSeries,
  ColorType,
  createSeriesMarkers,
  type ISeriesApi,
  type ISeriesMarkersPluginApi,
  type SeriesMarker,
  type Time,
  type UTCTimestamp,
} from "lightweight-charts";

import type { Snapshot } from "./useSimulation";
import type { Trade } from "@/types/trading";

interface ChartProps {
  snapshot: Snapshot | null;
  timeframe?: number;
  trades?: Trade[];
  className?: string;
}

export default function SimulationChart({
  snapshot,
  timeframe = 5,
  trades = [],
  className = "h-[420px] w-full",
}: ChartProps) {
  const container = useRef<HTMLDivElement>(null);

  const series = useRef<ISeriesApi<"Candlestick"> | null>(null);

  const markers = useRef<ISeriesMarkersPluginApi<Time> | null>(
    null
  );

  const fit = useRef<((count: number) => void) | null>(null);
  const previousTimeframe = useRef<number | null>(null);

  useEffect(() => {
    if (!container.current) return;

    const chart = createChart(container.current, {
      autoSize: true,
      layout: {
        background: {
          type: ColorType.Solid,
          color: "#101722",
        },
        textColor: "#94a3b8",
      },
      grid: {
        vertLines: { color: "#1e293b" },
        horzLines: { color: "#1e293b" },
      },
      timeScale: {
        timeVisible: true,
        secondsVisible: true,
        borderColor: "#334155",
      
        barSpacing: 12,
        minBarSpacing: 7,
        maxBarSpacing: 20,
      
        rightOffset: 3,
      },
      rightPriceScale: {
        borderColor: "#334155",
      },
    });

    series.current = chart.addSeries(CandlestickSeries, {
      upColor: "#22c55e",
      downColor: "#ef4444",
      borderVisible: false,
      wickUpColor: "#22c55e",
      wickDownColor: "#ef4444",
    });

    markers.current = createSeriesMarkers(series.current, []);

    fit.current = (count: number) => {
      chart.timeScale().setVisibleLogicalRange({
        from: Math.max(0, count - 36),
        to: count + 1,
      });
    };
    previousTimeframe.current = null;

    return () => {
      markers.current?.detach();
      markers.current = null;
      series.current = null;
      fit.current = null;

      chart.remove();
    };
  }, []);

  useEffect(() => {
    if (!series.current || !snapshot) return;

    const buckets = new Map<
      number,
      {
        time: UTCTimestamp;
        open: number;
        high: number;
        low: number;
        close: number;
      }
    >();

    for (const candle of snapshot.candles) {
      const seconds = Math.floor(candle.time / 1000);

      const time = Math.floor(seconds / timeframe) * timeframe;

      const existing = buckets.get(time);

      if (existing) {
        existing.high = Math.max(existing.high, candle.high);
        existing.low = Math.min(existing.low, candle.low);
        existing.close = candle.close;
      } else {
        buckets.set(time, {
          time: time as UTCTimestamp,
          open: candle.open,
          high: candle.high,
          low: candle.low,
          close: candle.close,
        });
      }
    }

    const candles = Array.from(buckets.values()).sort(
      (a, b) => Number(a.time) - Number(b.time)
    );

    series.current.setData(candles);

    const tradeMarkers: SeriesMarker<Time>[] = [];

    for (const trade of trades) {
      const entrySeconds = Math.floor(trade.entryTime / 1000);

      const candleTime =
        Math.floor(entrySeconds / timeframe) * timeframe;

      if (!buckets.has(candleTime)) continue;

      const isBuy = trade.direction === "BUY";

      tradeMarkers.push({
        time: candleTime as UTCTimestamp,
        position: isBuy ? "belowBar" : "aboveBar",
        color: isBuy ? "#22c55e" : "#ef4444",
        shape: isBuy ? "arrowUp" : "arrowDown",
        text: `${trade.direction} $${trade.amount}`,
        id: trade.id,
      });
    }

    tradeMarkers.sort(
      (a, b) => Number(a.time) - Number(b.time)
    );

    markers.current?.setMarkers(tradeMarkers);

    if (
      candles.length > 0 &&
      previousTimeframe.current !== timeframe
    ) {
      fit.current?.(candles.length);
      previousTimeframe.current = timeframe;
    }
  }, [snapshot, timeframe, trades]);

  return (
    <div
      ref={container}
      className={className}
      aria-label="Synthetic candlestick chart"
    />
  );
}