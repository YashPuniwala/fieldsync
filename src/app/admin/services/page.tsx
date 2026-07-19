"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Pencil, Plus, Trash2, Wrench, Zap, Droplets, Sparkles, Loader2 } from "lucide-react";
import { OpsShell } from "@/components/shell-ops";
import { Modal, Kicker } from "@/components/widgets";
import { inr } from "@/lib/hooks/use-jobs";
import { useToast } from "@/lib/toast";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api-client";

const CAT_ICON: Record<string, typeof Zap> = { HVAC: Wrench, Electrical: Zap, Plumbing: Droplets, Cleaning: Sparkles };
const CAT_COLOR: Record<string, string> = { HVAC: "#2DD4BF", Electrical: "#FF6B35", Plumbing: "#3DD68C", Cleaning: "#F5A623" };

export default function AdminServices() {
  const toast = useToast();
  const queryClient = useQueryClient();

  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [cat, setCat] = useState("Electrical");
  const [desc, setDesc] = useState("");

  const [editingSvc, setEditingSvc] = useState<any | null>(null);
  const [editName, setEditName] = useState("");
  const [editPrice, setEditPrice] = useState("");
  const [editCat, setEditCat] = useState("Electrical");
  const [editDesc, setEditDesc] = useState("");

  const [confirmDel, setConfirmDel] = useState<any | null>(null);

  // Fetch real services
  const { data: services = [], isLoading } = useQuery<any[]>({
    queryKey: ["services"],
    queryFn: () => api.get<any[]>("/api/services").then((r) => r.data),
  });

  // Create mutation
  const createService = useMutation({
    mutationFn: (data: { name: string; category: string; basePrice: number; durationMins?: number; description?: string }) =>
      api.post("/api/services", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["services"] });
      toast("ok", "Service published", "Now bookable on your storefront");
      setOpen(false);
      setName("");
      setPrice("");
      setCat("Electrical");
      setDesc("");
    },
    onError: (err: any) => {
      toast("bad", "Failed to create", err.message);
    }
  });

  // Update mutation
  const updateService = useMutation({
    mutationFn: ({ id, ...data }: { id: string; name?: string; category?: string; basePrice?: number; description?: string }) =>
      api.patch(`/api/services/${id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["services"] });
      toast("ok", "Service updated", "Service details have been saved");
      setEditingSvc(null);
    },
    onError: (err: any) => {
      toast("bad", "Failed to update", err.message);
    }
  });

  // Delete mutation
  const deleteService = useMutation({
    mutationFn: (id: string) => api.delete(`/api/services/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["services"] });
      toast("bad", "Service removed", "The service has been removed from catalog");
      setConfirmDel(null);
    },
    onError: (err: any) => {
      toast("bad", "Failed to delete", err.message);
    }
  });

  const handleEditOpen = (s: any) => {
    setEditingSvc(s);
    setEditName(s.name);
    setEditPrice(String(Math.round(s.basePrice / 100)));
    setEditCat(s.category);
    setEditDesc(s.description || "");
  };

  return (
    <OpsShell role="admin" title="Service Catalog" crumb={`Operations · ${services.length} services`}>
      {isLoading ? (
        <div className="flex justify-center py-12">
          <Loader2 size={24} className="animate-spin text-signal" />
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {services.map((s, i) => {
            const Icon = CAT_ICON[s.category] ?? Wrench;
            return (
              <motion.div key={s.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }} className="card-hover rounded-lg border border-opsline bg-ops p-4">
                <div className="flex items-start justify-between">
                  <span className="grid h-9 w-9 place-items-center rounded-md" style={{ background: `${CAT_COLOR[s.category] || "#A78BFA"}1a`, color: CAT_COLOR[s.category] || "#A78BFA" }}>
                    <Icon size={16} />
                  </span>
                  <div className="flex gap-1">
                    <button onClick={() => handleEditOpen(s)} className="btn-press rounded p-1.5 text-neutral-500 hover:bg-ink hover:text-neutral-200" aria-label={`Edit ${s.name}`}><Pencil size={13} /></button>
                    <button onClick={() => setConfirmDel(s)} className="btn-press rounded p-1.5 text-neutral-500 hover:bg-ink hover:text-bad" aria-label={`Delete ${s.name}`}><Trash2 size={13} /></button>
                  </div>
                </div>
                <p className="mt-3 text-[13.5px] font-semibold leading-snug text-neutral-100">{s.name}</p>
                <p className="mt-0.5 font-mono text-[10px] uppercase tracking-wider text-neutral-500">
                  {s.category} · {s._count?.jobs ?? 0} jobs total
                </p>
                {s.description && (
                  <p className="mt-2 text-[11.5px] text-neutral-400 line-clamp-2">{s.description}</p>
                )}
                <div className="mt-3 flex items-center justify-between border-t border-opsline/70 pt-2.5">
                  <Kicker>Base price</Kicker>
                  <span className="font-display text-[16px] font-bold text-neutral-50">{inr(s.basePrice)}</span>
                </div>
              </motion.div>
            );
          })}
          <button
            onClick={() => setOpen(true)}
            className="btn-press grid min-h-[168px] place-items-center rounded-lg border-2 border-dashed border-opsline text-neutral-500 transition-colors hover:border-signal/60 hover:text-signal"
          >
            <span className="flex flex-col items-center gap-2">
              <span className="grid h-10 w-10 place-items-center rounded-full border border-dashed border-current"><Plus size={17} /></span>
              <span className="font-mono text-[10.5px] uppercase tracking-[0.18em]">Add service</span>
            </span>
          </button>
        </div>
      )}

      {/* New Service Modal */}
      <Modal open={open} onClose={() => setOpen(false)} title="New service">
        <form onSubmit={(e) => {
          e.preventDefault();
          if (!name.trim() || !price) { toast("bad", "Missing details", "Name and base price required"); return; }
          createService.mutate({
            name,
            category: cat,
            basePrice: Number(price) * 100, // to paise
            description: desc,
          });
        }} className="space-y-3">
          <label className="block">
            <span className="mb-1 block font-mono text-[9.5px] uppercase tracking-[0.18em] text-neutral-500">Service name</span>
            <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. AC Deep Clean" className="w-full rounded-md border border-opsline bg-ink px-3 py-2 text-[13px] text-neutral-200 placeholder:text-neutral-600" />
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className="block">
              <span className="mb-1 block font-mono text-[9.5px] uppercase tracking-[0.18em] text-neutral-500">Category</span>
              <select value={cat} onChange={(e) => setCat(e.target.value)} className="w-full rounded-md border border-opsline bg-ink px-3 py-2 text-[13px] text-neutral-200">
                {Object.keys(CAT_ICON).map((c) => <option key={c}>{c}</option>)}
              </select>
            </label>
            <label className="block">
              <span className="mb-1 block font-mono text-[9.5px] uppercase tracking-[0.18em] text-neutral-500">Base price (₹)</span>
              <input required value={price} onChange={(e) => setPrice(e.target.value.replace(/[^0-9]/g, ""))} placeholder="1499" inputMode="numeric" className="w-full rounded-md border border-opsline bg-ink px-3 py-2 text-[13px] text-neutral-200 placeholder:text-neutral-600" />
            </label>
          </div>
          <label className="block">
            <span className="mb-1 block font-mono text-[9.5px] uppercase tracking-[0.18em] text-neutral-500">Description</span>
            <textarea value={desc} onChange={(e) => setDesc(e.target.value)} placeholder="Provide short details about the service" rows={2} className="w-full rounded-md border border-opsline bg-ink px-3 py-2 text-[13px] text-neutral-200 placeholder:text-neutral-600 resize-none" />
          </label>
          <button
            type="submit"
            disabled={createService.isPending}
            className="btn-press w-full rounded-md bg-signal py-2.5 text-[13px] font-semibold text-ink hover:brightness-110 flex items-center justify-center gap-1.5"
          >
            {createService.isPending ? <Loader2 size={14} className="animate-spin" /> : "Publish service"}
          </button>
        </form>
      </Modal>

      {/* Edit Service Modal */}
      <Modal open={!!editingSvc} onClose={() => setEditingSvc(null)} title="Edit service">
        <form onSubmit={(e) => {
          e.preventDefault();
          if (!editName.trim() || !editPrice) { toast("bad", "Missing details", "Name and base price required"); return; }
          updateService.mutate({
            id: editingSvc.id,
            name: editName,
            category: editCat,
            basePrice: Number(editPrice) * 100, // to paise
            description: editDesc,
          });
        }} className="space-y-3">
          <label className="block">
            <span className="mb-1 block font-mono text-[9.5px] uppercase tracking-[0.18em] text-neutral-500">Service name</span>
            <input required value={editName} onChange={(e) => setEditName(e.target.value)} placeholder="e.g. AC Deep Clean" className="w-full rounded-md border border-opsline bg-ink px-3 py-2 text-[13px] text-neutral-200" />
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className="block">
              <span className="mb-1 block font-mono text-[9.5px] uppercase tracking-[0.18em] text-neutral-500">Category</span>
              <select value={editCat} onChange={(e) => setEditCat(e.target.value)} className="w-full rounded-md border border-opsline bg-ink px-3 py-2 text-[13px] text-neutral-200">
                {Object.keys(CAT_ICON).map((c) => <option key={c}>{c}</option>)}
              </select>
            </label>
            <label className="block">
              <span className="mb-1 block font-mono text-[9.5px] uppercase tracking-[0.18em] text-neutral-500">Base price (₹)</span>
              <input required value={editPrice} onChange={(e) => setEditPrice(e.target.value.replace(/[^0-9]/g, ""))} placeholder="1499" inputMode="numeric" className="w-full rounded-md border border-opsline bg-ink px-3 py-2 text-[13px] text-neutral-200" />
            </label>
          </div>
          <label className="block">
            <span className="mb-1 block font-mono text-[9.5px] uppercase tracking-[0.18em] text-neutral-500">Description</span>
            <textarea value={editDesc} onChange={(e) => setEditDesc(e.target.value)} placeholder="Provide short details about the service" rows={2} className="w-full rounded-md border border-opsline bg-ink px-3 py-2 text-[13px] text-neutral-200 resize-none" />
          </label>
          <button
            type="submit"
            disabled={updateService.isPending}
            className="btn-press w-full rounded-md bg-signal py-2.5 text-[13px] font-semibold text-ink hover:brightness-110 flex items-center justify-center gap-1.5"
          >
            {updateService.isPending ? <Loader2 size={14} className="animate-spin" /> : "Save changes"}
          </button>
        </form>
      </Modal>

      {/* Delete Service Modal */}
      <Modal open={!!confirmDel} onClose={() => setConfirmDel(null)} title="Remove service?">
        <p className="text-[13px] leading-relaxed text-neutral-400">
          <span className="font-semibold text-neutral-200">{confirmDel?.name}</span> will be removed from your booking page. Existing jobs keep their history.
        </p>
        <div className="mt-5 flex gap-2">
          <button onClick={() => setConfirmDel(null)} className="btn-press flex-1 rounded-md border border-opsline py-2 text-[13px] font-semibold text-neutral-300 hover:border-neutral-500">Keep it</button>
          <button
            onClick={() => {
              deleteService.mutate(confirmDel.id);
            }}
            disabled={deleteService.isPending}
            className="btn-press flex-1 rounded-md bg-bad py-2 text-[13px] font-semibold text-white hover:brightness-110 flex items-center justify-center gap-1.5"
          >
            {deleteService.isPending ? <Loader2 size={14} className="animate-spin" /> : "Remove"}
          </button>
        </div>
      </Modal>
    </OpsShell>
  );
}
