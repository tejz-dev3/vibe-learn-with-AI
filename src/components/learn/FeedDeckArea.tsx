"use client";

import { motion } from "framer-motion";
import { memo } from "react";

import { CardStack } from "@/components/cards/CardStack";
import { Spinner } from "@/components/ui/Spinner";
import type { GeneratedCard } from "@/types";

type FeedDeckAreaProps = {
  loading: boolean;
  cards: GeneratedCard[];
  onSwipeRight: () => void;
  onDeckProgress: (done: number, total: number) => void;
};

function FeedDeckAreaComponent({
  loading,
  cards,
  onSwipeRight,
  onDeckProgress,
}: FeedDeckAreaProps) {
  if (loading && cards.length === 0) {
    return (
      <motion.div
        className="flex flex-1 flex-col items-center justify-center gap-3 px-4 text-center sm:px-6"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
      >
        <Spinner className="scale-125" label="Loading cards" />
        <p className="text-sm text-zinc-400">Cooking your deck…</p>
      </motion.div>
    );
  }

  if (cards.length > 0) {
    return (
      <CardStack
        cards={cards}
        onSwipeRight={onSwipeRight}
        onDeckProgress={onDeckProgress}
        className="min-h-0 flex-1"
      />
    );
  }

  return (
    <motion.div
      className="flex flex-1 flex-col items-center justify-center gap-2 px-4 text-center sm:px-6"
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <p className="text-sm text-zinc-400">
        Enter a topic and generate cards to start swiping.
      </p>
      <p className="text-xs text-zinc-600">
        Swipe right to learn · left to skip
      </p>
    </motion.div>
  );
}

export const FeedDeckArea = memo(FeedDeckAreaComponent);
