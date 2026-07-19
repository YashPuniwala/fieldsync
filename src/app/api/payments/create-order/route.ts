import { NextRequest } from "next/server";
import Razorpay from "razorpay";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { withAuth, apiOk, apiError, assertCompanyScope } from "@/lib/auth/middleware";
import type { JwtPayload } from "@/lib/auth/jwt";

const schema = z.object({ jobId: z.string() });

// POST /api/payments/create-order
export const POST = withAuth(async (req: NextRequest & { user: JwtPayload }) => {
  const body = await req.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) return apiError("jobId required");

  const job = await prisma.job.findUnique({
    where: { id: parsed.data.jobId },
    include: { payment: true },
  });

  if (!job) return apiError("Job not found", 404);
  if (!assertCompanyScope(req.user, job.companyId)) return apiError("Forbidden", 403);
  if (job.status !== "COMPLETED") return apiError("Job must be completed before payment", 400);
  if (job.payment?.status === "COMPLETED") return apiError("Already paid", 400);

  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;

  // Stub mode when no Razorpay keys
  if (!keyId || !keySecret || keyId.startsWith("your-")) {
    return apiOk({
      orderId: `stub_order_${Date.now()}`,
      amount: job.price,
      currency: "INR",
      keyId: "stub",
      stub: true,
    });
  }

  const razorpay = new Razorpay({ key_id: keyId, key_secret: keySecret });

  const order = await razorpay.orders.create({
    amount: job.price, // already in paise
    currency: "INR",
    receipt: `receipt_${job.jobNumber}`,
    notes: { jobId: job.id, jobNumber: job.jobNumber },
  });

  // Upsert payment record
  await prisma.payment.upsert({
    where: { jobId: job.id },
    update: { razorpayOrderId: order.id, status: "PENDING" },
    create: {
      companyId: job.companyId,
      jobId: job.id,
      customerId: job.customerId,
      amountTotal: job.price,
      platformFee: Math.round(job.price * 0.03),
      companyAmount: Math.round(job.price * 0.97),
      razorpayOrderId: order.id,
      status: "PENDING",
    },
  });

  return apiOk({ orderId: order.id, amount: job.price, currency: "INR", keyId });
}, ["SUPER_ADMIN", "ADMIN", "CUSTOMER"]);
