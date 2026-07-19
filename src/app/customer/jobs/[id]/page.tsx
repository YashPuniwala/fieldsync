"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Check, CreditCard, MessageCircle, Phone, Send, ThumbsDown, ThumbsUp } from "lucide-react";
import { StorefrontShell } from "@/components/shell-store";
import { Stepper } from "@/components/widgets";
import { inr } from "@/lib/mock-data";
import { useToast } from "@/lib/toast";

const STEPS = [
  { label: "Requested", time: "14:02" },
  { label: "Confirmed", time: "14:06" },
  { label: "Assigned", time: "14:11" },
  { label: "En Route", time: "15:02" },
  { label: "In Progress" },
  { label: "Completed" },
  { label: "Paid" },
];

export default function TrackingPage() {
  const { id } = useParams<{ id: string }>();
  const toast = useToast();
  const jobId = decodeURIComponent(id ?? "#FS-2401");
  const [quote, setQuote] = useState<"pending" | "approved" | "declined">("pending");
  const [msgs, setMsgs] = useState<{ who: "ai" | "me"; text: string }[]>([
    { who: "ai", text: "Raj picked up your ticket and left his previous job at 15:02. I'll keep you posted here." },
  ]);
  const [draft, setDraft] = useState("");

  const send = () => {
    if (!draft.trim()) return;
    setMsgs((m) => [...m, { who: "me", text: draft }]);
    setDraft("");
    setTimeout(() => setMsgs((m) => [...m, { who: "ai", text: "Noted — I've told Raj. He's 4 minutes out and will ring the bell twice." }]), 800);
  };

  return (
    <StorefrontShell wide>
      <div className="py-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.24em] sf-text2">Live tracking · {jobId}</p>
            <h1 className="mt-1 font-display text-[28px] font-bold tracking-tight">Raj is on the way.</h1>
          </div>
          <AnimatePresence>
            {quote === "approved" && (
              <motion.span initial={{ scale: 1.8, rotate: -20, opacity: 0 }} animate={{ scale: 1, rotate: -8, opacity: 1 }} transition={{ type: "spring", stiffness: 400, damping: 18 }} className="rounded-[4px] border-[3px] border-ok px-3 py-1 font-mono text-[13px] font-bold uppercase tracking-[0.2em] text-ok" style={{ filter: "url(#stampRough)" }}>
                Quote approved
              </motion.span>
            )}
          </AnimatePresence>
        </div>

        <div className="mt-6 grid gap-5 lg:grid-cols-5">
          {/* map */}
          <div className="relative h-[380px] overflow-hidden rounded-2xl border sf-border lg:col-span-3 lg:h-[460px]">
            <img src="/images/map-light.jpg" alt="Live technician location" className="h-full w-full object-cover" />
            <svg className="absolute inset-0 h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none">
              <path d="M30,78 C40,64 44,52 58,44 S72,30 76,20" fill="none" stroke="#0d9488" strokeWidth="1" strokeDasharray="2.5 2" strokeLinecap="round" opacity="0.8" />
            </svg>
            <div className="absolute left-[30%] top-[78%] -translate-x-1/2 -translate-y-1/2">
              <span className="block h-3.5 w-3.5 rounded-full border-[3px] border-white bg-signal shadow-md" />
              <span className="mt-1.5 block -translate-x-1/3 whitespace-nowrap rounded bg-white px-2 py-0.5 font-mono text-[9px] uppercase tracking-wider text-neutral-600 shadow">Your home</span>
            </div>
            <div className="absolute left-[60%] top-[42%] -translate-x-1/2 -translate-y-1/2">
              <span className="ping-ring absolute -inset-4 rounded-full border-2" style={{ borderColor: "#0d9488" }} />
              <span className="relative block h-4 w-4 rounded-full border-[3px] border-white shadow-lg" style={{ background: "#0d9488" }} />
              <span className="mt-1.5 block -translate-x-1/4 whitespace-nowrap rounded bg-white px-2 py-0.5 font-mono text-[9px] uppercase tracking-wider text-neutral-600 shadow">Raj · moving</span>
            </div>
            <div className="absolute left-3 top-3 rounded-lg bg-white/95 px-3.5 py-2.5 shadow-md">
              <p className="flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.18em] sf-text2"><span className="live-dot h-1.5 w-1.5 rounded-full" style={{ background: "#0d9488" }} /> Live GPS</p>
              <p className="font-display text-[22px] font-bold leading-tight text-neutral-900">8 min <span className="font-mono text-[10px] font-normal uppercase tracking-wider text-neutral-500">away · 3.1 km</span></p>
            </div>
          </div>

          {/* side column */}
          <div className="space-y-4 lg:col-span-2">
            <div className="rounded-2xl border sf-border sf-surface p-4">
              <div className="flex items-center gap-3">
                <span className="grid h-11 w-11 place-items-center rounded-full font-display text-[14px] font-bold text-white" style={{ background: "hsl(16 70% 50%)" }}>RM</span>
                <div className="flex-1">
                  <p className="text-[14.5px] font-semibold">Raj Menon <span className="ml-1 font-mono text-[10px] text-signal">★ 4.9</span></p>
                  <p className="text-[11.5px] sf-text2">Master Electrician · VoltEdge Services</p>
                </div>
                <button onClick={() => toast("info", "Calling mocked", "Dialing via masked number…")} className="btn-press grid h-9 w-9 place-items-center rounded-full border sf-border sf-text hover:sf-inset" aria-label="Call technician"><Phone size={14} /></button>
              </div>
            </div>

            {quote === "pending" ? (
              <div className="rounded-2xl border sf-border sf-surface p-4">
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] sf-text2">Quote awaiting your approval</p>
                <p className="mt-2 text-[13px] leading-relaxed sf-text2">Load rebalancing on DB + one 32A MCB replacement. Parts included, 30-day workmanship warranty.</p>
                <div className="mt-3 flex items-baseline justify-between">
                  <span className="font-mono text-[11px] sf-text2">Total · pay after job</span>
                  <span className="font-display text-[26px] font-bold text-signal">{inr(749)}</span>
                </div>
                <div className="mt-3 grid grid-cols-2 gap-2">
                  <button onClick={() => { setQuote("declined"); toast("bad", "Quote declined", "Raj has been notified"); }} className="btn-press flex items-center justify-center gap-1.5 rounded-md border sf-border py-2.5 text-[13px] font-semibold"><ThumbsDown size={13} /> Decline</button>
                  <button onClick={() => { setQuote("approved"); toast("ok", "Quote approved", "Work can start on arrival"); }} className="btn-press flex items-center justify-center gap-1.5 rounded-md bg-signal py-2.5 text-[13px] font-semibold text-white"><ThumbsUp size={13} /> Approve</button>
                </div>
              </div>
            ) : (
              <div className="rounded-2xl border sf-border sf-surface p-4">
                <div className="flex items-center justify-between">
                  <p className="font-mono text-[10px] uppercase tracking-[0.2em] sf-text2">Quote {quote}</p>
                  <span className="font-display text-[20px] font-bold">{inr(749)}</span>
                </div>
                <Link href={`/customer/jobs/${encodeURIComponent(jobId)}/pay`} className="btn-press mt-3 flex w-full items-center justify-center gap-1.5 rounded-md bg-signal py-2.5 text-[13px] font-semibold text-white">
                  <CreditCard size={13} /> Pay now
                </Link>
              </div>
            )}

            <div className="rounded-2xl border sf-border sf-surface p-4">
              <p className="mb-3 font-mono text-[10px] uppercase tracking-[0.2em] sf-text2">Status timeline</p>
              <Stepper steps={STEPS} current={3} tone="light" />
            </div>

            <div className="overflow-hidden rounded-2xl border sf-border sf-surface">
              <p className="flex items-center gap-1.5 border-b sf-border px-4 py-2.5 font-mono text-[10px] uppercase tracking-[0.2em] sf-text2">
                <MessageCircle size={11} style={{ color: "#0d9488" }} /> Assistant · live
              </p>
              <div className="max-h-40 space-y-2 overflow-y-auto p-3.5 thin-scroll">
                {msgs.map((m, i) => (
                  <div key={i} className={`max-w-[88%] rounded-xl px-3 py-2 text-[12.5px] leading-relaxed ${m.who === "ai" ? "rounded-tl-sm sf-inset" : "ml-auto rounded-tr-sm text-white"}`} style={m.who === "me" ? { background: "#0d9488" } : undefined}>
                    {m.text}
                  </div>
                ))}
              </div>
              <div className="flex items-center gap-2 border-t sf-border p-2.5">
                <input value={draft} onChange={(e) => setDraft(e.target.value)} onKeyDown={(e) => e.key === "Enter" && send()} placeholder="Message the assistant…" className="min-w-0 flex-1 rounded-lg sf-inset px-3 py-2 text-[12.5px] placeholder:sf-text2" />
                <button onClick={send} className="btn-press rounded-lg p-2 text-white" style={{ background: "#0d9488" }} aria-label="Send"><Send size={14} /></button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </StorefrontShell>
  );
}
