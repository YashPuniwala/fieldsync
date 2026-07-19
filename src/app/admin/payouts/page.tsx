"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
  CreditCard, TrendingUp, ArrowUpRight, CheckCircle2,
  Loader2, Unlink, Clock, DownloadCloud, Wallet
} from "lucide-react";
import { OpsShell } from "@/components/shell-ops";
import { Panel, Kicker } from "@/components/widgets";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api-client";
import { useToast } from "@/lib/toast";

const inr = (paise: number) => "₹" + Math.round(paise / 100).toLocaleString("en-IN");

type PayoutStatus = "PENDING" | "PROCESSING" | "SETTLED" | "FAILED";

interface Payout {
  id: string;
  amount: number;
  status: PayoutStatus;
  createdAt: string;
  settledAt: string | null;
  technician: { user: { name: string } };
}

export default function AdminPayouts() {
  const toast = useToast();
  const [tab, setTab] = useState<"overview" | "payouts">("overview");

  const { data: payouts, isLoading } = useQuery({
    queryKey: ["payouts"],
    queryFn: () => api.get<{ payouts: Payout[]; total: number }>("/api/payouts").then((r) => r.data),
  });

  const { data: reports } = useQuery({
    queryKey: ["reports"],
    queryFn: () => api.get<any>("/api/reports").then((r) => r.data),
  });

  const statusBadge: Record<PayoutStatus, string> = {
    PENDING: "bg-neutral-700/30 text-neutral-400",
    PROCESSING: "bg-warn/10 text-warn",
    SETTLED: "bg-ok/10 text-ok",
    FAILED: "bg-bad/10 text-bad",
  };

  const monthlyStats = reports
    ? [
        ["Customer payments collected", inr((reports.kpis?.revenueWeek ?? 0) * 100 * 4)],
        ["Technician payouts (Route)", inr(Math.round((reports.kpis?.revenueWeek ?? 0) * 100 * 4 * 0.7))],
        ["Your margin", inr(Math.round((reports.kpis?.revenueWeek ?? 0) * 100 * 4 * 0.27))],
        ["FieldSync take-rate (3%)", inr(Math.round((reports.kpis?.revenueWeek ?? 0) * 100 * 4 * 0.03))],
      ]
    : [["Customer payments collected", "—"], ["Technician payouts", "—"], ["Your margin", "—"], ["FieldSync take-rate (3%)", "—"]];

  return (
    <OpsShell role="admin" title="Payouts & Billing" crumb="Finance · Razorpay Route">
      {/* Tabs */}
      <div className="mb-4 flex gap-1.5 border-b border-opsline pb-px">
        {(["overview", "payouts"] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`btn-press flex shrink-0 items-center gap-1.5 rounded-t-md border-b-2 px-3.5 py-2.5 text-[12.5px] font-semibold capitalize transition-colors ${
              tab === t ? "border-live text-live" : "border-transparent text-neutral-500 hover:text-neutral-300"
            }`}
          >
            {t === "overview" ? <CreditCard size={13} /> : <Wallet size={13} />}
            {t}
          </button>
        ))}
      </div>

      {tab === "overview" && (
        <div className="space-y-4 max-w-3xl">
          {/* Razorpay Connection Status */}
          <Panel className="flex items-center gap-4 p-4 border-ok/40 bg-ok/5">
            <CheckCircle2 size={28} className="text-ok shrink-0" />
            <div className="flex-1">
              <p className="text-[14px] font-semibold text-neutral-100">Razorpay Route linked</p>
              <p className="font-mono text-[11px] text-neutral-400">HDFC ••4821 · settlements T+1</p>
            </div>
            <button
              onClick={() => toast("info", "Razorpay", "Opening Razorpay dashboard…")}
              className="btn-press rounded-md bg-signal px-3 py-2 text-[12px] font-semibold text-ink"
            >
              Manage account
            </button>
          </Panel>

          {/* Monthly Split */}
          <Panel className="p-4">
            <Kicker>This month · split settlements</Kicker>
            <div className="mt-3 space-y-2 text-[12.5px]">
              {monthlyStats.map(([l, v]) => (
                <div key={l} className="flex justify-between border-b border-opsline/50 pb-2 last:border-0">
                  <span className="text-neutral-400">{l}</span>
                  <span className="font-mono text-neutral-200">{v}</span>
                </div>
              ))}
            </div>
          </Panel>

          {/* Platform Fee Info */}
          <Panel className="p-4">
            <Kicker>Fee structure</Kicker>
            <div className="mt-3 space-y-3">
              {[
                { label: "Platform take-rate", val: "3%", desc: "Deducted from each customer payment" },
                { label: "Technician payout", val: "~70%", desc: "Settles directly to tech via Route" },
                { label: "Company margin", val: "~27%", desc: "After platform fee and tech payout" },
                { label: "Settlement cycle", val: "T+1", desc: "Next business day after payment capture" },
              ].map((item) => (
                <div key={item.label} className="flex items-center justify-between">
                  <div>
                    <p className="text-[13px] font-semibold text-neutral-200">{item.label}</p>
                    <p className="text-[11px] text-neutral-500">{item.desc}</p>
                  </div>
                  <span className="rounded-md bg-signal/10 px-2.5 py-1 font-mono text-[12px] font-bold text-signal">{item.val}</span>
                </div>
              ))}
            </div>
          </Panel>
        </div>
      )}

      {tab === "payouts" && (
        <Panel className="p-0 overflow-hidden">
          <div className="flex items-center justify-between border-b border-opsline px-4 py-3">
            <Kicker>Technician payouts</Kicker>
            <button
              onClick={() => toast("info", "Export", "CSV download queued")}
              className="flex items-center gap-1.5 text-[11.5px] font-semibold text-neutral-400 hover:text-neutral-200"
            >
              <DownloadCloud size={13} /> Export CSV
            </button>
          </div>

          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 size={20} className="animate-spin text-neutral-500" />
            </div>
          ) : (payouts?.payouts ?? []).length === 0 ? (
            <div className="py-12 text-center text-neutral-500">
              <Wallet size={28} className="mx-auto mb-2 text-neutral-600" />
              No payouts yet. Payouts are created when jobs are completed and paid.
            </div>
          ) : (
            <div className="divide-y divide-opsline/60">
              {(payouts?.payouts ?? []).map((p) => (
                <motion.div key={p.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex items-center justify-between px-4 py-3">
                  <div>
                    <p className="text-[13px] font-semibold text-neutral-200">{p.technician?.user.name ?? "—"}</p>
                    <p className="font-mono text-[10px] text-neutral-500">
                      {new Date(p.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}
                      {p.settledAt && ` · Settled ${new Date(p.settledAt).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}`}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-mono text-[13px] font-semibold text-neutral-200">{inr(p.amount)}</p>
                    <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${statusBadge[p.status]}`}>
                      {p.status.toLowerCase()}
                    </span>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </Panel>
      )}
    </OpsShell>
  );
}
