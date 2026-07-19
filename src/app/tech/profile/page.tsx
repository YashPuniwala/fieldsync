"use client";

import Link from "next/link";
import { BadgeCheck, Briefcase, Clock3, FileText, LogOut, Settings, Star, Wallet } from "lucide-react";
import { TechShell } from "@/components/shell-tech";
import { inr } from "@/lib/mock-data";
import { useToast } from "@/lib/toast";

export default function TechProfile() {
  const toast = useToast();
  return (
    <TechShell title="Profile" sub="Raj Menon · Master Electrician">
      <div className="rounded-lg border border-opsline bg-ops p-4 text-center">
        <span className="mx-auto grid h-16 w-16 place-items-center rounded-full font-display text-[22px] font-bold text-ink" style={{ background: "hsl(16 70% 55%)" }}>RM</span>
        <p className="mt-2 font-display text-[18px] font-bold text-neutral-100">Raj Menon</p>
        <p className="flex items-center justify-center gap-1 text-[12px] text-ok"><BadgeCheck size={12} /> Background verified · since 2023</p>
      </div>

      <div className="mt-3 grid grid-cols-3 gap-2">
        {[
          { icon: Briefcase, v: "34", l: "Jobs/mo" },
          { icon: Star, v: "4.9", l: "Rating" },
          { icon: Clock3, v: "97%", l: "On-time" },
        ].map(({ icon: Icon, v, l }) => (
          <div key={l} className="rounded-lg border border-opsline bg-ops p-3 text-center">
            <p className="flex items-center justify-center gap-1 font-display text-[18px] font-bold text-neutral-100"><Icon size={12} className="text-live" /> {v}</p>
            <p className="font-mono text-[8.5px] uppercase tracking-[0.16em] text-neutral-500">{l}</p>
          </div>
        ))}
      </div>

      <button onClick={() => toast("info", "Earnings", "Detailed statement opens in payout app")} className="mt-3 flex w-full items-center gap-3 rounded-lg border border-ok/40 bg-ok/10 p-4 text-left">
        <Wallet size={18} className="shrink-0 text-ok" />
        <span className="flex-1">
          <span className="block text-[13px] font-semibold text-neutral-100">March earnings</span>
          <span className="font-mono text-[10.5px] text-neutral-400">Next payout Thursday</span>
        </span>
        <span className="font-display text-[18px] font-bold text-ok">{inr(38420)}</span>
      </button>

      <div className="mt-4 divide-y divide-opsline/60 rounded-lg border border-opsline bg-ops">
        {[
          { icon: FileText, l: "Documents & licenses", msg: "4 documents on file" },
          { icon: Settings, l: "App settings", msg: "Sync, units, dark mode locked on" },
        ].map(({ icon: Icon, l, msg }) => (
          <button key={l} onClick={() => toast("info", l, msg)} className="flex w-full items-center gap-3 p-3.5 text-left hover:bg-ink/40">
            <Icon size={16} className="text-neutral-500" />
            <span className="text-[13px] font-medium text-neutral-200">{l}</span>
          </button>
        ))}
        <Link href="/login" className="flex w-full items-center gap-3 p-3.5 text-left text-bad hover:bg-ink/40">
          <LogOut size={16} />
          <span className="text-[13px] font-medium">Sign out</span>
        </Link>
      </div>
    </TechShell>
  );
}
