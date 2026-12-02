import { useRef, useState } from "react";
import { analyze, extractResume, type Analysis } from "./api";
import { MatchReport } from "./components/MatchReport";
import { Chat } from "./components/Chat";
import { KnowledgeBase } from "./components/KnowledgeBase";
import { Icon } from "./components/Icons";
import { LanguageSwitch } from "./components/LanguageSwitch";
import { useI18n } from "./i18n";

export default function App() {
  const { lang, t } = useI18n();
  const [jobDescription, setJobDescription] = useState("");
  const [resume, setResume] = useState("");
  const [analysis, setAnalysis] = useState<Analysis | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [reading, setReading] = useState(false);
  const [resumeNote, setResumeNote] = useState<{ text: string; isError: boolean } | null>(null);
  const resumeFileRef = useRef<HTMLInputElement>(null);

  const navItems = [
    { href: "#analyze", label: t.navAnalyze, icon: "analyze" },
    { href: "#report", label: t.navReport, icon: "report" },
    { href: "#documents", label: t.navDocuments, icon: "documents" },
    { href: "#coach", label: t.navCoach, icon: "coach" },
  ] as const;

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError(null);
    try {
      setAnalysis(await analyze(jobDescription, resume, lang));
    } catch (err) {
      setError(err instanceof Error ? err.message : t.somethingWrong);
    } finally {
      setLoading(false);
    }
  }

  async function handleResumeFile(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    setReading(true);
    setResumeNote(null);
    try {
      const { text, truncated } = await extractResume(file, lang);
      setResume(text);
      setResumeNote({ text: truncated ? t.resumeTruncated : t.resumeLoaded(file.name), isError: false });
    } catch (err) {
      setResumeNote({ text: err instanceof Error ? err.message : t.resumeReadFailed, isError: true });
    } finally {
      setReading(false);
      if (resumeFileRef.current) resumeFileRef.current.value = "";
    }
  }

  return (
    <div className="app">
      <aside className="sidebar">
        <span className="logo">
          <Icon name="logo" />
        </span>
        <nav aria-label={t.navSections}>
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
            <p className="subtitle">{t.subtitle}</p>
          </div>
          <div className="topbar-actions">
            <LanguageSwitch />
            <span className="badge">
              <Icon name="spark" /> LLM · RAG
            </span>
          </div>
        </header>

        <div className="hero-grid" id="analyze">
          <section className="card assistant-card" aria-labelledby="assistant-title">
            <h2 id="assistant-title" className="card-title">
              {t.assistantTitle}
            </h2>
            <div className="orb" aria-hidden="true">
              <span className="orb-core" />
            </div>
            <p className="assistant-text">
              <strong>{t.assistantLead}</strong> {t.assistantText}
            </p>
          </section>

          <form onSubmit={handleSubmit} className="card inputs">
            <div className="field">
              <div className="field-header">
                <label htmlFor="job-input">{t.jobLabel}</label>
              </div>
              <textarea
                id="job-input"
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
                rows={12}
                placeholder={t.jobPlaceholder}
                required
                minLength={20}
              />
            </div>
            <div className="field">
              <div className="field-header">
                <label htmlFor="resume-input">{t.resumeLabel}</label>
                <label className="upload-chip">
                  <Icon name="upload" />
                  {reading ? t.readingResume : t.uploadResume}
                  <input
                    ref={resumeFileRef}
                    type="file"
                    accept=".pdf,.md,.txt"
                    onChange={handleResumeFile}
                    disabled={reading}
                    className="visually-hidden"
                  />
                </label>
              </div>
              <textarea
                id="resume-input"
                value={resume}
                onChange={(e) => setResume(e.target.value)}
                rows={12}
                placeholder={t.resumePlaceholder}
                required
                minLength={20}
              />
              {resumeNote && (
                <p className={resumeNote.isError ? "field-note field-note-error" : "field-note"} role="status">
                  {resumeNote.text}
                </p>
              )}
            </div>
            <button type="submit" disabled={loading || reading}>
              {loading ? t.analyzing : t.analyze}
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
