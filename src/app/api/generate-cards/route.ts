import { NextResponse } from "next/server";

import { generateLearningCards } from "@/lib/ai/generate-learning-cards";
import { generateCardsBodySchema } from "@/lib/validations/generate-cards";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Request body must be valid JSON" },
      { status: 400 }
    );
  }

  const parsed = generateCardsBodySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Validation failed",
        details: parsed.error.flatten(),
      },
      { status: 400 }
    );
  }

  try {
    const { cards, demo } = await generateLearningCards(
      parsed.data.topic,
      parsed.data.level
    );
    const res = NextResponse.json(cards);
    if (demo) {
      res.headers.set("X-VibeLearn-Source", "demo");
    }
    return res;
  } catch (err) {
    const message = err instanceof Error ? err.message : "Generation failed";

    if (message === "NO_AI_PROVIDER") {
      return NextResponse.json(
        {
        error:
            "AI is not configured. Add GROQ_API_KEY (free tier at console.groq.com), OPENAI_API_KEY, or GEMINI_API_KEY to your environment variables (or .env.local), or set ALLOW_DEMO_CARDS=true for a demo deck.",
        },
        { status: 503 }
      );
    }

    return NextResponse.json({ error: message }, { status: 502 });
  }
}
