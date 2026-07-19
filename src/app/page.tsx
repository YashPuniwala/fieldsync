"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, BadgeCheck, CalendarCheck, CreditCard, MapPin, Radar, Star, Zap, Clock3 } from "lucide-react";
import { StorefrontShell } from "@/components/shell-store";
import { PLANS, REVIEWS } from "@/lib/mock-data";

function PhoneMock() {
  return (
    <div className="relative mx-auto w-[280px] shrink-0 rounded-[2rem] border-4 border-[#26282c] bg-[#26282c] shadow-[0_30px_80px_-30px_rgba(0,0,0,0.45)]">
      <div className="overflow-hidden rounded-[1.7rem] bg-white">
        <div className="relative h-[300px]">
          <img src="/images/map-light.jpg" alt="Live tracking map" className="h-full w-full object-cover" />
          <div className="absolute left-1/2 top-[38%] -translate-x-1/2">
            <span className="ping-ring absolute -inset-4 rounded-full border-2 border-live" />
            <span className="relative block h-4 w-4 rounded-full border-[3px] border-white bg-live shadow-md" />
          </div>
          <div className="absolute left-[58%] top-[16%] h-3 w-3 rounded-full border-2 border-white bg-signal shadow" />
          <div className="absolute left-3 top-3 rounded-full bg-white/95 px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.14em] text-neutral-600 shadow">
            <span className="mr-1 inline-block h-1.5 w-1.5 rounded-full bg-live align-middle live-dot" /> Live
          </div>
        </div>
        <div className="space-y-2.5 p-3.5">
          <div className="flex items-center gap-2.5">
            <span className="grid h-10 w-10 place-items-center rounded-full font-display text-[12px] font-bold text-white" style={{ background: "hsl(16 70% 50%)" }}>RM</span>
            <div className="min-w-0 flex-1">
              <p className="text-[13px] font-semibold text-neutral-900">Raj is 8 minutes away</p>
              <p className="font-mono text-[9.5px] uppercase tracking-wider text-live">En route · #FS-2294</p>
            </div>
            <span className="rounded-full bg-[#FF6B351a] px-2 py-1 font-mono text-[10px] font-semibold text-signal">9:22 AM</span>
          </div>
          <div className="flex items-center gap-2 rounded-lg bg-[#FAF9F6] p-2.5">
            {["Confirmed", "Assigned", "En Route"].map((s, i) => (
              <div key={s} className="flex items-center gap-1.5">
                <span className={`grid h-4 w-4 place-items-center rounded-full text-[8px] font-bold ${i < 2 ? "bg-ok text-white" : "bg-live text-white"}`}>{i < 2 ? "✓" : "3"}</span>
                <span className={`font-mono text-[8px] uppercase tracking-wider ${i === 2 ? "font-semibold text-live" : "text-neutral-500"}`}>{s}</span>
                {i < 2 && <span className="h-px w-3 bg-neutral-200" />}
              </div>
            ))}
          </div>
          <button className="w-full rounded-lg bg-signal py-2.5 text-[12.5px] font-semibold text-white">Message Raj</button>
        </div>
      </div>
      <span className="absolute left-1/2 top-1.5 h-4 w-20 -translate-x-1/2 rounded-full bg-[#26282c]" />
    </div>
  );
}

const STEP_HOW = [
  { icon: CalendarCheck, t: "Book", d: "Pick a service, describe the issue, choose a slot. The concierge pre-fills the boring parts." },
  { icon: Zap, t: "Get Matched", d: "AI weighs skill, distance and today's load — then places your ticket with the best-fit pro in seconds." },
  { icon: Radar, t: "Track", d: "Watch your technician drive over on a live map. Real ETA, no “we'll be there between 9 and 6.”" },
  { icon: CreditCard, t: "Pay", d: "Approve the quote, pay on completion, get a ticket-stub receipt. Cashless end to end." },
];

