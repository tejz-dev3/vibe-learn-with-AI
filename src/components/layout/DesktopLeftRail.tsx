"use client";

import { memo } from "react";

function DesktopLeftRailComponent() {
  return (
    <aside className="flex min-h-0 flex-col gap-4 rounded-2xl border border-white/[0.07] bg-black/25 p-4 backdrop-blur-md">
      <div>
        <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-zinc-500">
          Product preview
        </p>
        <p className="mt-2 text-sm font-semibold text-zinc-100">
          Micro-learning, GenZ-dark, swipe-first.
        </p>
        <p className="mt-1 text-xs leading-relaxed text-zinc-500">
          AI builds your deck. You swipe, answer quick quizzes, and keep a streak — all in a tight
          400px column that feels like an app.
        </p>
      </div>

      <div className="relative mx-auto w-[min(100%,220px)]">
        <div
          aria-hidden
          className="absolute -inset-3 rounded-[1.75rem] bg-gradient-to-br from-indigo-500/25 via-fuchsia-500/15 to-cyan-500/10 blur-xl"
        />
        <div className="relative overflow-hidden rounded-[1.35rem] border border-white/10 bg-gradient-to-b from-zinc-900/90 to-black/90 p-3 shadow-glass-lg">
          <div className="mb-2 flex items-center justify-between text-[9px] text-zinc-500">
            <span>VibeLearn</span>
            <span className="rounded-full bg-white/5 px-1.5 py-0.5 text-[8px] text-zinc-400">
              live
            </span>
          </div>
          <div className="space-y-2">
            <div className="h-16 rounded-xl border border-white/[0.06] bg-gradient-to-br from-indigo-500/20 to-fuchsia-500/10 p-2">
              <div className="h-2 w-1/3 rounded bg-white/20" />
              <div className="mt-2 h-2 w-4/5 rounded bg-white/10" />
              <div className="mt-1.5 h-2 w-2/3 rounded bg-white/5" />
            </div>
            <div className="flex gap-2">
              <div className="h-8 flex-1 rounded-lg bg-white/[0.06]" />
              <div className="h-8 flex-1 rounded-lg bg-indigo-500/25" />
            </div>
          </div>
        </div>
      </div>

      <p className="text-[11px] leading-relaxed text-zinc-600">
        Built for keyboard + touch: arrows, Skip/Next, and swipe — pick what fits your flow.
      </p>
    </aside>
  );
}

export const DesktopLeftRail = memo(DesktopLeftRailComponent);
