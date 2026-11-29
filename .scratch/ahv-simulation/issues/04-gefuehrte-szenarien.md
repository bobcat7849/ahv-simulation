# 04 — Geführte Szenarien

**Status:** ready-for-agent
**Blocked by:** 03
**Realisiert:** FR-018, 019

## What to build

Prefactoring zuerst: Szenariotabelle (id, titel, params) zieht als viertes Umzug-Delta in den Kern, mit Node-Test der Szenariowerte wörtlich gegen FR-018 (Basis = leere Überschreibung = Defaults). Liefert drei Szenario-Tabs mit prototypgleichen Erklärtexten (Texte bleiben in der Schale), Tab-Klick setzt Regler und rechnet neu, aktiver Tab markiert, nach Reglerbewegung «Freies Spiel» mit Hinweis. Grün bleibender expand–contract-Batch; Struktur gemäss design.md §2 (Szenariowerte als Fachgrössen im Daten-Eigentum des Kerns).

## Akzeptanzkriterien

- [ ] Szenariotabelle (id, titel, params) liegt als benanntes Kernobjekt im Rechenkern.
- [ ] Node-Test der Szenariowerte wörtlich gegen FR-018 grün (Basis = leere Überschreibung = Defaults).
- [ ] Drei Szenario-Tabs mit prototypgleichen Erklärtexten; Tab-Klick setzt Regler und rechnet neu; aktiver Tab markiert.
- [ ] Nach Reglerbewegung zeigt die Oberfläche «Freies Spiel» mit Hinweis.
- [ ] Reformpaket-Sprung stellt 9,4 % / 1,5 Punkte / 4,0 % ein.
