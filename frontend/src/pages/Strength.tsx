import { useState } from "react";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Dumbbell,
  Minus,
  Plus,
} from "lucide-react";
import { Link } from "react-router";
import { exercises } from "../mocks/demo";
import { useTraining } from "../lib/store";
import { dateKey, number, progressWeight } from "../lib/training";
import type { LiftSet, StrengthSession } from "../lib/types";
import { Card, Dialog, ErrorMessage, Title } from "../components/ui";
export function Strength() {
  const { strength } = useTraining();
  return (
    <div className="page-stack">
      <Title
        eyebrow="Die Ergänzung zu deinen Kilometern"
        title="Stärker. Stabiler."
      >
        <p className="muted">Ganzkörper · 5 Übungen · etwa 40 Minuten</p>
      </Title>
      <p className="alert">
        <Dumbbell size={18} />
        Kraft-Demo: Vorgaben sind Beispiele. Einträge bleiben in diesem Browser
        und beeinflussen den Laufplan nicht.
      </p>
      <div className="strength-intro">
        <span className="big-icon">
          <Dumbbell size={48} strokeWidth={1.3} />
        </span>
        <div>
          <h2>Eine gute Basis.</h2>
          <p>
            Kraft für den ganzen Körper. Starte mit einem Gewicht, das du
            kontrolliert bewegen kannst.
          </p>
        </div>
      </div>
      <Card>
        <div className="section-heading">
          <h2>Deine Übungen</h2>
          <span className="pill">Beispieltraining</span>
        </div>
        <div className="exercise-list">
          {exercises.map((exercise, i) => (
            <div className="exercise-row" key={exercise.id}>
              <span className="exercise-number">0{i + 1}</span>
              <div className="grow">
                <h3>{exercise.name}</h3>
                <p className="muted small">{exercise.why}</p>
              </div>
              <div className="exercise-target">
                <strong>
                  {exercise.sets} × {exercise.reps}
                </strong>
                <span className="small muted">{number(exercise.kg)} kg</span>
              </div>
            </div>
          ))}
        </div>
      </Card>
      <Link className="button primary" to="/kraft/eintragen">
        <Plus size={18} />
        Training beginnen
      </Link>
      <Card>
        <h2>Steigern, wenn es passt.</h2>
        <p>
          Erreichst du in allen drei Sätzen die Zielwiederholungen mit
          mindestens einer Wiederholung Reserve, zeigt die Demo für das nächste
          Mal +2,5 kg an.
        </p>
        <p className="small muted">
          Eine vereinfachte Beispielregel, keine individuelle
          Belastungsempfehlung. {strength.length} Krafttrainings in diesem
          Browser gespeichert.
        </p>
      </Card>
    </div>
  );
}
function readDraft(): LiftSet[][] {
  try {
    const saved = JSON.parse(
      localStorage.getItem("trainer.strength-draft") ?? "null",
    );
    if (Array.isArray(saved) && saved.length === exercises.length) return saved;
  } catch {
    /* A corrupt draft is ignored; the completed history remains untouched. */
  }
  return exercises.map(() => []);
}
export function StrengthLog() {
  const { saveStrength } = useTraining();
  const [sets, setSets] = useState<LiftSet[][]>(readDraft),
    [index, setIndex] = useState(0),
    [kg, setKg] = useState(exercises[0].kg),
    [reps, setReps] = useState(exercises[0].reps),
    [rir, setRir] = useState(2),
    [complete, setComplete] = useState(false),
    [cancel, setCancel] = useState(false),
    [error, setError] = useState<unknown>(null);
  const exercise = exercises[index],
    done = sets[index],
    finished = done.length >= exercise.sets,
    allDone = sets.every((s, i) => s.length >= exercises[i].sets);
  function update(next: LiftSet[][]) {
    try {
      localStorage.setItem("trainer.strength-draft", JSON.stringify(next));
      setSets(next);
      setError(null);
    } catch (e) {
      setError(
        new Error(
          `Entwurf konnte nicht gespeichert werden: ${e instanceof Error ? e.message : "Speicher nicht verfügbar"}`,
        ),
      );
    }
  }
  function changeExercise(i: number) {
    setIndex(i);
    setKg(exercises[i].kg);
    setReps(exercises[i].reps);
    setRir(2);
  }
  function saveSet() {
    update(sets.map((s, i) => (i === index ? [...s, { kg, reps, rir }] : s)));
  }
  function correct() {
    const last = done.at(-1)!;
    setKg(last.kg);
    setReps(last.reps);
    setRir(last.rir);
    update(sets.map((s, i) => (i === index ? s.slice(0, -1) : s)));
  }
  function finish() {
    try {
      const session: StrengthSession = {
        id: crypto.randomUUID(),
        date: dateKey(),
        exercises: exercises.map((e, i) => ({
          name: e.name,
          target: e.reps,
          sets: sets[i],
        })),
      };
      saveStrength(session);
      localStorage.removeItem("trainer.strength-draft");
      setComplete(true);
    } catch (e) {
      setError(e);
    }
  }
  if (complete)
    return (
      <div className="page-stack">
        <Title eyebrow="Satz für Satz geschafft" title="Training erfasst." />
        <Card className="success-card">
          <Check size={42} />
          <h2>Gut gemacht.</h2>
          <p>Deine 15 Sätze sind in diesem Browser gespeichert.</p>
        </Card>
        <Link className="button primary" to="/verlauf">
          Zum Verlauf
        </Link>
        <Link className="button secondary" to="/kraft">
          Zur Trainingsübersicht
        </Link>
      </div>
    );
  return (
    <div className="page-stack form-page">
      <div className="row">
        <button className="back-link" onClick={() => setCancel(true)}>
          <ChevronLeft size={17} />
          Training verlassen
        </button>
        <span className="small muted">
          Übung {index + 1} / {exercises.length}
        </span>
      </div>
      <div className="exercise-progress">
        {exercises.map((e, i) => (
          <button
            key={e.id}
            aria-label={`Zu Übung ${i + 1}: ${e.name}`}
            aria-current={index === i ? "step" : undefined}
            className={
              sets[i].length >= e.sets ? "done" : index === i ? "active" : ""
            }
            onClick={() => changeExercise(i)}
          />
        ))}
      </div>
      <Title
        eyebrow="Kraft-Demo · Entwurf wird lokal gespeichert"
        title={exercise.name}
      >
        <p>
          Vorschlag: {exercise.sets} × {exercise.reps} mit {number(exercise.kg)}{" "}
          kg
        </p>
      </Title>
      <ErrorMessage error={error} />
      {done.length > 0 && (
        <Card>
          <table>
            <caption>Gespeicherte Sätze · {exercise.name}</caption>
            <thead>
              <tr>
                <th>Satz</th>
                <th>kg</th>
                <th>Wdh.</th>
                <th>Reserve</th>
              </tr>
            </thead>
            <tbody>
              {done.map((s, i) => (
                <tr key={i}>
                  <td>
                    <Check size={14} /> {i + 1}
                  </td>
                  <td>{number(s.kg)}</td>
                  <td>{s.reps}</td>
                  <td>{s.rir === 4 ? "4+" : s.rir}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <button className="text-link" onClick={correct}>
            Letzten Satz korrigieren
          </button>
        </Card>
      )}
      {!finished ? (
        <Card className="set-card">
          <div className="row">
            <h2>Satz {done.length + 1}</h2>
            <span className="pill">
              {done.length} / {exercise.sets} erledigt
            </span>
          </div>
          <div className="two-columns">
            <Stepper
              label="Gewicht (kg)"
              value={kg}
              step={2.5}
              min={0}
              max={500}
              onChange={setKg}
            />
            <Stepper
              label="Wiederholungen"
              value={reps}
              step={1}
              min={1}
              max={100}
              onChange={setReps}
            />
          </div>
          <fieldset>
            <legend>Wie viele Wiederholungen wären noch gegangen?</legend>
            <div className="reserve-options">
              {[0, 1, 2, 3, 4].map((value) => (
                <button
                  key={value}
                  aria-pressed={rir === value}
                  className={rir === value ? "selected" : ""}
                  onClick={() => setRir(value)}
                >
                  {value === 4 ? "4+" : value}
                </button>
              ))}
            </div>
            <p className="small muted">
              0 = keine Reserve · 4+ = mindestens vier weitere
            </p>
          </fieldset>
          <button className="button primary" onClick={saveSet}>
            Satz {done.length + 1} speichern
            <Check size={18} />
          </button>
        </Card>
      ) : (
        <>
          <Card className="positive">
            <span className="label-icon">
              <Check size={19} />
              {exercise.name} erfasst
            </span>
            <p>
              {progressWeight(done, exercise.reps) >
              Math.max(...done.map((s) => s.kg))
                ? "Alle Sätze mit Zielwiederholungen und Reserve."
                : "Zielwiederholungen oder Reserve waren noch nicht in allen Sätzen erreicht."}
            </p>
            <p>
              Nächstes Mal im Beispiel:{" "}
              <strong>{number(progressWeight(done, exercise.reps))} kg</strong>.
            </p>
          </Card>
          {index < exercises.length - 1 ? (
            <button
              className="button primary"
              onClick={() => changeExercise(index + 1)}
            >
              Weiter: {exercises[index + 1].name}
              <ChevronRight size={18} />
            </button>
          ) : (
            <button
              className="button primary"
              disabled={!allDone}
              onClick={finish}
            >
              Gesamtes Training speichern
              <Check size={18} />
            </button>
          )}
          {!allDone && index === exercises.length - 1 && (
            <p className="small muted">
              Bitte erfasse zuerst alle Sätze. Über die Leiste oben wechselst du
              zu den offenen Übungen.
            </p>
          )}
        </>
      )}
      <Dialog
        open={cancel}
        title="Training später fortsetzen?"
        onClose={() => setCancel(false)}
      >
        <p>
          Deine gespeicherten Sätze bleiben als Entwurf in diesem Browser
          erhalten.
        </p>
        <Link className="button primary" to="/kraft">
          Entwurf behalten & verlassen
        </Link>
        <button className="button secondary" onClick={() => setCancel(false)}>
          Weitertrainieren
        </button>
      </Dialog>
    </div>
  );
}
function Stepper({
  label,
  value,
  step,
  min,
  max,
  onChange,
}: {
  label: string;
  value: number;
  step: number;
  min: number;
  max: number;
  onChange: (n: number) => void;
}) {
  return (
    <div className="field">
      <span>{label}</span>
      <div className="stepper">
        <button
          aria-label={`${label} verringern`}
          disabled={value <= min}
          onClick={() => onChange(Math.max(min, value - step))}
        >
          <Minus size={18} />
        </button>
        <output aria-label={label}>{number(value)}</output>
        <button
          aria-label={`${label} erhöhen`}
          disabled={value >= max}
          onClick={() => onChange(Math.min(max, value + step))}
        >
          <Plus size={18} />
        </button>
      </div>
    </div>
  );
}
