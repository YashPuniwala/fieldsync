"use client";

import { useState } from "react";
import { Download } from "lucide-react";
import { OpsShell } from "@/components/shell-ops";
import { Panel, Kicker, Pill, AreaChart, Donut, Sparkline } from "@/components/widgets";
import { DEMAND, JOBS_BAR, REVENUE, TECHS, inr } from "@/lib/mock-data";
import { useToast } from "@/lib/toast";

const RANGES = ["7D", "14D", "30D", "Quarter"];

export default function AdminReports() {
  const toast = useToast();
  const [range, setRange] = useState("14D");
  const board = [...TECHS].sort((a, b) => b.jobsMonth - a.jobsMonth);
  const maxBar = Math.max(...JOBS_BAR);

  return (
    <OpsShell
      role="admin" title="Reports" crumb="Analytics · VoltEdge Services"
      actions={<button onClick={() => toast("ok", "Export queued", `report-${range.toLowerCase()}.pdf → email`)} className="btn-press flex items-center gap-1.5 rounded-md border border-opsline bg-ops px-3 py-1.5 text-[12px] font-semibold text-neutral-300 hover:border-neutral-500"><Download size={13} /> Export</button>}
    >
      <div className="mb-4 flex gap-2">
        {RANGES.map((r) => <Pill key={r} active={range === r} onClick={() => setRange(r)}>{r}</Pill>)}
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        <Panel className="p-4 xl:col-span-2">
          <div className="mb-2 flex items-end justify-between">
            <div>
              <Kicker>Revenue over time · {range}</Kicker>
              <p className="mt-1 font-display text-[26px] font-bold text-neutral-50">{inr(126400)} <span className="font-mono text-[11px] font-normal uppercase tracking-wider text-ok">+18%</span></p>
            </div>
            <Sparkline data={REVENUE} stroke="#FF6B35" w={110} h={30} />
          </div>
          <AreaChart data={REVENUE} color="#FF6B35" height={170} labels={["Week 1", "Week 2", "Week 3", "Now"]} />
        </Panel>

        <Panel className="p-4">
          <div className="mb-3 flex items-end justify-between">
            <div>
              <Kicker>Jobs completed per day</Kicker>
              <p className="mt-1 font-display text-[22px] font-bold text-neutral-50">58 <span className="font-mono text-[10px] font-normal uppercase tracking-wider text-neutral-500">best day</span></p>
            </div>
          </div>
          <div className="flex h-[150px] items-end gap-1.5">
            {JOBS_BAR.map((v, i) => (
              <div key={i} className="group relative flex-1">
                <div
                  className="w-full rounded-t-sm bg-live/70 transition-all duration-500 group-hover:bg-signal"
                  style={{ height: `${(v / maxBar) * 132}px` }}
                />
                <span className="pointer-events-none absolute -top-6 left-1/2 -translate-x-1/2 rounded border border-opsline bg-ink px-1.5 py-0.5 font-mono text-[9px] text-neutral-200 opacity-0 transition-opacity group-hover:opacity-100">{v}</span>
              </div>
            ))}
          </div>
          <div className="mt-1 flex justify-between font-mono text-[9px] text-neutral-600"><span>Mar 1</span><span>Mar 7</span><span>Mar 12</span></div>
        </Panel>

        <Panel className="p-4">
          <Kicker>Service demand split</Kicker>
          <div className="mt-4 flex justify-center">
            <Donut items={DEMAND} centerLabel="JOBS" />
          </div>
        </Panel>

        <Panel className="p-4 xl:col-span-2">
          <Kicker>Technician leaderboard · {range}</Kicker>
          <div className="mt-3 overflow-x-auto">
            <table className="w-full min-w-[560px] text-left text-[12.5px]">
              <thead>
                <tr className="border-b border-opsline font-mono text-[9.5px] uppercase tracking-[0.18em] text-neutral-500">
                  <th className="py-2 pr-4 font-medium">#</th><th className="py-2 pr-4 font-medium">Technician</th>
                  <th className="py-2 pr-4 font-medium">Jobs completed</th><th className="py-2 pr-4 font-medium">Rating</th>
                  <th className="py-2 pr-4 font-medium">On-time</th><th className="py-2 text-right font-medium">Revenue driven</th>
                </tr>
              </thead>
              <tbody>
                {board.map((t, i) => (
                  <tr key={t.id} className="border-b border-opsline/50 last:border-0">
                    <td className="py-2.5 pr-4 font-mono text-neutral-500">{i + 1}</td>
                    <td className="py-2.5 pr-4">
                      <span className="flex items-center gap-2">
                        <span className="grid h-7 w-7 place-items-center rounded-full font-display text-[10px] font-bold text-ink" style={{ background: `hsl(${t.hue} 70% 55%)` }}>{t.name.split(" ").map((w) => w[0]).join("")}</span>
                        <span className="font-semibold text-neutral-200">{t.name}</span>
                      </span>
                    </td>
                    <td className="py-2.5 pr-4">
                      <div className="flex items-center gap-2">
                        <div className="h-1.5 w-28 overflow-hidden rounded-full bg-ink"><div className="h-full rounded-full bg-signal" style={{ width: `${(t.jobsMonth / 45) * 100}%` }} /></div>
                        <span className="font-mono text-[11.5px] text-neutral-300">{t.jobsMonth}</span>
                      </div>
                    </td>
                    <td className="py-2.5 pr-4 font-mono text-warn">★ {t.rating}</td>
                    <td className="py-2.5 pr-4 font-mono text-neutral-300">{t.onTime}%</td>
                    <td className="py-2.5 text-right font-mono font-semibold text-neutral-200">{inr(t.jobsMonth * 1180)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
      </div>
    </OpsShell>
  );
}
