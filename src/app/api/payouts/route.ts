import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { withAuth, apiOk } from "@/lib/auth/middleware";
import type { JwtPayload } from "@/lib/auth/jwt";

// GET /api/payouts
export const GET = withAuth(async (req: NextRequest & { user: JwtPayload }) => {
  const { searchParams } = req.nextUrl;
  const page = Math.max(1, Number(searchParams.get("page") ?? 1));
  const limit = Math.min(100, Number(searchParams.get("limit") ?? 20));

  const where: Record<string, unknown> = {};
  if (req.user.role !== "SUPER_ADMIN" && req.user.companyId) {
    where.companyId = req.user.companyId;
  }

  const [payouts, total] = await Promise.all([
    prisma.payout.findMany({
      where: where as any,
      include: { technician: { include: { user: { select: { name: true } } } } },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.payout.count({ where: where as any }),
  ]);

  return apiOk({ payouts, total, pages: Math.ceil(total / limit) });
}, ["SUPER_ADMIN", "ADMIN"]);
