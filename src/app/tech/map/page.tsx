"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronUp, Navigation } from "lucide-react";
import { TechShell } from "@/components/shell-tech";
import { PulsePin } from "@/components/widgets";
import { JOBS, inr } from "@/lib/mock-data";

const NEXT = ["#FS-2294", "#FS-2310", "#FS-2318"];

export default function TechMap() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const legs = NEXT.map((id) => JOBS.find((j) => j.id === id)!);
  const next = legs[0];

  return (
    <TechShell title="Navigation" sub="Live · GPS locked">
      <div className="relative -mx-3.5 -mt-3.5 h-[calc(100dvh-150px)] min-h-[420px] overflow-hidden">
        <img src="/images/map-dark.jpg" alt="Route map" className="h-full w-full object-cover" />
        {/* route line */}
        <svg className="absolute inset-0 h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none">
          <path d="M28,74 C38,60 34,48 48,40 S70,26 74,16" fill="none" stroke="#2DD4BF" strokeWidth="0.9" strokeDasharray="2.5 2" strokeLinecap="round" opacity="0.85" />
        </svg>
        <PulsePin x="28%" y="74%" color="#2DD4BF" label="You" />
        <PulsePin x="48%" y="40%" color="#F5A623" label="#FS-2294" onClick={() => router.push(`/tech/jobs/${encodeURIComponent(next.id)}`)} />
        <PulsePin x="74%" y="16%" color="#FF6B35" label="#FS-2318" onClick={() => router.push(`/tech/jobs/${encodeURIComponent("#FS-2318")}`)} />
        <div className="absolute left-3 top-3 rounded-md border border-opsline bg-ink/90 px-2.5 py-1.5 backdrop-blur">
          <p className="flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.18em] text-live"><span className="live-dot h-1.5 w-1.5 rounded-full bg-live" /> En route · 2 stops queued</p>
        </div>

        {/* bottom dock */}
        <div className="absolute inset-x-3 bottom-3">
          <AnimatePresence>
            {open && (
              <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="mb-2 overflow-hidden rounded-lg border border-opsline bg-ink/95 backdrop-blur">
                {legs.map((j) => (
                  <button key={j.id} onClick={() => router.push(`/tech/jobs/${encodeURIComponent(j.id)}`)} className="flex w-full items-center gap-2.5 border-b border-opsline/60 px-3 py-2.5 text-left last:border-0 hover:bg-ops/60">
                    <span className="font-mono text-[10px] text-neutral-500">{j.time}</span>
                    <span className="min-w-0 flex-1 truncate text-[12.5px] text-neutral-200">{j.service}</span>
                    <span className="font-mono text-[11px] text-neutral-400">{inr(j.price)}</span>
                  </button>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
          <div className="rounded-lg border border-live/40 bg-ink/95 p-3.5 shadow-lift backdrop-blur">
            <button onClick={() => setOpen((v) => !v)} className="mx-auto -mt-1 mb-1.5 block text-neutral-500" aria-label="Toggle job list">
              <ChevronUp size={16} className={`transition-transform ${open ? "rotate-180" : ""}`} />
            </button>
            <div className="flex items-center gap-3">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-md bg-live/15 text-live"><Navigation size={17} /></span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-[13.5px] font-semibold text-neutral-100">{next.address}</p>
                <p className="font-mono text-[10.5px] uppercase tracking-wider text-live">ETA 11 min · 4.2 km · exit 12</p>
              </div>
              <button onClick={() => router.push(`/tech/jobs/${encodeURIComponent(next.id)}`)} className="btn-press rounded-md bg-signal px-3 py-2 text-[11.5px] font-bold text-ink">
                Open
              </button>
            </div>
          </div>
        </div>
      </div>
    </TechShell>
  );
}
