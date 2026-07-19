"use client";

import type { ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X, Sparkles } from "lucide-react";

/* ---------------- KPI / section primitives ---------------- */

export function Kicker({ children, tone = "dark" }: { children: ReactNode; tone?: "dark" | "light" }) {
  return (
    <p className={`font-mono text-[10px] uppercase tracking-[0.22em] ${tone === "dark" ? "text-neutral-500" : "sf-text2"}`}>{children}</p>
  );
}

export function Panel({ children, className = "", tone = "dark" }: { children: ReactNode; className?: string; tone?: "dark" | "light" }) {
  return (
    <div className={`rounded-lg border ${tone === "dark" ? "border-opsline bg-ops" : "sf-border sf-surface"} ${className}`}>{children}</div>
  );
}

/* ---------------- Sparkline ---------------- */
export function Sparkline({ data, stroke = "#2DD4BF", w = 84, h = 26 }: { data: number[]; stroke?: string; w?: number; h?: number }) {
  const max = Math.max(...data), min = Math.min(...data);
  const pts = data.map((v, i) => `${(i / (data.length - 1)) * w},${h - 3 - ((v - min) / (max - min || 1)) * (h - 6)}`).join(" ");
  return (
    <svg width={w} height={h} className="overflow-visible">
      <polyline points={pts} fill="none" stroke={stroke} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={w} cy={h - 3 - ((data[data.length - 1] - min) / (max - min || 1)) * (h - 6)} r="2.2" fill={stroke} />
    </svg>
  );
}

/* ---------------- Area chart ---------------- */
export function AreaChart({ data, color = "#2DD4BF", height = 150, labels }: { data: number[]; color?: string; height?: number; labels?: string[] }) {
  const W = 100, H = 40;
  const max = Math.max(...data) * 1.12;
  const pts = data.map((v, i) => [((i / (data.length - 1)) * W).toFixed(2), (H - (v / max) * H).toFixed(2)]);
  const line = pts.map((p, i) => `${i === 0 ? "M" : "L"}${p[0]},${p[1]}`).join(" ");
  const area = `${line} L${W},${H} L0,${H} Z`;
  const gid = `ag${color.replace("#", "")}`;
  return (
    <div>
      <motion.svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" style={{ height, width: "100%" }} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
        <defs>
          <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity="0.32" />
            <stop offset="100%" stopColor={color} stopOpacity="0" />
          </linearGradient>
        </defs>
        {[0.33, 0.66].map((f) => (
          <line key={f} x1="0" x2={W} y1={H * f} y2={H * f} stroke="#2A313D" strokeWidth="0.25" strokeDasharray="1.5 1.5" />
        ))}
        <path d={area} fill={`url(#${gid})`} />
        <motion.path d={line} fill="none" stroke={color} strokeWidth="0.9" strokeLinecap="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.1, ease: "easeOut" }} vectorEffect="non-scaling-stroke" style={{ strokeWidth: 1.6 }} />
      </motion.svg>
      {labels && (
        <div className="mt-1 flex justify-between font-mono text-[9px] uppercase tracking-wider text-neutral-600">
          {labels.map((l) => <span key={l}>{l}</span>)}
        </div>
      )}
    </div>
  );
}

