"use client";

import { motion, useReducedMotion } from "framer-motion";
import { memo, useMemo } from "react";

import { springTransition } from "@/lib/motion";

type ProgressStripProps = {
  streak: number;
  cardsCompleted: number;
  deckDone: number;
  deckTotal: number;
};

function ProgressStripComponent({
  streak,
  cardsCompleted,
  deckDone,
  deckTotal,
}: ProgressStripProps) {
  const reducedMotion = useReducedMotion();

  const pct = useMemo(
    () =>
      deckTotal > 0 ? Math.min(100, Math.round((deckDone / deckTotal) * 100)) : 0,
    [deckDone, deckTotal]
  );

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between gap-3 text-[11px]">
        <span className="inline-flex items-center gap-1.5 font-medium text-zinc-300">
          {reducedMotion ? (
            <span aria-hidden className="text-sm">
              🔥
            </span>
          ) : (
            <motion.span
              aria-hidden
              className="text-sm will-change-transform"
              animate={{ scale: [1, 1.08, 1] }}
              transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
            >
              🔥
            </motion.span>
          )}
          <span className="tabular-nums text-white/90">{streak}</span>
          <span className="font-normal text-zinc-500">day streak</span>
        </span>
        <span className="tabular-nums text-zinc-400">
          {cardsCompleted}{" "}
          <span className="text-zinc-600">cards</span>
        </span>
      </div>
      {deckTotal > 0 && (
        <div className="space-y-1.5">
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/[0.07] ring-1 ring-white/[0.06]">
            <motion.div
              className="h-full max-w-full rounded-full bg-gradient-to-r from-sky-400 via-indigo-500 to-fuchsia-500"
              initial={false}
              animate={{ width: `${pct}%` }}
              transition={springTransition(!!reducedMotion)}
            />
          </div>
          <p className="text-[10px] tabular-nums text-zinc-600">
            {deckDone}/{deckTotal} in this deck
          </p>
        </div>
      )}
    </div>
  );
}

export const ProgressStrip = memo(ProgressStripComponent);
