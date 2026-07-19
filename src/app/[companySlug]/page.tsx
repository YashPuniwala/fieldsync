"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, BadgeCheck, Clock3, Droplets, MapPin, Sparkles, Star, Wrench, Zap } from "lucide-react";
import { StorefrontShell } from "@/components/shell-store";
import { REVIEWS, inr } from "@/lib/mock-data";

const CAT_ICON: Record<string, typeof Zap> = { HVAC: Wrench, Electrical: Zap, Plumbing: Droplets, Cleaning: Sparkles };
const SVCS = [
  { name: "AC Repair & Gas Fill", cat: "HVAC", price: 1499, eta: "Today" },
  { name: "AC Install (Split)", cat: "HVAC", price: 2499, eta: "Tomorrow" },
  { name: "Electrical Repair", cat: "Electrical", price: 599, eta: "Today" },
  { name: "EV Charger Install", cat: "Electrical", price: 4499, eta: "This week" },
  { name: "Plumbing Repair", cat: "Plumbing", price: 799, eta: "Today" },
  { name: "Full Home Deep Clean", cat: "Cleaning", price: 5499, eta: "Tomorrow" },
];

export default function CompanyStorefront() {
  return (
    <StorefrontShell>
      {/* banner */}
      <section className="relative mt-6 overflow-hidden rounded-2xl border sf-border">
        <div className="blueprint-light absolute inset-0" />
        <div className="relative grid gap-6 p-7 md:grid-cols-[1fr_auto] md:p-10">
          <div>
            <div className="flex items-center gap-4">
              <span className="grid h-16 w-16 place-items-center rounded-xl bg-paperink font-display text-[24px] font-bold text-signal" style={{ background: "#1D1B18" }}>VE</span>
              <div>
                <h1 className="font-display text-[30px] font-bold tracking-tight text-paperink" style={{ color: "#1D1B18" }}>VoltEdge Services</h1>
                <p className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[12.5px] text-neutral-600">
                  <span className="flex items-center gap-1 text-ok"><BadgeCheck size={13} /> Background-verified crew</span>
                  <span className="flex items-center gap-1"><MapPin size={13} className="text-live" style={{ color: "#0d9488" }} /> South Bengaluru</span>
                  <span className="flex items-center gap-1 text-signal"><Star size={13} fill="currentColor" /> 4.8 (2,314)</span>
                </p>
              </div>
            </div>
            <p className="mt-5 max-w-xl text-[14.5px] leading-relaxed text-neutral-700">
              Certified electricians, HVAC techs and cleaning crews serving Bellandur, HSR, Koramangala and Whitefield since 2019. Upfront pricing, shoe covers on, mess out the door.
            </p>
            <div className="mt-4 flex flex-wrap gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-neutral-600">
              <span className="rounded-full border border-neutral-300 bg-white/70 px-2.5 py-1">34 jobs this month</span>
              <span className="flex items-center gap-1 rounded-full border border-neutral-300 bg-white/70 px-2.5 py-1"><Clock3 size={10} /> 94% on-time</span>
              <span className="rounded-full border border-neutral-300 bg-white/70 px-2.5 py-1">Responds in ~4 min</span>
            </div>
          </div>
          <div className="flex flex-col justify-center gap-3">
            <Link href="/voltedge/book" className="btn-press flex items-center justify-center gap-2 rounded-lg bg-signal px-8 py-4 font-display text-[16px] font-bold text-white shadow-[0_14px_36px_-12px_#FF6B35] hover:brightness-105">
              Book a Service <ArrowRight size={17} />
            </Link>
            <p className="text-center font-mono text-[10px] uppercase tracking-[0.18em] text-neutral-500">Next slot today · 12:00</p>
          </div>
        </div>
      </section>

      {/* services */}
      <section className="py-12">
        <h2 className="font-display text-[24px] font-bold tracking-tight">Services & upfront prices</h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {SVCS.map((s, i) => {
            const Icon = CAT_ICON[s.cat];
            return (
              <motion.div key={s.name} initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.05 }}>
                <Link href="/voltedge/book" className="card-hover block rounded-xl border sf-border sf-surface p-5">
                  <div className="flex items-start justify-between">
                    <span className="grid h-10 w-10 place-items-center rounded-lg bg-signal/10 text-signal"><Icon size={17} /></span>
                    <span className="rounded-full border sf-border px-2 py-0.5 font-mono text-[9.5px] uppercase tracking-wider sf-text2">{s.eta}</span>
                  </div>
                  <p className="mt-3.5 text-[15px] font-semibold">{s.name}</p>
                  <p className="mt-1 flex items-baseline gap-1.5">
                    <span className="font-display text-[20px] font-bold">{inr(s.price)}</span>
                    <span className="font-mono text-[9.5px] uppercase tracking-wider sf-text2">onwards · {s.cat}</span>
                  </p>
                </Link>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* reviews */}
      <section className="border-t sf-border py-12">
        <h2 className="font-display text-[24px] font-bold tracking-tight">Recent reviews</h2>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {REVIEWS.map((r) => (
            <figure key={r.name} className="rounded-xl border sf-border sf-surface p-5">
              <div className="flex gap-0.5 text-signal">{Array.from({ length: 5 }).map((_, k) => <Star key={k} size={12} fill="currentColor" />)}</div>
              <blockquote className="mt-3 text-[13px] leading-relaxed sf-text">“{r.text}”</blockquote>
              <figcaption className="mt-3 text-[12px] font-semibold">{r.name} <span className="ml-1 font-mono text-[9.5px] font-normal uppercase tracking-wider sf-text2">{r.service}</span></figcaption>
            </figure>
          ))}
        </div>
        <div className="mt-10 text-center">
          <Link href="/voltedge/book" className="btn-press inline-flex items-center gap-2 rounded-lg bg-signal px-8 py-4 font-display text-[16px] font-bold text-white shadow-[0_14px_36px_-12px_#FF6B35] hover:brightness-105">
            Book a Service <ArrowRight size={17} />
          </Link>
        </div>
      </section>
    </StorefrontShell>
  );
}
