# Testdesign 01 — Rechenkern heben, Inline-Build und Kennzahlen (Walking Skeleton)

> Naht-Legende: **Kern** = Kern-API in Node (`tests/*.test.js`, Marker `unit`), **Artefakt** = Artefaktvertrag (`contract`), **DOM** = manuelle Abnahme-Checkliste.
> Orakel ausschliesslich design.md §3/§5 (Messung 28.11.2026, HEAD 8709829). Abhängigkeit: alle T01-Fälle müssen zuerst existieren — späteren Tickets gilt «muss zuerst existieren».

## Testfälle Kern-API (Node)

**T01-1 Parität des 1:1-Umzugs** (Kern, `unit`)
- Zweck: Pinnen der übernommenen Prototyp-Zahlen (gleiche Zahlen, gleiche Operationsreihenfolge).
- Eingabe: `simuliere({})` (alle neun Defaults).
- Erwartet: `ausgaben[2026]` = 58'534,7 Mio (±0,1 Mio); `fonds[2030]` = 55'199,0 Mio (±0,1 Mio).
- Deckt: FR-001, FR-006, FR-007, FR-009 (indirekt FR-002–005, 010/011).
- Grenz-/Zweig: nein. Nutzen-Retest: fällt bei jeder Zahländerung im Kern (Kalibrierdrift, Operationsreihenfolge) — stärkster Drift-Wächter, behalten.
- Flag: Abweichungstoleranz ±0,1 Mio verifiziert die QA-Stufe gegen die Messung.

**T01-2 NFR-004-Anker-Tor** (Kern, `unit`)
- Zweck: Kalibrierung trifft die BSV-Referenz innerhalb der Toleranzen; Nachkalibrier-Tor für jede künftige KAL-/BSV_REF-Änderung.
- Eingabe: `simuliere({})` verglichen gegen `bsvReferenz.punkte` (derselbe Eigentümer, keine Kopien).
- Erwartet: |Δ Ausgaben 2026| < 3 % und |Δ Einnahmen 2026| < 3 %; Fonds 2030 innerhalb ±2 Mrd; Fonds 2035 innerhalb ±3 Mrd; 2040 nur informativ geloggt, keine Assertion (OQ-003).
- Deckt: NFR-004.
- Grenz-/Zweig: nein. Gemessen: +0,10 % (Ausgaben), +1,96 % (Einnahmen), −1,4 Mrd (2030), −2,9 Mrd (2035).

**T01-3 Quellenwächter** (Kern, `unit`)
- Zweck: verhindert stilles Umankern der BSV-Referenz.
- Eingabe: `bsvReferenz.quelle`.
- Erwartet: beginnt mit «BSV Finanzperspektiven AHV, Nominalszenario (laufende Preise), Stand 2.7.2026».
- Deckt: C-003, FR-023 (Quellenstring), NFR-004 (Integrität).
- Nutzen-Retest: fällt bei jedem Umbenennen/Neuverankern.

**T01-4 Determinismus** (Kern, `unit`)
- Zweck: NFR-003 — reine Funktion, keine verborgenen Zustände.
- Eingabe: `simuliere({})` zweimal nacheinander.
- Erwartet: beide Rückgaben als JSON byte-identisch.
- Deckt: NFR-003.

**T01-5 Grenzfälle Ausgleichssatz (FR-014-Zweige)** (Kern, `unit`)
- Zweck: beide Grenzzweige `<`/`>` prüfbar machen, ohne einen Testhaken zu öffnen — über Funktionswerte ausserhalb der Reglerbereiche (Absicht, design.md §2).
- Eingabe: `ausgleichssatz({bundesanteil: 0,9})` und `ausgleichssatz({bundesanteil: −5})`.
- Erwartet: `{grenze: "<"}` bzw. `{grenze: ">"}`; `grenzeWert` = nächstliegende Grenze 0 bzw. 0,30.
- Deckt: FR-014, NFR-003 (kein Klampfen).
- Grenz-/Zweig: ja — beider Richtungszeichen. Flag: Einheit von `grenzeWert` (Anteil 0–1 vs %) ist im Design nicht ausgeschrieben; im ersten Lauf verifizieren (Designstufe-Nachtrag, kein Blocker).

