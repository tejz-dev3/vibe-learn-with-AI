"use client";

import {
  animate,
  AnimatePresence,
  motion,
  useReducedMotion,
  useMotionValue,
  useTransform,
  type PanInfo,
} from "framer-motion";
import { memo, useCallback, useEffect, useState } from "react";

import { springDrag, springExit, springTransition } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { isQuizCard, type GeneratedCard, type QuizLetter } from "@/types";

const EXIT_X = 520;
const OFFSET_THRESHOLD = 72;
const VELOCITY_THRESHOLD = 420;

const LETTERS: QuizLetter[] = ["A", "B", "C", "D"];

type SwipeCardProps = {
  card: GeneratedCard;
  stackPosition: number;
  onSwipeLeft?: () => void;
  onSwipeRight?: () => void;
  /** Top card only: true when quiz needs an answer before advancing */
  onQuizBlockingChange?: (blocked: boolean) => void;
};

type QuizOptionProps = {
  letter: QuizLetter;
  label: string;
  disabled: boolean;
  showResult: boolean;
  isCorrectOpt: boolean;
  isPicked: boolean;
  onPick: () => void;
};

const QuizOptionButton = memo(function QuizOptionButton({
  letter,
  label,
  disabled,
  showResult,
  isCorrectOpt,
  isPicked,
  onPick,
}: QuizOptionProps) {
  return (
    <motion.button
      type="button"
      disabled={disabled}
      onClick={onPick}
      whileTap={!disabled ? { scale: 0.98 } : undefined}
      className={cn(
        "rounded-xl border px-3 py-2.5 text-left text-xs leading-snug transition-colors",
        "border-white/10 bg-white/[0.04] text-zinc-100",
        !disabled && "hover:border-white/20 hover:bg-white/[0.07]",
        showResult && isCorrectOpt && "border-emerald-500/55 bg-emerald-500/15 text-emerald-50",
        showResult && isPicked && !isCorrectOpt && "border-red-500/50 bg-red-500/10 text-red-100"
      )}
    >
      <span className="font-mono text-[10px] text-zinc-500">{letter}.</span> {label}
    </motion.button>
  );
});

