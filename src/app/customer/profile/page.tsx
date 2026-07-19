"use client";

import { useState } from "react";
import { Home, MapPin, Plus, Trash2 } from "lucide-react";
import { StorefrontShell } from "@/components/shell-store";
import { useToast } from "@/lib/toast";

export default function CustomerProfile() {
  const toast = useToast();
  const [addrs, setAddrs] = useState([
    { id: 1, tag: "Home", line: "22, 4th Cross, Indiranagar, Bengaluru 560038" },
    { id: 2, tag: "Mom's place", line: "D-101, Purva Riviera, Marathahalli" },
  ]);
  const [prefs, setPrefs] = useState({ eta: true, offers: false, invoice: true });

  return (
    <StorefrontShell>
      <div className="mx-auto max-w-xl py-10">
        <p className="font-mono text-[10px] uppercase tracking-[0.24em] sf-text2">Account</p>
        <h1 className="mt-1 font-display text-[28px] font-bold tracking-tight">Profile & preferences</h1>

        <section className="mt-7 rounded-xl border sf-border sf-surface p-5">
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] sf-text2">Details</p>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <input defaultValue="Karan Bhatt" className="rounded-lg border sf-border bg-transparent px-3 py-2.5 text-[13.5px] sf-text" />
            <input defaultValue="karan.bhatt@gmail.com" className="rounded-lg border sf-border bg-transparent px-3 py-2.5 text-[13.5px] sf-text" />
            <input defaultValue="+91 99801 44321" className="rounded-lg border sf-border bg-transparent px-3 py-2.5 font-mono text-[13px] sf-text" />
          </div>
          <button onClick={() => toast("ok", "Profile saved")} className="btn-press mt-4 rounded-md bg-signal px-4 py-2.5 text-[13px] font-semibold text-white">Save changes</button>
        </section>

        <section className="mt-4 rounded-xl border sf-border sf-surface p-5">
          <div className="flex items-center justify-between">
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] sf-text2">Saved addresses</p>
            <button onClick={() => { setAddrs((a) => [...a, { id: Date.now(), tag: "New address", line: "Tap to edit this address line" }]); toast("info", "Address added", "Edit the line to fill it in"); }} className="btn-press flex items-center gap-1 rounded-md border sf-border px-2.5 py-1.5 text-[11.5px] font-semibold"><Plus size={12} /> Add</button>
          </div>
          <div className="mt-3 space-y-2">
            {addrs.map((a) => (
              <div key={a.id} className="flex items-center gap-3 rounded-lg border sf-border p-3.5">
                <span className="grid h-9 w-9 place-items-center rounded-lg sf-inset sf-text2">{a.tag === "Home" ? <Home size={15} /> : <MapPin size={15} />}</span>
                <div className="min-w-0 flex-1">
                  <p className="text-[13px] font-semibold">{a.tag}</p>
                  <p className="truncate text-[12px] sf-text2">{a.line}</p>
                </div>
                <button onClick={() => { setAddrs((x) => x.filter((y) => y.id !== a.id)); toast("bad", "Address removed", a.tag); }} className="sf-text2 hover:text-bad" aria-label="Remove address"><Trash2 size={14} /></button>
              </div>
            ))}
          </div>
        </section>

        <section className="mt-4 rounded-xl border sf-border sf-surface p-5">
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] sf-text2">Notifications</p>
          <div className="mt-2 divide-y" style={{ borderColor: "var(--sf-line)" }}>
            {[
              { k: "eta" as const, t: "Technician ETA updates", s: "SMS + push when your pro is assigned, close, or delayed" },
              { k: "invoice" as const, t: "Invoices & receipts", s: "Email copy of every ticket stub" },
              { k: "offers" as const, t: "Offers & seasonal checkups", s: "AC pre-summer, AMС reminders — at most once a month" },
            ].map((p) => (
              <div key={p.k} className="flex items-center justify-between gap-4 py-3.5">
                <div><p className="text-[13.5px] font-semibold">{p.t}</p><p className="text-[12px] sf-text2">{p.s}</p></div>
                <button onClick={() => { setPrefs((x) => ({ ...x, [p.k]: !x[p.k] })); toast("ok", "Preference saved"); }} role="switch" aria-checked={prefs[p.k]} className="relative h-[22px] w-10 shrink-0 rounded-full transition-colors" style={{ background: prefs[p.k] ? "#0d9488" : "var(--sf-line)" }}>
                  <span className="absolute top-[3px] h-4 w-4 rounded-full bg-white shadow transition-all" style={{ left: prefs[p.k] ? 22 : 3 }} />
                </button>
              </div>
            ))}
          </div>
        </section>
      </div>
    </StorefrontShell>
  );
}
