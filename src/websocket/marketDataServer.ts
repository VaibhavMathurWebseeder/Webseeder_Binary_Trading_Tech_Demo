import WebSocket, { WebSocketServer } from "ws";
import axios from "axios";

const PORT = Number(process.env.PORT ?? 8080);

const HOST = process.env.RENDER_EXTERNAL_HOSTNAME
  ? "0.0.0.0"
  : "127.0.0.1";

const POLLING_INTERVAL = 5000;

const MARKET_DATA_URL =
  process.env.MARKET_DATA_URL ??
  "http://localhost:3000/api/marketData";

const wss = new WebSocketServer({
  port: PORT,
  host: HOST,
});


wss.on("connection", (ws) => {
  console.log("Client connected");

  ws.on("error", console.error);

  ws.send(
    JSON.stringify({
      type: "CONNECTION_ESTABLISHED",
    })
  );

  ws.on("close", () => {
    console.log("Client disconnected");
  });
});

wss.on("error", console.error);

const broadcast = (data: unknown) => {
  const payload = JSON.stringify(data);

  wss.clients.forEach((client) => {
    if (client.readyState === WebSocket.OPEN) {
      client.send(payload);
    }
  });
};

const fetchAndBroadcast = async () => {
  try {
    const response = await axios.get(
      MARKET_DATA_URL,
      { timeout: 25000 }
    );

    const result = response.data;

    if (!result.success) return;

    if (!result.state?.accepted) return;

    if (!result.candleData) return;

    broadcast({
      type: "MARKET_UPDATE",
      data: result.candleData,
    });

    console.log(
      "Market update broadcast:",
      result.candleData
    );
  }  catch (error) {
    if (axios.isAxiosError(error)) {
      console.warn(
        "Market data polling failed:",
        error.response?.data?.message || error.message
      );
    } else {
      console.error("Unexpected error:", error);
    }
  }finally {
    setTimeout(fetchAndBroadcast, POLLING_INTERVAL);
  }
};

wss.on("listening", () => {
  console.log(`WebSocket server running on port ${PORT}`);

  void fetchAndBroadcast();
});