import { useState } from "react";
import { Check, Info, RefreshCw, Undo2 } from "lucide-react";
import { Link } from "react-router";
import { useTraining } from "../lib/store";
import { number, formatDate, kindLabels } from "../lib/training";
import {
  Busy,
  Card,
  ErrorMessage,
  PlanList,
  Title,
  weekRange,
} from "../components/ui";
export function PlanPage() {
  const { snapshot, generate, undo } = useTraining();
  const { plan, profile, runs } = snapshot!;
  const [busy, setBusy] = useState(false),
    [error, setError] = useState<unknown>(null),
    [status, setStatus] = useState("");
  async function action(kind: "generate" | "undo") {
    setBusy(true);
    setError(null);
    setStatus("");
    try {
      await (kind === "generate" ? generate() : undo());
      setStatus(
        kind === "generate"
          ? "Dein Plan ist auf dem aktuellen Stand."
          : "Vorheriger Plan wiederhergestellt.",
      );
    } catch (e) {
      setError(e);
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="page-stack">
      <Title eyebrow="Ein Schritt nach dem anderen" title="Dein Wochenplan.">
        <p className="muted">
          {plan ? weekRange(plan.week_start) : "Bereit für deine erste Woche?"}{" "}
          · {profile.goal || "Dein persönliches Trainingsziel"}
        </p>
      </Title>
      <ErrorMessage error={error} />
      {status && (
        <p className="alert positive" role="status">
          <Check size={18} />
          {status}
        </p>
      )}
      {plan ? (
        <>
          <Card className="plan-summary">
            <div>
              <p className="eyebrow">Wochenumfang</p>
              <p className="metric">
                {number(plan.days.reduce((s, d) => s + d.km, 0))}
                <span> km</span>
              </p>
            </div>
            <div>
              <span className="pill">
                {plan.mode === "hybrid"
                  ? "Mit Ollama geplant"
                  : plan.mode === "demo"
                    ? "Beispielplan"
                    : "Regelplan · Fallback"}
              </span>
              <p className="small muted">Version {plan.id}</p>
            </div>
          </Card>
          <Card>
            <div className="section-heading">
              <h2>So sieht deine Woche aus</h2>
              <span className="small muted">Mo – So</span>
            </div>
            <PlanList plan={plan} />
          </Card>
          <Card className="reasons-card">
            <span className="label-icon">
              <Info size={18} />
              Was dahintersteckt
            </span>
            {!!plan.changes?.length && (
              <div className="plan-changes">
                <h3>Das hat sich geändert</h3>
                {plan.changes.map((change) => (
                  <div key={change.date} className="change-row">
                    <strong>
                      {formatDate(change.date, {
                        weekday: "short",
                        day: "numeric",
                        month: "short",
                      })}
                    </strong>
                    <span>
                      <s>
                        {kindLabels[change.before.kind]}
                        {change.before.km
                          ? ` · ${number(change.before.km)} km`
                          : ""}
                      </s>{" "}
                      → {kindLabels[change.after.kind]}
                      {change.after.km
                        ? ` · ${number(change.after.km)} km`
                        : ""}
                    </span>
                  </div>
                ))}
              </div>
            )}
            {plan.reasons.map((reason, i) => (
              <p key={i}>{reason}</p>
            ))}
            {plan.can_undo && (
              <button
                className="button secondary"
                disabled={busy}
                onClick={() => action("undo")}
              >
                <Undo2 size={17} />
                Vorherige Version prüfen & wiederherstellen
              </button>
            )}
          </Card>
        </>
      ) : (
        <Card>
          <h2>Deine erste Woche beginnt hier.</h2>
          <p>
            Der Plan nutzt deinen bisherigen Wochenumfang und deine verfügbaren
            Tage. Er steigert den Umfang zunächst nicht.
          </p>
          <Link className="text-link" to="/profil">
            Profilvorgaben prüfen
          </Link>
        </Card>
      )}
      <button
        className="button primary"
        disabled={busy}
        onClick={() => action("generate")}
      >
        {busy ? (
          <Busy text="Plan wird geprüft …" />
        ) : (
          <>
            <RefreshCw size={18} />
            {plan ? "Plan neu bewerten" : "Ersten Plan erstellen"}
          </>
        )}
      </button>
      <Card>
        <span className="label-icon">
          <Info size={18} />
          Datengrundlage statt Scheinsicherheit
        </span>
        <p>
          {runs.length} {runs.length === 1 ? "Lauf erfasst" : "Läufe erfasst"}.
          Wochenumfang:{" "}
          {profile.weekly_km
            ? `${number(profile.weekly_km)} km, selbst angegeben`
            : "noch nicht angegeben"}
          .
        </p>
        <p className="small muted">
          Regeln und Modellantworten können Fehler enthalten. Diese Demo
          bewertet keine medizinische Trainingsfähigkeit.
        </p>
      </Card>
    </div>
  );
}