export default function Landing() {
  return (
    <StorefrontShell wide>
      {/* HERO */}
      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute -right-40 -top-40 h-[480px] w-[480px] rounded-full bg-signal/10 blur-3xl" />
        <div className="grid items-center gap-10 py-14 md:grid-cols-2 md:py-20">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border sf-border px-3 py-1 font-mono text-[10px] uppercase tracking-[0.22em] sf-text2">
              <span className="live-dot h-1.5 w-1.5 rounded-full bg-live" /> 1,284 jobs dispatched this week in Bengaluru
            </p>
            <h1 className="mt-5 font-display text-[42px] font-bold leading-[1.02] tracking-tight md:text-[56px]">
              Your technician, <span className="text-live">on the map</span>, before they reach your <span className="text-signal">door</span>.
            </h1>
            <p className="sf-text2 mt-5 max-w-md text-[16px] leading-relaxed">
              FieldSync AI is the dispatch brain for electricians, plumbers, HVAC and cleaning crews — you book in a minute, our AI routes the best pro, and you watch them arrive in real time.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href="/voltedge/book" className="btn-press flex items-center gap-2 rounded-md bg-signal px-5 py-3 text-[14.5px] font-semibold text-white shadow-[0_10px_30px_-10px_#FF6B35] hover:brightness-105">
                Book a service <ArrowRight size={15} />
              </Link>
              <Link href="/pricing" className="btn-press rounded-md border sf-border sf-surface px-5 py-3 text-[14.5px] font-semibold hover:sf-text">
                Run a crew? See pricing
              </Link>
            </div>
            <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2 font-mono text-[10px] uppercase tracking-[0.18em] sf-text2">
              <span className="flex items-center gap-1.5"><BadgeCheck size={12} className="text-ok" /> Verified pros</span>
              <span className="flex items-center gap-1.5"><Clock3 size={12} className="text-warn" /> 94% on-time</span>
              <span className="flex items-center gap-1.5"><Star size={12} className="text-signal" /> 4.8 avg rating</span>
            </div>
          </div>
          <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: "easeOut" }}>
            <PhoneMock />
          </motion.div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="border-t sf-border py-16">
        <p className="font-mono text-[10px] uppercase tracking-[0.24em] sf-text2">How it works</p>
        <h2 className="mt-2 font-display text-[30px] font-bold tracking-tight">Four steps. Zero phone tag.</h2>
        <div className="relative mt-10 grid gap-6 md:grid-cols-4">
          <span className="absolute left-0 right-0 top-[26px] hidden h-px sf-inset md:block" style={{ background: "var(--sf-line)" }} />
          {STEP_HOW.map(({ icon: Icon, t, d }, i) => (
            <motion.div key={t} initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.08 }} className="relative">
              <span className={`relative z-10 grid h-[52px] w-[52px] place-items-center rounded-xl border ${i === 2 ? "border-live bg-live/10 text-live" : i === 3 ? "border-signal bg-signal/10 text-signal" : "sf-border sf-surface sf-text"}`}>
                <Icon size={20} />
                <span className="absolute -right-1.5 -top-1.5 grid h-5 w-5 place-items-center rounded-full bg-paperink font-mono text-[9px] font-bold text-paper" style={{ background: "var(--sf-text)", color: "var(--sf-bg)" }}>{i + 1}</span>
              </span>
              <p className="mt-4 font-display text-[17px] font-semibold">{t}</p>
              <p className="sf-text2 mt-1.5 text-[13px] leading-relaxed">{d}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* PRICING PREVIEW */}
      <section className="border-t sf-border py-16">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.24em] sf-text2">For businesses</p>
            <h2 className="mt-2 font-display text-[30px] font-bold tracking-tight">One board for the whole crew.</h2>
          </div>
          <Link href="/pricing" className="flex items-center gap-1 text-[13.5px] font-semibold text-signal hover:brightness-110">Full pricing <ArrowRight size={14} /></Link>
        </div>
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {PLANS.map((p) => (
            <Link key={p.name} href="/pricing" className={`card-hover rounded-xl border p-5 ${p.hot ? "border-signal shadow-[0_16px_40px_-20px_#FF6B35] sf-surface" : "sf-border sf-surface"}`}>
              {p.hot && <span className="mb-2 inline-block rounded-full bg-signal px-2 py-0.5 font-mono text-[9px] font-bold uppercase tracking-wider text-white">Most popular</span>}
              <p className="font-display text-[16px] font-bold">{p.name}</p>
              <p className="mt-1 font-display text-[30px] font-bold tracking-tight">{p.price}<span className="ml-1 font-mono text-[10px] font-normal uppercase tracking-wider sf-text2">{p.per}</span></p>
              <p className="sf-text2 mt-1 text-[12.5px]">{p.desc}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="border-t sf-border py-16">
        <p className="font-mono text-[10px] uppercase tracking-[0.24em] sf-text2">Customers</p>
        <h2 className="mt-2 font-display text-[30px] font-bold tracking-tight">People notice when a pro shows up on time.</h2>
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {REVIEWS.map((r, i) => (
            <motion.figure key={r.name} initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.08 }} className="card-hover rounded-xl border sf-border sf-surface p-5">
              <div className="flex gap-0.5 text-signal">{Array.from({ length: 5 }).map((_, k) => <Star key={k} size={13} fill="currentColor" />)}</div>
              <blockquote className="mt-3 text-[13.5px] leading-relaxed">“{r.text}”</blockquote>
              <figcaption className="mt-4 flex items-center gap-2.5">
                <span className="grid h-8 w-8 place-items-center rounded-full bg-signal/10 font-display text-[11px] font-bold text-signal">{r.name.split(" ").map((w) => w[0]).join("")}</span>
                <span>
                  <span className="block text-[12.5px] font-semibold">{r.name}</span>
                  <span className="block font-mono text-[9.5px] uppercase tracking-wider sf-text2">{r.service} · <MapPin size={9} className="inline" /> Bengaluru</span>
                </span>
              </figcaption>
            </motion.figure>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="mb-4 overflow-hidden rounded-2xl bg-paperink py-14 text-center text-paper" style={{ background: "#1D1B18", color: "#FAF9F6" }}>
        <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-live">Ready when you are</p>
        <h2 className="mx-auto mt-3 max-w-xl font-display text-[32px] font-bold leading-tight tracking-tight">Book it now — a verified pro could be at your door before lunch.</h2>
        <Link href="/voltedge/book" className="btn-press mt-7 inline-flex items-center gap-2 rounded-md bg-signal px-6 py-3.5 text-[15px] font-semibold text-white shadow-[0_12px_36px_-10px_#FF6B35] hover:brightness-105">
          Book a service <ArrowRight size={16} />
        </Link>
      </section>
    </StorefrontShell>
  );
}
