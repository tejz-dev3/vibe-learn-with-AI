import { z } from "zod";

export const generateCardsBodySchema = z.object({
  topic: z
    .string()
    .trim()
    .min(1, "Topic is required")
    .max(200, "Topic must be at most 200 characters"),
  level: z.enum(["beginner", "intermediate"], {
    message: "Level must be beginner or intermediate",
  }),
});

export type GenerateCardsBody = z.infer<typeof generateCardsBodySchema>;

const maxThreeLines = (s: string) => s.split(/\r?\n/).length <= 3;

const titleField = z.string().min(1).max(200);
const explanationField = z
  .string()
  .min(1)
  .max(1200)
  .refine(maxThreeLines, {
    message: "Explanation must be at most 3 lines (use \\n between lines)",
  });

const explanationCardSchema = z.object({
  type: z.literal("explanation"),
  title: titleField,
  explanation: explanationField,
  example: z.string().min(1).max(4000),
});

const factCardSchema = z.object({
  type: z.literal("fact"),
  title: titleField,
  explanation: explanationField,
  example: z.string().min(1).max(4000),
});

const quizCardSchema = z.object({
  type: z.literal("quiz"),
  title: titleField,
  explanation: explanationField,
  options: z.array(z.string().min(1).max(500)).length(4),
  correctAnswer: z.enum(["A", "B", "C", "D"]),
  example: z.string().max(4000).optional().default(""),
});

export const generatedCardSchema = z.discriminatedUnion("type", [
  explanationCardSchema,
  quizCardSchema,
  factCardSchema,
]);

export const generatedCardsResponseSchema = z
  .array(generatedCardSchema)
  .length(10, "Expected exactly 10 cards");

export type ValidatedGeneratedCard = z.infer<typeof generatedCardSchema>;
