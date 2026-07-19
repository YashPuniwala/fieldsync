import { NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { withAuth, apiOk, apiError } from "@/lib/auth/middleware";
import type { JwtPayload } from "@/lib/auth/jwt";

const createSchema = z.object({
  name: z.string().min(2),
  category: z.string().min(2),
  basePrice: z.number().int().positive(), // paise
  durationMins: z.number().int().positive().default(60),
  description: z.string().default(""),
});

// GET /api/services
export const GET = withAuth(async (req: NextRequest & { user: JwtPayload }) => {
  const where: Record<string, unknown> = { isActive: true };
  if (req.user.role !== "SUPER_ADMIN" && req.user.companyId) {
    where.companyId = req.user.companyId;
  }

  const services = await prisma.service.findMany({
    where: where as any,
    include: { _count: { select: { jobs: true } } },
    orderBy: { name: "asc" },
  });

  return apiOk(services);
}, ["SUPER_ADMIN", "ADMIN", "DISPATCHER", "CUSTOMER"]);

// POST /api/services
export const POST = withAuth(async (req: NextRequest & { user: JwtPayload }) => {
  const companyId = req.user.companyId;
  if (!companyId) return apiError("Company required");

  const body = await req.json();
  const parsed = createSchema.safeParse(body);
  if (!parsed.success) return apiError(parsed.error.errors[0].message);

  const service = await prisma.service.create({
    data: { ...parsed.data, companyId },
  });

  return apiOk(service);
}, ["SUPER_ADMIN", "ADMIN"]);
