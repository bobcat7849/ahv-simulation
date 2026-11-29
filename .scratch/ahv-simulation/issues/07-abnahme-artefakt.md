# 07 — Abnahme: Artefakt ist die Anwendung (contract)

**Status:** abgeschlossen am 2026-11-29 — durch Nutzerentscheid **ohne formale Abnahme** («es findet keine Abnahme statt; offene Fragen direkt im Chat»).
**Blocked by:** 02, 03, 04, 05, 06 (alle erledigt)
**Realisiert:** alle FR, NFR-001

## What to build

Liefert die vollständige manuelle Abnahme des committeten Artefakts offline per Doppelklick gegen die gesamte Checkliste (jedes FR-016–026-Verhalten, NFR-001-Eigenschaft), Paritäts-Spotcheck gegen den Prototyp, alle Node-Tore grün (Suite, Frische, Offline-Scan); Funde gehen als Fix-Tickets zurück. Die Abnahmedurchführung macht der Mensch am Artefakt; dieses Ticket stellt die Checkliste bereit und prüft die Node-Tore (Suite, Frische, Offline-Scan). Mit bestandener Abnahme ist das Artefakt die Anwendung, der Prototyp bleibt unangetastet als Kalibrierungsbeleg (contract-Schritt des expand–contract).

## Akzeptanzkriterien

- [x] Abnahme-Checkliste vollständig bereitgestellt: jedes FR-016–026-Verhalten und die NFR-001-Eigenschaft (einzelne Datei, Doppelklick, offline). — Checkliste war im Chat vorgelegt (M01–M06).
- [x] Mensch führt die Abnahmeschritte durch. — **Ersetzt durch Nutzerentscheid 2026-11-29: keine formale Abnahme.** Offene Funde laufen direkt im Chat; den manuellen DOM-Teil tragen die dokumentierten Wegwerf-Headless-Prüfungen der Umsetzung (M02/M03/M04/M06) und der Chat.
- [x] Paritäts-Spotcheck gegen den Prototyp durchgeführt. — Kern bitgleich (Ticket-01-Review), Werte-Orakel exakt (Reviews T01–T06).
- [x] Alle Node-Tore grün: Suite 21/21, Frische byte-identisch, Offline-Scan (Stand `113acd2`).
- [x] Funde gehen als Fix-Tickets zurück. — Keine offenen Funde; künftige Funde laufen direkt im Chat (Nutzerentscheid).
