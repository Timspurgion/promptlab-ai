"use client";

import { PROMPT_TEMPLATES } from "../lib/templates";

export default function TemplateSelector({ onSelect }) {
  return (
    <div className="flex items-center gap-2 flex-wrap">
      <span className="text-xs text-lab-muted font-mono uppercase tracking-wider mr-1">
        Templates:
      </span>
      {PROMPT_TEMPLATES.map((t) => (
        <button
          key={t.id}
          onClick={() => onSelect(t)}
          className="
            inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg
            text-xs font-medium text-lab-text-dim
            border border-lab-border bg-lab-surface/50
            hover:border-white/15 hover:text-lab-text hover:bg-lab-surface
            transition-all duration-150
          "
        >
          <span>{t.icon}</span>
          {t.label}
        </button>
      ))}
    </div>
  );
}
