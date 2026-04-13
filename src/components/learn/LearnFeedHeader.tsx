"use client";

import { memo } from "react";

import { ProgressStrip } from "@/components/learn/ProgressStrip";

type LearnFeedHeaderProps = {
  streak: number;
  cardsCompleted: number;
  deckDone: number;
  deckTotal: number;
};

function LearnFeedHeaderComponent({
  streak,
  cardsCompleted,
  deckDone,
  deckTotal,
}: LearnFeedHeaderProps) {
  return (
    <header className="shrink-0 space-y-3 px-1">
      <div>
        <h1 className="text-[clamp(1.35rem,4.5vw,1.65rem)] font-bold leading-[1.15] tracking-tight text-gradient-neon">
          Learn in motion
        </h1>
        <p className="mt-1 text-xs text-zinc-500">
          Swipe cards, nail quizzes, grow your streak.
        </p>
      </div>
      <ProgressStrip
        streak={streak}
        cardsCompleted={cardsCompleted}
        deckDone={deckDone}
        deckTotal={deckTotal}
      />
    </header>
  );
}

export const LearnFeedHeader = memo(LearnFeedHeaderComponent);
