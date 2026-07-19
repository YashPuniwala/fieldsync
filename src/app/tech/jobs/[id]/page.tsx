"use client";

import { useState, useRef, useCallback, useEffect, use } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  Camera, Pen, CheckCircle2, Upload, X, Loader2,
  FileSignature, Image, MessageSquare, ArrowRight
} from "lucide-react";
import { OpsShell } from "@/components/shell-ops";
import { Panel, Kicker } from "@/components/widgets";
import { useToast } from "@/lib/toast";
import { useJob, useCompleteJob, JOB_STATUS_MAP } from "@/lib/hooks/use-jobs";
import { api } from "@/lib/api-client";

interface Props { params: Promise<{ id: string }> }

export default function TechJobDetail({ params }: Props) {
  const { id } = use(params);
  const { data: job, isLoading } = useJob(id);
  const completeJob = useCompleteJob();
  const toast = useToast();

  const [photos, setPhotos] = useState<{ file: File; url: string; s3Url?: string }[]>([]);
  const [uploading, setUploading] = useState(false);
  const [notes, setNotes] = useState("");
  const [signatureUrl, setSignatureUrl] = useState<string | null>(null);
  const [sigMode, setSigMode] = useState(false);
  const [step, setStep] = useState<"work" | "complete">("work");

  const fileRef = useRef<HTMLInputElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawing = useRef(false);

  // Signature canvas setup
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !sigMode) return;
    const ctx = canvas.getContext("2d")!;
    ctx.strokeStyle = "#FF6B35";
    ctx.lineWidth = 2.5;
    ctx.lineCap = "round";
  }, [sigMode]);

  const onCanvasStart = (e: React.MouseEvent | React.TouchEvent) => {
    drawing.current = true;
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext("2d")!;
    const rect = canvas.getBoundingClientRect();
    const x = "touches" in e ? e.touches[0].clientX - rect.left : e.nativeEvent.offsetX;
    const y = "touches" in e ? e.touches[0].clientY - rect.top : e.nativeEvent.offsetY;
    ctx.beginPath();
    ctx.moveTo(x, y);
  };

  const onCanvasMove = (e: React.MouseEvent | React.TouchEvent) => {
    if (!drawing.current) return;
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext("2d")!;
    const rect = canvas.getBoundingClientRect();
    const x = "touches" in e ? e.touches[0].clientX - rect.left : e.nativeEvent.offsetX;
    const y = "touches" in e ? e.touches[0].clientY - rect.top : e.nativeEvent.offsetY;
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const onCanvasEnd = () => { drawing.current = false; };

  const clearCanvas = () => {
    const canvas = canvasRef.current!;
    canvas.getContext("2d")!.clearRect(0, 0, canvas.width, canvas.height);
    setSignatureUrl(null);
  };

  const saveSignature = () => {
    const canvas = canvasRef.current!;
    const dataUrl = canvas.toDataURL("image/png");
    setSignatureUrl(dataUrl);
    setSigMode(false);
    toast("ok", "Signature captured", "");
  };

  const uploadPhoto = async (file: File) => {
    const preview = URL.createObjectURL(file);
    setPhotos((p) => [...p, { file, url: preview }]);

    try {
      const { data } = await api.post<{ uploadUrl: string | null; fileUrl: string; stub?: boolean }>(
        "/api/uploads/presigned",
        { fileName: file.name, fileType: file.type, purpose: "job-photo", jobId: id }
      );

      if (!data.stub && data.uploadUrl) {
        await fetch(data.uploadUrl, { method: "PUT", body: file, headers: { "Content-Type": file.type } });
      }

      setPhotos((prev) => prev.map((p) => p.url === preview ? { ...p, s3Url: data.fileUrl } : p));
    } catch {
      toast("bad", "Upload failed", "Photo not saved");
    }
  };

  const handleComplete = async () => {
    if (!job) return;
    setUploading(true);
    try {
      const photoUrls = photos.map((p) => p.s3Url ?? p.url);
      await completeJob.mutateAsync({
        jobId: job.id,
        completionNotes: notes,
        signatureUrl: signatureUrl ?? undefined,
        photos: photoUrls,
      });
      toast("ok", "Job completed!", "Customer has been notified");
      setStep("complete");
    } catch (err: any) {
      toast("bad", "Failed", err.message);
    } finally {
      setUploading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-ink">
        <Loader2 size={24} className="animate-spin text-signal" />
      </div>
    );
  }

  if (!job) return <div className="flex min-h-screen items-center justify-center bg-ink text-neutral-400">Job not found</div>;

  const statusInfo = JOB_STATUS_MAP[job.status];

  if (step === "complete") {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-6 bg-ink p-6 text-center">
        <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 300 }}>
          <CheckCircle2 size={64} className="text-ok" />
        </motion.div>
        <div>
          <h1 className="font-display text-2xl font-bold text-neutral-100">Job Completed!</h1>
          <p className="mt-2 text-neutral-400">{job.jobNumber} marked complete. Customer notified.</p>
        </div>
        <Link href="/tech/jobs" className="btn-press rounded-md bg-signal px-6 py-3 text-sm font-semibold text-ink">
          Back to My Jobs
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-ink pb-20">
      {/* Header */}
      <div className="sticky top-0 z-10 border-b border-opsline bg-ink/90 px-4 py-3 backdrop-blur">
        <p className="font-mono text-[10px] uppercase tracking-widest text-neutral-500">{job.jobNumber}</p>
        <h1 className="font-display text-lg font-bold text-neutral-100">{job.service?.name ?? "Service"}</h1>
        <span className={`mt-1 inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-semibold ${statusInfo.chip}`}>
          <span className={`h-1.5 w-1.5 rounded-full ${statusInfo.dot}`} />
          {statusInfo.label}
        </span>
      </div>

      <div className="space-y-4 p-4">
        {/* Job Info */}
        <Panel className="p-4">
          <Kicker>Job details</Kicker>
          <div className="mt-3 space-y-2 text-[13px]">
            <p className="text-neutral-300"><span className="text-neutral-500">Customer:</span> {job.customer?.user.name}</p>
            <p className="text-neutral-300"><span className="text-neutral-500">Phone:</span> {job.phone}</p>
            <p className="text-neutral-300"><span className="text-neutral-500">Address:</span> {job.address}</p>
            <p className="text-neutral-300"><span className="text-neutral-500">Scheduled:</span> {new Date(job.scheduledAt).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}</p>
          </div>
          {job.description && (
            <p className="mt-3 rounded-md bg-ops/50 p-2.5 text-[12px] text-neutral-400">{job.description}</p>
          )}
        </Panel>

        {/* Photo Capture */}
        <Panel className="p-4">
          <div className="flex items-center justify-between">
            <Kicker>Job photos ({photos.length}/5)</Kicker>
            <button
              onClick={() => fileRef.current?.click()}
              disabled={photos.length >= 5}
              className="btn-press flex items-center gap-1.5 rounded-md border border-opsline bg-ink px-3 py-1.5 text-[12px] font-semibold text-neutral-300 disabled:opacity-40"
            >
              <Camera size={13} /> Add photo
            </button>
          </div>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            capture="environment"
            className="hidden"
            onChange={(e) => e.target.files?.[0] && uploadPhoto(e.target.files[0])}
          />
          {photos.length > 0 && (
            <div className="mt-3 grid grid-cols-3 gap-2">
              {photos.map((p, i) => (
                <div key={i} className="relative aspect-square overflow-hidden rounded-md border border-opsline bg-ops">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={p.url} alt={`Photo ${i + 1}`} className="h-full w-full object-cover" />
                  <button
                    onClick={() => setPhotos((prev) => prev.filter((_, pi) => pi !== i))}
                    className="absolute right-1 top-1 rounded-full bg-ink/80 p-0.5"
                  >
                    <X size={11} />
                  </button>
                  {!p.s3Url && <div className="absolute inset-0 flex items-center justify-center bg-ink/60"><Loader2 size={16} className="animate-spin text-signal" /></div>}
                </div>
              ))}
            </div>
          )}
        </Panel>

        {/* Signature */}
        <Panel className="p-4">
          <div className="flex items-center justify-between">
            <Kicker>Customer signature</Kicker>
            {signatureUrl && <CheckCircle2 size={16} className="text-ok" />}
          </div>
          {!sigMode && !signatureUrl && (
            <button
              onClick={() => setSigMode(true)}
              className="btn-press mt-3 flex w-full items-center justify-center gap-2 rounded-md border border-dashed border-opsline py-6 text-[13px] text-neutral-500 hover:border-signal hover:text-signal"
            >
              <FileSignature size={18} /> Tap to capture signature
            </button>
          )}
          {signatureUrl && (
            <div className="mt-3 overflow-hidden rounded-md border border-opsline bg-ops">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={signatureUrl} alt="Signature" className="w-full" />
              <button onClick={clearCanvas} className="w-full py-2 text-center text-[11px] text-neutral-500 hover:text-bad">
                Clear and re-sign
              </button>
            </div>
          )}
          <AnimatePresence>
            {sigMode && (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                <div className="mt-3 overflow-hidden rounded-md border border-signal/40">
                  <canvas
                    ref={canvasRef}
                    width={340}
                    height={160}
                    className="w-full touch-none bg-ops"
                    onMouseDown={onCanvasStart}
                    onMouseMove={onCanvasMove}
                    onMouseUp={onCanvasEnd}
                    onTouchStart={onCanvasStart}
                    onTouchMove={onCanvasMove}
                    onTouchEnd={onCanvasEnd}
                  />
                </div>
                <div className="mt-2 flex gap-2">
                  <button onClick={clearCanvas} className="flex-1 rounded-md border border-opsline py-2 text-[12px] text-neutral-400">Clear</button>
                  <button onClick={saveSignature} className="flex-1 rounded-md bg-ok py-2 text-[12px] font-semibold text-ink">Save</button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </Panel>

        {/* Notes */}
        <Panel className="p-4">
          <Kicker>Completion notes</Kicker>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Describe what was done, parts used, any follow-up needed…"
            rows={3}
            className="mt-3 w-full resize-none rounded-md border border-opsline bg-ink px-3 py-2 text-[13px] text-neutral-200 placeholder:text-neutral-600"
          />
        </Panel>

        {/* Complete Button */}
        {(job.status === "INPROGRESS" || job.status === "ENROUTE" || job.status === "ASSIGNED") && (
          <button
            onClick={handleComplete}
            disabled={uploading || completeJob.isPending}
            className="btn-press flex w-full items-center justify-center gap-2 rounded-md bg-ok py-4 text-[14px] font-bold text-ink shadow-[0_8px_24px_-10px_#3DD68C] hover:brightness-110 disabled:opacity-50"
          >
            {uploading || completeJob.isPending ? (
              <><Loader2 size={16} className="animate-spin" /> Completing…</>
            ) : (
              <><CheckCircle2 size={16} /> Mark job complete</>
            )}
          </button>
        )}
      </div>
    </div>
  );
}
