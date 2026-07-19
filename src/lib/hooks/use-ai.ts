"use client";

import { useMutation } from "@tanstack/react-query";
import { api } from "@/lib/api-client";

export interface AutoAssignResult {
  suggestions: Array<{
    technicianId: string;
    name: string;
    zone: string;
    rating: number;
    skills: string[];
    matchScore: number;
    reason: string;
  }>;
}

export function useAutoAssign() {
  return useMutation({
    mutationFn: (jobId: string) =>
      api.post<AutoAssignResult>("/api/ai/auto-assign", { jobId }).then((r) => r.data),
  });
}

export interface QuoteDraftResult {
  lineItems: Array<{ description: string; qty: number; unitPrice: number; total: number }>;
  subtotal: number;
  tax: number;
  total: number;
  notes: string;
}

export function useQuoteDraft() {
  return useMutation({
    mutationFn: (data: { description: string; serviceCategory: string; address?: string }) =>
      api.post<QuoteDraftResult>("/api/ai/quote", data).then((r) => r.data),
  });
}
