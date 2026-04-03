"use client";
// app/dashboard/page.tsx
// Shows today's 4 daily blocks. Fetches or creates today's row in Supabase
// on load, then updates individual fields on checkbox toggle.

import { useEffect, useState, useCallback } from "react";
import { createClient } from "@/lib/supabase/client";
import Nav from "@/components/Nav";
import CheckboxCard from "@/components/CheckboxCard";

// The 4 daily blocks with metadata
const BLOCKS = [
  { key: "body", label: "Body", emoji: "🌿" },
  { key: "movement", label: "Movement", emoji: "⚡" },
  { key: "mind", label: "Mind", emoji: "🧠" },
  { key: "progress", label: "Progress", emoji: "🎯" },
] as const;

type BlockKey = (typeof BLOCKS)[number]["key"];

interface DailyLog {
  id: string;
  body: boolean;
  movement: boolean;
  mind: boolean;
  progress: boolean;
}

// Format today's date as YYYY-MM-DD
function todayISO() {
  return new Date().toISOString().split("T")[0];
}

// Friendly date string e.g. "Friday, April 4"
function friendlyDate() {
  return new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });
}

export default function DashboardPage() {
  const supabase = createClient();

  const [log, setLog] = useState<DailyLog | null>(null);
  const [userId, setUserId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [loaded, setLoaded] = useState(false);

  // Fetch the current user, then load or create today's log row
  const loadTodayLog = useCallback(async () => {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;
    setUserId(user.id);

    const today = todayISO();

    // Try to fetch existing row for today
    const { data: existing } = await supabase
      .from("daily_logs")
      .select("*")
      .eq("user_id", user.id)
      .eq("date", today)
      .single();

    if (existing) {
      setLog(existing as DailyLog);
    } else {
      // Create a fresh row for today
      const { data: created } = await supabase
        .from("daily_logs")
        .insert({
          user_id: user.id,
          date: today,
          body: false,
          movement: false,
          mind: false,
          progress: false,
        })
        .select()
        .single();

      if (created) setLog(created as DailyLog);
    }

    setLoaded(true);
  }, [supabase]);

  useEffect(() => {
    loadTodayLog();
  }, [loadTodayLog]);

  // Toggle one block and persist to Supabase
  async function handleToggle(key: BlockKey) {
    if (!log || !userId) return;
    setSaving(true);

    const newValue = !log[key];
    const updated = { ...log, [key]: newValue };
    setLog(updated); // Optimistic UI update

    await supabase
      .from("daily_logs")
      .update({ [key]: newValue })
      .eq("id", log.id);

    setSaving(false);
  }

  const allComplete = log
    ? log.body && log.movement && log.mind && log.progress
    : false;

  const completedCount = log
    ? [log.body, log.movement, log.mind, log.progress].filter(Boolean).length
    : 0;

  return (
    <>
      <Nav />
      <main className="max-w-lg mx-auto px-4 py-10">
        {/* Date header */}
        <div className="mb-8">
          <p className="text-stone-400 text-sm">{friendlyDate()}</p>
          <h1 className="text-2xl font-semibold text-stone-900 mt-1">
            Daily Check-in
          </h1>
        </div>

        {/* Loading state */}
        {!loaded && (
          <div className="space-y-3">
            {BLOCKS.map((b) => (
              <div
                key={b.key}
                className="h-16 rounded-2xl bg-stone-100 animate-pulse"
              />
            ))}
          </div>
        )}

        {/* Checkbox cards */}
        {loaded && log && (
          <>
            <div className="space-y-3">
              {BLOCKS.map((block) => (
                <CheckboxCard
                  key={block.key}
                  label={block.label}
                  emoji={block.emoji}
                  checked={log[block.key]}
                  onToggle={() => handleToggle(block.key)}
                  disabled={saving}
                />
              ))}
            </div>

            {/* Progress indicator */}
            <div className="mt-6">
              <div className="flex justify-between text-xs text-stone-400 mb-1.5">
                <span>{completedCount} / 4 complete</span>
                {saving && <span>Saving…</span>}
              </div>
              <div className="h-1.5 bg-stone-200 rounded-full overflow-hidden">
                <div
                  className="h-full bg-emerald-400 rounded-full transition-all duration-500"
                  style={{ width: `${(completedCount / 4) * 100}%` }}
                />
              </div>
            </div>

            {/* Day complete banner */}
            {allComplete && (
              <div className="mt-6 text-center py-5 px-4 bg-emerald-50 border border-emerald-200 rounded-2xl">
                <p className="text-2xl mb-1">🌟</p>
                <p className="font-semibold text-emerald-800">Day Complete ✓</p>
                <p className="text-emerald-600 text-sm mt-1">
                  You showed up for yourself today.
                </p>
              </div>
            )}
          </>
        )}
      </main>
    </>
  );
}
