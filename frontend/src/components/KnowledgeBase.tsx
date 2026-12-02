import { useEffect, useRef, useState } from "react";
import { clearDocuments, listDocuments, uploadDocument, type StoredDocument } from "../api";
import { useI18n } from "../i18n";

export function KnowledgeBase() {
  const { lang, t } = useI18n();
  const [documents, setDocuments] = useState<StoredDocument[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    listDocuments(lang)
      .then(setDocuments)
      .catch(() => setDocuments([]));
    // Load once on mount; the language only changes the error text.
  }, []);

  async function handleFile(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    setBusy(true);
    setError(null);
    try {
      await uploadDocument(file, lang);
      setDocuments(await listDocuments(lang));
    } catch (err) {
      setError(err instanceof Error ? err.message : t.uploadFailed);
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  async function handleClear() {
    setBusy(true);
    setError(null);
    try {
      await clearDocuments(lang);
      setDocuments([]);
    } catch (err) {
      setError(err instanceof Error ? err.message : t.removeFailed);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="card knowledge" id="documents" aria-labelledby="knowledge-title">
      <h2 id="knowledge-title" className="card-title">
        {t.docsTitle}
      </h2>
      <p className="hint">{t.docsHint}</p>
      <div className="knowledge-actions">
        <label className="file-button">
          {busy ? t.uploading : t.uploadDocument}
          <input
            ref={inputRef}
            type="file"
            accept=".pdf,.md,.txt"
            onChange={handleFile}
            disabled={busy}
            className="visually-hidden"
          />
        </label>
        {documents.length > 0 && (
          <button type="button" className="secondary" onClick={handleClear} disabled={busy}>
            {t.removeAll}
          </button>
        )}
      </div>
      {error && (
        <p role="alert" className="error">
          {error}
        </p>
      )}
      {documents.length > 0 && (
        <ul className="documents">
          {documents.map((doc) => (
            <li key={doc.source}>
              {doc.source} <span className="muted">· {doc.chunks} {t.excerpts}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
