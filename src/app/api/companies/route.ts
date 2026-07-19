import { NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { withAuth, apiOk, apiError } from "@/lib/auth/middleware";
import type { JwtPayload } from "@/lib/auth/jwt";

// GET /api/companies
export const GET = withAuth(async (req: NextRequest & { user: JwtPayload }) => {
  const { searchParams } = req.nextUrl;
  const page = Math.max(1, Number(searchParams.get("page") ?? 1));
  const limit = Math.min(100, Number(searchParams.get("limit") ?? 20));

  const [companies, total] = await Promise.all([
    prisma.company.findMany({
      include: {
        _count: { select: { technicians: true, jobs: true, users: true } },
        subscription: true,
      },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.company.count(),
  ]);

  return apiOk({ companies, total, pages: Math.ceil(total / limit) });
}, ["SUPER_ADMIN"]);

const createSchema = z.object({
  name: z.string().min(2),
  slug: z.string().min(2).regex(/^[a-z0-9-]+$/),
  city: z.string().optional(),
  plan: z.enum(["FREE", "PRO", "ENTERPRISE"]).optional(),
});

// POST /api/companies
export const POST = withAuth(async (req: NextRequest & { user: JwtPayload }) => {
  const body = await req.json();
  const parsed = createSchema.safeParse(body);
  if (!parsed.success) return apiError(parsed.error.errors[0].message);

  const existing = await prisma.company.findUnique({ where: { slug: parsed.data.slug } });
  if (existing) return apiError("Slug already in use", 409);

  const company = await prisma.company.create({
    data: {
      ...parsed.data,
      subscription: {
        create: { plan: parsed.data.plan ?? "FREE" },
      },
    },
    include: { subscription: true },
  });

  return apiOk(company);
}, ["SUPER_ADMIN"]);
