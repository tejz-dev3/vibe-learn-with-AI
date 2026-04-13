"use client";

import { memo } from "react";
import { useShallow } from "zustand/react/shallow";

import { useAppStore } from "@/store/useAppStore";

function todayISO(): string {
  return new Date().toISOString().slice(0, 10);
}

function DesktopRightRailComponent() {
  const today = todayISO();
  const { streak, cardsCompleted, topicsLearned, dailyCards } = useAppStore(
    useShallow((s) => ({
      streak: s.streak,
      cardsCompleted: s.cardsCompleted,
      topicsLearned: s.topicsLearned,
      dailyCards: s.dailyCards,
    }))
  );

  const todayCount = dailyCards[today] ?? 0;

  const topTopics = [...topicsLearned]
    .sort((a, b) => b.sessions - a.sessions)
    .slice(0, 4);

  return (
    <aside className="flex min-h-0 flex-col gap-4 rounded-2xl border border-white/[0.07] bg-black/25 p-4 backdrop-blur-md">
      <div>
        <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-zinc-500">
          Today
        </p>
        <p className="mt-1 text-2xl font-bold tabular-nums text-white">
          {todayCount}{" "}
          <span className="text-sm font-medium text-zinc-500">cards</span>
        </p>
        <p className="mt-0.5 text-xs text-zinc-500">
          Streak {streak} · All-time {cardsCompleted}
        </p>
      </div>

      <div className="h-px bg-white/[0.06]" />

      <div>
        <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-zinc-500">
          Tips
        </p>
        <ul className="mt-2 space-y-2 text-xs leading-relaxed text-zinc-400">
          <li>
            Use <kbd className="rounded border border-white/10 bg-white/5 px-1 font-mono">←</kbd>{" "}
            /{" "}
            <kbd className="rounded border border-white/10 bg-white/5 px-1 font-mono">→</kbd>{" "}
            or buttons when a quiz is answered.
          </li>
          <li>Swipe right on facts you want to remember — it builds your streak.</li>
          <li>Open Dashboard for charts and topic history.</li>
        </ul>
      </div>

      {topTopics.length > 0 ? (
        <>
          <div className="h-px bg-white/[0.06]" />
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-zinc-500">
              Hot topics
            </p>
            <ul className="mt-2 space-y-1.5">
              {topTopics.map((t) => (
                <li
                  key={t.topic}
                  className="flex items-center justify-between gap-2 text-xs text-zinc-300"
                >
                  <span className="truncate">{t.topic}</span>
                  <span className="shrink-0 tabular-nums text-zinc-500">
                    {t.sessions}×
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </>
      ) : null}
    </aside>
  );
}

export const DesktopRightRail = memo(DesktopRightRailComponent);
