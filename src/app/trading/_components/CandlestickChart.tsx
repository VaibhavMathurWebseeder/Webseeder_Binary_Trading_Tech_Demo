"use client";
import { generateNextTick, generateCandles } from "../../../services/mockMarketData"
import { useEffect, useRef } from "react";
import {
  createSeriesMarkers,
  type ISeriesMarkersPluginApi,
  type SeriesMarker,
  type Time,
  type UTCTimestamp,
} from "lightweight-charts";
import type { Trade } from "@/types/trading";
import { createChart, CandlestickSeries, ColorType } from "lightweight-charts";

interface ChartProps {
  timeframe: number;
  onPriceUpdate: (price: number) => void;
  trades: Trade[];
}
  
  export default function CandlestickChart({
    timeframe,
    onPriceUpdate,
    trades,
  }: ChartProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const markersRef =
  useRef<ISeriesMarkersPluginApi<Time> | null>(null);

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
    markersRef.current = createSeriesMarkers(
      candleSeries,
      []
    );

    chart.timeScale().fitContent();
    let currentCandle = candles[candles.length - 1];
    onPriceUpdate(currentCandle.close);

    const timer = setInterval(() => {
        currentCandle = generateNextTick(
          currentCandle,
          timeframe
        );
      
        candleSeries.update(currentCandle);
      
        onPriceUpdate(currentCandle.close);
      }, 1000);
      return () => {
        clearInterval(timer);
      
        markersRef.current?.detach();
        markersRef.current = null;
      
        chart.remove();
      };
  }, [timeframe,onPriceUpdate]);

useEffect(() => {
  if (!markersRef.current) return;

  const markers: SeriesMarker<Time>[] = trades.map(
    (trade:any) => {
      const entrySeconds = Math.floor(
        trade.entryTime / 1000
      );

      const candleTime = (
        Math.floor(entrySeconds / timeframe) *
        timeframe
      ) as UTCTimestamp;

      const isBuy = trade.direction === "BUY";

      return {
        time: candleTime,

        position: isBuy
          ? "belowBar"
          : "aboveBar",

        color: isBuy
          ? "#22c55e"
          : "#ef4444",

        shape: isBuy
          ? "arrowUp"
          : "arrowDown",

        text: `${trade.direction} ₹${trade.amount}`,

        id: trade.id,
      };
    }
  );

  markers.sort(
    (a, b) => Number(a.time) - Number(b.time)
  );

  markersRef.current.setMarkers(markers);

}, [trades, timeframe, onPriceUpdate]);


  return <div ref={containerRef} className="h-full w-full" />;
}
