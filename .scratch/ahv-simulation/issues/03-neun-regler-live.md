# 03 — Neun Regler live ohne Seitenneuladen

**Status:** ready-for-agent
**Blocked by:** 02
**Realisiert:** FR-016, 017, 019

## What to build

Liefert die neun Regler nach Tabelle 1 (Label, Bereich, Schritt, Anzeigeformat, Spannen), den Reset-Knopf «BSV-Basis zurücksetzen» und die Neuberechnung alles Sichtbaren nach jeder Reglerbewegung; Bereichsdurchsetzung liegt allein in der Schale. Grün bleibender expand–contract-Batch; Struktur gemäss design.md §2.

## Akzeptanzkriterien

- [ ] Neun Regler nach Tabelle 1 vorhanden (Label, Bereich, Schritt, Anzeigeformat, Spannen), plus Reset-Knopf «BSV-Basis zurücksetzen».
- [ ] Jeder Regler bewegt Kennzahlen und Kurven sofort, ohne Seitenneuladen.
- [ ] Extremstellungen entsprechen den Grenzen der Tabelle 1 (manuelle Prüfung).
- [x] Suite grün. (16/16, geprüft 2026-11-29)

## Manuelle Abnahme (Testdesign 03)

- [ ] **M03-1 Regler nach Tabelle 1** (FR-016, FR-017, C-002, FR-026): Artefakt per Doppelklick öffnen; neun Regler in der Reihenfolge der Tabelle 1, je deutsches Label, Spannen-Anzeige, Schrittweite und Ausgangsstellung auf dem Default (Lohnbeitragssatz 8.7 %, MWST-Anteil 1.0 Punkte, Bundesbeitrag 20.2 % der Ausgaben, Fondsrendite 2.5 % p.a., Nettowanderung 75'000 Personen, Lebenserwartung +3.0 Jahre, Lohnwachstum 1.8 %, Teuerung 1.0 %, Geburten 82'000); «BSV-Basis zurücksetzen» setzt alle neun auf die Defaults und rechnet neu.
- [ ] **M03-2 Live-Update ohne Seitenneuladen** (FR-019): jeden der neun Regler einzeln bewegen; Kennzahlen und alle sechs Kurven aktualisieren sofort, URL unverändert, kein Neuladen-Flash.
- [ ] **M03-3 Extremstellungen = Bereichsgrenzen** (FR-016, NFR-003): alle Regler an beide Grenzen (z. B. MWST 0 und 3 Punkte, Rendite −2 % und 6 %, Beitragssatz 6 % und 14 %); die Oberfläche begrenzt auf die Tabelle-1-Spannen, keine Werte ausserhalb einstellbar, keine NaN in Kennzahlen und Kurven.

Automatisiert in diesem Ticket: T03-1 in `tests/modell.test.js`; Regler-Rendering, Live-Update und Bereichsdurchsetzung bleiben bewusst manuell (design.md §5).
