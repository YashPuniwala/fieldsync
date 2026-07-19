import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await prisma.$queryRaw`SELECT 1`;
    return Response.json({ ok: true, db: "connected", timestamp: new Date().toISOString() });
  } catch (err) {
    console.error("[health]", err);
    return Response.json({ ok: false, db: "disconnected" }, { status: 500 });
  }
}
