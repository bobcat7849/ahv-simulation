# AHV-Finanzsimulator — Anforderungen

> **Status: Vom Nutzer bestätigt am 2026-11-28.**

## 1. Einordnung

Der Simulator zeigt die Gesamtfinanzen der AHV von 2026 bis 2065 in Jahresschritten und nominalen Franken. Der Nutzer verändert Einnahme- und Demografie-Hebel und sieht die Folgen für Ausgaben, Fonds, Finanzierungslücke und den finanzierungsnötigen Beitragssatz. Zielgruppe ist der Nutzer selbst (Nicht-Fachpublikum). Die Anwendung ist eine einzelne, offline lauffähige HTML-Seite mit Reglern und Diagrammen.

Primärquelle für Modelllogik und Kalibrierwerte ist der Wegwerf-Prototyp `prototype-ahv-finanzierung.html` (Commit 40344b8). Bei Widerspruch gilt dieses Dokument.

## 2. Begriffe

- **Finanzierungslücke**: Jahressaldo (Einnahmen minus Ausgaben); negativ = Unterdeckung.
- **Satzlücke**: finanzierungsnötiger Beitragssatz minus gewählter Beitragssatz.
- **Finanzierungsnötiger Beitragssatz**: Lohnbeitragssatz, der den Jahressaldo ausgleicht; MWST, Bundesbeitrag und Fondsertrag werden dabei aus der laufenden Simulation übernommen.
- **Ausgleichssatz**: konstanter Lohnbeitragssatz, der den Fonds Ende 2065 auf den Stand zu Beginn 2026 bringt.
- **Fonds**: Ausgleichsfonds der AHV, nominal, Stand Ende Jahr.

## 3. Funktionale Anforderungen

### 3.1 Simulation und Rechenkern