**T01-6 Fonds-Rückkopplung** (Kern, `unit`)
- Zweck: nötiger Satz nutzt den Ertrag aus dem simulierten, nicht aus einem ausgeglichenen Fonds.
- Eingabe/Erwartet: (a) `rendite = 0` → `ertraege` exakt 0 in allen 40 Jahren und `noetigerSatz(t)` = (ausgaben − mwst − bund) / lohnmasse exakt; (b) `rendite > 0` → `ertraege(t)` = max(0, fonds(t−1)) × rendite je Jahr; (c) Defaults: ab dem Fondskip (Erschöpfungsjahr 2040) `ertraege` = 0 (keine Schuldzinsen).
- Deckt: FR-008, FR-012, FR-020 (Erschöpfungsjahr).
- Grenz-/Zweig: ja — Fonds ≥ 0, Fonds < 0 (Ertrags-Kip), Fondskip.
- Nutzen-Retest: fällt, wenn die Rückkopplung reverted (Ertrag aus fiktiv ausgeglichenem Fonds) oder halb eingebaut (max-Klammer fehlt) ist.

**T01-7 Pfadformeln MWST und Mischindex** (Kern, `unit`)
- Zweck: Pfadformeln driften beim Umbau — exakt pinnen, ohne die Implementierung nachzuschreiben.
- Eingabe/Erwartet: `mwst(2026, default)` = 1,0 Punkte × 4'842 Mio = 4'842 Mio exakt; `mwst(t+1)/mwst(t)` = 1,025 exakt je Jahr (FR-011); Verdopplung von `mwstPunkte` verdoppelt `mwst(t)`. `renteJahr(2026)` = 33'258 CHF; mit `preisindex = 0` und `lohnwachstum = 0` bleibt `renteJahr` über alle Jahre konstant bei 33'258 (Index-Pfad eingefroren, 13/12 enthält OQ-005).
- Deckt: FR-011, FR-006, FR-017 (Teuerung eigener Regler).
- Grenz-/Zweig: ja — MWST-Punkte 0 (Fallback-Verhalten: `mwst` ≡ 0).
- Gestrichen/geschärft: ursprünglich absoluter MWST-Wert 2065 per handgerechneter Formel — gestrichen (Tautologie-Risiko, fehleranfällige Rechnung); ersetzt durch Verhältnis-Assertion 1,025.

