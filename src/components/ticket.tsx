"use client";

import type { ReactNode } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { MapPin, Clock, ImageIcon } from "lucide-react";
import { STATUS, inr, type Job, type JobStatus } from "@/lib/mock-data";

/** SVG turbulence filter that gives stamps a rough, inked edge. Render once per app. */
export function StampFilter() {
  return (
    <svg aria-hidden width="0" height="0" className="absolute">
      <filter id="stampRough">
        <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" result="n" />
        <feDisplacementMap in="SourceGraphic" in2="n" scale="1.7" />
      </filter>
    </svg>
  );
}

export function Stamp({ status, className = "" }: { status: any; className?: string }) {
  const normalizedStatus = String(status).toLowerCase() as JobStatus;
  const meta = STATUS[normalizedStatus];
  const reduce = useReducedMotion();
  if (!meta || !meta.stamp) return null;
  return (
    <motion.div
      key={status}
      initial={reduce ? false : { scale: 2.2, rotate: -26, opacity: 0 }}
      animate={{ scale: 1, rotate: -9, opacity: 1 }}
      transition={{ type: "spring", stiffness: 520, damping: 20, mass: 0.55 }}
      className={`pointer-events-none select-none rounded-[3px] border-2 px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.16em] opacity-90 ${meta.stampCls} ${className}`}
      style={{ filter: "url(#stampRough)" }}
    >
      {meta.label}
    </motion.div>
  );
}

function Perforation({ tone }: { tone: "dark" | "light" }) {
  const hole = tone === "dark" ? "#10141b" : "var(--sf-bg)";
  return (
    <div
      aria-hidden
      className="relative h-[9px] w-full"
      style={{
        backgroundImage: `radial-gradient(circle 3px at 9px 4.5px, ${hole} 3.3px, rgba(0,0,0,0) 3.5px)`,
        backgroundSize: "20px 9px",
        backgroundRepeat: "repeat-x",
      }}
    >
      <div className={`absolute inset-x-1.5 top-[4px] border-t border-dashed ${tone === "dark" ? "border-opsline" : "sf-border"}`} />
    </div>
  );
}

interface TicketProps {
  job: Job;
  tone?: "dark" | "light";
  onClick?: () => void;
  className?: string;
  dragging?: boolean;
  dim?: boolean;
  footer?: ReactNode;
  compact?: boolean;
}

export function Ticket({ job, tone = "dark", onClick, className = "", dragging, dim, footer, compact }: TicketProps) {
  const meta = STATUS[job.status];
  const dark = tone === "dark";
  return (
    <div
      role={onClick ? "button" : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={onClick ? (e) => e.key === "Enter" && onClick() : undefined}
      onClick={onClick}
      className={`relative w-full rounded-lg border text-left shadow-ticket transition-all duration-150 ${
        dark ? "border-opsline bg-ops text-neutral-200" : "sf-border sf-surface sf-text"
      } ${dragging ? "z-30 rotate-[2.5deg] scale-[1.04] shadow-lift" : onClick ? "card-hover cursor-pointer" : ""} ${
        dim ? "opacity-40 saturate-50" : ""
      } ${className}`}
    >
      <Perforation tone={tone} />
      <div className={compact ? "px-3 pb-2.5 pt-1" : "px-3.5 pb-3 pt-1.5"}>
        <div className="flex items-center justify-between gap-2">
          <span className="font-mono text-[11px] font-medium tracking-wider text-neutral-500">{job.id}</span>
          <span className={`flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.14em] ${dark ? "text-neutral-400" : "sf-text2"}`}>
            <span className={`h-1.5 w-1.5 rounded-full ${meta.dot} ${job.status === "enroute" || job.status === "inprogress" ? "live-dot" : ""}`} />
            {meta.label}
          </span>
          <Stamp status={job.status} className="absolute right-2 top-7 z-10" />
        </div>
        <p className={`mt-1 text-[13px] font-semibold leading-snug ${dark ? "text-neutral-100" : "sf-text"}`}>{job.service}</p>
        <p className={`mt-0.5 truncate text-[12px] ${dark ? "text-neutral-400" : "sf-text2"}`}>{job.customer}</p>
        {!compact && (
          <div className={`mt-2 flex items-center gap-1 text-[11.5px] ${dark ? "text-neutral-500" : "sf-text2"}`}>
            <MapPin size={11} className="shrink-0" />
            <span className="truncate">{job.address}</span>
          </div>
        )}
        <div className={`mt-2.5 flex items-center justify-between border-t pt-2 ${dark ? "border-opsline/70" : "sf-border"}`}>
          <span className={`flex items-center gap-1 font-mono text-[11px] ${dark ? "text-neutral-400" : "sf-text2"}`}>
            <Clock size={11} /> {job.time}
            {job.photos > 0 && (
              <span className="ml-2 flex items-center gap-0.5">
                <ImageIcon size={11} /> {job.photos}
              </span>
            )}
          </span>
          <span className="font-mono text-[12px] font-semibold text-neutral-300">{inr(job.price)}</span>
        </div>
      </div>
      {footer}
    </div>
  );
}
