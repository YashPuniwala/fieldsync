"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { motion } from "framer-motion";
import { ArrowLeft, CreditCard, Download, Landmark, Loader2, ShieldCheck, Wallet } from "lucide-react";
import { StorefrontShell } from "@/components/shell-store";
import { inr } from "@/lib/mock-data";
import { useToast } from "@/lib/toast";

const LINES: [string, number][] = [
  ["Electrical repair — labour + visit", 599],
  ["32A MCB (part)", 120],
  ["Convenience fee", 30],
];

export default function PayPage() {
  const { id } = useParams<{ id: string }>();
  const toast = useToast();
  const jobId = decodeURIComponent(id ?? "#FS-2401");
  const [state, setState] = useState<"idle" | "busy" | "done">("idle");
  const [method, setMethod] = useState("upi");
  const total = LINES.reduce((s, [, v]) => s + v, 0);

  const pay = () => {
    setState("busy");
    setTimeout(() => { setState("done"); toast("ok", "Payment captured", `${inr(total)} via Razorpay`); }, 1500);
  };

  return (
    <StorefrontShell>
      <div className="mx-auto max-w-md py-10">
        <Link href={`/customer/jobs/${encodeURIComponent(jobId)}`} className="mb-6 inline-flex items-center gap-1 text-[12.5px] font-semibold sf-text2 hover:text-signal"><ArrowLeft size={13} /> Back to tracking</Link>

        {state !== "done" ? (
          <>
            <h1 className="font-display text-[26px] font-bold tracking-tight">Checkout</h1>
            <p className="sf-text2 mt-1 font-mono text-[11px] uppercase tracking-wider">{jobId} · VoltEdge Services</p>

            <div className="mt-6 rounded-xl border sf-border sf-surface p-5">
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] sf-text2">Order summary</p>
              <div className="mt-3 space-y-2 text-[13px]">
                {LINES.map(([l, v]) => (
                  <div key={l as string} className="flex justify-between"><span className="sf-text2">{l}</span><span className="font-mono">{inr(v as number)}</span></div>
                ))}
              </div>
              <div className="mt-3 flex justify-between border-t sf-border pt-3">
                <span className="font-semibold">Total</span>
                <span className="font-display text-[24px] font-bold text-signal">{inr(total)}</span>
              </div>
            </div>

            <p className="mb-2 mt-6 font-mono text-[10px] uppercase tracking-[0.2em] sf-text2">Payment method</p>
            <div className="space-y-2">
              {[
                { id: "upi", icon: Wallet, l: "UPI", s: "GPay, PhonePe, Paytm" },
                { id: "card", icon: CreditCard, l: "Card", s: "Visa, Mastercard, RuPay" },
                { id: "nb", icon: Landmark, l: "NetBanking", s: "All major banks" },
              ].map(({ id: m, icon: Icon, l, s }) => (
                <button key={m} onClick={() => setMethod(m)} className={`flex w-full items-center gap-3 rounded-xl border p-3.5 text-left transition-colors ${method === m ? "border-signal bg-signal/5" : "sf-border sf-surface"}`}>
                  <Icon size={17} className={method === m ? "text-signal" : "sf-text2"} />
                  <span className="flex-1"><span className="block text-[13.5px] font-semibold">{l}</span><span className="block text-[11.5px] sf-text2">{s}</span></span>
                  <span className={`h-4 w-4 rounded-full border-2 ${method === m ? "border-signal bg-signal" : "sf-border"}`} />
                </button>
              ))}
            </div>

            <button onClick={pay} disabled={state === "busy"} className="btn-press mt-6 flex w-full items-center justify-center gap-2 rounded-lg bg-signal py-3.5 font-display text-[15px] font-bold text-white shadow-[0_12px_32px_-12px_#FF6B35] disabled:opacity-70">
              {state === "busy" ? <><Loader2 size={16} className="animate-spin" /> Contacting Razorpay…</> : <>Pay {inr(total)} securely</>}
            </button>
            <p className="mt-3 flex items-center justify-center gap-1.5 text-center font-mono text-[9.5px] uppercase tracking-[0.18em] sf-text2">
              <ShieldCheck size={11} /> Razorpay secured · split payout to VoltEdge
            </p>
          </>
        ) : (
          <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} className="text-center">
            <div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-ok/15">
              <svg viewBox="0 0 52 52" className="h-9 w-9"><circle cx="26" cy="26" r="24" fill="none" stroke="#3DD68C" strokeWidth="2.5" className="draw-circle" /><path fill="none" stroke="#3DD68C" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" d="M14 27l8 8 16-17" className="draw-check" /></svg>
            </div>
            <h1 className="mt-4 font-display text-[28px] font-bold tracking-tight">Paid. All sorted.</h1>
            {/* receipt stub */}
            <div className="relative mx-auto mt-7 max-w-sm rounded-xl border sf-border sf-surface text-left">
              <div aria-hidden className="relative h-[9px] w-full" style={{ backgroundImage: "radial-gradient(circle 3px at 9px 4.5px, var(--sf-bg) 3.3px, rgba(0,0,0,0) 3.5px)", backgroundSize: "20px 9px", backgroundRepeat: "repeat-x" }}>
                <div className="absolute inset-x-1.5 top-[4px] border-t border-dashed sf-border" />
              </div>
              <div className="p-5 pt-2">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-[0.2em] sf-text2">Receipt · {jobId}</p>
                    <p className="mt-1 font-display text-[17px] font-bold">VoltEdge Services</p>
                  </div>
                  <motion.span initial={{ scale: 1.9, rotate: -22, opacity: 0 }} animate={{ scale: 1, rotate: -9, opacity: 1 }} transition={{ delay: 0.35, type: "spring", stiffness: 420, damping: 17 }} className="rounded-[4px] border-[3px] border-ok px-3 py-1 font-mono text-[14px] font-bold uppercase tracking-[0.2em] text-ok" style={{ filter: "url(#stampRough)" }}>
                    Paid
                  </motion.span>
                </div>
                <div className="mt-4 space-y-1.5 font-mono text-[12px]">
                  {LINES.map(([l, v]) => (
                    <div key={l as string} className="flex justify-between"><span className="sf-text2">{l}</span><span>{inr(v as number)}</span></div>
                  ))}
                  <div className="flex justify-between border-t border-dashed sf-border pt-2 text-[14px] font-bold">
                    <span>TOTAL</span><span>{inr(total)}</span>
                  </div>
                  <p className="pt-2 text-[10px] uppercase tracking-[0.16em] sf-text2">UPI · pay_FS29ab41x · 12 Mar 2026, 16:44</p>
                </div>
              </div>
              <div aria-hidden className="relative h-[9px] w-full rotate-180" style={{ backgroundImage: "radial-gradient(circle 3px at 9px 4.5px, var(--sf-bg) 3.3px, rgba(0,0,0,0) 3.5px)", backgroundSize: "20px 9px", backgroundRepeat: "repeat-x" }}>
                <div className="absolute inset-x-1.5 top-[4px] border-t border-dashed sf-border" />
              </div>
            </div>
            <div className="mt-6 flex justify-center gap-3">
              <button onClick={() => toast("ok", "Receipt downloading", "invoice-FS-2401.pdf")} className="btn-press flex items-center gap-1.5 rounded-md border sf-border px-4 py-2.5 text-[13px] font-semibold"><Download size={14} /> PDF receipt</button>
              <Link href="/customer/dashboard" className="btn-press rounded-md bg-signal px-4 py-2.5 text-[13px] font-semibold text-white">Back to my jobs</Link>
            </div>
          </motion.div>
        )}
      </div>
    </StorefrontShell>
  );
}
