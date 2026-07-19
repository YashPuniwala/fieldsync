import { NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { withAuth, apiOk, apiError, type JwtPayload } from "@/lib/auth/middleware";

type Ctx = { params: Promise<{ id: string }> };

export const GET = withAuth(async (req: NextRequest & { user: JwtPayload }, ctx: Ctx) => {
  const { id } = await ctx.params;
  const company = await prisma.company.findUnique({
    where: { id },
    include: {
      subscription: true,
      _count: { select: { technicians: true, jobs: true, customers: true, users: true } },
    },
  });
  if (!company) return apiError("Company not found", 404);
  return apiOk(company);
}, ["SUPER_ADMIN"]);

const updateSchema = z.object({
  name: z.string().optional(),
  city: z.string().optional(),
  plan: z.enum(["FREE", "PRO", "ENTERPRISE"]).optional(),
  isActive: z.boolean().optional(),
  razorpayStatus: z.enum(["NOT_CONNECTED", "PENDING", "CONNECTED"]).optional(),
}).partial();

export const PATCH = withAuth(async (req: NextRequest & { user: JwtPayload }, ctx: Ctx) => {
  const { id } = await ctx.params;
  const body = await req.json();
  const parsed = updateSchema.safeParse(body);
  if (!parsed.success) return apiError(parsed.error.errors[0].message);

  const company = await prisma.company.update({
    where: { id },
    data: parsed.data,
    include: { subscription: true },
  });
  return apiOk(company);
}, ["SUPER_ADMIN"]);

export const DELETE = withAuth(async (req: NextRequest & { user: JwtPayload }, ctx: Ctx) => {
  const { id } = await ctx.params;
  await prisma.company.update({ where: { id }, data: { isActive: false } });
  return apiOk({ suspended: true });
}, ["SUPER_ADMIN"]);
