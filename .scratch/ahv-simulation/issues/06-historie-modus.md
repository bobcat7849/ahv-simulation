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
- [ ] Node-Test Historie-Datenintegrität grün.
