import type { Candle } from "@/types/trading";
import type { UTCTimestamp } from "lightweight-charts";

export const generateCandles = (
  count = 100,
  initialPrice = 2600,
  interval = 60
): Candle[] => {
  const candles: Candle[] = [];

  let price = initialPrice;

  const now =
    Math.floor(Date.now() / 1000 / interval) * interval;

  for (let i = 0; i < count; i++) {
    const open = price;
    const close = open + (Math.random() - 0.5) * 4;

    const high =
      Math.max(open, close) + Math.random() * 2;

    const low =
      Math.min(open, close) - Math.random() * 2;

    candles.push({
      time: (now - (count - i) * interval) as UTCTimestamp,
      open,
      high,
      low,
      close,
    });

    price = close;
  }

  return candles;
};

export const generateNextTick = (
    currentCandle: Candle,
    interval = 60
  ): Candle => {
    const now = Math.floor(Date.now() / 1000);
  
    const candleTime =
      Math.floor(now / interval) * interval;
  
    const nextPrice = Number(
      (currentCandle.close +
        (Math.random() - 0.5) * 0.8).toFixed(2)
    );
  
    // Start a new candle if timeframe has expired
    if (candleTime > currentCandle.time) {
      const open = currentCandle.close;
  
      return {
        time: candleTime as UTCTimestamp,
        open,
        high: Math.max(open, nextPrice),
        low: Math.min(open, nextPrice),
        close: nextPrice,
      };
    }
  
    // Otherwise update the existing candle
    return {
      ...currentCandle,
      high: Math.max(currentCandle.high, nextPrice),
      low: Math.min(currentCandle.low, nextPrice),
      close: nextPrice,
    };
  };
  