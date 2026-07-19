"use client";

import { BellRing, Zap, Star, Wallet, Route } from "lucide-react";
import { TechShell } from "@/components/shell-tech";

const ALERTS = [
  { icon: Route, c: "text-live", t: "Route re-optimized", s: "#FS-2310 moved to 11:00 — saves 18 min of driving", time: "9:41", unread: true },
  { icon: Zap, c: "text-signal", t: "New job assigned", s: "CCTV setup at Rohan Jharoka, 15:00 slot", time: "9:12", unread: true },
  { icon: Star, c: "text-warn", t: "New 5★ review", s: "“Raj was on time, clean work, zero mess.” — Geeta P.", time: "8:22", unread: true },
  { icon: Wallet, c: "text-ok", t: "Payout settled", s: "₹12,480 → HDFC ••9934 (T+1)", time: "7:15", unread: false },
];

export default function TechNotifications() {
  return (
    <TechShell title="Alerts" sub="3 unread">
      <div className="space-y-2">
        {ALERTS.map((a, i) => (
          <button key={i} className={`flex w-full items-start gap-3 rounded-lg border p-3.5 text-left transition-colors ${a.unread ? "border-live/30 bg-live/5" : "border-opsline bg-ops"}`}>
            <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-md bg-ink ${a.c}`}><a.icon size={15} /></span>
            <span className="min-w-0 flex-1">
              <span className="block text-[13px] font-semibold text-neutral-100">{a.t}</span>
              <span className="mt-0.5 block text-[11.5px] leading-snug text-neutral-400">{a.s}</span>
            </span>
            <span className="flex flex-col items-end gap-1">
              <span className="font-mono text-[9.5px] text-neutral-600">{a.time}</span>
              {a.unread && <span className="h-1.5 w-1.5 rounded-full bg-live" />}
            </span>
          </button>
        ))}
      </div>
      <p className="mt-4 flex items-center justify-center gap-1.5 font-mono text-[9.5px] uppercase tracking-[0.2em] text-neutral-600">
        <BellRing size={10} /> You&apos;re all caught up
      </p>
    </TechShell>
  );
}
