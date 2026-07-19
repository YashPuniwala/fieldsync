"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Building2, Check, User } from "lucide-react";
import { AuthShell, GoogleButton, FieldError, authInput } from "@/components/auth-shell";
import { useToast } from "@/lib/toast";

type Role = "customer" | "business" | null;

export default function Signup() {
  const router = useRouter();
  const toast = useToast();
  const [role, setRole] = useState<Role>(null);
  const [f, setF] = useState<Record<string, string>>({});
  const [errs, setErrs] = useState<Record<string, string>>({});
  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setF((x) => ({ ...x, [k]: e.target.value }));

  const submit = () => {
    const e: Record<string, string> = {};
    if (!role) e.role = "Pick how you'll use FieldSync";
    if (role === "customer" && !(f.name ?? "").trim()) e.name = "Your name is required";
    if (role === "business" && !(f.biz ?? "").trim()) e.biz = "Business name is required";
    if (!/^\S+@\S+\.\S+$/.test(f.email ?? "")) e.email = "Enter a valid email address";
    if ((f.pass ?? "").length < 6) e.pass = "At least 6 characters";
    setErrs(e);
    if (Object.keys(e).length) return;
    toast("ok", "Account created", "Verification code sent to your email");
    router.push("/verify-email");
  };

  return (
    <AuthShell>
      <h1 className="font-display text-[28px] font-bold tracking-tight">Create your account</h1>
      <p className="sf-text2 mt-1.5 text-[13.5px]">First — which side of the toolbox are you on?</p>

      <div className="mt-6 grid grid-cols-2 gap-3">
        {[
          { id: "customer" as const, icon: User, t: "I need a service", s: "Book verified pros near me" },
          { id: "business" as const, icon: Building2, t: "I run a service business", s: "Dispatch my crew with AI" },
        ].map(({ id, icon: Icon, t, s }) => (
          <button key={id} onClick={() => setRole(id)} className={`btn-press relative rounded-xl border p-4 text-left transition-colors ${role === id ? "border-signal bg-signal/5 shadow-[0_10px_30px_-18px_#FF6B35]" : "sf-border hover:border-signal/50"}`}>
            {role === id && <span className="absolute right-2.5 top-2.5 grid h-5 w-5 place-items-center rounded-full bg-signal text-white"><Check size={11} strokeWidth={3} /></span>}
            <Icon size={20} className={role === id ? "text-signal" : "sf-text2"} />
            <p className="mt-2.5 text-[13px] font-bold leading-snug">{t}</p>
            <p className="mt-0.5 text-[11px] leading-snug sf-text2">{s}</p>
          </button>
        ))}
      </div>
      <FieldError msg={errs.role} />

      {role && (
        <div className="mt-6 space-y-4">
          <GoogleButton label="Sign up with Google" onClick={() => toast("info", "Google OAuth", "Hand-off mocked in this demo")} />
          <div className="flex items-center gap-3 font-mono text-[10px] uppercase tracking-[0.2em] sf-text2">
            <span className="h-px flex-1" style={{ background: "var(--sf-line)" }} /> or <span className="h-px flex-1" style={{ background: "var(--sf-line)" }} />
          </div>
          {role === "customer" ? (
            <>
              <div>
                <input value={f.name ?? ""} onChange={set("name")} placeholder="Full name" className={authInput(errs.name)} />
                <FieldError msg={errs.name} />
              </div>
              <input value={f.phone ?? ""} onChange={set("phone")} placeholder="Phone (+91…)" inputMode="tel" className={authInput()} />
            </>
          ) : (
            <>
              <div>
                <input value={f.biz ?? ""} onChange={set("biz")} placeholder="Business name" className={authInput(errs.biz)} />
                <FieldError msg={errs.biz} />
              </div>
              <select value={f.ind ?? ""} onChange={set("ind")} className={`${authInput()} ${!f.ind ? "sf-text2" : ""}`}>
                <option value="">Industry…</option>
                <option>Electrical</option><option>Plumbing</option><option>HVAC</option><option>Cleaning</option><option>Multi-trade</option>
              </select>
            </>
          )}
          <div>
            <input value={f.email ?? ""} onChange={set("email")} type="email" placeholder="Email" className={authInput(errs.email)} />
            <FieldError msg={errs.email} />
          </div>
          <div>
            <input value={f.pass ?? ""} onChange={set("pass")} type="password" placeholder="Password (min 6 chars)" className={authInput(errs.pass)} />
            <FieldError msg={errs.pass} />
          </div>
          <button onClick={submit} className="btn-press w-full rounded-md bg-signal py-3 text-[14px] font-semibold text-white shadow-[0_8px_24px_-10px_#FF6B35] hover:brightness-105">
            Create account
          </button>
        </div>
      )}

      <p className="mt-6 text-center text-[13px] sf-text2">
        Already have an account? <Link href="/login" className="font-semibold text-signal hover:underline">Log in</Link>
      </p>
    </AuthShell>
  );
}
