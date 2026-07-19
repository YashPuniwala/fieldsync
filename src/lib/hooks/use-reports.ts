"use client";

import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api-client";

export interface ReportsData {
  revenue: {
    labels: string[];
    values: number[];
    total: number;
    growth: number;
  };
  jobs: {
    labels: string[];
    values: number[];
    total: number;
    growth: number;
  };
  demand: Array<{ label: string; v: number; c: string }>;
  kpis: {
    jobsToday: number;
    jobsTodayGrowth: number;
    revenueWeek: number;
    revenueWeekGrowth: number;
    activeTechs: number;
    totalTechs: number;
    avgJobDurationMins: number;
    avgJobDurationGrowth: number;
  };
}

export function useReports(range = "14d") {
  return useQuery({
    queryKey: ["reports", range],
    queryFn: () =>
      api.get<ReportsData>(`/api/reports?range=${range}`).then((r) => r.data),
  });
}

export interface ActivityLog {
  id: string;
  action: string;
  entity: string;
  entityId: string;
  meta: Record<string, unknown> | null;
  createdAt: string;
  user: { name: string; role: string };
}

export function useActivity(params: { page?: number; entity?: string } = {}) {
  const query = new URLSearchParams();
  if (params.page) query.set("page", String(params.page));
  if (params.entity) query.set("entity", params.entity);

  return useQuery({
    queryKey: ["activity", params],
    queryFn: () =>
      api.get<{ logs: ActivityLog[]; total: number }>(`/api/activity?${query}`).then((r) => r.data),
  });
}
