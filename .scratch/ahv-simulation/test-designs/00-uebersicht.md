# Testdesign-Übersicht — AHV-Finanzsimulator (Tickets 01–07)

> Orakel ausschliesslich aus design.md §3/§5 (Messung 28.11.2026, HEAD 8709829) und requirements.md; Implementierung nicht gelesen. Nähte gemäss spec.md «Testing Decisions»: Kern-API Node, Artefaktvertrag, DOM manuell.

## Zuordnung Tickets → Testfälle → Anforderungen

| Ticket | Testfälle | Deckt | Abhängigkeit |
|---|---|---|---|
| 01 Rechenkern, Inline-Build, Kennzahlen | T01-1…T01-12 (Kern), T01-13/14 (Artefakt), M01-1 (DOM) | FR-001–015, FR-020 (Teil), FR-026 (Teil, manuell), NFR-001–004, C-003, ADR-001 | — (muss zuerst existieren) |
| 02 Verlaufsdiagramme, BSV-Marker | T02-1 (Kern), M02-1…M02-3 (DOM) | FR-020, FR-022, FR-023, FR-026, C-003 | 01 |
| 03 Neun Regler live | T03-1 (Kern), M03-1…M03-3 (DOM) | FR-016, FR-017, FR-019, FR-002/003/005/006/011 (indirekt), C-002 | 01, 02 |
| 04 Geführte Szenarien | T04-1 (Kern), M04-1…M04-3 (DOM) | FR-018, FR-019, OQ-002 | 01, 03 |
| 05 Jahrestabelle, Formelblock | M05-1…M05-3 (DOM; Daten durch T01-1/6/7/12 gepinnt) | FR-021, FR-010, FR-019, FR-008 (Anzeige), FR-026, NFR-002 | 01, 03 |
| 06 Historie-Modus | T06-1 (Kern), M06-1…M06-3 (DOM) | FR-024, FR-025, FR-026, C-003 | 01, 02 |
| 07 Abnahme (contract) | T07-1, T07-2 (Artefakt), M07-1, M07-2 (DOM/Prozess) | alle FR-016–026 (Traceability), NFR-001, NFR-004 | 02–06 |

Zählung: 20 automatisierte Fälle (16 Kern-API `unit`, 4 Artefakt/`contract`), 18 manuelle Checklisten-Punkte; Nutzen-Retest-Entscheide: 4 gestrichen, 2 geschärft, 1 neu ergänzt (siehe unten).


## Gestrichene und geschärfte Fälle (Nutzen-Retest)

