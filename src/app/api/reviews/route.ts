import { NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { withAuth, apiOk, apiError } from "@/lib/auth/middleware";
import type { JwtPayload } from "@/lib/auth/jwt";

const createSchema = z.object({
  jobId: z.string(),
  rating: z.number().int().min(1).max(5),
  text: z.string().default(""),
});

// GET /api/reviews - Get reviews for company or technician
export const GET = withAuth(async (req: NextRequest & { user: JwtPayload }) => {
  const { searchParams } = req.nextUrl;
  const technicianId = searchParams.get("technicianId");

  const where: Record<string, unknown> = {};

  if (req.user.role !== "SUPER_ADMIN" && req.user.companyId) {
    where.companyId = req.user.companyId;
  }

  if (technicianId) {
    where.technicianId = technicianId;
  }

  const reviews = await prisma.review.findMany({
    where: where as any,
    include: {
      customer: { include: { user: { select: { name: true } } } },
      technician: { include: { user: { select: { name: true } } } },
      job: { select: { jobNumber: true, id: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return apiOk(reviews);
}, ["SUPER_ADMIN", "ADMIN", "DISPATCHER", "TECHNICIAN", "CUSTOMER"]);

// POST /api/reviews - Create review
export const POST = withAuth(async (req: NextRequest & { user: JwtPayload }) => {
  const body = await req.json();
  const parsed = createSchema.safeParse(body);
  if (!parsed.success) return apiError(parsed.error.errors[0].message);

  const { jobId, rating, text } = parsed.data;

  const job = await prisma.job.findUnique({
    where: { id: jobId },
    include: { customer: true, technician: true },
  });

  if (!job) return apiError("Job not found", 404);

  // Check if job is paid/completed
  if (job.status !== "PAID" && job.status !== "COMPLETED") {
    return apiError("Cannot review an incomplete/unpaid job", 400);
  }

  // Ensure user is the customer who booked the job
  const customerProfile = await prisma.customerProfile.findFirst({ where: { userId: req.user.sub } });
  if (!customerProfile || job.customerId !== customerProfile.id) {
    return apiError("Only the customer of this job can submit a review", 403);
  }

  if (!job.technicianId) {
    return apiError("No technician was assigned to this job", 400);
  }

  // Check if review already exists
  const existing = await prisma.review.findUnique({ where: { jobId } });
  if (existing) return apiError("Review already submitted for this job", 400);

  const review = await prisma.review.create({
    data: {
      companyId: job.companyId,
      jobId,
      customerId: job.customerId,
      technicianId: job.technicianId,
      rating,
      text,
    },
  });

  // Re-calculate technician average rating
  const techReviews = await prisma.review.aggregate({
    _avg: { rating: true },
    where: { technicianId: job.technicianId },
  });

  await prisma.technicianProfile.update({
    where: { id: job.technicianId },
    data: { rating: techReviews._avg.rating ?? 5.0 },
  });

  await prisma.activityLog.create({
    data: {
      companyId: job.companyId,
      userId: req.user.sub,
      action: "review.created",
      entity: "Review",
      entityId: review.id,
      meta: { jobId, rating, technicianId: job.technicianId },
    },
  });

  return apiOk(review);
}, ["CUSTOMER"]);
