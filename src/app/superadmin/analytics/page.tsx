"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { OpsShell } from "@/components/shell-ops";
import { Panel, AreaChart, HBars } from "@/components/widgets";
import { FLAGS, REVENUE, inr } from "@/lib/mock-data";
import { useToast } from "@/lib/toast";

const KPIS = [
  { label: "Total companies", v: "7", d: "+2 this month" },
  { label: "Jobs processed · all-time", v: "7,214", d: "412 this week" },
  { label: "Platform revenue (take-rate)", v: inr(214380), d: "3% blended" },
  { label: "Gross merchandise value", v: inr(7146000), d: "+22% MoM" },
];

export default function SuperadminAnalytics() {
  const toast = useToast();
  const [flags, setFlags] = useState<Record<string, { free: boolean; pro: boolean; ent: boolean }>>(
    Object.fromEntries(FLAGS.map((f) => [f.f, { free: f.free, pro: f.pro, ent: f.ent }]))
  );

  const flip = (f: string, tier: "free" | "pro" | "ent") => {
    setFlags((m) => ({ ...m, [f]: { ...m[f], [tier]: !m[f][tier] } }));
    toast("ok", "Feature flag updated", `${f} · ${tier.toUpperCase()} tier`);
  };

  return (
    <OpsShell role="superadmin" title="Platform Analytics" crumb="Platform · All tenants">
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {KPIS.map((k, i) => (
          <motion.div key={k.label} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
            <Panel className="card-hover p-4">
              <p className="font-mono text-[9.5px] uppercase tracking-[0.2em] text-neutral-500">{k.label}</p>
              <p className="mt-1.5 font-display text-[28px] font-bold leading-none text-neutral-50">{k.v}</p>
              <p className="mt-2 font-mono text-[10px] uppercase tracking-wider text-ok">{k.d}</p>
            </Panel>
          </motion.div>
        ))}
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-5">
        <Panel className="p-4 xl:col-span-3">
          <p className="font-mono text-[9.5px] uppercase tracking-[0.2em] text-neutral-500">Platform GMV growth · 14 weeks</p>
          <div className="mt-3">
            <AreaChart data={REVENUE} color="#2DD4BF" height={180} labels={["Dec", "Jan", "Feb", "Mar"]} />
          </div>
        </Panel>
        <Panel className="p-4 xl:col-span-2">
          <p className="font-mono text-[9.5px] uppercase tracking-[0.2em] text-neutral-500">Top tenants by job volume</p>
          <div className="mt-3">
            <HBars
              items={[
                { label: "CrystalClean Co.", v: 3118, c: "#FF6B35" },
                { label: "VoltEdge Services", v: 1284, c: "#2DD4BF" },
                { label: "HomeShield Care", v: 945, c: "#3DD68C" },
                { label: "CoolAir HVAC Pro", v: 861, c: "#F5A623" },
                { label: "SparkRight Electric", v: 402, c: "#8B95A5" },
              ]}
            />
          </div>
        </Panel>
      </div>

      <Panel className="mt-4 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="font-mono text-[9.5px] uppercase tracking-[0.2em] text-neutral-500">AI feature flags · per plan tier</p>
            <p className="mt-1 text-[12px] text-neutral-400">Flip a switch and it propagates to tenant consoles within a minute.</p>
          </div>
          <span className="rounded-full border border-live/40 bg-live/10 px-2.5 py-1 font-mono text-[9.5px] uppercase tracking-wider text-live">Flags service healthy</span>
        </div>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full min-w-[560px] text-left text-[12.5px]">
            <thead>
              <tr className="border-b border-opsline font-mono text-[9.5px] uppercase tracking-[0.18em] text-neutral-500">
                <th className="py-2.5 pr-4 font-medium">Feature</th>
                <th className="py-2.5 pr-4 text-center font-medium">Free</th>
                <th className="py-2.5 pr-4 text-center font-medium">Pro</th>
                <th className="py-2.5 text-center font-medium">Enterprise</th>
              </tr>
            </thead>
            <tbody>
              {Object.entries(flags).map(([f, tiers]) => (
                <tr key={f} className="border-b border-opsline/50 last:border-0">
                  <td className="py-3 pr-4 font-semibold text-neutral-200">{f}</td>
                  {(["free", "pro", "ent"] as const).map((tier) => (
                    <td key={tier} className="py-3 pr-4 text-center last:pr-0">
                      <button
                        onClick={() => flip(f, tier)}
                        role="switch"
                        aria-checked={tiers[tier]}
                        aria-label={`${f} on ${tier}`}
                        className={`relative mx-auto block h-[20px] w-9 rounded-full border transition-colors ${tiers[tier] ? "border-live/50 bg-live/25" : "border-opsline bg-ink"}`}
                      >
                        <span className={`absolute top-[2px] h-3.5 w-3.5 rounded-full transition-all ${tiers[tier] ? "left-[19px] bg-live" : "left-[2px] bg-neutral-500"}`} />
                      </button>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
    </OpsShell>
  );
}
