"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useShallow } from "zustand/react/shallow";

import { useAppStore } from "@/store/useAppStore";

function todayISO(): string {
  return new Date().toISOString().slice(0, 10);
}

function buildWeek(dailyCards: Record<string, number>) {
  const rows: { key: string; day: string; cards: number }[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const iso = d.toISOString().slice(0, 10);
    rows.push({
      key: iso,
      day: d.toLocaleDateString(undefined, { weekday: "short" }),
      cards: dailyCards[iso] ?? 0,
    });
  }
  return rows;
}

function StatCard({
  label,
  value,
  sub,
}: {
  label: string;
  value: string;
  sub: string;
}) {
  return (
    <div className="rounded-xl border border-white/[0.06] bg-white/[0.04] px-3 py-3">
      <p className="text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
        {label}
      </p>
      <p className="mt-1 text-2xl font-bold tabular-nums text-white">
        {value}{" "}
        <span className="text-xs font-medium text-zinc-500">{sub}</span>
      </p>
    </div>
  );
}

export function DashboardClient() {
  const [chartReady, setChartReady] = useState(false);
  useEffect(() => {
    setChartReady(true);
  }, []);

  const t = todayISO();
  const { streak, cardsCompleted, dailyCards, topicsLearned } = useAppStore(
    useShallow((s) => ({
      streak: s.streak,
      cardsCompleted: s.cardsCompleted,
      dailyCards: s.dailyCards,
      topicsLearned: s.topicsLearned,
    }))
  );

  const week = useMemo(() => buildWeek(dailyCards), [dailyCards]);
  const todayCount = dailyCards[t] ?? 0;

  const topicsSorted = useMemo(
    () =>
      [...topicsLearned].sort(
        (a, b) => b.sessions - a.sessions || b.lastAt.localeCompare(a.lastAt)
      ),
    [topicsLearned]
  );

  return (
    <div className="flex w-full flex-col gap-6">
      <header className="shrink-0">
        <h1 className="text-2xl font-bold text-gradient-neon">Dashboard</h1>
        <p className="mt-1 text-sm text-zinc-500">
          Streaks, topics, and your last 7 days of activity.
        </p>
      </header>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <StatCard label="Streak" value={String(streak)} sub="days" />
        <StatCard label="Today" value={String(todayCount)} sub="cards" />
        <StatCard label="All-time" value={String(cardsCompleted)} sub="cards" />
        <StatCard label="Topics" value={String(topicsLearned.length)} sub="explored" />
      </div>

      <section className="rounded-2xl border border-white/[0.08] bg-black/30 p-4 backdrop-blur-md">
        <h2 className="text-sm font-semibold text-zinc-200">Cards per day</h2>
        <p className="mt-0.5 text-xs text-zinc-500">Last 7 days</p>
        <div className="mt-4 h-56 w-full min-w-0">
          {chartReady ? (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={week}
                margin={{ top: 8, right: 8, left: -18, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="fillCards" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#818cf8" stopOpacity={0.45} />
                    <stop offset="100%" stopColor="#818cf8" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                <XAxis
                  dataKey="day"
                  tick={{ fill: "#71717a", fontSize: 11 }}
                  axisLine={{ stroke: "rgba(255,255,255,0.08)" }}
                  tickLine={false}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fill: "#71717a", fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    background: "rgba(15,15,18,0.95)",
                    border: "1px solid rgba(255,255,255,0.1)",
                    borderRadius: "12px",
                    fontSize: "12px",
                  }}
                  labelStyle={{ color: "#a1a1aa" }}
                  formatter={(value) => [
                    `${typeof value === "number" ? value : Number(value) || 0}`,
                    "Cards",
                  ]}
                />
                <Area
                  type="monotone"
                  dataKey="cards"
                  stroke="#a5b4fc"
                  strokeWidth={2}
                  fill="url(#fillCards)"
                />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div
              className="h-full rounded-xl bg-white/[0.04]"
              aria-hidden
            />
          )}
        </div>
      </section>

      <section className="rounded-2xl border border-white/[0.08] bg-black/30 p-4 backdrop-blur-md">
        <h2 className="text-sm font-semibold text-zinc-200">Topics learned</h2>
        <p className="mt-0.5 text-xs text-zinc-500">
          Sessions per topic (from your generated decks)
        </p>
        {topicsSorted.length === 0 ? (
          <p className="mt-4 text-sm text-zinc-500">
            Generate a few decks on the home page — topics show up here automatically.
          </p>
        ) : (
          <ul className="mt-4 space-y-2">
            {topicsSorted.map((row) => (
              <li
                key={row.topic}
                className="flex items-center justify-between gap-3 rounded-lg border border-white/[0.05] bg-white/[0.03] px-3 py-2 text-sm"
              >
                <span className="truncate text-zinc-200">{row.topic}</span>
                <span className="shrink-0 tabular-nums text-xs text-zinc-500">
                  {row.sessions} session{row.sessions === 1 ? "" : "s"}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
