"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
  MessageSquare, Send, ChevronDown, Loader2,
  Phone, Mail, HelpCircle, Clock
} from "lucide-react";
import { Panel, Kicker } from "@/components/widgets";
import { useToast } from "@/lib/toast";

const FAQ = [
  { q: "How do I track my technician?", a: "Open your job from the dashboard. When the technician is en route, a live map with their location appears automatically." },
  { q: "How do I pay for a job?", a: "After the job is completed, you'll receive a notification. Open the job and tap 'Pay Now' to complete payment via Razorpay." },
  { q: "Can I reschedule?", a: "Yes — contact the company directly using the phone number shown on your job detail, or reach us at support below." },
  { q: "How do I download my invoice?", a: "After payment, tap the download icon on your job detail page. You'll get a PDF invoice sent to your email too." },
  { q: "Is my payment info secure?", a: "All payments are processed by Razorpay with PCI-DSS Level 1 compliance. FieldSync never stores your card details." },
];

interface Message {
  id: number;
  from: "user" | "support";
  text: string;
  ts: Date;
}

export default function CustomerSupport() {
  const toast = useToast();
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [messages, setMessages] = useState<Message[]>([
    { id: 0, from: "support", text: "Hi! How can I help you today? Our team typically responds within 30 minutes.", ts: new Date() },
  ]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);

  const sendMessage = async () => {
    if (!input.trim()) return;
    const text = input.trim();
    setInput("");
    setSending(true);

    const userMsg: Message = { id: Date.now(), from: "user", text, ts: new Date() };
    setMessages((prev) => [...prev, userMsg]);

    // Simulated auto-reply (would connect to real support system)
    await new Promise((r) => setTimeout(r, 1200));
    const reply: Message = {
      id: Date.now() + 1,
      from: "support",
      text: "Thanks for reaching out! Our support team will follow up shortly. In the meantime, check the FAQ above — your answer might be there!",
      ts: new Date(),
    };
    setMessages((prev) => [...prev, reply]);
    setSending(false);
  };

  return (
    <div className="min-h-screen bg-ink pb-6">
      {/* Header */}
      <div className="border-b border-opsline bg-ink/90 px-4 py-5 backdrop-blur">
        <p className="font-mono text-[10px] uppercase tracking-widest text-neutral-500">Help Center</p>
        <h1 className="font-display text-2xl font-bold text-neutral-100">Support & Chat</h1>
      </div>

      <div className="space-y-4 p-4">
        {/* Contact options */}
        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={() => toast("info", "Calling...", "+91 80471 55500")}
            className="btn-press flex items-center gap-3 rounded-lg border border-opsline bg-ops p-3 text-left hover:border-signal"
          >
            <Phone size={18} className="text-signal" />
            <div>
              <p className="text-[12px] font-semibold text-neutral-200">Call us</p>
              <p className="text-[10px] text-neutral-500">Mon–Sat 8am–8pm</p>
            </div>
          </button>
          <button
            onClick={() => toast("info", "Email", "support@fieldsync.ai")}
            className="btn-press flex items-center gap-3 rounded-lg border border-opsline bg-ops p-3 text-left hover:border-signal"
          >
            <Mail size={18} className="text-ok" />
            <div>
              <p className="text-[12px] font-semibold text-neutral-200">Email us</p>
              <p className="text-[10px] text-neutral-500">24h response</p>
            </div>
          </button>
        </div>

        {/* Chat */}
        <Panel className="p-0 overflow-hidden">
          <div className="flex items-center gap-2 border-b border-opsline px-4 py-3">
            <MessageSquare size={15} className="text-signal" />
            <Kicker>Live chat</Kicker>
            <span className="ml-auto flex items-center gap-1 font-mono text-[9px] text-ok uppercase tracking-widest">
              <span className="h-1.5 w-1.5 rounded-full bg-ok" /> Online
            </span>
          </div>

          {/* Messages */}
          <div className="h-64 space-y-3 overflow-y-auto p-4">
            {messages.map((m) => (
              <motion.div
                key={m.id}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                className={`flex ${m.from === "user" ? "justify-end" : "justify-start"}`}
              >
                <div className={`max-w-[80%] rounded-lg px-3 py-2 text-[12.5px] leading-snug ${
                  m.from === "user"
                    ? "bg-signal text-ink font-medium"
                    : "border border-opsline bg-ops text-neutral-300"
                }`}>
                  {m.text}
                </div>
              </motion.div>
            ))}
            {sending && (
              <div className="flex justify-start">
                <div className="flex items-center gap-1.5 rounded-lg border border-opsline bg-ops px-3 py-2">
                  <Loader2 size={11} className="animate-spin text-neutral-500" />
                  <span className="text-[11px] text-neutral-500">Support is typing…</span>
                </div>
              </div>
            )}
          </div>

          {/* Input */}
          <div className="flex gap-2 border-t border-opsline p-3">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && sendMessage()}
              placeholder="Type a message…"
              className="flex-1 rounded-md border border-opsline bg-ink px-3 py-2 text-[13px] text-neutral-200 placeholder:text-neutral-600"
            />
            <button
              onClick={sendMessage}
              disabled={!input.trim() || sending}
              className="btn-press rounded-md bg-signal px-3 py-2 text-ink disabled:opacity-40"
            >
              <Send size={14} />
            </button>
          </div>
        </Panel>

        {/* FAQ */}
        <Panel className="p-4">
          <div className="flex items-center gap-2">
            <HelpCircle size={15} className="text-signal" />
            <Kicker>Frequently asked</Kicker>
          </div>
          <div className="mt-3 divide-y divide-opsline/60">
            {FAQ.map((item, i) => (
              <div key={i} className="py-3">
                <button
                  onClick={() => setOpenFaq(openFaq === i ? null : i)}
                  className="flex w-full items-center justify-between gap-3 text-left"
                >
                  <span className="text-[13px] font-semibold text-neutral-200">{item.q}</span>
                  <ChevronDown
                    size={14}
                    className={`shrink-0 text-neutral-500 transition-transform ${openFaq === i ? "rotate-180" : ""}`}
                  />
                </button>
                {openFaq === i && (
                  <motion.p
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    className="mt-2 text-[12.5px] leading-relaxed text-neutral-400"
                  >
                    {item.a}
                  </motion.p>
                )}
              </div>
            ))}
          </div>
        </Panel>

        {/* Business hours */}
        <Panel className="p-4">
          <div className="flex items-center gap-2">
            <Clock size={14} className="text-warn" />
            <Kicker>Support hours</Kicker>
          </div>
          <div className="mt-3 space-y-1.5 text-[12.5px]">
            {[["Monday – Friday", "8:00 AM – 8:00 PM IST"], ["Saturday", "9:00 AM – 6:00 PM IST"], ["Sunday", "Closed"]].map(([day, hrs]) => (
              <div key={day} className="flex justify-between">
                <span className="text-neutral-400">{day}</span>
                <span className="font-mono text-neutral-300">{hrs}</span>
              </div>
            ))}
          </div>
        </Panel>
      </div>
    </div>
  );
}
