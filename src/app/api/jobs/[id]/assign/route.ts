import { NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { withAuth, apiOk, apiError, assertCompanyScope } from "@/lib/auth/middleware";
import type { JwtPayload } from "@/lib/auth/jwt";

type Ctx = { params: Promise<{ id: string }> };

const schema = z.object({ technicianId: z.string() });

// PATCH /api/jobs/[id]/assign
export const PATCH = withAuth(async (req: NextRequest & { user: JwtPayload }, ctx: Ctx) => {
  const { id } = await ctx.params;

  const job = await prisma.job.findUnique({ where: { id } });
  if (!job) return apiError("Job not found", 404);
  if (!assertCompanyScope(req.user, job.companyId)) return apiError("Forbidden", 403);

  const body = await req.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) return apiError("technicianId required");

  const tech = await prisma.technicianProfile.findUnique({ where: { id: parsed.data.technicianId } });
  if (!tech) return apiError("Technician not found", 404);
  if (tech.companyId !== job.companyId) return apiError("Technician not in this company", 400);

  const updated = await prisma.job.update({
    where: { id },
    data: {
      technicianId: parsed.data.technicianId,
      status: "ASSIGNED",
    },
    include: {
      technician: { include: { user: { select: { name: true } } } },
    },
  });

  // Update tech availability
  await prisma.technicianProfile.update({
    where: { id: parsed.data.technicianId },
    data: { availability: "BUSY" },
  });

  await prisma.activityLog.create({
    data: {
      companyId: job.companyId,
      userId: req.user.sub,
      action: "job.assigned",
      entity: "Job",
      entityId: job.id,
      meta: { technicianId: parsed.data.technicianId, techName: tech ? updated.technician?.user.name : "Unknown", jobNumber: job.jobNumber },
    },
  });

  return apiOk(updated);
}, ["SUPER_ADMIN", "ADMIN", "DISPATCHER"]);
