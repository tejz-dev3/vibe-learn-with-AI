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

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/** Billing / daily quota — retries do not help; user must fix Google Cloud / AI Studio or use another provider. */
function isGeminiQuotaOrBillingError(error: unknown): boolean {
  const msg = error instanceof Error ? error.message : String(error);
  return (
    /exceeded your current quota|quota exceeded|billing details|free_tier|GenerateRequestsPerDay|limit:\s*0/i.test(
      msg
    ) || /generativelanguage\.googleapis\.com\/generate_content_free_tier/i.test(msg)
  );
}

/** Parses "Please retry in 46.147241178s" from Gemini error messages (RPM / burst limits). */
function parseGeminiRetryAfterMs(error: unknown): number | undefined {
  const msg = error instanceof Error ? error.message : String(error);
  const m = /Please retry in ([\d.]+)\s*s/i.exec(msg);
  if (!m) return undefined;
  const sec = Number.parseFloat(m[1]);
  if (!Number.isFinite(sec) || sec < 0) return undefined;
  return Math.min(Math.ceil(sec * 1000) + 200, 120_000);
}

/** Transient overload / capacity — not quota/billing exhaustion. */
function isTransientGeminiError(error: unknown): boolean {
  if (isGeminiQuotaOrBillingError(error)) return false;
  const msg = error instanceof Error ? error.message : String(error);
  if (/\b(503|429|502|500|504)\b/.test(msg)) return true;
  if (/high demand|service unavailable|unavailable|overloaded|try again later|resource_exhausted/i.test(msg))
    return true;
  return false;
}

function backoffMs(attemptIndex: number): number {
  const base = 1000 * 2 ** attemptIndex;
  const jitter = Math.floor(Math.random() * 400);
  return Math.min(base + jitter, 12_000);
}

const GEMINI_QUOTA_USER_MESSAGE = `Gemini blocked this request due to quota or billing. Options: (1) Add GROQ_API_KEY from https://console.groq.com/docs/models (free tier) for inference without Gemini, (2) set OPENAI_API_KEY, or (3) fix billing in Google AI Studio. Details: https://ai.google.dev/gemini-api/docs/rate-limits`;

/** Groq Cloud: free tier + fast inference; OpenAI-compatible chat completions. */
async function generateWithGroq(
  topic: string,
  level: "beginner" | "intermediate"
): Promise<ValidatedGeneratedCard[]> {
  const key = process.env.GROQ_API_KEY;
  if (!key) throw new Error("GROQ_API_KEY missing");

  // Groq deprecated llama-3.3-70b-versatile, llama-3.1-8b-instant, and llama3-*-8192 on free/dev tiers.
  // Use active production replacements with a fallback chain so retired or restricted models do not break generation.
  const primary = process.env.GROQ_MODEL ?? "openai/gpt-oss-120b";
  const fallback = process.env.GROQ_MODEL_FALLBACK ?? "openai/gpt-oss-20b";
  const modelChain = [
    primary,
    fallback,
    "openai/gpt-oss-120b",
    "openai/gpt-oss-20b",
    "qwen/qwen3.8-27b",
  ].filter((m, i, arr): m is string => Boolean(m) && arr.indexOf(m) === i);

  let lastError: unknown;

  for (let i = 0; i < modelChain.length; i++) {
    const model = modelChain[i];
    try {
      const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${key}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model,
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
        const errorMsg = data.error?.message ?? `Groq request failed (${res.status})`;
        const isModelAvailabilityError =
          res.status === 404 ||
          /does not exist|do not have access|decommissioned|not found/i.test(errorMsg);

        if (isModelAvailabilityError && i < modelChain.length - 1) {
          console.warn(
            `Groq model "${model}" unavailable (${errorMsg}), falling back to "${modelChain[i + 1]}"...`
          );
          lastError = new Error(errorMsg);
          continue;
        }

        throw new Error(errorMsg);
      }

      const content = data.choices?.[0]?.message?.content;
      if (!content) throw new Error("Empty response from Groq");

      const parsed = parseJsonPayload(content) as { cards?: unknown };
      const cards = Array.isArray(parsed) ? parsed : parsed.cards;
      if (!Array.isArray(cards)) {
        throw new Error("Model response did not contain a cards array");
      }

      return generatedCardsResponseSchema
        .parse(cards)
        .map(normalizeValidatedCard);
    } catch (err) {
      lastError = err;
      const msg = err instanceof Error ? err.message : String(err);
      const isModelAvailabilityError =
        /does not exist|do not have access|decommissioned|not found/i.test(msg);
      if (isModelAvailabilityError && i < modelChain.length - 1) {
        console.warn(
          `Groq model "${model}" failed, falling back to "${modelChain[i + 1]}"...`
        );
        continue;
      }
      throw err;
    }
  }

  throw lastError instanceof Error
    ? lastError
    : new Error(String(lastError ?? "Groq generation failed"));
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
  const { GoogleGenerativeAI } = await import("@google/generative-ai");
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw new Error("GEMINI_API_KEY missing");

  const genAI = new GoogleGenerativeAI(key);
  const primary = process.env.GEMINI_MODEL ?? "gemini-2.5-flash";
  const fallback = process.env.GEMINI_MODEL_FALLBACK ?? "gemini-2.0-flash";
  const modelChain = [primary, fallback].filter((m, i, arr) => arr.indexOf(m) === i);

  const prompt = `${SYSTEM_PROMPT}\n\n${buildUserPrompt(topic, level)}`;
  const retriesPerModel = 3;
  let lastError: unknown;

  for (const modelName of modelChain) {
    const model = genAI.getGenerativeModel({
      model: modelName,
      generationConfig: {
        temperature: 0.55,
        responseMimeType: "application/json",
      },
    });

    for (let attempt = 0; attempt < retriesPerModel; attempt++) {
      try {
        const result = await model.generateContent(prompt);
        const response = await result.response;
        const text = response.text();

        if (!text) throw new Error("Empty response from Gemini");

        const parsed = parseJsonPayload(text) as { cards?: unknown };
        const cards = Array.isArray(parsed) ? parsed : parsed.cards;
        if (!Array.isArray(cards)) {
          throw new Error("Model response did not contain a cards array");
        }

        return generatedCardsResponseSchema
          .parse(cards)
          .map(normalizeValidatedCard);
      } catch (e) {
        lastError = e;
        if (isGeminiQuotaOrBillingError(e)) {
          throw new Error(GEMINI_QUOTA_USER_MESSAGE);
        }
        if (!isTransientGeminiError(e)) throw e;
        if (attempt >= retriesPerModel - 1) break;
        const retryAfter = parseGeminiRetryAfterMs(e);
        await delay(retryAfter ?? backoffMs(attempt));
      }
    }
  }

  throw lastError instanceof Error
    ? lastError
    : new Error(String(lastError ?? "Gemini generation failed"));
}

