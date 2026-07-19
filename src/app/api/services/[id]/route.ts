import { NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { withAuth, apiOk, apiError } from "@/lib/auth/middleware";
import type { JwtPayload } from "@/lib/auth/jwt";

type Ctx = { params: Promise<{ id: string }> };

export const GET = withAuth(async (req: NextRequest & { user: JwtPayload }, ctx: Ctx) => {
  const { id } = await ctx.params;
  const s = await prisma.service.findUnique({
    where: { id },
    include: { _count: { select: { jobs: true } } },
  });
  if (!s) return apiError("Service not found", 404);
  return apiOk(s);
}, ["SUPER_ADMIN", "ADMIN", "DISPATCHER", "CUSTOMER"]);

const updateSchema = z.object({
  name: z.string().optional(),
  category: z.string().optional(),
  basePrice: z.number().int().positive().optional(),
  durationMins: z.number().int().positive().optional(),
  description: z.string().optional(),
  isActive: z.boolean().optional(),
}).partial();

export const PATCH = withAuth(async (req: NextRequest & { user: JwtPayload }, ctx: Ctx) => {
  const { id } = await ctx.params;
  const body = await req.json();
  const parsed = updateSchema.safeParse(body);
  if (!parsed.success) return apiError(parsed.error.errors[0].message);

  const s = await prisma.service.update({ where: { id }, data: parsed.data });
  return apiOk(s);
}, ["SUPER_ADMIN", "ADMIN"]);

export const DELETE = withAuth(async (req: NextRequest & { user: JwtPayload }, ctx: Ctx) => {
  const { id } = await ctx.params;
  // Soft delete
  const s = await prisma.service.update({ where: { id }, data: { isActive: false } });
  return apiOk({ deleted: true, id: s.id });
}, ["SUPER_ADMIN", "ADMIN"]);
