from datetime import timedelta
from app.training import local_today, monday


def profile(client):
    user = client.post(
        "/api/users", json={"name": "Anna", "weekly_km": 20, "days_per_week": 4}
    ).json()
    return {"X-User-Id": str(user["id"])}


def test_sessions_persist_and_deduplicate(client):
    headers = profile(client)
    payload = {
        "client_id": "one",
        "date": str(local_today()),
        "distance_km": 4,
        "duration_min": 26,
        "rpe": 4,
        "pain_locations": [],
    }
    first = client.post("/api/me/sessions", headers=headers, json=payload)
    assert first.status_code == 201
    second = client.post("/api/me/sessions", headers=headers, json=payload)
    assert second.json()["id"] == first.json()["id"]
    assert len(client.get("/api/me/sessions", headers=headers).json()) == 1
    assert (
        client.post(
            "/api/me/sessions", headers=headers, json={**payload, "distance_km": 5}
        ).status_code
        == 409
    )
    assert (
        client.post(
            "/api/me/sessions",
            headers=headers,
            json={
                **payload,
                "client_id": "future",
                "date": str(local_today() + timedelta(days=1)),
            },
        ).status_code
        == 422
    )


def test_logs_are_scoped_to_profile(client):
    a, b = profile(client), profile(client)
    payload = {
        "client_id": "a",
        "date": str(local_today()),
        "distance_km": 4,
        "duration_min": 25,
        "rpe": 5,
        "pain_locations": [],
    }
    client.post("/api/me/sessions", headers=a, json=payload)
    assert client.get("/api/me/sessions", headers=b).json() == []


def test_plan_fallback_and_idempotency(client):
    headers = profile(client)
    first = client.post("/api/me/plans/generate", headers=headers)
    assert first.status_code == 200
    plan = first.json()
    assert len(plan["days"]) == 7
    assert plan["mode"] == "fallback"
    assert sum(d["km"] for d in plan["days"]) <= 20
    assert all(d["km"] <= 6 for d in plan["days"])
    assert (
        client.post("/api/me/plans/generate", headers=headers).json()["id"]
        == plan["id"]
    )


def test_pain_stops_future_running_and_blocks_unsafe_undo(client):
    headers = profile(client)
    client.post("/api/me/plans/generate", headers=headers)
    client.post(
        "/api/me/sessions",
        headers=headers,
        json={
            "client_id": "pain",
            "date": str(local_today()),
            "distance_km": 4,
            "duration_min": 26,
            "rpe": 8,
            "pain_locations": ["Knie"],
        },
    )
    response = client.post("/api/me/plans/generate", headers=headers)
    assert response.status_code == 200
    assert all(
        d["km"] == 0 for d in response.json()["days"] if d["date"] > str(local_today())
    )
    assert client.post("/api/me/plans/undo", headers=headers).status_code == 409


def test_high_effort_reduces_future_volume(client):
    headers = profile(client)
    first = client.post("/api/me/plans/generate", headers=headers).json()
    client.post(
        "/api/me/sessions",
        headers=headers,
        json={
            "client_id": "hard",
            "date": str(local_today()),
            "distance_km": 4,
            "duration_min": 26,
            "rpe": 9,
            "pain_locations": [],
        },
    )
    second = client.post("/api/me/plans/generate", headers=headers).json()
    future = lambda p: sum(d["km"] for d in p["days"] if d["date"] > str(local_today()))
    assert future(second) <= future(first) * 0.8 + 0.1
    assert any("Anstrengung" in reason for reason in second["reasons"])


def test_missing_profile_and_invalid_constraints_are_explicit(client):
    user = client.post("/api/users", json={"name": "Incomplete"}).json()
    assert (
        client.post(
            "/api/me/plans/generate", headers={"X-User-Id": str(user["id"])}
        ).status_code
        == 422
    )
    headers = profile(client)
    client.put("/api/me/profile", headers=headers, json={"days_per_week": 2})
    assert client.post("/api/me/plans/generate", headers=headers).status_code == 422


def test_week_starts_on_monday():
    from datetime import date

    assert str(monday(date(2027, 1, 1))) == "2026-12-28"


def test_old_high_effort_not_reapplied_after_profile_edit(client):
    headers = profile(client)
    client.post("/api/me/plans/generate", headers=headers)
    client.post(
        "/api/me/sessions",
        headers=headers,
        json={
            "client_id": "hard-once",
            "date": str(local_today()),
            "distance_km": 4,
            "duration_min": 26,
            "rpe": 9,
            "pain_locations": [],
        },
    )
    first = client.post("/api/me/plans/generate", headers=headers).json()
    client.put("/api/me/profile", headers=headers, json={"goal": "A different goal"})
    second = client.post("/api/me/plans/generate", headers=headers).json()
    future = lambda p: sum(d["km"] for d in p["days"] if d["date"] > str(local_today()))
    assert future(second) == future(first)


