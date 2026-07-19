"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { MapPin, Star, Timer, Briefcase, Plus, Loader2 } from "lucide-react";
import { OpsShell } from "@/components/shell-ops";
import { Modal, Panel } from "@/components/widgets";
import { useToast } from "@/lib/toast";
import { useTechnicians, useUpdateTechnicianAvailability, AVAIL_MAP } from "@/lib/hooks/use-technicians";
import { useRegister } from "@/lib/hooks/use-auth";
import { useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api-client";

export default function AdminTechnicians() {
  const toast = useToast();
  const queryClient = useQueryClient();
  const [invite, setInvite] = useState(false);
  const [inviteName, setInviteName] = useState("");
  const [inviteEmail, setInviteEmail] = useState("");

  const { data: techs = [], isLoading } = useTechnicians();
  const toggleAvail = useUpdateTechnicianAvailability();

  const cycle = (id: string, current: string) => {
    const next = current === "AVAILABLE" ? "BUSY" : current === "BUSY" ? "OFF" : "AVAILABLE";
    toggleAvail.mutate(
      { id, availability: next },
      {
        onSuccess: (data) => {
          toast("ok", `${data.user.name} → ${next.toLowerCase()}`, "Availability updated");
        },
      }
    );
  };

  const handleInvite = async () => {
    if (!inviteName || !inviteEmail) {
      toast("bad", "Error", "Name and Email are required");
      return;
    }

    try {
      await api.post("/api/users", {
        name: inviteName,
        email: inviteEmail,
        role: "TECHNICIAN",
      });
      toast("ok", "Invite sent", "Invitation email sent to technician");
      setInvite(false);
      setInviteName("");
      setInviteEmail("");
      queryClient.invalidateQueries({ queryKey: ["technicians"] });
    } catch (err: any) {
      toast("bad", "Failed to invite", err.message);
    }
  };

  return (
    <OpsShell
      role="admin"
      title="Technicians"
      crumb={`Team · ${techs.filter((t) => t.availability === "AVAILABLE").length} available now`}
      actions={
        <button
          onClick={() => setInvite(true)}
          className="btn-press flex items-center gap-1.5 rounded-md bg-signal px-3 py-1.5 text-[12px] font-semibold text-ink hover:brightness-110"
        >
          <Plus size={13} /> Invite tech
        </button>
      }
    >
      {isLoading ? (
        <div className="flex justify-center py-12">
          <Loader2 size={24} className="animate-spin text-signal" />
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {techs.map((t, i) => (
            <motion.div
              key={t.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="card-hover rounded-lg border border-opsline bg-ops p-4"
            >
              <div className="flex items-start gap-3">
                <span
                  className="relative grid h-12 w-12 shrink-0 place-items-center rounded-full font-display text-[15px] font-bold text-ink"
                  style={{ background: `hsl(${t.hue} 70% 55%)` }}
                >
                  {t.user.name.split(" ").map((w) => w[0]).join("")}
                  <span
                    className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-ops"
                    style={{ background: AVAIL_MAP[t.availability].dot }}
                  />
                </span>
                <div className="min-w-0 flex-1">
                  <Link href={`/admin/technicians/${t.id}`} className="font-display text-[15px] font-semibold text-neutral-100 hover:text-live">
                    {t.user.name}
                  </Link>
                  <p className="text-[11.5px] text-neutral-500">{t.skills.join(", ") || "General Crew"}</p>
                  <button
                    onClick={() => cycle(t.id, t.availability)}
                    className="mt-1.5 flex items-center gap-1.5 rounded-full border border-opsline bg-ink px-2 py-0.5 font-mono text-[9.5px] uppercase tracking-wider text-neutral-400 hover:border-neutral-500"
                  >
                    <span className="h-1.5 w-1.5 rounded-full" style={{ background: AVAIL_MAP[t.availability].dot }} />{" "}
                    {AVAIL_MAP[t.availability].label}
                  </button>
                </div>
              </div>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {t.skills.map((s) => (
                  <span key={s} className="rounded-full border border-opsline bg-ink px-2 py-0.5 text-[10.5px] text-neutral-400">
                    {s}
                  </span>
                ))}
              </div>
              <div className="mt-3 flex items-center gap-2.5">
                <div className="relative h-14 flex-1 overflow-hidden rounded-md border border-opsline">
                  <div className="h-full w-full bg-ink/30 opacity-70" />
                  <span className="ping-ring absolute left-1/2 top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full border border-live" />
                  <span className="absolute left-1/2 top-1/2 h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-live" />
                </div>
                <div>
                  <p className="flex items-center gap-1 text-[11px] text-neutral-400">
                    <MapPin size={10} /> {t.zone || "HQ Zone"}
                  </p>
                  <p className="font-mono text-[9px] uppercase tracking-wider text-neutral-600">Service zone</p>
                </div>
              </div>
              <div className="mt-3 grid grid-cols-3 divide-x divide-opsline border-t border-opsline/70 pt-3 text-center">
                {[
                  { icon: Briefcase, v: String(t.jobsMonth), l: "Jobs/mo" },
                  { icon: Star, v: t.rating.toFixed(1), l: "Rating" },
                  { icon: Timer, v: `${t.onTimePercent}%`, l: "On-time" },
                ].map(({ icon: Icon, v, l }) => (
                  <div key={l}>
                    <p className="flex items-center justify-center gap-1 font-display text-[15px] font-bold text-neutral-100">
                      <Icon size={11} className="text-live" /> {v}
                    </p>
                    <p className="font-mono text-[8.5px] uppercase tracking-[0.16em] text-neutral-600">{l}</p>
                  </div>
                ))}
              </div>
            </motion.div>
          ))}
        </div>
      )}

      <Modal open={invite} onClose={() => setInvite(false)} title="Invite technician">
        <div className="space-y-3">
          <input
            placeholder="Full name"
            value={inviteName}
            onChange={(e) => setInviteName(e.target.value)}
            className="w-full rounded-md border border-opsline bg-ink px-3 py-2 text-[13px] text-neutral-200 placeholder:text-neutral-600"
          />
          <input
            placeholder="Email address"
            value={inviteEmail}
            onChange={(e) => setInviteEmail(e.target.value)}
            className="w-full rounded-md border border-opsline bg-ink px-3 py-2 text-[13px] text-neutral-200 placeholder:text-neutral-600"
          />
          <button
            onClick={handleInvite}
            className="btn-press w-full rounded-md bg-signal py-2.5 text-[13px] font-semibold text-ink hover:brightness-110"
          >
            Send invite
          </button>
        </div>
      </Modal>
    </OpsShell>
  );
}
