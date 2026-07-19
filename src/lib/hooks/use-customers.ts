"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api-client";

export interface Customer {
  id: string;
  userId: string;
  companyId: string;
  address: string;
  ltv: number;
  user: { id: string; name: string; email: string };
  _count?: { jobs: number };
}

export function useCustomers(params: { search?: string; page?: number } = {}) {
  const query = new URLSearchParams();
  if (params.search) query.set("search", params.search);
  if (params.page) query.set("page", String(params.page));

  return useQuery({
    queryKey: ["customers", params],
    queryFn: () =>
      api.get<{ customers: Customer[]; total: number }>(`/api/customers?${query}`).then((r) => r.data),
  });
}

export function useCustomer(id: string) {
  return useQuery({
    queryKey: ["customers", id],
    queryFn: () => api.get<Customer>(`/api/customers/${id}`).then((r) => r.data),
    enabled: !!id,
  });
}

export function useUpdateCustomer() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...data }: { id: string } & Partial<Customer>) =>
      api.patch<Customer>(`/api/customers/${id}`, data).then((r) => r.data),
    onSuccess: (c) => {
      qc.invalidateQueries({ queryKey: ["customers"] });
      qc.setQueryData(["customers", c.id], c);
    },
  });
}
