"use client";

import { useMemo, useState } from "react";
import { ArrowUpDown, Download, Plus, Loader2, Search } from "lucide-react";
import { OpsShell } from "@/components/shell-ops";
import { Pill, Modal } from "@/components/widgets";
import { JobSlideOver } from "@/components/job-slide-over";
import { useJobs, useCreateJob, JOB_STATUS_MAP, inr } from "@/lib/hooks/use-jobs";
import { useToast } from "@/lib/toast";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api-client";

const FILTERS: ("all" | keyof typeof JOB_STATUS_MAP)[] = [
  "all",
  "REQUESTED",
  "CONFIRMED",
  "ASSIGNED",
  "ENROUTE",
  "INPROGRESS",
  "COMPLETED",
  "PAID",
  "CANCELLED",
];

export default function AdminJobs() {
  const toast = useToast();
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("all");
  const [q, setQ] = useState("");
  const [sortDesc, setSortDesc] = useState(true);
  const [openJobId, setOpenJobId] = useState<string | null>(null);
  const [createOpen, setCreateOpen] = useState(false);

  // Form states for job creation
  const [customerId, setCustomerId] = useState("");
  const [serviceId, setServiceId] = useState("");
  const [address, setAddress] = useState("");
  const [phone, setPhone] = useState("");
  const [description, setDescription] = useState("");
  const [scheduledAt, setScheduledAt] = useState("");
  const [price, setPrice] = useState("");

  // Fetch real jobs
  const { data: jobsData, isLoading } = useJobs({
    status: filter === "all" ? undefined : filter as any,
    search: q,
  });

  const jobs = jobsData?.jobs ?? [];

  // Fetch active services and customers for form selection
  const { data: services = [] } = useQuery<any[]>({
    queryKey: ["services"],
    queryFn: () => api.get<any[]>("/api/services").then((r) => r.data),
    enabled: createOpen,
  });

  const { data: customersData } = useQuery<{ customers: any[] }>({
    queryKey: ["customers-list"],
    queryFn: () => api.get<{ customers: any[] }>("/api/customers?limit=100").then((r) => r.data),
    enabled: createOpen,
  });

  const customers = customersData?.customers ?? [];

  const createJob = useCreateJob();

  const handleCreateJob = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerId || !serviceId || !address || !phone || !scheduledAt || !price) {
      toast("bad", "Missing fields", "Please complete all required fields");
      return;
    }

    try {
      await createJob.mutateAsync({
        customerId,
        serviceId,
        address,
        phone,
        description,
        scheduledAt: new Date(scheduledAt).toISOString(),
        price: Number(price) * 100, // paise
      });
      toast("ok", "Job created", "Ticket published and unassigned");
      setCreateOpen(false);
      // Reset form
      setCustomerId("");
      setServiceId("");
      setAddress("");
      setPhone("");
      setDescription("");
      setScheduledAt("");
      setPrice("");
    } catch (err: any) {
      toast("bad", "Creation failed", err.message);
    }
  };

  const handleCustomerChange = (id: string) => {
    setCustomerId(id);
    const cust = customers.find((c) => c.id === id);
    if (cust) {
      setAddress(cust.address || "");
    }
  };

  const handleServiceChange = (id: string) => {
    setServiceId(id);
    const svc = services.find((s) => s.id === id);
    if (svc) {
      setPrice(String(Math.round(svc.basePrice / 100)));
    }
  };

  return (
    <OpsShell
      role="admin"
      title="All Jobs"
      crumb={`Operations · ${jobs.length} jobs`}
      actions={
        <button onClick={() => setCreateOpen(true)} className="btn-press flex items-center gap-1.5 rounded-md bg-signal px-3 py-1.5 text-[12px] font-semibold text-ink hover:brightness-110">
          <Plus size={13} /> New job
        </button>
      }
    >
      <div className="no-scrollbar mb-4 flex flex-wrap gap-2 overflow-x-auto pb-1">
        {FILTERS.map((f) => (
          <Pill key={f} active={filter === f} onClick={() => setFilter(f)}>
            {f === "all" ? `All` : JOB_STATUS_MAP[f]?.label || f}
          </Pill>
        ))}
        <div className="ml-auto flex gap-2">
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Filter by name, id, area…"
            className="w-48 rounded-full border border-opsline bg-ops px-3 py-1.5 text-[12px] text-neutral-200 placeholder:text-neutral-600"
          />
        </div>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-12">
          <Loader2 size={24} className="animate-spin text-signal" />
        </div>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-opsline bg-ops">
          <table className="w-full min-w-[820px] text-left text-[12.5px]">
            <thead>
              <tr className="border-b border-opsline font-mono text-[9.5px] uppercase tracking-[0.18em] text-neutral-500">
                <th className="px-4 py-3 font-medium">Ticket</th>
                <th className="px-4 py-3 font-medium">Customer</th>
                <th className="px-4 py-3 font-medium">Service</th>
                <th className="px-4 py-3 font-medium">Technician</th>
                <th className="px-4 py-3 font-medium">Time</th>
                <th className="px-4 py-3 text-right font-medium">Value</th>
                <th className="px-4 py-3 text-right font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {jobs.map((j) => (
                <tr key={j.id} onClick={() => setOpenJobId(j.id)} className="cursor-pointer border-b border-opsline/50 transition-colors last:border-0 hover:bg-ink/50">
                  <td className="px-4 py-3 font-mono text-[11px] text-neutral-400">{j.jobNumber}</td>
                  <td className="px-4 py-3">
                    <p className="font-semibold text-neutral-200">{j.customer?.user.name}</p>
                    <p className="text-[11px] text-neutral-500">{j.address}</p>
                  </td>
                  <td className="max-w-[220px] truncate px-4 py-3 text-neutral-300">
                    {j.service?.name ?? "Custom Job"}
                  </td>
                  <td className="px-4 py-3">
                    {j.technician ? (
                      <span className="flex items-center gap-1.5 text-neutral-300">
                        <span className="h-2 w-2 rounded-full" style={{ background: `hsl(${j.technician.hue || 210} 70% 55%)` }} /> {j.technician.user.name}
                      </span>
                    ) : (
                      <span className="rounded-full border border-dashed border-signal/50 px-2 py-0.5 font-mono text-[9.5px] uppercase tracking-wider text-signal">Queue</span>
                    )}
                  </td>
                  <td className="px-4 py-3 font-mono text-[11.5px] text-neutral-400">
                    {new Date(j.scheduledAt).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}
                  </td>
                  <td className="px-4 py-3 text-right font-mono text-[11.5px] font-semibold text-neutral-200">{inr(j.price)}</td>
                  <td className="px-4 py-3 text-right">
                    <span className={`inline-block rounded-[3px] border px-2 py-0.5 font-mono text-[9.5px] font-semibold uppercase tracking-[0.12em] ${JOB_STATUS_MAP[j.status]?.chip}`}>
                      {JOB_STATUS_MAP[j.status]?.label}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {jobs.length === 0 && (
            <p className="px-4 py-12 text-center text-[13px] text-neutral-500">
              Nothing matches that filter — try widening the net or clearing the search.
            </p>
          )}
        </div>
      )}

      {openJobId && <JobSlideOver jobId={openJobId} onClose={() => setOpenJobId(null)} />}

      {/* New Job Modal */}
      <Modal open={createOpen} onClose={() => setCreateOpen(false)} title="Create Job">
        <form onSubmit={handleCreateJob} className="space-y-4 text-[12.5px]">
          <div>
            <label className="block text-neutral-400 mb-1 font-mono text-[9.5px] uppercase">Select Customer</label>
            <select
              required
              value={customerId}
              onChange={(e) => handleCustomerChange(e.target.value)}
              className="w-full rounded-md border border-opsline bg-ink px-3 py-2 text-neutral-200"
            >
              <option value="">Select customer…</option>
              {customers.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.user?.name} ({c.user?.email})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-neutral-400 mb-1 font-mono text-[9.5px] uppercase">Select Service</label>
            <select
              required
              value={serviceId}
              onChange={(e) => handleServiceChange(e.target.value)}
              className="w-full rounded-md border border-opsline bg-ink px-3 py-2 text-neutral-200"
            >
              <option value="">Select service…</option>
              {services.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} ({inr(s.basePrice)})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-neutral-400 mb-1 font-mono text-[9.5px] uppercase">Phone Number</label>
            <input
              required
              type="text"
              placeholder="+91 9876543210"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full rounded-md border border-opsline bg-ink px-3 py-2 text-neutral-200 placeholder:text-neutral-600"
            />
          </div>

          <div>
            <label className="block text-neutral-400 mb-1 font-mono text-[9.5px] uppercase">Address</label>
            <input
              required
              type="text"
              placeholder="e.g. MG Road, Indiranagar, Bengaluru"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="w-full rounded-md border border-opsline bg-ink px-3 py-2 text-neutral-200 placeholder:text-neutral-600"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-neutral-400 mb-1 font-mono text-[9.5px] uppercase">Schedule Time</label>
              <input
                required
                type="datetime-local"
                value={scheduledAt}
                onChange={(e) => setScheduledAt(e.target.value)}
                className="w-full rounded-md border border-opsline bg-ink px-3 py-2 text-neutral-200"
              />
            </div>
            <div>
              <label className="block text-neutral-400 mb-1 font-mono text-[9.5px] uppercase">Price (₹)</label>
              <input
                required
                type="text"
                placeholder="1499"
                value={price}
                onChange={(e) => setPrice(e.target.value.replace(/[^0-9]/g, ""))}
                className="w-full rounded-md border border-opsline bg-ink px-3 py-2 text-neutral-200 placeholder:text-neutral-600"
              />
            </div>
          </div>

          <div>
            <label className="block text-neutral-400 mb-1 font-mono text-[9.5px] uppercase">Special Instructions</label>
            <textarea
              placeholder="e.g. Check compressor, wear mask…"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={2}
              className="w-full rounded-md border border-opsline bg-ink px-3 py-2 text-neutral-200 placeholder:text-neutral-600 resize-none"
            />
          </div>

          <button
            type="submit"
            disabled={createJob.isPending}
            className="btn-press w-full rounded-md bg-signal py-2.5 text-[13px] font-semibold text-ink hover:brightness-110 flex items-center justify-center gap-1.5"
          >
            {createJob.isPending ? <Loader2 size={14} className="animate-spin" /> : "Publish Ticket"}
          </button>
        </form>
      </Modal>
    </OpsShell>
  );
}
