"use client";
// app/history/page.tsx
// Shows the past 30 days of daily_logs, sorted newest → oldest.
// Calculates a consecutive-day streak of full completions.

import { useEffect, useState, useCallback } from "react";
import { createClient } from "@/lib/supabase/client";
import Nav from "@/components/Nav";

interface DailyLog {
  id: string;
  date: string;
  body: boolean;
  movement: boolean;
  mind: boolean;
  progress: boolean;
}

// Check if a log row counts as a full day
function isWin(log: DailyLog) {
  return log.body && log.movement && log.mind && log.progress;
}

// Count which blocks were completed
function completedBlocks(log: DailyLog): string[] {
  const blocks = [];
  if (log.body) blocks.push("Body");
  if (log.movement) blocks.push("Movement");
  if (log.mind) blocks.push("Mind");
  if (log.progress) blocks.push("Progress");
  return blocks;
}

// Format YYYY-MM-DD → "Mon Apr 7"
function formatDate(dateStr: string) {
  // Parse as local date to avoid UTC offset issues
  const [y, m, d] = dateStr.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
}

// Calculate streak: consecutive full days ending at the most recent
function calcStreak(logs: DailyLog[]): number {
  // logs sorted newest → oldest
  const sortedDates = [...logs]
    .sort((a, b) => (a.date > b.date ? -1 : 1))
    .filter(isWin)
    .map((l) => l.date);

  if (sortedDates.length === 0) return 0;

  // Check if the streak includes today or yesterday
  const today = new Date().toISOString().split("T")[0];
  const yesterday = new Date(Date.now() - 86400000).toISOString().split("T")[0];

  if (sortedDates[0] !== today && sortedDates[0] !== yesterday) return 0;

  let streak = 1;
  for (let i = 1; i < sortedDates.length; i++) {
    const prev = new Date(sortedDates[i - 1]);
    const curr = new Date(sortedDates[i]);
    const diff = (prev.getTime() - curr.getTime()) / 86400000;
    if (diff === 1) {
      streak++;
    } else {
      break;
    }
  }
  return streak;
}

export default function HistoryPage() {
  const supabase = createClient();
  const [logs, setLogs] = useState<DailyLog[]>([]);
  const [loaded, setLoaded] = useState(false);

  const loadHistory = useCallback(async () => {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;

    // Get last 30 days
    const thirtyDaysAgo = new Date(Date.now() - 30 * 86400000)
      .toISOString()
      .split("T")[0];

    const { data } = await supabase
      .from("daily_logs")
      .select("*")
      .eq("user_id", user.id)
      .gte("date", thirtyDaysAgo)
      .order("date", { ascending: false });

    setLogs((data as DailyLog[]) ?? []);
    setLoaded(true);
  }, [supabase]);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  const streak = calcStreak(logs);
  const winCount = logs.filter(isWin).length;

  return (
    <>
      <Nav />
      <main className="max-w-lg mx-auto px-4 py-10">
        {/* Header */}
        <div className="mb-6">
          <p className="text-stone-400 text-sm">Last 30 days</p>
          <h1 className="text-2xl font-semibold text-stone-900 mt-1">
            History
          </h1>
        </div>

        {/* Stats row */}
        {loaded && (
          <div className="grid grid-cols-2 gap-3 mb-8">
            <StatCard
              label="Current streak"
              value={`${streak} day${streak !== 1 ? "s" : ""} 🔥`}
            />
            <StatCard
              label="Full days (30d)"
              value={`${winCount} / ${logs.length}`}
            />
          </div>
        )}

        {/* Log list */}
        {!loaded && (
          <div className="space-y-3">
            {Array.from({ length: 7 }).map((_, i) => (
              <div
                key={i}
                className="h-20 rounded-2xl bg-stone-100 animate-pulse"
              />
            ))}
          </div>
        )}

        {loaded && logs.length === 0 && (
          <p className="text-stone-400 text-sm text-center py-12">
            No entries yet — complete your first day on the dashboard.
          </p>
        )}

        {loaded && logs.length > 0 && (
          <div className="space-y-3">
            {logs.map((log) => {
              const win = isWin(log);
              const blocks = completedBlocks(log);

              return (
                <div
                  key={log.id}
                  className={`rounded-2xl border px-5 py-4 ${
                    win
                      ? "bg-emerald-50 border-emerald-200"
                      : "bg-white border-stone-200"
                  }`}
                >
                  {/* Date + status badge */}
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-stone-700">
                      {formatDate(log.date)}
                    </span>
                    <span
                      className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
                        win
                          ? "bg-emerald-100 text-emerald-700"
                          : "bg-stone-100 text-stone-500"
                      }`}
                    >
                      {win ? "WIN ✓" : "PARTIAL"}
                    </span>
                  </div>

                  {/* Block pills */}
                  <div className="flex flex-wrap gap-1.5">
                    {(["Body", "Movement", "Mind", "Progress"] as const).map(
                      (b) => {
                        const done = blocks.includes(b);
                        return (
                          <span
                            key={b}
                            className={`text-xs px-2.5 py-1 rounded-full border ${
                              done
                                ? "bg-emerald-100 border-emerald-200 text-emerald-700"
                                : "bg-stone-50 border-stone-200 text-stone-400"
                            }`}
                          >
                            {b}
                          </span>
                        );
                      }
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </>
  );
}

// Small stat display card
function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-white border border-stone-200 rounded-2xl px-4 py-4">
      <p className="text-xs text-stone-400 mb-1">{label}</p>
      <p className="text-base font-semibold text-stone-800">{value}</p>
    </div>
  );
}
