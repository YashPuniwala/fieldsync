import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { withAuth, apiOk, apiError } from "@/lib/auth/middleware";
import type { JwtPayload } from "@/lib/auth/jwt";

type Ctx = { params: Promise<{ id: string }> };

// GET /api/reviews/[id]
export const GET = withAuth(async (req: NextRequest & { user: JwtPayload }, ctx: Ctx) => {
  const { id } = await ctx.params;
  const review = await prisma.review.findUnique({
    where: { id },
    include: {
      customer: { include: { user: { select: { name: true } } } },
      technician: { include: { user: { select: { name: true } } } },
    },
  });

  if (!review) return apiError("Review not found", 404);

  if (req.user.role !== "SUPER_ADMIN" && review.companyId !== req.user.companyId) {
    return apiError("Forbidden", 403);
  }

  return apiOk(review);
}, ["SUPER_ADMIN", "ADMIN", "DISPATCHER", "TECHNICIAN", "CUSTOMER"]);

// DELETE /api/reviews/[id]
export const DELETE = withAuth(async (req: NextRequest & { user: JwtPayload }, ctx: Ctx) => {
  const { id } = await ctx.params;
  const review = await prisma.review.findUnique({ where: { id } });
  if (!review) return apiError("Review not found", 404);

  // Admin or the owner customer can delete
  const isOwner = req.user.role === "CUSTOMER" &&
    (await prisma.customerProfile.findFirst({ where: { userId: req.user.sub } }))?.id === review.customerId;

  const isAdmin = ["SUPER_ADMIN", "ADMIN"].includes(req.user.role) &&
    (req.user.role === "SUPER_ADMIN" || review.companyId === req.user.companyId);

  if (!isOwner && !isAdmin) {
    return apiError("Forbidden", 403);
  }

  await prisma.review.delete({ where: { id } });

  // Re-calculate rating
  const techReviews = await prisma.review.aggregate({
    _avg: { rating: true },
    where: { technicianId: review.technicianId },
  });

  await prisma.technicianProfile.update({
    where: { id: review.technicianId },
    data: { rating: techReviews._avg.rating ?? 5.0 },
  });

  return apiOk({ deleted: true });
}, ["SUPER_ADMIN", "ADMIN", "CUSTOMER"]);
