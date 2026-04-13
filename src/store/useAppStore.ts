import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

export type TopicEntry = {
  topic: string;
  sessions: number;
  lastAt: string;
};

interface AppState {
  streak: number;
  lastActiveDate: string | null;
  cardsCompleted: number;
  /** ISO date (yyyy-mm-dd) → cards completed that day */
  dailyCards: Record<string, number>;
  /** Unique topics with session counts */
  topicsLearned: TopicEntry[];
  recordActivity: () => void;
  incrementCardsCompleted: (n?: number) => void;
  recordTopicSession: (topic: string) => void;
}

function todayISO(): string {
  return new Date().toISOString().slice(0, 10);
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      streak: 0,
      lastActiveDate: null,
      cardsCompleted: 0,
      dailyCards: {},
      topicsLearned: [],
      recordActivity: () => {
        const today = todayISO();
        const { lastActiveDate, streak } = get();
        if (lastActiveDate === today) return;
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        const yesterdayISO = yesterday.toISOString().slice(0, 10);
        let nextStreak = 1;
        if (lastActiveDate === yesterdayISO) nextStreak = streak + 1;
        set({ lastActiveDate: today, streak: nextStreak });
      },
      incrementCardsCompleted: (n = 1) =>
        set((s) => {
          const t = todayISO();
          return {
            cardsCompleted: s.cardsCompleted + n,
            dailyCards: {
              ...s.dailyCards,
              [t]: (s.dailyCards[t] ?? 0) + n,
            },
          };
        }),
      recordTopicSession: (topic) => {
        const trimmed = topic.trim();
        if (!trimmed) return;
        const now = new Date().toISOString();
        set((s) => {
          const idx = s.topicsLearned.findIndex(
            (e) => e.topic.toLowerCase() === trimmed.toLowerCase()
          );
          if (idx === -1) {
            return {
              topicsLearned: [
                ...s.topicsLearned,
                { topic: trimmed, sessions: 1, lastAt: now },
              ],
            };
          }
          const next = [...s.topicsLearned];
          next[idx] = {
            ...next[idx],
            sessions: next[idx].sessions + 1,
            lastAt: now,
          };
          return { topicsLearned: next };
        });
      },
    }),
    {
      name: "vibelearn-app",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        streak: state.streak,
        lastActiveDate: state.lastActiveDate,
        cardsCompleted: state.cardsCompleted,
        dailyCards: state.dailyCards,
        topicsLearned: state.topicsLearned,
      }),
    }
  )
);
