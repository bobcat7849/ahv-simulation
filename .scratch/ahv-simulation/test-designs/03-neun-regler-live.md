# Testdesign 03 — Neun Regler live ohne Seitenneuladen

> Naht-Legende: **Kern** = Kern-API Node (`unit`), **DOM** = manuelle Abnahme-Checkliste. Bereichsdurchsetzung liegt allein in der Schale (design.md §2) — automatisiert nur am Kern prüfbar.
> Abhängigkeit: Ticket 01 (Kern-Orakel) und Ticket 02 (Kurvenkarten) müssen zuerst existieren. Ticket 03 ist blocked-by 02.

## Testfälle Kern-API (Node)

**T03-1 Hebel-Wirksamkeit und Orthogonalität** (Kern, `unit`)
- Zweck: jeder der neun Regler ist in den Kern verdrahtet und verändert das Ergebnis — und Teuerung/Geburten wirken getrennt (FR-017).
- Eingabe: neun Aufrufe `simuliere({...STANDARD, key: <abweichender Wert>})`, je Hebel einer: `beitragssatz` 0,094; `mwstPunkte` 1,5; `bundesanteil` 0,25; `rendite` 0,04; `migration` 150'000; `lebenserwartungPlus` 5; `lohnwachstum` 0,025; `preisindex` 0,02; `geburten` 100'000.
- Erwartet: jeder Aufruf unterscheidet sich von `simuliere({})` in mindestens einem `jahre`-Feld (2026–2065). Orthogonalität: nur-`preisindex`-Aufruf ändert `renteJahr` (ab 2027), nicht `lohnmasse`; nur-`geburten`-Aufruf ändert `erwerbstaetige`/`bevoelkerung*` (wirksam ab 2042 — Geburten des Jahres 2026 erscheinen erst im Jahresschritt als Kohorte 0 ab 2027 und erreichen Alter 15 mit 2042), nicht `renteJahr`.
- Deckt: FR-016, FR-017, indirekt FR-002/003/005/006/011.
- Grenz-/Zweig: ja — alle neun Schläge sind Reglerwerte innerhalb der Tabelle 1, Geburten trifft den Spät-Horizont-Zweig (Wirkung erst gegen 2065).
- Nutzen-Retest: fällt, wenn ein Regler-Schlüssel im Kern nicht verdrahtet ist (revertiert oder halb eingebaut) — genau der Zweck dieses Falls. Neu ergänzt gegenüber dem Prototyp-Testbestand, weil die Verkabelung der Schalen-Eingaben sonst nur manuell auffiele.

**T03-2 Renderer-Eingabe bleibt DEFAULT-getrieben** (gestrichen)
- Ursprünglich erwogen: Struktur-Assertion über die Schalen-Parameterübergabe. Gestrichen — über Spezifikation (Schale liest nur Kern-Exporte, design.md §2) hinausgehende Implementationspinning, ohne beobachtbares Verhalten an einer der drei Nähte. Ohne Browser-Automatisierung nicht sinnvoll testbar.

## Testfälle DOM manuell

**M03-1 Regler nach Tabelle 1** (DOM)
- Erwartet: neun Regler mit Label, Bereich (Min/Max gemäss Tabelle 1), Schrittweite, Anzeigeformat und Default-Markierung; Reset-Knopf «BSV-Basis zurücksetzen» setzt alle neun auf die Defaults und rechnet neu.
- Deckt: FR-016, FR-017, C-002, FR-026.

**M03-2 Live-Update ohne Seitenneuladen** (DOM)
- Ablauf: jeden der neun Regler einzeln bewegen.
- Erwartet: Kennzahlen, Kurven (und sobald vorhanden: Tabelle) aktualisieren sofort; URL unverändert, kein Neuladen-Flash. Bewegt jeder Regler ein sichtbares Ergebnis? (Kernseitig durch T03-1 abgesichert.)
- Deckt: FR-019.

**M03-3 Extremstellungen = Bereichsgrenzen** (DOM)
- Ablauf: alle Regler an beide Grenzen ziehen (z. B. MWST 0 und 3 Punkte, Rendite −2 % und 6 %, Beitragssatz 6 % und 14 %).
- Erwartet: die Oberfläche begrenzt auf die Tabelle-1-Spannen (Schalen-Politik); keine Werte ausserhalb einstellbar; die Simulierung bleibt stabil (kein NaN).
- Deckt: FR-016 (Bereiche), NFR-003 (Kern klemmt nicht — Kernseite durch T01-11 abgesichert).

## Abdeckung Akzeptanzkriterien (Ticket 03)

- AK «Neun Regler nach Tabelle 1 + Reset» → M03-1 (manuell) + T03-1 (Verkabelung automatisiert) + T01-10 (Defaults automatisiert).
- AK «Jeder Regler bewegt Kennzahlen und Kurven sofort» → M03-2 (manuell, Live-Update) + T03-1 (Wirksamkeit automatisiert).
- AK «Extremstellungen entsprechen den Grenzen der Tabelle 1 (manuelle Prüfung)» → M03-3 (manuell, wie im Ticket vorgesehen).
- AK «Suite grün» → Gate.
- Bewusst nur manuell: Regler-Rendering, Schrittweiten, Anzeigeformate, Reset-Verhalten, Live-Update-Geschwindigkeit — DOM-Naht, keine Browser-Automatisierung (design.md §5).

## Lücken (zurück an die Designstufe)

Keine über die bewusste DOM-Grenze hinaus.
