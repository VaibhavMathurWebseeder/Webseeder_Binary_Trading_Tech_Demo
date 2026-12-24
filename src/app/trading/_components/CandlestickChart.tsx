"use client";
import { generateNextTick, generateCandles } from "@/services/mockMarketData";
import { useEffect, useRef } from "react";

import { createChart, CandlestickSeries, ColorType } from "lightweight-charts";

interface ChartProps {
    timeframe: number;
  }
  
  export default function CandlestickChart({
    timeframe,
  }: ChartProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    const chart = createChart(containerRef.current, {
      autoSize: true,

      layout: {
        background: {
          type: ColorType.Solid,
          color: "#101722",
        },
        textColor: "#94a3b8",
      },

      grid: {
        vertLines: {
          color: "#1e293b",
        },
        horzLines: {
          color: "#1e293b",
        },
      },

      rightPriceScale: {
        borderColor: "#334155",
      },

      timeScale: {
        borderColor: "#334155",
        timeVisible: true,
        secondsVisible: false,
      },
    });

    const candleSeries = chart.addSeries(CandlestickSeries, {
      upColor: "#22c55e",
      downColor: "#ef4444",
      borderVisible: false,
      wickUpColor: "#22c55e",
      wickDownColor: "#ef4444",
    });

    const candles = generateCandles(
        100,
        2600,
        timeframe
      );

    candleSeries.setData(candles);

    chart.timeScale().fitContent();
    let currentCandle = candles[candles.length - 1];

    const timer = setInterval(() => {
        currentCandle = generateNextTick(
            currentCandle,
            timeframe
          );

      candleSeries.update(currentCandle);
    }, 1000);

    return () => {
      clearInterval(timer);
      chart.remove();
    };
  }, [timeframe]);

  return <div ref={containerRef} className="h-full w-full" />;
}
