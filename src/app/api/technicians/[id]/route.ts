import { NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { withAuth, apiOk, apiError } from "@/lib/auth/middleware";
import type { JwtPayload } from "@/lib/auth/jwt";

type Ctx = { params: Promise<{ id: string }> };

// GET /api/technicians/[id]
export const GET = withAuth(async (req: NextRequest & { user: JwtPayload }, ctx: Ctx) => {
  const { id } = await ctx.params;
  const tech = await prisma.technicianProfile.findUnique({
    where: { id },
    include: {
      user: { select: { id: true, name: true, email: true, createdAt: true } },
      jobs: {
        where: { status: { in: ["ASSIGNED", "ENROUTE", "INPROGRESS"] } },
        select: { id: true, jobNumber: true, status: true, address: true, scheduledAt: true },
        take: 5,
      },
    },
  });
  if (!tech) return apiError("Technician not found", 404);
  return apiOk(tech);
}, ["SUPER_ADMIN", "ADMIN", "DISPATCHER", "TECHNICIAN"]);

const updateSchema = z.object({
  skills: z.array(z.string()).optional(),
  zone: z.string().optional(),
  hue: z.number().optional(),
}).partial();

// PATCH /api/technicians/[id]
export const PATCH = withAuth(async (req: NextRequest & { user: JwtPayload }, ctx: Ctx) => {
  const { id } = await ctx.params;
  const body = await req.json();
  const parsed = updateSchema.safeParse(body);
  if (!parsed.success) return apiError(parsed.error.errors[0].message);

  const tech = await prisma.technicianProfile.update({
    where: { id },
    data: parsed.data,
    include: { user: { select: { id: true, name: true, email: true } } },
  });
  return apiOk(tech);
}, ["SUPER_ADMIN", "ADMIN", "TECHNICIAN"]);
