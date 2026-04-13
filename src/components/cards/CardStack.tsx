"use client";

import {
  memo,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import { DeckControlsProvider } from "@/context/DeckControlsContext";
import type { GeneratedCard } from "@/types";

import { DeckControls } from "./DeckControls";
import { SwipeCard } from "./SwipeCard";

function deckKey(cards: { id: string }[]): string {
  if (cards.length === 0) return "";
  return cards.map((c) => c.id).join("|");
}

const VISIBLE_DEPTH = 3;

type CardStackProps = {
  cards: GeneratedCard[];
  onSwipeLeft?: () => void;
  onSwipeRight?: () => void;
  onComplete?: () => void;
  /** Fires when the visible position in the deck changes (done = cards swiped away). */
  onDeckProgress?: (done: number, total: number) => void;
  className?: string;
};

function CardStackComponent({
  cards,
  onSwipeLeft,
  onSwipeRight,
  onComplete,
  onDeckProgress,
  className,
}: CardStackProps) {
  const [index, setIndex] = useState(0);
  const [quizBlocked, setQuizBlocked] = useState(false);

  const onSwipeLeftRef = useRef(onSwipeLeft);
  const onSwipeRightRef = useRef(onSwipeRight);
  const onCompleteRef = useRef(onComplete);
  const onDeckProgressRef = useRef(onDeckProgress);

  onSwipeLeftRef.current = onSwipeLeft;
  onSwipeRightRef.current = onSwipeRight;
  onCompleteRef.current = onComplete;
  onDeckProgressRef.current = onDeckProgress;

  const key = useMemo(() => deckKey(cards), [cards]);

  useEffect(() => {
    setIndex(0);
    setQuizBlocked(false);
  }, [key]);

  useEffect(() => {
    onDeckProgressRef.current?.(index, cards.length);
  }, [cards.length, index]);

  const reportQuiz = useCallback((blocked: boolean) => {
    setQuizBlocked(blocked);
  }, []);

  const slice = useMemo(
    () => cards.slice(index, index + VISIBLE_DEPTH),
    [cards, index]
  );

  const advance = useCallback(() => {
    setIndex((i) => {
      const next = i + 1;
      if (next >= cards.length) {
        Promise.resolve().then(() => onCompleteRef.current?.());
      }
      return next;
    });
  }, [cards.length]);

  const handleLeft = useCallback(() => {
    onSwipeLeftRef.current?.();
    advance();
  }, [advance]);

  const handleRight = useCallback(() => {
    onSwipeRightRef.current?.();
    advance();
  }, [advance]);

  const keyboardEnabled = !quizBlocked && index < cards.length;

  useEffect(() => {
    if (index >= cards.length || cards.length === 0) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
      if (quizBlocked) return;
      e.preventDefault();
      if (e.key === "ArrowLeft") handleLeft();
      else handleRight();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [quizBlocked, handleLeft, handleRight, index, cards.length]);

  const deckControlsValue = useMemo(
    () => ({
      skip: handleLeft,
      next: handleRight,
      keyboardEnabled,
      hasDeck: cards.length > 0 && index < cards.length,
    }),
    [handleLeft, handleRight, keyboardEnabled, cards.length, index]
  );

  if (cards.length === 0) {
    return null;
  }

  if (index >= cards.length) {
    return (
      <div
        className={`flex flex-1 flex-col items-center justify-center gap-2 px-4 text-center sm:px-6 ${className ?? ""}`}
      >
        <p className="text-sm font-medium text-zinc-200">You&apos;re caught up</p>
        <p className="text-xs text-zinc-500">Generate a new topic to keep learning.</p>
      </div>
    );
  }

  return (
    <DeckControlsProvider value={deckControlsValue}>
      <div
        className={`relative flex min-h-0 flex-1 flex-col items-center justify-start px-1 pb-1 sm:px-2 ${className ?? ""}`}
      >
        <div className="relative h-full min-h-[min(280px,42dvh)] max-h-[min(640px,calc(100dvh-15.5rem))] w-full max-w-[min(100%,360px)] shrink-0">
          {slice.map((card, i) => (
            <div
              key={card.id}
              className="absolute inset-0 flex items-center justify-center"
              style={{ zIndex: VISIBLE_DEPTH - i }}
            >
              <SwipeCard
                card={card}
                stackPosition={i}
                onSwipeLeft={handleLeft}
                onSwipeRight={handleRight}
                onQuizBlockingChange={i === 0 ? reportQuiz : undefined}
              />
            </div>
          ))}
        </div>
        <DeckControls />
      </div>
    </DeckControlsProvider>
  );
}

export const CardStack = memo(CardStackComponent);
