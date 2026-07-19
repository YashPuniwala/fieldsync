"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ChevronRight, PackageOpen, Plus } from "lucide-react";
import { StorefrontShell } from "@/components/shell-store";
import { Ticket } from "@/components/ticket";
import { STATUS, inr } from "@/lib/mock-data";

const UPCOMING = {
  id: "#FS-2401", customer: "Karan Bhatt", phone: "+91 99801 44321", address: "22, 4th Cross, Indiranagar",
  service: "Electrical repair — MCB trips", techId: "t5", time: "Today · 15:30", status: "confirmed" as const, price: 599,
  desc: "Main MCB trips when geyser + microwave run together.", photos: 1,
};
const PAST = [
  { id: "#FS-2190", service: "AC annual service", time: "Feb 18", status: "paid" as const, price: 1499 },
  { id: "#FS-2018", service: "Kitchen sink leak", time: "Jan 30", status: "paid" as const, price: 799 },
  { id: "#FS-1877", service: "Geyser install", time: "Dec 12", status: "cancelled" as const, price: 649 },
];

export default function CustomerDashboard() {
  return (
    <StorefrontShell>
      <div className="py-10">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.24em] sf-text2">Customer portal</p>
            <h1 className="mt-1 font-display text-[30px] font-bold tracking-tight">Hi Karan — you&apos;ve got a tech coming today.</h1>
          </div>
          <Link href="/voltedge/book" className="btn-press flex items-center gap-1.5 rounded-md bg-signal px-4 py-2.5 text-[13px] font-semibold text-white hover:brightness-105">
            <Plus size={14} /> New booking
          </Link>
        </div>

        <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} className="mt-7 max-w-xl">
          <p className="mb-2 font-mono text-[10px] uppercase tracking-[0.22em] sf-text2">Upcoming · 1 active ticket</p>
          <Ticket
            job={UPCOMING}
            tone="light"
            footer={
              <div className="flex items-center justify-between border-t sf-border bg-[var(--sf-inset)] px-3.5 py-2.5">
                <span className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider sf-text2">
                  <span className="live-dot h-1.5 w-1.5 rounded-full bg-live" /> Assignment at 15:00
                </span>
                <Link href={`/customer/jobs/${encodeURIComponent(UPCOMING.id)}`} className="btn-press flex items-center gap-1 rounded-md bg-live px-3 py-1.5 font-mono text-[10.5px] font-bold uppercase tracking-wider text-white" style={{ background: "#0d9488" }}>
                  Track live <ChevronRight size={12} />
                </Link>
              </div>
            }
          />
        </motion.div>

        <div className="mt-10 max-w-3xl">
          <p className="mb-3 font-mono text-[10px] uppercase tracking-[0.22em] sf-text2">Past jobs</p>
          <div className="divide-y rounded-xl border sf-border sf-surface" style={{ borderColor: "var(--sf-line)" }}>
            {PAST.map((j) => (
              <Link key={j.id} href={`/customer/jobs/${encodeURIComponent(j.id)}`} className="flex items-center gap-3 px-4 py-3.5 transition-colors hover:bg-[var(--sf-inset)]">
                <span className="font-mono text-[11px] sf-text2">{j.id}</span>
                <span className="min-w-0 flex-1 truncate text-[13.5px] font-medium sf-text">{j.service}</span>
                <span className="hidden font-mono text-[11px] sf-text2 sm:block">{j.time}</span>
                <span className="font-mono text-[12px] font-semibold sf-text">{inr(j.price)}</span>
                <span className={`rounded-[3px] border px-2 py-0.5 font-mono text-[9px] font-semibold uppercase tracking-[0.12em] ${STATUS[j.status].chip}`} style={{ transform: "rotate(-3deg)" }}>
                  {STATUS[j.status].label}
                </span>
                <ChevronRight size={14} className="sf-text2" />
              </Link>
            ))}
          </div>
          {PAST.length === 0 && (
            <div className="rounded-xl border border-dashed sf-border p-8 text-center">
              <PackageOpen className="mx-auto sf-text2" size={22} />
              <p className="mt-2 text-[14px] font-semibold">No jobs booked yet</p>
              <p className="sf-text2 text-[12.5px]">Your first request will show up here the moment you book.</p>
            </div>
          )}
        </div>
      </div>
    </StorefrontShell>
  );
}
