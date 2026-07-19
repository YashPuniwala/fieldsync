import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { withAuth, apiOk, apiError, type JwtPayload } from "@/lib/auth/middleware";

type Ctx = { params: Promise<{ id: string }> };

// POST /api/companies/[id]/impersonate
export const POST = withAuth(async (req: NextRequest & { user: JwtPayload }, ctx: Ctx) => {
  const { id } = await ctx.params;

  const targetCompany = await prisma.company.findUnique({ where: { id } });
  if (!targetCompany) return apiError("Company not found", 404);

  // Set the impersonation cookie for 2 hours
  const res = apiOk({
    company: { id: targetCompany.id, name: targetCompany.name, slug: targetCompany.slug },
  });

  res.cookies.set("impersonate_company_id", targetCompany.id, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 60 * 60 * 2,
    path: "/",
  });

  return res;
}, ["SUPER_ADMIN"]);
