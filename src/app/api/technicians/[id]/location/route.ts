import { NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { withAuth, apiOk, apiError } from "@/lib/auth/middleware";
import type { JwtPayload } from "@/lib/auth/jwt";

type Ctx = { params: Promise<{ id: string }> };

// PATCH /api/technicians/[id]/location
export const PATCH = withAuth(async (req: NextRequest & { user: JwtPayload }, ctx: Ctx) => {
  const { id } = await ctx.params;
  const schema = z.object({ lat: z.number(), lng: z.number() });
  const body = await req.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) return apiError("lat and lng required");

  const tech = await prisma.technicianProfile.update({
    where: { id },
    data: { lat: parsed.data.lat, lng: parsed.data.lng, lastLocationAt: new Date() },
  });

  return apiOk({ lat: tech.lat, lng: tech.lng, updatedAt: tech.lastLocationAt });
}, ["SUPER_ADMIN", "ADMIN", "TECHNICIAN"]);
