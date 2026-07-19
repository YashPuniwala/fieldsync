"use client";

import { useState } from "react";
import { Search, MessageSquarePlus, Loader2 } from "lucide-react";
import { OpsShell } from "@/components/shell-ops";
import { SlideOver, EmptyState } from "@/components/widgets";
import { inr, JOB_STATUS_MAP } from "@/lib/hooks/use-jobs";
import { useToast } from "@/lib/toast";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api-client";

export default function AdminCustomers() {
  const toast = useToast();
  const [q, setQ] = useState("");
  const [sel, setSel] = useState<any | null>(null);
  const [note, setNote] = useState("");

  // Fetch real customers
  const { data, isLoading } = useQuery({
    queryKey: ["customers", q],
    queryFn: () =>
      api.get<{ customers: any[]; total: number }>(`/api/customers?search=${q}`).then((r) => r.data),
  });

  // Fetch specific customer details when opened
  const { data: detail, isLoading: detailLoading } = useQuery<any>({
    queryKey: ["customer", sel?.id],
    queryFn: () => api.get<any>(`/api/customers/${sel.id}`).then((r) => r.data),
    enabled: !!sel?.id,
  });

  const customers = data?.customers ?? [];

  return (
    <OpsShell role="admin" title="Customers" crumb={`CRM · ${customers.length} accounts`}>
      <div className="relative mb-4 max-w-sm">
        <Search size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-neutral-500" />
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search name, email..."
          className="w-full rounded-md border border-opsline bg-ops py-2 pl-9 pr-3 text-[13px] text-neutral-200 placeholder:text-neutral-600"
        />
      </div>

      {isLoading ? (
        <div className="flex justify-center py-12">
          <Loader2 size={24} className="animate-spin text-signal" />
        </div>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-opsline bg-ops">
          <table className="w-full min-w-[720px] text-left text-[12.5px]">
            <thead>
              <tr className="border-b border-opsline font-mono text-[9.5px] uppercase tracking-[0.18em] text-neutral-500">
                {["Customer", "Email", "Address", "Total jobs", "Lifetime value"].map((h) => (
                  <th key={h} className="px-4 py-3 font-medium">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {customers.map((c) => (
                <tr key={c.id} onClick={() => setSel(c)} className="cursor-pointer border-b border-opsline/50 last:border-0 hover:bg-ink/50">
                  <td className="px-4 py-3">
                    <span className="flex items-center gap-2.5">
                      <span className="grid h-8 w-8 place-items-center rounded-full bg-live/10 font-display text-[11px] font-bold text-live">
                        {c.user?.name?.split(" ").map((w: string) => w[0]).slice(0, 2).join("") || "C"}
                      </span>
                      <span className="font-semibold text-neutral-200">{c.user?.name}</span>
                    </span>
                  </td>
                  <td className="px-4 py-3 font-mono text-[11.5px] text-neutral-400">{c.user?.email}</td>
                  <td className="px-4 py-3 text-neutral-400">{c.address || "No address saved"}</td>
                  <td className="px-4 py-3 font-mono text-neutral-300">{c._count?.jobs ?? 0}</td>
                  <td className="px-4 py-3 font-mono font-semibold text-neutral-200">{inr(c.ltv)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {customers.length === 0 && (
            <div className="p-6">
              <EmptyState icon={Search} title="No customers found" sub={`Nothing matches your search criteria. Check the spelling or clear the search.`} />
            </div>
          )}
        </div>
      )}

      <SlideOver open={!!sel} onClose={() => setSel(null)}>
        {sel && (
          <>
            <div className="flex h-14 shrink-0 items-center justify-between border-b border-opsline px-4">
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-neutral-500">Customer record</p>
              <button onClick={() => setSel(null)} className="rounded p-1.5 text-neutral-500 hover:bg-ops hover:text-neutral-200" aria-label="Close">✕</button>
            </div>
            <div className="thin-scroll flex-1 space-y-4 overflow-y-auto p-4">
              <div className="flex items-center gap-3">
                <span className="grid h-12 w-12 place-items-center rounded-full bg-live/10 font-display text-[15px] font-bold text-live">
                  {sel.user?.name?.split(" ").map((w: string) => w[0]).slice(0, 2).join("") || "C"}
                </span>
                <div>
                  <p className="font-display text-[18px] font-bold text-neutral-100">{sel.user?.name}</p>
                  <p className="font-mono text-[11px] text-neutral-500">{sel.user?.email}</p>
                  <p className="text-[11px] text-neutral-400 mt-0.5">{sel.address || "No address"}</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div className="rounded-md border border-opsline bg-ops p-3">
                  <p className="font-display text-[20px] font-bold text-neutral-50">{sel._count?.jobs ?? 0}</p>
                  <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-neutral-500">Total jobs</p>
                </div>
                <div className="rounded-md border border-opsline bg-ops p-3">
                  <p className="font-display text-[20px] font-bold text-ok">{inr(sel.ltv)}</p>
                  <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-neutral-500">Lifetime value</p>
                </div>
              </div>

              {detailLoading ? (
                <div className="flex justify-center py-6">
                  <Loader2 size={18} className="animate-spin text-signal" />
                </div>
              ) : (
                <div>
                  <p className="mb-2 font-mono text-[9.5px] uppercase tracking-[0.2em] text-neutral-500">Job history</p>
                  <div className="space-y-2">
                    {detail?.jobs?.map((j: any) => (
                      <div key={j.id} className="flex items-center gap-2 rounded-md border border-opsline bg-ops p-2.5">
                        <span className="font-mono text-[10.5px] text-neutral-500">{j.jobNumber}</span>
                        <span className="min-w-0 flex-1 truncate text-[12px] text-neutral-300">
                          {j.service?.name ?? "Custom Job"}
                        </span>
                        <span className={`rounded-[3px] border px-1.5 py-0.5 font-mono text-[9px] uppercase ${JOB_STATUS_MAP[j.status as keyof typeof JOB_STATUS_MAP]?.chip || "border-neutral-500 text-neutral-300"}`}>
                          {JOB_STATUS_MAP[j.status as keyof typeof JOB_STATUS_MAP]?.label || j.status}
                        </span>
                      </div>
                    ))}
                    {(!detail?.jobs || detail.jobs.length === 0) && (
                      <p className="rounded-md border border-dashed border-opsline p-3 text-center text-[12px] text-neutral-500">
                        No previous services found for this customer.
                      </p>
                    )}
                  </div>
                </div>
              )}

              <div>
                <p className="mb-2 flex items-center gap-1.5 font-mono text-[9.5px] uppercase tracking-[0.2em] text-neutral-500"><MessageSquarePlus size={11} /> Internal notes</p>
                <textarea value={note} onChange={(e) => setNote(e.target.value)} placeholder="Gate code, pet, preferred language…" className="h-20 w-full resize-none rounded-md border border-opsline bg-ops p-3 text-[12.5px] text-neutral-200 placeholder:text-neutral-600" />
                <button onClick={() => { if (note.trim()) { toast("ok", "Note saved", sel.user?.name); setNote(""); } }} className="btn-press mt-2 rounded-md bg-signal px-3.5 py-2 text-[12px] font-semibold text-ink hover:brightness-110">Save note</button>
              </div>
            </div>
          </>
        )}
      </SlideOver>
    </OpsShell>
  );
}
