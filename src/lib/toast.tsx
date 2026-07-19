"use client";

import { createContext, useCallback, useContext, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, AlertTriangle, Info } from "lucide-react";

type ToastKind = "ok" | "bad" | "info";
type Toast = { id: number; kind: ToastKind; title: string; sub?: string };

const ToastCtx = createContext<(kind: ToastKind, title: string, sub?: string) => void>(() => {});

export const useToast = () => useContext(ToastCtx);

let seq = 1;

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const push = useCallback((kind: ToastKind, title: string, sub?: string) => {
    const id = seq++;
    setToasts((t) => [...t.slice(-3), { id, kind, title, sub }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3400);
  }, []);

  return (
    <ToastCtx.Provider value={push}>
      {children}
      <div className="pointer-events-none fixed bottom-5 right-5 z-[100] flex w-[320px] max-w-[calc(100vw-2.5rem)] flex-col gap-2">
        <AnimatePresence>
          {toasts.map((t) => (
            <motion.div
              key={t.id}
              initial={{ opacity: 0, x: 28, scale: 0.96 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 28, scale: 0.96 }}
              transition={{ type: "spring", stiffness: 480, damping: 32 }}
              className="pointer-events-auto rounded-md border border-opsline bg-ink/95 p-3 pr-4 shadow-lift backdrop-blur"
              style={{ borderLeft: `3px solid ${t.kind === "ok" ? "#3DD68C" : t.kind === "bad" ? "#F0475B" : "#2DD4BF"}` }}
            >
              <div className="flex items-start gap-2.5">
                {t.kind === "ok" ? (
                  <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-ok" />
                ) : t.kind === "bad" ? (
                  <AlertTriangle size={16} className="mt-0.5 shrink-0 text-bad" />
                ) : (
                  <Info size={16} className="mt-0.5 shrink-0 text-live" />
                )}
                <div className="min-w-0">
                  <p className="text-[13px] font-semibold leading-tight text-neutral-100">{t.title}</p>
                  {t.sub ? <p className="mt-0.5 font-mono text-[11px] uppercase tracking-wider text-neutral-400">{t.sub}</p> : null}
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </ToastCtx.Provider>
  );
}
