import { NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { withAuth, apiOk, apiError } from "@/lib/auth/middleware";
import type { JwtPayload } from "@/lib/auth/jwt";

const createSchema = z.object({
  customerId: z.string(),
  serviceId: z.string().optional(),
  address: z.string().min(5),
  phone: z.string().min(8),
  description: z.string().optional(),
  scheduledAt: z.string().datetime(),
  price: z.number().int().positive(), // in paise
});

// GET /api/jobs — list with pagination + filters
export const GET = withAuth(async (req: NextRequest & { user: JwtPayload }) => {
  const { searchParams } = req.nextUrl;
  const page = Math.max(1, Number(searchParams.get("page") ?? 1));
  const limit = Math.min(100, Number(searchParams.get("limit") ?? 20));
  const status = searchParams.get("status");
  const technicianId = searchParams.get("technicianId");
  const customerId = searchParams.get("customerId");
  const search = searchParams.get("search");

  const where: Record<string, unknown> = {};

  // Scope by company (except SUPER_ADMIN)
  if (req.user.role !== "SUPER_ADMIN") {
    where.companyId = req.user.companyId;
  }

  // CUSTOMER can only see their own jobs
  if (req.user.role === "CUSTOMER") {
    const profile = await prisma.customerProfile.findFirst({ where: { userId: req.user.sub } });
    if (profile) where.customerId = profile.id;
  }

  // TECHNICIAN can only see their own jobs
  if (req.user.role === "TECHNICIAN") {
    const profile = await prisma.technicianProfile.findFirst({ where: { userId: req.user.sub } });
    if (profile) where.technicianId = profile.id;
  }

  if (status) where.status = status;
  if (technicianId && req.user.role !== "TECHNICIAN") where.technicianId = technicianId;
  if (customerId && req.user.role !== "CUSTOMER") where.customerId = customerId;
  if (search) {
    (where as any).OR = [
      { jobNumber: { contains: search, mode: "insensitive" } },
      { address: { contains: search, mode: "insensitive" } },
      { description: { contains: search, mode: "insensitive" } },
    ];
  }

  const [jobs, total] = await Promise.all([
    prisma.job.findMany({
      where: where as any,
      include: {
        customer: { include: { user: { select: { name: true, email: true } } } },
        technician: { include: { user: { select: { name: true } } } },
        service: { select: { name: true, category: true } },
        payment: { select: { status: true, amountTotal: true } },
      },
      orderBy: { scheduledAt: "desc" },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.job.count({ where: where as any }),
  ]);

  return apiOk({ jobs, total, pages: Math.ceil(total / limit) });
}, ["SUPER_ADMIN", "ADMIN", "DISPATCHER", "TECHNICIAN", "CUSTOMER"]);

// POST /api/jobs — create new job
export const POST = withAuth(async (req: NextRequest & { user: JwtPayload }) => {
  try {
    const body = await req.json();
    const parsed = createSchema.safeParse(body);
    if (!parsed.success) {
      return apiError(parsed.error.errors[0].message);
    }

    const companyId = req.user.companyId;
    if (!companyId) return apiError("Company required", 400);

    // Generate job number
    const count = await prisma.job.count({ where: { companyId } });
    const jobNumber = `FS-${String(count + 2000).padStart(4, "0")}`;

    const job = await prisma.job.create({
      data: {
        ...parsed.data,
        jobNumber,
        companyId,
        scheduledAt: new Date(parsed.data.scheduledAt),
        status: "REQUESTED",
      },
      include: {
        customer: { include: { user: { select: { name: true, email: true } } } },
        service: { select: { name: true, category: true } },
      },
    });

    // Log activity
    await prisma.activityLog.create({
      data: {
        companyId,
        userId: req.user.sub,
        action: "job.created",
        entity: "Job",
        entityId: job.id,
        meta: { jobNumber, service: job.service?.name },
      },
    });

    return apiOk(job);
  } catch (err) {
    console.error("[POST /api/jobs]", err);
    return apiError("Internal server error", 500);
  }
}, ["SUPER_ADMIN", "ADMIN", "DISPATCHER", "CUSTOMER"]);
