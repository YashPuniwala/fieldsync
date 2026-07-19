"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown, RefreshCw, Coffee, Zap } from "lucide-react";
import { TechShell } from "@/components/shell-tech";
import { Ticket } from "@/components/ticket";
import { EmptyState } from "@/components/widgets";
import { JOBS, type Job } from "@/lib/mock-data";
import { useToast } from "@/lib/toast";

const MY_IDS = ["#FS-2294", "#FS-2310", "#FS-2286", "#FS-2318"];

export default function TechJobs() {
  const router = useRouter();
  const toast = useToast();
  const [day, setDay] = useState<"today" | "tomorrow">("today");
  const [refreshing, setRefreshing] = useState(false);
  const jobs = MY_IDS.map((id) => JOBS.find((j) => j.id === id)!).filter(Boolean).sort((a, b) => a.time.localeCompare(b.time));
  const nextJob: Job | undefined = jobs.find((j) => ["enroute", "inprogress", "assigned"].includes(j.status));
  const rest = jobs.filter((j) => j.id !== nextJob?.id);

  const refresh = () => {
    setRefreshing(true);
    setTimeout(() => { setRefreshing(false); toast("ok", "Route refreshed", "4 jobs · order optimized"); }, 900);
  };

  return (
    <TechShell
      title="Today's Route"
      sub="Tue 12 Mar · Raj Menon"
      actions={<button onClick={refresh} className="btn-press rounded-md border border-opsline bg-ops p-2 text-neutral-400 hover:text-live" aria-label="Refresh route"><RefreshCw size={14} className={refreshing ? "animate-spin" : ""} /></button>}
    >
      <button onClick={refresh} className="mb-3 flex w-full items-center justify-center gap-1 rounded-md border border-dashed border-opsline py-1.5 font-mono text-[9.5px] uppercase tracking-[0.2em] text-neutral-500 hover:text-live">
        <ChevronDown size={11} className={refreshing ? "animate-bounce" : ""} /> Pull to refresh
      </button>

      <div className="mb-3 grid grid-cols-2 overflow-hidden rounded-md border border-opsline bg-ops text-[12px] font-semibold">
        {(["today", "tomorrow"] as const).map((d) => (
          <button key={d} onClick={() => setDay(d)} className={`py-2 capitalize ${day === d ? "bg-live/15 text-live" : "text-neutral-500"}`}>
            {d}{d === "today" ? ` · ${jobs.length}` : " · 0"}
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        {day === "tomorrow" ? (
          <motion.div key="t" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <EmptyState
              icon={Coffee}
              title="No jobs booked for tomorrow yet"
              sub="Anything scheduled lands here overnight — check back after the 8am route plan drops."
            />
          </motion.div>
        ) : (
          <motion.div key="d" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-3">
            {nextJob && (
              <div>
                <p className="mb-1.5 flex items-center gap-1.5 font-mono text-[9.5px] uppercase tracking-[0.22em] text-live"><Zap size={10} /> Up next</p>
                <div className="next-glow rounded-lg">
                  <Ticket
                    job={nextJob}
                    onClick={() => router.push(`/tech/jobs/${encodeURIComponent(nextJob.id)}`)}
                    className="border-live/50!"
                    footer={
                      <div className="flex items-center justify-between border-t border-opsline/70 bg-live/5 px-3.5 py-2">
                        <span className="font-mono text-[10px] uppercase tracking-wider text-live">4.2 km · ETA 11 min</span>
                        <span className="font-mono text-[10px] text-neutral-500">#{nextJob.id.slice(1)}</span>
                      </div>
                    }
                  />
                </div>
              </div>
            )}
            {rest.map((j, i) => (
              <motion.div key={j.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.08 + i * 0.06 }}>
                <Ticket job={j} onClick={() => router.push(`/tech/jobs/${encodeURIComponent(j.id)}`)} />
              </motion.div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </TechShell>
  );
}
