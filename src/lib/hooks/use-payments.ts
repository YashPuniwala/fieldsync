"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api-client";

export function useCreatePaymentOrder() {
  return useMutation({
    mutationFn: (jobId: string) =>
      api.post<{ orderId: string; amount: number; currency: string; keyId: string }>(
        "/api/payments/create-order",
        { jobId }
      ).then((r) => r.data),
  });
}

export function useVerifyPayment() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: {
      jobId: string;
      razorpayOrderId: string;
      razorpayPaymentId: string;
      razorpaySignature: string;
    }) => api.post("/api/payments/verify", data).then((r) => r.data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["jobs"] });
    },
  });
}

export function usePayouts() {
  return useQuery({
    queryKey: ["payouts"],
    queryFn: () => api.get<any>("/api/payouts").then((r) => r.data),
  });
}
