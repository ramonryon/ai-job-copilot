import type { Analysis } from "../api";
import { ScoreGauge } from "./ScoreGauge";

function Section({ title, items, tone }: { title: string; items: string[]; tone: string }) {
  if (items.length === 0) return null;
  return (
    <section className={`card report-section report-section-${tone}`}>
      <h3>{title}</h3>
      <ul>
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </section>
  );
}

export function MatchReport({ analysis }: { analysis: Analysis }) {
  const level = analysis.match_score >= 70 ? "high" : analysis.match_score >= 40 ? "medium" : "low";

  return (
    <article className="report" id="report" aria-labelledby="report-title">
      <h2 id="report-title" className="section-title">
        Match report
      </h2>
      <div className="report-top">
        <div className="card score-card">
          <p className="card-label">Match score</p>
          <div className="score-gauge">
            <ScoreGauge score={analysis.match_score} />
            <p className={`score score-${level}`}>
              <span className="score-value">{analysis.match_score}%</span> match
            </p>
          </div>
        </div>
        <div className="card summary-card">
          <p className="card-label">Summary</p>
          <p className="summary-text">{analysis.summary}</p>
        </div>
      </div>
      <div className="report-grid">
        <Section title="Strengths" items={analysis.strengths} tone="good" />
        <Section title="Gaps" items={analysis.gaps} tone="bad" />
        <Section title="Suggested resume bullets" items={analysis.suggested_bullets} tone="accent" />
        <Section title="Likely interview questions" items={analysis.interview_questions} tone="info" />
      </div>
    </article>
  );
}
