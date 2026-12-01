"""Deterministic planning constraints for the local demo, not medical advice."""

from datetime import date, datetime, timedelta
from itertools import combinations
from zoneinfo import ZoneInfo
from pydantic import BaseModel, Field
from app.models import UserProfile

WEEKDAYS = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"]


def local_today() -> date:
    return datetime.now(ZoneInfo("Europe/Vienna")).date()


def monday(value: date) -> date:
    return value - timedelta(days=value.weekday())


class Day(BaseModel):
    date: date
    kind: str = Field(pattern="^(easy|tempo|interval|long|rest)$")
    km: float = Field(ge=0, allow_inf_nan=False)
    completed: bool = False


class PlanContent(BaseModel):
    days: list[Day] = Field(min_length=7, max_length=7)


def make_default(
    user: UserProfile,
    logs: list,
    previous: list[dict] | None,
    today: date,
    applied_ids: list[int] | None = None,
) -> tuple[list[Day], list[str], dict]:
    if not user.weekly_km or not user.days_per_week:
        raise ValueError("Bitte Wochenumfang und Lauftage im Profil ergänzen.")
    available = [i for i in range(7) if WEEKDAYS[i] not in user.blocked_weekdays]
    count = min(user.days_per_week, len(available), 6)
    if count < 4:
        raise ValueError(
            "Die 30-%-Grenze je Lauf benötigt mindestens vier verfügbare Lauftage. Bitte Profilvorgaben prüfen."
        )
    start = monday(today)
    weeklogs = [r for r in logs if start <= r.date < start + timedelta(days=7)]
    recent = [r for r in logs if today - timedelta(days=6) <= r.date <= today]
    pain = any(r.pain_locations for r in recent)
    hard = any(r.rpe >= 8 for r in recent)
    new_hard = any(r.rpe >= 8 and r.id not in (applied_ids or []) for r in recent)
    # Spread run days as evenly as possible, keeping at least one rest day.
    candidates = list(combinations(available, count))
    selected = min(
        candidates,
        key=lambda c: sum((b - a) ** 2 for a, b in zip(c, c[1:] + (c[0] + 7,))),
    )
    per_run = int(user.weekly_km / count * 10) / 10
    days = [
        Day(
            date=start + timedelta(days=i),
            kind="easy" if i in selected else "rest",
            km=per_run if i in selected else 0,
        )
        for i in range(7)
    ]
    if previous:
        for i, old in enumerate(previous):
            days[i] = Day.model_validate(old)
            if days[i].date > today:
                days[i].km = min(days[i].km, round(user.weekly_km * 0.3, 3))
                if WEEKDAYS[i] in user.blocked_weekdays or not days[i].km:
                    days[i].km = 0
                    days[i].kind = "rest"
    else:
        for day in days:
            if day.date < today:
                day.km = 0
                day.kind = "rest"
    for day in days:
        entries = [r for r in weeklogs if r.date == day.date]
        if entries:
            day.km = round(sum(r.distance_km for r in entries), 2)
            day.kind = "easy"
            day.completed = True
    reasons = [
        "Ausgangswert ist dein angegebener Wochenumfang. Keine automatische Umfangssteigerung."
    ]
    if not previous and today > start:
        reasons.append("Einstieg in die laufende Woche: vergangene Tage werden nicht aufgefüllt.")
    future = [d for d in days if d.date > today and not d.completed]
    if not previous and not any(d.completed for d in days):
        future = [d for d in days if d.date >= today]
    # Completed and frozen days consume the configured number of run days.
    slots = max(0, count - sum(d.km > 0 for d in days if d.date <= today))
    for d in [d for d in days if d.date > today and d.km > 0][slots:]:
        d.km = 0
        d.kind = "rest"
    if new_hard:
        # Apply once per newly recorded high-effort log, not on every refresh.
        previous_future = (
            sum(float(d["km"]) for d in previous if d["date"] > str(today))
            if previous
            else sum(d.km for d in future)
        )
        allowance = previous_future * 0.8
        total = sum(d.km for d in future)
        factor = min(1, allowance / total) if total else 0
        for day in future:
            day.km = int(day.km * factor * 10) / 10
            day.kind = "easy" if day.km else "rest"
        reasons.append(
            "Anstrengung ab 8/10 in den letzten sieben Tagen: verbleibenden Umfang um 20 % reduziert (Demo-Regel)."
        )
    if hard and not new_hard:
        reasons.append(
            "Frühere hohe Anstrengung bereits berücksichtigt; Umfang nicht erneut reduziert."
        )
    if pain:
        for day in days:
            if day.date > today:
                day.km = 0
                day.kind = "rest"
        reasons.append(
            "Schmerzen gemeldet: zukünftige Laufeinheiten ausgesetzt. Keine automatische Trainingsfreigabe."
        )
    # Completed distance consumes this week's budget, even when it exceeded the old plan.
    used = sum(d.km for d in days if d.date <= today)
    total = sum(d.km for d in days if d.date > today)
    if total > max(0, user.weekly_km - used):
        factor = max(0, user.weekly_km - used) / total
        for d in days:
            if d.date > today:
                d.km = int(d.km * factor * 10) / 10
                if not d.km:
                    d.kind = "rest"
    envelope = {
        "max_weekly_km": user.weekly_km,
        "max_run_km": round(user.weekly_km * 0.3, 3),
        "pain": pain,
        "hard": hard,
        "max_future_km": round(sum(d.km for d in days if d.date > today), 2),
        "blocked": user.blocked_weekdays,
        "days_per_week": count,
    }
    validate_plan(days, days, envelope, today)
    return days, reasons, envelope


def validate_plan(
    candidate: list[Day], default: list[Day], envelope: dict, today: date
) -> None:
    if [d.date for d in candidate] != [d.date for d in default]:
        raise ValueError("Kalendertage dürfen nicht verändert werden.")
    for d, baseline in zip(candidate, default):
        if d.date <= today and d != baseline:
            raise ValueError("Vergangene Tage und heute sind eingefroren.")
        if d.completed != baseline.completed:
            raise ValueError("Erledigt-Status darf nicht verändert werden.")
        if d.date > today:
            if d.km > envelope["max_run_km"] + 0.001:
                raise ValueError("Einzellauf über 30 Prozent.")
            if WEEKDAYS[d.date.weekday()] in envelope["blocked"] and d.km:
                raise ValueError("Gesperrter Tag.")
            if envelope["pain"] and d.km:
                raise ValueError("Schmerzpause ist verbindlich.")
            if envelope["hard"] and d.kind in ("tempo", "interval"):
                raise ValueError("Keine harte Einheit nach hoher Anstrengung.")
        if (d.km == 0) != (d.kind == "rest"):
            raise ValueError("Ruhetag und Distanz widersprechen sich.")
    future = sum(d.km for d in candidate if d.date > today)
    if future > envelope["max_future_km"] + 0.001:
        raise ValueError("Verbleibender Umfang überschritten.")
    if sum(d.km > 0 for d in candidate) > max(
        envelope["days_per_week"], sum(d.completed for d in candidate)
    ):
        raise ValueError("Zu viele Lauftage.")
    if all(d.km for d in candidate):
        raise ValueError("Ruhetag fehlt.")
    for a, b in zip(candidate, candidate[1:]):
        if (
            b.date > today
            and a.kind in ("tempo", "interval")
            and b.kind in ("tempo", "interval")
        ):
            raise ValueError("Harte Einheiten direkt hintereinander.")
