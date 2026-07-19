import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { withAuth, apiOk } from "@/lib/auth/middleware";
import type { JwtPayload } from "@/lib/auth/jwt";

// GET /api/activity
export const GET = withAuth(async (req: NextRequest & { user: JwtPayload }) => {
  const { searchParams } = req.nextUrl;
  const page = Math.max(1, Number(searchParams.get("page") ?? 1));
  const limit = Math.min(100, Number(searchParams.get("limit") ?? 30));
  const entity = searchParams.get("entity");
  const userId = searchParams.get("userId");

  const where: Record<string, unknown> = {};

  if (req.user.role !== "SUPER_ADMIN") {
    where.companyId = req.user.companyId;
  }

  if (entity) where.entity = entity;
  if (userId) where.userId = userId;

  const [logs, total] = await Promise.all([
    prisma.activityLog.findMany({
      where: where as any,
      include: { user: { select: { name: true, role: true } } },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.activityLog.count({ where: where as any }),
  ]);

  return apiOk({ logs, total, pages: Math.ceil(total / limit) });
}, ["SUPER_ADMIN", "ADMIN"]);
