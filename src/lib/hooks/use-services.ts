"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api-client";

export interface Service {
  id: string;
  companyId: string;
  name: string;
  category: string;
  basePrice: number;
  durationMins: number;
  description: string;
  isActive: boolean;
  _count?: { jobs: number };
}

export function useServices() {
  return useQuery({
    queryKey: ["services"],
    queryFn: () => api.get<Service[]>("/api/services").then((r) => r.data),
  });
}

export function useCreateService() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: Omit<Service, "id" | "companyId" | "_count">) =>
      api.post<Service>("/api/services", data).then((r) => r.data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["services"] }),
  });
}

export function useUpdateService() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...data }: { id: string } & Partial<Service>) =>
      api.patch<Service>(`/api/services/${id}`, data).then((r) => r.data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["services"] }),
  });
}

export function useDeleteService() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.delete(`/api/services/${id}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["services"] }),
  });
}
