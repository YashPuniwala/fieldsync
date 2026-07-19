import { NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { withAuth, apiOk, apiError } from "@/lib/auth/middleware";
import type { JwtPayload } from "@/lib/auth/jwt";

type Ctx = { params: Promise<{ id: string }> };

// PATCH /api/technicians/[id]/availability
export const PATCH = withAuth(async (req: NextRequest & { user: JwtPayload }, ctx: Ctx) => {
  const { id } = await ctx.params;
  const schema = z.object({ availability: z.enum(["AVAILABLE", "BUSY", "OFF"]) });
  const body = await req.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) return apiError("availability must be AVAILABLE | BUSY | OFF");

  const tech = await prisma.technicianProfile.update({
    where: { id },
    data: { availability: parsed.data.availability },
    include: { user: { select: { id: true, name: true, email: true } } },
  });

  return apiOk(tech);
}, ["SUPER_ADMIN", "ADMIN", "TECHNICIAN"]);
