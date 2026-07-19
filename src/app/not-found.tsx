"use client";

import Link from "next/link";
import { Compass, LayoutDashboard, Store } from "lucide-react";
import { StampFilter } from "@/components/ticket";

export default function NotFound() {
  return (
    <div className="blueprint grid min-h-screen place-items-center p-6 text-neutral-200">
      <StampFilter />
      <div className="relative w-full max-w-md rounded-lg border border-opsline bg-ops p-8 text-center shadow-lift">
        <div aria-hidden className="absolute inset-x-1.5 top-0 border-t border-dashed border-opsline" />
        <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-neutral-500">Lost ticket</p>
        <p className="mt-3 font-display text-[64px] font-bold leading-none tracking-tight text-neutral-50">
          4<span className="text-signal">0</span>4
        </p>
        <span className="mt-2 inline-block rotate-[-8deg] rounded-[3px] border-2 border-bad px-2.5 py-1 font-mono text-[11px] font-bold uppercase tracking-[0.22em] text-bad opacity-90" style={{ filter: "url(#stampRough)" }}>
          Not found
        </span>
        <p className="mt-4 text-[13.5px] leading-relaxed text-neutral-400">
          This ticket number doesn&apos;t exist — the page may have been archived or the URL mistyped. Every real route should be reachable from the nav.
        </p>
        <div className="mt-6 grid gap-2">
          <Link href="/" className="btn-press flex items-center justify-center gap-2 rounded-md bg-signal py-2.5 text-[13px] font-semibold text-ink hover:brightness-110">
            <Store size={14} /> Storefront
          </Link>
          <div className="grid grid-cols-2 gap-2">
            <Link href="/admin/dispatch-board" className="btn-press flex items-center justify-center gap-1.5 rounded-md border border-opsline py-2.5 text-[12px] font-semibold text-neutral-300 hover:border-neutral-500">
              <LayoutDashboard size={13} /> Dispatch board
            </Link>
            <Link href="/tech/jobs" className="btn-press flex items-center justify-center gap-1.5 rounded-md border border-opsline py-2.5 text-[12px] font-semibold text-neutral-300 hover:border-neutral-500">
              <Compass size={13} /> Technician app
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
