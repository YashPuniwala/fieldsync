import { NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { withAuth, apiOk, apiError } from "@/lib/auth/middleware";
import type { JwtPayload } from "@/lib/auth/jwt";

type Ctx = { params: Promise<{ id: string }> };

const updateSchema = z.object({
  role: z.enum(["ADMIN", "DISPATCHER", "TECHNICIAN", "CUSTOMER"]).optional(),
  isActive: z.boolean().optional(),
  name: z.string().optional(),
}).partial();

// GET /api/users/[id]
export const GET = withAuth(async (req: NextRequest & { user: JwtPayload }, ctx: Ctx) => {
  const { id } = await ctx.params;
  const user = await prisma.user.findUnique({
    where: { id },
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      companyId: true,
      isActive: true,
      createdAt: true,
    },
  });

  if (!user) return apiError("User not found", 404);

  // Enforce company scope
  if (req.user.role !== "SUPER_ADMIN" && user.companyId !== req.user.companyId) {
    return apiError("Forbidden", 403);
  }

  return apiOk(user);
}, ["SUPER_ADMIN", "ADMIN"]);

// PATCH /api/users/[id]
export const PATCH = withAuth(async (req: NextRequest & { user: JwtPayload }, ctx: Ctx) => {
  const { id } = await ctx.params;

  const targetUser = await prisma.user.findUnique({ where: { id } });
  if (!targetUser) return apiError("User not found", 404);

  // Enforce company scope
  if (req.user.role !== "SUPER_ADMIN" && targetUser.companyId !== req.user.companyId) {
    return apiError("Forbidden", 403);
  }

  const body = await req.json();
  const parsed = updateSchema.safeParse(body);
  if (!parsed.success) return apiError(parsed.error.errors[0].message);

  const { role, isActive, name } = parsed.data;

  // Prevent self-deactivation or self-role change
  if (id === req.user.sub && (isActive === false || role)) {
    return apiError("You cannot deactivate yourself or modify your own role", 400);
  }

  const updatedUser = await prisma.user.update({
    where: { id },
    data: {
      ...(role ? { role: role as any } : {}),
      ...(isActive !== undefined ? { isActive } : {}),
      ...(name ? { name } : {}),
    },
  });

  // Log activity
  await prisma.activityLog.create({
    data: {
      companyId: req.user.companyId,
      userId: req.user.sub,
      action: "user.updated",
      entity: "User",
      entityId: id,
      meta: { roleChanged: !!role, statusChanged: isActive !== undefined },
    },
  });

  return apiOk({
    id: updatedUser.id,
    email: updatedUser.email,
    name: updatedUser.name,
    role: updatedUser.role,
    isActive: updatedUser.isActive,
  });
}, ["SUPER_ADMIN", "ADMIN"]);