**T01-8 Ausgleichssatz: Wurzel, Extreme, FR-014-Zweige** (Kern, `unit`)
- Zweck: Bisektion konvergiert gegen die richtige Wurzel; f monoton steigend; FR-014-Zweige über Funktionswerte prüfbar.
- Eingabe/Erwartet: (a) `ausgleichssatz({})` → `wert` ≈ 10,762 % (Toleranz ±0,05 %-Punkte); (b) `lohnwachstum = 0,025` → 10,20 % (OQ-002); (c) Entlastung — Teil-Extrem-Stand gemäss design.md §3.5: `mwstPunkte` 3, `bundesanteil` 0,40, `rendite` 0,06, `migration` 150'000, `lebenserwartungPlus` 0, `geburten` 120'000, `lohnwachstum`/`preisindex` auf Defaults → `wert` ≈ 4,33 % (±0,05 %-Punkte); (d) Belastung — Voll-Extreme aller acht Hebel: `mwstPunkte` 0, `bundesanteil` 0, `rendite` −0,02, `migration` 0, `lebenserwartungPlus` 8, `geburten` 50'000, `lohnwachstum` 0, `preisindex` 0,03 → `{wert: null, grenze: ">", grenzeWert: 0.30}` (FR-014-«>»-Zweig, über die Reglerbereiche erreichbar — die frühere Behauptung der Unerreichbarkeit mit Messwert 15,48 % war falsch und fällt); (e) «<» bleibt unerreichbar — bestes Entlastungs-Extrem (alle acht Hebel in Entlastungsrichtung: `mwstPunkte` 3, `bundesanteil` 0,40, `rendite` 0,06, `migration` 150'000, `lebenserwartungPlus` 0, `geburten` 120'000, `lohnwachstum` 0,04, `preisindex` 0) → `wert` ≈ 3,54 % > 0 (±0,05 %-Punkte), also ein gewöhnlicher Wurzelwert, kein `{grenze: "<"}`; (f) Monotonie-Sonde `fondsEnde(s)` über s ∈ [0, 30] %, 61 Stützpunkte, nicht fallend — für Defaults, maximale Entlastung und maximale Belastung; (g) gefundener Satz s* reproduziert `fondsEnde(s*)` ≈ `fondsStart` (Toleranz gemäss §3.5 von QA verifiziert) — für die Wurzelfälle (a)–(c) und (e); (d) hat keine Wurzel.
- Deckt: FR-013, FR-015 (Endwerte statt Mittel), FR-014 (Zweig «>» nun über die Reglerbereiche erreichbar — alte Unerreichbarkeits-Annahme korrigiert; Funktionswerte ausserhalb der Reglerbereiche bleiben via T01-5 abgesichert).
- Grenz-/Zweig: ja — Teil-Extrem-Entlastung (c), Voll-Extrem-Belastung mit «>»-Zweig (d), «<»-Unerreichbarkeit (e), Monotonie-Sonde über drei Stände (f) (Richtungen belegt durch OQ-002 und FR-011/012; beitragssatz egal — s wird gesucht).

