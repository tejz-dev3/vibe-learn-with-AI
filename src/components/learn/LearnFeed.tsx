"use client";

import { motion } from "framer-motion";
import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import { useShallow } from "zustand/react/shallow";

import { DemoDeckBanner } from "@/components/learn/DemoDeckBanner";
import { FeedDeckArea } from "@/components/learn/FeedDeckArea";
import { LearnFeedForm } from "@/components/learn/LearnFeedForm";
import { LearnFeedHeader } from "@/components/learn/LearnFeedHeader";
import { useAppStore } from "@/store/useAppStore";
import { useLearnStore } from "@/store/useLearnStore";

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.06, delayChildren: 0.04 },
  },
};

const item = {
  hidden: { opacity: 0, y: 8 },
  show: { opacity: 1, y: 0 },
};

export function LearnFeed() {
  const { streak, cardsCompleted, recordActivity, incrementCardsCompleted } =
    useAppStore(
      useShallow((s) => ({
        streak: s.streak,
        cardsCompleted: s.cardsCompleted,
        recordActivity: s.recordActivity,
        incrementCardsCompleted: s.incrementCardsCompleted,
      }))
    );

  const { cards, demoMode, loading, error, fetchCards, clearError } =
    useLearnStore(
      useShallow((s) => ({
        cards: s.cards,
        demoMode: s.demoMode,
        loading: s.loading,
        error: s.error,
        fetchCards: s.fetchCards,
        clearError: s.clearError,
      }))
    );

  const [topic, setTopic] = useState("JavaScript closures");
  const [level, setLevel] = useState<"beginner" | "intermediate">("beginner");
  const [deckProgress, setDeckProgress] = useState({ done: 0, total: 0 });

  const canSubmit = useMemo(
    () => topic.trim().length > 0 && !loading,
    [topic, loading]
  );

  useEffect(() => {
    setDeckProgress({ done: 0, total: cards.length });
  }, [cards]);

  const onDeckProgress = useCallback((done: number, total: number) => {
    setDeckProgress({ done, total });
  }, []);

  const onSubmit = useCallback(
    (e: FormEvent<HTMLFormElement>) => {
      e.preventDefault();
      clearError();
      void fetchCards(topic, level);
    },
    [clearError, fetchCards, level, topic]
  );

  const onSwipeRight = useCallback(() => {
    recordActivity();
    incrementCardsCompleted(1);
  }, [incrementCardsCompleted, recordActivity]);

  const onTopicChange = useCallback((value: string) => {
    setTopic(value);
  }, []);

  const onLevelChange = useCallback((lv: "beginner" | "intermediate") => {
    setLevel(lv);
  }, []);

  return (
    <motion.div
      className="flex min-h-0 flex-1 flex-col gap-3 px-1 pb-[max(1rem,env(safe-area-inset-bottom))] pt-1 sm:gap-4 sm:px-0 sm:pb-[max(1.25rem,env(safe-area-inset-bottom))]"
      variants={container}
      initial="hidden"
      animate="show"
    >
      <motion.div variants={item}>
        <LearnFeedHeader
          streak={streak}
          cardsCompleted={cardsCompleted}
          deckDone={deckProgress.done}
          deckTotal={deckProgress.total}
        />
      </motion.div>

      <motion.div variants={item}>
        <DemoDeckBanner visible={demoMode && cards.length > 0} />
      </motion.div>

      <motion.div variants={item}>
        <LearnFeedForm
          topic={topic}
          level={level}
          loading={loading}
          error={error}
          canSubmit={canSubmit}
          onTopicChange={onTopicChange}
          onLevelChange={onLevelChange}
          onSubmit={onSubmit}
        />
      </motion.div>

      <div className="flex min-h-[min(42dvh,24rem)] flex-1 flex-col overflow-visible sm:min-h-[min(48dvh,28rem)]">
        <FeedDeckArea
          loading={loading}
          cards={cards}
          onSwipeRight={onSwipeRight}
          onDeckProgress={onDeckProgress}
        />
      </div>
    </motion.div>
  );
}
