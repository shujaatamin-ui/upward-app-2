"use client";
// app/mind/page.tsx
// CBT thought logging. Saves to `thoughts` table and auto-checks
// the "Mind" block in today's daily_log.

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import Nav from "@/components/Nav";

// Common cognitive distortions
const DISTORTIONS = [
  "All-or-nothing thinking",
  "Catastrophising",
  "Mind reading",
  "Fortune telling",
  "Emotional reasoning",
  "Should statements",
  "Personalisation",
  "Overgeneralisation",
  "Mental filter",
  "Discounting the positive",
  "Labelling",
  "Magnification / minimisation",
  "Other",
];

function todayISO() {
  return new Date().toISOString().split("T")[0];
}

export default function MindPage() {
  const supabase = createClient();
  const router = useRouter();

  const [form, setForm] = useState({
    situation: "",
    thought: "",
    emotion: 50,
    distortion: DISTORTIONS[0],
    balanced_thought: "",
    action: "",
  });
  const [saving, setSaving] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function update(field: string, value: string | number) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);

    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;

    const today = todayISO();

    // 1. Save the thought entry
    const { error: insertError } = await supabase.from("thoughts").insert({
      user_id: user.id,
      date: today,
      ...form,
    });

    if (insertError) {
      setError(insertError.message);
      setSaving(false);
      return;
    }

    // 2. Auto-check "Mind" on today's daily_log
    //    First check if today's log exists
    const { data: logRow } = await supabase
      .from("daily_logs")
      .select("id")
      .eq("user_id", user.id)
      .eq("date", today)
      .single();

    if (logRow) {
      // Update existing row
      await supabase
        .from("daily_logs")
        .update({ mind: true })
        .eq("id", logRow.id);
    } else {
      // Create new row with mind checked
      await supabase.from("daily_logs").insert({
        user_id: user.id,
        date: today,
        body: false,
        movement: false,
        mind: true,
        progress: false,
      });
    }

    setSaving(false);
    setSubmitted(true);
  }

  // Emotion label helper
  function emotionLabel(v: number) {
    if (v <= 20) return "Very low";
    if (v <= 40) return "Low";
    if (v <= 60) return "Moderate";
    if (v <= 80) return "High";
    return "Very high";
  }

  if (submitted) {
    return (
      <>
        <Nav />
        <main className="max-w-lg mx-auto px-4 py-16 text-center">
          <p className="text-4xl mb-4">🧠</p>
          <h2 className="text-xl font-semibold text-stone-900">
            Thought logged
          </h2>
          <p className="text-stone-500 text-sm mt-2 mb-6">
            Mind block checked for today.
          </p>
          <div className="flex gap-3 justify-center">
            <button
              onClick={() => {
                setForm({
                  situation: "",
                  thought: "",
                  emotion: 50,
                  distortion: DISTORTIONS[0],
                  balanced_thought: "",
                  action: "",
                });
                setSubmitted(false);
              }}
              className="px-4 py-2 text-sm bg-stone-100 text-stone-700 rounded-lg hover:bg-stone-200"
            >
              Log another
            </button>
            <button
              onClick={() => router.push("/dashboard")}
              className="px-4 py-2 text-sm bg-stone-800 text-white rounded-lg hover:bg-stone-700"
            >
              Back to today
            </button>
          </div>
        </main>
      </>
    );
  }

  return (
    <>
      <Nav />
      <main className="max-w-lg mx-auto px-4 py-10">
        {/* Header */}
        <div className="mb-8">
          <p className="text-stone-400 text-sm">CBT Thought Log</p>
          <h1 className="text-2xl font-semibold text-stone-900 mt-1">Mind</h1>
          <p className="text-stone-500 text-sm mt-1">
            Examine and reframe unhelpful thoughts.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {error && (
            <p className="text-sm text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
              {error}
            </p>
          )}

          {/* Situation */}
          <Field label="Situation" hint="What happened?">
            <textarea
              value={form.situation}
              onChange={(e) => update("situation", e.target.value)}
              required
              rows={2}
              placeholder="e.g. I made a mistake at work and my manager noticed."
              className={textareaClass}
            />
          </Field>

          {/* Automatic Thought */}
          <Field label="Automatic Thought" hint="What went through your mind?">
            <textarea
              value={form.thought}
              onChange={(e) => update("thought", e.target.value)}
              required
              rows={2}
              placeholder='e.g. "I am incompetent. I will get fired."'
              className={textareaClass}
            />
          </Field>

          {/* Emotion level */}
          <Field
            label="Emotion Intensity"
            hint={`${form.emotion}% — ${emotionLabel(form.emotion)}`}
          >
            <input
              type="range"
              min={0}
              max={100}
              value={form.emotion}
              onChange={(e) => update("emotion", parseInt(e.target.value))}
              className="w-full accent-emerald-500"
            />
            <div className="flex justify-between text-xs text-stone-400 mt-1">
              <span>None</span>
              <span>Overwhelming</span>
            </div>
          </Field>

          {/* Distortion */}
          <Field
            label="Cognitive Distortion"
            hint="Which thinking trap applies?"
          >
            <select
              value={form.distortion}
              onChange={(e) => update("distortion", e.target.value)}
              className={inputClass}
            >
              {DISTORTIONS.map((d) => (
                <option key={d}>{d}</option>
              ))}
            </select>
          </Field>

          {/* Balanced thought */}
          <Field
            label="Balanced Thought"
            hint="What is a more realistic perspective?"
          >
            <textarea
              value={form.balanced_thought}
              onChange={(e) => update("balanced_thought", e.target.value)}
              required
              rows={2}
              placeholder='e.g. "Everyone makes mistakes. I can learn from this."'
              className={textareaClass}
            />
          </Field>

          {/* Action */}
          <Field label="Action" hint="What can you do now?">
            <input
              type="text"
              value={form.action}
              onChange={(e) => update("action", e.target.value)}
              placeholder="e.g. Apologise and correct the report."
              className={inputClass}
            />
          </Field>

          <button
            type="submit"
            disabled={saving}
            className="w-full bg-stone-800 text-white rounded-xl py-3 text-sm font-medium hover:bg-stone-700 disabled:opacity-50 mt-2"
          >
            {saving ? "Saving…" : "Save thought"}
          </button>
        </form>
      </main>
    </>
  );
}

// ── Small helper components ────────────────────────────────────────────────

function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <div className="flex justify-between mb-1.5">
        <label className="text-sm font-medium text-stone-700">{label}</label>
        {hint && <span className="text-xs text-stone-400">{hint}</span>}
      </div>
      {children}
    </div>
  );
}

const inputClass =
  "w-full border border-stone-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-stone-400 bg-white placeholder:text-stone-400";

const textareaClass =
  "w-full border border-stone-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-stone-400 bg-white placeholder:text-stone-400 resize-none";
