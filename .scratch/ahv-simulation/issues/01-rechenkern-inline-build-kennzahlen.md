# 01 — Rechenkern heben, Inline-Build und Kennzahlen (Walking Skeleton)

**Status:** ready-for-agent
**Blocked by:** —
**Realisiert:** FR-001–015, FR-020/026 (Teil), NFR-001–004, ADR-001

## What to build

Liefert den kompletten Rechenkern als 1:1-Umzug (drei Deltas: Node-Exportwächter, fondsStart-Kommentarfix, lohnStart-Begründung; Szenariotabelle folgt in 04), den deterministischen Inline-Build mit Seitenvorlage und committetem Artefakt, die minimale Schale (deutscher Seitenkopf, vier Kennzahlen-Karten bei Defaults), die volle Kern-Testmatrix (Parität, NFR-004-Tor mit Quellenwächter, Determinismus, Grenzfälle, Rückkopplung, Pfade, Monotonie, 13. Rente) sowie Offline-Scan und Frische-Test. Expand–contract-Schritt 1: der Prototyp bleibt eingefroren, das Artefakt entsteht; vertikaler Schnitt Modell→Schale→Tests, Struktur gemäss design.md §2, Messwerte als Orakel gemäss design.md §3/§5.

## Akzeptanzkriterien

- [ ] Doppelklick auf das committete Artefakt zeigt offline einen deutschen Seitenkopf und vier korrekte Kennzahlen-Karten bei Defaults.
- [ ] `node --test` grün: Parität, NFR-004-Tor mit Quellenwächter, Determinismus, Grenzfälle, Rückkopplung, Pfade, Monotonie, 13. Rente.
- [ ] Offline-Scan und Frische-Test grün (Nachbau byte-identisch).
- [ ] Der Prototyp bleibt unangetastet.
