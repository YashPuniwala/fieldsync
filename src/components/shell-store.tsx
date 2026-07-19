"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { Zap, Menu, X, Sun, Moon, MapPin, ShieldCheck, Clock3 } from "lucide-react";
import { StampFilter } from "@/components/ticket";

export function StorefrontShell({ children, wide }: { children: ReactNode; wide?: boolean }) {
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const saved = typeof window !== "undefined" ? (localStorage.getItem("sf-theme") as "light" | "dark" | null) : null;
    if (saved) {
      setTimeout(() => setTheme(saved), 0);
    }
  }, []);

  const toggle = () => {
    const next = theme === "light" ? "dark" : "light";
    setTheme(next);
    localStorage.setItem("sf-theme", next);
  };

  const links = [
    { href: "/voltedge", label: "Find a Pro" },
    { href: "/pricing", label: "Pricing" },
    { href: "/customer/dashboard", label: "My Jobs" },
    { href: "/login", label: "Log in" },
  ];

  return (
    <div data-sf={theme} className="sf-bg sf-text min-h-screen transition-colors duration-200 selection:bg-signal/30">
      <StampFilter />
      <header className="sticky top-0 z-40 border-b sf-border sf-surface/85 backdrop-blur-md">
        <div className={`mx-auto flex h-16 items-center gap-3 px-4 ${wide ? "max-w-[1440px]" : "max-w-6xl"}`}>
          <Link href="/" className="flex items-center gap-2.5">
            <span className="grid h-8 w-8 place-items-center rounded-md bg-signal text-white">
              <Zap size={16} strokeWidth={2.6} />
            </span>
            <span className="font-display text-[17px] font-bold tracking-tight">
              FieldSync <span className="text-signal">AI</span>
            </span>
          </Link>
          <nav className="ml-8 hidden items-center gap-6 md:flex">
            {links.map((l) => (
              <Link key={l.href} href={l.href} className="sf-text2 text-[13.5px] font-medium transition-colors hover:text-signal">
                {l.label}
              </Link>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-2">
            <button onClick={toggle} className="btn-press grid h-9 w-9 place-items-center rounded-md border sf-border sf-surface sf-text2" aria-label="Toggle theme">
              {theme === "light" ? <Moon size={15} /> : <Sun size={15} />}
            </button>
            <Link href="/voltedge/book" className="btn-press hidden rounded-md bg-signal px-4 py-2 text-[13.5px] font-semibold text-white shadow-[0_6px_20px_-8px_#FF6B35] hover:brightness-105 sm:block">
              Book a Service
            </Link>
            <button onClick={() => setOpen((v) => !v)} className="btn-press grid h-9 w-9 place-items-center rounded-md border sf-border sf-surface md:hidden" aria-label="Menu">
              {open ? <X size={16} /> : <Menu size={16} />}
            </button>
          </div>
        </div>
        <AnimatePresence>
          {open && (
            <motion.nav
              initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden border-t sf-border md:hidden"
            >
              <div className="flex flex-col gap-1 p-3">
                {links.map((l) => (
                  <Link key={l.href} href={l.href} onClick={() => setOpen(false)} className="rounded-md px-3 py-2.5 text-[14px] font-medium hover:bg-[var(--sf-inset)]">
                    {l.label}
                  </Link>
                ))}
                <Link href="/voltedge/book" onClick={() => setOpen(false)} className="mt-1 rounded-md bg-signal px-3 py-2.5 text-center text-[14px] font-semibold text-white">
                  Book a Service
                </Link>
              </div>
            </motion.nav>
          )}
        </AnimatePresence>
      </header>
      <div className={`mx-auto ${wide ? "max-w-[1440px]" : "max-w-6xl"} px-4`}>{children}</div>
      <SiteFooter />
    </div>
  );
}

export function SiteFooter() {
  return (
    <footer className="mt-20 border-t sf-border">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 md:grid-cols-4">
        <div className="md:col-span-2">
          <div className="flex items-center gap-2.5">
            <span className="grid h-8 w-8 place-items-center rounded-md bg-signal text-white"><Zap size={16} strokeWidth={2.6} /></span>
            <span className="font-display text-[17px] font-bold">FieldSync <span className="text-signal">AI</span></span>
          </div>
          <p className="sf-text2 mt-3 max-w-sm text-[13.5px] leading-relaxed">
            The AI dispatch board for the trades. Bookings, routing, live tracking and payouts — one ops console for teams that fix, build and clean.
          </p>
          <div className="mt-4 flex flex-wrap gap-4 font-mono text-[10.5px] uppercase tracking-[0.16em] sf-text2">
            <span className="flex items-center gap-1.5"><ShieldCheck size={12} className="text-ok" /> Verified pros</span>
            <span className="flex items-center gap-1.5"><Clock3 size={12} className="text-warn" /> On-time SLA</span>
            <span className="flex items-center gap-1.5"><MapPin size={12} className="text-live" /> Live GPS</span>
          </div>
        </div>
        {[
          { h: "Product", ls: [["Dispatch Board", "/admin/dispatch-board"], ["Pricing", "/pricing"], ["Book a Service", "/voltedge/book"], ["Customer Portal", "/customer/dashboard"]] },
          { h: "Company", ls: [["For Businesses", "/signup"], ["Technician App", "/tech/jobs"], ["Ops Console", "/admin/dashboard"], ["Platform Admin", "/superadmin/companies"]] },
        ].map((c) => (
          <div key={c.h}>
            <p className="font-mono text-[10.5px] uppercase tracking-[0.2em] sf-text2">{c.h}</p>
            <ul className="mt-3 space-y-2">
              {c.ls.map(([label, href]) => (
                <li key={href + label}>
                  <Link href={href} className="sf-text2 text-[13px] hover:text-signal">{label}</Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t sf-border py-4 text-center font-mono text-[10px] uppercase tracking-[0.2em] sf-text2">
        © 2026 FieldSync AI · Field service, synced.
      </div>
    </footer>
  );
}