def test_fallback_accounts_for_already_completed_days():
    from datetime import date
    from types import SimpleNamespace
    from app.models import UserProfile
    from app.training import make_default, validate_plan

    today = date(2026, 12, 2)
    logs = [
        SimpleNamespace(
            id=i,
            date=date(2026, 11, 30) + timedelta(days=i),
            distance_km=1,
            rpe=3,
            pain_locations=[],
        )
        for i in range(3)
    ]
    days, _, envelope = make_default(
        UserProfile(name="A", weekly_km=20, days_per_week=4), logs, None, today
    )
    validate_plan(days, days, envelope, today)
    assert sum(day.km > 0 for day in days) <= 4


def test_valid_structured_model_plan_is_used(client):
    import json
    from app.main import app
    from app.llm import FakeLLMClient, get_llm

    class ValidModel(FakeLLMClient):
        async def chat(self, messages, json_schema=None):
            return json.dumps({"days": json.loads(messages[1].content)["default"]})

    app.dependency_overrides[get_llm] = lambda: ValidModel()
    result = client.post("/api/me/plans/generate", headers=profile(client))
    assert result.status_code == 200
    assert result.json()["mode"] == "hybrid"


def test_invalid_model_gets_two_retries_then_fallback(client):
    from app.main import app
    from app.llm import FakeLLMClient, get_llm

    class InvalidModel(FakeLLMClient):
        calls = 0

        async def chat(self, messages, json_schema=None):
            self.calls += 1
            return "{}"

    model = InvalidModel()
    app.dependency_overrides[get_llm] = lambda: model
    result = client.post("/api/me/plans/generate", headers=profile(client))
    assert result.json()["mode"] == "fallback"
    assert model.calls == 3


def test_provider_error_uses_fallback(client):
    from app.main import app
    from app.llm import FakeLLMClient, get_llm

    class Unavailable(FakeLLMClient):
        async def chat(self, messages, json_schema=None):
            raise TimeoutError()

    app.dependency_overrides[get_llm] = lambda: Unavailable()
    assert (
        client.post("/api/me/plans/generate", headers=profile(client)).json()["mode"]
        == "fallback"
    )


def test_safe_undo_preserves_newer_logs(client):
    headers = profile(client)
    first = client.post("/api/me/plans/generate", headers=headers).json()
    client.put("/api/me/profile", headers=headers, json={"goal": "A changed goal"})
    second = client.post("/api/me/plans/generate", headers=headers).json()
    assert second["id"] != first["id"]
    restored = client.post("/api/me/plans/undo", headers=headers)
    assert restored.status_code == 200
    assert restored.json()["days"] == first["days"]
    assert restored.json()["id"] > second["id"]


def test_guardrails_reject_model_changes_to_frozen_days_and_run_limit():
    from datetime import date
    import pytest
    from app.models import UserProfile
    from app.training import make_default, validate_plan
    today=date(2026,11,30)
    default,_,envelope=make_default(UserProfile(name='A',weekly_km=20,days_per_week=4),[],None,today)
    changed=[day.model_copy(deep=True) for day in default]
    changed[0].km=1
    with pytest.raises(ValueError,match='eingefroren'):validate_plan(changed,default,envelope,today)
    changed=[day.model_copy(deep=True) for day in default]
    changed[1].km=7;changed[1].kind='easy'
    with pytest.raises(ValueError,match='30 Prozent'):validate_plan(changed,default,envelope,today)


def test_guardrails_reject_blocked_days_and_adjacent_hard_sessions():
    from datetime import date
    import pytest
    from app.models import UserProfile
    from app.training import make_default, validate_plan
    today=date(2026,11,30)
    default,_,envelope=make_default(UserProfile(name='A',weekly_km=20,days_per_week=4),[],None,today)
    changed=[day.model_copy(deep=True) for day in default]
    changed[1].kind='tempo'
    with pytest.raises(ValueError,match='Gesperrter Tag'):validate_plan(changed,default,{**envelope,'blocked':['tue']},today)
    changed[1].kind='tempo';changed[1].km=5
    changed[2].kind='interval';changed[2].km=5
    changed[3].kind='rest';changed[3].km=0
    with pytest.raises(ValueError,match='direkt hintereinander'):validate_plan(changed,default,envelope,today)


def test_plan_exposes_actual_before_after_changes(client,monkeypatch):
    from datetime import date
    monkeypatch.setattr('app.routers.training.local_today',lambda:date(2026,12,1))
    headers=profile(client)
    client.post('/api/me/plans/generate',headers=headers)
    client.post('/api/me/sessions',headers=headers,json={'client_id':'diff','date':'2026-12-01','distance_km':4,'duration_min':26,'rpe':5,'pain_locations':['Knie']})
    result=client.post('/api/me/plans/generate',headers=headers).json()
    assert any(change['before']['km']>0 and change['after']['km']==0 for change in result['changes'] if change['date']>'2026-12-01')
