"use client";

import { useState } from "react";
import { Shield, Percent, Flag, Globe, Save, Loader2 } from "lucide-react";
import { OpsShell } from "@/components/shell-ops";
import { Panel, Kicker } from "@/components/widgets";
import { useToast } from "@/lib/toast";

function Toggle({ on, onClick }: { on: boolean; onClick: () => void }) {
  return (
    <button onClick={onClick} role="switch" aria-checked={on} style={{ height: 22 }}
      className={`relative w-10 shrink-0 rounded-full border transition-colors ${on ? "border-live/60 bg-live/25" : "border-opsline bg-ink"}`}>
      <span className={`absolute top-0.5 h-4 w-4 rounded-full transition-all ${on ? "left-[22px] bg-live" : "left-0.5 bg-neutral-500"}`} />
    </button>
  );
}

export default function SuperadminSettings() {
  const toast = useToast();
  const [takeRate, setTakeRate] = useState(3);
  const [flags, setFlags] = useState({
    aiAutoAssign: true,
    aiQuoteDrafting: true,
    voiceNotes: false,
    anomalyDetection: false,
    dynamicPricing: true,
    pwaEnabled: true,
    maintenanceMode: false,
  });
  const [saving, setSaving] = useState(false);

  const saveSettings = async () => {
    setSaving(true);
    await new Promise((r) => setTimeout(r, 800));
    setSaving(false);
    toast("ok", "Settings saved", "Global configuration updated");
  };

  const flip = (key: keyof typeof flags) => {
    setFlags((f) => ({ ...f, [key]: !f[key] }));
  };

  return (
    <OpsShell role="superadmin" title="System Settings" crumb="Super Admin · Configuration">
      <div className="max-w-3xl space-y-4">
        {/* Platform fee */}
        <Panel className="p-5">
          <div className="flex items-center gap-2">
            <Percent size={14} className="text-signal" />
            <Kicker>Platform take-rate</Kicker>
          </div>
          <p className="mt-1.5 text-[12.5px] text-neutral-500">
            Percentage deducted from each customer payment as the FieldSync platform fee.
          </p>
          <div className="mt-4 flex items-center gap-4">
            <input
              type="number"
              value={takeRate}
              onChange={(e) => setTakeRate(Number(e.target.value))}
              min={0}
              max={20}
              step={0.5}
              className="w-24 rounded-md border border-opsline bg-ink px-3 py-2 font-mono text-[14px] text-neutral-200"
            />
            <span className="text-[14px] font-semibold text-neutral-400">%</span>
            <span className="font-mono text-[12px] text-neutral-500">
              Current: {takeRate}% per transaction
            </span>
          </div>
        </Panel>

        {/* Feature flags */}
        <Panel className="p-5">
          <div className="flex items-center gap-2">
            <Flag size={14} className="text-warn" />
            <Kicker>Feature flags</Kicker>
          </div>
          <div className="mt-3 divide-y divide-opsline/60">
            {[
              { key: "aiAutoAssign" as const, label: "AI Auto-Assign", desc: "Gemini-powered technician matching for all companies" },
              { key: "aiQuoteDrafting" as const, label: "AI Quote Drafting", desc: "Gemini-powered job quote estimation" },
              { key: "voiceNotes" as const, label: "Voice-to-Job Notes", desc: "Transcribe voice recordings into job notes (Enterprise only)" },
              { key: "anomalyDetection" as const, label: "Anomaly Detection", desc: "Detect unusual patterns in jobs and payments" },
              { key: "dynamicPricing" as const, label: "Dynamic Slot Pricing", desc: "Surge pricing during peak demand periods" },
              { key: "pwaEnabled" as const, label: "Technician PWA", desc: "Enable progressive web app mode for field crew" },
              { key: "maintenanceMode" as const, label: "Maintenance Mode", desc: "Take the platform offline for maintenance" },
            ].map(({ key, label, desc }) => (
              <div key={key} className="flex items-center justify-between py-3">
                <div>
                  <p className="text-[13px] font-semibold text-neutral-200">{label}</p>
                  <p className="text-[11.5px] text-neutral-500">{desc}</p>
                </div>
                <Toggle on={flags[key]} onClick={() => flip(key)} />
              </div>
            ))}
          </div>
        </Panel>

        {/* Plan pricing */}
        <Panel className="p-5">
          <div className="flex items-center gap-2">
            <Globe size={14} className="text-live" />
            <Kicker>Plan pricing (INR/month)</Kicker>
          </div>
          <div className="mt-3 grid gap-3 sm:grid-cols-3">
            {[{ plan: "Free", price: 0 }, { plan: "Pro", price: 1999 }, { plan: "Enterprise", price: "Custom" }].map(({ plan, price }) => (
              <div key={plan} className="space-y-1.5">
                <label className="font-mono text-[9px] uppercase tracking-widest text-neutral-500">{plan}</label>
                <input
                  defaultValue={price}
                  disabled={price === "Custom"}
                  className="w-full rounded-md border border-opsline bg-ink px-3 py-2 font-mono text-[13px] text-neutral-200 disabled:opacity-50"
                />
              </div>
            ))}
          </div>
        </Panel>

        <button
          onClick={saveSettings}
          disabled={saving}
          className="btn-press flex items-center gap-2 rounded-md bg-signal px-6 py-3 text-[13px] font-semibold text-ink disabled:opacity-60"
        >
          {saving ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
          {saving ? "Saving…" : "Save all settings"}
        </button>
      </div>
    </OpsShell>
  );
}
