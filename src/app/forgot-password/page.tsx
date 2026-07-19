"use client";

import { useState } from "react";
import Link from "next/link";
import { Inbox } from "lucide-react";
import { AuthShell, FieldError, authInput } from "@/components/auth-shell";
import { useToast } from "@/lib/toast";

export default function ForgotPassword() {
  const toast = useToast();
  const [email, setEmail] = useState("");
  const [err, setErr] = useState("");
  const [sent, setSent] = useState(false);

  const submit = () => {
    if (!/^\S+@\S+\.\S+$/.test(email)) { setErr("Enter the email on your account"); return; }
    setErr("");
    setSent(true);
    toast("ok", "Reset link sent", email);
  };

  return (
    <AuthShell>
      {!sent ? (
        <>
          <h1 className="font-display text-[28px] font-bold tracking-tight">Forgot your password?</h1>
          <p className="sf-text2 mt-1.5 text-[13.5px]">Happens during a busy week. We&apos;ll email you a reset link — good for 30 minutes.</p>
          <div className="mt-7 space-y-4">
            <div>
              <label className="mb-1.5 block text-[12.5px] font-semibold">Email</label>
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} onKeyDown={(e) => e.key === "Enter" && submit()} placeholder="you@company.in" className={authInput(err)} />
              <FieldError msg={err} />
            </div>
            <button onClick={submit} className="btn-press w-full rounded-md bg-signal py-3 text-[14px] font-semibold text-white hover:brightness-105">Send reset link</button>
            <p className="text-center text-[13px] sf-text2">Remembered it? <Link href="/login" className="font-semibold text-signal hover:underline">Back to login</Link></p>
          </div>
        </>
      ) : (
        <div className="text-center">
          <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-live/10 text-live" style={{ color: "#0d9488" }}><Inbox size={26} /></span>
          <h1 className="mt-4 font-display text-[28px] font-bold tracking-tight">Check your email</h1>
          <p className="sf-text2 mx-auto mt-2 max-w-[300px] text-[13.5px] leading-relaxed">
            If <span className="font-mono font-semibold sf-text">{email}</span> has an account, a reset link is on its way. Give it a minute, then check spam.
          </p>
          <Link href="/reset-password" className="btn-press mt-6 block w-full rounded-md bg-signal py-3 text-[14px] font-semibold text-white hover:brightness-105">
            I have my reset code
          </Link>
          <button onClick={() => setSent(false)} className="mt-3 text-[13px] font-semibold sf-text2 hover:text-signal">Use a different email</button>
        </div>
      )}
    </AuthShell>
  );
}
