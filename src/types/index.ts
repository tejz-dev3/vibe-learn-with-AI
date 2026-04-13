/** Shared domain types for VibeLearn (cards, quizzes, progress). */

export type LearningCardType = "lesson" | "quiz" | "tip";

export interface LearningCard {
  id: string;
  type: LearningCardType;
  title: string;
  body: string;
  topic?: string;
}

export type QuizLetter = "A" | "B" | "C" | "D";

export type GeneratedCardType = "explanation" | "quiz" | "fact";

type GeneratedCardBase = {
  id: string;
  title: string;
  explanation: string;
};

export type GeneratedCardExplanation = GeneratedCardBase & {
  type: "explanation";
  example: string;
};

export type GeneratedCardFact = GeneratedCardBase & {
  type: "fact";
  example: string;
};

export type GeneratedCardQuiz = GeneratedCardBase & {
  type: "quiz";
  /** Four options in order A–D */
  options: [string, string, string, string];
  correctAnswer: QuizLetter;
  /** Optional extra context; MCQ uses `options` + `correctAnswer` */
  example?: string;
};

export type GeneratedCard =
  | GeneratedCardExplanation
  | GeneratedCardFact
  | GeneratedCardQuiz;

export function isQuizCard(card: GeneratedCard): card is GeneratedCardQuiz {
  return card.type === "quiz";
}
