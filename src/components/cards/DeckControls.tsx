"use client";

import { motion } from "framer-motion";
import { memo } from "react";

import { useDeckControls } from "@/context/DeckControlsContext";

function DeckControlsComponent() {
  const ctx = useDeckControls();

  if (!ctx?.hasDeck) return null;

  const { skip, next, keyboardEnabled } = ctx;
  const disabled = !keyboardEnabled;

  return (
    <div className="mt-3 flex w-full max-w-[min(100%,360px)] flex-col gap-2 px-1">
      <p className="text-center text-[10px] text-zinc-600">
        <kbd className="rounded border border-white/10 bg-white/5 px-1.5 py-0.5 font-mono text-zinc-500">
          ←
        </kbd>{" "}
        skip ·{" "}
        <kbd className="rounded border border-white/10 bg-white/5 px-1.5 py-0.5 font-mono text-zinc-500">
          →
        </kbd>{" "}
        next
      </p>
      <div className="grid grid-cols-2 gap-2">
        <motion.button
          type="button"
          disabled={disabled}
          whileTap={!disabled ? { scale: 0.98 } : undefined}
          onClick={() => skip()}
          className="min-h-[44px] rounded-xl border border-white/10 bg-white/[0.04] text-sm font-semibold text-zinc-200 transition hover:border-white/20 hover:bg-white/[0.07] disabled:cursor-not-allowed disabled:opacity-35"
        >
          Skip
        </motion.button>
        <motion.button
          type="button"
          disabled={disabled}
          whileTap={!disabled ? { scale: 0.98 } : undefined}
          onClick={() => next()}
          className="min-h-[44px] rounded-xl border border-indigo-500/35 bg-gradient-to-r from-indigo-500/25 to-fuchsia-500/20 text-sm font-semibold text-white shadow-[0_0_20px_rgba(99,102,241,0.15)] transition hover:border-indigo-400/50 disabled:cursor-not-allowed disabled:opacity-35"
        >
          Next
        </motion.button>
      </div>
    </div>
  );
}

export const DeckControls = memo(DeckControlsComponent);
