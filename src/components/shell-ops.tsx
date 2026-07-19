"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  Zap, LayoutDashboard, CalendarRange, Briefcase, HardHat, Users, ListChecks,
  BarChart3, Settings, Building2, Activity, Bell, Search, ChevronDown, Menu, X,
  LogOut, Radar, PanelLeftClose, PanelLeftOpen, Smartphone, Store,
  Wallet, Cpu, FileText, CreditCard
} from "lucide-react";
import { NOTIFS } from "@/lib/mock-data";
import { useToast } from "@/lib/toast";
import { StampFilter } from "@/components/ticket";

const NAV_OPS = [
  { href: "/admin/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/dispatch-board", label: "Dispatch Board", icon: CalendarRange },
  { href: "/admin/jobs", label: "Jobs", icon: Briefcase },
  { href: "/admin/technicians", label: "Technicians", icon: HardHat },
  { href: "/admin/customers", label: "Customers", icon: Users },
  { href: "/admin/services", label: "Services", icon: ListChecks },
  { href: "/admin/reports", label: "Reports", icon: BarChart3 },
  { href: "/admin/payouts", label: "Payouts & Billing", icon: Wallet },
  { href: "/admin/integrations", label: "Integrations", icon: Cpu },
  { href: "/admin/settings", label: "Settings", icon: Settings },
];

const NAV_SUPER = [
  { href: "/superadmin/companies", label: "Companies", icon: Building2 },
  { href: "/superadmin/analytics", label: "Platform Analytics", icon: Activity },
  { href: "/superadmin/billing", label: "Platform Billing", icon: CreditCard },
  { href: "/superadmin/settings", label: "System Settings", icon: Settings },
  { href: "/superadmin/audit", label: "Audit Log", icon: FileText },
];

function Logo({ compact }: { compact?: boolean }) {
  return (
    <Link href="/" className="flex items-center gap-2.5">
      <span className="grid h-8 w-8 shrink-0 place-items-center rounded-md bg-signal text-ink">
        <Zap size={16} strokeWidth={2.6} />
      </span>
      {!compact && (
        <span className="leading-none">
          <span className="block font-display text-[15px] font-bold tracking-tight text-neutral-100">FieldSync <span className="text-signal">AI</span></span>
          <span className="mt-1 block font-mono text-[9px] uppercase tracking-[0.22em] text-neutral-500">Ops Console</span>
        </span>
      )}
    </Link>
  );
}