**T01-9 fondsStart-Kommentarfix (Erratum)** (Kern, `unit`)
- Zweck: fondsStart ist der Stand **Beginn 2026** (60'359 Mio, FR-013), nicht Ende 2026.
- Eingabe/Erwartet: `kennzahlen.fondsStart` = 60'359 Mio (±1 Mio) und identisch `jahre[0].fonds − jahre[0].saldo`; `jahre[0].fonds` (Ende 2026 simuliert) = 60'120 Mio (±1 Mio) — nur Anzeigewert, nie fondsStart.
- Deckt: FR-013, NFR-002 (Erratum-Fix, eines der Umzug-Deltas).
- Nutzen-Retest: fällt, wenn das Erratum reverted (fondsStart = 60'120) — genau der beabsichtigte Fix-Nachweis.

**T01-10 Fehlende Schlüssel → Defaults** (Kern, `unit`)
- Zweck: NFR-003-Fallback-Pfad — fehlende Eingabeschlüssel fallen auf STANDARD zurück.
- Eingabe/Erwartet: `simuliere({})` deep-equal `simuliere(STANDARD)`; `simuliere({rendite: 0})` → `ertraege` ≡ 0, übrige Hebel wirken wie unter Defaults; kein throw, kein NaN in der Rückgabe.
- Deckt: NFR-003, FR-016 (Default-Bezug).
- Grenz-/Zweig: ja — leere Eingabe (alle Schlüssel fehlen) und Teil-Eingabe mit fehlenden Schlüsseln.

**T01-11 Kein Klampfen im Kern** (Kern, `unit`)
- Zweck: Bereichsdurchsetzung ist UI-Politik; der Kern nimmt ausserhalb liegende Werte an.
- Eingabe/Erwartet: `simuliere({beitragssatz: 0,5})` → `beitraege(2026)/beitraege_default(2026)` = 0,5/0,087 exakt (bis Rundung).
- Deckt: NFR-003 (kein Klampfen), FR-011.
- Grenz-/Zweig: ja — weit ausserhalb des Reglerbereichs 6–14 %.
- Geschärft: vage Aussage «akzeptiert grosse Werte» ersetzt durch exaktes Verhältnis; Klampfen auf 14 % würde 0,14/0,087 liefern → fail.

**T01-12 Kennzahlen-Feldset und Konsistenz** (Kern, `unit`)
- Zweck: Kennzahlen sind End-/Extremwerte, kein ungewichtetes Mittel (FR-015); Fonds-Rekursion stimmt.
- Eingabe/Erwartet: `kennzahlen` enthält genau die sechs Felder `erschöpfungsJahr`, `fondsStart`, `fondsEnde`, `fondsMinimum`, `satzEnde`, `saldoEnde` (Schreibweise gemäss design.md §3.4, im ersten Lauf verifizieren) und kein Feld mit Durchschnittssemantik; `fonds(t)` = `fonds(t−1)` + `saldo(t)` je Jahr; Defaults: `erschöpfungsJahr` = 2040 (erstes `fonds < 0`; `fonds(2039)` ≥ 0).
- Deckt: FR-009, FR-015, FR-020.
- Nutzen-Retest: Feldset-Assertion fällt, wenn eine Ø-Kennzahl eingeschmuggelt wird; Rekursions-Assertion fällt bei jeder Fonds-Änderung.

## Testfälle Artefaktvertrag

**T01-13 Offline-Scan** (Artefakt, `contract`)
- Eingabe: committetes `index.html`.
- Erwartet: kein `http(s)://`, kein externes `src=`/`href=`/`@import`.
- Deckt: NFR-001.

**T01-14 Frische-Test** (Artefakt, `contract`)
- Eingabe: `tools/baue.js` nachbauen.
- Erwartet: byte-identisch mit committetem `index.html`.
- Deckt: NFR-001, ADR-001.
- Nutzen-Retest: fällt bei jeder Hands-Editierung des Artefakts.

## Testfälle DOM manuell

**M01-1 Doppelklick-Abnahme Kennzahlen** (DOM, Checkliste 07)
- Ablauf: Artefakt per Doppelklick offline öffnen; deutscher Seitenkopf und vier Kennzahlen-Karten bei Defaults prüfen.
- Erwartet: Ausgleichssatz ≈ 10,8 %, Erschöpfungsjahr 2040, nötiger Satz 2065 sowie Fonds Ende 2065 + Saldo 2065 konsistent mit dem Prototyp (Paritäts-Spotcheck, Ticket 07 — keine Messwerte in design.md, siehe Lücke unten).
- Deckt: FR-020 (Teil), FR-026 (Teil), NFR-001.

## Abdeckung Akzeptanzkriterien (Ticket 01)

- AK «Doppelklick zeigt Kopf + vier Karten» → M01-1 (manuell) + T01-13/T01-14 als Absicherung.
- AK «node --test grün: Parität, NFR-004-Tor, Determinismus, Grenzfälle, Rückkopplung, Pfade, Monotonie, 13. Rente» → T01-1 bis T01-12 (vollständig automatisiert).
- AK «Offline-Scan und Frische grün» → T01-13, T01-14.
- AK «Prototyp bleibt unangetastet» → **kein Testfall**; Prozess-Gate (git-diff-Check am Batch-Ende), markiert.
- Bewusst nur manuell: FR-026-Beschriftung (Domänsprache) — kein automatisierbares Verhalten ohne Browser-Automatisierung (design.md §5).

## Lücken (zurück an die Designstufe)

1. **Orakel-Lücke**: für nötigen Satz 2065 (`satzEnde`), Fonds Ende 2065 (`fondsEnde`) und Saldo 2065 (`saldoEnde`) — drei der vier Karten von AK 1 — nennt design.md §3/§5 keine Messwerte. Automatisiert nur per Parität T01-1/2 einweisig abgesichert; die Karten selbst werden nur manuell gegen den Prototyp geprüft. → Orakelwerte nachliefern, falls die Karten automatisiert gepinnt werden sollen.
2. `grenzeWert`-Einheit (Anteil vs %) und exakte Kennzahlen-Feldschreibweisen: im Design nicht ausgeschrieben — beim ersten Lauf verifizieren.
