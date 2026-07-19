"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Building2, Eye, Loader2, Search } from "lucide-react";
import { OpsShell } from "@/components/shell-ops";
import { Modal, Panel } from "@/components/widgets";
import { useToast } from "@/lib/toast";
import { api } from "@/lib/api-client";
import Link from "next/link";
import { useRouter } from "next/navigation";

const planColor: Record<string, string> = {
  FREE: "text-neutral-400 border-neutral-500/50",
  PRO: "text-live border-live/50",
  ENTERPRISE: "text-signal border-signal/50"
};

const payoutColor: Record<string, string> = {
  CONNECTED: "text-ok",
  PENDING: "text-warn",
  NOT_CONNECTED: "text-bad"
};

interface Company {
  id: string;
  name: string;
  slug: string;
  city: string;
  plan: string;
  razorpayStatus: string;
  isActive: boolean;
  _count?: {
    technicians: number;
    jobs: number;
  };
}

export default function SuperadminCompanies() {
  const toast = useToast();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [pending, setPending] = useState<Company | null>(null);

  // Creation form states
  const [createOpen, setCreateOpen] = useState(false);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [slugEdited, setSlugEdited] = useState(false);
  const [city, setCity] = useState("");
  const [plan, setPlan] = useState("FREE");

  const { data, isLoading } = useQuery({
    queryKey: ["companies", search],
    queryFn: () => api.get<{ companies: Company[]; total: number }>("/api/companies").then((r) => r.data),
  });

  const companies = data?.companies ?? [];
  
  const createCompany = useMutation({
    mutationFn: (data: { name: string; slug: string; city?: string; plan?: string }) =>
      api.post<{ id: string }>("/api/companies", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["companies"] });
      toast("ok", "Company created", "New tenant added successfully");
      setCreateOpen(false);
      setName("");
      setSlug("");
      setSlugEdited(false);
      setCity("");
      setPlan("FREE");
    },
    onError: (err: any) => {
      toast("bad", "Creation failed", err.message);
    }
  });

  const updateCompany = useMutation({
    mutationFn: ({ id, ...data }: { id: string } & Partial<Company>) =>
      api.patch(`/api/companies/${id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["companies"] });
      toast("ok", "Company updated", "Tenant status changed");
      setPending(null);
    },
    onError: (err: any) => {
      toast("bad", "Failed to update", err.message);
    }
  });

  const handleImpersonate = async (company: Company) => {
    try {
      toast("info", "Impersonation", `Opening ${company.name} ops console…`);
      await api.post(`/api/companies/${company.id}/impersonate`, {});
      router.push("/admin/dashboard");
    } catch (err: any) {
      toast("bad", "Impersonation failed", err.message);
    }
  };

  const toggleActive = (company: Company) => {
    updateCompany.mutate({ id: company.id, isActive: !company.isActive });
  };

  return (
    <OpsShell role="superadmin" title="Tenant Companies" crumb={`Platform · ${companies.length} tenants`}>
      <div className="mb-4 flex max-w-3xl items-center justify-between gap-4">
        <input
          placeholder="Search companies by name or slug..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full max-w-md rounded-md border border-opsline bg-ops px-3 py-2 text-[12.5px] text-neutral-200 placeholder:text-neutral-600"
        />
        <button
          onClick={() => setCreateOpen(true)}
          className="btn-press inline-flex items-center gap-1.5 rounded-md bg-signal px-3.5 py-2 text-[12.5px] font-semibold text-white hover:opacity-90"
        >
          + Create Company
        </button>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 size={24} className="animate-spin text-signal" />
        </div>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-opsline bg-ops">
          <table className="w-full min-w-[860px] text-left text-[12.5px]">
            <thead>
              <tr className="border-b border-opsline font-mono text-[9.5px] uppercase tracking-[0.18em] text-neutral-500">
                {["Company", "Plan", "Technicians", "Jobs processed", "Payout account", "Status", ""].map((h) => (
                  <th key={h} className="px-4 py-3 font-medium">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {companies.map((c) => (
                <tr key={c.id} className="border-b border-opsline/50 last:border-0 hover:bg-ink/50">
                  <td className="px-4 py-3">
                    <Link href={`/superadmin/companies/${c.id}`} className="flex items-center gap-2.5 hover:opacity-85">
                      <span className="grid h-8 w-8 place-items-center rounded-md bg-signal/10 font-display text-[10.5px] font-bold text-signal">
                        {c.name.split(" ").map((w) => w[0]).slice(0, 2).join("")}
                      </span>
                      <span>
                        <span className="block font-semibold text-neutral-200">{c.name}</span>
                        <span className="font-mono text-[10px] text-neutral-500">{c.city}</span>
                      </span>
                    </Link>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`rounded-[3px] border px-2 py-0.5 font-mono text-[9.5px] uppercase tracking-wider ${planColor[c.plan] ?? "text-neutral-400"}`}>
                      {c.plan}
                    </span>
                  </td>
                  <td className="px-4 py-3 font-mono text-neutral-300">{c._count?.technicians ?? 0}</td>
                  <td className="px-4 py-3 font-mono text-neutral-300">{(c._count?.jobs ?? 0).toLocaleString("en-IN")}</td>
                  <td className={`px-4 py-3 font-mono text-[11px] ${payoutColor[c.razorpayStatus] ?? "text-neutral-400"}`}>
                    {c.razorpayStatus.replace("_", " ")}
                  </td>
                  <td className="px-4 py-3">
                    <button
                      onClick={() => (c.isActive ? setPending(c) : toggleActive(c))}
                      role="switch"
                      aria-checked={c.isActive}
                      className={`relative h-[22px] w-10 rounded-full border transition-colors ${c.isActive ? "border-ok/50 bg-ok/20" : "border-opsline bg-ink"}`}
                    >
                      <span className={`absolute top-0.5 h-4 w-4 rounded-full transition-all ${c.isActive ? "left-[21px] bg-ok" : "left-0.5 bg-neutral-500"}`} />
                    </button>
                    <span className={`ml-2 font-mono text-[10px] uppercase ${c.isActive ? "text-ok" : "text-bad"}`}>
                      {c.isActive ? "Active" : "Suspended"}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      onClick={() => handleImpersonate(c)}
                      className="btn-press inline-flex items-center gap-1 rounded-md border border-opsline bg-ink px-2.5 py-1.5 text-[11px] font-semibold text-neutral-300 hover:border-neutral-500"
                    >
                      <Eye size={11} /> Impersonate
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal open={!!pending} onClose={() => setPending(null)} title="Suspend company?">
        <p className="text-[13px] leading-relaxed text-neutral-400">
          <span className="font-semibold text-neutral-200">{pending?.name}</span> loses booking-page, console and technician-app access immediately. Their data is kept for 90 days.
        </p>
        <div className="mt-5 flex gap-2">
          <button onClick={() => setPending(null)} className="btn-press flex-1 rounded-md border border-opsline py-2 text-[13px] font-semibold text-neutral-300">Keep active</button>
          <button
            onClick={() => pending && toggleActive(pending)}
            className="btn-press flex-1 rounded-md bg-bad py-2 text-[13px] font-semibold text-white"
          >
            Suspend tenant
          </button>
        </div>
      </Modal>

      <Modal open={createOpen} onClose={() => setCreateOpen(false)} title="Create New Company">
        <form onSubmit={(e) => {
          e.preventDefault();
          if (!name || !slug) {
            toast("bad", "Required fields", "Name and slug are required");
            return;
          }
          createCompany.mutate({ name, slug, city, plan });
        }} className="space-y-4 text-[12.5px]">
          <div>
            <label className="block text-neutral-400 mb-1 font-mono text-[10px] uppercase">Company Name</label>
            <input
              required
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (!slugEdited) {
                  setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-").replace(/-+/g, "-").replace(/^-|-$/g, ""));
                }
              }}
              placeholder="e.g. VoltEdge Services"
              className="w-full rounded-md border border-opsline bg-ops px-3 py-2 text-neutral-200"
            />
          </div>
          <div>
            <label className="block text-neutral-400 mb-1 font-mono text-[10px] uppercase">Slug</label>
            <input
              required
              value={slug}
              onChange={(e) => {
                setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-"));
                setSlugEdited(true);
              }}
              placeholder="voltedge"
              className="w-full rounded-md border border-opsline bg-ops px-3 py-2 text-neutral-200 font-mono"
            />
          </div>
          <div>
            <label className="block text-neutral-400 mb-1 font-mono text-[10px] uppercase">City</label>
            <input
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="e.g. Bengaluru"
              className="w-full rounded-md border border-opsline bg-ops px-3 py-2 text-neutral-200"
            />
          </div>
          <div>
            <label className="block text-neutral-400 mb-1 font-mono text-[10px] uppercase">Plan Level</label>
            <select
              value={plan}
              onChange={(e) => setPlan(e.target.value)}
              className="w-full rounded-md border border-opsline bg-ops px-3 py-2 text-neutral-200"
            >
              <option value="FREE">FREE</option>
              <option value="PRO">PRO</option>
              <option value="ENTERPRISE">ENTERPRISE</option>
            </select>
          </div>
          <div className="pt-4 flex gap-2">
            <button type="button" onClick={() => setCreateOpen(false)} className="btn-press flex-1 rounded-md border border-opsline py-2 text-neutral-300">Cancel</button>
            <button
              type="submit"
              disabled={createCompany.isPending}
              className="btn-press flex-1 rounded-md bg-signal py-2 text-white font-semibold flex items-center justify-center gap-1.5"
            >
              {createCompany.isPending ? <Loader2 size={14} className="animate-spin" /> : "Create Tenant"}
            </button>
          </div>
        </form>
      </Modal>

      <p className="mt-4 flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.18em] text-neutral-600">
        <Building2 size={11} /> {companies.filter((r) => r.isActive).length} active · {companies.filter((r) => !r.isActive).length} suspended
      </p>
    </OpsShell>
  );
}
