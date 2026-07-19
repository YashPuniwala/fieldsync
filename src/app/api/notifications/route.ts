import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { withAuth, apiOk } from "@/lib/auth/middleware";
import type { JwtPayload } from "@/lib/auth/jwt";

// GET /api/notifications
export const GET = withAuth(async (req: NextRequest & { user: JwtPayload }) => {
  const notifications = await prisma.notification.findMany({
    where: { userId: req.user.sub },
    orderBy: { createdAt: "desc" },
    take: 50,
  });
  return apiOk(notifications);
}, ["SUPER_ADMIN", "ADMIN", "DISPATCHER", "TECHNICIAN", "CUSTOMER"]);
