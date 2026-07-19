"use client";

import { useState } from "react";
import {
  Cloud, Zap, Bot, Webhook, CheckCircle2, AlertCircle,
  ExternalLink, Settings2
} from "lucide-react";
import { OpsShell } from "@/components/shell-ops";
import { Panel, Kicker } from "@/components/widgets";
import { useToast } from "@/lib/toast";

interface Integration {
  id: string;
  name: string;
  desc: string;
  icon: React.ElementType;
  color: string;
  status: "connected" | "disconnected" | "pending";
  docsUrl?: string;
  envKey: string;
}

const INTEGRATIONS: Integration[] = [
  { id: "razorpay", name: "Razorpay", desc: "Payment processing and split payouts for technicians", icon: Zap, color: "text-signal", status: "connected", envKey: "RAZORPAY_KEY_ID" },
  { id: "aws-s3", name: "AWS S3", desc: "Job photo and signature storage", icon: Cloud, color: "text-warn", status: "disconnected", docsUrl: "https://aws.amazon.com/s3/", envKey: "AWS_S3_BUCKET" },
  { id: "gemini", name: "Gemini AI", desc: "Smart job matching and quote drafting", icon: Bot, color: "text-ok", status: "disconnected", docsUrl: "https://aistudio.google.com/", envKey: "GEMINI_API_KEY" },
  { id: "google-oauth", name: "Google OAuth", desc: "Allow staff and customers to sign in with Google", icon: Settings2, color: "text-live", status: "disconnected", docsUrl: "https://console.cloud.google.com/", envKey: "GOOGLE_CLIENT_ID" },
  { id: "webhook", name: "Razorpay Webhooks", desc: "Receive payment and payout status updates", icon: Webhook, color: "text-signal", status: "pending", envKey: "RAZORPAY_WEBHOOK_SECRET" },
];

export default function AdminIntegrations() {
  const toast = useToast();
  const [integrations, setIntegrations] = useState(INTEGRATIONS);

  const toggleIntegration = (id: string) => {
    setIntegrations((prev) =>
      prev.map((i) =>
        i.id === id
          ? { ...i, status: i.status === "connected" ? "disconnected" : "connected" }
          : i
      )
    );
    toast("info", "Integration updated", "Restart the server to apply changes");
  };

  const statusBadge: Record<string, { label: string; cls: string; icon: React.ElementType }> = {
    connected: { label: "Connected", cls: "text-ok border-ok/30 bg-ok/5", icon: CheckCircle2 },
    disconnected: { label: "Not configured", cls: "text-neutral-500 border-opsline bg-ops", icon: AlertCircle },
    pending: { label: "Pending", cls: "text-warn border-warn/30 bg-warn/5", icon: AlertCircle },
  };

  return (
    <OpsShell role="admin" title="Integrations" crumb="Settings · Integrations">
      <div className="max-w-3xl space-y-4">
        <Panel className="p-4">
          <Kicker>Connected services</Kicker>
          <p className="mt-1 text-[12.5px] text-neutral-500">
            Configure third-party services. Update your <code className="rounded bg-ops px-1 font-mono text-[11px] text-neutral-300">.env</code> file to add API keys, then restart the server.
          </p>
        </Panel>

        <div className="space-y-3">
          {integrations.map((intg, i) => {
            const badge = statusBadge[intg.status];
            const BadgeIcon = badge.icon;
            return (
              <Panel key={intg.id} className="flex items-center gap-4 p-4">
                <div className={`grid h-10 w-10 shrink-0 place-items-center rounded-lg border border-opsline bg-ops ${intg.color}`}>
                  <intg.icon size={20} />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <p className="text-[13px] font-semibold text-neutral-200">{intg.name}</p>
                    <span className={`flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-semibold ${badge.cls}`}>
                      <BadgeIcon size={9} /> {badge.label}
                    </span>
                  </div>
                  <p className="mt-0.5 text-[11.5px] text-neutral-500">{intg.desc}</p>
                  <p className="mt-1 font-mono text-[10px] text-neutral-600">
                    Env: <span className="text-neutral-400">{intg.envKey}</span>
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  {intg.docsUrl && (
                    <a
                      href={intg.docsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-md border border-opsline bg-ink p-1.5 text-neutral-500 hover:text-neutral-300"
                    >
                      <ExternalLink size={13} />
                    </a>
                  )}
                  <button
                    onClick={() => toggleIntegration(intg.id)}
                    className={`btn-press rounded-md px-3 py-1.5 text-[12px] font-semibold ${
                      intg.status === "connected"
                        ? "border border-bad/30 bg-bad/5 text-bad"
                        : "bg-signal text-ink"
                    }`}
                  >
                    {intg.status === "connected" ? "Disconnect" : "Configure"}
                  </button>
                </div>
              </Panel>
            );
          })}
        </div>

        <Panel className="p-4">
          <Kicker>Webhook endpoint</Kicker>
          <p className="mt-2 text-[12.5px] text-neutral-400">
            Configure this URL in your Razorpay dashboard under Webhooks:
          </p>
          <code className="mt-2 block rounded-md border border-opsline bg-ink px-3 py-2.5 font-mono text-[12px] text-signal">
            {typeof window !== "undefined" ? window.location.origin : "https://your-domain.com"}/api/payments/webhook
          </code>
          <p className="mt-2 text-[11.5px] text-neutral-500">
            Events to subscribe: <code className="text-neutral-300">payment.captured, payout.processed, payout.failed</code>
          </p>
        </Panel>
      </div>
    </OpsShell>
  );
}
