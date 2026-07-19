"use client";

import { useState, type ReactNode } from "react";
import { Building2, Clock3, Bell, CreditCard, Users, CheckCircle2, Loader2, Unlink, Plus } from "lucide-react";
import { OpsShell } from "@/components/shell-ops";
import { Panel, Kicker, Modal } from "@/components/widgets";
import { useToast } from "@/lib/toast";

const TABS = [
  { id: "company", label: "Company Profile", icon: Building2 },
  { id: "hours", label: "Business Hours", icon: Clock3 },
  { id: "notif", label: "Notifications", icon: Bell },
  { id: "billing", label: "Billing & Payouts", icon: CreditCard },
  { id: "team", label: "Team & Roles", icon: Users },
] as const;

type Payout = "connected" | "pending" | "none";

function Field({ label, value, mono }: { label: string; value?: string; mono?: boolean }) {
  return (
    <label className="block">
      <span className="mb-1 block font-mono text-[9.5px] uppercase tracking-[0.18em] text-neutral-500">{label}</span>
      <input defaultValue={value} className={`w-full rounded-md border border-opsline bg-ink px-3 py-2 text-[13px] text-neutral-200 ${mono ? "font-mono" : ""}`} />
    </label>
  );
}

function Toggle({ on, onClick }: { on: boolean; onClick: () => void }) {
  return (
    <button onClick={onClick} role="switch" aria-checked={on} className={`relative h-5.5 w-10 shrink-0 rounded-full border transition-colors ${on ? "border-live/60 bg-live/25" : "border-opsline bg-ink"}`} style={{ height: 22 }}>
      <span className={`absolute top-0.5 h-4 w-4 rounded-full transition-all ${on ? "left-[22px] bg-live" : "left-0.5 bg-neutral-500"}`} />
    </button>
  );
}

function Row({ children }: { children: ReactNode }) {
  return <div className="flex items-center justify-between gap-3 border-b border-opsline/60 py-3 last:border-0">{children}</div>;
}

