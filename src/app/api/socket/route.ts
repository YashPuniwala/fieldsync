/**
 * Socket.io server for Next.js App Router
 * 
 * This uses a singleton pattern to attach a Socket.io server to the Node.js
 * HTTP server. The GET handler initializes the Socket.io server on first call.
 * 
 * Room structure:
 * - company:{companyId} — all users in a company
 * - job:{jobId} — watchers of a specific job  
 * - tech:{techId} — technician's personal channel
 */
import { NextRequest, NextResponse } from "next/server";
import { Server as SocketIOServer } from "socket.io";

export const dynamic = "force-dynamic";

// Global singleton to avoid re-initializing Socket.io on hot reloads
const globalForSocket = globalThis as unknown as {
  socketio: SocketIOServer | undefined;
};

export async function GET(req: NextRequest) {
  // Socket.io server must be initialized externally via server.js
  // This endpoint just confirms it's running
  if (!globalForSocket.socketio) {
    return NextResponse.json({ ok: false, message: "Socket.io server not initialized. Use server.js for custom server mode." });
  }
  return NextResponse.json({ ok: true, connections: globalForSocket.socketio.engine.clientsCount });
}

export async function POST(req: NextRequest) {
  // Allow emitting events from server-side code (e.g., from API routes)
  const body = await req.json() as { room: string; event: string; data: unknown };
  
  if (!globalForSocket.socketio) {
    return NextResponse.json({ ok: false });
  }
  
  globalForSocket.socketio.to(body.room).emit(body.event, body.data);
  return NextResponse.json({ ok: true });
}

// Socket.io instance can be accessed globally on the server if needed via (global as any).socketio
