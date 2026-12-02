import { useI18n } from "../i18n";

/** Semicircle gauge for the match score (0–100). */
export function ScoreGauge({ score }: { score: number }) {
  const { t } = useI18n();
  const value = Math.max(0, Math.min(100, Math.round(score)));
  const radius = 80;
  const arc = Math.PI * radius;
  const filled = (value / 100) * arc;

  return (
    <svg
      className="gauge"
      viewBox="0 0 200 116"
      role="img"
      aria-label={t.gaugeLabel(value)}
    >
      <defs>
        <linearGradient id="gauge-gradient" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#7c3aed" />
          <stop offset="100%" stopColor="#38bdf8" />
        </linearGradient>
      </defs>
      <path className="gauge-track" d="M20 100 A80 80 0 0 1 180 100" />
      <path
        className="gauge-fill"
        d="M20 100 A80 80 0 0 1 180 100"
        stroke="url(#gauge-gradient)"
        strokeDasharray={`${filled} ${arc}`}
      />
    </svg>
  );
}