- **Gestrichen — MWST-2065-Absolutwert** (aus T01-7): handgerechnete 4'842 × 1,025³⁹ wäre eine im Test reimplementierte Formel (Tautologie-Risiko); ersetzt durch exaktes Verhältnis `mwst(t+1)/mwst(t) = 1,025` und den Anker `mwst(2026) = 4'842 Mio`.
- **Gestrichen — voller JSON-Snapshot des Default-Laufs**: stärkstes Denkmuster, aber ohne legitimes Orakel — die 40-Jahres-Messwerte existieren nur als drei Paritätswerte; ein aus der Implementierung ermittelter Snapshot ist Lese-Tabu. Behalten: die drei Paritätsanker (T01-1) + Anker-Tor (T01-2).
- **Gestrichen — Bevölkerungsband-Summen ≈ 9,0 Mio** (KAL-Tabelle): Shipped-Data-Assertion auf eine interne Tabelle; indirekt durch den 2026-Anker (T01-1/T01-2) abgedeckt.
- **Gestrichen — Renderer-Eingabe-Struktur der Schale** (Ticket 03, T03-2 in der Ticketdatei): Implementationspinning ohne beobachtbares Verhalten an einer der drei Nähte.
- **Geschärft — «Kern klemmt nicht»**: vage «akzeptiert grosse Werte» → exaktes Beitragsverhältnis 0,5/0,087 bei `beitragssatz = 0,5` (T01-11); Klampfen auf 14 % würde den Fall rot machen.
- **Geschärft — «Grenzfälle»**: Branch-Assertions auf `grenze`-Zeichen plus `grenzeWert` an der nächstliegenden Grenze (T01-5) statt nur «kein Wert zurückgegeben».
- **Neu ergänzt — T03-1 Hebel-Wirksamkeit**: ohne ihn bliebe ein nicht verdrahteter Regler-Schlüssel im Kern grün (nur manuell auffällig); die Orthogonalität (Teuerung ≠ Lohnmasse, Geburten ≠ Rente) pinnt FR-017.

## Bewusst nur manuell geprüfte Kriterien (DOM-Naht)

- FR-019 («ohne Seitenneuladen») — M03-2/M05-2.
- FR-026 (deutsche Domänenbeschriftung) — M01-1, M02-3, M03-1, M05-3, M06-2.
- Gesamtes SVG-Rendering (Kurven, Achsen, Marker-Position, Kollisionen der Meilensteine) — M02-1/2, M06-2.
- Moduswechsel-Verhalten (nur drei Kurvenkarten tauschen) — M06-1; Szenario-Tabs und «Freies Spiel» — M04-1/2.
- design.md §5 nennt diese Grenze ausdrücklich («keine Browser-Automatisierung»), gemildert durch automatisierte Datenintegrität (T02-1, T06-1) und die Abnahme-Checkliste (Ticket 07).

## Lücken (zurück an die Designstufe)

1. **Orakel-Lücke Kennzahlen-Karten**: nötiger Satz 2065, Fonds Ende 2065 und Saldo 2065 haben keine Messwerte in design.md §3/§5 — drei der vier Karten des Walking-Skeleton-AK sind nur per Paritäts-Spotcheck gegen den Prototyp prüfbar (M01-1, M07-2). → Orakelwerte nachliefern, falls automatisiertes Pinning gewünscht.
2. **Keine Ausgabe-Orakel für Szenario-Läufe**: T04-1 pinnt die Eingabewerte wörtlich, aber kein Kennzahlenergebnis von «Reformpaket»/«Alterung verschärft». → zwei Messwerte nachliefern (z. B. Erschöpfungsjahr je Szenario).
3. **FR-015 (kein ungewichtetes Mittel)**: Negativ-Anforderung ohne beobachtbares Verhalten eines *nicht* berechneten Werts — nur indirekt prüfbar (T01-12 Feldset «genau sechs Felder», kein Ø-Feld) und manuell («kein Ø im UI», M01-1). Akzeptiert, aber benannt.
4. **NFR-002 «je KAL-Wert eine Begründung oder Quelle»**: Kommentarpräsenz ist ohne fragiles Parsing nicht automatisierbar → Code-Review/manuelles Gate; die testbaren NFR-002-Teile (STANDARD als eigenes Objekt, Tabelle-1-Defaults via T01-10, fondsStart-Erratum-Fix via T01-9) sind gepinnt.
5. **AK 01-4 «Prototyp bleibt unangetastet»**: Prozess-Gate (git-diff-Check am Batch-Ende), kein Testfall.
6. **Einheiten/Schreibweisen beim ersten Lauf verifizieren**: `grenzeWert` (Anteil vs %), `grenze`-Rückgabeform, exakte Kennzahlen-Feldnamen (`erschöpfungsJahr` gemäss design.md §3.4) und Szenario-`id`s — im Design nicht ausgeschrieben, kein Blocker.

## Ausdrücklich nicht getestet (Entscheid, nicht Lücke)

- 2040 als Genauigkeitsmassstab — informativ, keine Assertion (OQ-003).
- Umwertungs-/Kursgewinne, IV-Darlehen — ausserhalb des Modells (OQ-001).
- Wörtliche C-003-Belegdaten (BSV-Punkte, Historie-Werte) — nur Struktur + Quellenwächter automatisiert, Zahlen manuell (Shipped-Data-Regel).
