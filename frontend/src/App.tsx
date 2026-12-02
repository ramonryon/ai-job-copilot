import { useState } from "react";
import { analyze, type Analysis } from "./api";
import { MatchReport } from "./components/MatchReport";
import { Chat } from "./components/Chat";
import { KnowledgeBase } from "./components/KnowledgeBase";
import { Icon } from "./components/Icons";

const navItems = [
  { href: "#analyze", label: "Analyze", icon: "analyze" },
  { href: "#report", label: "Match report", icon: "report" },
  { href: "#documents", label: "Career documents", icon: "documents" },
  { href: "#coach", label: "Interview coach", icon: "coach" },
] as const;

export default function App() {
  const [jobDescription, setJobDescription] = useState("");
  const [resume, setResume] = useState("");
  const [analysis, setAnalysis] = useState<Analysis | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError(null);
    try {
      setAnalysis(await analyze(jobDescription, resume));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="app">
      <aside className="sidebar">
        <span className="logo">
          <Icon name="logo" />
        </span>
        <nav aria-label="Sections">
          <ul>
            {navItems
              .filter((item) => analysis || item.href === "#analyze")
              .map((item) => (
                <li key={item.href}>
                  <a href={item.href} aria-label={item.label} title={item.label}>
                    <Icon name={item.icon} />
                  </a>
                </li>
              ))}
          </ul>
        </nav>
      </aside>

      <main className="main">
        <header className="topbar">
          <div>
            <h1>AI Job Copilot</h1>
            <p className="subtitle">
              Compare your resume with a job description, see your gaps, and practice the interview with an AI coach.
            </p>
          </div>
          <span className="badge">
            <Icon name="spark" /> LLM · RAG
          </span>
        </header>

        <div className="hero-grid" id="analyze">
          <section className="card assistant-card" aria-labelledby="assistant-title">
            <h2 id="assistant-title" className="card-title">
              AI Assistant
            </h2>
            <div className="orb" aria-hidden="true">
              <span className="orb-core" />
            </div>
            <p className="assistant-text">
              <strong>Analyze your match in seconds.</strong> Compare skills, gaps and the questions you are likely to
              face.
            </p>
          </section>

          <form onSubmit={handleSubmit} className="card inputs">
            <label>
              Job description
              <textarea
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
                rows={12}
                placeholder="Paste the job description here"
                required
                minLength={20}
              />
            </label>
            <label>
              Your resume
              <textarea
                value={resume}
                onChange={(e) => setResume(e.target.value)}
                rows={12}
                placeholder="Paste your resume as plain text"
                required
                minLength={20}
              />
            </label>
            <button type="submit" disabled={loading}>
              {loading ? "Analyzing…" : "Analyze match"}
            </button>
          </form>
        </div>

        {error && (
          <p role="alert" className="error">
            {error}
          </p>
        )}

        {analysis && (
          <>
            <MatchReport analysis={analysis} />
            <div className="workspace-grid">
              <KnowledgeBase />
              <Chat jobDescription={jobDescription} resume={resume} />
            </div>
          </>
        )}
      </main>
    </div>
  );
}
