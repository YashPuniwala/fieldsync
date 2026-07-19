import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { withAuth, apiOk, apiError } from "@/lib/auth/middleware";
import type { JwtPayload } from "@/lib/auth/jwt";

type Ctx = { params: Promise<{ id: string }> };

// PATCH /api/notifications/[id]/read
export const PATCH = withAuth(async (req: NextRequest & { user: JwtPayload }, ctx: Ctx) => {
  const { id } = await ctx.params;
  const n = await prisma.notification.findUnique({ where: { id } });
  if (!n) return apiError("Notification not found", 404);
  if (n.userId !== req.user.sub) return apiError("Forbidden", 403);

  const updated = await prisma.notification.update({
    where: { id },
    data: { isRead: true },
  });
  return apiOk(updated);
}, ["SUPER_ADMIN", "ADMIN", "DISPATCHER", "TECHNICIAN", "CUSTOMER"]);
