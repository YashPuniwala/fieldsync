"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Check, Clock3, HardHat, ImagePlus, MapPin, Plus, Tags, X, Zap } from "lucide-react";
import { useToast } from "@/lib/toast";
import { StampFilter } from "@/components/ticket";

const STEPS = [
  { t: "Logo", icon: ImagePlus, skip: false },
  { t: "Trade & area", icon: MapPin, skip: false },
  { t: "Services", icon: Tags, skip: true },
  { t: "Hours", icon: Clock3, skip: true },
  { t: "First tech", icon: HardHat, skip: true },
  { t: "Done", icon: Check, skip: false },
];

export default function Onboarding() {
  const router = useRouter();
  const toast = useToast();
  const [step, setStep] = useState(0);
  const [logo, setLogo] = useState(false);
  const [ind, setInd] = useState("");
  const [area, setArea] = useState("");
  const [services, setServices] = useState<string[]>(["Electrical repair — ₹599"]);
  const [svc, setSvc] = useState("");
  const [days, setDays] = useState<Record<string, boolean>>({ Mon: true, Tue: true, Wed: true, Thu: true, Fri: true, Sat: true, Sun: false });
  const [techPhone, setTechPhone] = useState("");

  const canNext = step === 1 ? !!ind && area.trim().length > 2 : true;

  const addSvc = () => { if (svc.trim()) { setServices((s) => [...s, svc.trim()]); setSvc(""); } };

  const next = () => {
    if (!canNext) { toast("bad", "Pick a trade and area first"); return; }
    setStep((s) => Math.min(STEPS.length - 1, s + 1));
  };

  return (
    <div data-sf="light" className="sf-bg sf-text flex min-h-screen flex-col">
      <StampFilter />
      {/* progress rail */}
      <header className="border-b sf-border sf-surface">
        <div className="mx-auto flex h-16 max-w-3xl items-center gap-2 px-4">
          <span className="mr-3 grid h-8 w-8 place-items-center rounded-md bg-signal text-white"><Zap size={15} strokeWidth={2.6} /></span>
          {STEPS.map((s, i) => (
            <div key={s.t} className="flex flex-1 flex-col gap-1.5">
              <span className="h-1.5 rounded-full transition-colors" style={{ background: i <= step ? "#FF6B35" : "var(--sf-line)" }} />
              <span className={`hidden font-mono text-[8.5px] uppercase tracking-wider sm:block ${i === step ? "font-bold sf-text" : "sf-text2"}`}>{s.t}</span>
            </div>
          ))}
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-xl flex-1 flex-col px-4 py-10">
        <AnimatePresence mode="wait">
          <motion.div key={step} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} transition={{ duration: 0.22 }} className="flex-1">
            {step === 0 && (
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.24em] sf-text2">Step 1 of 6</p>
                <h1 className="mt-2 font-display text-[30px] font-bold tracking-tight">Let&apos;s see your logo.</h1>
                <p className="sf-text2 mt-2 text-[14px]">It goes on your booking page, tickets and invoices.</p>
                <button
                  onClick={() => { setLogo(true); toast("ok", "Logo uploaded", "voltedge-mark.png"); }}
                  className={`btn-press mt-8 grid h-48 w-full place-items-center rounded-2xl border-2 border-dashed transition-colors ${logo ? "border-ok bg-ok/5" : "sf-border hover:border-signal/60"}`}
                >
                  {logo ? (
                    <span className="text-center">
                      <span className="mx-auto grid h-16 w-16 place-items-center rounded-xl bg-paperink font-display text-[22px] font-bold text-signal" style={{ background: "#1D1B18" }}>VE</span>
                      <span className="mt-3 block text-[12.5px] font-semibold text-ok">Looking sharp — click to replace</span>
                    </span>
                  ) : (
                    <span className="text-center sf-text2">
                      <ImagePlus size={26} className="mx-auto" />
                      <span className="mt-2 block text-[13px] font-semibold">Drop a PNG or click to browse</span>
                      <span className="font-mono text-[10px] uppercase tracking-wider">Square, 512px+, dark-friendly</span>
                    </span>
                  )}
                </button>
              </div>
            )}

            {step === 1 && (
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.24em] sf-text2">Step 2 of 6</p>
                <h1 className="mt-2 font-display text-[30px] font-bold tracking-tight">What&apos;s your trade, and where?</h1>
                <div className="mt-7 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                  {["Electrical", "Plumbing", "HVAC", "Cleaning", "Pest Control", "Multi-trade"].map((t) => (
                    <button key={t} onClick={() => setInd(t)} className={`btn-press rounded-lg border p-3.5 text-[13px] font-semibold ${ind === t ? "border-signal bg-signal/5 text-signal" : "sf-border hover:border-signal/50"}`}>{t}</button>
                  ))}
                </div>
                <input value={area} onChange={(e) => setArea(e.target.value)} placeholder="Service area — e.g. South Bengaluru, 12 km radius" className="mt-4 w-full rounded-md border sf-border bg-transparent px-3.5 py-2.5 text-[13.5px] placeholder:sf-text2" />
              </div>
            )}

            {step === 2 && (
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.24em] sf-text2">Step 3 of 6 · optional</p>
                <h1 className="mt-2 font-display text-[30px] font-bold tracking-tight">Seed your catalog.</h1>
                <p className="sf-text2 mt-2 text-[14px]">Add services with a base price — you can refine everything later.</p>
                <div className="mt-6 flex gap-2">
                  <input value={svc} onChange={(e) => setSvc(e.target.value)} onKeyDown={(e) => e.key === "Enter" && addSvc()} placeholder="e.g. Fan install — ₹349" className="min-w-0 flex-1 rounded-md border sf-border bg-transparent px-3.5 py-2.5 text-[13.5px] placeholder:sf-text2" />
                  <button onClick={addSvc} className="btn-press rounded-md border sf-border px-3" aria-label="Add service"><Plus size={16} /></button>
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                  {services.map((s, i) => (
                    <span key={i} className="flex items-center gap-1.5 rounded-full border sf-border sf-surface px-3 py-1.5 text-[12.5px] font-medium">
                      {s} <button onClick={() => setServices((x) => x.filter((_, k) => k !== i))} aria-label="Remove"><X size={11} className="sf-text2 hover:text-bad" /></button>
                    </span>
                  ))}
                </div>
              </div>
            )}

            {step === 3 && (
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.24em] sf-text2">Step 4 of 6 · optional</p>
                <h1 className="mt-2 font-display text-[30px] font-bold tracking-tight">When do you take jobs?</h1>
                <p className="sf-text2 mt-2 text-[14px]">Default 09:00–20:00. Toggle the days you&apos;re open.</p>
                <div className="mt-6 space-y-2">
                  {Object.entries(days).map(([d, on]) => (
                    <button key={d} onClick={() => setDays((x) => ({ ...x, [d]: !x[d] }))} className={`flex w-full items-center justify-between rounded-lg border p-3.5 transition-colors ${on ? "border-signal/50 sf-surface" : "sf-border opacity-60"}`}>
                      <span className="text-[13.5px] font-semibold">{d}</span>
                      <span className="font-mono text-[11px] sf-text2">{on ? "09:00 — 20:00" : "Closed"}</span>
                      <span className={`h-4 w-4 rounded-full border-2 ${on ? "border-signal bg-signal" : "sf-border"}`} />
                    </button>
                  ))}
                </div>
              </div>
            )}

            {step === 4 && (
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.24em] sf-text2">Step 5 of 6 · optional</p>
                <h1 className="mt-2 font-display text-[30px] font-bold tracking-tight">Invite your first tech.</h1>
                <p className="sf-text2 mt-2 text-[14px]">They&apos;ll get an SMS with the technician app link — no store install needed.</p>
                <div className="mt-7 rounded-2xl border sf-border sf-surface p-5">
                  <span className="grid h-12 w-12 place-items-center rounded-full bg-signal/10 text-signal"><HardHat size={20} /></span>
                  <input value={techPhone} onChange={(e) => setTechPhone(e.target.value)} placeholder="Technician phone (+91…)" inputMode="tel" className="mt-4 w-full rounded-md border sf-border bg-transparent px-3.5 py-2.5 font-mono text-[13px] placeholder:sf-text2" />
                  {techPhone.trim() && <p className="mt-2 flex items-center gap-1 text-[12px] text-ok"><Check size={12} /> Invite will send when you finish setup</p>}
                </div>
              </div>
            )}

            {step === 5 && (
              <div className="py-6 text-center">
                <motion.div initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: "spring", stiffness: 320, damping: 20 }} className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-signal/10">
                  <Zap size={34} className="text-signal" />
                </motion.div>
                <h1 className="mt-5 font-display text-[32px] font-bold tracking-tight">VoltEdge Services is on the grid.</h1>
                <p className="sf-text2 mx-auto mt-2 max-w-sm text-[14px]">Your booking page is live, the board is empty and hungry. First job usually lands within a day of sharing your link.</p>
                <motion.div initial={{ scale: 1.8, rotate: -22, opacity: 0 }} animate={{ scale: 1, rotate: -8, opacity: 1 }} transition={{ delay: 0.4, type: "spring", stiffness: 380, damping: 16 }} className="mt-7 inline-block rounded-[4px] border-[3px] border-ok px-4 py-1.5 font-mono text-[17px] font-bold uppercase tracking-[0.24em] text-ok" style={{ filter: "url(#stampRough)" }}>
                  All set
                </motion.div>
                <div className="mt-8">
                  <button onClick={() => router.push("/admin/dashboard")} className="btn-press rounded-md bg-signal px-7 py-3.5 font-display text-[15px] font-bold text-white shadow-[0_10px_30px_-10px_#FF6B35] hover:brightness-105">
                    Open my ops console <ArrowRight size={16} className="ml-1 inline" />
                  </button>
                  {techPhone.trim() && <p className="mt-3 font-mono text-[10.5px] uppercase tracking-wider sf-text2">Tech invite queued to {techPhone}</p>}
                </div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        {step < 5 && (
          <div className="mt-10 flex items-center justify-between border-t sf-border pt-5">
            <button onClick={() => setStep((s) => Math.max(0, s - 1))} disabled={step === 0} className="btn-press flex items-center gap-1.5 rounded-md border sf-border px-4 py-2.5 text-[13px] font-semibold disabled:opacity-30">
              <ArrowLeft size={14} /> Back
            </button>
            <div className="flex items-center gap-3">
              {STEPS[step].skip && (
                <button onClick={next} className="text-[12.5px] font-semibold sf-text2 hover:text-signal">I&apos;ll do this later</button>
              )}
              <button onClick={next} className={`btn-press flex items-center gap-1.5 rounded-md px-5 py-2.5 text-[13.5px] font-semibold text-white ${canNext ? "bg-signal shadow-[0_8px_24px_-10px_#FF6B35]" : "bg-neutral-400"}`}>
                {step === 4 ? "Finish setup" : "Continue"} <ArrowRight size={14} />
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
