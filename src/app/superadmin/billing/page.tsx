"use client";

import { motion } from "framer-motion";
import { useQuery } from "@tanstack/react-query";
import { Building2, TrendingUp, CreditCard, Users, Loader2, ArrowUpRight } from "lucide-react";
import { OpsShell } from "@/components/shell-ops";
import { Panel, Kicker } from "@/components/widgets";
import { api } from "@/lib/api-client";

const inr = (paise: number) => "₹" + Math.round(paise / 100).toLocaleString("en-IN");

export default function SuperadminBilling() {
  const { data, isLoading } = useQuery({
    queryKey: ["platform-billing"],
    queryFn: () => api.get<any>("/api/companies").then((r) => r.data),
  });

  const companies = data?.companies ?? [];
  console.log(companies)

  const planStats = ["FREE", "PRO", "ENTERPRISE"].map((plan) => ({
    plan,
    count: companies.filter((c: any) => c.plan === plan).length,
    revenue: companies
      .filter((c: any) => c.plan === plan)
      .reduce((sum: number, c: any) => sum + (c.subscription?.priceMonthly ?? 0), 0),
  }));

  const mrr = companies.reduce((sum: number, c: any) => sum + (c.subscription?.priceMonthly ?? 0), 0);

  const kpis = [
    { label: "MRR", value: inr(mrr), sub: "Monthly recurring revenue", icon: TrendingUp, color: "text-ok" },
    { label: "Active Companies", value: companies.filter((c: any) => c.isActive).length, sub: "Paying tenants", icon: Building2, color: "text-signal" },
    { label: "ARR (est.)", value: inr(mrr * 12), sub: "Annualised run rate", icon: CreditCard, color: "text-warn" },
    { label: "Total Users", value: companies.reduce((s: number, c: any) => s + (c._count?.users ?? 0), 0), sub: "Across all companies", icon: Users, color: "text-live" },
  ];

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-ink">
        <Loader2 size={24} className="animate-spin text-signal" />
      </div>
    );
  }

  return (
    <OpsShell role="superadmin" title="Platform Billing" crumb="Super Admin · Revenue">
      <div className="space-y-4">
        {/* KPIs */}
        <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
          {kpis.map((k, i) => (
            <motion.div key={k.label} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }}>
              <Panel className="p-4">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="font-mono text-[9.5px] uppercase tracking-[0.2em] text-neutral-500">{k.label}</p>
                    <p className="mt-1.5 font-display text-[26px] font-bold leading-none text-neutral-50">{k.value}</p>
                    <p className="mt-1.5 text-[11px] text-neutral-500">{k.sub}</p>
                  </div>
                  <k.icon size={20} className={k.color} />
                </div>
              </Panel>
            </motion.div>
          ))}
        </div>

        {/* Plan Breakdown */}
        <Panel className="p-4">
          <Kicker>Revenue by plan</Kicker>
          <div className="mt-3 grid gap-3 sm:grid-cols-3">
            {planStats.map((p) => (
              <div key={p.plan} className="rounded-lg border border-opsline bg-ops p-4">
                <p className="font-mono text-[9px] uppercase tracking-widest text-neutral-500">{p.plan}</p>
                <p className="mt-2 font-display text-[22px] font-bold text-neutral-100">{p.count}</p>
                <p className="mt-0.5 text-[12px] text-neutral-400">companies</p>
                <p className="mt-2 font-mono text-[12px] text-signal">{inr(p.revenue)}/mo</p>
              </div>
            ))}
          </div>
        </Panel>

        {/* Company list with billing */}
        <Panel className="p-0 overflow-hidden">
          <div className="border-b border-opsline px-4 py-3">
            <Kicker>All tenants</Kicker>
          </div>
          <div className="divide-y divide-opsline/60">
            {companies.map((c: any) => (
              <div key={c.id} className="flex items-center justify-between px-4 py-3">
                <div>
                  <p className="text-[13px] font-semibold text-neutral-200">{c.name}</p>
                  <p className="font-mono text-[10px] text-neutral-500">{c.city} · {c._count?.users ?? 0} users · {c._count?.jobs ?? 0} jobs</p>
                </div>
                <div className="text-right">
                  <p className="font-mono text-[12px] text-neutral-200">{inr(c.subscription?.priceMonthly ?? 0)}/mo</p>
                  <span className="rounded-full bg-signal/10 px-2 py-0.5 font-mono text-[9px] font-semibold text-signal">{c.plan}</span>
                </div>
              </div>
            ))}
          </div>
        </Panel>
      </div>
    </OpsShell>
  );
}
