import type { ValidatedGeneratedCard } from "@/lib/validations/generate-cards";

function safeTopic(topic: string): string {
  const s = topic.trim();
  return s.length > 0 ? s.slice(0, 80) : "this topic";
}

/**
 * Offline / no-API-key deck so local dev works without secrets.
 * Validates the same shape as the AI response.
 */
export function buildDemoCards(
  topic: string,
  level: "beginner" | "intermediate"
): ValidatedGeneratedCard[] {
  const T = safeTopic(topic);
  const L = level === "beginner" ? "Beginner" : "Intermediate";

  const cards: ValidatedGeneratedCard[] = [
    {
      type: "explanation",
      title: `What "${T}" means in one breath`,
      explanation: `Think of ${T} as a skill you practice in tiny reps.\n${L} mode: focus on patterns, not perfection.\nEach card adds one mental hook.`,
      example: `// Micro goal\nlearn(${T}, { step: "5 min" });`,
    },
    {
      type: "fact",
      title: `Hot take: ${T} rewards consistency`,
      explanation: `Tiny sessions beat rare marathons for memory.\nYour brain builds routes through repetition.\nThat’s why streaks actually matter here.`,
      example: `Rule of thumb: 2–7 short sessions > 1 long cram.`,
    },
    {
      type: "quiz",
      title: `Quick check: ${T} basics`,
      explanation: `What’s the best first move when learning ${T}?\nPick the option that matches a “small win” mindset.\nNo stress — this is practice.`,
      options: [
        "Read a giant textbook cover-to-cover",
        "Do one tiny action you can finish today",
        "Wait until you feel 100% ready",
        "Memorize jargon before touching examples",
      ],
      correctAnswer: "B",
      example: "",
    },
    {
      type: "explanation",
      title: `A mental model for ${T}`,
      explanation: `Start with inputs → process → outputs.\nAsk: what changes, what stays the same?\nThat framing keeps you from drowning in details.`,
      example: `inputs → your practice → confidence ↑`,
    },
    {
      type: "fact",
      title: `Did you know? ${T} maps to real work`,
      explanation: `Skills transfer when you simulate real tasks.\nMicro-drills build fluency without burnout.\nThat’s the VibeLearn philosophy in one line.`,
      example: `If you can explain it simply, you’re learning.`,
    },
    {
      type: "quiz",
      title: `Spot the mistake`,
      explanation: `Which habit usually slows people down with ${T}?\nChoose the trap most beginners fall into.\nThen swipe forward when you’re ready.`,
      options: [
        "Skipping definitions entirely",
        "Avoiding practice until it feels easy",
        "Using examples early",
        "Keeping notes short",
      ],
      correctAnswer: "B",
      example: "",
    },
    {
      type: "explanation",
      title: `One pattern to recognize in ${T}`,
      explanation: `Look for repeated structures in examples.\nRepetition is the curriculum hiding in plain sight.\nCopy small, then vary one variable at a time.`,
      example: `pattern:\n  repeat\n  tweak\n  verify`,
    },
    {
      type: "quiz",
      title: `Mini scenario`,
      explanation: `You only have 6 minutes for ${T} today.\nWhat’s the best move?\nPick the option that matches micro-learning.`,
      options: [
        "Do one focused rep + one review",
        "Start 12 new topics at once",
        "Only watch lectures, no practice",
        "Wait for a 2-hour free block",
      ],
      correctAnswer: "A",
      example: "",
    },
    {
      type: "fact",
      title: `Analogies help ${T} stick`,
      explanation: `Analogies connect new ideas to old ones.\nThey reduce “blank page” anxiety.\nUse them like training wheels, not crutches.`,
      example: `Learning ${T} is like tuning an instrument: small turns, listen, repeat.`,
    },
    {
      type: "explanation",
      title: `Your next move for ${T}`,
      explanation: `Pick one concrete task you can finish in 10 minutes.\nFinish it, then celebrate like it matters.\nMomentum is a feature, not a mood.`,
      example: `next = smallest_step(${T});\nship(next);`,
    },
  ];

  return cards;
}
