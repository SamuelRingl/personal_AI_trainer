import type {
  Message,
  Plan,
  Profile,
  Run,
  SessionInput,
  Snapshot,
} from "./types";
import { parseSSE } from "./training";
export async function request<T>(
  path: string,
  userId: number | null,
  method = "GET",
  body?: unknown,
): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 40000);
  try {
    const response = await fetch(`/api${path}`, {
      method,
      headers: {
        "Content-Type": "application/json",
        ...(userId !== null ? { "X-User-Id": String(userId) } : {}),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: controller.signal,
    });
    if (!response.ok) {
      const data = await response.json().catch(() => ({}));
      throw new Error(
        typeof data.detail === "string"
          ? data.detail
          : `Anfrage fehlgeschlagen (${response.status}). Bitte Eingaben und Backend prüfen.`,
      );
    }
    return await response.json();
  } catch (error) {
    if (error instanceof Error && error.name === "AbortError")
      throw new Error(
        "Das Backend antwortet nicht rechtzeitig. Gespeicherte Einträge können nach dem Neuladen geprüft werden.",
      );
    throw error;
  } finally {
    clearTimeout(timer);
  }
}
export async function loadSnapshot(id: number): Promise<Snapshot> {
  const [profile, runs, plan] = await Promise.all([
    request<Profile>("/me/profile", id),
    request<Run[]>("/me/sessions", id),
    request<Plan | null>("/me/plans/current", id),
  ]);
  return { profile, runs, plan };
}
export const saveRun = (id: number, run: SessionInput) =>
  request<Run>("/me/sessions", id, "POST", run);
export async function streamChat(
  id: number,
  messages: Message[],
  onToken: (token: string) => void,
  signal: AbortSignal,
) {
  const response = await fetch("/api/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-User-Id": String(id) },
    body: JSON.stringify({ messages }),
    signal,
  });
  if (!response.ok || !response.body)
    throw new Error("Coach nicht erreichbar. Bitte Backend und Ollama prüfen.");
  const reader = response.body.getReader(),
    decoder = new TextDecoder();
  let buffer = "",
    doneEvent = false;
  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      const parsed = parseSSE(buffer);
      buffer = parsed.rest;
      for (const event of parsed.events) {
        if (event.type === "token") onToken(event.text ?? "");
        if (event.type === "error")
          throw new Error(
            "Das Modell konnte nicht antworten. Bitte Ollama prüfen und erneut versuchen.",
          );
        if (event.type === "done") doneEvent = true;
      }
    }
    if (!doneEvent)
      throw new Error(
        "Die Antwort wurde unterbrochen. Bitte erneut versuchen.",
      );
  } finally {
    reader.releaseLock();
  }
}
