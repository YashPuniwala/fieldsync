"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LockKeyhole } from "lucide-react";
import { AuthShell, FieldError, authInput } from "@/components/auth-shell";
import { useToast } from "@/lib/toast";

function strength(p: string): { score: number; label: string; c: string } {
  let s = 0;
  if (p.length >= 8) s++;
  if (p.length >= 12) s++;
  if (/[A-Z]/.test(p) && /[a-z]/.test(p)) s++;
  if (/\d/.test(p)) s++;
  if (/[^A-Za-z0-9]/.test(p)) s++;
  if (s <= 2) return { score: s, label: "Weak", c: "#F0475B" };
  if (s <= 3) return { score: s, label: "Okay", c: "#F5A623" };
  return { score: s, label: "Strong", c: "#3DD68C" };
}

export default function ResetPassword() {
  const router = useRouter();
  const toast = useToast();
  const [pass, setPass] = useState("");
  const [confirm, setConfirm] = useState("");
  const [errs, setErrs] = useState<{ pass?: string; confirm?: string }>({});
  const [done, setDone] = useState(false);
  const st = strength(pass);

  useEffect(() => {
    if (done) {
      toast("ok", "Password updated", "Logging you in is one step away");
      const t = setTimeout(() => router.push("/login"), 1600);
      return () => clearTimeout(t);
    }
  }, [done, router, toast]);

  const submit = () => {
    const e: typeof errs = {};
    if (pass.length < 8) e.pass = "Use at least 8 characters";
    if (confirm !== pass) e.confirm = "Passwords don't match";
    setErrs(e);
    if (!Object.keys(e).length) setDone(true);
  };

  return (
    <AuthShell>
      {!done ? (
        <>
          <span className="grid h-12 w-12 place-items-center rounded-xl bg-signal/10 text-signal"><LockKeyhole size={22} /></span>
          <h1 className="mt-4 font-display text-[28px] font-bold tracking-tight">Set a new password</h1>
          <p className="sf-text2 mt-1.5 text-[13.5px]">Make it strong — your crew&apos;s schedule lives behind it.</p>
          <div className="mt-7 space-y-4">
            <div>
              <label className="mb-1.5 block text-[12.5px] font-semibold">New password</label>
              <input type="password" value={pass} onChange={(e) => setPass(e.target.value)} placeholder="Min 8 characters" className={authInput(errs.pass)} />
              {pass && (
                <div className="mt-2">
                  <div className="flex gap-1">
                    {[0, 1, 2, 3, 4].map((i) => (
                      <span key={i} className="h-1.5 flex-1 rounded-full transition-colors" style={{ background: i < st.score ? st.c : "var(--sf-line)" }} />
                    ))}
                  </div>
                  <p className="mt-1 font-mono text-[10px] uppercase tracking-wider" style={{ color: st.c }}>{st.label}</p>
                </div>
              )}
              <FieldError msg={errs.pass} />
            </div>
            <div>
              <label className="mb-1.5 block text-[12.5px] font-semibold">Confirm password</label>
              <input type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)} onKeyDown={(e) => e.key === "Enter" && submit()} placeholder="Repeat it" className={authInput(errs.confirm)} />
              <FieldError msg={errs.confirm} />
            </div>
            <button onClick={submit} className="btn-press w-full rounded-md bg-signal py-3 text-[14px] font-semibold text-white hover:brightness-105">
              Update password
            </button>
          </div>
          <p className="mt-5 text-center text-[13px] sf-text2"><Link href="/login" className="font-semibold text-signal hover:underline">Back to login</Link></p>
        </>
      ) : (
        <div className="text-center">
          <div className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-ok/10">
            <svg viewBox="0 0 52 52" className="h-11 w-11"><circle cx="26" cy="26" r="24" fill="none" stroke="#3DD68C" strokeWidth="2.5" className="draw-circle" /><path fill="none" stroke="#3DD68C" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" d="M14 27l8 8 16-17" className="draw-check" /></svg>
          </div>
          <h1 className="mt-5 font-display text-[28px] font-bold tracking-tight">Password updated.</h1>
          <p className="sf-text2 mt-2 text-[13.5px]">Taking you to login…</p>
        </div>
      )}
    </AuthShell>
  );
}