/* ---------------- Horizontal bar list ---------------- */
export function HBars({ items, tone = "dark" }: { items: { label: string; v: number; max?: number; c?: string }[]; tone?: "dark" | "light" }) {
  const max = Math.max(...items.map((i) => i.max ?? i.v));
  return (
    <div className="space-y-3">
      {items.map((i) => (
        <div key={i.label}>
          <div className={`mb-1 flex justify-between text-[12px] ${tone === "dark" ? "text-neutral-300" : "sf-text"}`}>
            <span className="truncate">{i.label}</span>
            <span className={`font-mono text-[11px] ${tone === "dark" ? "text-neutral-500" : "sf-text2"}`}>{i.v}</span>
          </div>
          <div className={`h-1.5 overflow-hidden rounded-full ${tone === "dark" ? "bg-ink" : "sf-inset"}`}>
            <motion.div
              initial={{ width: 0 }} animate={{ width: `${(i.v / max) * 100}%` }} transition={{ duration: 0.7, ease: "easeOut" }}
              className="h-full rounded-full" style={{ background: i.c ?? "#FF6B35" }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

/* ---------------- Donut ---------------- */
export function Donut({ items, size = 150, centerLabel }: { items: { label: string; v: number; c: string }[]; size?: number; centerLabel?: string }) {
  const total = items.reduce((s, i) => s + i.v, 0);
  const R = 42, C = 2 * Math.PI * R;
  const itemsWithOffsets = items.map((i, idx) => {
    const frac = i.v / total;
    const prevFracSum = items.slice(0, idx).reduce((sum, item) => sum + (item.v / total), 0);
    const off = -prevFracSum * C;
    return { i, frac, off };
  });

  return (
    <div className="flex items-center gap-5">
      <svg width={size} height={size} viewBox="0 0 100 100">
        {itemsWithOffsets.map(({ i, frac, off }) => {
          const dash = `${frac * C - 2} ${C - frac * C + 2}`;
          return (
            <motion.circle
              key={i.label} cx="50" cy="50" r={R} fill="none" stroke={i.c} strokeWidth="11"
              strokeDasharray={dash} strokeDashoffset={off} transform="rotate(-90 50 50)" strokeLinecap="butt"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5 }}
            />
          );
        })}
        <text x="50" y="47" textAnchor="middle" className="fill-neutral-100 font-display" fontSize="17" fontWeight="700">{total}</text>
        <text x="50" y="60" textAnchor="middle" className="fill-neutral-500" fontSize="6" letterSpacing="1.5">{centerLabel ?? "TOTAL"}</text>
      </svg>
      <div className="space-y-2">
        {items.map((i) => (
          <div key={i.label} className="flex items-center gap-2 text-[12px] text-neutral-300">
            <span className="h-2 w-2 rounded-sm" style={{ background: i.c }} />
            {i.label}
            <span className="font-mono text-[11px] text-neutral-500">{Math.round((i.v / total) * 100)}%</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ---------------- Filter pill ---------------- */
export function Pill({ active, onClick, children, tone = "dark" }: { active?: boolean; onClick?: () => void; children: ReactNode; tone?: "dark" | "light" }) {
  return (
    <button
      onClick={onClick}
      className={`btn-press whitespace-nowrap rounded-full border px-3 py-1.5 text-[12px] font-medium transition-colors ${
        active
          ? "border-live/60 bg-live/10 text-live"
          : tone === "dark"
            ? "border-opsline bg-ops text-neutral-400 hover:border-neutral-600 hover:text-neutral-200"
            : "sf-border sf-surface sf-text2 hover:sf-text"
      }`}
    >
      {children}
    </button>
  );
}

/* ---------------- AI badge ---------------- */
export function AiBadge({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-live/40 bg-live/10 px-2 py-0.5 font-mono text-[9.5px] uppercase tracking-[0.14em] text-live">
      <Sparkles size={10} /> {children}
    </span>
  );
}

/* ---------------- Modal ---------------- */
export function Modal({ open, onClose, title, children, wide }: { open: boolean; onClose: () => void; title?: string; children: ReactNode; wide?: boolean }) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[80] grid place-items-center bg-ink/70 p-4 backdrop-blur-sm" onClick={onClose}>
          <motion.div
            initial={{ scale: 0.94, y: 12 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.94, y: 12 }}
            transition={{ type: "spring", stiffness: 420, damping: 32 }}
            onClick={(e) => e.stopPropagation()}
            className={`w-full ${wide ? "max-w-2xl" : "max-w-md"} rounded-lg border border-opsline bg-ops p-5 text-neutral-200 shadow-lift`}
          >
            {title && (
              <div className="mb-4 flex items-center justify-between">
                <h3 className="font-display text-[16px] font-semibold text-neutral-100">{title}</h3>
                <button onClick={onClose} className="rounded p-1 text-neutral-500 hover:bg-ink hover:text-neutral-300" aria-label="Close"><X size={16} /></button>
              </div>
            )}
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* ---------------- Slide-over ---------------- */
export function SlideOver({ open, onClose, children, width = "max-w-[440px]" }: { open: boolean; onClose: () => void; children: ReactNode; width?: string }) {
  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} className="fixed inset-0 z-[70] bg-ink/60 backdrop-blur-[2px]" />
          <motion.aside
            initial={{ x: "105%" }} animate={{ x: 0 }} exit={{ x: "105%" }}
            transition={{ type: "spring", stiffness: 380, damping: 40 }}
            className={`fixed inset-y-0 right-0 z-[75] flex w-full ${width} flex-col border-l border-opsline bg-ink shadow-lift`}
          >
            {children}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}

/* ---------------- Status stepper (vertical timeline) ---------------- */
export function Stepper({ steps, current, tone = "dark" }: { steps: { label: string; time?: string }[]; current: number; tone?: "dark" | "light" }) {
  const dark = tone === "dark";
  return (
    <ol className="relative space-y-0">
      {steps.map((s, i) => {
        const done = i < current, cur = i === current;
        return (
          <li key={s.label} className="relative flex gap-3 pb-4 last:pb-0">
            {i < steps.length - 1 && (
              <span className={`absolute left-[11px] top-6 h-[calc(100%-18px)] w-px ${done || cur ? "bg-live/50" : dark ? "bg-opsline" : "sf-border"}`} />
            )}
            <span
              className={`relative z-10 grid h-[23px] w-[23px] shrink-0 place-items-center rounded-full border font-mono text-[10px] font-semibold ${
                done
                  ? "border-ok bg-ok/15 text-ok"
                  : cur
                    ? "border-live bg-live/15 text-live"
                    : dark
                      ? "border-opsline bg-ops text-neutral-600"
                      : "sf-border sf-surface sf-text2"
              }`}
            >
              {cur && <span className="ping-ring absolute h-[23px] w-[23px] rounded-full border border-live" />}
              {done ? "✓" : i + 1}
            </span>
            <div className="pt-0.5">
              <p className={`text-[12.5px] font-medium leading-none ${cur ? (dark ? "text-live" : "text-live") : done ? (dark ? "text-neutral-300" : "sf-text") : dark ? "text-neutral-600" : "sf-text2"}`}>
                {s.label}
              </p>
              {s.time && <p className={`mt-1 font-mono text-[10px] ${dark ? "text-neutral-600" : "sf-text2"}`}>{s.time}</p>}
            </div>
          </li>
        );
      })}
    </ol>
  );
}

/* ---------------- Empty state ---------------- */
export function EmptyState({ icon: Icon, title, sub, action, tone = "dark" }: { icon: React.ComponentType<{ size?: number; className?: string }>; title: string; sub: string; action?: ReactNode; tone?: "dark" | "light" }) {
  const dark = tone === "dark";
  return (
    <div className={`flex flex-col items-center rounded-lg border border-dashed px-6 py-12 text-center ${dark ? "border-opsline bg-ops/40" : "sf-border"}`}>
      <span className={`grid h-12 w-12 place-items-center rounded-full ${dark ? "bg-ops text-neutral-500" : "sf-inset sf-text2"}`}>
        <Icon size={20} />
      </span>
      <p className={`mt-3 font-display text-[15px] font-semibold ${dark ? "text-neutral-200" : "sf-text"}`}>{title}</p>
      <p className={`mt-1 max-w-xs text-[12.5px] leading-relaxed ${dark ? "text-neutral-500" : "sf-text2"}`}>{sub}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

/* ---------------- Live pulse pin ---------------- */
export function PulsePin({ color = "#2DD4BF", label, x, y, onClick }: { color?: string; label?: string; x: string; y: string; onClick?: () => void }) {
  return (
    <div className="absolute -translate-x-1/2 -translate-y-1/2" style={{ left: x, top: y }}>
      <button onClick={onClick} className="relative block" aria-label={label ?? "Map pin"}>
        <span className="ping-ring absolute -inset-3 rounded-full border-2" style={{ borderColor: color }} />
        <span className="relative block h-3.5 w-3.5 rounded-full border-2 border-ink shadow-lift" style={{ background: color }} />
      </button>
      {label && (
        <span className="mt-2 block -translate-x-[22%] whitespace-nowrap rounded border border-opsline bg-ink/90 px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-wider text-neutral-300">
          {label}
        </span>
      )}
    </div>
  );
}
