import { NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { withAuth, apiOk, apiError } from "@/lib/auth/middleware";
import type { JwtPayload } from "@/lib/auth/jwt";

type Ctx = { params: Promise<{ id: string }> };

export const GET = withAuth(async (req: NextRequest & { user: JwtPayload }, ctx: Ctx) => {
  const { id } = await ctx.params;
  const c = await prisma.customerProfile.findUnique({
    where: { id },
    include: {
      user: { select: { id: true, name: true, email: true, createdAt: true } },
      jobs: {
        include: {
          service: { select: { name: true, category: true } },
        },
        orderBy: { createdAt: "desc" },
        take: 20,
      },
      _count: { select: { jobs: true } },
    },
  });
  if (!c) return apiError("Customer not found", 404);
  return apiOk(c);
}, ["SUPER_ADMIN", "ADMIN", "DISPATCHER", "CUSTOMER"]);

const schema = z.object({ address: z.string().optional() }).partial();

export const PATCH = withAuth(async (req: NextRequest & { user: JwtPayload }, ctx: Ctx) => {
  const { id } = await ctx.params;
  const body = await req.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) return apiError(parsed.error.errors[0].message);

  const c = await prisma.customerProfile.update({
    where: { id },
    data: parsed.data,
    include: { user: { select: { id: true, name: true, email: true } } },
  });
  return apiOk(c);
}, ["SUPER_ADMIN", "ADMIN", "CUSTOMER"]);
