# Testdesign 04 — Geführte Szenarien

> Naht-Legende: **Kern** = Kern-API Node (`unit`), **DOM** = manuelle Abnahme-Checkliste.
> Abhängigkeit: Ticket 01 (Kern) und Ticket 03 (Regler, die der Szenario-Sprung setzt) müssen zuerst existieren. Ticket 04 ist blocked-by 03.

## Testfälle Kern-API (Node)

**T04-1 SZENARIEN wörtlich gegen FR-018** (Kern, `unit`)
- Zweck: Szenariotabelle als benanntes Kernobjekt mit den verbindlichen Fachwerten; kein viertes Szenario.
- Eingabe: `szenarien` und die daraus abgeleiteten `simuliere`-Aufrufe.
- Erwartet:
  - `szenarien` existiert als Export des Kerns; genau **drei** Einträge mit `id`, `titel`, `params`.
  - «BSV-Basis»: `params` = leere Überschreibung ({}) und `simuliere(bsvBasis.params)` deep-equal `simuliere({})`.
  - «Reformpaket»: `params` enthält **genau** `{beitragssatz: 0,094, mwstPunkte: 1,5, rendite: 0,04}` — drei Schlüssel, keine weiteren (alle übrigen Hebel bleiben auf Defaults).
  - «Alterung verschärft»: `params` enthält **genau** `{lebenserwartungPlus: 5, migration: 37'500}`.
  - Kein Szenario «Beitragssatz eingefroren» (FR-018 streicht es bewusst); Lohnwachstum ist kein Szenario (OQ-002).
- Deckt: FR-018.
- Grenz-/Zweig: ja — leere Überschreibung (alle Schlüssel fehlen) als Basis-Zweig.
- Nutzen-Retest: fällt bei jedem Tabellenwert-Drift, bei einem eingeschmuggelten oder fehlenden Szenario — wörtliche Werte sind der Vertrag. Basis-Deep-Equal fällt, wenn die «leere Überschreibung» doch Werte mitbringt.
- Flag: Einheiten — Sätze als Anteil 0–1 (9,4 % → 0,094, 4,0 % → 0,04), mwstPunkte als Punkte (1,5), lebenserwartungPlus als Jahre (5), migration als Personen (37'500); Ableitung aus design.md §3 (Sätze als Anteil 0–1) und FR-011 (mwst = Punkte × 4'842 Mio). Exakte `id`-Schreibweise (camelCase?) im ersten Lauf verifizieren.

**T04-2 Szenario-Sprung rechnet die Kernwerte nach** (gestrichen)
- Ursprünglich erwogen: `simuliere(reformpaket)` gegen einen Ausgabe-Orakelwert. Gestrichen — **zum damaligen Zeitpunkt** nannte design.md keine Szenario-Messwerte; inzwischen sind sie vorhanden (design.md §5, Zeile «Szenario-Sprung», Messung 29.11.2026: Basis 2040/13,5 %/10,762 %/−703'299,8 · Reformpaket 2059/12,9 %/9,850 %/−200'155,9 · Alterung 2038/15,2 %/11,559 %/−888'760,9) und werden als **T04-2** automatisiert gepinnt (Umsetzung Ticket 04). T04-1 prüft die Werte wörtlich, T03-1 die Verkabelung; die Ausgabeseite bleibt manuell gegen den Prototyp geprüft (M04-3/M07-2).
- **Nachtrag 2026-11-29 (Review)**: T04-3 (Schalen-Reglerkeys gegen Kern-STANDARD) ist in tests/modell.test.js über die Artefakt-Naht umgesetzt und hiermit formal ins Testdesign übernommen; ergänzt um die analoge Prüfung Szenario-Texte ↔ Kern-Ids (Umsetzung mit Ticket 05).

## Testfälle DOM manuell

**M04-1 Szenario-Tabs** (DOM)
- Ablauf: drei Tabs durchklicken.
- Erwartet: prototypgleiche Erklärtexte (Texte bleiben in der Schale); Tab-Klick setzt die neun Regler sichtbar auf die Szenariowerte, rechnet alles Neu ohne Seitenneuladen; aktiver Tab ist markiert.
- Deckt: FR-018, FR-019.

**M04-2 «Freies Spiel»** (DOM)
- Ablauf: Szenario wählen, dann einen Regler bewegen.
- Erwartet: Oberfläche zeigt «Freies Spiel» mit Hinweis; kein Tab mehr aktiv-markiert.
- Deckt: FR-018, FR-019.
- Grenz-/Zweig (manuell): Szenario → Regler → wieder dasselbe Szenario wählen (Zustandsrückkehr).

**M04-3 Reformpaket-Sprung** (DOM)
- Erwartet: Regler zeigen 9,4 % (Lohnbeitragssatz), 1,5 Punkte (MWST-Anteil), 4,0 % (Fondsrendite); die übrigen sieben Regler bleiben auf BSV-Defaults; Kennzahlen mit Prototyp-Parität konsistent (Spotcheck).
- Deckt: FR-018.

## Abdeckung Akzeptanzkriterien (Ticket 04)

- AK «Szenariotabelle als benanntes Kernobjekt» → T04-1.
- AK «Node-Test der Szenariowerte wörtlich gegen FR-018» → T04-1 (dieser Fall **ist** das Kriterium).
- AK «Drei Tabs, Tab-Klick setzt Regler und rechnet neu, aktiver Tab markiert» → M04-1 (manuell).
- AK ««Freies Spiel» mit Hinweis» → M04-2 (manuell).
- AK «Reformpaket-Sprung stellt 9,4 % / 1,5 Punkte / 4,0 % ein» → M04-3 (manuell) + T04-1 (Kernwerte wörtlich).
- Bewusst nur manuell: Erklärtexte, Tab-Zustandsdarstellung, Sprung-Verhalten — DOM-Naht (design.md §5).

## Lücken (zurück an die Designstufe)

1. **Keine Ausgabe-Orakel für die Szenario-Läufe**: design.md §3/§5 nennt keinen Kennzahlenwert für Reformpaket oder Alterung verschärft. T04-1 prüft nur die Eingabewerte wörtlich; ob der Sprung *richtig rechnet*, wird nur manuell/Parität geprüft. → Falls gewünscht: zwei Messwerte (z. B. Erschöpfungsjahr je Szenario) nachliefern.
