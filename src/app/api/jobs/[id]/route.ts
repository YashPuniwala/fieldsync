import { NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { withAuth, apiOk, apiError, assertCompanyScope } from "@/lib/auth/middleware";
import type { JwtPayload } from "@/lib/auth/jwt";

type Ctx = { params: Promise<{ id: string }> };

// Valid status transitions
const STATUS_TRANSITIONS: Record<string, string[]> = {
  REQUESTED: ["CONFIRMED", "CANCELLED"],
  CONFIRMED: ["ASSIGNED", "CANCELLED"],
  ASSIGNED: ["ENROUTE", "CANCELLED"],
  ENROUTE: ["INPROGRESS", "CANCELLED"],
  INPROGRESS: ["COMPLETED"],
  COMPLETED: ["PAID"],
  PAID: [],
  CANCELLED: [],
};

const updateSchema = z.object({
  status: z.enum(["REQUESTED", "CONFIRMED", "ASSIGNED", "ENROUTE", "INPROGRESS", "COMPLETED", "PAID", "CANCELLED"]).optional(),
  address: z.string().optional(),
  description: z.string().optional(),
  price: z.number().int().positive().optional(),
  scheduledAt: z.string().datetime().optional(),
  phone: z.string().optional(),
}).partial();

// GET /api/jobs/[id]
export const GET = withAuth(async (req: NextRequest & { user: JwtPayload }, ctx: Ctx) => {
  const { id } = await ctx.params;

  const job = await prisma.job.findUnique({
    where: { id },
    include: {
      customer: { include: { user: { select: { id: true, name: true, email: true } } } },
      technician: { include: { user: { select: { id: true, name: true, email: true } } } },
      service: true,
      payment: true,
      review: true,
    },
  });

  if (!job) return apiError("Job not found", 404);
  if (!assertCompanyScope(req.user, job.companyId)) return apiError("Forbidden", 403);

  return apiOk(job);
}, ["SUPER_ADMIN", "ADMIN", "DISPATCHER", "TECHNICIAN", "CUSTOMER"]);

// PATCH /api/jobs/[id]
export const PATCH = withAuth(async (req: NextRequest & { user: JwtPayload }, ctx: Ctx) => {
  const { id } = await ctx.params;

  const job = await prisma.job.findUnique({ where: { id } });
  if (!job) return apiError("Job not found", 404);
  if (!assertCompanyScope(req.user, job.companyId)) return apiError("Forbidden", 403);

  const body = await req.json();
  const parsed = updateSchema.safeParse(body);
  if (!parsed.success) return apiError(parsed.error.errors[0].message);

  const data = parsed.data;

  // Validate status transition
  if (data.status && data.status !== job.status) {
    const allowed = STATUS_TRANSITIONS[job.status] ?? [];
    if (!allowed.includes(data.status)) {
      return apiError(`Cannot transition from ${job.status} to ${data.status}`, 400);
    }
  }

  const updated = await prisma.job.update({
    where: { id },
    data: {
      ...data,
      ...(data.scheduledAt ? { scheduledAt: new Date(data.scheduledAt) } : {}),
    },
    include: {
      customer: { include: { user: { select: { name: true, email: true } } } },
      technician: { include: { user: { select: { name: true } } } },
      service: { select: { name: true, category: true } },
    },
  });

  // Log activity if status changed
  if (data.status) {
    await prisma.activityLog.create({
      data: {
        companyId: job.companyId,
        userId: req.user.sub,
        action: "job.status_changed",
        entity: "Job",
        entityId: job.id,
        meta: { from: job.status, to: data.status, jobNumber: job.jobNumber },
      },
    });
  }

  return apiOk(updated);
}, ["SUPER_ADMIN", "ADMIN", "DISPATCHER", "TECHNICIAN"]);

// DELETE /api/jobs/[id]
export const DELETE = withAuth(async (req: NextRequest & { user: JwtPayload }, ctx: Ctx) => {
  const { id } = await ctx.params;
  const job = await prisma.job.findUnique({ where: { id } });
  if (!job) return apiError("Job not found", 404);
  if (!assertCompanyScope(req.user, job.companyId)) return apiError("Forbidden", 403);

  if (["COMPLETED", "PAID"].includes(job.status)) {
    return apiError("Cannot delete a completed or paid job", 400);
  }

  await prisma.job.delete({ where: { id } });
  return apiOk({ deleted: true });
}, ["SUPER_ADMIN", "ADMIN"]);
