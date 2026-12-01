import { useState } from "react";
import { Check, ChevronRight, Monitor, ShieldCheck } from "lucide-react";
import { useTraining } from "../lib/store";
import { dayNames, weekdays } from "../lib/types";
import type { Weekday } from "../lib/types";
import { Busy, Card, Dialog, ErrorMessage, Title } from "../components/ui";
export function ProfilePage({ onboarding = false }: { onboarding?: boolean }) {
  const { snapshot, connection, connect, profileSave } = useTraining(),
    profile = snapshot?.profile;
  const [name, setName] = useState(profile?.name ?? ""),
    [goal, setGoal] = useState(profile?.goal ?? ""),
    [km, setKm] = useState(String(profile?.weekly_km ?? 20)),
    [days, setDays] = useState(String(profile?.days_per_week ?? 4)),
    [blocked, setBlocked] = useState<Weekday[]>(
      profile?.blocked_weekdays ?? [],
    ),
    [busy, setBusy] = useState(false),
    [error, setError] = useState<unknown>(null),
    [saved, setSaved] = useState(false),
    [switching, setSwitching] = useState(false),
    [existingId, setExistingId] = useState("");
  async function save(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setSaved(false);
    try {
      await profileSave({
        name: name.trim(),
        goal: goal.trim() || null,
        weekly_km: Number(km),
        days_per_week: Number(days),
        blocked_weekdays: blocked,
      });
      setSaved(true);
    } catch (e) {
      setError(e);
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="page-stack form-page">
      <Title
        eyebrow={
          onboarding
            ? "Dein Training. Dein Tempo."
            : "Die Grundlage deines Plans"
        }
        title={onboarding ? "Schön, dass du da bist." : "Dein Profil."}
      >
        <p className="muted">
          {onboarding
            ? "Erkunde zuerst die Demo oder verbinde dein lokales Backend."
            : "Ein Plan funktioniert am besten, wenn er zu deinem Alltag passt."}
        </p>
      </Title>
      {onboarding && (
        <Card className="onboarding-demo">
          <span className="label-icon">
            <Monitor size={20} />
            Erst einmal umschauen
          </span>
          <h2>Deinen Coach kennenlernen.</h2>
          <p>
            Alle Ansichten und Abläufe mit klar gekennzeichneten Beispieldaten
            ausprobieren. Ohne Backend oder Anmeldung.
          </p>
          <button
            className="button primary"
            onClick={() => {
              try {
                connect({ mode: "demo", id: 0 });
              } catch (e) {
                setError(e);
              }
            }}
          >
            Demo öffnen
            <ChevronRight size={18} />
          </button>
        </Card>
      )}
      <ErrorMessage error={error} />
      {saved && (
        <p className="alert positive" role="status">
          <Check size={18} />
          Profil gespeichert. Prüfe deinen Wochenplan nach Änderungen neu.
        </p>
      )}
      <form className="page-stack" onSubmit={save}>
        <Card>
          <h2>
            {onboarding ? "Oder mit deinem Backend starten" : "Deine Angaben"}
          </h2>
          <label className="field">
            Dein Name
            <input
              autoComplete="given-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={100}
              required
              pattern=".*\S.*"
              placeholder="Wie möchtest du genannt werden?"
            />
          </label>
          <label className="field">
            Dein Ziel <span className="muted small">optional</span>
            <textarea
              value={goal}
              onChange={(e) => setGoal(e.target.value)}
              maxLength={500}
              placeholder="Zum Beispiel regelmäßig laufen oder 10 km schaffen"
              rows={2}
            />
          </label>
          <div className="two-columns">
            <label className="field">
              Bisherige km pro Woche
              <input
                type="number"
                value={km}
                onChange={(e) => setKm(e.target.value)}
                min="1"
                max="300"
                step="0.5"
                required
              />
            </label>
            <label className="field">
              Lauftage pro Woche
              <select value={days} onChange={(e) => setDays(e.target.value)}>
                {[4, 5, 6].map((n) => (
                  <option key={n} value={n}>
                    {n} Tage
                  </option>
                ))}
              </select>
            </label>
          </div>
          <p className="small muted">
            Der Demo-Planer unterstützt 4–6 Lauftage: Bei höchstens 30 %
            Wochenumfang pro Lauf sind weniger als vier Tage nicht mit allen
            Regeln vereinbar.
          </p>
          <fieldset>
            <legend>An welchen Tagen kannst du nicht laufen?</legend>
            <div className="weekday-options">
              {weekdays.map((day, i) => (
                <label
                  className={`check-chip ${blocked.includes(day) ? "checked" : ""}`}
                  key={day}
                >
                  <input
                    type="checkbox"
                    checked={blocked.includes(day)}
                    onChange={() =>
                      setBlocked((current) =>
                        current.includes(day)
                          ? current.filter((d) => d !== day)
                          : [...current, day],
                      )
                    }
                  />
                  <abbr title={dayNames[i]}>{dayNames[i].slice(0, 2)}</abbr>
                </label>
              ))}
            </div>
          </fieldset>
        </Card>
        <button className="button primary" disabled={busy}>
          {busy ? (
            <Busy text="Profil wird gespeichert …" />
          ) : onboarding ? (
            "Profil im lokalen Backend anlegen"
          ) : (
            "Profil speichern"
          )}
        </button>
        {onboarding && (
          <p className="small muted">
            Voraussetzung: FastAPI läuft unter localhost:8000. Diese lokale Demo
            verwendet eine Profil-ID, keine sichere Anmeldung.
          </p>
        )}
      </form>
      {onboarding && (
        <Card>
          <h2>Profil bereits vorhanden?</h2>
          <label className="field">
            Lokale Profil-ID
            <input
              type="number"
              value={existingId}
              min="1"
              step="1"
              onChange={(e) => setExistingId(e.target.value)}
              placeholder="Zum Beispiel 1"
            />
          </label>
          <button
            className="button secondary"
            disabled={!existingId || Number(existingId) < 1}
            onClick={() => {
              try {
                connect({ mode: "api", id: Number(existingId) });
              } catch (e) {
                setError(e);
              }
            }}
          >
            Bestehendes Profil öffnen
          </button>
        </Card>
      )}
      <Card>
        <span className="label-icon">
          <ShieldCheck size={18} />
          Wo deine Daten liegen
        </span>
        <p>
          {connection?.mode === "demo"
            ? "Beispielprofil und Demo-Läufe werden nur in diesem Browser gespeichert."
            : "Profil und Läufe werden im konfigurierten lokalen Backend gespeichert. Der Chat erhält dein Profil als Kontext und sendet es an den konfigurierten Ollama-Endpunkt. Dieser kann auch auf einem anderen Rechner liegen."}
        </p>
        <p className="small muted">
          Krafteinträge und Entwürfe liegen separat im Browser. Löschen der
          Website-Daten entfernt diese Einträge. Chatnachrichten bleiben nur bis
          zum Verlassen des Chats erhalten. Es gibt keine Cloud-Anbindung.
        </p>
        {connection && (
          <button
            className="button secondary"
            onClick={() => setSwitching(true)}
          >
            Modus wechseln / Profil verlassen
          </button>
        )}
      </Card>
      <Dialog
        open={switching}
        title="Profil verlassen?"
        onClose={() => setSwitching(false)}
      >
        <p>
          Deine gespeicherten Daten bleiben erhalten. Du kehrst zur Auswahl
          zwischen Demo und lokalem Backend zurück.
        </p>
        <button
          className="button primary"
          onClick={() => {
            try {
              connect(null);
              setSwitching(false);
            } catch (e) {
              setError(e);
            }
          }}
        >
          Zur Modusauswahl
        </button>
        <button
          className="button secondary"
          onClick={() => setSwitching(false)}
        >
          Hier bleiben
        </button>
      </Dialog>
    </div>
  );
}
