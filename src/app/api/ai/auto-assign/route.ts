import { NextRequest } from "next/server";
import { z } from "zod";
import { GoogleGenAI } from "@google/genai";
import { prisma } from "@/lib/prisma";
import { withAuth, apiOk, apiError } from "@/lib/auth/middleware";
import type { JwtPayload } from "@/lib/auth/jwt";

const schema = z.object({ jobId: z.string() });

// POST /api/ai/auto-assign
export const POST = withAuth(async (req: NextRequest & { user: JwtPayload }) => {
  const body = await req.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) return apiError("jobId required");

  const job = await prisma.job.findUnique({
    where: { id: parsed.data.jobId },
    include: { service: true },
  });
  if (!job) return apiError("Job not found", 404);

  const techs = await prisma.technicianProfile.findMany({
    where: { companyId: job.companyId, availability: "AVAILABLE" },
    include: { user: { select: { name: true } } },
  });

  if (techs.length === 0) {
    return apiOk({ suggestions: [], message: "No available technicians" });
  }

  const apiKey = process.env.GEMINI_API_KEY;

  // Fallback: rule-based scoring without Gemini
  if (!apiKey || apiKey.startsWith("your-")) {
    const suggestions = techs
      .map((t) => {
        const skillMatch = job.service
          ? t.skills.some((s) => s.toLowerCase().includes(job.service!.category.toLowerCase()))
          : 0;
        const zoneMatch = job.address.toLowerCase().includes(t.zone.toLowerCase()) ? 2 : 0;
        const matchScore = Math.round((skillMatch ? 3 : 0) + zoneMatch + t.rating);
        return {
          technicianId: t.id,
          name: t.user.name,
          zone: t.zone,
          rating: t.rating,
          skills: t.skills,
          matchScore,
          reason: `${skillMatch ? "Skill match. " : ""}${zoneMatch ? "Zone match. " : ""}Rating: ${t.rating}★`,
        };
      })
      .sort((a, b) => b.matchScore - a.matchScore)
      .slice(0, 3);

    return apiOk({ suggestions, source: "rule-based" });
  }

  // Gemini-powered matching
  const ai = new GoogleGenAI({ apiKey });

  const prompt = `You are a field service dispatch AI. Given this job and available technicians, rank the top 3 best matches.

Job:
- Service: ${job.service?.name ?? "Unknown service"}
- Category: ${job.service?.category ?? "Unknown"}
- Description: ${job.description}
- Address: ${job.address}

Available Technicians:
${techs.map((t, i) => `${i + 1}. ${t.user.name} | Zone: ${t.zone} | Skills: ${t.skills.join(", ")} | Rating: ${t.rating}★ | Jobs this month: ${t.jobsMonth} | On-time: ${t.onTimePercent}%`).join("\n")}

Respond ONLY with valid JSON in this exact format:
{
  "suggestions": [
    { "rank": 1, "techName": "...", "matchScore": 9, "reason": "..." },
    { "rank": 2, "techName": "...", "matchScore": 7, "reason": "..." },
    { "rank": 3, "techName": "...", "matchScore": 5, "reason": "..." }
  ]
}`;

  try {
    const result = await ai.models.generateContent({
      model: "gemini-2.0-flash",
      contents: [{ role: "user", parts: [{ text: prompt }] }],
    });

    const text = result.candidates?.[0]?.content?.parts?.[0]?.text ?? "{}";
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    const parsed2 = jsonMatch ? JSON.parse(jsonMatch[0]) : { suggestions: [] };

    // Map tech names back to IDs
    const suggestions = (parsed2.suggestions ?? []).map((s: { techName: string; matchScore: number; reason: string }) => {
      const tech = techs.find((t) => t.user.name === s.techName);
      return {
        technicianId: tech?.id ?? "",
        name: s.techName,
        zone: tech?.zone ?? "",
        rating: tech?.rating ?? 0,
        skills: tech?.skills ?? [],
        matchScore: s.matchScore,
        reason: s.reason,
      };
    }).filter((s: { technicianId: string }) => s.technicianId);

    return apiOk({ suggestions, source: "gemini" });
  } catch (err) {
    console.error("[ai/auto-assign] Gemini error:", err);
    // Fallback to rule-based
    const suggestions = techs
      .slice(0, 3)
      .map((t) => ({
        technicianId: t.id,
        name: t.user.name,
        zone: t.zone,
        rating: t.rating,
        skills: t.skills,
        matchScore: Math.round(t.rating * 2),
        reason: "AI unavailable — showing by rating",
      }));
    return apiOk({ suggestions, source: "fallback" });
  }
}, ["SUPER_ADMIN", "ADMIN", "DISPATCHER"]);
