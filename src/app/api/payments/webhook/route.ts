import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

// POST /api/payments/webhook
// Razorpay sends events here (payment.captured, payout.processed, etc.)
export async function POST(req: NextRequest) {
  const body = await req.text();
  const signature = req.headers.get("x-razorpay-signature");
  const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;

  // Verify webhook signature
  if (webhookSecret && signature) {
    const expectedSig = crypto
      .createHmac("sha256", webhookSecret)
      .update(body)
      .digest("hex");

    if (expectedSig !== signature) {
      console.warn("[webhook] Invalid signature");
      return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
    }
  }

  try {
    const event = JSON.parse(body) as {
      event: string;
      payload: {
        payment?: { entity: { id: string; order_id: string; amount: number; notes: { jobId?: string } } };
        payout?: { entity: { id: string; amount: number; status: string; fund_account?: { id: string } } };
      };
    };

    console.log("[webhook] Event:", event.event);

    switch (event.event) {
      case "payment.captured": {
        const payment = event.payload.payment?.entity;
        if (!payment) break;
        const jobId = payment.notes?.jobId;
        if (!jobId) break;

        await prisma.payment.updateMany({
          where: { razorpayOrderId: payment.order_id },
          data: {
            razorpayPaymentId: payment.id,
            status: "COMPLETED",
            paidAt: new Date(),
          },
        });

        await prisma.job.update({ where: { id: jobId }, data: { status: "PAID" } });
        break;
      }

      case "payout.processed": {
        const payout = event.payload.payout?.entity;
        if (!payout) break;

        await prisma.payout.updateMany({
          where: { razorpayPayoutId: payout.id },
          data: { status: "SETTLED", settledAt: new Date() },
        });
        break;
      }

      case "payout.failed": {
        const payout = event.payload.payout?.entity;
        if (!payout) break;

        await prisma.payout.updateMany({
          where: { razorpayPayoutId: payout.id },
          data: { status: "FAILED" },
        });
        break;
      }

      default:
        console.log("[webhook] Unhandled event:", event.event);
    }

    return NextResponse.json({ received: true });
  } catch (err) {
    console.error("[webhook] Error:", err);
    return NextResponse.json({ error: "Webhook processing failed" }, { status: 500 });
  }
}
