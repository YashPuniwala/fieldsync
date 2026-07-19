import { NextRequest } from "next/server";
import crypto from "crypto";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { withAuth, apiOk, apiError } from "@/lib/auth/middleware";
import type { JwtPayload } from "@/lib/auth/jwt";

const schema = z.object({
  jobId: z.string(),
  razorpayOrderId: z.string(),
  razorpayPaymentId: z.string(),
  razorpaySignature: z.string(),
});

// POST /api/payments/verify
export const POST = withAuth(async (req: NextRequest & { user: JwtPayload }) => {
  const body = await req.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) return apiError(parsed.error.errors[0].message);

  const { jobId, razorpayOrderId, razorpayPaymentId, razorpaySignature } = parsed.data;

  const keySecret = process.env.RAZORPAY_KEY_SECRET;

  // Skip verification in stub mode
  if (!keySecret || keySecret.startsWith("your-")) {
    await prisma.payment.upsert({
      where: { jobId },
      update: { razorpayPaymentId, status: "COMPLETED", paidAt: new Date() },
      create: {
        companyId: req.user.companyId ?? "",
        jobId,
        customerId: "",
        amountTotal: 0,
        razorpayOrderId,
        razorpayPaymentId,
        status: "COMPLETED",
        paidAt: new Date(),
      },
    });
    await prisma.job.update({ where: { id: jobId }, data: { status: "PAID" } });
    return apiOk({ verified: true, stub: true });
  }

  // Verify Razorpay signature
  const expectedSig = crypto
    .createHmac("sha256", keySecret)
    .update(`${razorpayOrderId}|${razorpayPaymentId}`)
    .digest("hex");

  if (expectedSig !== razorpaySignature) {
    return apiError("Payment signature verification failed", 400);
  }

  const payment = await prisma.payment.update({
    where: { jobId },
    data: {
      razorpayPaymentId,
      razorpaySignature,
      status: "COMPLETED",
      paidAt: new Date(),
    },
  });

  // Update job status
  await prisma.job.update({ where: { id: jobId }, data: { status: "PAID" } });

  // Update customer LTV
  await prisma.customerProfile.update({
    where: { id: payment.customerId },
    data: { ltv: { increment: payment.amountTotal } },
  });

  await prisma.activityLog.create({
    data: {
      companyId: payment.companyId,
      userId: req.user.sub,
      action: "payment.completed",
      entity: "Payment",
      entityId: payment.id,
      meta: { amount: payment.amountTotal, jobId },
    },
  });

  return apiOk({ verified: true, paymentId: payment.id });
}, ["SUPER_ADMIN", "ADMIN", "CUSTOMER"]);
