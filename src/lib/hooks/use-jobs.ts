"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api-client";

export type JobStatus =
  | "REQUESTED" | "CONFIRMED" | "ASSIGNED" | "ENROUTE"
  | "INPROGRESS" | "COMPLETED" | "PAID" | "CANCELLED";

export interface Job {
  id: string;
  jobNumber: string;
  companyId: string;
  customerId: string;
  technicianId: string | null;
  serviceId: string | null;
  status: JobStatus;
  scheduledAt: string;
  price: number;
  description: string;
  address: string;
  phone: string;
  photos: string[];
  signatureUrl: string | null;
  completionNotes: string | null;
  createdAt: string;
  customer?: { user: { name: string; email: string }; address: string };
  technician?: { id: string; user: { name: string }; zone: string; hue: number } | null;
  service?: { name: string; category: string } | null;
  payment?: { status: string; amountTotal: number } | null;
}

interface JobsParams {
  status?: JobStatus;
  technicianId?: string;
  customerId?: string;
  page?: number;
  limit?: number;
  search?: string;
}

export function useJobs(params: JobsParams = {}) {
  const query = new URLSearchParams();
  if (params.status) query.set("status", params.status);
  if (params.technicianId) query.set("technicianId", params.technicianId);
  if (params.customerId) query.set("customerId", params.customerId);
  if (params.page) query.set("page", String(params.page));
  if (params.limit) query.set("limit", String(params.limit));
  if (params.search) query.set("search", params.search);

  return useQuery({
    queryKey: ["jobs", params],
    queryFn: () =>
      api.get<{ jobs: Job[]; total: number; pages: number }>(`/api/jobs?${query}`).then((r) => r.data),
  });
}

export function useJob(id: string) {
  return useQuery({
    queryKey: ["jobs", id],
    queryFn: () => api.get<Job>(`/api/jobs/${id}`).then((r) => r.data),
    enabled: !!id,
  });
}

export function useCreateJob() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: Partial<Job>) =>
      api.post<Job>("/api/jobs", data).then((r) => r.data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["jobs"] }),
  });
}

export function useUpdateJob() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...data }: { id: string } & Partial<Job>) =>
      api.patch<Job>(`/api/jobs/${id}`, data).then((r) => r.data),
    onSuccess: (job) => {
      qc.invalidateQueries({ queryKey: ["jobs"] });
      qc.setQueryData(["jobs", job.id], job);
    },
  });
}

export function useAssignJob() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ jobId, technicianId }: { jobId: string; technicianId: string }) =>
      api.patch<Job>(`/api/jobs/${jobId}/assign`, { technicianId }).then((r) => r.data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["jobs"] }),
  });
}

export function useCompleteJob() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ jobId, ...data }: { jobId: string; completionNotes?: string; signatureUrl?: string; photos?: string[] }) =>
      api.post<Job>(`/api/jobs/${jobId}/complete`, data).then((r) => r.data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["jobs"] }),
  });
}

export function useDeleteJob() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.delete(`/api/jobs/${id}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["jobs"] }),
  });
}

// UI helper: map DB enum to display values
export const JOB_STATUS_MAP: Record<JobStatus, { label: string; dot: string; chip: string; stampCls: string; stamp: boolean }> = {
  REQUESTED: { label: "Requested", stamp: false, dot: "bg-neutral-400", chip: "text-neutral-300 border-neutral-500/60", stampCls: "" },
  CONFIRMED: { label: "Confirmed", stamp: false, dot: "bg-live", chip: "text-live border-live/50", stampCls: "" },
  ASSIGNED: { label: "Assigned", stamp: false, dot: "bg-live", chip: "text-live border-live/50", stampCls: "" },
  ENROUTE: { label: "En Route", stamp: true, dot: "bg-warn", chip: "text-warn border-warn/50", stampCls: "border-warn text-warn" },
  INPROGRESS: { label: "In Progress", stamp: true, dot: "bg-warn", chip: "text-warn border-warn/50", stampCls: "border-warn text-warn" },
  COMPLETED: { label: "Completed", stamp: true, dot: "bg-ok", chip: "text-ok border-ok/50", stampCls: "border-ok text-ok" },
  PAID: { label: "Paid", stamp: true, dot: "bg-ok", chip: "text-ok border-ok/50", stampCls: "border-ok text-ok" },
  CANCELLED: { label: "Cancelled", stamp: true, dot: "bg-bad", chip: "text-bad border-bad/50", stampCls: "border-bad text-bad" },
};

export const inr = (n: number) => "₹" + Math.round(n / 100).toLocaleString("en-IN");
export const inrFromRupees = (n: number) => "₹" + n.toLocaleString("en-IN");
