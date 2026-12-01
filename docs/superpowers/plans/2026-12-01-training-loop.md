# Trainingsablauf und vollständiges Frontend

## Freigegebener Rahmen
Lokale Demo, hybrider Planer und vollständiges responsives Frontend nach design/. Keine Veröffentlichung. Ein Demo-Profil; bestehender Header ist keine echte Authentifizierung.

## Reihenfolge
- [x] Repository lesen, vorhandenen Stand prüfen, separaten lokalen Branch erstellen.
- [x] Ausführbare Frontend-Grundlage mit React, TypeScript, Router und Query-Client.
- [x] Domänenlogik mit Verhaltenstests: Datumsgrenzen, idempotente Logs, Wochenplanung, Schmerz/Anstrengung, Rückgängig, Kraftprogression.
- [x] Vollständige Navigation und Seiten: Heute, Plan, Lauf eintragen, Kraft, Kraftlog, Coach, Freigabe, Verlauf, Profil.
- [x] Backend: Trainingslogs und versionierte Planung; vorhandenen Chat und Profile anbinden.
- [x] Eindeutiger expliziter Demo-Modus für lokal gespeicherte Beispieldaten; kein stiller Fallback bei API-Fehlern.
- [x] Responsive Gestaltung, Tastaturbedienung und Fehler-/Leer-/Ladezustände prüfen.
- [x] Tests, Typprüfung, Build, Browserabläufe; README und tatsächliche Grenzen dokumentieren.

## Abgleich mit dem ursprünglichen Implementierungsplan

Die Haken gelten für den vereinbarten lokalen Demo-Umfang. Offene Modellprüfung und spätere Erweiterungen sind separat aufgeführt.

1. [x] **Arbeitsstand und Grundlage:** eigener lokaler Branch, gespeicherter Plan, Python-Umgebung aus dem Lockfile, bestehende Tests berücksichtigt, Startanleitungen vorhanden.
2. [x] **Speicherung:** Trainingslogs und Planversionen in SQLite; Validierung, Profilzuordnung und Schutz vor doppelten Übermittlungen.
3. [x] **Regelplaner und Guardrails:** Wochenrahmen, Ruhetage, gesperrte Tage, Umfangsgrenzen, Reaktion auf hohe Anstrengung und Schmerzen; widersprüchliche Vorgaben werden gemeldet.
4. [x] **Hybrid-Implementierung:** Ollama-Structured-Output, Schema-/Regelprüfung, höchstens zwei Korrekturversuche und 30 Sekunden Modellbudget; gültiger Ersatzplan bei Fehlern.
   - [x] Gültige und ungültige Modellantworten sowie Providerfehler mit Test-Clients geprüft.
   - [ ] Ende-zu-Ende-Prüfung mit einem echten Ollama-Modell einschließlich Qualität und Latenz.
5. [x] **Anpassung und Erklärungen:** automatische Neubewertung nach gespeichertem Lauf, konkrete Vorher-/Nachher-Änderungen, gespeicherte Gründe und erneut geprüftes Rückgängig.
6. [x] **Erweitertes Frontend:** Heute, Plan, Laufprotokoll, Kraftübersicht und Satzerfassung, Coach, Freigabe-Vorschau, Verlauf und Profil; responsive Navigation und expliziter Demo-Modus.
   - [x] Kraft-Demo einschließlich Entwurf, Satzkorrektur, Progressionsanzeige und browserlokaler Speicherung.
   - [ ] Krafttraining serverseitig speichern und in den Laufplan integrieren — spätere Erweiterung, nicht Teil der freigegebenen Demo.
7. [x] **Prüfung:** Backend-/Frontend-Tests, Typprüfung, Build, unabhängiges Review und Browserabläufe bei Handy-/Desktopgröße. Letzter dokumentierter Prüflauf: 20 Backend- und 9 Frontend-Tests bestanden.
8. [x] **Übergabe:** README, Startanleitung, dokumentierte Grenzen und abgearbeiteter Plan vorhanden.
   - [ ] Änderungen committen und gegebenenfalls pushen/mergen — noch nicht erfolgt; kein Bestandteil der bisherigen Veröffentlichungserlaubnis.

