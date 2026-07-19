/**
 * Custom Node.js server for FieldSync AI
 * 
 * This is needed to co-host the Next.js app AND Socket.io server on the same port.
 * Run with: node server.js (or npm run dev which calls this file)
 * 
 * Socket.io rooms:
 * - company:{id}  — all events for a company (admins, dispatchers)
 * - job:{id}      — status updates for one job (customer tracking view)
 * - tech:{id}     — tech-specific channel (GPS, job updates)
 */
const { createServer } = require("http");
const { parse } = require("url");
const next = require("next");
const { Server: SocketIOServer } = require("socket.io");

const dev = process.env.NODE_ENV !== "production";
const app = next({ dev });
const handle = app.getRequestHandler();

// Share socket server globally so Next.js API routes can emit events
global.socketio = undefined;

app.prepare().then(() => {
  const httpServer = createServer((req, res) => {
    const parsedUrl = parse(req.url, true);
    handle(req, res, parsedUrl);
  });

  const io = new SocketIOServer(httpServer, {
    path: "/api/socketio",
    cors: {
      origin: process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000",
      methods: ["GET", "POST"],
      credentials: true,
    },
  });

  // Store globally for API route access
  global.socketio = io;

  io.on("connection", (socket) => {
    console.log(`[socket] Client connected: ${socket.id}`);

    // Join rooms based on auth info
    socket.on("join:company", (companyId) => {
      socket.join(`company:${companyId}`);
      console.log(`[socket] ${socket.id} joined company:${companyId}`);
    });

    socket.on("join:job", (jobId) => {
      socket.join(`job:${jobId}`);
      console.log(`[socket] ${socket.id} joined job:${jobId}`);
    });

    socket.on("join:tech", (techId) => {
      socket.join(`tech:${techId}`);
      console.log(`[socket] ${socket.id} joined tech:${techId}`);
    });

    // Technician emits GPS position
    socket.on("tech:location", ({ techId, companyId, lat, lng }) => {
      // Broadcast to company room so dispatch board gets it
      socket.to(`company:${companyId}`).emit("tech:location", { techId, lat, lng, ts: Date.now() });
      // Also emit to tech's own room for any watchers
      socket.to(`tech:${techId}`).emit("tech:location", { techId, lat, lng, ts: Date.now() });
    });

    socket.on("disconnect", () => {
      console.log(`[socket] Client disconnected: ${socket.id}`);
    });
  });

  // Helper to emit from API routes
  global.emitToRoom = (room, event, data) => {
    io.to(room).emit(event, data);
  };

  const port = process.env.PORT ?? 3000;
  httpServer.listen(port, () => {
    console.log(`\n🚀 FieldSync AI running at http://localhost:${port}`);
    console.log(`⚡ Socket.io server ready`);
    console.log(`🔌 Environment: ${dev ? "development" : "production"}\n`);
  });
});
