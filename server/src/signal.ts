/**
 * Minimal WebRTC signaling server + AI API routes.
 * WebSocket relays offer/answer/ICE between peers.
 * Express handles AI smart features.
 */

import "dotenv/config";
import express from "express";
import cors from "cors";
import http from "http";
import { WebSocketServer, WebSocket } from "ws";
import { randomUUID } from "crypto";
import aiRoutes from "./routes/aiRoutes";

const PORT = Number(process.env.PORT ?? 8080);

const app = express();

app.use(cors());
app.use(express.json());

app.use("/api/ai", aiRoutes);

app.get("/", (_req, res) => {
  res.send("Server is running");
});

const server = http.createServer(app);

const wss = new WebSocketServer({ server });

interface Client {
  id: string;
  room: string;
  socket: WebSocket;
}

const rooms = new Map<string, Map<string, Client>>();

const broadcast = (
  peers: Map<string, Client>,
  msg: object,
  except: string,
): void => {
  const data = JSON.stringify(msg);

  for (const [pid, c] of peers) {
    if (pid !== except && c.socket.readyState === WebSocket.OPEN) {
      c.socket.send(data);
    }
  }
};

wss.on("connection", (socket, req) => {
  const url = new URL(req.url ?? "", "http://localhost");
  const room = url.searchParams.get("room") ?? "default";
  const id = randomUUID();

  if (!rooms.has(room)) rooms.set(room, new Map());

  const peers = rooms.get(room)!;

  socket.send(
    JSON.stringify({
      kind: "welcome",
      self: id,
      peers: [...peers.keys()],
    }),
  );

  broadcast(peers, { kind: "peer-join", from: id }, id);

  peers.set(id, { id, room, socket });

  socket.on("message", (raw) => {
    let msg: { to?: string; [k: string]: unknown };

    try {
      msg = JSON.parse(raw.toString());
    } catch {
      return;
    }

    if (msg.to && peers.has(msg.to)) {
      peers.get(msg.to)!.socket.send(
        JSON.stringify({
          ...msg,
          from: id,
        }),
      );
    }
  });

  socket.on("close", () => {
    peers.delete(id);

    broadcast(peers, { kind: "peer-leave", from: id }, id);

    if (peers.size === 0) {
      rooms.delete(room);
    }
  });
});

server.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
  console.log(`WebSocket running on ws://localhost:${PORT}`);
});