- **FR-001**: Die Anwendung MUSS die AHV-Finanzen für die Jahre 2026 bis 2065 in Jahresschritten simulieren.
- **FR-002**: Die Anwendung MUSS die BFS-Wohnbevölkerung 2024 als Startwert in Ein-Jahres-Kohorten 0–95+ abbilden und je Jahr fortschreiben: altern, mit einer altersabhängigen Sterberate sterben, konstante Geburten addieren und die Nettowanderung nach dem Altersmuster 15 % 0–19, 55 % 20–39, 28 % 40–64, 2 % 65+ verteilen.
- **FR-003**: Die Anwendung MUSS die Sterberate linear über den Horizont so verschieben, dass die Lebenserwartung 2065 um den eingestellten Wert höher liegt als 2026.
- **FR-004**: Die Anwendung MUSS die Erwerbstätigen aus der Bevölkerung 15 bis Rentenalter−1 mit der konstanten Quote 0,87 und aus der Bevölkerung ab Rentenalter mit der konstanten Quote 0,13 ableiten.
- **FR-005**: Die Anwendung MUSS die Lohnmasse als Erwerbstätige × Bruttolohn je Erwerbstätigen berechnen; der Bruttolohn wächst mit dem Lohnwachstums-Regler.
- **FR-006**: Die Anwendung MUSS die Ausgaben als Bevölkerung ab Rentenalter × 30'700 CHF je Rentner berechnen (Kalibrierwert ohne 13. Rente; HE und Verwaltung enthalten) und diesen Wert mit dem gemischten Rentenindex fortschreiben: 50 % Teuerung, 50 % Lohnwachstum. Der Kalibrierwert ist für Rentenalter 65 kalibriert und bleibt je Rentner konstant, auch bei einem anderen Rentenalter (bewusste Vereinfachung).
- **FR-007**: Die Anwendung MUSS auf die Ausgaben nach FR-006 ab 2026 zusätzlich den Faktor 13/12 anwenden (13. AHV-Rente; erste Auszahlung Dezember 2026).
- **FR-008**: Die Anwendung MUSS den Fondsertrag als Rendite × positiven Fondsstand am Jahresanfang berechnen; bei negativem Fondsstand ist der Ertrag null (keine Zinslast).
- **FR-009**: Die Anwendung MUSS den Fondsstand je Jahr als Fondsstand Vorjahr + Einnahmen − Ausgaben berechnen.
- **FR-010**: Die Anwendung MUSS die Einnahmen je Jahr getrennt nach Lohnbeiträgen, MWST, Bundesbeitrag und Fondsertrag ausweisen.
- **FR-011**: Die Anwendung MUSS die Lohnbeiträge als Beitragssatz × Lohnmasse, die MWST als Punkte × 4'842 Mio CHF (Basis 2026, Ertrag je Punkt +2,5 %/Jahr) und den Bundesbeitrag als Anteil × Ausgaben berechnen.
- **FR-012**: Die Anwendung MUSS den finanzierungsnötigen Beitragssatz je Jahr als (Ausgaben − MWST − Bundesbeitrag − Fondsertrag) / Lohnmasse berechnen; der Fondsertrag folgt dabei aus dem mit dem gewählten Satz simulierten Fonds (Fonds-Rückkopplung).
- **FR-013**: Die Anwendung MUSS den Ausgleichssatz als konstanten Lohnbeitragssatz berechnen, bei dem der Fonds Ende 2065 dem Fondsstand zu Beginn 2026 (60'359 Mio CHF) entspricht; die Berechnung erfolgt per Bisektion über die gesamte Simulation.
- **FR-014**: Die Anwendung MUSS bei nicht erreichbarem Ausgleichssatz die nächstliegende Grenze (0 % oder 30 %) mit dem Richtungszeichen `<` oder `>` anzeigen.
- **FR-015**: Die Anwendung DARF kein ungewichtetes Mittel der Jahreswerte als Kennzahl berechnen oder anzeigen.

### 3.2 Eingaben

- **FR-016**: Die Anwendung MUSS die zehn Regler gemäss Tabelle 1 anbieten.
- **FR-017**: Die Anwendung MUSS Teuerung und Geburten als eigene Regler anbieten; Teuerung wirkt auf den Rentenindex, Geburten auf die Bevölkerungsfortschreibung.
- **FR-018**: Die Anwendung MUSS genau drei geführte Szenarien auf Knopfdruck anbieten und dabei die Regler auf die Szenario-Werte setzen: «BSV-Basis» (Regler auf den Default-Werten, damit auch das Rentenalter auf 65), «Reformpaket» (MWST-Anteil 1,5 Punkte, Lohnbeitragssatz 9,4 %, Fondsrendite 4,0 %) und «Alterung verschärft» (Lebenserwartung +5 Jahre bis 2065, Nettowanderung 37'500 p.a.). Ein Szenario «Beitragssatz eingefroren» entfällt bewusst, weil der Ausgleichssatz die Aussage sauberer zeigt; der finanzierungsnötige Satz ersetzt die Szenarien nicht.
- **FR-019**: Die Anwendung MUSS nach jeder Regleränderung alle Kennzahlen, Diagramme und Tabellenwerte neu berechnen und ohne Seitenneuladen anzeigen.

**Tabelle 1 — Regler**

| Hebel | Default | Bereich |
|---|---|---|
| Lohnbeitragssatz AN+AG | 8,7 % | 6–14 % |
| MWST-Anteil | 1,0 Prozentpunkt | 0–3 Punkte |
| Bundesbeitrag | 20,2 % der Ausgaben | 0–40 % |
| Fondsrendite | 2,5 % p.a. | −2 % bis 6 % |
| Nettowanderung | 75'000 Personen p.a. | 0–150'000 |
| Lebenserwartung bis 2065 | +3 Jahre | +0 bis +8 Jahre |
| Rentenalter | 65 Jahre | 62–70 Jahre |
| Lohnwachstum | 1,8 % p.a. | 0–4 % |
| Teuerung | 1,0 % p.a. | 0–3 % |
| Geburten | 82'000 p.a. | 50'000–120'000 |

### 3.3 Ausgabe

- **FR-020**: Die Anwendung MUSS die Einnahmen, Ausgaben, den Saldo, den Fondsstand und den nötigen Beitragssatz für jedes Jahr 2026–2065 als Diagramm sowie als Kennzahlen zeigen: Ausgleichssatz, Erschöpfungsjahr des Fonds (erstes Jahr mit Fondsstand unter null, sonst «nicht bis 2065»), nötiger Beitragssatz 2065 und Fondsstand Ende 2065 mit Jahressaldo 2065.
- **FR-021**: Die Anwendung MUSS die Jahreswerte in einer Tabelle mit Einnahmen je Quelle, Ausgaben, Saldo, Fondsstand und nötigem Beitragssatz darstellen; die Tabelle zeigt mindestens alle fünf Jahre und das Jahr 2065.
- **FR-022**: Die Anwendung MUSS in den Diagrammen für Fondsstand, Ausgaben und Einnahmen die BSV-Referenzpunkte 2026, 2030, 2035 und 2040 als separate Marker zeigen.
- **FR-023**: Die Anwendung MUSS die BSV-Quelle als Fussnote nennen (Finanzperspektiven AHV, Nominalszenario, Stand 2.7.2026) und den 2040-Punkt als stark gerundet und trendbrechend kennzeichnen.
- **FR-024**: Die Anwendung MUSS zwischen der Projektion 2026–2065 und der Historie 1948–2025 umschaltbar sein.
- **FR-025**: Die Anwendung MUSS im Historie-Modus die amtliche Reihe BFS/BSV T 13.04.01.01 für Fondsstand, Ausgaben und Einnahmen über ihre 17 Stützjahre 1948–2025 zeigen und die Meilensteine AHV-Start 1948, Mischindex 1979, Demografieprozent 1999, Golderlös 2007, Fonds-Trennung 2011, STAF 2020, AHV 21 2024 und 13. Rente 2026 markieren.
- **FR-026**: Die Oberfläche MUSS deutsch und in der Domänensprache der AHV beschriftet sein (z. B. Lohnbeitragssatz, Ausgleichsfonds, 13. AHV-Rente).

## 4. Nicht-funktionale Anforderungen

- **NFR-001**: Die Anwendung MUSS als eine einzelne HTML-Datei per Doppelklick ohne Server, Netzwerk und CDN lauffähig sein; alle Stile, Skripte und Daten sind inline.
- **NFR-002**: Alle Kalibrierwerte und festen Modellannahmen MÜSSEN in einem benannten Kalibrierobjekt liegen und je Wert eine kurze Begründung oder Quelle tragen; die Default-Werte der Regler stehen in einem separaten Standardobjekt.
- **NFR-003**: Der Rechenkern MUSS eine reine Funktion ohne DOM- oder Browserzugriff sein, für dieselben Eingaben dasselbe Ergebnis liefern und ohne die HTML-Seite in einer anderen Codebasis ausführbar sein. Er DARF Eingabewerte nicht auf die Reglerbereiche (Tabelle 1) begrenzen — die Bereichsdurchsetzung liegt in der Oberfläche — und MUSS fehlende Eingabeschlüssel auf die Default-Werte (Tabelle 1) zurückfallen lassen; fehlt `rentenalter`, gilt der Default 65.
- **NFR-004**: Bei Default-Parametern MUSS die relative Abweichung zu den BSV-Referenzwerten 2026 bei Ausgaben und Einnahmen unter 3 % liegen, 2030 der Fondsstand innerhalb von ±2 Mrd CHF und 2035 innerhalb von ±3 Mrd CHF; 2040 ist kein Abnahmekriterium. Jede Änderung an Kalibrierwerten (NFR-002) oder BSV-Referenzpunkten MUSS den automatisierten Vergleich erneut erfüllen. *Der Prototyp erreicht 2030 −1,4 Mrd und 2035 −2,9 Mrd; die Differenz folgt aus den tieferen Umlagedefiziten der Mittelsjahre (Einnahmepfad), nicht aus fehlenden Umwertungsgewinnen — die Rendite steht für das gesamte Anlageergebnis inkl. Kursschwankungen (OQ-001).*

## 5. Constraints

- **C-001 Nominalrechnung**: Alle Geldwerte sind nominal in CHF; die Anwendung rechnet und zeigt keine inflationsbereinigten oder diskontierten Werte.
- **C-002 Gesetzliche Defaults**: Lohnbeitragssatz AN+AG 8,7 %, Bundesbeitrag 20,2 % der Ausgaben, 13. AHV-Rente ab 2026 (erste Auszahlung Dezember 2026), MWST-AHV-Anteil 1,0 Prozentpunkt.
- **C-003 Offizielle Daten**: Startbevölkerung 2024 nach BFS; Historie 1948–2025 nach BFS/BSV T 13.04.01.01 (17 Stützjahre); BSV-Referenzpunkte nach Finanzperspektiven AHV, Nominalszenario, Stand 2.7.2026.
- **C-004 Modellumfang**: Nicht im Umfang: individuelle Rentenprognosen, Frühbezüge, Ergänzungsleistungen, IV-Zahlungen, Reformen, die die Rentenhöhe selbst verändern (Ausgaben folgen nur aus Demografie und Mischindex, FR-006), sowie die kleinen Einnahmeposten Ersatzbeiträge, Spielbankenabgabe und Eigenemission (< 1 % der Einnahmen).
- **C-005 Eigenständigkeit**: Das Projekt ist eigenständig und hängt nicht von `steuer-schweiz` ab.

## 6. Entschiedene Fragen (OQ)

| ID | Frage | Entscheid (2026-11-28) |
|---|---|---|
| OQ-001 | Sollen Kurs-/Umwertungsgewinne und IV-Darlehen im Fondsverlauf abgebildet werden (ja/nein/später)? Die BSV-Zeilen 2026–2035 schliessen nicht (Salden −31,6 Mrd, Fonds −20,3 Mrd); der Prototyp liegt 2035 bei 37,1 statt 40,0 Mrd (−2,9 Mrd) und 2030 bei 55,2 statt 56,6 Mrd (−1,4 Mrd). | Nein, nicht modelliert; das Modell bleibt bewusst minimal pessimistisch gegenüber der BSV-Fondsbuchführung (Umwertungsgewinne). |
| OQ-002 | Soll die Sensitivität des Ausgleichssatzes gegenüber dem Lohnwachstum als Szenario angeboten werden, oder bleibt 1,8 % p.a. die feste Annahme? Prototyp: 1,8 % → 10,8 %, 2,5 % → 10,2 %. | Nein; Lohnwachstum bleibt Regler, kein eigenes Szenario. |
| OQ-003 | Ist der BSV-Punkt 2040 als Abnahmekriterium unbrauchbar, sodass nur 2026/2030/2035 validiert werden? BSV 2040: 85,7 Mrd Ausgaben, Modell 91,4 Mrd (+6,7 %); Fonds 20,0 vs. −1,7 Mrd; BSV-Zeile stark gerundet und trendbrechend. | Ja; 2040 bleibt sichtbarer Referenzpunkt, gilt aber nicht als Genauigkeitsmassstab. Validierungsanker sind 2026/2030/2035. |
| OQ-004 | Ist die Erwerbsquote 15–64 = 0,87 als Näherung akzeptiert, obwohl sie über der BFS-Quote liegt, weil Grenzgänger und Selbständige im Kohortenmodell fehlen? | Ja, als akzeptierte Näherung bestätigt. |
| OQ-005 | Enthält der Kalibrierwert 30'700 CHF je 65+-Einwohner die 13. Rente bereits, oder wird sie ab 2026 zusätzlich mit 13/12 aufgeschlagen? Der Prototyp schlägt 13/12 auf (2026: 58,5 Mrd Ausgaben, BSV 58,5 Mrd); ohne den Faktor wären es 54,0 Mrd; der Prototyp-Kommentar sagt «inkl. 13. Rente». | Nein; 30'700 ist der Basissatz ohne 13. Rente, 13/12 schlägt ab 2026 zusätzlich auf. Die Rechnung stimmt; nur der Prototyp-Kommentar «inkl. 13. Rente» ist falsch (Fix separat). |

Alle fünf Fragen sind entschieden; es bleiben keine offenen OQ.
