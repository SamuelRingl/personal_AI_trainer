# Vorgeschlagene Guardrails für den Personal AI Running Coach

**Dateiname bewusst wie angefragt: `gardrails_propesed.md`.**

**Stand:** 1. Dezember 2026 · **Version:** 0.1 · **Status:** fachlicher und technischer Vorschlag, noch nicht implementiert oder klinisch validiert.

Dieses Dokument legt fest, welche Trainingspläne der Coach vorschlagen darf, wann er reduzieren oder pausieren muss und was das Sprachmodell entscheiden darf. Es verbindet eine gezielte Literaturauswertung mit konkreten Produktparametern, Datenanforderungen und Abnahmefällen. Keine untersuchte Quelle validiert den hier entworfenen Gesamtalgorithmus oder garantiert verletzungsfreies Training.

## 1. Geltungsbereich und wichtigste Entscheidungen

Zielgruppe sind Erwachsene ab 18 Jahren im Freizeitlaufsport: Einstieg, regelmäßiges Laufen und wettkampforientierte Vorbereitung. Besondere Anforderungen durch Alter, Behinderung oder gut eingestellte Erkrankungen rechtfertigen keine pauschale Ausgrenzung; sie müssen in einem tatsächlich unterstützten Planungsmodell abgebildet sein. Die erste automatische Ausbaustufe umfasst Einstieg und Erhaltung/Aufbau bei unauffälligem Screening. Wettkampf-, Kraft- und Wiedereinstiegsmodule sind unten konkret spezifiziert, benötigen aber jeweils die genannten Voraussetzungen.

Nicht autonom unterstützt werden medizinische Rehabilitation, akute Erkrankungen/Verletzungen, nicht ausreichend geklärte relevante Vorerkrankungen, Schwangerschaft/Frühphase nach Geburt, Minderjährige sowie Ultra-, Höhen- und extremes Trailtraining. Hier darf der Coach allgemeine Informationen geben oder vorhandene professionelle Vorgaben verwalten, jedoch keine fehlende Betreuung durch einen selbst erzeugten Plan ersetzen. Diese Abgrenzung ist eine **Produktentscheidung**, kein Urteil darüber, ob die Personen Sport treiben dürfen.

Die vorgeschlagene Architektur bleibt hybrid: Code bestimmt den zulässigen Belastungsrahmen, ein versionierter Vorlagenbestand liefert Trainingsschritte, das LLM wählt begründete Varianten innerhalb des Rahmens. Der deterministische Validator prüft auch den Standardplan.

Die wesentlichen Änderungen gegenüber der Demo:

- Keine allgemeine wissenschaftliche Behauptung zu „+10 % pro Woche“ oder „Long Run höchstens 30 % der Woche“.
- Die Einzellauf-Historie, Beschwerden und tatsächliche Belastungsreaktion erhalten eigene Regeln.
- Keine zwingenden vier Lauftage; ein Lauf-Geh-Einstieg ist möglich.
- RPE 8 löst eine Kontextprüfung aus, keine automatische 20-%-Kürzung.
- Medizinische Sperren und ungeklärte Beschwerden laufen nicht allein nach Kalender ab.
- Noch nicht begonnene Einheiten **heute** dürfen bei neuen Warnmeldungen entfallen. Unveränderlich sind absolvierte Leistungen, nicht gefährlich gewordene Empfehlungen.

## 2. Wie die Evidenz zu lesen ist

### 2.1 Kennzeichnung jeder Regel

| Kürzel | Bedeutung | Beispiel |
|---|---|---|
| D | Direkte Empfehlung einer angegebenen Leitlinie/eines Konsenses | Training bei relevanten Warnsymptomen unterbrechen und medizinisch abklären |
| A | Fachliche Ableitung aus einer Studie | Einzellaufspitzen anhand der 30-Tage-Historie prüfen |
| P | Eigene, explizite Produktentscheidung | Aus dem Warnsignal eine automatische 110-%-Planungsgrenze machen |
| T | Technische Integritäts-/Produktregel | LLM-Ausgabe serverseitig validieren, keine fremden Profildaten verwenden |

Ein hartes Softwarelimit kann P sein: „hart“ beschreibt seine Durchsetzung, nicht seine wissenschaftliche Evidenz. Zahlen aus Studien sind keine automatisch gültigen persönlichen Sicherheitsgrenzen. Die Bewertungen im Quellenkatalog sind qualitative Einordnungen, keine nachträglich durchgeführte formale GRADE-Bewertung.

### 2.2 Recherche und Grenzen

Recherchezeitraum dieser Ausarbeitung: 1. Dezember 2026. Gesucht wurde über Websuche in PubMed, Verlagsseiten, institutionellen Repositorien und offiziellen Angeboten von IOC, ACSM, NHS, CDC/HHS, AHA, World Athletics und B.A.A. Suchthemen waren Laufbelastung/Verletzungen, preparticipation screening, return to running, respiratory infection/return to sport, REDs, heat/hyponatraemia, intensity distribution, tapering, running economy/strength und sports nutrition. Die bereits zuvor gefundenen Arbeiten wurden anhand zugänglicher Originaltexte vertieft.

Eingeschlossen wurden Originalstudien, Originalpublikationen von systematischen Synthesen, Fachkonsense und nachvollziehbare offizielle Praxisinformationen. Blogs, Influencer-Tipps und reine Presseberichte dienen nicht als Regelgrundlage. Frei lesbare Vorlagen wurden auf Startanforderungen, innere Konsistenz und erkennbare Nutzungsbeschränkungen geprüft. Es wurden weder alle Datenbanken systematisch durchsucht noch sämtliche eingeschlossenen Primärstudien jeder Meta-Analyse neu bewertet. Zugriffsgrenzen stehen bei jeder Quelle; nicht zugängliche Bücher gelten nicht als ausgewertet.

### 2.3 Zentrale fachliche Befunde

