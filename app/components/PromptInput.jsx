"use client";

import { useState } from "react";

const LABEL_COLORS = [
  "text-lab-accent border-lab-accent/30 bg-lab-accent/5",
  "text-lab-purple border-lab-purple/30 bg-lab-purple/5",
  "text-lab-amber border-lab-amber/30 bg-lab-amber/5",
  "text-pink-400 border-pink-400/30 bg-pink-400/5",
  "text-sky-400 border-sky-400/30 bg-sky-400/5",
];

/**
 * PromptInput — A single editable prompt variation card.
 */
export default function PromptInput({
  variation,
  index,
  onUpdate,
  onRemove,
  canRemove,
}) {
  const [focused, setFocused] = useState(false);
  const colorClass = LABEL_COLORS[index % LABEL_COLORS.length];
  const wordCount = variation.prompt.trim()
    ? variation.prompt.trim().split(/\s+/).length
    : 0;

  return (
    <div
      className={`
        relative rounded-xl border transition-all duration-200
        ${
          focused
            ? "border-white/10 bg-lab-surface shadow-lg shadow-black/30"
            : "border-lab-border bg-lab-surface/60 hover:border-white/8"
        }
      `}
    >
      {/* Header */}
      <div className="flex items-center justify-between px-4 pt-3 pb-2">
        <div className="flex items-center gap-2">
          <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-mono font-medium border ${colorClass}`}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-current opacity-70" />
            {variation.label}
          </span>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-xs text-lab-muted font-mono">
            {wordCount} {wordCount === 1 ? "word" : "words"}
          </span>
          {canRemove && (
            <button
              onClick={onRemove}
              className="text-lab-muted hover:text-lab-red transition-colors p-1 rounded"
              aria-label="Remove variation"
            >
              <svg
                width="14"
                height="14"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          )}
        </div>
      </div>

      {/* Textarea */}
      <textarea
        value={variation.prompt}
        onChange={(e) => onUpdate({ ...variation, prompt: e.target.value })}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        placeholder={`Enter prompt variation ${variation.label}…`}
        rows={5}
        className="
          w-full px-4 pb-4 bg-transparent text-lab-text text-sm
          font-mono placeholder:text-lab-muted/50 leading-relaxed
          transition-colors duration-150
        "
      />

      {/* Focus indicator line */}
      <div
        className={`
          absolute bottom-0 left-4 right-4 h-px rounded-full transition-all duration-300
          ${focused ? "bg-gradient-to-r from-lab-accent/50 to-lab-purple/50 opacity-100" : "opacity-0"}
        `}
      />
    </div>
  );
}
