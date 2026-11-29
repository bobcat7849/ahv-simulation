# Testdesign 05 — Jahrestabelle und Formelblock

> Naht-Legende: **DOM** = manuelle Abnahme-Checkliste. Kein zusätzlicher Kern-Fall: jede Tabellenspalte ist ein Feld von `simuliere().jahre[]`, das in Ticket 01 bereits mit Orakel gepinnt ist (T01-1/6/7/12) — hier doppeln hiesse Cross-Layer-Duplikation (Testkonvention: dasselbe Verhalten an genau einer Naht prüfen).
> Nachtrag 2026-11-29 (Review): Umsetzung ergänzte über diese Naht hinaus **T05-1** (Text-zu-Id-Prüfung Szenario-Texte ↔ Kern-Ids) — formalisiert in test-designs/04:24, Mechanik identisch zur T04-3-Artefakt-Naht.
> Abhängigkeit: Ticket 01 und 03 müssen zuerst existieren. Ticket 05 ist blocked-by 03. Zeilenraster-Delta: bewusst 2026 + Kalenderfünfer + 2065 statt Prototyp-Raster ((jahr−2026) % 5 → 2031/2036/…, prototype-ahv-finanzierung.html:1031), weil FR-021 und M05-1 das Fünfjahresraster verlangen; dokumentiert im Codekommentar.

## Testfälle DOM manuell

**M05-1 Tabellenaufbau und Werte** (DOM)
- Ablauf: Defaults, Tabelle öffnen.
- Erwartet: Zeilen mindestens alle fünf Jahre (2026, 2030, …) und das Jahr 2065; Spalten Jahr, 65+ Mio, Beiträge, MWST, Bund, Erträge, Einnahmen, Ausgaben, Saldo, Fonds, nötiger Satz; Schulden (negative Werte) hervorgehoben. Plausibilitäts-Anker aus den Orakelwerten: MWST 2026 = 4'842 Mio; Saldo je Zeile = Einnahmen − Ausgaben; Fonds je Zeile = Fonds Vorjahr + Saldo; Fonds 2040 erstmals negativ (Erschöpfungsjahr 2040); Erträge 2026 > 0; Beiträge 2026 = Beitragssatz × Lohnmasse (Verhältnis zur Default-Zeile wie in T01-11); die Tabellensummen stimmen mit den vier Kennzahlen-Karten überein (Fonds Ende 2065, Saldo 2065).
- Deckt: FR-021, FR-010, FR-008 (Anzeige), FR-026.
- Nutzen-Retest (manuell): eine falsch zugeordnete Spalte (z. B. Bund und Erträge vertauscht) fällt beim Spaltencheck auf.

**M05-2 Live-Nachführung** (DOM)
- Ablauf: Regler bewegen (z. B. Rendite auf 6 %) und ein Szenario wählen (Reformpaket).
- Erwartet: Tabelle folgt sofort jeder Bewegung, ohne Seitenneuladen; Zeilenset (Fünf-Jahres-Raster + 2065) bleibt bestehen.
- Deckt: FR-019, FR-021.

**M05-3 Formelblock** (DOM)
- Erwartet: transparenter Formelblock vorhanden, in Domänsprache; die gezeigten Formeln stimmen mit FR-005/006/007/008/011/012 überein (Plausibilitätsabgleich mit der Checkliste, keine Zahlenprüfung — die Zahlen sind durch Ticket 01 automatisiert gepinnt).
- Deckt: FR-026, NFR-002 (Transparenz der Annahmen).

## Abdeckung Akzeptanzkriterien (Ticket 05)

- AK «Tabelle zeigt mindestens alle fünf Jahre und 2065 mit allen Spalten; Schulden hervorgehoben» → M05-1 (manuell); die Datenqualität dahinter ist durch T01-1 (Parität), T01-6 (Erträge/Rückkopplung), T01-7 (MWST-Pfad), T01-12 (Fonds-Rekursion, Kennzahlen) automatisiert abgedeckt.
- AK «Tabelle folgt jeder Regler- und Szenario-Bewegung live» → M05-2 (manuell) + T03-1 (Verkabelung) + T04-1 (Szenariowerte).
- AK «Transparenter Formelblock vorhanden» → M05-3 (manuell).
- AK «Manuelle Prüfung, Suite grün» → Gate.
- Bewusst nur manuell: gesamter Tabellen-Renderer — DOM-Naht, keine Browser-Automatisierung (design.md §5).

## Lücken (zurück an die Designstufe)

Keine — bewusste DOM-Grenze gemäss design.md §5, durch Daten-Orakel aus Ticket 01 gemildert.