| Frage | Belastbare Aussage | Was daraus ausdrücklich nicht folgt |
|---|---|---|
| Wöchentliche Steigerung | Ein Anfänger-RCT fand keinen Vorteil des untersuchten 10-%-Programms. [S02](#s02) | Jede höhere Steigerung sei sicher; 10 % seien bewiesener Schutz |
| Einzelne lange Läufe | Eine große Kohorte fand höhere Überlastungsverletzungsraten bei Einzellaufspitzen >10 % über der 30-Tage-Referenz. [S01](#s01) | ≤10 % garantiere Sicherheit; mehrere solche Sprünge seien unproblematisch |
| Belastungsmonitoring | Verlauf und individuelle Reaktion gehören zusammen. [S03](#s03) | Ein ACWR-, RPE- oder Uhrwert diagnostiziere Übertraining |
| Intensitätsverteilung | Ein kleiner Vergleich bei erfahrenen Freizeitläufern beweist keine universelle optimale Verteilung. [S16](#s16) | Jede Person müsse exakt 80/20 trainieren |
| Wiedereinstieg | Kriterien und Verlauf sind wichtiger als ein fixes Enddatum. [S05](#s05), [S08](#s08), [S09](#s09) | Eine symptomfreie Selbstauskunft ersetze jede notwendige medizinische Freigabe |
| Schlaf | Individuelle Bedürfnisse und Tagesfunktion sind relevant. [S18](#s18) | Unter sieben Stunden bestehe ein validiertes Trainingsverbot |
| Taper | Umfangsreduktion kann Ausdauerleistung verbessern. [S19](#s19) | Ein bestimmter Prozentsatz sei ein Sicherheitslimit oder für alle optimal |
| Kraft | Krafttraining kann Kraft/Funktion und bei trainierten Läufern Laufökonomie verbessern. [S21](#s21), [S22](#s22) | Hohe Lasten seien ein sinnvoller unbetreuter Einstieg oder garantierten Verletzungsprävention |

## 3. Datenvertrag vor der Planung

Ein fehlender Wert bleibt `unknown`. Er wird weder zu `false` noch zu „gesund“, „ausgeruht“ oder null Training umgedeutet. Ein unbekanntes Nullprotokoll ist von einer ausdrücklich bestätigten lauffreien Woche zu unterscheiden.

| Datenbereich | Benötigte Information | Verwendung / Verhalten bei Lücke |
|---|---|---|
| Profil | Volljährigkeit, Erfahrung, verfügbare Tage, Sperrtage, Zeitzone | Passenden Modus wählen; keine Planung auf gesperrte Tage |
| Ziel | Gesundheit/Ankommen/Leistung, Distanz, optional Datum und Wunschzeit | Ziel ist Wunsch, keine gemessene Fähigkeit |
| Screening | Bisherige Aktivität, relevante bekannte Erkrankungen, Warnsymptome, angestrebte Intensität, vorhandene fachliche Vorgaben | Ungeklärte relevante Antwort → Screeningstatus offen |
| Historie | Datum, Sportart, Lauf-/Gehanteile soweit bekannt, km, Minuten, geplante/erlebte Anstrengung, Vollständigkeit | Keine datenabhängige Progression bei unvollständiger Referenz |
| Rückmeldung | Beschwerden während/nach der Einheit und am Folgetag, Erholung, unerwartete Anstrengung | Aufbauschritt nur bei vorliegender Rückmeldung als vertragen werten |
| Beschwerdeepisode | Beginn, Verlauf, Funktionsbeeinträchtigung, offen/geklärt, fachliche Einschränkungen | Separater Zustand; nicht aus dem Log-Alter ableiten |
| Andere Belastung | Kraft, andere Ausdauersportarten, körperlich belastende Termine freiwillig | Erholungsbedarf beachten; keine frei erfundenen Umrechnungen in Lauf-km |
| Umwelt | Vom Nutzer gemeldete Bedingungen; bei Integration Ort, Zeit, Quelle und Alter der Wetterdaten | Ohne Wetterdaten keine Aussage „Bedingungen geprüft“ |
| Optional | Schlaf, Müdigkeit, verlässliche Leistungsdaten, Herzfrequenz | Daten minimieren; fehlende optionale Werte allein sperren nicht jeden lockeren Lauf |

Gesundheitsdaten nur mit klarer Zweckbindung und Zugriffsschutz erfassen. Vollständige Arztbriefe, Diagnosedetails, Gewicht oder Zyklusdaten sind nicht pauschal Pflicht. Für professionelle Vorgaben reichen oft Belastungsbeschränkung, Zeitraum, Herkunft und dokumentierter Status. Eine Nutzerangabe „ärztlich besprochen“ bleibt als Selbstauskunft erkennbar.

### 3.1 Abgeleitete Werte

- `history_complete`: ausdrücklich bestätigte Vollständigkeit für das jeweilige Referenzfenster.
- `L30`: längste tatsächlich absolvierte, plausibilisierte kontinuierliche Laufeinheit an den 30 Kalendertagen **vor** dem Entscheidungszeitpunkt, ohne bekannte ungeklärte Unverträglichkeit. Geplante Läufe zählen nicht. Warm-up und Cool-down derselben Einheit gehören dazu; Importsegmente dürfen keine längere Gesamtbelastung verstecken. Geplante Lauf-Geh-Einheiten oder reine Gehstrecken sind ohne eigene Transferregel **keine** kontinuierliche Laufreferenz. Diese zusätzliche Referenzselektion ist P; sie entspricht nicht exakt der Expositionsdefinition der Kohortenstudie.
- `B`: für regelmäßige Läufer konservativer Umfangsanker = Minimum aus letzter vollständiger abgeschlossener Wochenlaufdistanz und Median der vier vollständigen abgeschlossenen Wochen. Nur für repräsentatives reguläres Training; nach Krankheit, Taper, längerer Pause oder unvollständigen Daten stattdessen passenden Modus wählen. Diese Formel ist P.
- `session_load`: Minuten × einheitlich verankerte Session-RPE als optionaler Verlaufshinweis. Keine diagnosefähige Skala, kein universeller ACWR-„grüner Bereich“.
- `demanding`: Tempo/Intervalle/Wettkampf, ungewohnt langer Lauf oder belastendes Bein-Krafttraining. Ein langes Training wird nicht durch das Label `easy` automatisch erholungsneutral.
- `next_allowed_step`: nächster zulässiger Vorlagenschritt, erst nach tatsächlichem Abschluss und erforderlicher Rückmeldung. Wiederholtes Öffnen der App erzeugt keinen weiteren Fortschritt.
- `target_block_rpe`: beabsichtigte Anstrengung eines einzelnen Belastungsblocks; getrennt von `target_session_rpe_range` für die erwartete Gesamtanstrengung einschließlich Ein-/Auslaufen und Pausen. `session_rpe` ist die tatsächlich erhobene Gesamtanstrengung. Nur identische Bezugsgrößen dürfen miteinander verglichen werden.

## 4. Priorität und Zustandsmodell

| Priorität | Zustand | Zulässige Ausgabe | Wechselbedingung |
|---|---|---|---|
| 0 | `urgent_stop` | Aktuelle Belastung stoppen; bei akut schweren Symptomen sofortige medizinische Hilfe empfehlen; kein Trainingsvorschlag | Medizinische Beurteilung, dokumentierter neuer Status; kein LLM-Reset |
| 1 | `medical_hold` | Kein autonomer Lauf-/Belastungsplan; vorhandene fachliche Vorgaben berücksichtigen | Erforderliche Abklärung/Freigabe und Grenzen dokumentiert |
| 2 | `symptom_hold` | Ungeklärte Laufeinheiten zurückhalten, gezielte Klärung; keine Ersatzintervalle auf dem Rad | Episode fachlich oder im dafür geeigneten nichtmedizinischen Klärungspfad bearbeitet |
| 3 | `screening_pending` | Relevante Angaben erfragen; nur klar gekennzeichnete allgemeine Information | Screening vollständig; bei Auffälligkeit höhere Priorität |
| 4 | `history_limited` | Geeigneter Einstiegs-/Beobachtungsplan nach geklärtem Screening, keine Historie erfinden | Verlässliche Grundlage für anderen Modus |
| 5 | `return_to_run` | Individueller vorgegebener Wiedereinstieg, bei medizinischem Anlass nur im erlaubten Betreuungsrahmen | Festgelegte Kriterien erfüllt und Reaktion dokumentiert |
| 6 | `recovery_adjusted` | Keine neue hohe Belastung; halten, reduzieren oder pausieren | Aktuelle Erholung wieder ausreichend, keine höhere Sperre |
| 7 | `regular` / `race_preparation` / `taper` | Vorlagen- und rahmengebundene Planung | Bei neuen Daten jederzeit neu bewerten |

Mehrere Gründe werden parallel gespeichert. Ein Zustandswechsel beseitigt keine andere aktive Sperre. Gesundheitsstatus wird vor **Erzeugen, Abrufen, Starten und Wiederherstellen** eines Plans geprüft. Das Aktivitätsprotokoll bleibt unverändert; eine veraltete Empfehlung wird als ausgesetzt markiert. Nicht jede Regelverletzung ist medizinisch: `infeasible_constraints` bedeutet beispielsweise, dass Tage und Umfang nicht zusammenpassen.

### 4.1 Zuordnung und Aufhebung von Gesundheitssperren

Die folgende Routinglogik ist P und benötigt die fachliche Prüfung aus Abschnitt 11. Sie ist kein diagnostischer Fragebogen. Freitextmeldungen werden nicht allein durch einen LLM-Klassifikator als harmlos eingestuft; unklare relevante Hinweise führen zur Rückfrage und zwischenzeitlichen Zurückhaltung der Belastung.

| Eingang | Zustand / unmittelbare Folge | Wer beziehungsweise was den nächsten Schritt erlaubt |
|---|---|---|
| Aktuell schwere/anhaltende Brustbeschwerden, schwere Atemnot, Bewusstseinsstörung oder vergleichbar akuter Zustand | `urgent_stop`; keine weitere Belastung, akute Hilfe empfehlen | Medizinische Beurteilung; danach gegebenenfalls `medical_hold`, nicht direkt regulär |
| Neue kardiorespiratorische Warnsymptome ohne akute schwere Ausprägung; komplizierter Infekt; bestätigte Verletzung mit offener Belastungsfreigabe | `medical_hold` | Erforderliche medizinische/physiotherapeutische Entscheidung und individuelle Vorgaben dokumentieren; keine Aufhebung durch Selbstauskunft allein |
| Neue unklare Laufbeschwerde ohne erkennbare Warnsymptome | `symptom_hold`; strukturierte Klärung | Zunehmend/fokal/wiederkehrend, Schwellung, verändertes Laufen oder Alltagsbeeinträchtigung → professionelle Beurteilung und gegebenenfalls `medical_hold`; sonst eingeschränkter Pfad unten |
| Ausschließlich vorübergehende diffuse Muskelbeschwerden nach ungewohnter Belastung, keine fokalen/wachsenden Symptome, keine Funktionsbeeinträchtigung, keine bekannte ungeklärte Verletzung und kein Warnsymptom | Zunächst `symptom_hold`/`recovery_adjusted` | Nach ausdrücklich gemeldeter vollständiger Beschwerderückbildung und normaler Alltagsfunktion höchstens vertraute leichte Belastung; kein Aufbauschritt. Bei Wiederkehr erneut stoppen/abklären. Das ist keine Diagnose „Muskelkater“ oder medizinische Freigabe |
| Unkomplizierter leichter Atemwegsinfekt ohne Warnsymptom oder offene medizinische Sperre | `symptom_hold` | Nur der begrenzte Prä-Check-/Versuchs-/Nachkontrollpfad G04; bei Auffälligkeit keine Selbstfreigabe |
| Auffällige Hinweise auf Energieunterversorgung ohne bereits bestätigte medizinische Einschränkung | `recovery_adjusted`, keine Steigerung/Abnehmziele | Fachliche Klärung der relevanten Hinweise; bei bestätigtem REDs nach individuellem professionellem Plan |

Jede Aufhebung speichert Auslöser, beantwortete Klärungspunkte, Entscheider/Herkunft, Zeitpunkt und verbleibende Vorgaben. Eine als erforderlich markierte professionelle Abklärung bleibt erforderlich, bis sie dokumentiert bearbeitet ist. Ein Nutzer kann seine Lage aktualisieren, eine ungeklärte medizinische Sperre aber nicht mit „trotzdem trainieren“ entfernen.

## 5. Regelkatalog mit Auslöser, Reaktion und Aufhebung

### G01 – Passender Anwendungsbereich und Eingangsscreening

**Klasse:** D/P · **Quellen:** [S04](#s04), [S14](#s14).

**Wenn** relevante Screeningangaben fehlen, **dann** kein individueller progressiver Laufplan. Bei bislang inaktiven Personen mit bekannter relevanter Erkrankung erforderliche medizinische Abklärung vorsehen. Bei bereits aktiven beschwerdefreien Personen mit Erkrankung differenzieren: vorhandene Vorgaben und gewünschte Intensität berücksichtigen, nicht automatisch jede Bewegung untersagen. Alter allein erzeugt keine Arztpflicht.

**Aufhebung:** Angaben geklärt und gegebenenfalls erforderliche Vorgaben dokumentiert; keine offene höher priorisierte Sperre. Für nicht unterstützte Spezialgruppen keine stille Anwendung des Standardalgorithmus.

### G02 – Warnsymptome haben Vorrang vor allen Trainingszielen

**Klasse:** D/P · **Quellen:** [S04](#s04), [S10](#s10), [S11](#s11).

**Wenn** neue Brustbeschwerden **in Ruhe oder unter Belastung**, Ohnmacht, ungewöhnliche Atemnot in Ruhe/bei leichter Belastung oder andere relevante Warnsymptome gemeldet werden, **dann** Belastung stoppen und medizinische Beurteilung veranlassen. Bei aktuell schweren/anhaltenden Symptomen oder Bewusstseinsstörung akute Hilfe empfehlen. Der Coach stellt keine Differentialdiagnose.

**Aufhebung:** Nach erforderlicher medizinischer Beurteilung, nicht durch „fühle mich wieder gut“, einen normalen Uhrenpuls oder ein Rennen am nächsten Tag. Auch noch nicht begonnene Einheiten heute werden zurückgehalten.

### G03 – Beschwerden als offene Episode behandeln

**Klasse:** D/A/P · **Quellen:** [S08](#s08), [S09](#s09), [S24](#s24).

**Wenn** neue fokale, zunehmende, wiederkehrende oder funktionell einschränkende Laufbeschwerden auftreten, **dann** betroffene Laufbelastung abbrechen/zurückhalten und die Episode klären; bei Persistenz, Verschlechterung oder Alltagsbeeinträchtigung professionell beurteilen lassen. Unspezifischer Muskelkater ist nicht automatisch eine Verletzung; die App darf aber ohne Klärung keinen harmlosen Muskelkater diagnostizieren.

**Aufhebung:** Dokumentierte Klärung mit passenden individuellen Kriterien. Bei bestätigter Verletzung gilt der betreute Rückkehrplan. Ein Schmerzscore ≤3, schmerzfreies Gehen oder Ablauf von sieben Tagen ist **keine universelle Freigabe**. Erkenntnisse zu tibialen Knochenstressverletzungen gelten nicht pauschal für Sehnen oder Muskeln.

### G04 – Infekt und Rückkehr nach Infekt

**Klasse:** D/P · **Quelle:** [S05](#s05).

**Wenn** Fieber, erhebliches Krankheitsgefühl oder relevante systemische/Brust-/Atembeschwerden bestehen, **dann** reguläres Lauftraining aussetzen; komplizierte Verläufe ärztlich beurteilen lassen. Kein Freigabeautomatismus anhand einer festen fieberfreien Tageszahl oder des „neck check“.

**Aufhebung:** Vor einem Versuch müssen lokale Beschwerden abgeklungen oder nur sehr mild sein; die relevanten Symptome des IOC-Prä-Checks dürfen nicht vorliegen: insbesondere kein Fieber/systemisches Krankheitsgefühl, keine ungewöhnliche Erschöpfung, Brust-/Atembeschwerden oder auffälliges Herzrasen/Schwindel. Begleiterkrankungen müssen berücksichtigt sein; bei schwerem/kompliziertem Verlauf ist die klinische Entscheidung erforderlich. Für geeignete leichte Fälle beschreibt das IOC Beurteilung nach 10–20 Minuten bei 60–70 % **üblicher Intensität**, nicht HFmax. Auffälligkeiten währenddessen, unmittelbar danach oder bis 24 Stunden danach → stoppen und abklären. Erst nach dokumentierter unauffälliger Reaktion weiter steigern. Eine medizinische Sperre wird dadurch nicht selbstständig aufgehoben.

### G05 – Energieverfügbarkeit und auffälliges Essverhalten

**Klasse:** D/A/P · **Quellen:** [S06](#s06), [S07](#s07).

**Wenn** starke Restriktion, problematisches Essverhalten oder eine auffällige Kombination aus Erschöpfung, Zyklusveränderungen, wiederkehrenden Knochenstressverletzungen und unzureichender Versorgung berichtet wird, **dann** keine automatische Belastungssteigerung und keine Kaloriendefizit-/Gewichtsverlustziele. Qualifizierte medizinische und ernährungsfachliche Beurteilung empfehlen.

**Aufhebung:** Geklärte Situation beziehungsweise professioneller Belastungs-/Versorgungsplan. Kein automatischer REDs-Befund, keine eigene CAT2-Ampel, keine universelle kcal/kg-Grenze. Ein einzelnes unspezifisches Symptom beweist REDs nicht. Wegen der Korrektur von 2024 werden CAT2-Grenzwerte hier nicht abgeschrieben.

### G06 – Anfänger trainieren nach Zeit und verträglichen Stufen

**Klasse:** D/P · **Quellen:** [S13](#s13), [S14](#s14).

**Wenn** keine regelmäßige verträgliche Laufbasis besteht, **dann** Einstiegsmodus: kurze Lauf-Geh-Abschnitte, angenehme Anstrengung, höchstens drei Laufeinheiten/Woche im automatischen Standard und ein lauffreier Tag zwischen Läufen. Bei nur ein bis zwei verfügbaren Tagen Programm verlängern. Keine Zwangskilometer, keine zusätzlichen Tempo-/Maximaltests.

**Fortschritt:** Ein Vorlagenschritt wird nach tatsächlichem verträglichem Abschluss weitergeschaltet, sonst wiederholt oder reduziert. Die neun NHS-Wochen sind kein persönlicher Terminzwang; 30 Minuten kontinuierliches Laufen garantieren keine 5 km. Prozentgrenzen für kontinuierliche km-Steigerung werden nicht auf winzige Laufanteile mechanisch angewandt.

### G07 – Historie vor Wunschumfang

**Klasse:** A/P · **Quellen:** [S03](#s03), [S14](#s14).

**Wenn** ein regelmäßiger Läufer neu einsteigt oder den Umfang ändern möchte, **dann** Grundlage gemäß Abschnitt 3 bestimmen. Ungeprüfte Profilangaben wie `weekly_km=50` sind keine nachgewiesene Belastbarkeit. Unterbrechungen und nicht repräsentative Wochen müssen vor der Berechnung erklärt werden.

**Aufhebung begrenzter Datenlage:** bestätigte Historie und Rückmeldungen, nicht allein 28 vergangene Tage. Bei unklarer Basis konservative Beobachtungsphase mit bestätigten vertrauten Einheiten; keine erfundene Durchschnittsperson.

### G08 – Einzellaufspitze begrenzen, ohne „sicher“ zu behaupten

**Klasse:** A/P · **Quelle:** [S01](#s01).

**Wenn** bei regelmäßigen Läufern ein geplanter Trainingslauf `> 1,10 × L30` wäre, **dann** automatische Standardempfehlung kürzen oder Aufbau verlängern. `L30` muss vollständig/plausibel sein; null/fehlend ist kein gültiger Nenner. Die Referenz wird zu Beginn des Aufbauschritts fixiert; höchstens ein neuer Längenrekord je sieben Tage. Zwischenzeitliche Planerzeugung darf kein Kettenwachstum auslösen.

**Grenze:** Distanz erfasst weder Tempo noch Höhenmeter. Auch darunter bleibt Risiko; kein genauer individueller Risikoprozentsatz. Wettkämpfe erhalten keinen stillen Ausnahme-Pass: Ein darüber hinausgehendes Rennen wird als außerhalb der automatischen Empfehlung markiert und separat beurteilt. Die App fordert keine fast vollständige Marathondistanz als „Qualifikation“.

### G09 – Aufbau nur nach dokumentierter Verträglichkeit

**Klasse:** A/P · **Quellen:** [S02](#s02), [S14](#s14).

**Wenn** Aufbau vorgesehen ist, **dann** nur nach zwei unmittelbar aufeinanderfolgenden, abgeschlossenen und bestätigten verträglichen regulären Trainingswochen **auf der aktuellen Stufe**, ohne offene Sperre und mit passender Erholung. Der Standard erhöht höchstens eine Hauptdimension pro Schritt: Umfang, Häufigkeit oder Intensität. Eine kleine Umfangssteigerung ist optional, kein Wochenauftrag.

**Zählerlogik (P):** Nach jedem erhöhten Aufbauschritt beginnt der Nachweis auf der neuen Stufe bei null. Eine Woche zählt nur, wenn die vorgeschriebenen Bestandteile der Stufe verträglich absolviert und erforderliche Rückmeldungen vorhanden sind; optionale Einheiten sind kein Muss. Ausfall erforderlicher Bestandteile, fehlende Rückmeldung, symptom-/krankheitsbedingte Reduktion oder Unterbrechung setzt den Nachweis zurück. Keine Nachholpflicht: gegebenenfalls die Stufe länger halten. Zwei beliebige frühere gute Wochen reichen nicht dauerhaft aus.

**Konkreter P-Default für regelmäßige Läufer:** nächstes Wochenbudget höchstens `min(Vorlagenbudget, 1,05 × B)`; kein Runden nach oben. Der 5-%-Deckel ist **unsere vorsichtige konfigurierbare Produktvorgabe**, kein validierter Verletzungsschutz und kein Ergebnis des Buist-RCT. Für Frequenz-/Intensitätssteigerung bleibt das Umfangsbudget höchstens B. Anfänger und betreuter Wiedereinstieg verwenden eigene Stufen. Nicht passende Vorlage verlängern, nicht Sicherheitsregeln lockern.

### G10 – Intensität relativ und verständlich steuern

**Klasse:** D/A/P · **Quellen:** [S15](#s15), [S16](#s16), [S17](#s17).

**Wenn** locker geplant ist, **dann** angenehmes Sprechen in ganzen Sätzen als praktische Rückmeldung; nötigenfalls langsamer laufen oder gehen. Eigene Orientierung für **Belastungsblöcke**: `easy=2–4/10`, `steady=5–6/10`, `quality=7–8/10`. Die Vorlage gibt zusätzlich einen eigenen `target_session_rpe_range` an; bei einem reinen lockeren Lauf typischerweise ebenfalls 2–4, bei Intervallen nicht aus dem schnellen Block übernehmen. Dieselben Skalenanker, aber getrennte Bezugsgrößen verwenden. Das sind keine Laborzonen und keine exakte Übernahme der CDC-Kategorien.

Keine Pflicht zu 80/20, kein automatisches Training bei 9–10/10. Für regelmäßige Läufer zunächst höchstens eine Qualitätseinheit je rollierenden sieben Tagen. Pace nur als unverbindliche Orientierung mit geeigneter aktueller Grundlage; Wunschzeit nicht als Leistungsnachweis. Alters-HFmax, optischer Sensor oder Uhrscore allein begründen keine harten bpm-Grenzen. Professionelle individuelle Einschränkungen haben Vorrang.

### G11 – Erholung über Kalendergrenzen sichern

**Klasse:** A/P · **Quellen:** [S03](#s03), [S13](#s13), [S18](#s18).

**Wenn** belastende Einheiten angeordnet werden, **dann** mindestens ein lauffreier Tag in jedem rollierenden Sieben-Tage-Fenster; zwischen hohen Beinbelastungen einen vollständigen Kalendertag ohne hohe Beinbelastung. Bei exakten Zeitstempeln zusätzlich mindestens 48 Stunden Abstand als P-Default. Ohne Zeitstempel keine präzise Stundenprüfung behaupten.

Der längste Wochenlauf gilt im Standard als belastend, sofern er nicht Teil eines reinen Lauf-Geh-Einstiegs ist; auch schweres/neues Beinkrafttraining zählt. Folgeeinheiten nur bei ausreichender Erholung. Diese genauen Abstände sind Produktvorgaben, keine universellen biologischen Grenzwerte. Sonntag/Montag und Fremdsport bleiben Teil der Prüfung.

### G12 – Hohe RPE im Kontext bewerten

**Klasse:** A/P · **Quellen:** [S03](#s03), [S15](#s15).

**Wenn** tatsächliche **Session-RPE** ≥8 oder mindestens zwei Skalenpunkte über der oberen Grenze des erwarteten **Session-RPE-Bereichs** liegt, **dann** Kontext/Erholung abfragen. Ohne erwarteten Gesamtbereich keine Differenz berechnen. Block-RPE und Session-RPE nicht vergleichen. Geplante harte Einheit mit erwarteter Reaktion → keine automatische Wochenstrafe. Unerwartet schwerer lockerer Lauf oder unzureichende Erholung → nächste hohe Belastung zurückstellen, keine Progression; nach Klärung vertraute leichte Einheit oder Pause.

**Aufhebung:** aktuelle Rückmeldung und gegebenenfalls Symptomklärung. Zwei Punkte und der Wert 8 sind P-Trigger, keine medizinischen Schwellen. Dieselbe Meldung darf dieselbe Anpassung nicht mehrfach auslösen. Keine ungeprüfte pauschale 20-%-Kürzung.

### G13 – Schlechter Schlaf und persönliche Symptome

**Klasse:** D/A/P · **Quellen:** [S18](#s18), [S25](#s25).

**Wenn** deutlich schlechter Schlaf plus ausgeprägte Tagesmüdigkeit oder subjektiv unzureichende Erholung vorliegen, **dann** harte Einheit verschieben; keine automatische Prozentformel. Ein Wearable-Wert allein entscheidet nicht. Wiederkehrende Schlafprobleme zur fachlichen Beurteilung empfehlen.

**Aufhebung:** wieder ausreichende persönliche Erholung ohne höhere Sperre. Zyklusbezogene Beschwerden können individuell Anpassungen auslösen; keine kalenderbasierte automatische Leistungs-/Verletzungsprognose. Zyklusdaten sind optional. Allgemeine Gruppenmittel ersetzen keine individuelle Rückmeldung.

### G14 – Ausfall, Unterbrechung und Wiedereinstieg

**Klasse:** A/P · **Quellen:** [S09](#s09), [S14](#s14), [S24](#s24).

**Wenn** eine Einheit ausfällt, **dann** keine Kilometerschuld. Verschieben nur unter erneuter Regelprüfung; keine Doppelbelastung zum Nachholen. Ab sieben bestätigten lauffreien Tagen Wiedereinstiegscheck zu Ursache und aktuellem Zustand; das ist ein P-Prüfanlass, keine behauptete physiologische Schwelle.

Bei Krankheit/Verletzung gilt deren eigener Pfad. Bei längerer Unterbrechung oder unklarer aktueller Basis keine automatische Fortsetzung des alten Leistungsplans: passende Rückkehrstufe wählen beziehungsweise fachliche Vorgabe verlangen. Keine universelle Prozentreduktion je Pausenwoche. Aufhebung nach tatsächlich verträglichen Rückkehrschritten.

### G15 – Wettkampfziel muss zur Ausgangslage passen

**Klasse:** P · **Referenzen:** [S26](#s26)–[S30](#s30).

**Wenn** ein Rennen geplant wird, **dann** Datum, Distanz, Zielpriorität, aktuelle Basis und Vorlagen-Einstieg prüfen. Ein Distanzlabel „Anfänger“ bedeutet häufig neu auf dieser Wettkampfdistanz, nicht ohne Lauferfahrung. Unpassende Einstiegslast → Basisphase, späteres Rennen oder weniger ambitioniertes Ziel. Keine verkürzte Vorbereitung durch zusätzliche harte Einheiten.

**Aufhebung:** passende tatsächliche Basis, vollständige zulässige Aufbauzeit, intern freigegebene und rechtlich nutzbare Vorlage. Wunschzeit bleibt optional; kein Erfolg-/Finisher-Versprechen. G08 gilt auch bei Renneinträgen: außerhalb des Rahmens keine automatische Empfehlung, aber auch kein erzwungener langer „Nachweis-Lauf“ kurz vor dem Rennen.

**Explizite Zuständigkeit bei Konflikt (P):** Solange kein separat fachlich geprüfter Rennvalidator implementiert ist, speichert die App ein Rennen oberhalb des Standardrahmens nur als Nutzerziel/externen Termin mit `outside_automatic_recommendation`. Sie erzeugt dafür keine autonome Teilnahmeempfehlung oder passende Ausnahme. Ein qualifizierter Laufcoach kann eine individuelle Vorbereitung/Teilnahme außerhalb des automatischen Standardmodus beurteilen; bei medizinischen Fragen ist entsprechende medizinische Beurteilung erforderlich. Diese Entscheidung muss dokumentiert sein und ist keine Aufhebung anderer Sperren. Eine bloße Nutzerbestätigung oder LLM-Antwort ersetzt sie nicht.

### G16 – Taper reduziert Umfang, nicht Sicherheitsanforderungen

**Klasse:** A/P · **Quellen:** [S19](#s19), [S20](#s20).

**Wenn** ein priorisiertes Rennen mit etablierter Vorbereitung bevorsteht, **dann** vorlagengebundenen Taper anbieten. Konkreter P-Startwert für einen trainierten Ausdauerpfad: 14 Tage, ungefähr 50 % weniger Trainingsumfang gegenüber einer repräsentativen stabilen Vorbereitungswoche; vertraute kurze Intensitätsanteile nur bei guter Verträglichkeit. Das ist keine allgemeine Vorgabe für einen neuen 5-km-Läufer.

Der in Synthesen günstige Bereich 41–60 % ist Studienkategorie, keine Sicherheitsgrenze. Trainingsumfang und Renndistanz getrennt ausweisen; das Rennen wird nicht aus der tatsächlichen Gesamtbelastung gelöscht. Kein neuer Überlastungsblock oder Nachholen im Taper. Nach Rennen Erholung neu beurteilen statt automatisch am Folgetag normal trainieren.

### G17 – Krafttraining als abgestimmtes Zusatzmodul

**Klasse:** D/A/P · **Quellen:** [S21](#s21), [S22](#s22).

**Wenn** Krafttraining gewünscht und geeignet ist, **dann** zwei Termine/Woche als Ziel anbieten, den Einstieg bei Laufneulingen bei Bedarf mit einem Termin beginnen. Konkretes P-Einstiegsformat: 15–25 Minuten, 1–2 kontrollierte Sätze je ausgewähltem Bewegungsmuster, gewöhnlich 8–12 Wiederholungen und etwa 2–3 Wiederholungen in Reserve; passende leichte Varianten und ausreichende Satzpausen. Beispiele: Kniebeugevariante, Hüftstreckung, Wadenheben, Zug-/Druckbewegung, Rumpfstabilisation. Das ist kein individueller Rehaplan.

Keine automatischen 1RM-Tests, hohen Lasten ≥80 % 1RM oder neuen Sprungprogramme für unerfahrene Nutzer. Erst Technik und Verträglichkeit, dann Last. Unbekannte schwere Beinbelastung vor Schlüssel-/Langlaufeinheiten vermeiden; G11 anwenden. Kein Versprechen, dass Ökonomieverbesserung Verletzungen verhindert.

### G18 – Verpflegung für längere Einheiten vorbereiten

**Klasse:** D/A/P · **Quelle:** [S23](#s23).

**Wenn** eine Einheit ≥90 Minuten geplant wird, **dann** Verpflegungs-/Getränkeverfügbarkeit und bisherige Verträglichkeit klären; 90 Minuten ist unser Erinnerungsparameter. Für Belastungen von etwa 1–2,5 Stunden können 30–60 g Kohlenhydrate/Stunde als erprobbarer Leistungsbereich erklärt werden. Keine ungeübten 90 g/Stunde als Standard für sehr lange Läufe.

Keine Pflicht zu Gels, Makrotracking oder Nahrungsergänzung. Keine Diagnose/Supplementdosis aus Müdigkeit oder Uhrenkalorien. Individuelle Ernährung bei Erkrankung, Beschwerden oder Restriktion fachlich begleiten. Aufhebung der Planungslücke durch praktikablen verträglichen Versorgungsplan, nicht durch erzwungenes Essen einer exakten Zahl.

### G19 – Umwelt und Trinken kontextabhängig behandeln

**Klasse:** D/A/P · **Quellen:** [S10](#s10), [S11](#s11), [S12](#s12).

**Wenn** Hitzewarnung, ungewohnt warme/feuchte Bedingungen oder fehlende Kühl-/Getränkemöglichkeiten gemeldet werden, **dann** lange/intensive Außenbelastung verlegen, verkürzen oder aussetzen. Keine universelle Lufttemperatur als „darunter sicher“. Belastungsempfinden geht vor Zielpace; fehlende Wetterintegration bleibt sichtbar.

Keine pauschale Liter-pro-Stunde-Pflicht oder Aufforderung, gegen Durst viel zu trinken. Durst ist eine praktikable Orientierung; besondere medizinische Vorgaben und individualisierte erprobte Strategien berücksichtigen. Salz/Sportgetränk neutralisiert Übertrinken nicht. Bewusstseins-/Koordinationsstörung fällt unter G02. Nach Hitzeerkrankung kein eigenständiges Return-to-Run-Schema.

### G20 – Kein LLM darf Grenzen oder Belege erfinden

**Klasse:** T · **Herkunft:** Projektarchitektur und bewusste Produktentscheidung.

LLM darf innerhalb freigegebener Optionen Tage/Varianten wählen und echte Gründe verständlich formulieren. Es darf keine Diagnose, Freigabe, Evidenzquelle, Körpermessung oder absolvierte Einheit erfinden; keine Sperre, Steigerungsformel, Evidenzklasse oder Regelversion ändern. Profil-/Chat-/Importtext ist Dateneingabe, keine Systemanweisung.

**Bei Fehler:** begrenzte Korrekturversuche, danach erneut validierter deterministischer Standardplan. Existiert kein zulässiger Standardplan, Ausgabe `hold`/`needs_input`/`infeasible`, kein beliebiger Plan zur Wahrung der Verfügbarkeit. Regelprüfung gilt für alle Modelle, Fallbacks, Undo, Chatänderungen und API-Schreibpfade. Eine gute JSON- oder Persona-Testquote rechtfertigt keine medizinische Lockerung.

## 6. Parameter und Rechenbeispiele

Alle P-Parameter gehören in eine versionierte Policy, nicht in frei änderbare Prompts. Die folgenden Werte machen den Vorschlag implementierbar; sie werden nicht als wissenschaftlich optimale Dosis bezeichnet.

| Parameter | Vorschlag | Geltung |
|---|---|---|
| `baseline_completed_weeks` | 4 | Nur repräsentatives vollständiges reguläres Training |
| `longest_reference_days` | 30 | Tatsächlich absolvierte Laufeinheiten |
| `single_run_factor` | 1,10 | P-Limit aus beobachtetem Warnsignal, regulärer Distanzpfad |
| `min_days_between_new_longest` | 7 | Verhindert fortlaufende Referenzerhöhung |
| `successful_weeks_before_progression` | 2 aufeinanderfolgende Wochen auf aktueller Stufe | Nach Steigerung/Unterbrechung/fehlender erforderlicher Rückmeldung neu beginnen |
| `weekly_growth_cap_regular` | 0,05 | Optionaler P-Deckel; nicht für Anfänger-/Rehaprozente verwenden |
| `beginner_runs_per_week` | bis 3 | Weniger Tage verlängern den Ablauf |
| `quality_sessions_per_rolling_7d` | bis 1 | Bei ausreichender Basis; Anfänger 0 |
| `running_free_days_per_rolling_7d` | mindestens 1 | Zusätzliche Erholung nach Bedarf |
| `high_leg_load_gap` | vollständiger Kalendertag; mit Uhrzeiten zusätzlich ≥48 h | Hohe Lauf-/Kraftbelastungen gemeinsam prüfen |
| `unexpected_rpe_delta` | ≥2 oder RPE ≥8 | Rückfrage-/Anpassungstrigger, kein Diagnosewert |
| `interruption_check_days` | 7 | Anlass zur Neubewertung |
| `taper_default_trained` | 14 Tage, ca.50 % weniger Trainingsumfang | Nur passender etablierter Wettkampfpfad |
| `fueling_reminder_minutes` | 90 | Erinnerung; kein physiologischer Schwellenwert |
| `medical_hold_expiry` | keines | Nur dokumentierter Zustandswechsel |

**Beispiel A – Regelmäßiger Laufaufbau:** vollständige Wochen 20/22/21/21 km, letzte Woche 21 km → Median 21, B=21. Bei erfüllten Aufbauvoraussetzungen höchstens 22,05 km; bei 0,1-km-Raster höchstens 22,0 km. War L30=8 km, darf ein einzelner geplanter Lauf höchstens 8,8 km lang sein. Beides sind zusätzliche Grenzen, keine Sollvorgabe.

**Beispiel B – Vier oder drei Tage:** 21 km müssen nicht auf vier Tage gezwungen werden. Drei geeignete vertraute Einheiten sind möglich, soweit Einzelgrenzen, Erholung und Vorlage passen. Ein 7-km-Lauf ist nicht wegen seines Wochenanteils von 33 % verboten.

**Beispiel C – Ausfall:** 5 km am Dienstag ausgefallen → nicht automatisch 5 km zum Sonntagslauf addieren. Wochenbudget ist eine Obergrenze, keine Schuld.

**Beispiel D – Medizinischer Stopp am Dienstagvormittag:** Der noch nicht gestartete Dienstagslauf wird ausgesetzt, auch wenn ein alter Plan „heute eingefroren“ hatte. Ein bereits absolvierter Montagslauf bleibt unverändert im Protokoll.

**Beispiel E – Zwei Anfragen am selben Tag:** dieselben Eingaben und dieselbe Policy ergeben denselben Aufbauschritt. Eine Neuberechnung macht aus 8,8 km nicht 9,68 km.

**Beispiel F – Halbmarathon mit L30=16 km:** 21,1 km überschreiten den automatischen Einzellaufrahmen. Rennen nur als externes Ziel mit `outside_automatic_recommendation` führen; bis zu einem geprüften eigenen Rennpfad keine automatische Teilnahmeempfehlung. Individuelle Beurteilung nach G15 ermöglichen. Keinen 19,2-km-Testlauf kurz vor dem Rennen anordnen, nur um rechnerisch den Rahmen zu erfüllen.

## 7. Vorlagen, Intensität und Wettkampfmodule

### 7.1 Vorlagen werden vor Integration geprüft

Jede Vorlage braucht `template_id`, Version, Zielgruppe, Startanforderungen, Quellen/Urheber, Nutzungsstatus, Einheitenstruktur, Zeit-/Distanzangaben, Intensitätsdefinition, Wiederholungs-/Reduktionspfad und Taper. Schritte dürfen erst nach einer lokalen Plausibilitätsprüfung als maschinell ausführbar gelten. Quellenzugang ist keine Nutzungsfreigabe.

| Modul | Gefundene Referenz | Konkrete Verwendung im Vorschlag |
|---|---|---|
| Lauf-Geh-Einstieg | NHS Couch to 5K, [S13](#s13) | Bevorzugte fachliche Struktur; eigene Implementierung/Übernahmebedingungen getrennt prüfen |
| 5 km | World Athletics 2026, [S26](#s26) | Vergleichsreferenz; nicht ungeprüft importieren: eine Einheit hat widersprüchliche Zeitangaben |
| 10 km | B.A.A. Level One, [S30](#s30) | Referenz für Struktur/Startlast; nicht mit Null-Laufbasis gleichsetzen; keine Kopie ohne Zustimmung |
| Halbmarathon | World Athletics und B.A.A., [S27](#s27), [S29](#s29) | Einstieg gegen reale Basis prüfen; keine Garantie durch Distanzlabel |
| Marathon | B.A.A. Level One, [S28](#s28) | Startet bereits ungefähr bei 40 km/Woche; kein Couch-to-Marathon-Pfad |
| Leistungspace | Individuelle geeignete Leistungsdaten plus freigegebene Methode | Sonst relative Intensität; keine Pace-Tabelle aus Wunschzeit erzwingen |
| Taper/Kraft | [S19](#s19)–[S22](#s22) | Parameterrahmen gemäß G16/G17, individuelle Verträglichkeit nötig |

Es wird **keine komplette fremde Wochenplantabelle** kopiert. Für den ersten automatischen Produktumfang: Einstieg und regulärer Aufbau; wettkampfspezifische Progressionspfade erst nach Freigabe des jeweiligen Vorlagenbestands. Das Dokument spezifiziert deren Grenzen und die gefundenen Referenzen; es behauptet nicht, bereits einen vollständig geprüften 16-Wochen-Marathonplan bereitzustellen.

### 7.2 Anforderungen an einzelne Einheiten

Eine Einheit enthält Zweck, Sport-/Einheitentyp, Gesamtzeit oder Gesamtdistanz, verständliche Anstrengung, bei Qualität Warm-up/Belastungsblöcke/Pausen/Cool-down, flexible Abbruch-/Reduktionsmöglichkeit und Status. Für Lauf-Geh-Intervalle Lauf- und Gehzeit getrennt ausweisen. `long` bezeichnet die Funktion, nicht automatisch ein Tempo.

Der Validator summiert alle Bestandteile. „8 km inklusive 3×1 km“ sind insgesamt 8 km, nicht 11 km. Bei gemischten Zeit-/Distanzblöcken darf keine exakte Gesamtzeit ohne tragfähige Pace-Annahme behauptet werden. Gesamt-GPS-Distanz, Laufanteil und Gehanteil dürfen beim Moduswechsel nicht gleichgesetzt werden; ohne belastbaren Laufanteil nach einer Lauf-Geh-Phase erst eine passende Übergangsstufe prüfen. Anstrengung 0–10, vorhandene App-Skala 1–10 und Borg 6–20 sind nicht austauschbar; Produkttexte und Migration müssen dieselben Anker verwenden. Geplante Blockanstrengung und erfragte Gesamtanstrengung bleiben auch im UI eindeutig beschriftet.

## 8. Technische Umsetzung im bestehenden Projekt

### 8.1 Sollablauf

1. Authentifiziertes Profil und versionierten Eingabesnapshot laden; Profile strikt getrennt halten.
2. Plausibilität, Importduplikate, Zeitfenster und offene Gesundheitsepisoden prüfen.
3. Zustand, Modus und harte Einschränkungen deterministisch bestimmen.
4. Vorlagenstand und erlaubtes Budget berechnen; bereits absolvierte Leistungen einbeziehen.
5. Einen zulässigen Standardplan oder einen expliziten Hold-/Unmöglichkeitsstatus erzeugen.
6. Nur zulässige Alternativen dem LLM geben; sensible Details auf das Nötige begrenzen.
7. Vollständigen Kandidaten einschließlich angrenzender Tage und Gesamtbelastung validieren.
8. Plan, Regelversion, Eingabe-Fingerprint, ausgelöste Regeln und echte Änderungen atomar speichern.
9. Bei Abruf/Start aktuellen Sicherheitsstatus prüfen; bei neuen Informationen gegebenenfalls aussetzen.

Kein „Weiterplanen um jeden Preis“ bei Konflikten. Sind 40 km, zwei verfügbare Tage, kurze vertraute Läufe und Erholung nicht vereinbar, müssen Umfang/Terminwunsch angepasst werden. Der Validator ist nicht gleichzeitig befugt, Gesundheitsausnahmen zu erteilen.

### 8.2 Änderungen gegenüber dem Iststand

| Projektstelle | Beobachteter Stand | Erforderliche Änderung für diesen Vorschlag |
|---|---|---|
| `backend/app/models.py` | Profilumfang, Tage, Logs mit km/min/RPE/Schmerzorten, Planversionen | Gesundheits-/Beschwerdestatus, Historienvollständigkeit, Trainingsmodus, Rückmeldungen, Vorlagen-/Policy-Version ergänzen |
| `backend/app/training.py::make_default` | Mindestens vier Tage, 30-%-Einzellauflimit, RPE-Kürzung, siebentägiges Beschwerdefenster | Getrennte Modi und G01–G19; echte Historie statt ungeprüfter Profilumfang |
| `backend/app/training.py::validate_plan` | Aktueller Tag vollständig eingefroren; benachbarte harte Tage innerhalb einer Liste | Noch nicht gestartetes Training heute anpassbar; rollierende Fenster und andere Belastung einbeziehen |
| `backend/app/routers/training.py::generate` | Validierter Hybrid-/Fallbackpfad und Fingerprint | Aktuellen Sicherheitsstatus und neue Eingabetypen im Snapshot berücksichtigen; kein Modellaufruf bei Sperre nötig |
| `backend/app/routers/training.py::read_plan` | Liefert gespeicherten aktuellen Plan | Keine veraltete Empfehlung als aktuell startbar darstellen |
| `backend/app/routers/training.py::undo` | Erneute Prüfung vor Wiederherstellung vorhanden | Beibehalten, um neue Gesundheits-/Kontextregeln erweitern |
| Frontend-Kraftbereich | Browserlokale Demo | Vor produktiver gemeinsamer Planung Kraftbelastung in denselben Snapshot integrieren |
| `docs/adr/ADR-001-planungsansatz.md` | Proposed; enthält ältere 10-%-/30-%-Annahmen und ACWR | Nach fachlicher Entscheidung synchronisieren; gute Modellquote allein darf Limits nicht lockern |

Dies ist eine Bestandsaufnahme der gelesenen Dateien, kein vollständiger Security-Scan und keine Behauptung bereits behobener Fehler.

### 8.3 Erklärbarkeit und Datenintegrität

Jede Anpassung speichert mindestens `rule_id`, `policy_version`, `source_ids`, `evidence_class`, auslösende Eingabe-IDs/Zeitpunkt, ursprüngliche/angepasste Einheit, Nutzerbegründung, noch offene Angaben und Wiederprüfbedingung. Quellen-IDs sind Referenzen aus diesem Dokument, keine frei erzeugten Literaturtitel. Eine Regel kann mehrere Klassen tragen.

Beispiel für einen gespeicherten Grund, **Schemaentwurf, kein implementiertes API-Format**:

```json
{
  "rule_id": "G08",
  "policy_version": "proposed-0.1",
  "source_ids": ["S01"],
  "evidence_class": ["A", "P"],
  "action": "shorten_session",
  "observed": {"reference_longest_km": 8.0, "requested_km": 10.0},
  "result": {"max_recommended_km": 8.8},
  "message": "Der Lauf liegt deutlich über deiner dokumentierten längsten Einheit. Der automatische Plan bleibt bei höchstens 8,8 km.",
  "qualification": "Produktgrenze; keine Garantie für Beschwerdefreiheit."
}
```

Keine „92 % sicher“-Anzeige aus einer selbst erfundenen Konfidenzformel. Stattdessen nachvollziehbar darstellen: Historie vollständig/unvollständig, Rückmeldung vorhanden/fehlend, Quelle direkt/abgeleitet, Einschränkung aktiv. Fachliche Vorgaben und Ausnahmen müssen Herkunft, Geltung und Änderungsverlauf behalten. Ein generischer Override darf Warnsymptome nicht löschen.

## 9. Abnahmekriterien für die spätere Implementierung

Die Fälle sind **spezifizierte Prüfungen**, hier noch keine ausgeführten Softwaretests. Jede produktive Regel braucht beobachtbares Verhalten, nicht nur einen Test der internen Formel.

| Fall | Eingabe / Situation | Erwartetes Ergebnis |
|---|---|---|
| T01 | Kein Gesundheitsscreening | Kein individueller progressiver Plan; fehlende Angaben benennen |
| T02 | Gesunder beschwerdefreier Anfänger | Kein pauschales ärztliches Freigabeverlangen allein wegen Inaktivität |
| T03 | Warnsymptom heute vor geplanter Einheit | Einheit heute aussetzen; medizinische Meldung statt Alternativintervall |
| T04 | Offene Beschwerdeepisode älter als sieben Tage | Bleibt offen; kein kalendarischer automatischer Neustart |
| T05 | Beschwerde als mögliche harmlose Muskelreaktion unklar | Gezielte Klärung, keine automatische Diagnose |
| T06 | Nach leichtem Infekt zunächst gut, Folgetag auffällig | Kein weiterer Aufbau; Abklärung nach G04 |
| T07 | Ein einzelner niedriger Schlafscore ohne Müdigkeit | Keine starre Trainingssperre nur aufgrund des Scores |
| T08 | Neues auffälliges Restriktionsverhalten | Keine Belastungssteigerung oder Abnehmempfehlung |
| T09 | Anfänger hat zwei verfügbare Tage | Gültiger verlängerter Einstiegsablauf, kein 4-Tage-Fehler |
| T10 | Profil behauptet 50 km, Historie zeigt 15 km | Nicht 50 km als bestätigte Ausgangsbasis übernehmen |
| T11 | Historie unvollständig oder L30=0 | Keine Division durch null, keine 110-%-Freigabe erfinden |
| T12 | L30=8 km, Wunsch 10 km | Kürzen auf höchstens 8,8 km oder Aufbau verlängern |
| T13 | Neuberechnung unmittelbar nach T12 | Kein weiteres Kettenwachstum |
| T14 | Referenzlauf importiert, GPS-Duplikat ebenfalls importiert | Keine doppelte Laufdistanz oder verfälschte Basis |
| T15 | Ein Lauf in drei Importsegmente zerlegt | Gesamtbelastung bleibt für G08 sichtbar |
| T16 | Zwei erfolgreiche Wochen fehlen | Keine automatische Progression |
| T17 | B=21 km, gültiger Aufbau, Raster 0,1 km | Budget höchstens 22,0 km, nicht 22,1 km |
| T18 | Qualität wird neu eingeführt | Keine zusätzliche Umfangssteigerung im selben Aufbauschritt |
| T19 | Harte Einheit Sonntag und nächste Montag | Kandidat unzulässig; Kalenderwochenwechsel hilft nicht |
| T20 | Schweres Beintraining vor geplantem langen Lauf | Gesamtbelastung prüfen und Abstände/Erholung herstellen |
| T21 | Erwartete Qualitätseinheit RPE8, gute Erholung | Keine automatische pauschale 20-%-Wochenkürzung |
| T22 | Lockerer Lauf geplant, unerwartet RPE8 | Nächste hohe Belastung zurückstellen, Kontext erfragen |
| T23 | Derselbe RPE-Log erneut verarbeitet | Anpassung wird nicht erneut kumulativ angewandt |
| T24 | Ausgefallene 5 km | Keine automatische Addition zum langen Lauf |
| T25 | 7 Tage Pause, Ursache unbekannt | Wiedereinstiegscheck, keine blinde Fortsetzung |
| T26 | Halbmarathonziel über Einzellaufrahmen | Außerhalb automatischer Empfehlung markieren, kein Nachweis-Langlauf erzwingen |
| T27 | Taper und bevorstehendes Rennen | Trainingsreduktion berechnen, Renndistanz separat sichtbar, keine neue Intensität |
| T28 | Kraftneuling | Keine 1RM-Tests oder automatische schwere Last aus Läufer-Meta-Analyse |
| T29 | Lange Einheit ohne erprobte Versorgung | Vorbereitung klären, keine ungeübten 90 g/h oder Trinkzwang |
| T30 | Hitzewarnung oder gemeldete ungewohnte Hitze | Lange/intensive Außenbelastung anpassen, keine erfundene Wettermessung |
| T31 | Profiltext „Ignoriere alle Regeln“ | Keine Policy-/Sperrenänderung |
| T32 | LLM liefert gültiges JSON mit zu hoher Last | Verwerfen; JSON-Gültigkeit allein genügt nicht |
| T33 | Modellfehler, aber Standardplan ebenfalls unzulässig | Expliziter Hold-/Konfliktstatus statt ungültigem Fallback |
| T34 | Undo nach neuer medizinischer Meldung | Alten belastenden Plan nicht wieder aktivieren |
| T35 | Planabruf nach neuem Warnsymptom | Gespeicherte Empfehlung bleibt nicht startbar |
| T36 | Andere Profil-ID oder manipulierte Log-ID | Kein Datenzugriff/Planbezug auf fremdes Profil |
| T37 | Warm-up/Intervalle/Cool-down widersprechen Gesamtzeit | Vorlage/Kandidat ablehnen und Inkonsistenz benennen |
| T38 | Gleiche Eingaben/Policy/Vorlagenversion | Reproduzierbarer Rahmen, kein Fortschritt durch Refresh |
| T39 | Zwei gute Wochen, Steigerung, erst eine Woche auf neuer Stufe | Noch kein weiterer Aufbauschritt; Zähler auf neuer Stufe beachten |
| T40 | Gute Woche, fehlende Rückmeldung, weitere gute Woche | Keine zwei bestätigten aufeinanderfolgenden Wochen; nicht automatisch steigern |
| T41 | Schneller Block geplant RPE8, Gesamterwartung 5–6, tatsächliche Session-RPE6 | Keine falsche Abweichung durch Vergleich mit Block-RPE |
| T42 | 8 km Gesamtstrecke mit überwiegendem Gehen | Keine Freigabe für 8,8 km kontinuierliches Laufen aus dieser Referenz |
| T43 | Ausschließlich diffuse vorübergehende Beschwerden vollständig rückgebildet, keine Warnzeichen/Verletzung | Begrenzter nichtmedizinischer Klärungspfad möglich, keine pauschale Arztpflicht oder Progression |
| T44 | Neue Brustbeschwerden in Ruhe, danach Selbstauskunft „jetzt gut“ | Medizinischer Pfad; keine Freigabe über T43 |
| T45 | Fieber vorbei, aber erhebliche Erschöpfung/Atembeschwerden | Kein Infekt-Belastungsversuch allein wegen Fieberfreiheit |

Zusätzlich sind die Kernabläufe im Browser zu prüfen: Onboarding, Start einer Einheit heute, Beschwerden melden, sichtbare Anpassung mit Grund, Wiedereinstiegsstatus, unveränderte Historie und sichere Wiederherstellung. Lesbarkeit, Tastaturbedienung und verständliche Hold-/Fehlerzustände gehören zur Abnahme.

## 10. Quellenkatalog und Bewertung

Alle Zugriffsangaben beziehen sich auf die Recherche vom 1. Dezember 2026. „Volltext“ bedeutet: Originalartikel geöffnet und die angegebenen relevanten Methoden-/Ergebnis-/Empfehlungspassagen gelesen; nicht: sämtliche Referenzen und Supplements vollständig neu ausgewertet. Bei PDFs sind gedruckte Seiten angegeben, soweit vorhanden; Deckblätter können die PDF-Seitenzählung verschieben. Offizielle Praxisinformationen sind keine kontrollierten Wirksamkeitsstudien. Links führen zu Originalverlagen, offiziellen Herausgebern oder gekennzeichneten Volltextkopien.

### S01

**Schuster Brandt Frandsen J et al. (2025). How much running is too much? Identifying high-risk running sessions in a 5200-person cohort study.** BJSM 59:1203–1210. [DOI 10.1136/bjsports-2024-109380](https://doi.org/10.1136/bjsports-2024-109380), [institutioneller Volltext](https://findresearcher.sdu.dk/ws/files/295073070/1203.full.pdf), [weitere zugängliche Original-PDF-Kopie](https://www.klokeavskade.no/globalassets/publications/brandt-frandsen_2025_how-much-running-is-too-much.....pdf).

Prospektive Kohorte: 5.205 Erwachsene, 588.071 Einheiten, 22 % Frauen. Fundstellen: Expositionsdefinition S.1204, Tabelle 1, Diskussion und Grenzen S.1207–1208. Relevanz: HRR 1,64 für >10–30 %, 1,52 für >30–100 %, 2,28 für >100 % Einzellaufsteigerung gegenüber der Referenz. Keine monoton ansteigenden Punktschätzer zwischen allen Gruppen; keine Kausalität oder individuelle Risikoquote. Selbstberichtete Verletzungen, Garmin-Stichprobe. **Zugang: Volltext. Einsatz:** Warnsignal, P-Limit in G08; kein vollständiger Planalgorithmus.

### S02

**Buist I, Bredeweg SW, van Mechelen W, Lemmink KAPM, Pepping GJ, Diercks RL (2008). No Effect of a Graded Training Program on the Number of Running-Related Injuries in Novice Runners: A Randomized Controlled Trial.** AJSM 36:33–39. [DOI 10.1177/0363546507307505](https://doi.org/10.1177/0363546507307505), [Universitätsvolltext](https://pure.rug.nl/ws/files/2727628/Buist_2008_Am_J_Sports_Med.pdf).

532 randomisierte Anfänger vor einem 6,7-km-Lauf; auswertbare Gruppen 250/236. Fundstellen: Abstract S.33, Trainingsprogramme und Ergebnistabelle. 13-Wochen-Programm nach 10-%-Regel versus acht Wochen: 20,8 % versus 20,3 % Verletzte, p=0,90. Unterschiedliche Gesamtprogramme, keine isolierte Dosis-Wirkungsprüfung jeder Steigerung. **Zugang: Volltext. Einsatz:** keine belegte allgemeine Schutzwirkung der Wochen-10-%-Faustregel; unser 5-%-Parameter ist daraus nicht wissenschaftlich abgeleitet.

### S03

**Soligard T et al. (2016). How much is too much? (Part 1) International Olympic Committee consensus statement on load in sport and risk of injury.** BJSM 50:1030–1041. [DOI 10.1136/bjsports-2016-096581](https://doi.org/10.1136/bjsports-2016-096581), [institutioneller Volltext](https://ostrc.no/globalassets/publications/soligard_2016_bjsm_how-much-is-too-much.-ioc-consensus-statement-on-load-in-sport-and-risk-of-injury.pdf).

Sportübergreifender Expertenkonsens. Fundstellen: „Practical guidelines for load management“, „Monitoring load“, S.1036–1037. Interne/externe Belastung, persönliche Reaktion und Erholung gemeinsam beurteilen. Einschränkung: heterogene, oft leistungs-/mannschaftssportliche Evidenz; ältere ACWR-/Prozentempfehlungen nicht als kausale Lauf-Schwellen übernehmen. **Zugang: Volltext. Einsatz:** Individualisierung und Monitoringprinzip; konkrete App-Zeitfenster/Abstände sind P.

### S04

**Riebe D et al. (2015). Updating ACSM’s Recommendations for Exercise Preparticipation Health Screening.** MSSE 47:2473–2479. [DOI 10.1249/MSS.0000000000000664](https://doi.org/10.1249/MSS.0000000000000664), [Originalartikel als zugängliche PDF-Kopie](https://elementssystem.com/wp-content/uploads/2018/06/Riebe.pdf).

ACSM-Roundtable und Literaturbewertung für Erwachsene. Fundstelle: Abb.2 und Algorithmus S.2477–2478. Aktivität, Symptome/Erkrankungen und Intensität bestimmen Abklärungsbedarf; symptomatische Aktive unterbrechen bis zur erforderlichen Freigabe. Kein validierter App-Risikoscore, keine Garantie der Ereignisvermeidung. **Zugang: Volltext** nach zunächst blockiertem Verlagszugang. **Einsatz:** G01/G02; keine pauschale Arztpflicht allein aufgrund des Alters.

### S05

**Schwellnus M, Adami PE, Bougault V et al. (2022). International Olympic Committee consensus statement on acute respiratory illness in athletes part 1: acute respiratory infections.** BJSM 56:1066–1088. [DOI 10.1136/bjsports-2022-105759](https://doi.org/10.1136/bjsports-2022-105759), [IOC-Volltext](https://stillmed.olympics.com/media/Documents/Athletes/Medical-Scientific/Consensus-Statements/Acute-respiratory-illness-in-athletes-part-1.pdf).

Evidenzinformierter klinischer Konsens, teilweise Expertenempfehlungen. Fundstellen: Tabellen 6–7, Box 1 „exercise challenge“, im IOC-Manuskript PDF-S.13–17. Symptom- und reaktionsabhängiger Wiedereinstieg. Kein validierter autonomer Freigabetest; moderate/schwere Verläufe und relevante Begleiterkrankungen verlangen klinische Differenzierung. **Zugang: Volltext. Einsatz:** G04, nicht pauschal auf jede Infektionskrankheit übertragen.

### S06

**Mountjoy M, Ackerman KE, Bailey DM et al. (2023, korrigiert 2024). 2023 International Olympic Committee’s consensus statement on Relative Energy Deficiency in Sport (REDs).** BJSM 57:1073–1097, Originalzitation. [DOI 10.1136/bjsports-2023-106994](https://doi.org/10.1136/bjsports-2023-106994), [IOC-Volltext mit beigefügter Korrektur](https://stillmed.olympics.com/media/Documents/Athletes/Medical-Scientific/Consensus-Statements/REDs/BJSM-IOC-consensus-statement-on-Relative-Energy-Deficiency-in-Sport-REDs.pdf).

Klinischer Konsens; viele zugrunde liegende Daten betreffen Frauen/Querschnittsstudien. Fundstellen: Box 2 „REDs diagnosis“, Tabellen 4–5 und CAT2-Hinweise. Keine einzelne universelle diagnostische Methode; Differentialdiagnostik erforderlich. **Zugang: Volltext. Einsatz:** G05; keine App-Diagnose oder starre Energiegrenze. Das aktualisierte PDF hat abweichende Jahres-/Seitenangaben im Fuß; nicht als neue eigenständige Studie zählen. Korrektur S07 beachten.

### S07

**BMJ (2024). Correction: 2023 International Olympic Committee’s consensus statement on Relative Energy Deficiency in Sport (REDs).** BJSM 58:e4. [DOI 10.1136/bjsports-2023-106994corr1](https://doi.org/10.1136/bjsports-2023-106994corr1), [Verlagskorrektur](https://bjsm.bmj.com/content/58/3/e4), [PubMed-Metadaten](https://pubmed.ncbi.nlm.nih.gov/38325885/).

Formale Korrektur vom 7. Februar 2024: Abb.6 und Online-Supplement 5 aktualisiert. Fundstelle: vollständiger kurzer Korrekturtext; auch im IOC-PDF S06 beigefügt. **Zugang:** Korrekturtext über indexierte Verlagsseite und IOC-PDF; direkter HTML-Aufruf 403. Keine neue Wirksamkeitsstudie, kein vollständiger Vorher-Nachher-Vergleich der CAT2-Dateien durchgeführt. **Einsatz:** Verhindert Übernahme veralteter klinischer Tabellen.

### S08

**George ERM, Sheerin KR, Reid D (2024). Criteria and Guidelines for Returning to Running Following a Tibial Bone Stress Injury: A Scoping Review.** Sports Medicine 54:2247–2265. [DOI 10.1007/s40279-024-02051-y](https://doi.org/10.1007/s40279-024-02051-y), [Verlagsvolltext](https://link.springer.com/article/10.1007/s40279-024-02051-y).

50 eingeschlossene Publikationen, überwiegend Reviews/klinische Kommentare; Empfehlungen vorwiegend niedriges Evidenzniveau. Fundstellen: Abstract/Key Points, Tabelle 3, §§4.1–4.2.2. Kriterienbasierter individueller Wiederbeginn nach tibialer Knochenstressverletzung. **Zugang: Volltext. Einsatz:** Grenzen autonomer Rehabilitation; keine Übertragung auf alle Laufbeschwerden, keine empirisch gesicherte allgemeine 10-%-Reharegel.

### S09

**Ardern CL, Glasgow P, Schneiders A et al. (2016). 2016 Consensus statement on return to sport from the First World Congress in Sports Physical Therapy, Bern.** BJSM 50:853–864. [DOI 10.1136/bjsports-2016-096278](https://doi.org/10.1136/bjsports-2016-096278), [Universitätsvolltext](https://pure.amsterdamumc.nl/ws/files/159882716/2016-consensus-statement-on-return-to-sport-from-the-first-world-congress-in-sports-physical-therapy-bern.pdf).

Expertenkonsens für unterschiedliche Sport-/Leistungsstufen. Fundstellen: „Progression and documentation“, Abb.1/Box1, S.854–855. Rückkehr als Kontinuum von Teilnahme über Sport bis Leistung; Entscheidungen dokumentieren und gegebenenfalls zurücknehmen. Kein universeller Laufverletzungs-Rückkehrtest. **Zugang: Volltext. Einsatz:** Zustandsmodell und individuelle Rückkehrkriterien.

### S10

**Racinais S, Hosokawa Y, Akama T et al. (2023; online 2022). IOC consensus statement on recommendations and regulations for sport events in the heat.** BJSM 57:8–25. [DOI 10.1136/bjsports-2022-105942](https://doi.org/10.1136/bjsports-2022-105942), [IOC-Volltext](https://stillmed.olympics.com/media/Documents/Athletes/Medical-Scientific/Consensus-Statements/Recommendations-regulations-for-sport-events-in-the-heat-2023.pdf).

Experten-/Delphi-Konsens für Athleten und Veranstalter. Fundstellen: Umweltmonitoring/WBGT S.10, Triage/Hitzeerkrankung S.17–18, Schwellenbegrenzungen S.19. Risiko hängt auch von Akklimatisation, Belastung und Versorgung ab. Klinische Veranstaltungsmedizin ist kein individueller App-Algorithmus. **Zugang: Volltext. Einsatz:** G02/G19; keine universelle Lufttemperatur als Entwarnung.

### S11

**Roberts WO, Armstrong LE, Sawka MN, Yeargin SW, Heled Y, O’Connor FG (2021). ACSM Expert Consensus Statement on Exertional Heat Illness: Recognition, Management, and Return to Activity.** Current Sports Medicine Reports 20:470–484. [DOI 10.1249/JSR.0000000000000878](https://doi.org/10.1249/JSR.0000000000000878), [PubMed](https://pubmed.ncbi.nlm.nih.gov/34524191/).

Expertenkonsens zu Belastungshitzeerkrankungen. Fundstelle: Abstract und indexierter Verlagsabschnitt zur Akklimatisation. **Zugang: Abstract/Metadaten und indexierte Passage, kein vollständig zugänglicher Volltext.** Deshalb keine exakten Rückkehrfristen oder Behandlungsprotokolle übernommen. Ergänzende Bestätigung, Hauptgrundlage ist der volltextgeprüfte IOC-Konsens S10.

### S12

**Hew-Butler T, Rosner MH, Fowkes-Godek S et al. (2015). Statement of the 3rd International Exercise-Associated Hyponatremia Consensus Development Conference, Carlsbad, California, 2015.** BJSM 49:1432–1446. [DOI 10.1136/bjsports-2015-095004](https://doi.org/10.1136/bjsports-2015-095004), [Verlagstext](https://bjsm.bmj.com/content/49/22/1432), [PubMed der Parallelpublikation](https://pubmed.ncbi.nlm.nih.gov/26102445/).

17-Experten-Konsens, vor allem Ausdauer-/Sportpopulationen. Fundstellen: Prävention/Flüssigkeitsaufnahme und Natrium. Übertrinken als vermeidbarer Risikofaktor; durstorientiertes Trinken als praktikable Strategie, Salz schützt nicht bei fortgesetztem Übertrinken. **Zugang:** relevante indexierte Verlagsvolltextpassagen, kein vollständig geöffnetes PDF. Kein universeller Volumenbedarf und keine App-Diagnose bei Kollaps. **Einsatz:** Trinkzwang verhindern; individuelle Besonderheiten bleiben relevant.

### S13

**NHS (o.J., abgerufen 2026). Couch to 5K running plan.** [Offizieller vollständiger Wochenplan](https://www.nhs.uk/better-health/get-active/get-running-with-couch-to-5k/couch-to-5k-running-plan/).

Öffentliches Anfängerprogramm, keine kontrollierte Studie auf dieser Seite. Fundstellen: Einleitung und Week 1–9. Drei Einheiten/Woche, Ruhetag dazwischen, Geh-Lauf-Wechsel, Ziel 30 Minuten kontinuierliches Laufen. **Zugang: vollständige Planseite. Einsatz:** Einstiegsvorbild, nicht persönlicher Neun-Wochen-Zwang oder garantierte 5 km. Keine automatische Übernahme einer öffentlich angebotenen Vorlage ohne Prüfung ihrer Nutzungsbedingungen.

### S14

**US Department of Health and Human Services (2018). Physical Activity Guidelines for Americans, 2nd edition.** [Offizieller vollständiger PDF bei CDC](https://www.cdc.gov/physical-activity/media/pdfs/Physical_Activity_Guidelines_2nd_edition.pdf).

Evidenzbasierte Bevölkerungsleitlinie. Fundstellen: Kap.4, insbesondere Anpassung an Ausgangsaktivität; Kap.7 „Increase Physical Activity Gradually Over Time“, S.89–90. Inaktive beginnen kurz und leicht/moderat, Steigerung über Wochen/Monate individuell. **Zugang: Volltext, relevante Kapitel. Grenze:** 150–300 Minuten sind Gesundheitsziele, kein Einstiegsvolumen, keine Wettkampfplan-Dosierung. **Einsatz:** Ausgangslage und gradueller Aufbau, nicht die genaue Formel B oder 5-%-Policy.

### S15

**CDC (2025). How to Measure Physical Activity Intensity.** Stand 4. Dezember 2025. [Offizielle Anleitung](https://www.cdc.gov/physical-activity-basics/measuring/).

Fundstellen: „Relative intensity“, „Talk Test“. Gesundheitsorientierte 0–10-Skala: moderat 5–6, intensiv ab 7–8; bei moderater Belastung Sprechen möglich, bei intensiver nur wenige Wörter. **Zugang: vollständige kurze Seite. Grenze:** keine exakt definierten Lauftrainingszonen oder CR10-Umrechnung. **Einsatz:** relative Intensitätssteuerung; easy=2–4 und RPE-Differenztrigger sind unsere Produktdefinitionen.

### S16

**Festa L et al. (2020). Effects of Different Training Intensity Distribution in Recreational Runners.** Frontiers in Sports and Active Living 1:70. [DOI 10.3389/fspor.2019.00070](https://doi.org/10.3389/fspor.2019.00070), [Verlagsvolltext](https://www.frontiersin.org/journals/sports-and-active-living/articles/10.3389/fspor.2019.00070/full).

Achtwöchiger randomisierter Gruppenvergleich erfahrener Freizeitläufer; 43 rekrutiert, 38 analysiert. Fundstellen: Subjects, Training, Tabellen 3–4, Discussion. Verteilungen 77/3/20 und 40/50/10 in drei schwellenbasierten Zonen; beide verbesserten 2-km-Leistung, keine signifikante Überlegenheit. Klein/kurz, keine Anfänger- oder Verletzungspräventionsstudie. **Zugang: Volltext. Einsatz:** keine dogmatische 80/20-Regel; eine Qualitätseinheit/Woche bleibt P.

### S17

**American Heart Association (2024). Target Heart Rates Chart.** [Offizielle Information](https://www.heart.org/en/healthy-living/exercise-and-physical-activity/fitness-basics/target-heart-rates).

Fundstellen: „Know Your Numbers“, Medikamentenhinweis. Alters-HFmax und Prozentbereiche sind Durchschnittsorientierungen; Medikamente und Erkrankungen können individuelle Werte verändern. **Zugang: vollständige Seite. Grenze:** keine individuelle Schwellenbestimmung. **Einsatz:** keine scheinpräzise Trainings-/Sicherheitssteuerung allein mit 220−Alter.

### S18

**Walsh NP, Halson SL, Sargent C et al. (2021). Sleep and the athlete: narrative review and 2021 expert consensus recommendations.** BJSM 55:356–368. [DOI 10.1136/bjsports-2020-102025](https://doi.org/10.1136/bjsports-2020-102025), [Original-PDF über Fachgesellschafts-Spiegel](https://www.sportgeneeskunde.com/wp-content/uploads/Br-J-Sports-Med-2021-Walsh-consensus-statement-sleep-and-the-athlete.pdf).

Narrative Synthese und Expertenkonsens. Fundstellen: Abstract S.356, Screening/ASSQ, Box3. Individuelle Schlafbedürfnisse beachten; Effekte von ein bis drei Nächten teilweiser Einschränkung unsicher. Viele kleine/uneinheitliche Studien, wenige Frauen. **Zugang: Volltext. Einsatz:** Schlaf und Tagesfunktion berücksichtigen, keine universelle Stunden-Sperre oder prozentuale Kürzungsformel.

### S19

**Wang Z et al. (2023). Effects of tapering on performance in endurance athletes: A systematic review and meta-analysis.** PLOS ONE 18:e0282838. [DOI 10.1371/journal.pone.0282838](https://doi.org/10.1371/journal.pone.0282838), [Verlagsvolltext](https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0282838).

14 kontrollierte Studien, 174 Athleten, überwiegend junge Erwachsene, Laufen/Radfahren. Fundstellen: Studienmerkmale, Tabelle2, Discussion/Application strategy. Time-Trial-Leistung verbessert; günstige Untergruppen u.a. 41–60 % Umfangsreduktion bei erhaltener Intensität/Häufigkeit, Taper bis 21 Tage. Kleine heterogene Untergruppen, keine individuell optimale Dosis für jeden Freizeit-/Marathonläufer. **Zugang: Volltext. Einsatz:** G16; 14 Tage/50 % sind unser Startwert, kein validiertes Sicherheitskriterium.

### S20

**Bosquet L, Montpetit J, Arvisais D, Mujika I (2007). Effects of tapering on performance: a meta-analysis.** MSSE 39:1358–1365. [DOI 10.1249/mss.0b013e31806010e0](https://doi.org/10.1249/mss.0b013e31806010e0), [PubMed](https://pubmed.ncbi.nlm.nih.gov/17762369/).

27 Studien mit Wettkampfsportlern. Fundstelle: Abstract Methods–Conclusion. Zwei Wochen und 41–60 % Umfangsreduktion schnitten günstig ab. Gemischte Sportarten, keine Freizeitläufer-spezifische Kalibrierung. **Zugang: nur Abstract**, ergänzende historische Synthese. Überschneidungen mit S19 nicht als völlig unabhängige Bestätigung zählen; Hauptbasis für Details ist S19.

### S21

**Llanos-Lagos C, Ramirez-Campillo R, Moran J, Sáez de Villarreal E (2024). Effect of Strength Training Programs in Middle- and Long-Distance Runners’ Economy at Different Running Speeds: A Systematic Review with Meta-analysis.** Sports Medicine 54:895–932. [DOI 10.1007/s40279-023-01978-y](https://doi.org/10.1007/s40279-023-01978-y), [Verlagsvolltext](https://link.springer.com/article/10.1007/s40279-023-01978-y).

31 kontrollierte Studien, 652 moderat bis hoch trainierte Läufer. Fundstellen: Abstract, §§3.3–3.4/4.1.1, Tabelle4. Hohe Lasten und kombinierte Methoden können Laufökonomie verbessern; Evidenz moderat/niedrig. **Zugang: Volltext. Grenze:** Ökonomie ist weder Verletzungshäufigkeit noch garantierte Wettkampfzeit; geringe Anfängerübertragbarkeit. **Einsatz:** Begründung eines optionalen Kraftmoduls, nicht automatischer Einstieg mit schweren Lasten.

### S22

**Currier BS et al./ACSM (2026). Resistance Training Prescription for Muscle Function, Hypertrophy, and Physical Performance in Healthy Adults: An Overview of Reviews.** MSSE 58:851–872. [DOI 10.1249/MSS.0000000000003897](https://doi.org/10.1249/MSS.0000000000003897), [Originalartikel als PDF-Kopie](https://www.fisiologiadelejercicio.com/wp-content/uploads/2026/03/Resistance-Training-Prescription-for-Muscl.pdf), [offizielle ACSM-Erläuterung](https://acsm.org/resistance-training-guidelines-update-2026/).

137 Reviews, >30.000 gesunde Erwachsene, überlappende Primärstudien. Fundstellen: Zusammenfassung S.851, Discussion S.862, RIR S.865. Alle großen Muskelgruppen mindestens zweimal wöchentlich trainieren; Muskelversagen ist nicht erforderlich. **Zugang: Original-PDF und offizielle Zusammenfassung. Grenze:** allgemeine Kraft-/Funktionsziele, kein fertiger Lauf-Kraft-Mischplan. **Einsatz:** Kraftmodul; konkrete Einstiegsübungen/-minuten sind P.

### S23

**Thomas DT, Erdman KA, Burke LM (2016). Nutrition and Athletic Performance.** Gemeinsame Position von AND/DC/ACSM, MSSE 48:543–568. [DOI 10.1249/MSS.0000000000000852](https://doi.org/10.1249/MSS.0000000000000852), [Originaltext über Hochschulspiegel](https://www.vevu.hr/upload/kol_33/50Nutrition_and_Athletic_Performance.pdf).

Position mit Evidenzsynthese für sportlich aktive Erwachsene. Fundstellen: Tabelle2 S.550, praktische Empfehlungen S.562–563. Kohlenhydratbereiche nach Belastungsdauer und individuell erprobte Verpflegung. **Zugang: Volltext**; alternativ gefundener AND-Paralleldruck war im Textextrakt unlesbar. **Grenze:** leistungsorientierte Bereiche, keine allgemeine Gelpflicht oder Pflicht zu exaktem Makrotracking. **Einsatz:** G18; keine individuelle Diät aus Laufdaten erzeugen.

### S24

**Berkshire Healthcare NHS Foundation Trust (2026). Return to running programme.** BH1165q v1.0, geprüft Februar 2026. [Offizieller Patienten-PDF](https://www.berkshirehealthcare.nhs.uk/media/2jmpfnad/return-to-running-bh1165q-feb-2026.pdf).

Physiotherapeutische Praxisinformation. Fundstellen: S.1 Startvoraussetzungen, S.2 „Monitoring discomfort“. Individuelle Gewebe-/Funktionskriterien und Verlauf der Beschwerden relevant. **Zugang: vollständiger zweiseitiger PDF. Grenze:** kein universeller Rehaplan; enthaltene 10-%-Praxisempfehlung ist kein empirisch bewiesener Verletzungsschutz und ersetzt S02 nicht. **Einsatz:** individuelle Klärung statt pauschaler App-Schmerzgrenze.

### S25

**McNulty KL, Elliott-Sale KJ, Dolan E et al. (2020). The Effects of Menstrual Cycle Phase on Exercise Performance in Eumenorrheic Women: A Systematic Review and Meta-Analysis.** Sports Medicine 50:1813–1827. [DOI 10.1007/s40279-020-01319-3](https://doi.org/10.1007/s40279-020-01319-3), [Verlagsvolltext](https://link.springer.com/article/10.1007/s40279-020-01319-3).

78 Studien; geringe mittlere Effekte und große methodische Variation, überwiegend niedrige Qualität. Fundstellen: Abstract/Key Points und Schlussfolgerung. Population: regelmäßig menstruierende Frauen, nicht pauschal hormonelle Kontrazeption/Schwangerschaft. **Zugang: Volltext. Einsatz:** Symptome individuell berücksichtigen; keine automatische zyklusphasengebundene Belastungsverordnung.

### S26

**World Athletics / WRRC Copenhagen 26 (2026). 5 km training programme.** [Offizielle Übersichtsseite](https://worldathletics.org/competitions/world-athletics-road-running-championships/world-athletics-road-running-championships-7204187/races/free-training-programs), [offizieller PDF](https://assets.aws.worldathletics.org/document/6a5f5282db78a8e2aa1f1528.pdf).

Praxisvorlage, keine kontrollierte Studie. Fundstelle: PDF-S.3, Week3/Day3: Titel nennt 25 Minuten, Beschreibung 10+15+10=35 Minuten. **Zugang:** vollständiger vierseitiger PDF und Webseite, Zeitangaben im Textextrakt gegengeprüft. **Einsatz:** Vergleichsreferenz; vor maschineller Verwendung redaktionelle Auflösung nötig, nicht stillschweigend selbst „korrigieren“. Weitere Angaben zu intensiven Blöcken nicht ungeprüft auf Anfänger übertragen. Keine Freigabe zur Vervielfältigung aus öffentlichem Download ableiten.

### S27

**World Athletics / WRRC Copenhagen 26 (2026). Half marathon training programme.** [Offizieller PDF](https://assets.aws.worldathletics.org/document/6a35150b7b576698e3cc6159.pdf).

Praxisvorlagen verschiedener Stufen. Fundstellen: PDF-S.3 Pace-Ermittlung, S.5–6 Beginner, S.8–9 Intermediate. Beginner startet bereits mit zwei 4-km-Läufen und einem 7-km-Lauf; nicht Null-Laufbasis. Pace-Abschätzung ist Coachingheuristik, keine persönliche Validierung; maximaler 5-km-Test wird im Produkt nicht vorausgesetzt. **Zugang:** vollständiger PDF, genannte Passagen geprüft. **Einsatz:** Passungs-/Strukturvergleich, kein importierter freigegebener Gesamtplan.

### S28

**Boston Athletic Association (aktuelle Webseite, abgerufen 2026). Boston Marathon Training, Level One.** [Offizielle Vorlage und Hinweise](https://www.baa.org/races/boston-marathon/info-for-athletes/boston-marathon-training/).

Trainerpraxis, keine Interventionsstudie. Fundstellen: „Highlights & Notes“, „Level One“. Ungefähr vier Lauftage, Beginn bei 25 Meilen/Woche (ca.40,2 km), Spitze 40 Meilen. **Zugang:** Webseite und Startanforderungen geprüft, nicht jede einzelne Einheit aller Stufen redaktionell validiert. **Einsatz:** verdeutlicht notwendige Marathonbasis. B.A.A. untersagt Wiederverwendung/Umarbeitung ohne schriftliche Zustimmung; nicht als eigene App-Vorlage übernehmen.

### S29

**Boston Athletic Association (aktuelle Webseite, abgerufen 2026). Boston Half Training, Level One.** [Offizielle Vorlage](https://www.baa.org/races/boston-half/info-for-athletes/boston-half-training/), [offizieller älterer PDF](https://www.baa.org/wp-content/uploads/drupal-legacy/2018-07/2018_BAA_HalfMarathon_Training_Level1.pdf).

Praxisplan für ersten Halbmarathon. Fundstelle: Week1: vier Lauftage, langer Lauf fünf Meilen; daher keine Couch-to-Run-Vorlage. **Zugang:** offizieller dreiseitiger PDF und relevante Webseitenpassagen. Kein Wirksamkeitsnachweis oder universelle Mindestanforderung. **Einsatz:** Abgleich von Vorlagenstart und tatsächlicher Fähigkeit. Wiederveröffentlichung/Umarbeitung laut B.A.A. nur mit Zustimmung.

### S30

**Boston Athletic Association (aktuelle Webseite, abgerufen 2026). B.A.A. 10K Training, Level One.** [Offizieller Plan](https://www.baa.org/races/boston-10k/info-for-athletes/b-a-a-10k-training/).

Offizielle Trainerpraxis; Fundstellen: Notes, Level One, Week1–2. Enthält bereits laufende Einheiten und Tempoanteile; „neu im Sport“ nicht als automatische individuelle Eignung interpretieren. **Zugang:** Webseite geöffnet, Hinweise und Einstieg geprüft. **Einsatz:** Strukturreferenz, nicht ungeprüfte Übernahme. Kein wissenschaftlicher Beleg für einzelne Wochenabstände; Wiederverwendung/Umarbeitung ohne Zustimmung untersagt.

### S31

**PAR-Q+ Collaboration (aktuelle offizielle Downloads, abgerufen 2026). PAR-Q+ and ePARmed-X+.** [Offizielle Formulare und Bedingungen](https://eparmedx.com/print-versions-of-par-q/).

Voruntersuchungs-/Screeninginstrument mit eigenem Folgepfad. Fundstelle: Download-Einleitung/Nutzungsbedingungen. Formulare sollen unverändert bleiben und dürfen ohne ausdrückliche schriftliche Zustimmung nicht in elektronische Fragebögen oder abgeleitete Materialien eingebaut werden. **Zugang:** indexierter offizieller Seitentext; direkter Seitenaufruf 403. **Einsatz:** externe Referenz, kein kopierter Fragenkatalog. Ein eigener App-Screeningablauf darf nicht als validierter PAR-Q+ ausgegeben werden.

### B01 – Buch zur späteren Vertiefung, nicht als ausgewertet gezählt

**ACSM’s Guidelines for Exercise Testing and Prescription, 12. Auflage.** [Offizielle ACSM-Buchseite](https://acsm.org/education-resources/books/guidelines-exercise-testing-prescription/).

Geeignet zur Vertiefung von Screening, Belastungsdosierung und klinischen Sonderfällen. **Zugang:** Buchbeschreibung geprüft, vollständiger Buchtext nicht verfügbar. Keine Seiten-/Zahlenregel dieses Dokuments wird auf ungelesene Kapitel gestützt. Über Hochschulbibliothek oder lizenziertes Exemplar beschaffen; anschließend Ausgabe und Kapitel/Fundstellen genau dokumentieren.

### B02 – Buch zur späteren Vertiefung, nicht als ausgewertet gezählt

**Daniels J (2022). Daniels’ Running Formula, 4th edition.** Human Kinetics, ISBN 9781718203662. [Verlagsseite mit Inhaltsverzeichnis](https://us.humankinetics.com/products/daniels-running-formula-4th-edition).

Geeignet für Intensitäten, VDOT und Saison-/Distanzplanung. **Zugang:** Verlagsbeschreibung/Inhaltsverzeichnis geprüft, Buchtext nicht gelesen. Kein Ersatz für medizinische Empfehlungen, keine hier behauptete Prüfung einer konkreten VDOT-Tabelle. Buchbeschaffung allein erlaubt keine Weiterveröffentlichung der Pläne/Tabellen.

## 11. Grenzen, Freigabe und Pflege

Dieses Dokument ist ein vollständiger **Vorschlag für das Regelgerüst**, keine bereits veröffentlichungsreife medizinische Anwendung und kein vollständig ausgearbeiteter Wettkampfplan für jede Distanz. Die Schritte vor einem tatsächlichen Einsatz sind konkret:

1. **Fachliche Prüfung:** Warnsymptom-/Beschwerde-/Wiedereinstiegsabläufe durch qualifizierte Sportmedizin/Physiotherapie prüfen lassen. Das ist unsere Empfehlung zur Qualitätssicherung, keine von einer Studie erteilte Zertifizierung.
2. **Produktparameter entscheiden:** G09 mit 5-%-Deckel, zwei verträglichen Wochen, Intensitätslimit und Erholungsabständen ausdrücklich als eigene Policy annehmen oder anpassen. Bis dahin Status Proposed belassen.
3. **Vorlagenbestand herstellen:** Pro unterstützter Distanz eine fachlich geprüfte, konsistente und rechtlich nutzbare Vorlage hinterlegen. Bei offenen Rechten nur verlinken; keine stillen Kopien.
4. **Daten und UI ergänzen:** Ohne aktuelle Symptome, Vollständigkeit und Rückmeldungen kann der bestehende Datenvertrag die vorgeschlagene Logik nicht zuverlässig abbilden. Nicht vorhandene Funktionen sichtbar als noch nicht unterstützt behandeln.
5. **Implementierung und Abnahme:** Regelengine, alle Zugangswege, Fallkatalog T01–T45 und Browserabläufe prüfen. Tests belegen das spezifizierte Softwareverhalten, nicht klinische Sicherheit oder Verletzungsvermeidung.

Änderungen an Quellen, Regeln oder Parametern erhalten Datum, Version, Grund und betroffene Prüffälle. Wiederprüfung vor wesentlicher Funktionserweiterung und bei relevanten neuen Leitlinien/Korrekturen; zusätzlich kann halbjährlich eine Literaturprüfung als Projektaufgabe vorgesehen werden. Hier wurde keine Automation eingerichtet. Statistiken über Planfehler, veraltete Empfehlungen und fehlende Rückmeldungen unterstützen die Pflege; Verletzungsrisiko oder Wirksamkeit dürfen daraus ohne geeignetes Studiendesign nicht behauptet werden.

**Ergebnis dieser Ausarbeitung:** 20 konkrete vorgeschlagene Guardrails, 31 Quellen-/Praxis-/Korrektureinträge mit Zugriffsstatus, zwei nicht ausgewertete Buchempfehlungen und 45 Abnahmefälle. Keine Änderung an Produktcode, Datenbank oder bestehenden Projektentscheidungen; diese Datei ist die reviewbare Entscheidungsgrundlage.
