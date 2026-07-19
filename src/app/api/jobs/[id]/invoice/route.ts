import { NextRequest, NextResponse } from "next/server";
import { pdf } from "@react-pdf/renderer";
import { prisma } from "@/lib/prisma";
import { withAuth, assertCompanyScope } from "@/lib/auth/middleware";
import type { JwtPayload } from "@/lib/auth/jwt";
import { InvoiceDocument } from "@/lib/invoice-template";
import React from "react";

type Ctx = { params: Promise<{ id: string }> };

// GET /api/jobs/[id]/invoice
export const GET = withAuth(async (req: NextRequest & { user: JwtPayload }, ctx: Ctx) => {
  const { id } = await ctx.params;

  const job = await prisma.job.findUnique({
    where: { id },
    include: {
      customer: { include: { user: { select: { name: true, email: true } } } },
      service: true,
      company: { select: { name: true, supportPhone: true, gstin: true } },
    },
  });

  if (!job) {
    return NextResponse.json({ error: "Job not found" }, { status: 404 });
  }

  if (!assertCompanyScope(req.user, job.companyId)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const doc = React.createElement(InvoiceDocument, { job: job as any });
    const pdfStream = await pdf(doc as any).toBuffer();

    const headers = new Headers();
    headers.set("Content-Type", "application/pdf");
    headers.set("Content-Disposition", `attachment; filename=invoice_${job.jobNumber}.pdf`);

    return new NextResponse(pdfStream as any, { headers });
  } catch (err: any) {
    console.error("[GET /api/jobs/[id]/invoice] PDF Error:", err);
    return NextResponse.json({ error: "Could not generate invoice PDF" }, { status: 500 });
  }
}, ["SUPER_ADMIN", "ADMIN", "DISPATCHER", "CUSTOMER"]);
