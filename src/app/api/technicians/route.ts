import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { withAuth, apiOk, apiError } from "@/lib/auth/middleware";
import type { JwtPayload } from "@/lib/auth/jwt";

// GET /api/technicians
export const GET = withAuth(async (req: NextRequest & { user: JwtPayload }) => {
  const { searchParams } = req.nextUrl;
  const availability = searchParams.get("availability");
  const zone = searchParams.get("zone");
  const skills = searchParams.get("skills");

  const where: Record<string, unknown> = {};

  if (req.user.role !== "SUPER_ADMIN" && req.user.companyId) {
    where.companyId = req.user.companyId;
  }

  if (availability) where.availability = availability;
  if (zone) where.zone = { contains: zone, mode: "insensitive" };
  if (skills) {
    (where as any).skills = { hasSome: skills.split(",") };
  }

  const techs = await prisma.technicianProfile.findMany({
    where: where as any,
    include: {
      user: { select: { id: true, name: true, email: true, isActive: true } },
    },
    orderBy: [{ availability: "asc" }, { rating: "desc" }],
  });

  return apiOk(techs);
}, ["SUPER_ADMIN", "ADMIN", "DISPATCHER"]);
