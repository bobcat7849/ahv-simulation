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

## Abnahme manuell (DOM, design.md §5)

- [ ] M04-1 Szenario-Tabs (FR-018, FR-019): drei Tabs durchklicken — prototypgleiche
      Erklärtexte, Klick setzt die neun Regler sichtbar auf die Szenariowerte, alles
      rechnet ohne Seitenneuladen neu, aktiver Tab ist markiert.
- [ ] M04-2 «Freies Spiel» (FR-018, FR-019): Szenario wählen, Regler bewegen —
      Oberfläche zeigt «Freies Spiel» mit Hinweis, kein Tab mehr aktiv; danach wieder
      dasselbe Szenario wählen (Zustandsrückkehr).
- [ ] M04-3 Reformpaket-Sprung (FR-018): Regler zeigen 9,4 % (Lohnbeitragssatz),
      1,5 Punkte (MWST-Anteil), 4,0 % (Fondsrendite); die übrigen sieben Regler bleiben
      auf BSV-Defaults; Kennzahlen mit Prototyp-Parität (Spotcheck).