function SwipeCardComponent({
  card,
  stackPosition,
  onSwipeLeft,
  onSwipeRight,
  onQuizBlockingChange,
}: SwipeCardProps) {
  const reducedMotion = useReducedMotion();
  const isTop = stackPosition === 0;
  const isQuiz = isQuizCard(card);
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-220, 220], [-11, 11]);

  const [picked, setPicked] = useState<QuizLetter | null>(null);

  useEffect(() => {
    setPicked(null);
  }, [card.id]);

  const quizAnswered = picked !== null;

  useEffect(() => {
    if (!isTop) return;
    if (isQuiz) {
      onQuizBlockingChange?.(!quizAnswered);
    } else {
      onQuizBlockingChange?.(false);
    }
  }, [isTop, isQuiz, onQuizBlockingChange, quizAnswered]);

  const canDragHorizontally = isTop && (!isQuiz || quizAnswered);

  const handleDragEnd = useCallback(
    async (_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
      if (!isTop) return;
      if (isQuiz && !quizAnswered) {
        await animate(x, 0, springDrag(!!reducedMotion));
        return;
      }

      const ox = info.offset.x;
      const vx = info.velocity.x;
      const goRight = ox > OFFSET_THRESHOLD || vx > VELOCITY_THRESHOLD;
      const goLeft = ox < -OFFSET_THRESHOLD || vx < -VELOCITY_THRESHOLD;

      if (!goRight && !goLeft) {
        await animate(x, 0, springDrag(!!reducedMotion));
        return;
      }

      const target = goRight ? EXIT_X : -EXIT_X;
      await animate(x, target, springExit(!!reducedMotion));

      if (goRight) onSwipeRight?.();
      else onSwipeLeft?.();
    },
    [isQuiz, isTop, onSwipeLeft, onSwipeRight, quizAnswered, reducedMotion, x]
  );

  const correct =
    isQuiz && picked !== null ? picked === card.correctAnswer : null;

  return (
    <motion.div
      className={cn(
        "w-full max-w-[min(100%,360px)]",
        !isTop && "pointer-events-none"
      )}
      animate={{
        scale: 1 - stackPosition * 0.045,
        y: stackPosition * 11,
      }}
      transition={springTransition(!!reducedMotion)}
    >
      <motion.div
        className="select-none"
        style={
          isTop
            ? { x, rotate, willChange: "transform" }
            : { x, rotate }
        }
        drag={canDragHorizontally ? "x" : false}
        dragConstraints={{ left: -280, right: 280 }}
        dragElastic={0.14}
        dragMomentum={false}
        onDragEnd={handleDragEnd}
      >
        <div
          className={cn(
            "rounded-2xl p-[1px]",
            "bg-gradient-to-br from-sky-400/85 via-indigo-500/85 to-fuchsia-500/85",
            "shadow-[0_0_44px_rgba(99,102,241,0.22)]"
          )}
        >
          <div
            className={cn(
              "flex max-h-[min(560px,calc(100dvh-13rem))] flex-col overflow-hidden rounded-2xl",
              "bg-zinc-950/75 backdrop-blur-xl",
              "border border-white/[0.07]"
            )}
          >
            <div className="scrollbar-vibe-inner min-h-0 flex-1 space-y-3 overflow-y-auto overflow-x-hidden overscroll-y-contain p-4">
              <p
                className={cn(
                  "text-[10px] font-semibold uppercase tracking-[0.2em]",
                  card.type === "quiz" && "text-amber-300/95",
                  card.type === "fact" && "text-emerald-300/95",
                  card.type === "explanation" && "text-fuchsia-300/90"
                )}
              >
                {card.type}
              </p>
              <h2 className="text-lg font-bold leading-snug tracking-tight text-white">
                {card.title}
              </h2>
              <p className="whitespace-pre-line text-sm leading-relaxed text-zinc-200/95">
                {card.explanation}
              </p>

              {isQuiz ? (
                <div className="space-y-2 pt-1">
                  <p className="text-[10px] font-medium uppercase tracking-wider text-amber-300/85">
                    Choose an answer
                  </p>
                  <div className="grid gap-2">
                    {card.options.map((opt, idx) => {
                      const letter = LETTERS[idx];
                      return (
                        <QuizOptionButton
                          key={letter}
                          letter={letter}
                          label={opt}
                          disabled={!isTop || quizAnswered}
                          showResult={quizAnswered}
                          isCorrectOpt={letter === card.correctAnswer}
                          isPicked={picked === letter}
                          onPick={() => isTop && setPicked(letter)}
                        />
                      );
                    })}
                  </div>

                  <AnimatePresence mode="wait">
                    {quizAnswered && picked && (
                      <motion.div
                        key="fb"
                        role="status"
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -4 }}
                        transition={springTransition(!!reducedMotion)}
                        className={cn(
                          "rounded-xl border px-3 py-2 text-xs font-medium",
                          correct
                            ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-100"
                            : "border-amber-500/35 bg-amber-500/10 text-amber-100"
                        )}
                      >
                        {correct ? "Correct — nice work." : "Not quite — keep going."}
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {card.example ? (
                    <div className="pt-1">
                      <p className="mb-1.5 text-[10px] font-medium uppercase tracking-wider text-cyan-300/80">
                        Note
                      </p>
                      <pre className="overflow-x-auto rounded-xl border border-white/10 bg-black/55 p-3 font-mono text-[11px] leading-relaxed text-cyan-100/95">
                        {card.example}
                      </pre>
                    </div>
                  ) : null}
                </div>
              ) : (
                <div className="pt-1">
                  <p className="mb-1.5 text-[10px] font-medium uppercase tracking-wider text-cyan-300/80">
                    {card.type === "fact" ? "Takeaway" : "Example"}
                  </p>
                  <pre className="overflow-x-auto rounded-xl border border-white/10 bg-black/55 p-3 font-mono text-[11px] leading-relaxed text-cyan-100/95">
                    {card.example}
                  </pre>
                </div>
              )}
            </div>
            {isTop && (
              <div className="flex shrink-0 justify-between gap-2 border-t border-white/[0.06] px-4 py-2.5 text-[10px] text-zinc-500">
                <span>← Skip</span>
                <span>
                  {isQuiz && !quizAnswered ? "Answer to swipe" : "Next →"}
                </span>
              </div>
            )}
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

function swipePropsEqual(prev: SwipeCardProps, next: SwipeCardProps): boolean {
  return (
    prev.card.id === next.card.id &&
    prev.stackPosition === next.stackPosition &&
    prev.onSwipeLeft === next.onSwipeLeft &&
    prev.onSwipeRight === next.onSwipeRight &&
    prev.onQuizBlockingChange === next.onQuizBlockingChange
  );
}

export const SwipeCard = memo(SwipeCardComponent, swipePropsEqual);
