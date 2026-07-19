"use client";

import { useActivity } from "@/lib/hooks/use-reports";
import { useState } from "react";
import { motion } from "framer-motion";
import { Activity, Filter, Loader2, ChevronLeft, ChevronRight } from "lucide-react";
import { OpsShell } from "@/components/shell-ops";
import { Panel, Kicker } from "@/components/widgets";

const ACTION_COLORS: Record<string, string> = {
  "job.created": "text-live",
  "job.assigned": "text-signal",
  "job.status_changed": "text-warn",
  "job.completed": "text-ok",
  "payment.completed": "text-ok",
};

export default function SuperadminAudit() {
  const [page, setPage] = useState(1);
  const [entity, setEntity] = useState("");
  const { data, isLoading } = useActivity({ page, entity: entity || undefined });

  const logs = data?.logs ?? [];
  const totalPages = data ? Math.ceil(data.total / 30) : 1;

  return (
    <OpsShell role="superadmin" title="Audit Log" crumb="Super Admin · System">
      <div className="max-w-4xl space-y-4">
        {/* Filter */}
        <Panel className="flex items-center gap-3 p-3">
          <Filter size={14} className="text-neutral-500" />
          <select
            value={entity}
            onChange={(e) => { setEntity(e.target.value); setPage(1); }}
            className="rounded-md border border-opsline bg-ink px-3 py-1.5 text-[12.5px] text-neutral-300"
          >
            <option value="">All entities</option>
            <option value="Job">Jobs</option>
            <option value="Payment">Payments</option>
            <option value="User">Users</option>
          </select>
          {data && <span className="ml-auto font-mono text-[10px] text-neutral-500">{data.total} events total</span>}
        </Panel>

        <Panel className="p-0 overflow-hidden">
          <div className="border-b border-opsline px-4 py-3">
            <Kicker>Activity events</Kicker>
          </div>
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 size={20} className="animate-spin text-neutral-500" />
            </div>
          ) : logs.length === 0 ? (
            <div className="py-12 text-center text-neutral-500">
              <Activity size={28} className="mx-auto mb-2 text-neutral-600" />
              No activity logs found
            </div>
          ) : (
            <div className="divide-y divide-opsline/60">
              {logs.map((log, i) => (
                <motion.div key={log.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.02 }} className="flex items-start gap-3 px-4 py-3">
                  <span className="mt-0.5 font-mono text-[10px] text-neutral-600 shrink-0">
                    {new Date(log.createdAt).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className={`text-[12.5px] font-semibold ${ACTION_COLORS[log.action] ?? "text-neutral-300"}`}>
                      {log.action}
                    </p>
                    <p className="text-[11.5px] text-neutral-500">
                      {log.entity} · by {log.user.name} ({log.user.role.toLowerCase()})
                    </p>
                    {log.meta && (
                      <p className="mt-0.5 font-mono text-[10px] text-neutral-600 truncate">
                        {JSON.stringify(log.meta).slice(0, 80)}
                      </p>
                    )}
                  </div>
                  <span className="text-[10px] text-neutral-600 shrink-0">
                    {new Date(log.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}
                  </span>
                </motion.div>
              ))}
            </div>
          )}
        </Panel>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between">
            <button
              disabled={page <= 1}
              onClick={() => setPage((p) => p - 1)}
              className="flex items-center gap-1.5 rounded-md border border-opsline bg-ink px-3 py-2 text-[12px] text-neutral-400 disabled:opacity-40"
            >
              <ChevronLeft size={14} /> Previous
            </button>
            <span className="font-mono text-[11px] text-neutral-500">Page {page} of {totalPages}</span>
            <button
              disabled={page >= totalPages}
              onClick={() => setPage((p) => p + 1)}
              className="flex items-center gap-1.5 rounded-md border border-opsline bg-ink px-3 py-2 text-[12px] text-neutral-400 disabled:opacity-40"
            >
              Next <ChevronRight size={14} />
            </button>
          </div>
        )}
      </div>
    </OpsShell>
  );
}
