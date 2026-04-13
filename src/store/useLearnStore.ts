import { create } from "zustand";

import { useAppStore } from "@/store/useAppStore";
import { toGeneratedCard } from "@/lib/quiz/normalize-quiz-card";
import type { ValidatedGeneratedCard } from "@/lib/validations/generate-cards";
import type { GeneratedCard } from "@/types";

function withStableIds(cards: ValidatedGeneratedCard[]): GeneratedCard[] {
  return cards.map((c) =>
    toGeneratedCard(
      c,
      typeof crypto !== "undefined" && crypto.randomUUID
        ? crypto.randomUUID()
        : `card-${Date.now()}-${Math.random().toString(36).slice(2)}`
    )
  );
}

type ApiErrorBody = { error?: string };

type LearnState = {
  cards: GeneratedCard[];
  lastTopic: string | null;
  lastLevel: "beginner" | "intermediate" | null;
  demoMode: boolean;
  loading: boolean;
  error: string | null;
  fetchCards: (topic: string, level: "beginner" | "intermediate") => Promise<void>;
  clearCards: () => void;
  clearError: () => void;
};

export const useLearnStore = create<LearnState>((set) => ({
  cards: [],
  lastTopic: null,
  lastLevel: null,
  demoMode: false,
  loading: false,
  error: null,

  clearError: () => set({ error: null }),

  clearCards: () =>
    set({
      cards: [],
      lastTopic: null,
      lastLevel: null,
      demoMode: false,
      error: null,
    }),

  fetchCards: async (topic, level) => {
    const trimmed = topic.trim();
    if (!trimmed) {
      set({ error: "Enter a topic to generate cards." });
      return;
    }

    set({ loading: true, error: null });

    try {
      const res = await fetch("/api/generate-cards", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic: trimmed, level }),
      });

      const data = (await res.json()) as ValidatedGeneratedCard[] | ApiErrorBody;

      if (!res.ok) {
        const msg =
          typeof data === "object" && data && "error" in data && data.error
            ? String(data.error)
            : `Request failed (${res.status})`;
        throw new Error(msg);
      }

      if (!Array.isArray(data)) {
        throw new Error("Unexpected response from server.");
      }

      const demo = res.headers.get("X-VibeLearn-Source") === "demo";

      useAppStore.getState().recordTopicSession(trimmed);

      set({
        cards: withStableIds(data),
        lastTopic: trimmed,
        lastLevel: level,
        demoMode: demo,
        loading: false,
        error: null,
      });
    } catch (e) {
      set({
        loading: false,
        error: e instanceof Error ? e.message : "Something went wrong",
      });
    }
  },
}));
