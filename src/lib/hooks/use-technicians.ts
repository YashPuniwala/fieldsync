"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api-client";

export type TechAvailability = "AVAILABLE" | "BUSY" | "OFF";

export interface Technician {
  id: string;
  userId: string;
  companyId: string;
  skills: string[];
  zone: string;
  availability: TechAvailability;
  rating: number;
  jobsMonth: number;
  onTimePercent: number;
  hue: number;
  lat: number | null;
  lng: number | null;
  lastLocationAt: string | null;
  user: { id: string; name: string; email: string };
}

export function useTechnicians(params: { zone?: string; availability?: TechAvailability } = {}) {
  const query = new URLSearchParams();
  if (params.zone) query.set("zone", params.zone);
  if (params.availability) query.set("availability", params.availability);

  return useQuery({
    queryKey: ["technicians", params],
    queryFn: () =>
      api.get<Technician[]>(`/api/technicians?${query}`).then((r) => r.data),
  });
}

export function useTechnician(id: string) {
  return useQuery({
    queryKey: ["technicians", id],
    queryFn: () => api.get<Technician>(`/api/technicians/${id}`).then((r) => r.data),
    enabled: !!id,
  });
}

export function useUpdateTechnicianLocation() {
  return useMutation({
    mutationFn: ({ id, lat, lng }: { id: string; lat: number; lng: number }) =>
      api.patch(`/api/technicians/${id}/location`, { lat, lng }),
  });
}

export function useUpdateTechnicianAvailability() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, availability }: { id: string; availability: TechAvailability }) =>
      api.patch<Technician>(`/api/technicians/${id}/availability`, { availability }).then((r) => r.data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["technicians"] }),
  });
}

export function useTechnicianEarnings(id: string) {
  return useQuery({
    queryKey: ["technicians", id, "earnings"],
    queryFn: () =>
      api.get<{ thisWeek: number; thisMonth: number; allTime: number; payouts: unknown[] }>(
        `/api/technicians/${id}/earnings`
      ).then((r) => r.data),
    enabled: !!id,
  });
}

export const AVAIL_MAP: Record<TechAvailability, { label: string; dot: string }> = {
  AVAILABLE: { label: "Available", dot: "#3DD68C" },
  BUSY: { label: "On a job", dot: "#F5A623" },
  OFF: { label: "Off duty", dot: "#F0475B" },
};