type AiProvider = "groq" | "openai" | "gemini";

function buildProviderChain(): AiProvider[] {
  const explicit = process.env.AI_PROVIDER?.trim().toLowerCase();
  if (explicit === "groq" && process.env.GROQ_API_KEY) return ["groq"];
  if (explicit === "openai" && process.env.OPENAI_API_KEY) return ["openai"];
  if (explicit === "gemini" && process.env.GEMINI_API_KEY) return ["gemini"];

  const chain: AiProvider[] = [];
  if (process.env.GROQ_API_KEY) chain.push("groq");
  if (process.env.OPENAI_API_KEY) chain.push("openai");

  const hasGroqOrOpenAI = Boolean(process.env.GROQ_API_KEY || process.env.OPENAI_API_KEY);
  const allowGeminiFallback =
    process.env.GEMINI_FALLBACK === "true" || process.env.GEMINI_FALLBACK === "1";

  if (process.env.GEMINI_API_KEY) {
    if (!hasGroqOrOpenAI || allowGeminiFallback) {
      chain.push("gemini");
    }
  }

  return chain;
}

async function generateWithProvider(
  provider: AiProvider,
  topic: string,
  level: "beginner" | "intermediate"
): Promise<ValidatedGeneratedCard[]> {
  switch (provider) {
    case "groq":
      return generateWithGroq(topic, level);
    case "openai":
      return generateWithOpenAI(topic, level);
    case "gemini":
      return generateWithGemini(topic, level);
    default: {
      const _exhaustive: never = provider;
      return _exhaustive;
    }
  }
}

/**
 * Tries providers in order: Groq → OpenAI → Gemini (unless AI_PROVIDER forces one).
 * Gemini is only used as a fallback when Groq/OpenAI are absent, or when GEMINI_FALLBACK=true
 * (so a broken Gemini quota does not mask Groq/OpenAI errors).
 * In development (or when ALLOW_DEMO_CARDS=true), returns a demo deck if no provider keys exist.
 */
export async function generateLearningCards(
  topic: string,
  level: "beginner" | "intermediate"
): Promise<GenerateLearningCardsResult> {
  const chain = buildProviderChain();

  if (chain.length === 0) {
    if (allowDemoWithoutApiKeys()) {
      return {
        cards: generatedCardsResponseSchema.parse(buildDemoCards(topic, level)),
        demo: true,
      };
    }
    throw new Error("NO_AI_PROVIDER");
  }

  let lastError: unknown;
  for (const provider of chain) {
    try {
      const cards = await generateWithProvider(provider, topic, level);
      return { cards, demo: false };
    } catch (e) {
      lastError = e;
    }
  }

  throw lastError instanceof Error
    ? lastError
    : new Error(String(lastError ?? "Generation failed"));
}
