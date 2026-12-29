"use client";

import { useEffect, useState } from "react";

export default function LiveGoldPrice() {
  const [price, setPrice] = useState<number | null>(null);
  const [online, setOnline] = useState(false);
  const [fresh, setFresh] = useState(false);

  useEffect(() => {
    let stopped = false;
    let socket: WebSocket;
    let retry: ReturnType<typeof setTimeout>;
    let lastUpdate = 0;

    function connect() {
      if (stopped) return;

      socket = new WebSocket(
        process.env.NEXT_PUBLIC_MARKET_WS_URL ??
          "ws://127.0.0.1:8080"
      );

      socket.onopen = () => {
        if (!stopped) setOnline(true);
      };

      socket.onmessage = (event) => {
        if (stopped) return;

        try {
          const message = JSON.parse(event.data);

          if (
            message.type === "MARKET_UPDATE" &&
            Number.isFinite(message.data?.price) &&
            message.data.price > 0
          ) {
            setPrice(message.data.price);
            lastUpdate = Date.now();
            setFresh(true);
          }
        } catch {
          console.warn("Invalid market data received");
        }
      };

      socket.onerror = () => socket.close();

      socket.onclose = () => {
        if (stopped) return;

        setOnline(false);
        setFresh(false);

        retry = setTimeout(connect, 1500);
      };
    }

    connect();

    const timer = setInterval(() => {
      setFresh(Date.now() - lastUpdate < 30000);
    }, 1000);

    return () => {
      stopped = true;
      clearTimeout(retry);
      clearInterval(timer);
      socket?.close();
    };
  }, []);

  return (
    <div className="rounded-lg border border-slate-700 bg-[#192230] p-4">
      <p className="text-sm text-slate-400">
        XAU/USD · Actual Market Reference
      </p>

      <p className="mt-2 text-2xl font-bold text-emerald-400">
        {price === null
          ? "Waiting for market data..."
          : `$${price.toFixed(2)}`}
      </p>

      <p className="mt-1 text-xs text-slate-400">
        {!online
          ? "Disconnected"
          : fresh
            ? "Receiving market updates"
            : "Waiting for fresh market data"}
      </p>
    </div>
  );
}