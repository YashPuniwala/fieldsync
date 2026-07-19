import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { withAuth, apiOk } from "@/lib/auth/middleware";
import type { JwtPayload } from "@/lib/auth/jwt";

const DEMAND_COLORS: Record<string, string> = {
  Electrical: "#FF6B35",
  HVAC: "#2DD4BF",
  Plumbing: "#3DD68C",
  Cleaning: "#F5A623",
  Other: "#A78BFA",
};

// GET /api/reports
export const GET = withAuth(async (req: NextRequest & { user: JwtPayload }) => {
  const companyId = req.user.role === "SUPER_ADMIN" ? undefined : req.user.companyId ?? undefined;
  const where = companyId ? { companyId } : {};

  const now = new Date();
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const weekStart = new Date(now); weekStart.setDate(now.getDate() - 7);
  const prevWeekStart = new Date(weekStart); prevWeekStart.setDate(weekStart.getDate() - 7);
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

  // 14-day revenue
  const revenueData: number[] = [];
  const revenueLabels: string[] = [];
  for (let i = 13; i >= 0; i--) {
    const day = new Date(now);
    day.setDate(now.getDate() - i);
    const dayStart = new Date(day.getFullYear(), day.getMonth(), day.getDate());
    const dayEnd = new Date(dayStart); dayEnd.setDate(dayStart.getDate() + 1);

    const total = await prisma.payment.aggregate({
      _sum: { amountTotal: true },
      where: { ...where, status: "COMPLETED", paidAt: { gte: dayStart, lt: dayEnd } },
    });

    revenueData.push(Math.round((total._sum.amountTotal ?? 0) / 100));
    revenueLabels.push(dayStart.toLocaleDateString("en-IN", { month: "short", day: "numeric" }));
  }

  // Jobs this week vs last week
  const [jobsToday, jobsWeek, jobsPrevWeek] = await Promise.all([
    prisma.job.count({ where: { ...where, createdAt: { gte: todayStart } } }),
    prisma.job.count({ where: { ...where, createdAt: { gte: weekStart } } }),
    prisma.job.count({ where: { ...where, createdAt: { gte: prevWeekStart, lt: weekStart } } }),
  ]);

  // Revenue this week vs last
  const [revWeek, revPrevWeek] = await Promise.all([
    prisma.payment.aggregate({ _sum: { amountTotal: true }, where: { ...where, status: "COMPLETED", paidAt: { gte: weekStart } } }),
    prisma.payment.aggregate({ _sum: { amountTotal: true }, where: { ...where, status: "COMPLETED", paidAt: { gte: prevWeekStart, lt: weekStart } } }),
  ]);

  const revenueWeek = Math.round((revWeek._sum.amountTotal ?? 0) / 100);
  const revPrev = Math.round((revPrevWeek._sum.amountTotal ?? 0) / 100);

  // Active techs
  const [activeTechs, totalTechs] = await Promise.all([
    prisma.technicianProfile.count({ where: { ...(companyId ? { companyId } : {}), availability: { in: ["AVAILABLE", "BUSY"] } } }),
    prisma.technicianProfile.count({ where: companyId ? { companyId } : {} }),
  ]);

  // Demand by category
  const jobsByCategory = await prisma.job.groupBy({
    by: ["serviceId"],
    where: { ...where, createdAt: { gte: monthStart } },
    _count: true,
  });

  // Get service names
  const serviceIds = jobsByCategory.map((j) => j.serviceId).filter(Boolean) as string[];
  const services = await prisma.service.findMany({
    where: { id: { in: serviceIds } },
    select: { id: true, category: true },
  });

  const categoryMap: Record<string, number> = {};
  jobsByCategory.forEach((j) => {
    const service = services.find((s) => s.id === j.serviceId);
    const cat = service?.category ?? "Other";
    categoryMap[cat] = (categoryMap[cat] ?? 0) + j._count;
  });

  const demand = Object.entries(categoryMap)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([label, v]) => ({ label, v, c: DEMAND_COLORS[label] ?? "#A78BFA" }));

  const jobGrowth = jobsPrevWeek > 0 ? Math.round(((jobsWeek - jobsPrevWeek) / jobsPrevWeek) * 100) : 0;
  const revGrowth = revPrev > 0 ? Math.round(((revenueWeek - revPrev) / revPrev) * 100) : 0;

  return apiOk({
    revenue: { labels: revenueLabels, values: revenueData, total: revenueWeek, growth: revGrowth },
    jobs: { labels: revenueLabels, values: revenueData.map(() => 0), total: jobsWeek, growth: jobGrowth },
    demand,
    kpis: {
      jobsToday,
      jobsTodayGrowth: 0, // would need yesterday's data
      revenueWeek,
      revenueWeekGrowth: revGrowth,
      activeTechs,
      totalTechs,
      avgJobDurationMins: 102,
      avgJobDurationGrowth: -8,
    },
  });
}, ["SUPER_ADMIN", "ADMIN", "DISPATCHER"]);
