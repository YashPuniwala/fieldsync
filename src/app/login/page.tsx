"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Building2, HardHat, User } from "lucide-react";
import { AuthShell, GoogleButton, FieldError, authInput } from "@/components/auth-shell";
import { useToast } from "@/lib/toast";
import { useLogin } from "@/lib/hooks/use-auth";
import { signIn } from "next-auth/react";

export default function Login() {
  const router = useRouter();
  const toast = useToast();
  const [email, setEmail] = useState("");
  const [pass, setPass] = useState("");
  const [errs, setErrs] = useState<{ email?: string; pass?: string }>({});
  const { mutate: login, isPending } = useLogin();

  const submit = () => {
    const e: typeof errs = {};
    if (!/^\S+@\S+\.\S+$/.test(email)) e.email = "Enter a valid email address";
    if (pass.length < 6) e.pass = "Password must be at least 6 characters";
    setErrs(e);
    if (Object.keys(e).length) return;

    login(
      { email, password: pass },
      {
        onSuccess: (user) => {
          toast("ok", "Welcome back", `Signed in as ${user.name}`);
          const roleRedirect: Record<string, string> = {
            ADMIN: "/admin/dashboard",
            DISPATCHER: "/admin/dashboard",
            TECHNICIAN: "/tech/jobs",
            CUSTOMER: "/customer/dashboard",
            SUPER_ADMIN: "/superadmin/companies",
          };
          router.push(roleRedirect[user.role] ?? "/customer/dashboard");
        },
        onError: (err: any) => {
          toast("bad", "Login failed", err.message ?? "Invalid email or password");
        },
      }
    );
  };

  const handleGoogleLogin = () => {
    signIn("google");
  };

  return (
    <AuthShell>
      <h1 className="font-display text-[28px] font-bold tracking-tight">Log in</h1>
      <p className="sf-text2 mt-1.5 text-[13.5px]">Back to the board. Your queue missed you.</p>

      <div className="mt-7 space-y-4">
        <GoogleButton onClick={handleGoogleLogin} />
        <div className="flex items-center gap-3 font-mono text-[10px] uppercase tracking-[0.2em] sf-text2">
          <span className="h-px flex-1" style={{ background: "var(--sf-line)" }} /> or <span className="h-px flex-1" style={{ background: "var(--sf-line)" }} />
        </div>
        <div>
          <label className="mb-1.5 block text-[12.5px] font-semibold">Email</label>
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@company.in" className={authInput(errs.email)} disabled={isPending} />
          <FieldError msg={errs.email} />
        </div>
        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label className="text-[12.5px] font-semibold">Password</label>
            <Link href="/forgot-password" className="text-[12px] font-semibold text-signal hover:underline">Forgot password?</Link>
          </div>
          <input type="password" value={pass} onChange={(e) => setPass(e.target.value)} onKeyDown={(e) => e.key === "Enter" && submit()} placeholder="••••••••" className={authInput(errs.pass)} disabled={isPending} />
          <FieldError msg={errs.pass} />
        </div>
        <button onClick={submit} disabled={isPending} className="btn-press w-full rounded-md bg-signal py-3 text-[14px] font-semibold text-white shadow-[0_8px_24px_-10px_#FF6B35] hover:brightness-105 disabled:opacity-50">
          {isPending ? "Logging in..." : "Log in"}
        </button>
        <p className="text-center text-[13px] sf-text2">
          New here? <Link href="/signup" className="font-semibold text-signal hover:underline">Create an account</Link>
        </p>
      </div>

      <div className="mt-8 rounded-lg border border-dashed sf-border p-3.5">
        <p className="mb-2 text-center font-mono text-[9.5px] uppercase tracking-[0.2em] sf-text2">Demo — jump straight in as</p>
        <div className="grid grid-cols-3 gap-2">
          {[
            { icon: Building2, l: "Ops Admin", href: "/admin/dashboard" },
            { icon: HardHat, l: "Technician", href: "/tech/jobs" },
            { icon: User, l: "Customer", href: "/customer/dashboard" },
          ].map(({ icon: Icon, l, href }) => (
            <button key={href} onClick={() => router.push(href)} className="btn-press flex flex-col items-center gap-1.5 rounded-md border sf-border py-2.5 text-[11px] font-semibold hover:border-signal hover:text-signal">
              <Icon size={15} /> {l}
            </button>
          ))}
        </div>
      </div>
    </AuthShell>
  );
}
