# 06 — Historie-Modus 1948–2025 mit Meilensteinen

**Status:** ready-for-agent
**Blocked by:** 02
**Realisiert:** FR-024, 025, 026

## What to build

Liefert den Umschalter Historie/Projektion; im Historie-Modus zeigen die drei Kurvenkarten die amtliche Reihe (17 Stützjahre, Achse 1948–2026) mit kollisionsarm verteilten Meilenstein-Labels (8 Meilensteine mit Tooltip), «Nominalwerte»-Hinweis und zwei Historie-Fussnoten; alle anderen Blöcke bleiben Projektion und werden ausgeblendet; Regler und Szenarien wirken nie auf die Historie. Blöcke, die zum Zeitpunkt des Umschaltens noch nicht existieren (Regler, Szenarien, Tabelle), werden beim Erscheinen ihrer Tickets automatisch mit abgedeckt; das Ausblend-Verhalten gilt für alle Projektionsblöcke, sobald sie existieren. Grün bleibender expand–contract-Batch; Struktur gemäss design.md §2 (Historie als amtliche Domänendaten im Daten-Eigentum des Kerns).

## Akzeptanzkriterien

- [ ] Umschalter Historie/Projektion vorhanden; Moduswechsel tauscht nur die drei Kurvenkarten.
- [ ] Historie-Modus zeigt die amtliche Reihe über 17 Stützjahre (Achse 1948–2026) für Fonds, Ausgaben und Einnahmen.
- [ ] Acht Meilensteine mit kollisionsarm verteilten Labels und Tooltip; «Nominalwerte»-Hinweis und zwei Historie-Fussnoten vorhanden.
- [ ] Alle übrigen Blöcke bleiben Projektion und sind im Historie-Modus ausgeblendet; Regler und Szenarien wirken nie auf die Historie.
- [x] Node-Test Historie-Datenintegrität grün. (T06-1, geprüft 2026-11-29)

## Manuelle Abnahme (Testdesign 06)

- [ ] **M06-1 Umschalter und Kartentausch** (FR-024): Artefakt per Doppelklick öffnen; Projektion ist der Standard. Auf «Historie 1948–2025» umschalten — nur die drei Kurvenkarten Fondsstand, Ausgaben und Einnahmen tauschen auf die amtliche Reihe mit Achse 1948–2026; Kennzahlen-Karten, Fussnoten und übrige Projektion verschwinden, beim Zurückschalten kehren sie unverändert zurück.
- [ ] **M06-2 Meilensteine, Hinweis, Fussnoten** (FR-025, FR-026): acht Meilensteine (1948 AHV-Start, 1979 Mischindex, 1999 Demografie%, 2007 Golderlös, 2011 Trennung, 2020 STAF, 2024 AHV 21, 2026 13. Rente) mit kollisionsarm verteilten Labels und Tooltip je Titel (2011 nennt im Tooltip die Fonds-Trennung AHV/IV/EO); «Nominalwerte — keine Inflationsbereinigung» im Raster; zwei Historie-Fussnoten (BFS/BSV T 13.04.01.01 inkl. Fonds-Definition ab 2011; «Warum»-Erklärsatz); deutsche Domänenbeschriftung.
- [ ] **M06-3 Isolation der Historie** (FR-024, FR-025): im Historie-Modus Regler bewegen und Szenarien anklicken — die Historie-Kurven ändern sich nie; zurück zur Projektion: deren Werte sind unverändert. Zusätzlich Umschalten vor und nach dem Erscheinen von Reglern/Szenarien/Tabelle prüfen (expand–contract): das Ausblend-Verhalten deckt alle Projektionsblöcke.

Automatisiert in diesem Ticket: T06-1 in `tests/validierung.test.js` (Kern-Naht, HISTORIE liegt im Kern); Umschalten, Meilenstein-Layout und Isolation bleiben bewusst manuell (design.md §5).
