"use client";

interface Props {
  timeframe: number;
  onTimeframeChange: (timeframe: number) => void;
}

const TIMEFRAMES = [
  { label: "1m", value: 60 },
  { label: "5m", value: 300 },
  { label: "15m", value: 900 },
  { label: "1h", value: 3600 },
];

export default function TimeframeSelector({
  timeframe,
  onTimeframeChange,
}: Props) {
  return (
    <div className="flex items-center gap-4">

      {/* Fixed trading asset */}
      <div className="rounded-md bg-slate-800 px-4 py-2">
        <p className="text-sm font-semibold text-white">
          XAU/USD
        </p>
        <p className="text-xs text-slate-400">
          Gold
        </p>
      </div>

      {/* Timeframe buttons */}
      <div className="flex gap-1">
        {TIMEFRAMES.map((item) => (
          <button
            key={item.value}
            onClick={() => onTimeframeChange(item.value)}
            className={`rounded-md px-3 py-2 text-sm ${
              timeframe === item.value
                ? "bg-blue-600 text-white"
                : "bg-slate-800 text-slate-400 hover:bg-slate-700"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

    </div>
  );
}
