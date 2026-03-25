"use client";

import { useState } from "react";
import ScoreBadge from "./ScoreBadge";

const LABEL_COLORS = [
  { text: "text-lab-accent", bg: "bg-lab-accent/10", border: "border-lab-accent/20" },
  { text: "text-lab-purple", bg: "bg-lab-purple/10", border: "border-lab-purple/20" },
  { text: "text-lab-amber", bg: "bg-lab-amber/10", border: "border-lab-amber/20" },
  { text: "text-pink-400", bg: "bg-pink-400/10", border: "border-pink-400/20" },
  { text: "text-sky-400", bg: "bg-sky-400/10", border: "border-sky-400/20" },
];

const FLAG_STYLES = {
  warning: "text-lab-amber bg-lab-amber/10 border border-lab-amber/20",
  info: "text-sky-400 bg-sky-400/10 border border-sky-400/20",
};

function BreakdownBar({ label, score }) {
  const pct = (score / 10) * 100;
  const color =
    score >= 8 ? "bg-lab-accent" : score >= 6 ? "bg-lab-purple" : score >= 4 ? "bg-lab-amber" : "bg-lab-red";

  return (
    <div className="flex items-center gap-2">
      <span className="text-xs text-lab-muted w-20 shrink-0 capitalize">{label}</span>
      <div className="flex-1 h-1.5 bg-lab-border rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full ${color} transition-all duration-700 ease-out`}
          style={{ width: `${pct}%` }}
        />
      </div>
      <span className="text-xs font-mono text-lab-text-dim w-6 text-right">
        {score.toFixed(0)}
      </span>
    </div>
  );
}

export default function OutputCard({ output, index, isBest, onRetry }) {
  const [expanded, setExpanded] = useState(false);
  const colors = LABEL_COLORS[index % LABEL_COLORS.length];

  if (output.error) {
    return (
      <div className="rounded-xl border border-lab-red/20 bg-lab-red/5 p-5 animate-fade-in">
        <div className="flex items-center gap-2 mb-3">
          <span className={`px-2.5 py-0.5 rounded-full text-xs font-mono font-medium ${colors.bg} ${colors.text} ${colors.border} border`}>
            {output.label}
          </span>
          <span className="text-xs text-lab-red">Error</span>
        </div>
        <p className="text-sm text-lab-red/80 font-mono">{output.error}</p>
        {onRetry && (
          <button
            onClick={() => onRetry(output.id)}
            className="mt-3 text-xs text-lab-accent hover:text-lab-accent-dim transition-colors"
          >
            ↺ Retry this prompt
          </button>
        )}
      </div>
    );
  }

  return (
    <div
      className={`
        rounded-xl border transition-all duration-300 animate-slide-up
        ${isBest
          ? "border-lab-accent/40 bg-lab-surface glow-accent best-result-border"
          : "border-lab-border bg-lab-surface hover:border-white/10"
        }
      `}
    >
      {/* Card Header */}
      <div className={`px-5 pt-4 pb-3 border-b ${isBest ? "border-lab-accent/20" : "border-lab-border"}`}>
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2 flex-wrap">
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-mono font-medium border ${colors.bg} ${colors.text} ${colors.border}`}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-current opacity-70" />
              {output.label}
            </span>

            {isBest && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-lab-accent/15 text-lab-accent border border-lab-accent/30">
                <svg width="10" height="10" viewBox="0 0 16 16" fill="currentColor">
                  <path d="M8 1l1.93 3.9L14 5.73l-3 2.92.7 4.12L8 10.77l-3.7 1.96L5 8.65 2 5.73l4.07-.83L8 1z" />
                </svg>
                Best
              </span>
            )}

            {output.latencyMs && (
              <span className="text-xs text-lab-muted font-mono">
                {(output.latencyMs / 1000).toFixed(1)}s
              </span>
            )}
          </div>

          {/* Score badge */}
          {output.scores && (
            <ScoreBadge score={output.scores.composite} size={52} label="Score" />
          )}
        </div>

        {/* Prompt preview */}
        <p className="mt-2 text-xs text-lab-muted font-mono line-clamp-2 leading-relaxed">
          {output.prompt}
        </p>
      </div>

      {/* Response body */}
      <div className="px-5 py-4">
        <p className="text-sm text-lab-text leading-relaxed whitespace-pre-wrap">
          {output.response}
        </p>
      </div>

      {/* Flags */}
      {output.flags?.length > 0 && (
        <div className="px-5 pb-3 flex flex-wrap gap-1.5">
          {output.flags.map((flag, i) => (
            <span
              key={i}
              className={`text-xs px-2 py-0.5 rounded-full font-medium ${FLAG_STYLES[flag.type] || FLAG_STYLES.info}`}
            >
              {flag.type === "warning" ? "⚠ " : "ℹ "}{flag.label}
            </span>
          ))}
        </div>
      )}

      {/* Score breakdown (expandable) */}
      {output.scores && (
        <div className={`border-t ${isBest ? "border-lab-accent/20" : "border-lab-border"}`}>
          <button
            onClick={() => setExpanded(!expanded)}
            className="w-full px-5 py-3 flex items-center justify-between text-xs text-lab-muted hover:text-lab-text transition-colors"
          >
            <span className="font-mono uppercase tracking-wider">Score breakdown</span>
            <svg
              width="14"
              height="14"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
              className={`transition-transform duration-200 ${expanded ? "rotate-180" : ""}`}
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
            </svg>
          </button>

          {expanded && (
            <div className="px-5 pb-4 space-y-2.5 animate-fade-in">
              {Object.entries(output.scores.breakdown).map(([key, val]) => (
                <BreakdownBar key={key} label={key} score={val} />
              ))}

              {output.scores.aiScore != null && (
                <div className="pt-2 border-t border-lab-border mt-2">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs text-lab-purple font-mono uppercase tracking-wider">
                      AI Evaluation
                    </span>
                    <span className="text-xs font-mono text-lab-purple">
                      {output.scores.aiScore}/10
                    </span>
                  </div>
                  {output.scores.aiReasoning && (
                    <p className="text-xs text-lab-muted italic leading-relaxed">
                      "{output.scores.aiReasoning}"
                    </p>
                  )}
                </div>
              )}

              {output.scores.ruleScore != null && (
                <div className="flex items-center justify-between pt-1">
                  <span className="text-xs text-lab-muted font-mono">Rule-based</span>
                  <span className="text-xs font-mono text-lab-text-dim">
                    {output.scores.ruleScore}/10
                  </span>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
