import { NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { withAuth, apiOk, apiError, assertCompanyScope } from "@/lib/auth/middleware";
import type { JwtPayload } from "@/lib/auth/jwt";

type Ctx = { params: Promise<{ id: string }> };

const schema = z.object({
  completionNotes: z.string().optional(),
  signatureUrl: z.string().url().optional(),
  photos: z.array(z.string().url()).optional(),
});

// POST /api/jobs/[id]/complete
export const POST = withAuth(async (req: NextRequest & { user: JwtPayload }, ctx: Ctx) => {
  const { id } = await ctx.params;

  const job = await prisma.job.findUnique({ where: { id } });
  if (!job) return apiError("Job not found", 404);
  if (!assertCompanyScope(req.user, job.companyId)) return apiError("Forbidden", 403);

  if (job.status !== "INPROGRESS") {
    return apiError(`Job must be INPROGRESS to complete (currently ${job.status})`, 400);
  }

  const body = await req.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) return apiError(parsed.error.errors[0].message);

  const updated = await prisma.job.update({
    where: { id },
    data: {
      status: "COMPLETED",
      completionNotes: parsed.data.completionNotes,
      signatureUrl: parsed.data.signatureUrl,
      photos: parsed.data.photos ?? [],
    },
  });

  // Mark technician available again
  if (job.technicianId) {
    await prisma.technicianProfile.update({
      where: { id: job.technicianId },
      data: { availability: "AVAILABLE", jobsMonth: { increment: 1 } },
    });
  }

  // Create payment record
  await prisma.payment.create({
    data: {
      companyId: job.companyId,
      jobId: job.id,
      customerId: job.customerId,
      amountTotal: job.price,
      platformFee: Math.round(job.price * 0.03), // 3%
      companyAmount: Math.round(job.price * 0.97),
      status: "PENDING",
    },
  });

  await prisma.activityLog.create({
    data: {
      companyId: job.companyId,
      userId: req.user.sub,
      action: "job.completed",
      entity: "Job",
      entityId: job.id,
      meta: { jobNumber: job.jobNumber, hasSignature: !!parsed.data.signatureUrl, photoCount: parsed.data.photos?.length ?? 0 },
    },
  });

  // Create notification for customer
  await prisma.notification.create({
    data: {
      companyId: job.companyId,
      userId: req.user.sub,
      title: "Job Completed",
      message: `Job ${job.jobNumber} has been completed. Tap to pay and download your invoice.`,
      type: "ok",
      link: `/customer/jobs/${job.id}/pay`,
    },
  });

  return apiOk(updated);
}, ["SUPER_ADMIN", "ADMIN", "DISPATCHER", "TECHNICIAN"]);
