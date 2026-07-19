"use client";

import { useState } from "react";
import { X, Copy, Navigation, Paperclip, FileText, UserRound, Loader2 } from "lucide-react";
import { SlideOver, Stepper, AiBadge } from "@/components/widgets";
import { Stamp } from "@/components/ticket";
import { useToast } from "@/lib/toast";
import { useJob, useAssignJob, JOB_STATUS_MAP, inr } from "@/lib/hooks/use-jobs";
import { useTechnicians } from "@/lib/hooks/use-technicians";

const ORDER = [
  { key: "REQUESTED", label: "Requested" },
  { key: "CONFIRMED", label: "Confirmed" },
  { key: "ASSIGNED", label: "Assigned" },
  { key: "ENROUTE", label: "En Route" },
  { key: "INPROGRESS", label: "In Progress" },
  { key: "COMPLETED", label: "Completed" },
  { key: "PAID", label: "Paid" },
];

export function JobSlideOver({
  jobId: propJobId,
  job: propJob,
  onClose,
  onReassign,
}: {
  jobId?: string | null;
  job?: any | null;
  onClose: () => void;
  onReassign?: (jobId: string, techId: string) => void;
}) {
  const toast = useToast();
  const [note, setNote] = useState("");

  const jobId = propJobId ?? propJob?.id;

  const { data: job, isLoading } = useJob(jobId ?? "");
  const { data: techs = [] } = useTechnicians();
  const assignJob = useAssignJob();

  if (!jobId) return null;

  const copy = async (txt: string, what: string) => {
    try {
      await navigator.clipboard.writeText(txt);
    } catch {
      /* clipboard unavailable */
    }
    toast("ok", `${what} copied`, txt.slice(0, 34));
  };

  const handleReassign = async (techId: string) => {
    if (!job) return;
    try {
      await assignJob.mutateAsync({ jobId: job.id, technicianId: techId });
      toast("ok", "Job assigned", `Assigned to ${techs.find((t) => t.id === techId)?.user.name}`);
      if (onReassign) onReassign(job.id, techId);
    } catch (err: any) {
      toast("bad", "Assignment failed", err.message);
    }
  };

  if (isLoading) {
    return (
      <SlideOver open={!!jobId} onClose={onClose}>
        <div className="flex h-full items-center justify-center bg-ops">
          <Loader2 size={24} className="animate-spin text-signal" />
        </div>
      </SlideOver>
    );
  }

  if (!job) return null;

  const curIdx = job.status === "CANCELLED" ? 0 : Math.max(0, ORDER.findIndex((o) => o.key === job.status));
  const steps = ORDER.map((o, i) => ({
    label: o.label,
    time: i <= curIdx ? new Date(job.createdAt).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" }) : undefined,
  }));

  const tech = job.technician;

  return (
    <SlideOver open={!!jobId} onClose={onClose}>
      <div className="flex h-14 shrink-0 items-center justify-between border-b border-opsline px-4">
        <div className="flex items-center gap-2.5">
          <span className="font-mono text-[12px] font-semibold tracking-wider text-neutral-400">{job.jobNumber}</span>
          <AiBadge>Routed by AI</AiBadge>
        </div>
        <button onClick={onClose} className="rounded p-1.5 text-neutral-500 hover:bg-ops hover:text-neutral-200" aria-label="Close panel">
          <X size={16} />
        </button>
      </div>
      <div className="thin-scroll flex-1 space-y-5 overflow-y-auto p-4">
        <div className="relative rounded-lg border border-opsline bg-ops p-3.5 pt-2">
          <div className="absolute inset-x-1.5 top-0 border-t border-dashed border-opsline" />
          <div className="flex items-start justify-between gap-2 pr-24">
            <div>
              <p className="font-display text-[16px] font-semibold leading-snug text-neutral-100">{job.service?.name ?? "Service"}</p>
              <p className="mt-1 text-[12.5px] leading-relaxed text-neutral-400">{job.description}</p>
            </div>
          </div>
          <Stamp status={job.status} className="absolute right-2.5 top-3" />
          {job.status === "CANCELLED" && (
            <p className="mt-2 rounded border border-bad/40 bg-bad/10 px-2 py-1.5 text-[11.5px] text-bad">
              Cancelled by customer · slot released to queue
            </p>
          )}
        </div>

        <section className="rounded-lg border border-opsline bg-ops p-3.5">
          <p className="font-mono text-[9.5px] uppercase tracking-[0.2em] text-neutral-500">Customer</p>
          <div className="mt-2 flex items-center gap-2.5">
            <span className="grid h-9 w-9 place-items-center rounded-full bg-live/10 font-display text-[12px] font-bold text-live">
              {job.customer?.user.name.split(" ").map((w) => w[0]).slice(0, 2).join("")}
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-[13.5px] font-semibold text-neutral-100">{job.customer?.user.name}</p>
              <button onClick={() => copy(job.phone, "Phone")} className="font-mono text-[11px] text-neutral-500 underline-offset-2 hover:text-live hover:underline">
                {job.phone}
              </button>
            </div>
          </div>
          <div className="mt-3 flex items-center gap-2 rounded-md border border-opsline bg-ink p-2">
            <p className="min-w-0 flex-1 truncate text-[12px] text-neutral-300">{job.address}</p>
            <button onClick={() => copy(job.address, "Address")} className="btn-press rounded border border-opsline bg-ops p-1.5 text-neutral-400 hover:text-live" aria-label="Copy address">
              <Copy size={12} />
            </button>
            <button onClick={() => toast("info", "Opening in maps", "Route optimized")} className="btn-press flex items-center gap-1 rounded border border-live/40 bg-live/10 px-2 py-1 text-[10.5px] font-semibold text-live">
              <Navigation size={11} /> Maps
            </button>
          </div>
        </section>

        <section>
          <div className="mb-2 flex items-center justify-between">
            <p className="font-mono text-[9.5px] uppercase tracking-[0.2em] text-neutral-500">Status timeline</p>
            <span className={`rounded-full border px-2 py-0.5 font-mono text-[9.5px] uppercase tracking-wider ${JOB_STATUS_MAP[job.status]?.chip}`}>
              {JOB_STATUS_MAP[job.status]?.label}
            </span>
          </div>
          <div className="rounded-lg border border-opsline bg-ops p-3.5">
            <Stepper steps={steps} current={curIdx} />
          </div>
        </section>

        <section className="rounded-lg border border-opsline bg-ops p-3.5">
          <p className="font-mono text-[9.5px] uppercase tracking-[0.2em] text-neutral-500">Assigned technician</p>
          <div className="mt-2 flex items-center gap-2.5">
            {tech ? (
              <>
                <span className="grid h-9 w-9 place-items-center rounded-full font-display text-[12px] font-bold text-ink" style={{ background: `hsl(${tech.hue} 70% 55%)` }}>
                  {tech.user.name.split(" ").map((w) => w[0]).join("")}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-[13px] font-semibold text-neutral-100">{tech.user.name}</p>
                  <p className="text-[11px] text-neutral-500">{tech.zone}</p>
                </div>
              </>
            ) : (
              <span className="flex items-center gap-2 text-[12.5px] text-neutral-500">
                <UserRound size={14} /> Unassigned
              </span>
            )}
            <select
              value={tech?.id ?? ""}
              onChange={(e) => handleReassign(e.target.value)}
              className="rounded-md border border-opsline bg-ink px-2 py-1.5 text-[11.5px] text-neutral-300"
            >
              <option value="">Reassign…</option>
              {techs.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.user.name}
                </option>
              ))}
            </select>
          </div>
        </section>

        <section className="rounded-lg border border-opsline bg-ops p-3.5">
          <div className="flex items-center justify-between">
            <p className="font-mono text-[9.5px] uppercase tracking-[0.2em] text-neutral-500">Quote</p>
            <span className="font-mono text-[13px] font-semibold text-neutral-100">{inr(job.price)}</span>
          </div>
          <div className="mt-2 space-y-1 text-[12px] text-neutral-400">
            <div className="flex justify-between">
              <span>Labour + visit</span>
              <span className="font-mono">{inr(Math.round(job.price * 0.72))}</span>
            </div>
            <div className="flex justify-between">
              <span>Parts (est.)</span>
              <span className="font-mono">{inr(Math.round(job.price * 0.18))}</span>
            </div>
            <div className="flex justify-between">
              <span>Platform fee</span>
              <span className="font-mono">{inr(Math.round(job.price * 0.1))}</span>
            </div>
          </div>
          <a
            href={`/api/jobs/${job.id}/invoice`}
            download
            className="btn-press mt-3 flex w-full items-center justify-center gap-1.5 rounded-md border border-opsline bg-ink py-2 text-[12px] font-semibold text-neutral-300 hover:border-neutral-500"
          >
            <FileText size={13} /> View invoice PDF
          </a>
        </section>

        {job.photos && job.photos.length > 0 && (
          <section>
            <p className="mb-2 flex items-center gap-1.5 font-mono text-[9.5px] uppercase tracking-[0.2em] text-neutral-500">
              <Paperclip size={11} /> Customer photos ({job.photos.length})
            </p>
            <div className="grid grid-cols-3 gap-2">
              {job.photos.map((url, i) => (
                <div key={i} className="relative aspect-square overflow-hidden rounded-md border border-opsline bg-ops">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={url} alt={`Photo ${i + 1}`} className="h-full w-full object-cover" />
                </div>
              ))}
            </div>
          </section>
        )}

        <section>
          <p className="mb-2 font-mono text-[9.5px] uppercase tracking-[0.2em] text-neutral-500">Internal notes</p>
          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Only visible to ops team…"
            className="h-20 w-full resize-none rounded-md border border-opsline bg-ops p-3 text-[12.5px] text-neutral-200 placeholder:text-neutral-600"
          />
          <button
            onClick={() => {
              if (note.trim()) {
                toast("ok", "Note saved", job.jobNumber);
                setNote("");
              }
            }}
            className="btn-press mt-2 rounded-md bg-signal px-3.5 py-2 text-[12px] font-semibold text-ink hover:brightness-110"
          >
            Save note
          </button>
        </section>
      </div>
    </SlideOver>
  );
}
