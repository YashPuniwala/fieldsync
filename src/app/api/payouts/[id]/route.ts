import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { withAuth, apiOk, apiError } from "@/lib/auth/middleware";
import type { JwtPayload } from "@/lib/auth/jwt";

type Ctx = { params: Promise<{ id: string }> };

// GET /api/payouts/[id]
export const GET = withAuth(async (req: NextRequest & { user: JwtPayload }, ctx: Ctx) => {
  const { id } = await ctx.params;

  const payout = await prisma.payout.findUnique({
    where: { id },
    include: {
      technician: {
        include: {
          user: { select: { name: true, email: true } },
        },
      },
    },
  });

  if (!payout) return apiError("Payout not found", 404);

  // Enforce company scope
  if (req.user.role !== "SUPER_ADMIN" && payout.companyId !== req.user.companyId) {
    return apiError("Forbidden", 403);
  }

  // Technician can only see their own payouts
  if (req.user.role === "TECHNICIAN") {
    const profile = await prisma.technicianProfile.findFirst({ where: { userId: req.user.sub } });
    if (!profile || payout.technicianId !== profile.id) {
      return apiError("Forbidden", 403);
    }
  }

  return apiOk(payout);
}, ["SUPER_ADMIN", "ADMIN", "TECHNICIAN"]);
