import { useEffect, useRef, useState } from "react";
import { Check, ChevronLeft, Save } from "lucide-react";
import { Link, useNavigate } from "react-router";
import { useTraining } from "../lib/store";
import { dateKey, pace } from "../lib/training";
import { Busy, Card, ErrorMessage, Title } from "../components/ui";
export function RunLog() {
  const { logRun, generate, setNotice, connection } = useTraining(),
    navigate = useNavigate();
  const draftKey = `trainer.run-draft.${connection?.mode}.${connection?.id}`;
  const [draft] = useState(() => {
    try {
      const value = JSON.parse(localStorage.getItem(draftKey) ?? "null");
      if (
        value &&
        typeof value.id === "string" &&
        typeof value.km === "string" &&
        typeof value.minutes === "string" &&
        /^\d{4}-\d{2}-\d{2}$/.test(value.date) &&
        Array.isArray(value.locations)
      )
        return value;
    } catch {
      /* Start a fresh form if an old draft is unreadable. */
    }
    return {
      id: crypto.randomUUID(),
      date: dateKey(),
      km: "",
      minutes: "",
      rpe: 4,
      pain: false,
      locations: [],
    };
  });
  const [date, setDate] = useState<string>(draft.date),
    [km, setKm] = useState<string>(draft.km),
    [minutes, setMinutes] = useState<string>(draft.minutes),
    [rpe, setRpe] = useState<number>(draft.rpe),
    [pain, setPain] = useState<boolean>(draft.pain),
    [locations, setLocations] = useState<string[]>(draft.locations),
    [busy, setBusy] = useState(false),
    [saved, setSaved] = useState(false),
    [error, setError] = useState<unknown>(null),
    [adjusting, setAdjusting] = useState(false);
  const id = useRef<string>(draft.id);
  useEffect(() => {
    try {
      if (saved) localStorage.removeItem(draftKey);
      else
        localStorage.setItem(
          draftKey,
          JSON.stringify({
            id: id.current,
            date,
            km,
            minutes,
            rpe,
            pain,
            locations,
          }),
        );
    } catch {
      setError(
        new Error(
          "Der Browser konnte den Entwurf nicht sichern. Bitte diese Seite bis zum Speichern geöffnet lassen.",
        ),
      );
    }
  }, [draftKey, date, km, minutes, rpe, pain, locations, saved]);
  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    if (pain && !locations.length) {
      setError(new Error("Bitte wähle mindestens eine Schmerzstelle."));
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await logRun({
        client_id: id.current,
        date,
        distance_km: Number(km),
        duration_min: Number(minutes),
        rpe,
        pain_locations: pain ? locations : [],
      });
      setSaved(true);
      setBusy(false);
      await adjust();
    } catch (e) {
      setError(e);
    } finally {
      setBusy(false);
    }
  }
  async function adjust() {
    setAdjusting(true);
    setError(null);
    try {
      await generate();
      setNotice("Lauf gespeichert und Wochenplan aktualisiert.");
      navigate("/plan");
    } catch (e) {
      setError(e);
    } finally {
      setAdjusting(false);
    }
  }
  const effort =
    rpe <= 2
      ? "Sehr leicht – entspannt unterwegs"
      : rpe <= 4
        ? "Locker – du kannst dich gut unterhalten"
        : rpe <= 6
          ? "Moderat – deutlich spürbar"
          : rpe <= 8
            ? "Anstrengend – nur kurze Sätze möglich"
            : "Sehr anstrengend – nahe am Limit";
  return (
    <div className="page-stack form-page">
      <Link className="back-link" to="/">
        <ChevronLeft size={17} />
        Zurück zu Heute
      </Link>
      <Title
        eyebrow="Dein Feedback macht den Unterschied"
        title={saved ? "Lauf gespeichert." : "Wie war dein Lauf?"}
      >
        <p className="muted">
          {saved
            ? "Dein Eintrag ist abgelegt. Der verbleibende Wochenplan wird jetzt neu bewertet."
            : "Ein paar Angaben helfen, die nächste Einheit besser einzuordnen."}
        </p>
      </Title>
      <ErrorMessage error={error} />
      {!saved && (
        <p className="small muted">
          Entwurf wird in diesem Browser gesichert. Du kannst zwischen den
          Seiten wechseln und später fortsetzen.
        </p>
      )}
      {saved ? (
        <>
          <Card className="success-card">
            <Check size={36} />
            <h2>Gut festgehalten.</h2>
            <p>
              {km} km · {minutes} Minuten · Anstrengung {rpe}/10
            </p>
            <p className="muted">
              Auch wenn die Plananpassung fehlschlägt, bleibt dein Lauf
              gespeichert.
            </p>
          </Card>
          <button
            className="button primary"
            disabled={adjusting}
            onClick={adjust}
          >
            {adjusting ? (
              <Busy text="Plan wird angepasst …" />
            ) : (
              "Plan jetzt anpassen"
            )}
          </button>
          <Link className="button secondary" to="/verlauf">
            Zum Verlauf
          </Link>
        </>
      ) : (
        <form className="page-stack" onSubmit={save}>
          <Card>
            <label className="field">
              Datum
              <input
                type="date"
                value={date}
                max={dateKey()}
                onChange={(e) => setDate(e.target.value)}
                required
              />
            </label>
            <div className="two-columns">
              <label className="field">
                Distanz (km)
                <input
                  type="number"
                  inputMode="decimal"
                  placeholder="z. B. 5"
                  value={km}
                  onChange={(e) => setKm(e.target.value)}
                  min="0.01"
                  max="500"
                  step="0.01"
                  required
                />
              </label>
              <label className="field">
                Dauer (Minuten)
                <input
                  type="number"
                  inputMode="decimal"
                  placeholder="z. B. 32"
                  value={minutes}
                  onChange={(e) => setMinutes(e.target.value)}
                  min="0.1"
                  max="10080"
                  step="0.1"
                  required
                />
              </label>
            </div>
            <p className="derived-value">
              <span>Durchschnittstempo</span>
              <strong>
                {pace(Number(km), Number(minutes))} <small>min/km</small>
              </strong>
            </p>
          </Card>
          <Card>
            <label htmlFor="rpe">
              <strong>Wie anstrengend war es?</strong>
            </label>
            <div className="effort-number metric">
              {rpe}
              <span> / 10</span>
            </div>
            <input
              id="rpe"
              type="range"
              min="1"
              max="10"
              value={rpe}
              onChange={(e) => setRpe(Number(e.target.value))}
              aria-valuetext={`${rpe}: ${effort}`}
            />
            <div className="row small muted">
              <span>Sehr leicht</span>
              <span>Am Limit</span>
            </div>
            <p className="effort-description" aria-live="polite">
              {effort}
            </p>
          </Card>
          <Card>
            <fieldset>
              <legend>Hattest du Schmerzen?</legend>
              <div className="segmented">
                {[false, true].map((value) => (
                  <button
                    key={String(value)}
                    type="button"
                    aria-pressed={pain === value}
                    className={pain === value ? "selected" : ""}
                    onClick={() => setPain(value)}
                  >
                    {value ? "Ja" : "Nein"}
                  </button>
                ))}
              </div>
              {pain && (
                <>
                  <p className="small muted">
                    Wo? Mehrere Stellen sind möglich.
                  </p>
                  <div className="chips">
                    {[
                      "Knie",
                      "Schienbein",
                      "Achillessehne",
                      "Fuß",
                      "Hüfte",
                      "Rücken",
                      "Andere",
                    ].map((place) => (
                      <label
                        className={`check-chip ${locations.includes(place) ? "checked" : ""}`}
                        key={place}
                      >
                        <input
                          type="checkbox"
                          checked={locations.includes(place)}
                          onChange={() =>
                            setLocations((current) =>
                              current.includes(place)
                                ? current.filter((p) => p !== place)
                                : [...current, place],
                            )
                          }
                        />
                        {place}
                      </label>
                    ))}
                  </div>
                  <p className="alert">
                    Schmerzmeldungen setzen zukünftige Läufe im Plan aus. Bei
                    starken oder anhaltenden Beschwerden lass die Ursache
                    ärztlich abklären.
                  </p>
                </>
              )}
            </fieldset>
          </Card>
          <button className="button primary sticky-action" disabled={busy}>
            {busy ? (
              <Busy text="Wird gespeichert …" />
            ) : (
              <>
                <Save size={18} />
                Lauf speichern
              </>
            )}
          </button>
          <p className="small muted">
            Dateiimport und Spracheingabe folgen später. Hier trägst du deine
            Werte direkt ein.
          </p>
        </form>
      )}
    </div>
  );
}
