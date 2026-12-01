# Schrittweise – Frontend

Responsive React/TypeScript-Anwendung für den Personal AI Trainer. Die Referenzen aus `../design/` wurden als echte Komponenten umgesetzt; die Gestaltung verwendet die vorhandenen Farben und lokal ausgeliefertes Barlow Condensed.

## Starten

Node.js 22.12+ oder 24 verwenden. Im Verzeichnis `frontend/`:

```bash
npm ci
npm run dev
```

Öffnen: http://127.0.0.1:5173. Auf der Startseite bewusst **Demo öffnen** oder ein Backend-Profil anlegen/öffnen. Kein automatischer Wechsel zu Beispieldaten bei Verbindungsfehlern.

Für echte Profile/Läufe muss das Backend auf `127.0.0.1:8000` laufen. Vite leitet `/api` dorthin weiter. Der Entwicklungsserver lauscht nur auf Loopback. Für eine Produktionsauslieferung braucht der statische Build einen SPA-Fallback und einen Reverse Proxy für `/api`; diese Demo wird nicht veröffentlicht.

```bash
npm test
npm run build
npm run preview
```

`preview` zeigt den Build, hat aber absichtlich keinen API-Produktionsproxy; für den vollständigen API-Ablauf den Entwicklungsserver verwenden. `npm exec prettier -- --write 'src/**/*.{ts,tsx,css}'` formatiert die Frontend-Dateien.

## Verfügbare Abläufe

- Profil und gesperrte Wochentage bearbeiten; lokale Profil-ID wieder öffnen.
- Heute, Wochenübersicht und versionierten Wochenplan ansehen; neu bewerten und vorherige Version nach Regelprüfung wiederherstellen.
- Lauf mit Distanz, Dauer, Anstrengung und Schmerzstellen speichern. Entwürfe bleiben bei Seitenwechseln erhalten. Nach Speicherung wird der Plan automatisch neu bewertet; ein Planungsfehler verwirft den Lauf nicht.
- Kraft-Demo: fünf Übungen, drei Sätze je Übung, Gewicht/Wiederholungen/Reserve, Satzkorrektur, Entwurf und abgeschlossene Trainings lokal speichern.
- Verlauf aus erfassten Läufen; echte und geplante Kilometer werden nicht vermischt.
- Chat mit lokaler Beispielantwort im Demo-Modus oder SSE-Streaming vom konfigurierten Backend/Ollama-Endpunkt.
- Externe Freigabe als zugänglicher Vorschau-Dialog. Es wird keine Cloud-Anfrage gesendet.

## Speicherung und Grenzen

Demo-Profil, Demo-Läufe, Krafttrainings und Entwürfe liegen in `localStorage` dieses Browsers. Im Backend-Modus liegen Profil/Läufe/Pläne in SQLite; dort wird weiterhin eine Profil-ID statt echter Anmeldung verwendet. Krafttraining ist in beiden Modi eine browserlokale Demo und fließt nicht in den Laufplan ein. Browserdaten sind kein Backup. Chatnachrichten bleiben nur bis zum Verlassen des Chats erhalten.

Planungsregeln sind vereinfachte, ausdrücklich dokumentierte Demo-Heuristiken. Keine medizinische Sicherheitsgarantie. Aktuell 4–6 verfügbare Lauftage, keine automatische Umfangssteigerung, keine automatische Wiederaufnahme nach Schmerzpause. Datei-/Sprachimport, Cloud-Dienst, Trainingsänderung durch freien Chat und Offline-Synchronisation sind nicht angebunden. Die App hat noch keinen PWA-Service-Worker.

## Designverbesserungen

- Klare Trennung von Demo und Backend, keine versteckten Beispieldaten.
- Datengrundlage und Erzeugungsmodus statt unbelegter Konfidenz-Prozente.
- Bei Schmerzen keine automatisch ausgesprochene Laufempfehlung.
- Fünf mobile Navigationseinträge machen Krafttraining direkt erreichbar; Desktop mit Seitenleiste und Coach-Bereich.
- Berechnetes Durchschnittstempo, persistente Entwürfe und automatische Planprüfung nach dem Lauf reduzieren doppelte Eingaben.
- Native Dialoge mit Escape/Fokusverwaltung, beschriftete Felder, reduzierte Bewegung und lokal ausgelieferte Schrift.
