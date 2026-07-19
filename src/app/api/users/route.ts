import { NextRequest } from "next/server";
import { z } from "zod";
import { v4 as uuidv4 } from "uuid";
import { prisma } from "@/lib/prisma";
import { withAuth, apiOk, apiError } from "@/lib/auth/middleware";
import type { JwtPayload } from "@/lib/auth/jwt";
import { sendInviteEmail } from "@/lib/email";

const inviteSchema = z.object({
  email: z.string().email(),
  name: z.string().min(2),
  role: z.enum(["ADMIN", "DISPATCHER", "TECHNICIAN"]),
});

// GET /api/users - List users for the company
export const GET = withAuth(async (req: NextRequest & { user: JwtPayload }) => {
  const companyId = req.user.companyId;
  if (!companyId && req.user.role !== "SUPER_ADMIN") {
    return apiError("Company required", 400);
  }

  const where: Record<string, unknown> = {};
  if (req.user.role !== "SUPER_ADMIN") {
    where.companyId = companyId;
  }

  const users = await prisma.user.findMany({
    where: where as any,
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      isActive: true,
      createdAt: true,
    },
    orderBy: { createdAt: "desc" },
  });

  return apiOk(users);
}, ["SUPER_ADMIN", "ADMIN"]);

// POST /api/users - Invite/create user
export const POST = withAuth(async (req: NextRequest & { user: JwtPayload }) => {
  const companyId = req.user.companyId;
  if (!companyId && req.user.role !== "SUPER_ADMIN") {
    return apiError("Company required", 400);
  }

  const body = await req.json();
  const parsed = inviteSchema.safeParse(body);
  if (!parsed.success) {
    return apiError(parsed.error.errors[0].message);
  }

  const { email, name, role } = parsed.data;

  // Check if user already exists
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    return apiError("User with this email already exists", 400);
  }

  const inviteToken = uuidv4();
  // Create user as deactivated or pending invite verify
  const newUser = await prisma.user.create({
    data: {
      email,
      name,
      role: role as any,
      companyId: companyId ?? null,
      emailVerifyToken: inviteToken,
      emailVerified: false,
      isActive: true, // Mark active so they can register
    },
  });

  // Create profile if technician
  if (role === "TECHNICIAN" && companyId) {
    await prisma.technicianProfile.create({
      data: {
        userId: newUser.id,
        companyId,
        skills: [],
        zone: "",
      },
    });
  }

  // Get company name
  let companyName = "FieldSync AI Company";
  if (companyId) {
    const comp = await prisma.company.findUnique({ where: { id: companyId } });
    if (comp) companyName = comp.name;
  }

  // Send invite email (will log to console if SMTP not configured)
  try {
    await sendInviteEmail(email, req.user.name, companyName, inviteToken);
  } catch (emailErr) {
    console.error("Invite email failed:", emailErr);
  }

  await prisma.activityLog.create({
    data: {
      companyId,
      userId: req.user.sub,
      action: "user.invited",
      entity: "User",
      entityId: newUser.id,
      meta: { inviteeEmail: email, role },
    },
  });

  return apiOk({ id: newUser.id, email: newUser.email, name: newUser.name, role: newUser.role });
}, ["SUPER_ADMIN", "ADMIN"]);
