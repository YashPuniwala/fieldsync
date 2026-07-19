"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Zap, Briefcase, Map, Bell, User } from "lucide-react";
import { StampFilter } from "@/components/ticket";

const TABS = [
  { href: "/tech/jobs", label: "Jobs", icon: Briefcase },
  { href: "/tech/map", label: "Map", icon: Map },
  { href: "/tech/notifications", label: "Alerts", icon: Bell },
  { href: "/tech/profile", label: "Profile", icon: User },
];

export function TechShell({ title, sub, actions, children }: { title: string; sub?: string; actions?: ReactNode; children: ReactNode }) {
  const pathname = usePathname();
  return (
    <div className="blueprint min-h-screen">
      <StampFilter />
      <div className="mx-auto flex min-h-screen w-full max-w-md flex-col border-x border-opsline/60 bg-ink/40">
        <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-opsline bg-ink/90 px-4 backdrop-blur-md">
          <span className="grid h-7 w-7 place-items-center rounded-md bg-signal text-ink">
            <Zap size={14} strokeWidth={2.6} />
          </span>
          <div className="min-w-0 flex-1">
            <p className="font-mono text-[9px] uppercase tracking-[0.22em] text-live">{sub ?? "Technician · Field Mode"}</p>
            <h1 className="truncate font-display text-[15px] font-semibold leading-tight text-neutral-100">{title}</h1>
          </div>
          {actions}
        </header>
        <main className="flex-1 px-3.5 pb-24 pt-3.5">{children}</main>
        <nav className="fixed bottom-0 left-1/2 z-40 flex w-full max-w-md -translate-x-1/2 border-t border-opsline bg-ink/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md">
          {TABS.map(({ href, label, icon: Icon }) => {
            const active = pathname.startsWith(href);
            return (
              <Link key={href} href={href} className={`flex flex-1 flex-col items-center gap-0.5 py-2.5 text-[10px] font-medium ${active ? "text-live" : "text-neutral-500"}`}>
                <Icon size={19} strokeWidth={active ? 2.4 : 1.8} />
                {label}
                <span className={`h-[3px] w-5 rounded-full transition-colors ${active ? "bg-live" : "bg-transparent"}`} />
              </Link>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
