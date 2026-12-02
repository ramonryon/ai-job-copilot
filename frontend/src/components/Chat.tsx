import { useState } from "react";
import { streamChat, type ChatMessage, type Source } from "../api";
import { SourceChips } from "./SourceChips";
import { useI18n } from "../i18n";

type Props = { jobDescription: string; resume: string };

export function Chat({ jobDescription, resume }: Props) {
  const { lang, t } = useI18n();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [streaming, setStreaming] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function updateLastMessage(change: (last: ChatMessage) => ChatMessage) {
    setMessages((current) => {
      const next = [...current];
      next[next.length - 1] = change(next[next.length - 1]);
      return next;
    });
  }

  async function send(event: React.FormEvent) {
    event.preventDefault();
    const text = input.trim();
    if (!text || streaming) return;

    const history: ChatMessage[] = [...messages, { role: "user", content: text }];
    setMessages([...history, { role: "assistant", content: "", sources: [] }]);
    setInput("");
    setStreaming(true);
    setError(null);

    try {
      await streamChat(
        jobDescription,
        resume,
        history,
        (token) => updateLastMessage((last) => ({ ...last, content: last.content + token })),
        (sources: Source[]) => updateLastMessage((last) => ({ ...last, sources })),
        lang,
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : t.chatFailed);
    } finally {
      setStreaming(false);
    }
  }

  return (
    <section className="card chat" id="coach" aria-labelledby="chat-title">
      <h2 id="chat-title" className="card-title">
        {t.coachTitle}
      </h2>
      <ol className="messages" aria-live="polite">
        {messages.map((m, i) => (
          <li key={i} className={`message message-${m.role}`}>
            <span className="visually-hidden">{m.role === "user" ? t.you : t.coach}</span>
            {m.content || "…"}
            {m.role === "assistant" && <SourceChips sources={m.sources} />}
          </li>
        ))}
      </ol>
      {error && (
        <p role="alert" className="error">
          {error}
        </p>
      )}
      <form onSubmit={send} className="chat-form">
        <label htmlFor="chat-input" className="visually-hidden">
          {t.yourMessage}
        </label>
        <input
          id="chat-input"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={t.chatPlaceholder}
          maxLength={4000}
        />
        <button type="submit" disabled={streaming || !input.trim()}>
          {streaming ? t.thinking : t.send}
        </button>
      </form>
    </section>
  );
}
