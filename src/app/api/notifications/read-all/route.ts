import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { withAuth, apiOk } from "@/lib/auth/middleware";
import type { JwtPayload } from "@/lib/auth/jwt";

// POST /api/notifications/read-all
export const POST = withAuth(async (req: NextRequest & { user: JwtPayload }) => {
  await prisma.notification.updateMany({
    where: { userId: req.user.sub, isRead: false },
    data: { isRead: true },
  });
  return apiOk({ ok: true });
}, ["SUPER_ADMIN", "ADMIN", "DISPATCHER", "TECHNICIAN", "CUSTOMER"]);
