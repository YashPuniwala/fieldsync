import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { withAuth, apiOk } from "@/lib/auth/middleware";
import type { JwtPayload } from "@/lib/auth/jwt";

// GET /api/customers
export const GET = withAuth(async (req: NextRequest & { user: JwtPayload }) => {
  const { searchParams } = req.nextUrl;
  const page = Math.max(1, Number(searchParams.get("page") ?? 1));
  const limit = Math.min(100, Number(searchParams.get("limit") ?? 20));
  const search = searchParams.get("search");

  const where: Record<string, unknown> = {};

  if (req.user.role !== "SUPER_ADMIN" && req.user.companyId) {
    where.companyId = req.user.companyId;
  }

  if (search) {
    (where as any).user = {
      OR: [
        { name: { contains: search, mode: "insensitive" } },
        { email: { contains: search, mode: "insensitive" } },
      ],
    };
  }

  const [customers, total] = await Promise.all([
    prisma.customerProfile.findMany({
      where: where as any,
      include: {
        user: { select: { id: true, name: true, email: true } },
        _count: { select: { jobs: true } },
      },
      orderBy: { ltv: "desc" },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.customerProfile.count({ where: where as any }),
  ]);

  return apiOk({ customers, total, pages: Math.ceil(total / limit) });
}, ["SUPER_ADMIN", "ADMIN", "DISPATCHER"]);
