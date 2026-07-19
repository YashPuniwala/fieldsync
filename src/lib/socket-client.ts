"use client";

import { io, type Socket } from "socket.io-client";

let socket: Socket | null = null;

export function getSocket(): Socket {
  if (!socket) {
    socket = io({
      path: "/api/socketio",
      autoConnect: false,
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionAttempts: 5,
    });
  }
  return socket;
}

export function connectSocket(userId: string, companyId?: string | null, techId?: string | null) {
  const s = getSocket();
  if (s.connected) return s;

  s.connect();

  s.on("connect", () => {
    console.log("[socket] Connected:", s.id);
    if (companyId) s.emit("join:company", companyId);
    if (techId) s.emit("join:tech", techId);
  });

  s.on("disconnect", () => {
    console.log("[socket] Disconnected");
  });

  s.on("connect_error", (err) => {
    console.warn("[socket] Connection error:", err.message);
  });

  return s;
}

export function disconnectSocket() {
  if (socket?.connected) {
    socket.disconnect();
  }
}

export function joinJobRoom(jobId: string) {
  const s = getSocket();
  if (s.connected) s.emit("join:job", jobId);
}
