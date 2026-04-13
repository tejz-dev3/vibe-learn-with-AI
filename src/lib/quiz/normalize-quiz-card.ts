import type { GeneratedCard, QuizLetter } from "@/types";
import type { ValidatedGeneratedCard } from "@/lib/validations/generate-cards";

const LETTERS: QuizLetter[] = ["A", "B", "C", "D"];

/**
 * Parses legacy quiz layout from `example` text (A–D lines + "Answer: X").
 */
export function parseQuizFromExample(example: string): {
  options: [string, string, string, string];
  correctAnswer: QuizLetter;
} | null {
  const lines = example
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  const options: string[] = ["", "", "", ""];
  let correct: QuizLetter | null = null;

  for (const line of lines) {
    const opt = line.match(/^([A-D])[\).\s]\s*(.+)$/i);
    if (opt) {
      const idx = LETTERS.indexOf(opt[1].toUpperCase() as QuizLetter);
      if (idx >= 0) options[idx] = opt[2].trim();
    }
    const ans = line.match(/^Answer:\s*([A-D])\s*$/i);
    if (ans) correct = ans[1].toUpperCase() as QuizLetter;
  }

  if (options.every((o) => o.length > 0) && correct) {
    return {
      options: options as [string, string, string, string],
      correctAnswer: correct,
    };
  }

  return null;
}

/** Ensures quiz cards always have structured MCQ data (fallback from legacy example). */
export function normalizeValidatedCard(card: ValidatedGeneratedCard): ValidatedGeneratedCard {
  if (card.type !== "quiz") return card;

  const hasOptions =
    Array.isArray(card.options) &&
    card.options.length === 4 &&
    card.options.every((o) => o?.trim());

  if (hasOptions) return card;

  const parsed = parseQuizFromExample(card.example ?? "");
  if (parsed) {
    return {
      ...card,
      options: parsed.options,
      correctAnswer: parsed.correctAnswer,
      example: card.example ?? "",
    };
  }

  return {
    ...card,
    options: [
      "Regenerate the deck (quiz options missing)",
      "Option B",
      "Option C",
      "Option D",
    ],
    correctAnswer: "A",
    example: card.example ?? "",
  };
}

export function toGeneratedCard(
  card: ValidatedGeneratedCard,
  id: string
): GeneratedCard {
  const n = normalizeValidatedCard(card);

  if (n.type === "quiz") {
    return {
      id,
      type: "quiz",
      title: n.title,
      explanation: n.explanation,
      options: n.options as [string, string, string, string],
      correctAnswer: n.correctAnswer,
      example: n.example || undefined,
    };
  }

  if (n.type === "fact") {
    return {
      id,
      type: "fact",
      title: n.title,
      explanation: n.explanation,
      example: n.example,
    };
  }

  return {
    id,
    type: "explanation",
    title: n.title,
    explanation: n.explanation,
    example: n.example,
  };
}
