# Testdesign 02 — Verlaufsdiagramme der Projektion mit BSV-Markern und Fussnote

> Naht-Legende: **Kern** = Kern-API Node (`unit`), **DOM** = manuelle Abnahme-Checkliste. Keine Browser-Automatisierung (design.md §5, bewusste Grenze).
> Abhängigkeit: Ticket 01 muss zuerst existieren (Kern-Exporte, T01-1–T01-14). Ticket 02 ist blocked-by 01.

## Testfälle Kern-API (Node)

**T02-1 BSV_REF-Datenintegrität** (Kern, `unit`)
- Zweck: die Marker-Datenquelle ist vollständig und unverzerrt, bevor die Schale sie zeichnet.
- Eingabe: `bsvReferenz.punkte`.
- Erwartet: genau vier Punkte mit Jahren {2026, 2030, 2035, 2040}, aufsteigend; je Punkt drei Grössen (Fondsstand, Ausgaben, Einnahmen) > 0, Einheit CHF Mio. Quellenstring bereits durch T01-3 gepinnt — hier nicht doppeln.
- Deckt: FR-022 (Datenbasis der Marker), FR-023, C-003.
- Grenz-/Zweig: nein.
- Nutzen-Retest: fällt, wenn ein BSV-Punkt fehlt, verschiebt oder die Marker-Datenquelle still umgekoppelt wird.
- Flag: **keine wörtlichen BSV-Werte assertiert** — die exakten Referenzwerte sind in requirements/design nicht vollständig enumeriert (nur Einzelwerte in OQ-001/003/005); die Werte werden nur durch den manuellen Paritäts-Spotcheck (M07-2, Ticket 07) gegen den Prototyp verifiziert. Shipped-Data-Regel: nur Struktur + Quellenwächter automatisiert.

## Testfälle DOM manuell

**M02-1 Sechs Kurven bei Defaults** (DOM)
- Ablauf: Artefakt per Doppelklick öffnen, Defaults.
- Erwartet: sechs Karten mit Kurve 2026–2065: Fondsstand (inkl. Erschöpfungslinie bei 2040 — vertikale Markierung), Ausgaben, Einnahmen, Jahressaldo (mit Null-Linie), nötiger Satz gegen gewählten Satz, Bevölkerung 65+/20–64.
- Deckt: FR-020 (Diagrammteil), FR-026.
- Nutzen-Retest (manuell): eine nicht gezeichnete Serie fällt in der Checkliste auf.

**M02-2 BSV-Marker auf drei Karten** (DOM)
- Ablauf: Fondsstand-, Ausgaben-, Einnahmen-Karte einzeln prüfen.
- Erwartet: auf jeder der drei Karten die vier Marker 2026/2030/2035/2040; 2040 als stark gerundet und trendbrechend gekennzeichnet (visuell vom übrigen Marker unterschieden).
- Deckt: FR-022, FR-023 (Kennzeichnung).

**M02-3 BSV-Fussnote** (DOM)
- Erwartet: Fussnote nennt die Quelle «Finanzperspektiven AHV, Nominalszenario, Stand 2.7.2026» und den 2040-Hinweis; deutsche Domänenbeschriftung.
- Deckt: FR-023, FR-026.

## Abdeckung Akzeptanzkriterien (Ticket 02)

- AK «Sechs Kurven sichtbar» → M02-1 (manuell).
- AK «BSV-Punkte auf den drei Karten» → M02-2 (manuell) + T02-1 (Datenbasis automatisiert).
- AK «BSV-Fussnote mit Quelle und 2040-Kennzeichnung» → M02-3 (manuell) + T01-3 (Quellenstring automatisiert, existiert).
- AK «Suite bleibt grün» → Gate: T01-1 bis T01-14 bleiben grün.
- Bewusst nur manuell: gesamte SVG-Zeichnung (Serien, Achsen, Null-Linie, Marker-Position) — kein automatisierbares Verhalten an der DOM-Naht ohne Browser-Automatisierung; gemildert durch T02-1 (Daten) und T01-1/2 (Werte).

## Lücken (zurück an die Designstufe)

1. **Wörtliche BSV-Referenzwerte**: nur strukturell automatisiert prüfbar (T02-1); exakte Zahlen hängen am manuellen Spotcheck. Falls das Design wörtliche Prüfungen will, müsste es die BSV-Punkte enumerieren.
