"use client";

import { useParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Star, Timer, Briefcase, MapPin, Loader2 } from "lucide-react";
import { OpsShell } from "@/components/shell-ops";
import { Panel, Kicker, EmptyState } from "@/components/widgets";
import { JobSlideOver } from "@/components/job-slide-over";
import { useState } from "react";
import { useTechnician, AVAIL_MAP } from "@/lib/hooks/use-technicians";
import { useJobs, JOB_STATUS_MAP, inr } from "@/lib/hooks/use-jobs";

export default function TechProfile() {
  const { id } = useParams<{ id: string }>();
  const [openJobId, setOpenJobId] = useState<string | null>(null);

  const { data: tech, isLoading: techLoading } = useTechnician(id);
  const { data: jobsData, isLoading: jobsLoading } = useJobs({ technicianId: id });

  const jobs = jobsData?.jobs ?? [];

  if (techLoading || jobsLoading) {
    return (
      <OpsShell role="admin" title="Technician Profile" crumb="Team">
        <div className="flex h-[300px] items-center justify-center">
          <Loader2 size={32} className="animate-spin text-signal" />
        </div>
      </OpsShell>
    );
  }

  if (!tech) {
    return (
      <OpsShell role="admin" title="Technician Profile" crumb="Team">
        <EmptyState icon={ArrowLeft} title="Technician not found" sub="The requested technician profile does not exist." />
      </OpsShell>
    );
  }

  return (
    <OpsShell role="admin" title={tech.user.name} crumb={`Team · Technician`}>
      <Link href="/admin/technicians" className="mb-4 inline-flex items-center gap-1 text-[12px] font-semibold text-neutral-400 hover:text-live">
        <ArrowLeft size={13} /> All technicians
      </Link>

      <Panel className="p-5">
        <div className="flex flex-wrap items-center gap-4">
          <span className="relative grid h-16 w-16 place-items-center rounded-full font-display text-[22px] font-bold text-ink" style={{ background: `hsl(${tech.hue || 210} 70% 55%)` }}>
            {tech.user.name.split(" ").map((w) => w[0]).slice(0, 2).join("")}
            <span className="absolute bottom-0 right-0 h-4 w-4 rounded-full border-[3px] border-ops" style={{ background: AVAIL_MAP[tech.availability]?.dot || "#555" }} />
          </span>
          <div className="min-w-0 flex-1">
            <p className="font-display text-[22px] font-bold text-neutral-50">{tech.user.name}</p>
            <p className="text-[13px] text-neutral-400">Technician · {AVAIL_MAP[tech.availability]?.label}</p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {tech.skills.map((s) => <span key={s} className="rounded-full border border-opsline bg-ink px-2 py-0.5 text-[11px] text-neutral-400">{s}</span>)}
            </div>
          </div>
          <div className="flex gap-6">
            {[
              { icon: Briefcase, v: String(tech.jobsMonth), l: "Jobs this month" },
              { icon: Star, v: tech.rating.toFixed(1), l: "Avg rating" },
              { icon: Timer, v: `${tech.onTimePercent}%`, l: "On-time" },
            ].map(({ icon: Icon, v, l }) => (
              <div key={l}>
                <p className="flex items-center gap-1.5 font-display text-[26px] font-bold text-neutral-50">
                  <Icon size={16} className="text-signal" /> {v}
                </p>
                <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-neutral-500">{l}</p>
              </div>
            ))}
          </div>
        </div>
      </Panel>

      <div className="mt-4 grid gap-4 lg:grid-cols-5">
        <Panel className="p-4 lg:col-span-3">
          <Kicker>Job history · {jobs.length} shown</Kicker>
          <div className="mt-2 divide-y divide-opsline/60">
            {jobs.map((j) => (
              <button key={j.id} onClick={() => setOpenJobId(j.id)} className="flex w-full items-center gap-3 py-2.5 text-left hover:bg-ink/40">
                <span className="font-mono text-[11px] text-neutral-500">{j.jobNumber}</span>
                <span className="min-w-0 flex-1 truncate text-[13px] text-neutral-200">
                  {j.service?.name ?? "Custom Job"}
                </span>
                <span className="font-mono text-[11px] text-neutral-500">
                  {new Date(j.scheduledAt).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}
                </span>
                <span className="font-mono text-[11.5px] font-semibold text-neutral-200">{inr(j.price)}</span>
                <span className={`rounded-[3px] border px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-wider ${JOB_STATUS_MAP[j.status]?.chip}`}>
                  {JOB_STATUS_MAP[j.status]?.label}
                </span>
              </button>
            ))}
            {jobs.length === 0 && <EmptyState icon={Briefcase} title="No jobs yet this month" sub={`${tech.user.name.split(" ")[0]}'s completed runs will stack up here.`} />}
          </div>
        </Panel>
        <div className="space-y-4 lg:col-span-2">
          <Panel className="p-4">
            <Kicker>Service zone</Kicker>
            <div className="relative mt-2 h-40 overflow-hidden rounded-md border border-opsline">
              <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:16px_16px]" />
              <span className="ping-ring absolute left-1/2 top-1/2 h-6 w-6 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-live" />
              <span className="absolute left-1/2 top-1/2 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-live" />
              <span className="absolute bottom-2 left-2 flex items-center gap-1 rounded border border-opsline bg-ink/90 px-2 py-1 font-mono text-[9.5px] uppercase tracking-wider text-neutral-300">
                <MapPin size={9} /> {tech.zone || "HQ Zone"} · Active radius
              </span>
            </div>
          </Panel>
        </div>
      </div>
      {openJobId && <JobSlideOver jobId={openJobId} onClose={() => setOpenJobId(null)} />}
    </OpsShell>
  );
}
