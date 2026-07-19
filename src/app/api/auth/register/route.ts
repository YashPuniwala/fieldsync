import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { v4 as uuidv4 } from "uuid";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { sendVerificationEmail } from "@/lib/email";

const schema = z.object({
  email: z.string().email(),
  password: z.string().min(8, "Password must be at least 8 characters"),
  name: z.string().min(2, "Name must be at least 2 characters"),
  companyId: z.string().optional(),
  role: z.enum(["ADMIN", "CUSTOMER", "TECHNICIAN", "DISPATCHER"]).optional(),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.errors[0].message }, { status: 400 });
    }

    const { email, password, name, companyId, role = "CUSTOMER" } = parsed.data;

    // Check if user already exists
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return NextResponse.json({ error: "Email already in use" }, { status: 409 });
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const emailVerifyToken = uuidv4();

    const user = await prisma.user.create({
      data: {
        email,
        passwordHash,
        name,
        role: role as any,
        companyId: companyId ?? null,
        emailVerifyToken,
        emailVerified: false,
      },
    });

    // Create corresponding profile
    if (role === "CUSTOMER" && companyId) {
      await prisma.customerProfile.create({
        data: { userId: user.id, companyId },
      });
    } else if (role === "TECHNICIAN" && companyId) {
      await prisma.technicianProfile.create({
        data: { userId: user.id, companyId, skills: [], zone: "" },
      });
    }

    // Send verification email (logs to console in dev)
    try {
      await sendVerificationEmail(email, name, emailVerifyToken);
    } catch (emailErr) {
      console.error("Email send failed:", emailErr);
    }

    return NextResponse.json({
      data: { id: user.id, email: user.email, name: user.name, role: user.role, emailVerified: user.emailVerified },
      message: "Account created. Check your email to verify.",
    }, { status: 201 });
  } catch (err) {
    console.error("[auth/register]", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
