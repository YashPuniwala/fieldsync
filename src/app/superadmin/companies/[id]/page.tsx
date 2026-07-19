"use client";

import { useQuery } from "@tanstack/react-query";
import { useParams, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  Building2, Users, Briefcase, CreditCard, ShieldAlert, ArrowLeft,
  CheckCircle2, AlertCircle, Loader2, ExternalLink
} from "lucide-react";
import { OpsShell } from "@/components/shell-ops";
import { Panel, Kicker } from "@/components/widgets";
import { api } from "@/lib/api-client";
import { useToast } from "@/lib/toast";

const inr = (paise: number) => "₹" + Math.round(paise / 100).toLocaleString("en-IN");

export default function TenantDetail() {
  const { id } = useParams() as { id: string };
  const router = useRouter();
  const toast = useToast();

  const { data: company, isLoading } = useQuery({
    queryKey: ["companies", id],
    queryFn: () => api.get<any>(`/api/companies/${id}`).then((r) => r.data),
    enabled: !!id,
  });

  const handleImpersonate = async () => {
    try {
      await api.post(`/api/companies/${id}/impersonate`, {});
      toast("ok", "Impersonation active", `Now viewing as ${company?.name}`);
      router.push("/admin/dashboard");
    } catch {
      toast("bad", "Failed", "Impersonation not available");
    }
  };

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-ink">
        <Loader2 size={24} className="animate-spin text-signal" />
      </div>
    );
  }

  if (!company) return null;

  const metrics = [
    { label: "Technicians", value: company._count?.technicians ?? 0, icon: Users, color: "text-live" },
    { label: "Total Jobs", value: company._count?.jobs ?? 0, icon: Briefcase, color: "text-signal" },
    { label: "Customers", value: company._count?.customers ?? 0, icon: Users, color: "text-ok" },
    { label: "Team Members", value: company._count?.users ?? 0, icon: Users, color: "text-warn" },
  ];

  return (
    <OpsShell role="superadmin" title={company.name} crumb={`Super Admin · Tenants · ${company.city}`}>
      <div className="mb-4 flex items-center gap-3">
        <button
          onClick={() => router.push("/superadmin/companies")}
          className="flex items-center gap-1.5 text-[12.5px] text-neutral-500 hover:text-neutral-300"
        >
          <ArrowLeft size={14} /> All companies
        </button>
      </div>

      <div className="max-w-4xl space-y-4">
        {/* Company Profile */}
        <Panel className="p-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="grid h-14 w-14 place-items-center rounded-lg border border-opsline bg-ops font-display text-[18px] font-bold text-signal">
                {company.name.slice(0, 2).toUpperCase()}
              </div>
              <div>
                <h2 className="font-display text-[18px] font-bold text-neutral-100">{company.name}</h2>
                <p className="font-mono text-[11px] text-neutral-500">{company.city} · {company.slug}</p>
                <div className="mt-1 flex items-center gap-2">
                  <span className="rounded-full bg-signal/10 px-2 py-0.5 font-mono text-[10px] font-semibold text-signal">{company.plan}</span>
                  <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${company.isActive ? "bg-ok/10 text-ok" : "bg-bad/10 text-bad"}`}>
                    {company.isActive ? "Active" : "Suspended"}
                  </span>
                </div>
              </div>
            </div>
            <div className="flex gap-2">
              <button
                onClick={handleImpersonate}
                className="btn-press flex items-center gap-1.5 rounded-md border border-warn/30 bg-warn/5 px-3 py-2 text-[12px] font-semibold text-warn hover:bg-warn/10"
              >
                <ShieldAlert size={13} /> Impersonate
              </button>
              <button
                onClick={() => toast("info", "Opening...", `Viewing ${company.name} dashboard`)}
                className="btn-press flex items-center gap-1.5 rounded-md bg-signal px-3 py-2 text-[12px] font-semibold text-ink"
              >
                <ExternalLink size={13} /> View portal
              </button>
            </div>
          </div>
        </Panel>

        {/* Metrics */}
        <div className="grid grid-cols-4 gap-3">
          {metrics.map((m, i) => (
            <motion.div key={m.label} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }}>
              <Panel className="p-4 text-center">
                <p className="font-display text-2xl font-bold text-neutral-100">{m.value}</p>
                <p className="mt-1 font-mono text-[9.5px] uppercase tracking-widest text-neutral-500">{m.label}</p>
              </Panel>
            </motion.div>
          ))}
        </div>

        {/* Subscription */}
        <Panel className="p-4">
          <Kicker>Subscription</Kicker>
          <div className="mt-3 space-y-2 text-[13px]">
            {[
              ["Plan", company.subscription?.plan ?? company.plan],
              ["Monthly price", company.subscription?.priceMonthly ? inr(company.subscription.priceMonthly) : "Free"],
              ["Status", company.subscription?.isActive ? "Active" : "Inactive"],
              ["Started", company.subscription?.startedAt ? new Date(company.subscription.startedAt).toLocaleDateString("en-IN") : "—"],
              ["Razorpay Subscription ID", company.subscription?.razorpaySubId ?? "Not connected"],
            ].map(([l, v]) => (
              <div key={l} className="flex justify-between border-b border-opsline/50 pb-2 last:border-0">
                <span className="text-neutral-400">{l}</span>
                <span className="font-mono text-neutral-200">{v}</span>
              </div>
            ))}
          </div>
        </Panel>

        {/* Payout Status */}
        <Panel className="p-4">
          <Kicker>Razorpay payout</Kicker>
          <div className={`mt-3 flex items-center gap-3 rounded-lg border p-3 ${
            company.razorpayStatus === "CONNECTED" ? "border-ok/30 bg-ok/5" :
            company.razorpayStatus === "PENDING" ? "border-warn/30 bg-warn/5" : "border-opsline bg-ops"
          }`}>
            {company.razorpayStatus === "CONNECTED" ? <CheckCircle2 size={18} className="text-ok" /> : <AlertCircle size={18} className={company.razorpayStatus === "PENDING" ? "text-warn" : "text-neutral-500"} />}
            <span className="text-[13px] font-semibold text-neutral-200">
              {company.razorpayStatus === "CONNECTED" ? "Payout account linked" : company.razorpayStatus === "PENDING" ? "KYC under review" : "Not connected"}
            </span>
          </div>
        </Panel>

        {/* Danger Zone */}
        <Panel className="border-bad/20 p-4">
          <Kicker>Admin actions</Kicker>
          <div className="mt-3 flex gap-3">
            <button
              onClick={() => toast("bad", "Suspended", `${company.name} has been suspended`)}
              className="btn-press rounded-md border border-bad/30 bg-bad/5 px-4 py-2 text-[12px] font-semibold text-bad hover:bg-bad/10"
            >
              Suspend company
            </button>
            <button
              onClick={() => toast("info", "Plan changed", "Upgrade flow would open here")}
              className="btn-press rounded-md border border-opsline bg-ink px-4 py-2 text-[12px] font-semibold text-neutral-300 hover:border-neutral-500"
            >
              Change plan
            </button>
          </div>
        </Panel>
      </div>
    </OpsShell>
  );
}
