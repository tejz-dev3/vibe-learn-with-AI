"use client";

import { motion } from "framer-motion";
import { memo, useCallback, type FormEvent } from "react";

import { GlassPanel } from "@/components/ui/GlassPanel";
import { Spinner } from "@/components/ui/Spinner";

type Level = "beginner" | "intermediate";

type LearnFeedFormProps = {
  topic: string;
  level: Level;
  loading: boolean;
  error: string | null;
  canSubmit: boolean;
  onTopicChange: (value: string) => void;
  onLevelChange: (level: Level) => void;
  onSubmit: (e: FormEvent<HTMLFormElement>) => void;
};

function LearnFeedFormComponent({
  topic,
  level,
  loading,
  error,
  canSubmit,
  onTopicChange,
  onLevelChange,
  onSubmit,
}: LearnFeedFormProps) {
  const onBeginner = useCallback(() => onLevelChange("beginner"), [onLevelChange]);
  const onIntermediate = useCallback(
    () => onLevelChange("intermediate"),
    [onLevelChange]
  );

  return (
    <GlassPanel className="shrink-0 p-4 sm:p-5">
      <form className="space-y-3.5" onSubmit={onSubmit} noValidate>
        <label className="block text-[11px] font-medium tracking-wide text-zinc-400">
          Topic
          <input
            value={topic}
            onChange={(e) => onTopicChange(e.target.value)}
            className="mt-2 w-full min-h-[44px] rounded-xl border border-white/[0.1] bg-black/40 px-3.5 py-2.5 text-sm text-white shadow-inner outline-none ring-indigo-500/0 placeholder:text-zinc-600 focus:border-indigo-400/35 focus:ring-2 focus:ring-indigo-500/25"
            placeholder="e.g. React, JavaScript"
            maxLength={200}
            disabled={loading}
            autoComplete="off"
          />
        </label>
        <div className="grid grid-cols-2 gap-2">
          <motion.button
            type="button"
            onClick={onBeginner}
            disabled={loading}
            whileTap={{ scale: 0.97 }}
            className={`min-h-[44px] rounded-xl border px-3 py-2.5 text-xs font-semibold capitalize transition-colors ${
              level === "beginner"
                ? "border-indigo-400/45 bg-gradient-to-br from-indigo-500/25 to-fuchsia-500/20 text-white shadow-[0_0_20px_rgba(99,102,241,0.2)]"
                : "border-white/[0.08] bg-white/[0.03] text-zinc-400 hover:border-white/15 hover:bg-white/[0.05]"
            }`}
          >
            beginner
          </motion.button>
          <motion.button
            type="button"
            onClick={onIntermediate}
            disabled={loading}
            whileTap={{ scale: 0.97 }}
            className={`min-h-[44px] rounded-xl border px-3 py-2.5 text-xs font-semibold capitalize transition-colors ${
              level === "intermediate"
                ? "border-indigo-400/45 bg-gradient-to-br from-indigo-500/25 to-fuchsia-500/20 text-white shadow-[0_0_20px_rgba(99,102,241,0.2)]"
                : "border-white/[0.08] bg-white/[0.03] text-zinc-400 hover:border-white/15 hover:bg-white/[0.05]"
            }`}
          >
            intermediate
          </motion.button>
        </div>
        <motion.button
          type="submit"
          disabled={!canSubmit}
          whileHover={canSubmit ? { scale: 1.01 } : undefined}
          whileTap={canSubmit ? { scale: 0.98 } : undefined}
          className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-sky-500/95 via-indigo-500/95 to-fuchsia-600/95 px-4 py-3 text-sm font-semibold text-white shadow-neon transition disabled:cursor-not-allowed disabled:opacity-40"
        >
          {loading && <Spinner className="!gap-0" label="Generating cards" />}
          {loading ? "Generating…" : "Generate 10 cards"}
        </motion.button>
        {error && (
          <motion.p
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-xs leading-relaxed text-red-400/95"
            role="alert"
          >
            {error}
          </motion.p>
        )}
      </form>
    </GlassPanel>
  );
}

export const LearnFeedForm = memo(LearnFeedFormComponent);
