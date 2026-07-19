"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Camera, CalendarCheck, Check, Droplets, MapPin, MessageCircle, Send, Sparkles, Wrench, X, Zap } from "lucide-react";
import { StorefrontShell } from "@/components/shell-store";
import { inr } from "@/lib/mock-data";
import { useToast } from "@/lib/toast";

const CATS = [
  { id: "c1", name: "AC not cooling", cat: "HVAC", price: 1499, icon: Wrench },
  { id: "c2", name: "Electrical repair", cat: "Electrical", price: 599, icon: Zap },
  { id: "c3", name: "Plumbing repair", cat: "Plumbing", price: 799, icon: Droplets },
  { id: "c4", name: "Full home deep clean", cat: "Cleaning", price: 5499, icon: Sparkles },
];
const SLOTS = ["09:00", "10:30", "12:00", "14:00", "15:30", "17:00"];
const STEPS = ["Service", "Details", "Schedule", "Confirm"];

type Msg = { who: "ai" | "me"; text: string };

export default function BookingWizard() {
  const router = useRouter();
  const toast = useToast();
  const [step, setStep] = useState(0);
  const [svc, setSvc] = useState<string | null>(null);
  const [desc, setDesc] = useState("");
  const [addr, setAddr] = useState("");
  const [photos, setPhotos] = useState(0);
  const [day, setDay] = useState<number | null>(null);
  const [slot, setSlot] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const [typing, setTyping] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([
    { who: "ai", text: "Hi! I'm the VoltEdge booking concierge. Tell me what's wrong — I'll fill the form for you." },
  ]);

  const sel = CATS.find((c) => c.id === svc);
  const canNext = step === 0 ? !!svc : step === 1 ? desc.trim().length > 5 && addr.trim().length > 5 : step === 2 ? !!day && !!slot : true;

  const aiFill = (text: string, svcId: string) => {
    setMsgs((m) => [...m, { who: "me", text }]);
    setTyping(true);
    setTimeout(() => {
      setTyping(false);
      setMsgs((m) => [...m, { who: "ai", text: "Got it — I've picked the right service and drafted your description. Anything else (pets, gate code, parking)?" }]);
      setSvc(svcId);
      setDesc((d) => d || `Customer reports: ${text.toLowerCase()}. Began yesterday, recurring issue.`);
      toast("info", "Concierge pre-filled the form", "Service + description populated");
    }, 900);
  };

  const next = () => {
    if (!canNext) {
      toast("bad", "A couple of fields missing", step === 0 ? "Pick a service type" : step === 1 ? "Describe the issue + add address" : "Choose a day and time slot");
      return;
    }
    setStep((s) => Math.min(3, s + 1));
  };

  /* calendar: March 2026, Mar 1 = Sunday */
  const days = [...Array(31).keys()].map((i) => i + 1);

  if (done) {
    return (
      <StorefrontShell>
        <div className="mx-auto max-w-md py-16 text-center">
          <motion.div initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: "spring", stiffness: 300, damping: 20 }} className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-ok/15">
            <svg viewBox="0 0 52 52" className="h-9 w-9"><circle cx="26" cy="26" r="24" fill="none" stroke="#3DD68C" strokeWidth="2.5" className="draw-circle" /><path fill="none" stroke="#3DD68C" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" d="M14 27l8 8 16-17" className="draw-check" /></svg>
          </motion.div>
          <h1 className="mt-5 font-display text-[30px] font-bold tracking-tight">You&apos;re booked.</h1>
          <p className="sf-text2 mt-2 text-[14px]">Ticket <span className="font-mono font-semibold sf-text">#FS-2401</span> is confirmed — your technician&apos;s name and live map unlock when they&apos;re assigned, usually within 10 minutes.</p>
          <motion.div initial={{ scale: 1.6, rotate: -24, opacity: 0 }} animate={{ scale: 1, rotate: -8, opacity: 1 }} transition={{ delay: 0.4, type: "spring", stiffness: 400, damping: 18 }} className="mx-auto mt-7 inline-block rounded-[4px] border-[3px] border-ok px-4 py-1.5 font-mono text-[16px] font-bold uppercase tracking-[0.22em] text-ok" style={{ filter: "url(#stampRough)" }}>
            Confirmed
          </motion.div>
          <div className="mt-8 flex justify-center gap-3">
            <button onClick={() => router.push("/customer/jobs/%23FS-2401")} className="btn-press flex items-center gap-2 rounded-md bg-signal px-5 py-3 text-[14px] font-semibold text-white hover:brightness-105">
              Track it live <ArrowRight size={15} />
            </button>
            <Link href="/customer/dashboard" className="btn-press rounded-md border sf-border px-5 py-3 text-[14px] font-semibold">My jobs</Link>
          </div>
        </div>
      </StorefrontShell>
    );
  }

  return (
    <StorefrontShell>
      <div className="mx-auto max-w-2xl py-10">
        <Link href="/voltedge" className="mb-6 inline-flex items-center gap-1 text-[12.5px] font-semibold sf-text2 hover:text-signal"><ArrowLeft size={13} /> VoltEdge Services</Link>

        {/* progress rail */}
        <div className="mb-8 flex items-center">
          {STEPS.map((s, i) => (
            <div key={s} className={`flex items-center ${i < STEPS.length - 1 ? "flex-1" : ""}`}>
              <div className="flex items-center gap-2">
                <span className={`grid h-7 w-7 place-items-center rounded-full border font-mono text-[11px] font-bold ${i < step ? "border-ok bg-ok text-white" : i === step ? "border-signal bg-signal text-white" : "sf-border sf-text2"}`}>
                  {i < step ? <Check size={12} strokeWidth={3} /> : i + 1}
                </span>
                <span className={`hidden font-mono text-[10px] uppercase tracking-[0.16em] sm:block ${i === step ? "font-semibold sf-text" : "sf-text2"}`}>{s}</span>
              </div>
              {i < STEPS.length - 1 && <span className={`mx-3 h-px flex-1 ${i < step ? "bg-ok" : ""}`} style={i >= step ? { background: "var(--sf-line)" } : undefined} />}
            </div>
          ))}
        </div>

        <AnimatePresence mode="wait">
          <motion.div key={step} initial={{ opacity: 0, x: 18 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -18 }} transition={{ duration: 0.22 }}>
            {step === 0 && (
              <div>
                <h1 className="font-display text-[26px] font-bold tracking-tight">What do you need fixed?</h1>
                <p className="sf-text2 mt-1 text-[13.5px]">Pick the closest match — the concierge can also do this for you (bottom-right).</p>
                <div className="mt-6 grid gap-3 sm:grid-cols-2">
                  {CATS.map((c) => (
                    <button key={c.id} onClick={() => setSvc(c.id)} className={`btn-press rounded-xl border p-4 text-left transition-colors ${svc === c.id ? "border-signal bg-signal/5 shadow-[0_10px_30px_-16px_#FF6B35]" : "sf-border sf-surface"}`}>
                      <span className={`grid h-9 w-9 place-items-center rounded-lg ${svc === c.id ? "bg-signal/15 text-signal" : "sf-inset sf-text2"}`}><c.icon size={16} /></span>
                      <p className="mt-3 text-[14.5px] font-semibold sf-text">{c.name}</p>
                      <p className="mt-0.5 font-mono text-[10.5px] uppercase tracking-wider sf-text2">{c.cat} · from {inr(c.price)}</p>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {step === 1 && (
              <div>
                <h1 className="font-display text-[26px] font-bold tracking-tight">Describe the issue</h1>
                <p className="sf-text2 mt-1 text-[13.5px]">Two lines is plenty. Photos help us send the right tools.</p>
                <textarea value={desc} onChange={(e) => setDesc(e.target.value)} rows={4} placeholder="e.g. Bedroom AC blows warm air after 10 minutes, ice on the pipe…" className="mt-5 w-full resize-none rounded-xl border sf-border sf-surface p-4 text-[14px] sf-text placeholder:sf-text2" />
                <div className="mt-3 flex gap-2">
                  {[0, 1, 2].map((i) => (
                    <button key={i} onClick={() => { if (photos <= i) { setPhotos(i + 1); toast("ok", "Photo attached", `issue_${i + 1}.jpg`); } }} className={`grid h-20 w-20 place-items-center rounded-lg border transition-colors ${photos > i ? "border-ok bg-ok/10 text-ok" : "border-dashed sf-border sf-text2"}`} aria-label="Add photo">
                      {photos > i ? <Check size={17} /> : <Camera size={16} />}
                    </button>
                  ))}
                </div>
                <div className="mt-5">
                  <p className="mb-1.5 flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.18em] sf-text2"><MapPin size={11} /> Service address</p>
                  <input value={addr} onChange={(e) => setAddr(e.target.value)} placeholder="Flat, building, street, area" className="w-full rounded-xl border sf-border sf-surface px-4 py-3 text-[14px] sf-text placeholder:sf-text2" />
                </div>
              </div>
            )}

            {step === 2 && (
              <div>
                <h1 className="font-display text-[26px] font-bold tracking-tight">Pick a day and slot</h1>
                <div className="mt-6 rounded-xl border sf-border sf-surface p-4">
                  <p className="font-mono text-[10px] uppercase tracking-[0.2em] sf-text2">March 2026</p>
                  <div className="mt-3 grid grid-cols-7 gap-1 text-center font-mono text-[9.5px] uppercase sf-text2">
                    {["S", "M", "T", "W", "T", "F", "S"].map((d, i) => <span key={i}>{d}</span>)}
                  </div>
                  <div className="mt-1 grid grid-cols-7 gap-1">
                    {days.map((d) => {
                      const past = d < 12;
                      return (
                        <button
                          key={d}
                          disabled={past}
                          onClick={() => setDay(d)}
                          className={`aspect-square rounded-md text-[12.5px] font-medium transition-colors ${day === d ? "bg-signal text-white" : past ? "sf-text2 opacity-30" : "hover:bg-[var(--sf-inset)] sf-text"}`}
                        >
                          {d}
                        </button>
                      );
                    })}
                  </div>
                </div>
                <p className="mb-2 mt-5 flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.18em] sf-text2"><CalendarCheck size={11} /> Available slots {day ? `· Tue ${day} Mar` : ""}</p>
                <div className="flex flex-wrap gap-2">
                  {SLOTS.map((s, i) => (
                    <button
                      key={s}
                      disabled={!day || (day === 12 && i < 2)}
                      onClick={() => setSlot(s)}
                      className={`btn-press rounded-full border px-4 py-2 font-mono text-[12px] transition-colors ${slot === s ? "border-signal bg-signal text-white" : "sf-border sf-text disabled:opacity-30 hover:border-signal/50"}`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {step === 3 && sel && (
              <div>
                <h1 className="font-display text-[26px] font-bold tracking-tight">Review your booking</h1>
                <div className="relative mt-6 rounded-xl border sf-border sf-surface">
                  <div aria-hidden className="relative h-[9px] w-full" style={{ backgroundImage: "radial-gradient(circle 3px at 9px 4.5px, var(--sf-bg) 3.3px, rgba(0,0,0,0) 3.5px)", backgroundSize: "20px 9px", backgroundRepeat: "repeat-x" }}>
                    <div className="absolute inset-x-1.5 top-[4px] border-t border-dashed sf-border" />
                  </div>
                  <div className="space-y-3 p-5 pt-2">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[11px] tracking-wider sf-text2">#FS-2401 · DRAFT</span>
                      <span className="rounded-full border border-live/60 px-2 py-0.5 font-mono text-[9.5px] uppercase tracking-wider text-live" style={{ color: "#0d9488" }}>AI-assisted</span>
                    </div>
                    <p className="font-display text-[19px] font-bold">{sel.name}</p>
                    <p className="text-[13px] leading-relaxed sf-text2">{desc}</p>
                    <div className="grid gap-2 border-t sf-border pt-3 text-[13px]">
                      <div className="flex justify-between"><span className="sf-text2">Address</span><span className="max-w-[60%] truncate text-right font-medium">{addr}</span></div>
                      <div className="flex justify-between"><span className="sf-text2">When</span><span className="font-mono font-medium">{day} Mar · {slot}</span></div>
                      <div className="flex justify-between"><span className="sf-text2">Photos</span><span className="font-mono font-medium">{photos} attached</span></div>
                      <div className="flex justify-between border-t sf-border pt-2"><span className="font-semibold">Pay after service</span><span className="font-display text-[18px] font-bold text-signal">{inr(sel.price)}</span></div>
                    </div>
                  </div>
                </div>
                <p className="sf-text2 mt-3 text-center text-[12px]">Free cancellation up to 2 hours before the slot. No advance needed.</p>
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        <div className="mt-8 flex justify-between">
          <button onClick={() => setStep((s) => Math.max(0, s - 1))} disabled={step === 0} className="btn-press flex items-center gap-1.5 rounded-md border sf-border px-4 py-2.5 text-[13px] font-semibold sf-text disabled:opacity-30">
            <ArrowLeft size={14} /> Back
          </button>
          {step < 3 ? (
            <button onClick={next} className={`btn-press flex items-center gap-1.5 rounded-md px-5 py-2.5 text-[13.5px] font-semibold text-white ${canNext ? "bg-signal shadow-[0_8px_24px_-10px_#FF6B35]" : "bg-neutral-400"}`}>
              Continue <ArrowRight size={15} />
            </button>
          ) : (
            <button onClick={() => { setDone(true); toast("ok", "Booking confirmed", "#FS-2401 · technician matching…"); }} className="btn-press flex items-center gap-1.5 rounded-md bg-signal px-5 py-2.5 text-[13.5px] font-semibold text-white shadow-[0_8px_24px_-10px_#FF6B35]">
              Confirm booking <Check size={15} strokeWidth={3} />
            </button>
          )}
        </div>
      </div>

      {/* -------- AI concierge -------- */}
      <div className="fixed bottom-5 right-5 z-50 flex flex-col items-end gap-3">
        <AnimatePresence>
          {chatOpen && (
            <motion.div initial={{ opacity: 0, y: 16, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 16, scale: 0.96 }} className="flex h-[380px] w-[320px] max-w-[calc(100vw-2.5rem)] flex-col overflow-hidden rounded-2xl border border-live/30 sf-surface shadow-[0_24px_60px_-20px_rgba(0,0,0,0.35)]">
              <div className="flex items-center gap-2.5 border-b sf-border p-3.5">
                <span className="grid h-8 w-8 place-items-center rounded-full bg-live/15 text-live" style={{ color: "#0d9488", background: "#2dd4bf22" }}><Sparkles size={15} /></span>
                <div className="flex-1">
                  <p className="text-[13px] font-semibold">Booking concierge</p>
                  <p className="flex items-center gap-1 font-mono text-[9px] uppercase tracking-wider sf-text2"><span className="live-dot h-1.5 w-1.5 rounded-full bg-live" /> Online · pre-fills this form</p>
                </div>
                <button onClick={() => setChatOpen(false)} className="rounded p-1 sf-text2" aria-label="Close chat"><X size={15} /></button>
              </div>
              <div className="flex-1 space-y-2.5 overflow-y-auto p-3.5 thin-scroll">
                {msgs.map((m, i) => (
                  <div key={i} className={`max-w-[85%] rounded-xl px-3 py-2 text-[12.5px] leading-relaxed ${m.who === "ai" ? "rounded-tl-sm sf-inset sf-text" : "ml-auto rounded-tr-sm bg-live text-white"}`} style={m.who === "me" ? { background: "#0d9488" } : undefined}>
                    {m.text}
                  </div>
                ))}
                {typing && (
                  <div className="flex gap-1 rounded-xl rounded-tl-sm sf-inset px-3 py-2.5" style={{ width: 52 }}>
                    {[0, 1, 2].map((i) => <span key={i} className="wave-bar h-1.5 w-1.5 rounded-full sf-text2" style={{ background: "var(--sf-text2)", animationDelay: `${i * 0.15}s` }} />)}
                  </div>
                )}
                {msgs.length < 3 && !typing && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {["AC not cooling", "Fan/switch issue", "Leak somewhere", "Need a deep clean"].map((c, i) => (
                      <button key={c} onClick={() => aiFill(c, ["c1", "c2", "c3", "c4"][i])} className="btn-press rounded-full border border-live/50 px-2.5 py-1 text-[11px] font-medium sf-text hover:sf-surface" style={{ borderColor: "#2dd4bf88" }}>
                        {c}
                      </button>
                    ))}
                  </div>
                )}
              </div>
              <div className="flex items-center gap-2 border-t sf-border p-2.5">
                <input onKeyDown={(e) => { const v = (e.target as HTMLInputElement); if (e.key === "Enter" && v.value.trim()) { aiFill(v.value, "c1"); v.value = ""; } }} placeholder="Describe the issue…" className="min-w-0 flex-1 rounded-lg sf-inset px-3 py-2 text-[12.5px] sf-text placeholder:sf-text2" />
                <button className="btn-press rounded-lg p-2 text-white" style={{ background: "#0d9488" }} aria-label="Send"><Send size={14} /></button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        <button onClick={() => setChatOpen((v) => !v)} className="btn-press relative grid h-13 w-13 place-items-center rounded-full text-white shadow-lift" style={{ background: "#0d9488", height: 52, width: 52 }} aria-label="Open booking concierge">
          {!chatOpen && <span className="ping-ring absolute inset-0 rounded-full border-2" style={{ borderColor: "#2DD4BF" }} />}
          <MessageCircle size={21} />
        </button>
      </div>
    </StorefrontShell>
  );
}
