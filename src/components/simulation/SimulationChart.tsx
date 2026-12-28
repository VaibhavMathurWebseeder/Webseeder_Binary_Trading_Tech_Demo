"use client";
import { useEffect, useRef } from "react";
import { createChart, CandlestickSeries, ColorType, type ISeriesApi, type UTCTimestamp } from "lightweight-charts";
import type { Snapshot } from "./useSimulation";
export default function SimulationChart({snapshot}: {snapshot: Snapshot | null}) {
  const container = useRef<HTMLDivElement>(null);
  const series = useRef<ISeriesApi<"Candlestick"> | null>(null);
  const fit = useRef<(() => void) | null>(null);
  const first = useRef(true);
  useEffect(() => {
    if (!container.current) return;
    const chart = createChart(container.current, {
      autoSize:true,
      layout:{background:{type:ColorType.Solid,color:"#101722"},textColor:"#94a3b8"},
      grid:{vertLines:{color:"#1e293b"},horzLines:{color:"#1e293b"}},
      timeScale:{timeVisible:true,secondsVisible:true,borderColor:"#334155"},
      rightPriceScale:{borderColor:"#334155"}
    });
    series.current = chart.addSeries(CandlestickSeries,{
      upColor:"#22c55e",downColor:"#ef4444",borderVisible:false,
      wickUpColor:"#22c55e",wickDownColor:"#ef4444"
    });
    fit.current = () => chart.timeScale().fitContent();
    first.current = true;
    return () => {series.current=null;fit.current=null;chart.remove();};
  },[]);
  useEffect(() => {
    if (!series.current || !snapshot) return;
    // Engine uses milliseconds; Lightweight Charts expects UNIX seconds.
    series.current.setData(snapshot.candles.map(c => ({
      ...c,time:Math.floor(c.time/1000) as UTCTimestamp
    })));
    if(first.current){fit.current?.();first.current=false;}
  },[snapshot]);
  return <div ref={container} className="h-[420px] w-full" aria-label="Synthetic candlestick chart"/>;
}