export default function AdminSettings() {
  const toast = useToast();
  const [tab, setTab] = useState<(typeof TABS)[number]["id"]>("company");
  const [payout, setPayout] = useState<Payout>("connected");
  const [toggles, setToggles] = useState<Record<string, boolean>>({ sms: true, wa: true, email: false, sla: true });
  const [days, setDays] = useState<Record<string, boolean>>({ Mon: true, Tue: true, Wed: true, Thu: true, Fri: true, Sat: true, Sun: false });
  const [invite, setInvite] = useState(false);

  const flip = (k: string) => setToggles((t) => ({ ...t, [k]: !t[k] }));

  const payoutCard = {
    connected: { icon: CheckCircle2, c: "text-ok", bg: "border-ok/40 bg-ok/5", title: "Razorpay Route linked", sub: "HDFC ••4821 · settlements T+1", cta: "Manage account" },
    pending: { icon: Loader2, c: "text-warn", bg: "border-warn/40 bg-warn/5", title: "KYC under review", sub: "Submitted 2 days ago · typically 24–48h", cta: "Check status" },
    none: { icon: Unlink, c: "text-bad", bg: "border-bad/40 bg-bad/5", title: "No payout account", sub: "Customers can't pay you online yet", cta: "Connect Razorpay" },
  }[payout];

  return (
    <OpsShell role="admin" title="Settings" crumb="Company · VoltEdge Services">
      <div className="no-scrollbar mb-4 flex gap-1.5 overflow-x-auto border-b border-opsline pb-px">
        {TABS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setTab(id)}
            className={`btn-press flex shrink-0 items-center gap-1.5 rounded-t-md border-b-2 px-3.5 py-2.5 text-[12.5px] font-semibold transition-colors ${
              tab === id ? "border-live text-live" : "border-transparent text-neutral-500 hover:text-neutral-300"
            }`}
          >
            <Icon size={13} /> {label}
          </button>
        ))}
      </div>

      <div className="max-w-3xl">
        {tab === "company" && (
          <Panel className="space-y-4 p-5">
            <div className="flex items-center gap-4">
              <span className="grid h-16 w-16 place-items-center rounded-lg border border-opsline bg-ink font-display text-[20px] font-bold text-signal">VE</span>
              <button onClick={() => toast("info", "Upload mocked", "logo-v3.png selected")} className="btn-press rounded-md border border-opsline bg-ink px-3 py-2 text-[12px] font-semibold text-neutral-300 hover:border-neutral-500">Change logo</button>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Business name" value="VoltEdge Services" />
              <Field label="Support phone" value="+91 80471 55500" mono />
              <Field label="Booking page slug" value="voltedge" mono />
              <Field label="GSTIN" value="29ABCDE1234F1Z5" mono />
            </div>
            <Field label="About (shown on storefront)" value="Certified electricians, HVAC techs and cleaners serving south Bengaluru since 2019. Background-verified crew, upfront pricing." />
            <button onClick={() => toast("ok", "Profile saved", "Storefront updated")} className="btn-press rounded-md bg-signal px-4 py-2 text-[13px] font-semibold text-ink hover:brightness-110">Save changes</button>
          </Panel>
        )}

        {tab === "hours" && (
          <Panel className="p-5">
            <Kicker>Operating hours per day</Kicker>
            <div className="mt-2">
              {Object.entries(days).map(([d, on]) => (
                <Row key={d}>
                  <span className={`w-24 text-[13px] font-semibold ${on ? "text-neutral-200" : "text-neutral-600"}`}>{d}</span>
                  <div className="flex items-center gap-2">
                    {["08:00", "10:00", "12:00"].map((t, i) => i === 0 && (
                      <select key={t} disabled={!on} defaultValue={t} className="rounded-md border border-opsline bg-ink px-2 py-1.5 font-mono text-[11.5px] text-neutral-300 disabled:opacity-40">{["07:00", "08:00", "09:00", "10:00"].map((x) => <option key={x}>{x}</option>)}</select>
                    ))}
                    <span className="font-mono text-[11px] text-neutral-600">→</span>
                    <select disabled={!on} defaultValue="20:00" className="rounded-md border border-opsline bg-ink px-2 py-1.5 font-mono text-[11.5px] text-neutral-300 disabled:opacity-40">{["18:00", "19:00", "20:00", "21:00"].map((x) => <option key={x}>{x}</option>)}</select>
                    <Toggle on={on} onClick={() => { setDays((dd) => ({ ...dd, [d]: !dd[d] })); toast("info", `${d} ${!on ? "open" : "closed"}`, "Slots regenerated"); }} />
                  </div>
                </Row>
              ))}
            </div>
          </Panel>
        )}

        {tab === "notif" && (
          <Panel className="p-5">
            <Kicker>How we reach your ops channel</Kicker>
            <div className="mt-2">
              {[
                { k: "sms", t: "SMS alerts", s: "New bookings, cancellations and SLA risk pings" },
                { k: "wa", t: "WhatsApp digest", s: "8am route plan for every technician" },
                { k: "email", t: "Email reports", s: "Weekly revenue + leaderboard summary" },
                { k: "sla", t: "SLA breach warnings", s: "Alert when a ticket sits unassigned 30+ min" },
              ].map((n) => (
                <Row key={n.k}>
                  <div><p className="text-[13px] font-semibold text-neutral-200">{n.t}</p><p className="text-[11.5px] text-neutral-500">{n.s}</p></div>
                  <Toggle on={toggles[n.k]} onClick={() => { flip(n.k); toast("ok", `${n.t} ${!toggles[n.k] ? "enabled" : "muted"}`); }} />
                </Row>
              ))}
            </div>
          </Panel>
        )}

        {tab === "billing" && (
          <div className="space-y-4">
            <button onClick={() => setPayout((p) => (p === "connected" ? "pending" : p === "pending" ? "none" : "connected"))} className="font-mono text-[10px] uppercase tracking-[0.18em] text-neutral-500 underline-offset-2 hover:text-live hover:underline">
              Demo: cycle payout state →
            </button>
            <div className={`flex items-center gap-4 rounded-lg border p-4 ${payoutCard.bg}`}>
              <payoutCard.icon size={26} className={`${payoutCard.c} ${payout === "pending" ? "animate-spin" : ""}`} />
              <div className="flex-1">
                <p className="text-[14px] font-semibold text-neutral-100">{payoutCard.title}</p>
                <p className="font-mono text-[11px] text-neutral-400">{payoutCard.sub}</p>
              </div>
              <span onClick={(e) => { e.stopPropagation(); toast("info", "Razorpay", payout === "none" ? "OAuth flow would open here" : "Opening Razorpay dashboard…"); }} className="btn-press cursor-pointer rounded-md bg-signal px-3 py-2 text-[12px] font-semibold text-ink">{payoutCard.cta}</span>
            </div>
            <Panel className="p-4">
              <Kicker>This month · split settlements</Kicker>
              <div className="mt-3 space-y-2 text-[12.5px]">
                {[["Customer payments collected", "₹1,26,400"], ["Technician payouts (Route)", "-₹88,050"], ["Your margin", "₹31,220"], ["FieldSync take-rate (3%)", "-₹7,130"]].map(([l, v]) => (
                  <div key={l} className="flex justify-between border-b border-opsline/50 pb-2 last:border-0"><span className="text-neutral-400">{l}</span><span className="font-mono text-neutral-200">{v}</span></div>
                ))}
              </div>
            </Panel>
          </div>
        )}

        {tab === "team" && (
          <Panel className="p-5">
            <div className="mb-2 flex items-center justify-between">
              <Kicker>People with console access</Kicker>
              <button onClick={() => setInvite(true)} className="btn-press flex items-center gap-1 rounded-md border border-opsline bg-ink px-2.5 py-1.5 text-[11.5px] font-semibold text-neutral-300 hover:border-neutral-500"><Plus size={12} /> Invite</button>
            </div>
            <div className="divide-y divide-opsline/60">
              {[
                { n: "Anita Rao", e: "anita@voltedge.in", r: "Company Admin" },
                { n: "Farhan Ali", e: "farhan@voltedge.in", r: "Dispatcher" },
                { n: "Divya Nair", e: "divya@voltedge.in", r: "Dispatcher" },
              ].map((m) => (
                <div key={m.e} className="flex items-center gap-3 py-3">
                  <span className="grid h-9 w-9 place-items-center rounded-full bg-signal/10 font-display text-[12px] font-bold text-signal">{m.n.split(" ").map((w) => w[0]).join("")}</span>
                  <div className="min-w-0 flex-1">
                    <p className="text-[13px] font-semibold text-neutral-200">{m.n}</p>
                    <p className="font-mono text-[11px] text-neutral-500">{m.e}</p>
                  </div>
                  <select defaultValue={m.r} onChange={() => toast("ok", "Role updated", `${m.n} is now ${m.r}`)} className="rounded-md border border-opsline bg-ink px-2 py-1.5 text-[11.5px] text-neutral-300">
                    <option>Company Admin</option><option>Dispatcher</option><option>Viewer</option>
                  </select>
                </div>
              ))}
            </div>
          </Panel>
        )}
      </div>

      <Modal open={invite} onClose={() => setInvite(false)} title="Invite team member">
        <input placeholder="Email address" className="w-full rounded-md border border-opsline bg-ink px-3 py-2 text-[13px] text-neutral-200 placeholder:text-neutral-600" />
        <button onClick={() => { setInvite(false); toast("ok", "Invite sent", "Magic link valid 48h"); }} className="btn-press mt-3 w-full rounded-md bg-signal py-2.5 text-[13px] font-semibold text-ink hover:brightness-110">Send invite</button>
      </Modal>
    </OpsShell>
  );
}
