import {
  ArrowDown,
  ArrowUpRight,
  Dumbbell,
  Footprints,
  Plus,
  ShieldCheck,
} from "lucide-react";
import { Link } from "react-router";
import { useTraining } from "../lib/store";
import { dateKey, formatDate, kindLabels, number } from "../lib/training";
import { ArrowLink, Card, EmptyPlan, WeekStrip } from "../components/ui";
export function Today() {
  const { snapshot, connection } = useTraining();
  const { profile, plan, runs } = snapshot!;
  const today = dateKey(),
    day = plan?.days.find((d) => d.date === today),
    total = plan?.days.reduce((s, d) => s + d.km, 0) ?? 0,
    done = runs
      .filter((r) => !!plan && r.date >= plan.week_start && r.date <= today)
      .reduce((s, r) => s + r.distance_km, 0);
  return (
    <div className="page-stack">
      <section className="today-hero">
        <div className="hero-topline">
          <p className="eyebrow">
            {formatDate(today, {
              weekday: "long",
              day: "numeric",
              month: "long",
            })}
          </p>
          <span className="small muted">Hallo, {profile.name}</span>
        </div>
        <div className="hero-heading">
          <span className="hero-icon">
            <Footprints size={22} />
          </span>
          <h1>
            {day?.km ? (
              <>
                <span>{number(day.km)} km</span>
                <br />
                {kindLabels[day.kind].toLowerCase()}.
              </>
            ) : (
              <>
                Zeit zum
                <br />
                <span>Durchatmen.</span>
              </>
            )}
          </h1>
        </div>
        <p className="hero-description">
          {day?.completed
            ? "Dein Lauf ist erfasst. Gut, dass du dir Zeit für Feedback genommen hast."
            : day?.km
              ? "Dein Plan gibt die Richtung vor. Du gibst das Tempo an."
              : "Erholung gehört zum Training. Dein nächster Schritt muss heute kein Lauf sein."}
        </p>
        <div className="actions">
          <Link className="button primary" to="/log">
            <Plus size={19} />
            Lauf eintragen
          </Link>
          <Link className="button secondary" to="/plan">
            Dein Wochenplan
            <ArrowUpRight size={17} />
          </Link>
        </div>
        <div className="hero-footnote">
          <span className="status-dot" />
          {connection?.mode === "demo"
            ? "Beispielwoche zum Ausprobieren"
            : "Gespeichert im konfigurierten Backend"}
        </div>
      </section>
      <div className="section-heading">
        <h2>Deine Woche im Blick</h2>
        <ArrowLink to="/plan">Plan ansehen</ArrowLink>
      </div>
      {plan ? (
        <Card className="week-card">
          <div className="row">
            <p className="muted small">Laufen · diese Woche</p>
            <p>
              <strong className="metric inline">{number(done)}</strong>
              <span className="muted small"> / {number(total)} km</span>
            </p>
          </div>
          <WeekStrip plan={plan} runs={runs} />
          <div className="legend">
            <span>
              <i className="legend-dot easy" />
              Locker
            </span>
            <span>
              <i className="legend-dot tempo" />
              Tempo
            </span>
            <span>
              <i className="legend-dot long" />
              Lang
            </span>
            <span className="muted">Balkenhöhe = Kilometer</span>
          </div>
        </Card>
      ) : (
        <EmptyPlan />
      )}
      <div className="two-columns">
        <Card>
          <span className="label-icon">
            <ShieldCheck size={18} />
            Nachvollziehbar geplant
          </span>
          <h3>Warum dieser Plan?</h3>
          <p className="muted">
            {plan?.reasons[0] ??
              "Dein Wochenumfang und deine verfügbaren Tage sind der Ausgangspunkt für deinen ersten Plan."}
          </p>
          <ArrowLink to="/plan">Grundlage ansehen</ArrowLink>
        </Card>
        <Link to="/kraft" className="card strength-teaser">
          <span className="label-icon">
            <Dumbbell size={18} />
            Mehr als Kilometer
          </span>
          <h3>Stärker für deinen Lauf.</h3>
          <p>
            Fünf Übungen für Kraft und Stabilität. Satz für Satz in deinem
            Tempo.
          </p>
          <span className="text-link">
            Krafttraining entdecken
            <ArrowUpRight size={17} />
          </span>
          <span className="pill small">Lokale Kraft-Demo</span>
        </Link>
      </div>
      <div className="quiet-note">
        <ArrowDown size={16} />
        <p>
          Kontinuität vor Bestzeiten. Ein guter Plan passt sich deinem Alltag
          an.
        </p>
      </div>
    </div>
  );
}
