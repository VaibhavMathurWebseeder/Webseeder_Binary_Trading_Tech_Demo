import { createServer, type IncomingMessage, type ServerResponse } from "node:http";
import { randomBytes, timingSafeEqual } from "node:crypto";
import WebSocket, { WebSocketServer } from "ws";
import { SimulationEngine } from "../app/engine/simulationEngine/engine";

const publicHost = process.env.RENDER_EXTERNAL_HOSTNAME;
const isCloud = Boolean(publicHost);

const PORT = Number(process.env.PORT ?? 8091);
const HOST = isCloud ? "0.0.0.0" : "127.0.0.1";

const allowedOrigins = new Set(
  (process.env.ALLOWED_ORIGINS ??
    (isCloud ? "" : "http://localhost:3000,http://127.0.0.1:3000"))
    .split(",")
    .map(origin => origin.trim())
    .filter(Boolean)
);

if (isCloud && allowedOrigins.size === 0) {
  throw new Error("ALLOWED_ORIGINS is required");
}

const configuredKey = process.env.SIMULATION_ADMIN_KEY;

if (isCloud && (!configuredKey || configuredKey.length < 32)) {
  throw new Error("A strong SIMULATION_ADMIN_KEY is required");
}

const key = configuredKey ?? randomBytes(24).toString("hex");
const engine = new SimulationEngine();

function json(res: ServerResponse, code: number, data: unknown) {
  res.writeHead(code, {"Content-Type": "application/json", "Cache-Control": "no-store"});
  res.end(JSON.stringify(data));
}
function validKey(req: IncomingMessage) {
  const value = Buffer.from(req.headers.authorization ?? "");
  const expected = Buffer.from("Bearer " + key);
  return value.length === expected.length && timingSafeEqual(value, expected);
}
async function readBody(req: IncomingMessage) {
  let raw = "";
  for await (const chunk of req) {
    raw += chunk;
    if (Buffer.byteLength(raw) > 4096) throw new Error("Request too large.");
  }
  const data: unknown = JSON.parse(raw);
  if (!data || typeof data !== "object" || Array.isArray(data)) throw new Error("Expected JSON object.");
  return data as Record<string, unknown>;
}
function validHost(req: IncomingMessage) {
  const host = req.headers.host;

  if (isCloud) {
    return host === publicHost;
  }

  return (
    host === `127.0.0.1:${PORT}` ||
    host === `localhost:${PORT}`
  );
}
const server = createServer(async (req, res) => {
  const origin = req.headers.origin;
  if (!validHost(req) || (origin && !allowedOrigins.has(origin))) return json(res, 403, {error:"Local simulation only."});
  if (origin) {
    res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader("Vary", "Origin");
  }
  res.setHeader("Access-Control-Allow-Methods", "POST, GET, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Authorization, Content-Type");
  res.setHeader("X-Content-Type-Options", "nosniff");
  if (req.method === "OPTIONS") { res.writeHead(204); return res.end(); }
  if (req.url === "/state" && req.method === "GET") return json(res, 200, engine.snapshot());
  if (req.url !== "/control" || req.method !== "POST") return json(res, 404, {error:"Not found."});
  if (!validKey(req)) return json(res, 401, {error:"Invalid admin key."});
  if (!req.headers["content-type"]?.startsWith("application/json")) return json(res, 415, {error:"JSON required."});
  try {
    const data = await readBody(req);
    switch (data.action) {
      case "target": engine.setTarget(data.target, data.mode, data.duration); break;
      case "cancel": engine.cancel(); break;
      case "reset": engine.reset(); break;
      default: throw new Error("Unknown action.");
    }
    broadcast();
    return json(res, 200, { success:true });
  } catch (e) { return json(res, 400, {error:e instanceof Error ? e.message : "Invalid command."}); }
});

const wss = new WebSocketServer({noServer:true, maxPayload:4096});
server.on("upgrade", (req, socket, head) => {
  if (!validHost(req) || req.url !== "/simulation" ||
      (req.headers.origin && !allowedOrigins.has(req.headers.origin)) || wss.clients.size >= 32) {
    socket.destroy(); return;
  }
  wss.handleUpgrade(req, socket, head, ws => wss.emit("connection", ws, req));
});
function payload() {
  return JSON.stringify({type:"SIMULATION_UPDATE", data:engine.snapshot()});
}
function broadcast() {
  const msg = payload();
  for (const client of wss.clients) {
    if (client.readyState !== WebSocket.OPEN) continue;
    if (client.bufferedAmount > 1_000_000) client.terminate();
    else client.send(msg, err => { if (err) client.terminate(); });
  }
}
wss.on("connection", ws => {
  ws.on("error", () => ws.terminate());
  // Viewer sockets are strictly read-only.
  ws.on("message", () => ws.close(1008, "Read-only simulation stream"));
  ws.send(payload());
});
const timer = setInterval(() => {engine.advance(); broadcast();}, 500);
server.on("close", () => clearInterval(timer));
server.on("error", e => { clearInterval(timer); console.error(e); process.exitCode = 1; });
server.listen(PORT, HOST, () => {
  console.log("VIRTUAL SIMULATION ONLY. No genuine market or settlement connection.");
  console.log("WebSocket: ws://127.0.0.1:8091/simulation");
  if (!isCloud) {
    console.log("Admin key: " + key);
  }
});
