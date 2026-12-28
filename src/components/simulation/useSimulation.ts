"use client";
import { useEffect, useState } from "react";
import type { SimulationEngine } from "../../app/engine/simulationEngine/engine";
export type Snapshot = ReturnType<SimulationEngine["snapshot"]>;
export const CONTROL_URL =
  process.env.NEXT_PUBLIC_SIMULATION_HTTP_URL ??
  "http://127.0.0.1:8091/control";

const WS_URL =
  process.env.NEXT_PUBLIC_SIMULATION_WS_URL ??
  "ws://127.0.0.1:8091/simulation";
export function useSimulation() {
  const [snapshot, setSnapshot] = useState<Snapshot | null>(null);
  const [online, setOnline] = useState(false);
  useEffect(() => {
    let stopped = false;
    let socket: WebSocket | undefined;
    let retry: ReturnType<typeof setTimeout> | undefined;
    function connect() {
      if (stopped) return;
      socket = new WebSocket(WS_URL);
      socket.onmessage = event => {
        if (stopped) return;
        try {
          const message = JSON.parse(event.data);
          if (message.type !== "SIMULATION_UPDATE" || message.data?.source !== "SIMULATION" ||
              message.data?.asset !== "DEMO-XAU-USD" || !Number.isFinite(message.data.price) ||
              !Array.isArray(message.data.candles)) return;
          setSnapshot(message.data);
          setOnline(true);
        } catch { /* ignore malformed messages */ }
      };
      socket.onerror = () => socket?.close();
      socket.onclose = () => {
        if (stopped) return;
        setOnline(false);
        retry = setTimeout(connect, 1500);
      };
    }
    connect();
    return () => {
      stopped = true;
      clearTimeout(retry);
      socket?.close();
    };
  }, []);
  return {snapshot, online};
}
