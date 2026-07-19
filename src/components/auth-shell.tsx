"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft, Zap } from "lucide-react";
import { StampFilter } from "@/components/ticket";

export function GoogleButton({ label = "Continue with Google", onClick }: { label?: string; onClick?: () => void }) {
  return (
    <button
      onClick={onClick}
      className="btn-press flex w-full items-center justify-center gap-2.5 rounded-md border sf-border bg-white py-2.5 text-[13.5px] font-medium text-neutral-700 shadow-sm hover:bg-neutral-50"
    >
      <svg width="17" height="17" viewBox="0 0 18 18">
        <path fill="#4285F4" d="M17.6 9.2c0-.6-.06-1.18-.17-1.74H9v3.3h4.83a4.13 4.13 0 0 1-1.79 2.71v2.25h2.9c1.7-1.56 2.66-3.86 2.66-6.52z" />
        <path fill="#34A853" d="M9 18c2.43 0 4.47-.8 5.96-2.18l-2.9-2.25c-.8.54-1.83.86-3.06.86-2.35 0-4.34-1.59-5.05-3.72H.96v2.33A9 9 0 0 0 9 18z" />
        <path fill="#FBBC05" d="M3.95 10.71A5.41 5.41 0 0 1 3.66 9c0-.6.1-1.17.28-1.71V4.96H.96a9 9 0 0 0 0 8.08l2.99-2.33z" />
        <path fill="#EA4335" d="M9 3.58c1.32 0 2.5.45 3.44 1.35l2.58-2.58A8.65 8.65 0 0 0 9 0 9 9 0 0 0 .96 4.96l2.99 2.33C4.66 5.17 6.65 3.58 9 3.58z" />
      </svg>
      {label}
    </button>
  );
}

export function FieldError({ msg }: { msg?: string }) {
  if (!msg) return null;
  return <p className="mt-1 text-[11.5px] font-medium" style={{ color: "#F0475B" }}>{msg}</p>;
}

export function authInput(err?: string) {
  return `w-full rounded-md border px-3.5 py-2.5 text-[13.5px] sf-text placeholder:sf-text2 bg-transparent transition-colors ${
    err ? "border-[#F0475B] focus:border-[#F0475B]" : "sf-border focus:border-signal"
  }`;
}

export function AuthShell({ children, side }: { children: ReactNode; side?: ReactNode }) {
  return (
    <div data-sf="light" className="sf-bg sf-text grid min-h-screen lg:grid-cols-[440px_1fr]">
      <StampFilter />
      {/* brand panel */}
      <aside className="blueprint relative hidden flex-col justify-between p-9 text-neutral-200 lg:flex">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="grid h-8 w-8 place-items-center rounded-md bg-signal text-ink"><Zap size={16} strokeWidth={2.6} /></span>
          <span className="font-display text-[17px] font-bold">FieldSync <span className="text-signal">AI</span></span>
        </Link>
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-live">Ops-grade field service</p>
          <h2 className="mt-3 font-display text-[30px] font-bold leading-tight tracking-tight text-neutral-50">
            The board your whole day runs on.
          </h2>
          {/* mini ticket artifact */}
          <div className="relative mt-8 w-[270px] rounded-lg border border-opsline bg-ops p-3.5 shadow-lift">
            <div className="absolute inset-x-1.5 top-0 border-t border-dashed border-opsline" />
            <p className="font-mono text-[10px] tracking-wider text-neutral-500">#FS-2294 · 09:30</p>
            <p className="mt-1 text-[13px] font-semibold text-neutral-100">EV charger install — 7.4kW</p>
            <span className="absolute right-3 top-3 rotate-[-9deg] rounded-[3px] border-2 border-warn px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase tracking-[0.16em] text-warn opacity-90" style={{ filter: "url(#stampRough)" }}>
              En Route
            </span>
            <p className="mt-2 border-t border-opsline/70 pt-2 font-mono text-[10px] text-neutral-500">Raj Menon · ETA 8 min</p>
          </div>
          <p className="mt-8 font-mono text-[10px] uppercase tracking-[0.2em] text-neutral-500">
            1,284 jobs this week · 94% on-time · 4.8★
          </p>
        </div>
        <p className="font-mono text-[9.5px] uppercase tracking-[0.2em] text-neutral-600">© 2026 FieldSync AI</p>
      </aside>

      {/* form side */}
      <div className="flex min-h-screen flex-col px-5 py-6">
        <div className="flex items-center justify-between">
          <Link href="/" className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold sf-text2 hover:text-signal">
            <ArrowLeft size={14} /> Back to site
          </Link>
          <Link href="/" className="flex items-center gap-2 lg:hidden">
            <span className="grid h-7 w-7 place-items-center rounded-md bg-signal text-white"><Zap size={13} strokeWidth={2.6} /></span>
            <span className="font-display text-[15px] font-bold">FieldSync <span className="text-signal">AI</span></span>
          </Link>
        </div>
        <div className="mx-auto flex w-full max-w-[420px] flex-1 flex-col justify-center py-10">
          {children}
          {side}
        </div>
      </div>
    </div>
  );
}
