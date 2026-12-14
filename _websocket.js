import "dotenv/config";
import http from "http";
import { Server } from "socket.io";
import jwt from "jsonwebtoken";
import amqplib from "amqplib";
import cookie from "cookie";
import { loadEvents } from "./utils/event.js";

const PORT = Number(process.env.WS_PORT ?? 3001);
const EXCHANGE = "notifications";

const httpServer = http.createServer();

const io = new Server(httpServer, {
  cors: {
    origin: process.env.FRONTEND_URL ?? "http://localhost:3000",
    credentials: true,
  },
});

// ─── JWT Auth Middleware ──────────────────────────────────────────────────────
io.use((socket, next) => {
  const rawCookie = socket.handshake.headers.cookie ?? "";
  const cookies = cookie.parse(rawCookie);
  const token = cookies["auth_token"];

  const isTokenMissing = !token;
  if (isTokenMissing) {
    next(new Error("Autenticação necessária."));
    return;
  }

  const decoded = (() => {
    try {
      return jwt.verify(token, process.env.JWT_SECRET);
    } catch {
      return null;
    }
  })();

  const isInvalid = !decoded || typeof decoded.id === "undefined";
  if (isInvalid) {
    next(new Error("Token inválido."));
    return;
  }

  socket.data.userId = decoded.id;
  next();
});

// ─── RabbitMQ Fanout Consumer → broadcast to rooms ───────────────────────────
const connectRabbitMQ = async () => {
  const connection = await amqplib.connect(process.env.RABBITMQ_URL);
  const channel = await connection.createChannel();

  await channel.assertExchange(EXCHANGE, "fanout", { durable: true });

  const { queue } = await channel.assertQueue("", { exclusive: true });
  await channel.bindQueue(queue, EXCHANGE, "");

  console.log(`[ws] Listening on fanout exchange "${EXCHANGE}"...`);

  channel.consume(queue, (msg) => {
    if (!msg) return;

    const { eventName, data } = JSON.parse(msg.content.toString());

    const hasRoom = typeof data?.roomId !== "undefined";
    if (!hasRoom) return;

    io.to(`room:${data.roomId}`).emit(eventName, data);
  });
};

// ─── Socket connection: load events and register handlers ────────────────────
const startSocketHandlers = async () => {
  const events = await loadEvents();

  io.on("connection", (socket) => {
    console.log(`[ws] Connected: user ${socket.data.userId}`);

    for (const event of events) {
      socket.on(event.name, async (payload) => {
        const notify = (eventName, data) => {
          io.to(`room:${data.roomId}`).emit(eventName, data);
        };

        await event.handle(payload, { socket, notify });
      });
    }

    socket.on("disconnect", () => {
      console.log(`[ws] Disconnected: user ${socket.data.userId}`);
    });
  });
};

// ─── Bootstrap ───────────────────────────────────────────────────────────────
const start = async () => {
  await connectRabbitMQ();
  await startSocketHandlers();

  httpServer.listen(PORT, () => {
    console.log(`[ws] Socket.IO server running on port ${PORT}`);
  });
};

start().catch((err) => {
  console.error("[ws] Fatal error:", err);
  process.exit(1);
});