## Noch offen außerhalb des Demo-Umfangs
- [ ] Echte Anmeldung und abgesicherter Mehrnutzerbetrieb.
- [ ] Dauerhafte Chat-Historie und Planänderungen direkt aus dem freien Chat.
- [ ] GPX/FIT-Import und Spracheingabe.
- [ ] PWA-Service-Worker und Offline-Synchronisation.
- [ ] Tatsächlicher Cloud-Fallback mit Datenfilterung und verbindlicher Freigabe; aktuell nur Dialog-Vorschau.
- [ ] Persona-/Modellvergleich und weitergehende Trainingsadaption einschließlich automatischer Umfangssteigerung.
- [ ] Gruppenentscheidung zum ADR formell festhalten und Architekturdiagramm/Folien aktualisieren.

## Entscheidungen
- Vollständiges Frontend ist durch Nutzererweiterung eingeschlossen. Krafttraining bleibt im ersten Stand eine eindeutig beschriftete lokale Demo, bis eine fachliche Backend-Spezifikation existiert.
- Keine vorgetäuschten Dateiimporte, Sprach- oder Cloudfunktionen. Externe Freigabe kann als Vorschau betrachtet werden; es wird nichts versendet.
- Bestehende Design-Tokens bleiben erhalten. Schrift und Icons werden lokal ausgeliefert; keine fremden Font-Anfragen mit Trainingsdaten.
- CSS-Tokens und eigene kleine zugängliche Komponenten statt eines zusätzlichen UI-Frameworks: die vorhandenen Entwürfe bestehen aus individuellen einfachen Komponenten.
- Schmerzmeldungen setzen zukünftige Laufeinheiten aus. Datengrundlage ersetzt unbelegte Konfidenzwerte; keine medizinische Sicherheitsgarantie.
- Bisheriger Umfang wird nicht automatisch gesteigert. Anstrengung ab 8 reduziert verbleibenden Umfang um 20 Prozent (Demo-Heuristik).
- Laufdaten und Planerzeugung sind getrennt. Speicherung bleibt bei Modellfehler erhalten.

## Prüfung
Verhaltenstests für Regeln und Versionierung, Backend-API-Tests, Frontend-Build und Browserprüfung bei 390 und 1440 Pixeln. Echte Ollama-Prüfung nur falls ein Dienst vorhanden ist; Fake-Tests separat kennzeichnen.

## Tatsächliche Prüfergebnisse
- Backend: 20 pytest-Tests bestanden, mit unverändertem uv.lock synchronisiert. Eine vorhandene Starlette/httpx-Deprecation-Warnung, keine Testfehler.
- Frontend: 9 Vitest-Tests bestanden; TypeScript-Prüfung und Vite-Produktionsbuild bestanden.
- npm-Audit der Laufzeitabhängigkeiten: 0 gemeldete Schwachstellen. Kein umfassendes Security-Audit.
- Browser (390 × 844 und 1440 × 1000): Demo-Einstieg, Laufentwurf mit internem Seitenwechsel, Speichern und automatische Plananpassung, Chat und Freigabe mit Escape geprüft.
- Kraft-Demo: 15 Sätze über 5 Übungen, Entwurf nach Reload wiederhergestellt, Training im Verlauf gespeichert.
- Echte API mit separater temporärer SQLite-QA-Datenbank: Profil anlegen, ersten Plan erzeugen, Schmerzlauf speichern, Zukunft pausieren, unzulässiges Undo blockieren und Zustand nach Reload erhalten.
- Unabhängiges Review: wiederholte Belastungsreduktion, zusätzliche Lauftage, Profiländerung während Planung, Demo-Undo und verlorene Laufentwürfe korrigiert. Regressionstests für die fachlichen Fehler ergänzt.
- Kein echtes Ollama-Modell verfügbar. Hybridpfad mit Fake-Client und Structured-Output geprüft; echte Modellqualität/Latenz nicht geprüft.

## Bewusste Grenzen
Keine automatische Umfangssteigerung oder medizinische Bewertung. Kraftdaten bleiben browserlokal. Datei-/Sprachimport, Cloud-Anbindung, PWA-Service-Worker und Offline-Synchronisation fehlen weiterhin; keine funktionslosen Buttons dafür. Keine Veröffentlichung, kein Push oder Merge.

- Frischer Produktionsbuild: alle acht Hauptansichten ohne JavaScript-Laufzeitfehler und ohne horizontalen Überlauf bei 390 px geprüft. Finale Screenshots unter `output/playwright/` (ignorierte QA-Artefakte). QA-Server und Browser danach beendet.
