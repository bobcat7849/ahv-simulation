# Testdesign 06 — Historie-Modus 1948–2025 mit Meilensteinen

> Naht-Legende: **Kern** = Kern-API Node (`unit`), **DOM** = manuelle Abnahme-Checkliste. Das Umschalten selbst ist DOM; die Datenintegrität der amtlichen Reihe ist Kern-Export und automatisiert prüfbar (design.md §5: «Node (Daten) + manuell (DOM)»).
> Abhängigkeit: Ticket 01 und 02 müssen zuerst existieren. Ticket 06 ist blocked-by 02.

## Testfälle Kern-API (Node)

**T06-1 HISTORIE-Datenintegrität** (Kern, `unit`)
- Zweck: die amtliche Reihe (C-003) ist vollständig, sortiert und physikalisch plausibel, bevor die Schale sie zeichnet.
- Eingabe: `historie` (amtliche Reihe BFS/BSV T 13.04.01.01 + Meilensteine).
- Erwartet: genau **17 Stützjahre**, aufsteigend, erstes 1948, letztes 2025; je Stützjahr drei Werte (Fondsstand, Ausgaben, Einnahmen) ≥ 0; Einheit CHF Mrd (nur Anzeige — Pinning über Struktur, Einheiten-Mix gemäss design.md §3). Genau **8 Meilensteine** mit Jahren {1948, 1979, 1999, 2007, 2011, 2020, 2024, 2026} (FR-025 wörtlich), alle innerhalb 1948–2026; Label-Wortlaut nicht gepinnt (Domänenbeschriftung → manuell).
- Deckt: FR-025, C-003.
- Grenz-/Zweig: ja — 2026-Meilenstein liegt ausserhalb der Stützjahre 1948–2025 (in der Achse 1948–2026, Randzweig).
- Nutzen-Retest: fällt, wenn ein Stützjahr oder Meilenstein fehlt/gestrichen wird, die Sortierung kippt oder ein negativer Betrag einschleicht.
- Flag: wörtliche historische Werte werden **nicht** assertiert (C-003-Belegdaten; Verifikation über den manuellen Paritäts-Spotcheck gegen den Prototyp, M07-2) — Shipped-Data-Regel.

## Testfälle DOM manuell

**M06-1 Umschalter und Kartentausch** (DOM)
- Ablauf: Historie↔Projektion umschalten.
- Erwartet: der Wechsel tauscht **nur** die drei Kurvenkarten (Fondsstand, Ausgaben, Einnahmen) — Historie-Karten zeigen die amtliche Reihe über die Achse 1948–2026; Kennzahlen-Karten, Fussnoten und übrige Projektion bleiben unangetastet.
- Deckt: FR-024.

**M06-2 Meilensteine, Hinweis, Fussnoten** (DOM)
- Erwartet: acht Meilensteine mit kollisionsarm verteilten Labels und Tooltip (je Milestone-Titel); «Nominalwerte»-Hinweis; zwei Historie-Fussnoten; deutsche Domänenbeschriftung.
- Deckt: FR-025, FR-026.

**M06-3 Isolation der Historie** (DOM)
- Ablauf: im Historie-Modus Regler bewegen, Szenarien anklicken (falls bereits vorhanden), dann zurück zur Projektion.
- Erwartet: Historie-Kurven ändern sich durch keine Regler-/Szenario-Bedienung (amtliche Reihe, nie Modellinput); die Projektion zeigt nach der Rückkehr unveränderte Werte.
- Deckt: FR-024, FR-025 (Daten-Eigentum: reine Anzeige).
- Grenz-/Zweig (manuell): Umschalten bevor Regler/Szenarien/Tabelle existieren (expand–contract: Zwischenstände), und danach — Ausblend-Verhalten gilt für alle Projektionsblöcke.

## Abdeckung Akzeptanzkriterien (Ticket 06)

- AK «Umschalter vorhanden; Moduswechsel tauscht nur die drei Kurvenkarten» → M06-1 (manuell).
- AK «Historie-Modus zeigt amtliche Reihe über 17 Stützjahre (Achse 1948–2026)» → M06-1/M06-2 (Rendering manuell) + T06-1 (Daten automatisiert).
- AK «Acht Meilensteine mit Labels/Tooltip; Nominalwerte-Hinweis; zwei Fussnoten» → M06-2 (manuell) + T06-1 (Milestone-Set automatisiert).
- AK «Übrige Blöcke ausgeblendet; Regler/Szenarien wirken nie auf die Historie» → M06-3 (manuell; automatisiert nicht fangbar ohne Browser).
- AK «Node-Test Historie-Datenintegrität grün» → T06-1 (dieser Fall **ist** das Kriterium).

## Lücken (zurück an die Designstufe)

1. **Wörtliche Historiewerte** nicht automatisiert (Shipped-Data-Regel) — bewusst; falls das Design eine wörtliche Pinning wünscht, müsste es die 17 Stützjahre mit Werten enumerieren.
2. Das Umschalt-Verhalten selbst (nur drei Karten tauschen) ist ein reines DOM-Verhalten ohne automatisierbare Naht — bewusste, in design.md §5 akzeptierte Grenze; gemildert durch T06-1 und die Abnahme-Checkliste (Ticket 07).
