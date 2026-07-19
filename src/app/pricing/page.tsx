"use client";

import { useState } from "react";
import { Check, Zap } from "lucide-react";
import { StorefrontShell } from "@/components/shell-store";
import { PLANS } from "@/lib/mock-data";
import { useToast } from "@/lib/toast";

const FAQ = [
  ["Is there a commission on jobs?", "No per-job commission. Flat subscription plus a 3% platform take-rate only when you use FieldSync payments (Razorpay Route payouts included)."],
  ["Can my technicians use it on basic Android phones?", "Yes — the technician app is a PWA. No app-store install, works offline-poor networks, and sips data."],
  ["What does AI Auto-Assign actually do?", "For every unassigned ticket it scores skill match, drive distance and today's workload across your crew, then places the job and explains its pick in one line."],
  ["Can I switch plans mid-month?", "Any time. We prorate to the day and your board, data and booking page carry over untouched."],
];

export default function Pricing() {
  const toast = useToast();
  const [faqOpen, setFaqOpen] = useState<number | null>(0);
  return (
    <StorefrontShell>
      <section className="py-14 text-center">
        <p className="font-mono text-[10px] uppercase tracking-[0.24em] sf-text2">Pricing</p>
        <h1 className="mx-auto mt-3 max-w-2xl font-display text-[38px] font-bold leading-tight tracking-tight md:text-[46px]">
          Pays for itself the first time a slot doesn&apos;t sit empty.
        </h1>
        <p className="sf-text2 mx-auto mt-4 max-w-md text-[15px]">Start free, upgrade when the board gets busy. Every plan includes the booking page, the ticket workflow and live tracking links.</p>
      </section>

      <div className="grid gap-5 pb-6 md:grid-cols-3">
        {PLANS.map((p) => (
          <div key={p.name} className={`card-hover relative flex flex-col rounded-2xl border p-6 ${p.hot ? "border-signal sf-surface shadow-[0_24px_60px_-24px_#FF6B35]" : "sf-border sf-surface"}`}>
            {p.hot && (
              <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-signal px-3 py-1 font-mono text-[9.5px] font-bold uppercase tracking-[0.16em] text-white">Recommended</span>
            )}
            <p className="font-display text-[17px] font-bold">{p.name}</p>
            <p className="sf-text2 mt-1 text-[12.5px]">{p.desc}</p>
            <p className="mt-4 font-display text-[40px] font-bold leading-none tracking-tight">
              {p.price}
              <span className="ml-1.5 font-mono text-[10.5px] font-normal uppercase tracking-wider sf-text2">{p.per}</span>
            </p>
            <ul className="mt-5 flex-1 space-y-2.5">
              {p.feats.map((f) => (
                <li key={f} className="flex items-start gap-2 text-[13px]">
                  <span className={`mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded-full ${p.hot ? "bg-signal/15 text-signal" : "bg-[var(--sf-inset)] sf-text2"}`}><Check size={10} strokeWidth={3} /></span>
                  {f}
                </li>
              ))}
            </ul>
            <button
              onClick={() => toast("ok", `${p.name} plan selected`, "Checkout is mocked in this demo")}
              className={`btn-press mt-6 flex items-center justify-center gap-1.5 rounded-md py-3 text-[13.5px] font-semibold ${p.hot ? "bg-signal text-white hover:brightness-105" : "border sf-border hover:sf-inset"}`}
            >
              {p.hot && <Zap size={14} />} {p.name === "Enterprise" ? "Talk to sales" : `Start with ${p.name}`}
            </button>
          </div>
        ))}
      </div>

      <section className="mx-auto max-w-2xl py-12">
        <h2 className="font-display text-[24px] font-bold tracking-tight">Fair questions</h2>
        <div className="mt-4 divide-y rounded-xl border sf-border sf-surface" style={{ borderColor: "var(--sf-line)" }}>
          {FAQ.map(([q, a], i) => (
            <div key={q}>
              <button onClick={() => setFaqOpen(faqOpen === i ? null : i)} className="flex w-full items-center justify-between gap-3 px-5 py-4 text-left text-[14px] font-semibold">
                {q}
                <span className={`font-mono text-[16px] sf-text2 transition-transform ${faqOpen === i ? "rotate-45" : ""}`}>+</span>
              </button>
              {faqOpen === i && <p className="sf-text2 px-5 pb-4 text-[13px] leading-relaxed">{a}</p>}
            </div>
          ))}
        </div>
      </section>
    </StorefrontShell>
  );
}
