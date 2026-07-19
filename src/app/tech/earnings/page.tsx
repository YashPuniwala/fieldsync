"use client";

import { motion } from "framer-motion";
import { Loader2, TrendingUp, Wallet, Clock, ChevronRight } from "lucide-react";
import { Panel, Kicker } from "@/components/widgets";
import { useMe } from "@/lib/hooks/use-auth";
import { useTechnician, useTechnicianEarnings } from "@/lib/hooks/use-technicians";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api-client";
import Link from "next/link";

const inr = (paise: number) => "₹" + Math.round(paise / 100).toLocaleString("en-IN");

export default function TechEarnings() {
  const { data: me } = useMe();

  // Get tech profile for current user
  const { data: techProfile, isLoading: profileLoading } = useQuery({
    queryKey: ["tech-profile", me?.id],
    queryFn: () => api.get<any[]>(`/api/technicians?userId=${me?.id}`).then((r) => {
      return r.data.find((t: any) => t.userId === me?.id);
    }),
    enabled: !!me?.id,
  });

  const { data: earnings, isLoading } = useTechnicianEarnings(techProfile?.id ?? "");

  if (isLoading || profileLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-ink">
        <Loader2 size={24} className="animate-spin text-signal" />
      </div>
    );
  }

  const stats = [
    { label: "This Week", value: inr(earnings?.thisWeek ?? 0), icon: TrendingUp, color: "text-ok" },
    { label: "This Month", value: inr(earnings?.thisMonth ?? 0), icon: Wallet, color: "text-signal" },
    { label: "All Time", value: inr(earnings?.allTime ?? 0), icon: Clock, color: "text-warn" },
  ];

  const payouts = (earnings?.payouts ?? []) as Array<{ id: string; amount: number; status: string; createdAt: string }>;

  return (
    <div className="min-h-screen bg-ink pb-20">
      {/* Header */}
      <div className="border-b border-opsline bg-ink/90 px-4 py-5 backdrop-blur">
        <p className="font-mono text-[10px] uppercase tracking-widest text-neutral-500">My Account</p>
        <h1 className="font-display text-2xl font-bold text-neutral-100">Earnings</h1>
      </div>

      <div className="space-y-4 p-4">
        {/* Stats Grid */}
        <div className="grid grid-cols-3 gap-3">
          {stats.map((s, i) => (
            <motion.div key={s.label} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}>
              <Panel className="p-3 text-center">
                <s.icon size={20} className={`mx-auto mb-2 ${s.color}`} />
                <p className="font-display text-lg font-bold text-neutral-100">{s.value}</p>
                <p className="mt-0.5 font-mono text-[9px] uppercase tracking-widest text-neutral-500">{s.label}</p>
              </Panel>
            </motion.div>
          ))}
        </div>

        {/* Payout History */}
        <Panel className="p-4">
          <Kicker>Payout history</Kicker>
          {payouts.length === 0 ? (
            <div className="mt-6 text-center">
              <Wallet size={32} className="mx-auto text-neutral-600" />
              <p className="mt-2 text-[13px] text-neutral-500">No payouts yet</p>
              <p className="mt-1 text-[11px] text-neutral-600">Payouts are processed after job completion</p>
            </div>
          ) : (
            <div className="mt-3 divide-y divide-opsline/60">
              {payouts.map((p) => (
                <div key={p.id} className="flex items-center justify-between py-3">
                  <div>
                    <p className="text-[13px] font-semibold text-neutral-200">{inr(p.amount)}</p>
                    <p className="font-mono text-[10px] text-neutral-500">
                      {new Date(p.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                    </p>
                  </div>
                  <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                    p.status === "SETTLED" ? "bg-ok/10 text-ok" :
                    p.status === "PROCESSING" ? "bg-warn/10 text-warn" :
                    p.status === "FAILED" ? "bg-bad/10 text-bad" : "bg-neutral-700/30 text-neutral-400"
                  }`}>
                    {p.status.toLowerCase()}
                  </span>
                </div>
              ))}
            </div>
          )}
        </Panel>

        {/* CTA */}
        <Panel className="p-4">
          <p className="text-[13px] text-neutral-300">Need help with a payout?</p>
          <p className="mt-1 text-[11.5px] text-neutral-500">Contact your operations admin or reach FieldSync support.</p>
          <Link href="/customer/support" className="btn-press mt-3 flex items-center justify-between rounded-md border border-opsline bg-ink px-3 py-2.5 text-[12.5px] text-neutral-300 hover:border-signal hover:text-signal">
            Contact support <ChevronRight size={14} />
          </Link>
        </Panel>
      </div>
    </div>
  );
}