export function OpsShell({
  role, title, crumb, actions, children,
}: {
  role: "admin" | "superadmin";
  title: string;
  crumb: string;
  actions?: ReactNode;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const toast = useToast();
  const [rail, setRail] = useState(false);
  const [mobile, setMobile] = useState(false);
  const [notif, setNotif] = useState(false);
  const [user, setUser] = useState(false);
  const nav = role === "superadmin" ? NAV_SUPER : NAV_OPS;
  const unread = NOTIFS.filter((n) => n.unread).length;

  const renderNavItems = (compact?: boolean) => (
    <nav className="mt-5 flex flex-1 flex-col gap-0.5 px-2.5">
      {nav.map(({ href, label, icon: Icon }) => {
        const active = pathname.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            onClick={() => setMobile(false)}
            className={`relative flex items-center gap-3 rounded-md px-2.5 py-2 text-[13px] font-medium transition-colors ${
              active ? "bg-ops text-live" : "text-neutral-400 hover:bg-ops/60 hover:text-neutral-200"
            }`}
          >
            {active && <span className="absolute left-0 top-1/2 h-4 w-[2.5px] -translate-y-1/2 rounded-full bg-live" />}
            <Icon size={17} className="shrink-0" />
            {!compact && <span className="truncate">{label}</span>}
          </Link>
        );
      })}
      <div className="mt-auto pb-3">
        <div className={`mb-2 rounded-md border border-live/30 bg-live/5 p-2.5 ${compact ? "hidden" : ""}`}>
          <div className="flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.18em] text-live">
            <Radar size={11} className="live-dot" /> System live
          </div>
          <p className="mt-1 text-[11px] text-neutral-400">5 techs online · 14 jobs today</p>
        </div>
        <Link href="/login" className="flex items-center gap-3 rounded-md px-2.5 py-2 text-[13px] text-neutral-500 hover:bg-ops/60 hover:text-neutral-300">
          <LogOut size={17} /> {!compact && "Sign out"}
        </Link>
      </div>
    </nav>
  );

  return (
    <div className="blueprint min-h-screen">
      <StampFilter />
      {/* Desktop sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 hidden flex-col border-r border-opsline bg-ink/85 backdrop-blur-md transition-all duration-200 md:flex ${
          rail ? "w-[68px]" : "w-[228px]"
        }`}
      >
        <div className="flex h-14 items-center justify-between border-b border-opsline px-3.5">
          <Logo compact={rail} />
          {!rail && (
            <button onClick={() => setRail(true)} className="rounded p-1 text-neutral-500 hover:bg-ops hover:text-neutral-300" aria-label="Collapse sidebar">
              <PanelLeftClose size={15} />
            </button>
          )}
        </div>
        {role === "superadmin" && !rail && (
          <button
            onClick={() => toast("info", "Tenant switched", "Now viewing VoltEdge Services")}
            className="mx-2.5 mt-3 flex items-center justify-between rounded-md border border-opsline bg-ops px-2.5 py-2 text-left hover:border-neutral-500"
          >
            <span>
              <span className="block text-[12px] font-semibold text-neutral-200">VoltEdge Services</span>
              <span className="font-mono text-[9.5px] uppercase tracking-widest text-neutral-500">BLR · Pro plan</span>
            </span>
            <ChevronDown size={14} className="text-neutral-500" />
          </button>
        )}
        {rail ? (
          <button onClick={() => setRail(false)} className="mx-auto mt-3 rounded p-1.5 text-neutral-500 hover:bg-ops hover:text-neutral-300" aria-label="Expand sidebar">
            <PanelLeftOpen size={15} />
          </button>
        ) : null}
        {renderNavItems(rail)}
      </aside>

      {/* Mobile drawer */}
      <AnimatePresence>
        {mobile && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setMobile(false)} className="fixed inset-0 z-40 bg-ink/70 backdrop-blur-sm md:hidden" />
            <motion.aside
              initial={{ x: -260 }} animate={{ x: 0 }} exit={{ x: -260 }}
              transition={{ type: "spring", stiffness: 420, damping: 38 }}
              className="fixed inset-y-0 left-0 z-50 flex w-[240px] flex-col border-r border-opsline bg-ink md:hidden"
            >
              <div className="flex h-14 items-center justify-between border-b border-opsline px-3.5">
                <Logo />
                <button onClick={() => setMobile(false)} className="rounded p-1 text-neutral-400 hover:bg-ops" aria-label="Close menu"><X size={16} /></button>
              </div>
              {renderNavItems()}
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main */}
      <div className={`min-w-0 transition-all duration-200 ${rail ? "md:pl-[68px]" : "md:pl-[228px]"}`}>
        <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-opsline bg-ink/85 px-4 backdrop-blur-md">
          <button onClick={() => setMobile(true)} className="rounded p-1.5 text-neutral-400 hover:bg-ops md:hidden" aria-label="Open menu">
            <Menu size={18} />
          </button>
          <div className="min-w-0 flex-1">
            <p className="font-mono text-[9.5px] uppercase tracking-[0.22em] text-neutral-500">{crumb}</p>
            <h1 className="truncate font-display text-[16px] font-semibold leading-tight text-neutral-100">{title}</h1>
          </div>
          <div className="relative hidden sm:block">
            <Search size={14} className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-neutral-500" />
            <input
              placeholder="Search jobs, techs, customers…"
              onKeyDown={(e) => e.key === "Enter" && toast("info", "Search is mocked", "Query queued: #FS-2291")}
              className="w-56 rounded-md border border-opsline bg-ops py-1.5 pl-8 pr-3 text-[12.5px] text-neutral-200 placeholder:text-neutral-600 lg:w-72"
            />
          </div>
          {actions}
          <div className="relative">
            <button onClick={() => { setNotif((v) => !v); setUser(false); }} className="relative rounded-md border border-opsline bg-ops p-2 text-neutral-400 hover:text-neutral-200" aria-label="Notifications">
              <Bell size={15} />
              {unread > 0 && <span className="absolute -right-1 -top-1 grid h-4 min-w-4 place-items-center rounded-full bg-signal px-1 font-mono text-[9px] font-semibold text-ink">{unread}</span>}
            </button>
            <AnimatePresence>
              {notif && (
                <>
                  <div className="fixed inset-0 z-10" onClick={() => setNotif(false)} />
                  <motion.div
                    initial={{ opacity: 0, y: -6, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -6, scale: 0.98 }}
                    transition={{ duration: 0.15 }}
                    className="absolute right-0 z-20 mt-2 w-[300px] overflow-hidden rounded-lg border border-opsline bg-ops shadow-lift"
                  >
                    <p className="border-b border-opsline px-3 py-2 font-mono text-[10px] uppercase tracking-[0.18em] text-neutral-500">Notifications</p>
                    {NOTIFS.map((n, i) => (
                      <div key={i} className="flex items-start gap-2.5 border-b border-opsline/50 px-3 py-2.5 last:border-0 hover:bg-ink/40">
                        <span className={`mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full ${n.unread ? "bg-live" : "bg-neutral-600"}`} />
                        <p className="flex-1 text-[12px] leading-snug text-neutral-300">{n.m}</p>
                        <span className="font-mono text-[10px] text-neutral-600">{n.t}</span>
                      </div>
                    ))}
                  </motion.div>
                </>
              )}
            </AnimatePresence>
          </div>
          <div className="relative">
            <button onClick={() => { setUser((v) => !v); setNotif(false); }} className="flex items-center gap-1.5 rounded-md border border-opsline bg-ops p-1 pr-1.5 hover:border-neutral-600">
              <span className="grid h-7 w-7 place-items-center rounded bg-[#f5a62322] font-display text-[11px] font-bold text-warn">
                {role === "superadmin" ? "SA" : "AD"}
              </span>
              <ChevronDown size={13} className="text-neutral-500" />
            </button>
            <AnimatePresence>
              {user && (
                <>
                  <div className="fixed inset-0 z-10" onClick={() => setUser(false)} />
                  <motion.div
                    initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.15 }}
                    className="absolute right-0 z-20 mt-2 w-[220px] overflow-hidden rounded-lg border border-opsline bg-ops p-1 shadow-lift"
                  >
                    <p className="px-2.5 py-2 text-[12px] font-semibold text-neutral-200">{role === "superadmin" ? "Apex Platform Admin" : "Anita Rao — Company Admin"}</p>
                    <p className="border-b border-opsline px-2.5 pb-2 font-mono text-[10px] text-neutral-500">{role === "superadmin" ? "SUPER ADMIN" : "VOLTEDGE SERVICES"}</p>
                    {[
                      { href: "/tech/jobs", icon: Smartphone, label: "Preview technician view" },
                      { href: "/customer/dashboard", icon: Users, label: "Preview customer view" },
                      { href: "/", icon: Store, label: "Back to storefront" },
                    ].map(({ href, icon: Icon, label }) => (
                      <Link key={href} href={href} className="mt-0.5 flex items-center gap-2 rounded px-2.5 py-1.5 text-[12.5px] text-neutral-400 hover:bg-ink/60 hover:text-neutral-200">
                        <Icon size={13} /> {label}
                      </Link>
                    ))}
                  </motion.div>
                </>
              )}
            </AnimatePresence>
          </div>
        </header>
        <main className="mx-auto w-full max-w-[1440px] p-4 md:p-6">{children}</main>
      </div>
    </div>
  );
}
