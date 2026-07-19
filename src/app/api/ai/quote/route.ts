import { NextRequest } from "next/server";
import { z } from "zod";
import { GoogleGenAI } from "@google/genai";
import { withAuth, apiOk, apiError } from "@/lib/auth/middleware";
import type { JwtPayload } from "@/lib/auth/jwt";

const schema = z.object({
  description: z.string().min(10),
  serviceCategory: z.string(),
  address: z.string().optional(),
});

// POST /api/ai/quote
export const POST = withAuth(async (req: NextRequest & { user: JwtPayload }) => {
  const body = await req.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) return apiError(parsed.error.errors[0].message);

  const { description, serviceCategory, address } = parsed.data;

  const apiKey = process.env.GEMINI_API_KEY;

  // Fallback when Gemini not configured
  if (!apiKey || apiKey.startsWith("your-")) {
    return apiOk({
      lineItems: [
        { description: "Labour charges", qty: 1, unitPrice: 50000, total: 50000 },
        { description: "Materials (estimated)", qty: 1, unitPrice: 15000, total: 15000 },
        { description: "Visit fee", qty: 1, unitPrice: 5000, total: 5000 },
      ],
      subtotal: 70000,
      tax: 12600,
      total: 82600,
      notes: "Gemini AI not configured — showing example quote. Prices in paise (₹1 = 100 paise).",
      stub: true,
    });
  }

  const ai = new GoogleGenAI({ apiKey });

  const prompt = `You are a field service quoting expert in India. Generate a detailed price quote for this job.

Service Category: ${serviceCategory}
Description: ${description}
${address ? `Location: ${address}` : ""}

Generate a line-item quote in Indian Rupees. Consider Bengaluru/India market rates.
Respond ONLY with valid JSON:
{
  "lineItems": [
    { "description": "...", "qty": 1, "unitPrice": 60000, "total": 60000 }
  ],
  "subtotal": 80000,
  "tax": 14400,
  "total": 94400,
  "notes": "..."
}
Note: All prices should be in paise (₹1 = 100 paise). e.g. ₹600 = 60000.`;

  try {
    const result = await ai.models.generateContent({
      model: "gemini-2.0-flash",
      contents: [{ role: "user", parts: [{ text: prompt }] }],
    });

    const text = result.candidates?.[0]?.content?.parts?.[0]?.text ?? "{}";
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    const quote = jsonMatch ? JSON.parse(jsonMatch[0]) : {};

    return apiOk({ ...quote, source: "gemini" });
  } catch (err) {
    console.error("[ai/quote] Gemini error:", err);
    return apiError("AI quote generation failed", 500);
  }
}, ["SUPER_ADMIN", "ADMIN", "DISPATCHER"]);
