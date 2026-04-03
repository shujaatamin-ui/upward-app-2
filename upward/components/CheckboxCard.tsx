// components/CheckboxCard.tsx
// A single daily block card (Body, Movement, Mind, Progress).
// Calls onToggle when clicked so the parent can persist to Supabase.

interface CheckboxCardProps {
  label: string;
  emoji: string;
  checked: boolean;
  onToggle: () => void;
  disabled?: boolean;
}

export default function CheckboxCard({
  label,
  emoji,
  checked,
  onToggle,
  disabled = false,
}: CheckboxCardProps) {
  return (
    <button
      onClick={onToggle}
      disabled={disabled}
      className={`
        w-full flex items-center gap-4 px-5 py-4 rounded-2xl border text-left
        transition-all duration-150
        ${
          checked
            ? "bg-emerald-50 border-emerald-200 text-emerald-800"
            : "bg-white border-stone-200 text-stone-700 hover:border-stone-300 hover:bg-stone-50"
        }
        ${disabled ? "opacity-60 cursor-not-allowed" : "cursor-pointer"}
      `}
      aria-pressed={checked}
    >
      {/* Checkbox circle */}
      <span
        className={`
          flex-shrink-0 w-6 h-6 rounded-full border-2 flex items-center justify-center text-xs
          ${
            checked
              ? "bg-emerald-500 border-emerald-500 text-white"
              : "border-stone-300"
          }
        `}
      >
        {checked && "✓"}
      </span>

      {/* Emoji + label */}
      <span className="flex items-center gap-2">
        <span className="text-lg">{emoji}</span>
        <span className="font-medium text-sm">{label}</span>
      </span>
    </button>
  );
}
