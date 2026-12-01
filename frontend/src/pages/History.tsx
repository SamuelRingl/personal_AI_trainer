import { Dumbbell, Footprints } from "lucide-react";
import { Link } from "react-router";
import { useTraining } from "../lib/store";
import {
  dateKey,
  formatDate,
  number,
  pace,
  summarizeWeeks,
} from "../lib/training";
import { Card, Title } from "../components/ui";
export function History() {
  const { snapshot, strength } = useTraining(),
    runs = snapshot!.runs,
    weeks = summarizeWeeks(runs, dateKey()),
    max = Math.max(1, ...weeks.map((w) => w.km)),
    average = runs.length
      ? runs.reduce((sum, r) => sum + r.rpe, 0) / runs.length
      : 0;
  return (
    <div className="page-stack">
      <Title eyebrow="Was du schon geschafft hast" title="Dein Fortschritt.">
        <p className="muted">
          Jeder Eintrag macht dein Training nachvollziehbarer.
        </p>
      </Title>
      <Card>
        <div className="section-heading">
          <h2>Kilometer pro Woche</h2>
          <span className="pill">Letzte 5 Wochen</span>
        </div>
        <div
          className="history-chart"
          role="img"
          aria-label={weeks
            .map((w) => `${formatDate(w.start)}: ${number(w.km)} Kilometer`)
            .join("; ")}
        >
          {weeks.map((week, i) => (
            <div
              className={`history-column ${i === 4 ? "this-week" : ""}`}
              key={week.start}
            >
              <strong className="metric inline">{number(week.km)}</strong>
              <div className="history-bar-container">
                <div
                  className="history-bar"
                  style={{ height: `${Math.max(3, (week.km / max) * 135)}px` }}
                />
              </div>
              <span className="small muted">
                {i === 4 ? "Diese Woche" : formatDate(week.start)}
              </span>
            </div>
          ))}
        </div>
        <p className="small muted">
          Nur erfasste Kilometer. Geplante Einheiten werden nicht als
          Fortschritt gezählt.
        </p>
      </Card>
      <div className="two-columns">
        <Card>
          <p className="eyebrow">Läufe erfasst</p>
          <p className="metric">{runs.length}</p>
          <p className="muted small">
            {number(runs.reduce((sum, r) => sum + r.distance_km, 0))} km
            insgesamt
          </p>
        </Card>
        <Card>
          <p className="eyebrow">Mittlere Anstrengung</p>
          <p className="metric">
            {runs.length ? number(average) : "–"}
            <span> / 10</span>
          </p>
          <p className="muted small">
            Deine Selbsteinschätzung, keine medizinische Belastungsbewertung.
          </p>
        </Card>
      </div>
      <div className="section-heading">
        <h2>Deine letzten Läufe</h2>
        <Link className="text-link" to="/log">
          Lauf eintragen
        </Link>
      </div>
      <Card>
        {!runs.length ? (
          <div className="empty">
            <Footprints size={32} />
            <h3>Hier beginnt deine Geschichte.</h3>
            <p className="muted">Noch keine Läufe erfasst.</p>
          </div>
        ) : (
          <div className="history-list">
            {[...runs]
              .sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id)
              .map((run) => (
                <div className="history-run" key={run.id}>
                  <span className="run-history-icon">
                    <Footprints size={18} />
                  </span>
                  <div className="grow">
                    <strong>{number(run.distance_km)} km</strong>
                    <p className="small muted">
                      {formatDate(run.date)} · {number(run.duration_min)} min ·{" "}
                      {pace(run.distance_km, run.duration_min)} /km
                    </p>
                    {run.pain_locations.length > 0 && (
                      <span className="pain-badge">
                        {run.pain_locations.join(", ")}
                      </span>
                    )}
                  </div>
                  <span className="rpe-badge">
                    {run.rpe}
                    <small>/10</small>
                  </span>
                </div>
              ))}
          </div>
        )}
      </Card>
      <div className="section-heading">
        <h2>Krafttraining</h2>
        <span className="pill">In diesem Browser</span>
      </div>
      <Card>
        {strength.length ? (
          strength.map((s) => (
            <div key={s.id} className="history-run">
              <Dumbbell size={20} />
              <div>
                <strong>{s.exercises.length} Übungen erfasst</strong>
                <p className="small muted">
                  {formatDate(s.date)} ·{" "}
                  {s.exercises.reduce((n, e) => n + e.sets.length, 0)} Sätze ·
                  Kraft-Demo
                </p>
              </div>
            </div>
          ))
        ) : (
          <p className="muted">
            Noch kein Krafttraining erfasst.{" "}
            <Link className="text-link" to="/kraft">
              Beispieltraining ansehen
            </Link>
          </p>
        )}
      </Card>
    </div>
  );
}
