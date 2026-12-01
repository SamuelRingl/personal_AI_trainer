import { useEffect, useRef } from "react";
import type { ReactNode } from "react";
import {
  ArrowUpRight,
  Check,
  ChevronRight,
  LoaderCircle,
  X,
} from "lucide-react";
import { Link } from "react-router";
import {
  addDays,
  dateKey,
  formatDate,
  kindLabels,
  number,
} from "../lib/training";
import type { Plan, Run } from "../lib/types";
export function Card({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return <section className={`card ${className}`}>{children}</section>;
}
export function ErrorMessage({ error }: { error: unknown }) {
  return error ? (
    <p className="alert danger" role="alert">
      {error instanceof Error ? error.message : String(error)}
    </p>
  ) : null;
}
export function Busy({ text = "Wird geladen …" }: { text?: string }) {
  return (
    <span className="busy" role="status">
      <LoaderCircle size={18} className="spin" />
      {text}
    </span>
  );
}
export function Title({
  eyebrow,
  title,
  children,
}: {
  eyebrow?: string;
  title: string;
  children?: ReactNode;
}) {
  return (
    <header className="page-title">
      {eyebrow && <p className="eyebrow">{eyebrow}</p>}
      <h1>{title}</h1>
      {children}
    </header>
  );
}
export function ArrowLink({
  to,
  children,
}: {
  to: string;
  children: ReactNode;
}) {
  return (
    <Link className="text-link" to={to}>
      {children}
      <ArrowUpRight size={17} />
    </Link>
  );
}
export function Dialog({
  open,
  title,
  onClose,
  children,
}: {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    if (open && !dialog?.open) dialog?.showModal();
    else if (!open && dialog?.open) dialog.close();
  }, [open]);
  return (
    <dialog
      ref={ref}
      className="dialog"
      onCancel={onClose}
      onClose={onClose}
      aria-labelledby="dialog-title"
    >
      <div className="row">
        <h2 id="dialog-title">{title}</h2>
        <button
          className="icon-button"
          onClick={onClose}
          aria-label="Schließen"
        >
          <X size={20} />
        </button>
      </div>
      {children}
    </dialog>
  );
}
export function WeekStrip({ plan, runs = [] }: { plan: Plan; runs?: Run[] }) {
  const today = dateKey(),
    max = Math.max(6, ...plan.days.map((d) => d.km));
  return (
    <div className="week-strip" aria-label="Wochenübersicht">
      {plan.days.map((day) => {
        const completed =
            day.completed || runs.some((r) => r.date === day.date),
          isToday = day.date === today;
        return (
          <Link
            key={day.date}
            to="/plan"
            className={`week-day ${isToday ? "is-today" : ""}`}
            aria-label={`${formatDate(day.date, { weekday: "long" })}: ${kindLabels[day.kind]}, ${number(day.km)} Kilometer${completed ? ", erledigt" : ""}`}
          >
            <span>{formatDate(day.date, { weekday: "short" })}</span>
            <div className="bar-space">
              <div
                className={`run-bar ${day.kind} ${completed ? "completed" : ""}`}
                style={{
                  height: day.km
                    ? `${Math.max(14, (day.km / max) * 92)}px`
                    : "4px",
                }}
              >
                {completed && day.km > 0 && <Check size={14} />}
              </div>
            </div>
            <strong>{day.km ? number(day.km) : "–"}</strong>
            <span className="today-dot">
              {isToday ? "Heute" : formatDate(day.date, { day: "2-digit" })}
            </span>
          </Link>
        );
      })}
    </div>
  );
}
export function PlanList({ plan }: { plan: Plan }) {
  return (
    <div className="plan-list">
      {plan.days.map((day) => (
        <div
          className={`plan-row ${day.date === dateKey() ? "current" : ""}`}
          key={day.date}
        >
          <div className="plan-date">
            <span>{formatDate(day.date, { weekday: "short" })}</span>
            <strong>{formatDate(day.date, { day: "2-digit" })}</strong>
          </div>
          <span className={`type-dot ${day.kind}`} />
          <div className="grow">
            <strong>{kindLabels[day.kind]}</strong>
            <p className="muted small">
              {day.completed
                ? "Erfasst"
                : day.date < dateKey()
                  ? "Vergangen"
                  : day.date === dateKey()
                    ? "Heute"
                    : "Geplant"}
            </p>
          </div>
          <strong className="metric small-metric">
            {day.km ? `${number(day.km)} km` : "–"}
          </strong>
          {day.completed ? (
            <Check size={18} />
          ) : (
            <ChevronRight size={17} className="muted" />
          )}
        </div>
      ))}
    </div>
  );
}
export function EmptyPlan() {
  return (
    <Card>
      <p className="eyebrow">Dein nächster Schritt</p>
      <h2>Ein Plan, der zu dir passt.</h2>
      <p className="muted">
        Ergänze dein Profil und erstelle deinen ersten Wochenplan.
      </p>
      <ArrowLink to="/plan">Zum Wochenplan</ArrowLink>
    </Card>
  );
}
export function weekRange(start: string) {
  return `${formatDate(start)} – ${formatDate(addDays(start, 6))}`;
}
