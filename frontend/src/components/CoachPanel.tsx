import { useEffect, useRef, useState } from "react";
import {
  ArrowUp,
  Check,
  MessageSquare,
  ShieldCheck,
  Square,
} from "lucide-react";
import { Link } from "react-router";
import { useTraining } from "../lib/store";
import { streamChat } from "../lib/api";
import type { Message } from "../lib/types";
import { Busy, Dialog, ErrorMessage } from "./ui";
export function CoachPanel({ full = false }: { full?: boolean }) {
  const { connection, snapshot } = useTraining();
  const [messages, setMessages] = useState<Message[]>([]),
    [text, setText] = useState(""),
    [busy, setBusy] = useState(false),
    [error, setError] = useState<unknown>(null),
    [consent, setConsent] = useState(false);
  const abort = useRef<AbortController | null>(null),
    bottom = useRef<HTMLDivElement>(null);
  useEffect(() => () => abort.current?.abort(), []);
  useEffect(() => {
    if (full) bottom.current?.scrollIntoView({ block: "nearest" });
  }, [messages, full]);
  async function send(event: React.FormEvent) {
    event.preventDefault();
    if (!text.trim() || busy) return;
    const input = text.trim(),
      next = [...messages, { role: "user" as const, content: input }];
    setMessages([...next, { role: "assistant", content: "" }]);
    setText("");
    setBusy(true);
    setError(null);
    if (connection?.mode === "demo") {
      const answer = /schmerz|knie|weh/i.test(input)
        ? "Demo-Antwort: Trage Schmerzen bitte auch im Laufprotokoll ein. Der Demo-Plan setzt zukünftige Läufe dann aus. Hier wird keine medizinische Einschätzung vorgenommen."
        : /anstrengung/i.test(input)
          ? "Demo-Antwort: Ab Anstrengung 8 von 10 reduziert die Demo den noch geplanten Umfang einmal um 20 %. Das ist eine vereinfachte Beispielregel, keine medizinische Bewertung."
          : "Demo-Antwort: Unter „Plan“ siehst du deinen aktuellen Wochenumfang, die Einheiten und ihre Änderungsgründe. Im Backend-Modus antwortet hier das konfigurierte Ollama-Modell.";
      setMessages([...next, { role: "assistant", content: answer }]);
      setBusy(false);
      return;
    }
    abort.current = new AbortController();
    const timeout = setTimeout(() => abort.current?.abort(), 120000);
    try {
      await streamChat(
        connection!.id,
        next,
        (token) =>
          setMessages((current) =>
            current.map((m, i) =>
              i === current.length - 1
                ? { ...m, content: m.content + token }
                : m,
            ),
          ),
        abort.current.signal,
      );
    } catch (e) {
      setError(
        e instanceof Error && e.name === "AbortError"
          ? new Error("Antwort gestoppt.")
          : e,
      );
    } finally {
      clearTimeout(timeout);
      setBusy(false);
    }
  }
  return (
    <section
      className={`coach-panel ${full ? "full" : ""}`}
      aria-label="Coach-Chat"
    >
      <header className="coach-header">
        <span className="coach-mark">
          <MessageSquare size={19} />
        </span>
        <div className="grow">
          <h2>Dein Coach</h2>
          <p className="small muted">
            {connection?.mode === "demo"
              ? "Beispielantworten · keine KI"
              : "Ollama · Backend-Endpunkt"}
          </p>
        </div>
        <span className="status-dot" />
      </header>
      <div
        className="chat-messages"
        aria-live="polite"
        aria-relevant="additions text"
      >
        <div className="assistant-bubble">
          <p className="eyebrow">Schritt für Schritt</p>
          <p>Dein Training, verständlich erklärt.</p>
          <p className="small muted">
            {connection?.mode === "demo"
              ? "Teste den Ablauf mit Beispieldaten. Es werden keine Anfragen an ein Sprachmodell gesendet."
              : `Hallo ${snapshot?.profile.name ?? ""}! Frag mich zu deinem Training. Planänderungen löst du im Wochenplan aus.`}
          </p>
        </div>
        {!messages.length && (
          <div className="chat-starters">
            {["Warum dieser Wochenumfang?", "Was bedeutet Anstrengung 8?"].map(
              (q) => (
                <button
                  key={q}
                  className="suggestion"
                  onClick={() => setText(q)}
                >
                  {q}
                  <ArrowUp size={14} />
                </button>
              ),
            )}
          </div>
        )}
        {messages.map((m, i) => (
          <div
            key={i}
            className={m.role === "user" ? "user-bubble" : "assistant-bubble"}
          >
            {m.content ||
              (busy && i === messages.length - 1 ? (
                <Busy text="Coach denkt nach …" />
              ) : (
                "Keine Antwort empfangen."
              ))}
          </div>
        ))}
        <ErrorMessage error={error} />
        <div ref={bottom} />
      </div>
      <div className="coach-footer">
        <form onSubmit={send} className="chat-form">
          <label
            className="sr-only"
            htmlFor={full ? "chat-full" : "chat-panel"}
          >
            Nachricht an den Coach
          </label>
          <input
            id={full ? "chat-full" : "chat-panel"}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Frag deinen Coach …"
            maxLength={4000}
          />
          {busy ? (
            <button
              type="button"
              className="send-button"
              aria-label="Antwort stoppen"
              onClick={() => abort.current?.abort()}
            >
              <Square size={15} />
            </button>
          ) : (
            <button
              className="send-button"
              disabled={!text.trim()}
              aria-label="Nachricht senden"
            >
              <ArrowUp size={20} />
            </button>
          )}
        </form>
        <p className="tiny muted">
          <ShieldCheck size={13} />
          Keine zusätzliche Cloud-Anbindung.
        </p>
        <button className="text-link small" onClick={() => setConsent(true)}>
          Externe Freigabe ansehen
        </button>
      </div>
      <Dialog
        open={consent}
        title="Bevor etwas deinen Rechner verlässt"
        onClose={() => setConsent(false)}
      >
        <p>
          Zusätzliche Cloud-Anfragen sind in dieser Version nicht angebunden.
          Hier siehst du, wie die Freigabe aussehen wird.
        </p>
        <div className="consent-payload">
          <span className="eyebrow">Beispielinhalt</span>
          <p>
            „Welche allgemeinen Kriterien sind beim Kauf von Laufschuhen
            relevant?“
          </p>
        </div>
        <p className="small">
          <Check size={16} /> Ohne Namen, Profil oder Trainingshistorie.
        </p>
        <p className="alert">
          Es wird nichts gesendet. Ein externer Dienst ist nicht konfiguriert.
        </p>
        <button className="button primary" onClick={() => setConsent(false)}>
          Verstanden
        </button>
        <Link
          className="text-link"
          to="/profil"
          onClick={() => setConsent(false)}
        >
          Datenspeicherung ansehen
        </Link>
      </Dialog>
    </section>
  );
}
