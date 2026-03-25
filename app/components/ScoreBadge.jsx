"use client";

/**
 * ScoreBadge — Circular SVG ring showing a numeric score.
 * Animates the ring fill on mount.
 */
export default function ScoreBadge({ score, size = 64, label = "Score" }) {
  if (score == null) return null;

  const radius = 26;
  const circumference = 2 * Math.PI * radius;
  const progress = Math.min(score / 10, 1);
  const dashOffset = circumference * (1 - progress);

  const getColor = (s) => {
    if (s >= 8) return "#6ee7b7";   // green
    if (s >= 6) return "#a78bfa";   // purple
    if (s >= 4) return "#fbbf24";   // amber
    return "#f87171";               // red
  };

  const color = getColor(score);

  return (
    <div className="flex flex-col items-center gap-1">
      <div className="relative" style={{ width: size, height: size }}>
        <svg
          width={size}
          height={size}
          viewBox="0 0 64 64"
          className="score-ring"
          style={{ transform: "rotate(-90deg)" }}
        >
          {/* Track */}
          <circle
            cx="32"
            cy="32"
            r={radius}
            fill="none"
            stroke="#1e1e2e"
            strokeWidth="5"
          />
          {/* Animated fill */}
          <circle
            cx="32"
            cy="32"
            r={radius}
            fill="none"
            stroke={color}
            strokeWidth="5"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={dashOffset}
            style={{
              transition: "stroke-dashoffset 1s ease-out, stroke 0.3s ease",
              filter: `drop-shadow(0 0 4px ${color}80)`,
            }}
          />
        </svg>
        {/* Score text centered */}
        <div
          className="absolute inset-0 flex items-center justify-center"
          style={{ color }}
        >
          <span className="font-display font-bold text-sm leading-none">
            {score.toFixed(1)}
          </span>
        </div>
      </div>
      <span className="text-xs text-lab-muted font-mono uppercase tracking-wider">
        {label}
      </span>
    </div>
  );
}
