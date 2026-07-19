"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { MailCheck } from "lucide-react";
import { AuthShell } from "@/components/auth-shell";
import { useToast } from "@/lib/toast";

export default function VerifyEmail() {
  const router = useRouter();
  const toast = useToast();
  const [code, setCode] = useState(["", "", "", "", "", ""]);
  const [secs, setSecs] = useState(30);
  const [done, setDone] = useState(false);
  const [err, setErr] = useState(false);
  const refs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    if (secs <= 0) return;
    const t = setTimeout(() => setSecs((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [secs]);

  const enter = (i: number, v: string) => {
    const digit = v.replace(/\D/g, "").slice(-1);
    setErr(false);
    setCode((c) => { const n = [...c]; n[i] = digit; return n; });
    if (digit && i < 5) refs.current[i + 1]?.focus();
  };

  const pasted = (e: React.ClipboardEvent) => {
    const digits = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6).split("");
    if (digits.length) {
      e.preventDefault();
      setCode((c) => c.map((_, i) => digits[i] ?? ""));
      refs.current[Math.min(digits.length, 5)]?.focus();
    }
  };

  const full = code.every((d) => d);

  const verify = () => {
    if (code.join("") === "000000") { setErr(true); return; }
    setDone(true);
    toast("ok", "Email verified", "You&apos;re in");
  };

  if (done) {
    return (
      <AuthShell>
        <div className="text-center">
          <div className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-ok/10">
            <svg viewBox="0 0 52 52" className="h-11 w-11"><circle cx="26" cy="26" r="24" fill="none" stroke="#3DD68C" strokeWidth="2.5" className="draw-circle" /><path fill="none" stroke="#3DD68C" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" d="M14 27l8 8 16-17" className="draw-check" /></svg>
          </div>
          <h1 className="mt-5 font-display text-[28px] font-bold tracking-tight">Verified. You&apos;re in.</h1>
          <p className="sf-text2 mt-2 text-[13.5px]">Where to first?</p>
          <div className="mt-6 space-y-2.5">
            <button onClick={() => router.push("/onboarding")} className="btn-press w-full rounded-md bg-signal py-3 text-[14px] font-semibold text-white hover:brightness-105">Set up my business</button>
            <button onClick={() => router.push("/customer/dashboard")} className="btn-press w-full rounded-md border sf-border py-3 text-[14px] font-semibold">Go to my bookings</button>
          </div>
        </div>
      </AuthShell>
    );
  }

  return (
    <AuthShell>
      <span className="grid h-12 w-12 place-items-center rounded-xl bg-signal/10 text-signal"><MailCheck size={22} /></span>
      <h1 className="mt-4 font-display text-[28px] font-bold tracking-tight">Check your email</h1>
      <p className="sf-text2 mt-1.5 text-[13.5px]">We sent a 6-digit code to <span className="font-mono font-semibold sf-text">you@company.in</span>. It expires in 10 minutes.</p>

      <div className="mt-7 flex justify-between gap-2">
        {code.map((d, i) => (
          <input
            key={i}
            ref={(el) => { refs.current[i] = el; }}
            value={d}
            inputMode="numeric"
            autoComplete={i === 0 ? "one-time-code" : "off"}
            onChange={(e) => enter(i, e.target.value)}
            onKeyDown={(e) => { if (e.key === "Backspace" && !code[i] && i > 0) refs.current[i - 1]?.focus(); }}
            onPaste={pasted}
            className={`h-13 w-12 rounded-md border text-center font-mono text-[20px] font-semibold sf-text transition-colors ${err ? "border-[#F0475B]" : d ? "border-signal" : "sf-border"}`}
            style={{ height: 52 }}
            aria-label={`Digit ${i + 1}`}
          />
        ))}
      </div>
      {err && <p className="mt-2 text-[11.5px] font-medium" style={{ color: "#F0475B" }}>That code doesn&apos;t match — try again (hint: anything but 000000 works in demo).</p>}

      <button onClick={verify} disabled={!full} className="btn-press mt-6 w-full rounded-md bg-signal py-3 text-[14px] font-semibold text-white hover:brightness-105 disabled:opacity-40">
        Verify email
      </button>
      <p className="mt-4 text-center text-[13px] sf-text2">
        {secs > 0 ? (
          <>Resend code in <span className="font-mono font-semibold sf-text">0:{String(secs).padStart(2, "0")}</span></>
        ) : (
          <button onClick={() => { setSecs(30); toast("info", "Code resent", "New 6-digit code sent"); }} className="font-semibold text-signal hover:underline">Resend code</button>
        )}
      </p>
    </AuthShell>
  );
}
