# Testdesign 07 — Abnahme: Artefakt ist die Anwendung (contract)

> Naht-Legende: **Artefakt** = Artefaktvertrag/Node-Tore (`contract`), **DOM/Prozess** = manuelle Abnahme. Abhängigkeit: Tickets 02–06 müssen zuerst existieren (Checkliste prüft deren Merkmale); Ticket 07 ist blocked-by 02, 03, 04, 05, 06.

## Testfälle Artefaktvertrag / Node-Tore

**T07-1 Checklisten-Komplettheit** (Artefakt, `contract`)
- Zweck: die Abnahme-Checkliste deckt die Oberfläche vollständig ab, bevor der Mensch abnimmt.
- Eingabe: die bereitgestellte Checkliste (Dokument).
- Erwartet: jedes Verhalten von FR-016 bis FR-026 und die NFR-001-Eigenschaft (einzelne Datei, Doppelklick, offline) kommen je mindestens einmal als Prüfpunkt vor; kein FR-016–026 bleibt ohne Prüfpunkt.
- Deckt: alle FR-016–026 (Traceability), NFR-001.
- Nutzen-Retest: fällt, wenn ein Kriterium aus der Checkliste gestrichen/vergessen wird.
- Flag: leichtgewichtiger Dokument-Gate (z. B. ID-Scan im Checklisten-Dokument, analog Spec-Lint); falls das Team das als Overkill sieht, genügt der manuelle Abgleich gegen die Ticketliste — der Fall ist optional.

**T07-2 Node-Tore komplett** (Artefakt, `contract`)
- Zweck: alle automatisierten Tore sind grün, bevor der Mensch abnimmt.
- Eingabe: `node --test tests/` (Suite inkl. Frische und Offline-Scan).
- Erwartet: T01-1–T01-14, T02-1, T03-1, T04-1, T06-1 grün; kein Test übersprungen (`-m "not slow"` leer).
- Deckt: NFR-001, NFR-004, ADR-001.

## Testfälle DOM / Prozess

**M07-1 Menschliche Abnahme am Artefakt** (Prozess, laut Ticket)
- Ablauf: committetes `index.html` offline per Doppelklick; Checkliste (FR-016–026, NFR-001) Punkt für Punkt abarbeiten; Funde als Fix-Tickets zurück.
- Erwartet: alle Punkte bestanden; erst dann gilt das Artefakt als die Anwendung (contract-Schritt).
- Kein automatisierter Testfall — dies ist der vom Ticket vorgesehene Mensch-Schritt.

**M07-2 Paritäts-Spotcheck gegen den Prototyp** (DOM)
- Ablauf: Artefakt und `prototype-ahv-finanzierung.html` bei Defaults nebeneinander.
- Erwartet: konsistente Kennzahlen: Ausgaben 2026 58'534,7 Mio (= 58,5 Mrd), Fonds 2030 55'199,0 Mio (= 55,2 Mrd), Ausgleichssatz 10,762 % (Prototyp-Anzeige gerundet 10,8), Erschöpfungsjahr 2040; dieselbe Probe einmal unter Reformpaket-Einstellungen (9,4 % / 1,5 Punkte / 4,0 %).
- Deckt: indirekt FR-001–015, FR-020; NFR-004 (visuelle Bestätigung).
- Grenz-/Zweig: ja — ein zweiter Parametersatz ausserhalb der Defaults.

## Abdeckung Akzeptanzkriterien (Ticket 07)

- AK «Abnahme-Checkliste vollständig bereitgestellt» → T07-1 (+ manuelle Abgleichung).
- AK «Mensch führt die Abnahmeschritte durch» → M07-1 (Prozess, kein Testfall).
- AK «Paritäts-Spotcheck gegen den Prototyp durchgeführt» → M07-2.
- AK «Alle Node-Tore grün» → T07-2.
- AK «Funde als Fix-Tickets; contract nach bestandener Abnahme» → Prozess, kein Testfall.

## Lücken (zurück an die Designstufe)

Keine — die beiden Prozess-AKs (Mensch führt Abnahme durch, contract-Erklärung) sind im Ticket ausdrücklich als Mensch-Schritte vorgesehen, nicht als Testlücke.
