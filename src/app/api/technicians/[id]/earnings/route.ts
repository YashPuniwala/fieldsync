import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { withAuth, apiOk, apiError } from "@/lib/auth/middleware";
import type { JwtPayload } from "@/lib/auth/jwt";

type Ctx = { params: Promise<{ id: string }> };

// GET /api/technicians/[id]/earnings
export const GET = withAuth(async (req: NextRequest & { user: JwtPayload }, ctx: Ctx) => {
  const { id } = await ctx.params;
  const tech = await prisma.technicianProfile.findUnique({ where: { id } });
  if (!tech) return apiError("Technician not found", 404);

  const now = new Date();
  const weekStart = new Date(now); weekStart.setDate(now.getDate() - now.getDay());
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

  const payouts = await prisma.payout.findMany({
    where: { technicianId: id },
    orderBy: { createdAt: "desc" },
    take: 50,
  });

  const thisWeek = payouts
    .filter((p) => p.createdAt >= weekStart)
    .reduce((sum, p) => sum + p.amount, 0);

  const thisMonth = payouts
    .filter((p) => p.createdAt >= monthStart)
    .reduce((sum, p) => sum + p.amount, 0);

  const allTime = payouts.reduce((sum, p) => sum + p.amount, 0);

  return apiOk({ thisWeek, thisMonth, allTime, payouts });
}, ["SUPER_ADMIN", "ADMIN", "TECHNICIAN"]);
