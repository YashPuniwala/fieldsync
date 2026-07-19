"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowUpRight, ArrowDownRight, ChevronRight, Radar, Zap, Loader2 } from "lucide-react";
import { OpsShell } from "@/components/shell-ops";
import { Panel, Kicker, Sparkline, AreaChart, HBars, EmptyState } from "@/components/widgets";
import { JobSlideOver } from "@/components/job-slide-over";
import { useReports } from "@/lib/hooks/use-reports";
import { useJobs } from "@/lib/hooks/use-jobs";
import { useTechnicians } from "@/lib/hooks/use-technicians";
import { inr } from "@/lib/hooks/use-jobs";

const feedColor: Record<string, string> = {
  live: "text-live",
  ai: "text-signal",
  ok: "text-ok",
  bad: "text-bad",
  info: "text-neutral-400"
};

export default function AdminDashboard() {
  const [openJobId, setOpenJobId] = useState<string | null>(null);

  const { data: reports, isLoading: reportsLoading } = useReports("14d");
  const { data: jobsData, isLoading: jobsLoading } = useJobs({ limit: 10 });
  const { data: techs, isLoading: techsLoading } = useTechnicians();

  const loading = reportsLoading || jobsLoading || techsLoading;

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-ink">
        <Loader2 size={24} className="animate-spin text-signal" />
      </div>
    );
  }

  const kpis = reports?.kpis;
  const KPIS = [
    { label: "Jobs Today", value: String(kpis?.jobsToday ?? 0), delta: `${kpis?.jobsTodayGrowth ?? 0}%`, up: (kpis?.jobsTodayGrowth ?? 0) >= 0, data: reports?.jobs?.values ?? [0], c: "#2DD4BF" },
    { label: "Revenue This Week", value: inr((kpis?.revenueWeek ?? 0) * 100), delta: `${kpis?.revenueWeekGrowth ?? 0}%`, up: (kpis?.revenueWeekGrowth ?? 0) >= 0, data: reports?.revenue?.values ?? [0], c: "#FF6B35" },
    { label: "Active Technicians", value: `${kpis?.activeTechs ?? 0} / ${kpis?.totalTechs ?? 0}`, delta: `${(kpis?.totalTechs ?? 0) - (kpis?.activeTechs ?? 0)} off duty`, up: true, data: [5, 5, 4, 5, 4, 4, 4], c: "#3DD68C" },
    { label: "Avg Job Duration", value: `${kpis?.avgJobDurationMins ?? 102}m`, delta: `${kpis?.avgJobDurationGrowth ?? -8} min`, up: (kpis?.avgJobDurationGrowth ?? 0) <= 0, data: [130, 122, 118, 124, 111, 108, 102], c: "#F5A623" },
  ];

  const leaderboard = techs ? [...techs].sort((a, b) => b.jobsMonth - a.jobsMonth) : [];
  const needsDispatch = jobsData?.jobs.filter((j) => !j.technicianId).slice(0, 3) ?? [];

  return (
    <OpsShell role="admin" title="Command Overview" crumb="VoltEdge Services · Today">
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {KPIS.map((k, i) => (
          <motion.div key={k.label} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }}>
            <Panel className="card-hover p-4">
              <div className="flex items-start justify-between">
                <div>
                  <p className="font-mono text-[9.5px] uppercase tracking-[0.2em] text-neutral-500">{k.label}</p>
                  <p className="mt-1.5 font-display text-[30px] font-bold leading-none tracking-tight text-neutral-50">{k.value}</p>
                </div>
                <Sparkline data={k.data} stroke={k.c} />
              </div>
              <p className={`mt-2 flex items-center gap-1 font-mono text-[10px] uppercase tracking-wider ${k.up ? "text-ok" : "text-bad"}`}>
                {k.up ? <ArrowUpRight size={11} /> : <ArrowDownRight size={11} />} {k.delta} vs last week
              </p>
            </Panel>
          </motion.div>
        ))}
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-3">
        <div className="space-y-4 xl:col-span-2">
          <Panel className="p-4">
            <div className="mb-2 flex items-center justify-between">
              <div>
                <Kicker>Revenue · last 14 days</Kicker>
                <p className="mt-1 font-display text-[16px] font-semibold text-neutral-100">{inr((kpis?.revenueWeek ?? 0) * 100)} this week</p>
              </div>
              <Link href="/admin/reports" className="flex items-center gap-1 rounded-md border border-opsline bg-ink px-2.5 py-1.5 text-[11.5px] font-semibold text-neutral-300 hover:border-neutral-500">
                Full report <ChevronRight size={12} />
              </Link>
            </div>
            <AreaChart data={reports?.revenue?.values ?? []} color="#FF6B35" labels={reports?.revenue?.labels ?? []} />
          </Panel>

          <div className="grid gap-4 md:grid-cols-2">
            <Panel className="p-4">
              <Kicker>Technician leaderboard · Month</Kicker>
              <div className="mt-3 space-y-3">
                {leaderboard.map((t, i) => (
                  <div key={t.id} className="flex items-center gap-2.5">
                    <span className="w-4 font-mono text-[11px] text-neutral-600">{i + 1}</span>
                    <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full font-display text-[11px] font-bold text-ink" style={{ background: `hsl(${t.hue} 70% 55%)` }}>
                      {t.user.name.split(" ").map((w) => w[0]).join("")}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[12.5px] font-semibold text-neutral-200">{t.user.name}</p>
                      <div className="mt-1 h-1 overflow-hidden rounded-full bg-ink">
                        <motion.div initial={{ width: 0 }} animate={{ width: `${(t.jobsMonth / 45) * 100}%` }} transition={{ duration: 0.7, delay: i * 0.05 }} className="h-full rounded-full bg-live" />
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-mono text-[11.5px] font-semibold text-neutral-200">{t.jobsMonth}</p>
                      <p className="font-mono text-[9.5px] text-warn">★ {t.rating.toFixed(1)}</p>
                    </div>
                  </div>
                ))}
              </div>
            </Panel>
            <Panel className="p-4">
              <Kicker>Most requested services</Kicker>
              <div className="mt-3">
                <HBars items={reports?.demand ?? []} />
              </div>
              <Link href="/admin/services" className="mt-4 flex items-center gap-1 text-[11.5px] font-semibold text-signal hover:brightness-110">
                Manage catalog <ChevronRight size={12} />
              </Link>
            </Panel>
          </div>
        </div>

        <div className="space-y-4">
          <Panel className="p-4">
            <div className="mb-3 flex items-center justify-between">
              <Kicker>Live activity</Kicker>
              <span className="flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-widest text-live"><Radar size={10} className="live-dot" /> Live</span>
            </div>
            <div className="space-y-0">
              {jobsData?.jobs.slice(0, 7).map((j, i) => (
                <motion.div key={i} initial={{ opacity: 0, x: 8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }} className="flex gap-2.5 border-b border-opsline/60 py-2.5 last:border-0">
                  <span className="font-mono text-[10px] text-neutral-600">
                    {new Date(j.createdAt).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}
                  </span>
                  <p className="flex-1 text-[12px] leading-snug text-neutral-300">
                    Job {j.jobNumber} marked {j.status.toLowerCase()} for {j.customer?.user.name}
                  </p>
                </motion.div>
              ))}
            </div>
          </Panel>
          <Panel className="p-4">
            <Kicker>Needs dispatching</Kicker>
            <div className="mt-2 space-y-2">
              {needsDispatch.map((j) => (
                <button key={j.id} onClick={() => setOpenJobId(j.id)} className="btn-press flex w-full items-center gap-2 rounded-md border border-opsline bg-ink p-2.5 text-left hover:border-signal/60">
                  <Zap size={13} className="shrink-0 text-signal" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[12px] font-semibold text-neutral-200">{j.service?.name ?? "Service"}</span>
                    <span className="font-mono text-[10px] text-neutral-500">{j.jobNumber} · {new Date(j.scheduledAt).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}</span>
                  </span>
                  <ChevronRight size={13} className="text-neutral-600" />
                </button>
              ))}
            </div>
            <Link href="/admin/dispatch-board" className="btn-press mt-3 flex items-center justify-center gap-1.5 rounded-md bg-signal py-2 text-[12px] font-semibold text-ink hover:brightness-110">
              <Zap size={13} /> Open dispatch board
            </Link>
          </Panel>
        </div>
      </div>

      {openJobId && <JobSlideOver jobId={openJobId} onClose={() => setOpenJobId(null)} />}
    </OpsShell>
  );
}
