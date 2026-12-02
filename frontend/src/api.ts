export type Analysis = {
  match_score: number;
  summary: string;
  strengths: string[];
  gaps: string[];
  suggested_bullets: string[];
  interview_questions: string[];
};

/** A document excerpt the coach used to answer (retrieved by RAG). */
export type Source = { source: string; chunk: number; preview: string };

export type ChatMessage = { role: "user" | "assistant"; content: string; sources?: Source[] };

export type StoredDocument = { source: string; chunks: number };

const SESSION_KEY = "ai-job-copilot-session";
let fallbackId: string | undefined;

/** Random id per browser: scopes uploaded documents to this visitor. */
export function getSessionId(): string {
  try {
    const saved = localStorage.getItem(SESSION_KEY);
    if (saved) return saved;
    const id = crypto.randomUUID();
    localStorage.setItem(SESSION_KEY, id);
    return id;
  } catch {
    // Storage blocked (private mode): fall back to an id for this page load only.
    return (fallbackId ??= crypto.randomUUID());
  }
}

const sessionHeaders = () => ({ "X-Session-Id": getSessionId() });

type ValidationIssue = { loc?: (string | number)[]; type?: string };

export type Lang = "en" | "pt";

const errorText = {
  en: {
    resume: "resume",
    job: "job description",
    tooLong: (field: string) => `The ${field} is too long (max. 20,000 characters).`,
    tooShort: (field: string) => `The ${field} is too short (min. 20 characters).`,
    check: (field: string) => `Please check the ${field}.`,
    server: (status: number) => `The server is unavailable right now (HTTP ${status}). Please try again in a moment.`,
    checkTexts: "Please check both texts (min. 20 characters).",
    chatUnavailable: "Chat is unavailable right now.",
    loadDocs: "Could not load your documents.",
    upload: "Upload failed.",
    remove: "Could not remove your documents.",
    readResume: "Could not read this file.",
  },
  pt: {
    resume: "currículo",
    job: "descrição da vaga",
    tooLong: (field: string) => `O campo ${field} é longo demais (máx. 20.000 caracteres).`,
    tooShort: (field: string) => `O campo ${field} é curto demais (mín. 20 caracteres).`,
    check: (field: string) => `Confira o campo ${field}.`,
    server: (status: number) => `O servidor está indisponível no momento (HTTP ${status}). Tente de novo em instantes.`,
    checkTexts: "Confira os dois textos (mín. 20 caracteres).",
    chatUnavailable: "O chat está indisponível no momento.",
    loadDocs: "Não foi possível carregar seus documentos.",
    upload: "Falha no envio.",
    remove: "Não foi possível remover seus documentos.",
    readResume: "Não foi possível ler este arquivo.",
  },
};

/** Turns an error response into a message the user can act on. Exported for tests. */
export async function errorDetail(res: Response, fallback: string, lang: Lang = "en"): Promise<string> {
  const text = errorText[lang];
  const body = await res.json().catch(() => null);

  if (typeof body?.detail === "string") return body.detail;

  // FastAPI validation errors: say which field and why.
  if (res.status === 422 && Array.isArray(body?.detail)) {
    const issue = body.detail[0] as ValidationIssue;
    const field = issue.loc?.includes("resume") ? text.resume : text.job;
    if (issue.type === "string_too_long") return text.tooLong(field);
    if (issue.type === "string_too_short") return text.tooShort(field);
    return text.check(field);
  }

  // Gateway or server errors usually mean the API is down or restarting.
  if (res.status >= 500) return text.server(res.status);

  return fallback;
}

export async function analyze(jobDescription: string, resume: string, lang: Lang = "en"): Promise<Analysis> {
  const res = await fetch("/api/analyze", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ job_description: jobDescription, resume, language: lang }),
  });
  if (!res.ok) throw new Error(await errorDetail(res, errorText[lang].checkTexts, lang));
  return res.json();
}

/** Reads a resume file on the server and returns its text. The file is not stored. */
export async function extractResume(file: File, lang: Lang = "en"): Promise<{ text: string; truncated: boolean }> {
  const form = new FormData();
  form.append("file", file);
  const res = await fetch("/api/resume/extract", { method: "POST", body: form });
  if (!res.ok) throw new Error(await errorDetail(res, errorText[lang].readResume, lang));
  return res.json();
}

export async function listDocuments(lang: Lang = "en"): Promise<StoredDocument[]> {
  const res = await fetch("/api/documents", { headers: sessionHeaders() });
  if (!res.ok) throw new Error(await errorDetail(res, errorText[lang].loadDocs, lang));
  return res.json();
}

export async function uploadDocument(file: File, lang: Lang = "en"): Promise<StoredDocument> {
  const form = new FormData();
  form.append("file", file);
  const res = await fetch("/api/documents", { method: "POST", headers: sessionHeaders(), body: form });
  if (!res.ok) throw new Error(await errorDetail(res, errorText[lang].upload, lang));
  const body = (await res.json()) as { source: string; chunks: number };
  return body;
}

export async function clearDocuments(lang: Lang = "en"): Promise<void> {
  const res = await fetch("/api/documents", { method: "DELETE", headers: sessionHeaders() });
  if (!res.ok) throw new Error(await errorDetail(res, errorText[lang].remove, lang));
}

type ParsedChunk = { tokens: string[]; done: boolean; error?: string; sources?: Source[] };

/** Parses one Server-Sent Events chunk. Exported for tests. */
export function parseSseChunk(chunk: string): ParsedChunk {
  const result: ParsedChunk = { tokens: [], done: false };
  for (const line of chunk.split("\n")) {
    if (!line.startsWith("data: ")) continue;
    const data = line.slice(6);
    if (data === "[DONE]") {
      result.done = true;
      continue;
    }
    const parsed = JSON.parse(data) as { token?: string; error?: string; sources?: Source[] };
    if (parsed.token) result.tokens.push(parsed.token);
    if (parsed.error) result.error = parsed.error;
    if (parsed.sources) result.sources = parsed.sources;
  }
  return result;
}

export async function streamChat(
  jobDescription: string,
  resume: string,
  messages: ChatMessage[],
  onToken: (token: string) => void,
  onSources?: (sources: Source[]) => void,
  lang: Lang = "en",
): Promise<void> {
  const res = await fetch("/api/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json", ...sessionHeaders() },
    body: JSON.stringify({
      job_description: jobDescription,
      resume,
      messages: messages.map(({ role, content }) => ({ role, content })),
      language: lang,
    }),
  });
  if (!res.ok || !res.body) throw new Error(errorText[lang].chatUnavailable);

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    // Events are separated by a blank line; keep any partial event in the buffer.
    const events = buffer.split("\n\n");
    buffer = events.pop() ?? "";
    for (const event of events) {
      const parsed = parseSseChunk(event);
      if (parsed.sources) onSources?.(parsed.sources);
      parsed.tokens.forEach(onToken);
      if (parsed.error) throw new Error(parsed.error);
      if (parsed.done) return;
    }
  }
}
