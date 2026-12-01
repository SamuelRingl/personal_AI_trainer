# Backend – Personal AI Trainer

FastAPI + SQLite (SQLModel) + Ollama.

## Setup (einmalig)

```bash
brew install uv              # Paketmanager (ersetzt venv + pip)
cd backend
uv sync                      # legt .venv an und installiert alles aus uv.lock
cp .env.example .env         # Einstellungen (Modell, DB, CORS)
ollama pull qwen2.5:0.5b     # oder das Modell aus .env
```

## Starten

```bash
uv run uvicorn app.main:app --reload
```

API-Doku: http://localhost:8000/docs

## Tests

```bash
uv run pytest
```

## Pakete hinzufügen

```bash
uv add <paket>          # Laufzeit
uv add --dev <paket>    # nur Entwicklung
```

## Struktur

| Datei | Inhalt |
|---|---|
| `app/main.py` | App, CORS, Router |
| `app/config.py` | Einstellungen aus `.env` |
| `app/db.py` | SQLite-Engine, Session, `create_all()` beim Start |
| `app/models.py` | Tabellen (`user_profile`) und API-Schemas |
| `app/deps.py` | `get_current_user` (vorerst Header `X-User-Id`, später Token) |
| `app/llm.py` | `LLMClient`-Interface, `OllamaClient`, `FakeLLMClient` |
| `app/routers/` | `health`, `users`, `chat` |

## Endpunkte

| Methode | Pfad | |
|---|---|---|
| GET | `/api/health` | Status + ob Ollama erreichbar ist |
| POST | `/api/users` | User/Profil anlegen |
| GET / PUT | `/api/me/profile` | Eigenes Profil lesen / ändern (Header `X-User-Id`) |
| POST | `/api/chat` | Chat, Antwort als SSE-Stream (`token` … `done` / `error`) |

## Trainingsablauf

Neue API-Endpunkte (Header `X-User-Id` wie bei Profilen):

| Methode | Pfad | Verhalten |
|---|---|---|
| GET / POST | `/api/me/sessions` | Läufe lesen/speichern; Client-ID pro Profil verhindert doppelte Übermittlungen |
| GET | `/api/me/plans/current` | Aktueller Wochenplan, sonst `null` |
| POST | `/api/me/plans/generate` | Validierten Wochenplan erzeugen oder nach neuen Eingaben anpassen |
| POST | `/api/me/plans/undo` | Vorherige Version erneut prüfen und als neue Version wiederherstellen |

Ein Lauf enthält `client_id`, `date` (ISO-Kalendertag), `distance_km`, `duration_min`, `rpe` (1–10), `pain_locations` (Liste). Gleicher Schlüssel mit anderem Inhalt ergibt 409. Zukunftsdatierte Läufe werden abgelehnt.

Die Woche ist Montag–Sonntag in Europe/Vienna. Neue Tabellen werden beim Start angelegt; bestehende Profile bleiben erhalten. Planung erfolgt ausdrücklich synchron (maximal 30 Sekunden Modellbudget). Ein initialer Modellversuch plus maximal zwei Korrekturen; bei Fehlern liefert der Code einen ebenfalls validierten Regelplan. Die Speicherung des Laufs ist davon getrennt.

Demo-Regeln: 4–6 verfügbare Lauftage, höchstens 30 % des angegebenen Wochenumfangs je zukünftigem Lauf, ein Ruhetag, keine zwei harten Einheiten hintereinander. Keine automatische Umfangssteigerung. Neue hohe Anstrengung (ab 8) reduziert den verbleibenden Umfang einmal um 20 %. Schmerzmeldungen der letzten sieben Tage setzen zukünftige Läufe aus; keine automatische Trainingsfreigabe. Bereits absolvierte Werte werden nicht nachträglich als gültige Empfehlungen umgedeutet. Vergangene Tage und heute bleiben für das Modell eingefroren.

Das ist eine lokale Einzelprozess-Demo: **ein Uvicorn-Worker**, keine öffentliche Bereitstellung. Ein Prozess-Lock serialisiert Profiländerungen, Trainingslogs und Planung. Mehrere Worker/Server benötigen DB-gestützte Nebenläufigkeitskontrolle und echte Authentifizierung. Der bestehende Profil-ID-Header ist keine Zugriffsabsicherung.

`OLLAMA_URL` kann einen entfernten Rechner bezeichnen. Dann werden Chatkontext und Planungsdaten dorthin übertragen. Es gibt keinen zusätzlichen Cloud-Anbieter und keine PII-Filter-/Freigabepipeline.
