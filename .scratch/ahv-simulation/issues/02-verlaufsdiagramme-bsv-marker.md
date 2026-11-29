# 02 — Verlaufsdiagramme der Projektion mit BSV-Markern und Fussnote

**Status:** ready-for-agent
**Blocked by:** 01
**Realisiert:** FR-020, 022, 023, 026

## What to build

Liefert den Inline-SVG-Zeichenweg (Serien, Null-Linie, Achsen, BSV-Referenzpunkte, Erschöpfungs-Markierung) und sechs Karten: Fondsstand (mit BSV-Markern und Erschöpfungslinie), Ausgaben, Einnahmen (je mit BSV-Markern), Jahressaldo, nötiger Satz gegen gewählten Satz, Bevölkerung 65+/20–64; dazu die BSV-Fussnote mit Quelle und 2040-Kennzeichnung. Grün bleibender expand–contract-Batch; Struktur gemäss design.md §2.

## Akzeptanzkriterien

- [ ] Sechs Kurven sichtbar bei Defaults: Fondsstand (mit Erschöpfungslinie), Ausgaben, Einnahmen, Jahressaldo, nötiger Satz gegen gewählten Satz, Bevölkerung 65+/20–64.
- [ ] BSV-Punkte auf den drei Karten Fondsstand, Ausgaben, Einnahmen.
- [ ] BSV-Fussnote mit Quelle und 2040-Kennzeichnung (stark gerundet, trendbrechend) vorhanden.
- [ ] Suite bleibt grün.

## Manuelle Abnahme (Testdesign 02)

- [ ] **M02-1 Sechs Kurven bei Defaults** (FR-020, FR-026): Artefakt per Doppelklick öffnen; sechs Karten mit Kurve 2026–2065; Fondsstand mit vertikaler 2040-Erschöpfungsmarke, Jahressaldo mit Null-Linie, nötiger Satz gegen gewählten Satz, Bevölkerung 65+/20–64.
- [ ] **M02-2 BSV-Marker auf drei Karten** (FR-022, FR-023): Fondsstand, Ausgaben, Einnahmen tragen die vier Marker 2026/2030/2035/2040; 2040 ist offen gezeichnet und im Tooltip als «stark gerundet, trendbrechend» benannt.
- [ ] **M02-3 BSV-Fussnote** (FR-023, FR-026): Quelle «Finanzperspektiven AHV, Nominalszenario, Stand 2.7.2026» und 2040-Hinweis, deutsche Beschriftung.

Automatisiert in diesem Ticket: T02-1 in `tests/validierung.test.js`; SVG-Zeichnung bleibt bewusst manuell (design.md §5).

**Steuerung bis Ticket 03:** keine Regler — die Seite rechnet mit den Kern-Defaults; andere Hebelstände sind in der Browser-Konsole über `AHV_MODELL.simuliere({…})` prüfbar.
