import { buildDemoCards } from "@/lib/ai/demo-cards";
import { normalizeValidatedCard } from "@/lib/quiz/normalize-quiz-card";
import { generatedCardsResponseSchema, type ValidatedGeneratedCard } from "@/lib/validations/generate-cards";

export type GenerateLearningCardsResult = {
  cards: ValidatedGeneratedCard[];
  demo: boolean;
};

/**
 * High-quality micro-learning prompt: topic-scoped, short, structured JSON,
 * beginner-friendly tone with optional intermediate depth.
 */
const SYSTEM_PROMPT = `You are the lead content designer for VibeLearn, a mobile micro-learning app for Gen Z.
Your job is to produce a deck of exactly 10 swipe cards for ONE user-chosen topic.

## Voice & constraints
- Friendly, confident, never condescending. Short sentences. No walls of text.
- Assume the reader is smart but busy. Every card must feel "one thumb scroll" long.
- If level is "beginner": define terms on first use, avoid unexplained jargon, prefer intuition-first.
- If level is "intermediate": you may use standard terms but still keep explanations tight.

## Card mix (required)
Across the 10 cards, include a natural mix of these types (use each at least once; aim for variety):
- "explanation" — teach one crisp idea.
- "quiz" — a multiple-choice check (see quiz JSON rules below).
- "fact" — a memorable fact, analogy, or "did you know" that reinforces the topic.

## Field rules (every card)
1) title
   - 3–9 words, specific, scroll-stopping, not generic ("React hooks" is bad; "Why useEffect exists" is good).

2) explanation
   - At MOST 3 lines total. Use the newline character \\n between lines (max 2 \\n characters → 3 lines).
   - Line 1: the core claim. Line 2: a plain-English reason or intuition. Line 3 (optional): a tiny consequence or tip.
   - No bullet characters in explanation.

3) example
   - For type "explanation": a tiny code snippet OR a micro walkthrough. Multi-line code is OK; use \\n.
   - For type "fact": a punchy one-liner OR a micro analogy (can be non-code).
   - For type "quiz": set "example" to an empty string "" (the app uses structured fields below).

4) Quiz-only fields (required when type is "quiz")
   - "options": an array of exactly 4 short option strings (A–D order: index 0 = A, 1 = B, 2 = C, 3 = D).
   - "correctAnswer": exactly one of "A", "B", "C", "D" matching the correct option.
   - The quiz stem lives in "explanation" (still max 3 lines). "title" should name the skill being tested.

5) type
   - Exactly one of: "explanation", "quiz", "fact"

## Coverage
- All 10 cards must stay tightly related to the user's topic (no random tangents).
- Avoid repeating the same title. Avoid duplicating the same example.

## Output format (critical)
Return ONLY valid JSON. No markdown fences. No commentary.
The JSON must be a single object with exactly one key "cards" whose value is an array of exactly 10 objects matching the schema above.`;

function buildUserPrompt(topic: string, level: "beginner" | "intermediate"): string {
  return `Topic: ${topic}
Level: ${level}

Generate the "cards" array now. Remember: explanation fields must be <= 3 lines with \\n line breaks.`;
}

function parseJsonPayload(raw: string): unknown {
  const trimmed = raw.trim();
  const withoutFences = trimmed
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "");
  return JSON.parse(withoutFences);
}

function allowDemoWithoutApiKeys(): boolean {
  if (process.env.ALLOW_DEMO_CARDS === "true") return true;
  return process.env.NODE_ENV === "development";
}

async function generateWithOpenAI(
  topic: string,
  level: "beginner" | "intermediate"
): Promise<ValidatedGeneratedCard[]> {
  const key = process.env.OPENAI_API_KEY;
  if (!key) throw new Error("OPENAI_API_KEY missing");

  const res = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: process.env.OPENAI_MODEL ?? "gpt-4o-mini",
      temperature: 0.55,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content: buildUserPrompt(topic, level) },
      ],
    }),
  });

  const data = (await res.json()) as {
    error?: { message?: string };
    choices?: { message?: { content?: string } }[];
  };

  if (!res.ok) {
    throw new Error(data.error?.message ?? `OpenAI request failed (${res.status})`);
  }

  const content = data.choices?.[0]?.message?.content;
  if (!content) throw new Error("Empty response from OpenAI");

  const parsed = parseJsonPayload(content) as { cards?: unknown };
  const cards = Array.isArray(parsed) ? parsed : parsed.cards;
  if (!Array.isArray(cards)) {
    throw new Error("Model response did not contain a cards array");
  }

  return generatedCardsResponseSchema
    .parse(cards)
    .map(normalizeValidatedCard);
}

async function generateWithGemini(
  topic: string,
  level: "beginner" | "intermediate"
): Promise<ValidatedGeneratedCard[]> {
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw new Error("GEMINI_API_KEY missing");

  const model = process.env.GEMINI_MODEL ?? "gemini-1.5-flash";
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(key)}`;

  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [
        {
          parts: [{ text: `${SYSTEM_PROMPT}\n\n${buildUserPrompt(topic, level)}` }],
        },
      ],
      generationConfig: {
        temperature: 0.55,
        responseMimeType: "application/json",
      },
    }),
  });

  const data = (await res.json()) as {
    error?: { message?: string };
    candidates?: { content?: { parts?: { text?: string }[] } }[];
  };

  if (!res.ok) {
    throw new Error(data.error?.message ?? `Gemini request failed (${res.status})`);
  }

  const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) throw new Error("Empty response from Gemini");

  const parsed = parseJsonPayload(text) as { cards?: unknown };
  const cards = Array.isArray(parsed) ? parsed : parsed.cards;
  if (!Array.isArray(cards)) {
    throw new Error("Model response did not contain a cards array");
  }

  return generatedCardsResponseSchema
    .parse(cards)
    .map(normalizeValidatedCard);
}

/**
 * Prefers OpenAI when OPENAI_API_KEY is set; otherwise Gemini if GEMINI_API_KEY is set.
 * In development (or when ALLOW_DEMO_CARDS=true), returns a demo deck if no provider keys exist.
 */
export async function generateLearningCards(
  topic: string,
  level: "beginner" | "intermediate"
): Promise<GenerateLearningCardsResult> {
  const hasOpenAI = Boolean(process.env.OPENAI_API_KEY);
  const hasGemini = Boolean(process.env.GEMINI_API_KEY);

  if (!hasOpenAI && !hasGemini) {
    if (allowDemoWithoutApiKeys()) {
      return {
        cards: generatedCardsResponseSchema.parse(buildDemoCards(topic, level)),
        demo: true,
      };
    }
    throw new Error("NO_AI_PROVIDER");
  }

  if (hasOpenAI) {
    return { cards: await generateWithOpenAI(topic, level), demo: false };
  }

  return { cards: await generateWithGemini(topic, level), demo: false };
}
