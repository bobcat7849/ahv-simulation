# Testdesign 08 — Rentenalter-Regler

> Naht-Legende: **Kern** = Kern-API Node (`unit`), **DOM** = manuelle Abnahme-Checkliste. Der Regler ist im Kern testbar; Bereichsdurchsetzung (62–70) bleibt Schalen-Politik (design.md §2).
> Abhängigkeit: Ticket 01 (Kern, Default-Äquivalenz) und Ticket 03 (Regler-Verkabelung) müssen zuerst existieren.

## Testfälle Kern-API (Node)

**T-R1 Default-Äquivalenz** (Kern, `unit`)
- Zweck: Der Default 65 lässt das Modell zahlenmässig unverändert (NFR-004).
- Eingabe: `simuliere({})` und `simuliere({ rentenalter: 65 })`.
- Erwartet: identische Rückgabe — alle Jahresfelder, Kennzahlen und Parameter.
- Deckt: NFR-003, NFR-004 (Validierungslauf bleibt unverändert grün).
- Grenz-/Zweig: nein.
- Nutzen-Retest: fällt, wenn der Default verstellt wird oder 65 anders verrechnet wird als der fehlende Schlüssel.

**T-R2 Richtung** (Kern, `unit`)
- Eingabe: `simuliere({ rentenalter })` für 62, 63, …, 70; Jahr 2026.
- Erwartet: Ausgaben streng monoton fallend, Erwerbstätige streng monoton steigend von 62 nach 70; der Lauf mit 65 ist der Default-Lauf.
- Deckt: FR-004, FR-006.
- Grenz-/Zweig: ja — beide Bereichsgrenzen 62 und 70.
- Nutzen-Retest: fällt, wenn nur eine der beiden Seiten (Ausgaben oder Arbeitende) dem Regler folgt oder die Richtung kippt.

**T-R3 Bezügerbasis** (Kern, `unit`)
- Eingabe: `rentenalter` 70 und 62; Startbevölkerung aus `kalibrierung.bevoelkerung5J` mit derselben Kohortenaufteilung wie `bevoelkerungStart`, keine abgetippte Zahlenreihe.
- Erwartet: `bevoelkerung65plus` 2026 = Summe der Startbevölkerung ab Rentenalter (70 bzw. 62).
- Deckt: FR-006.
- Grenz-/Zweig: ja — beide Grenzen; bewusst keine Shipped-Data-Assertion.
- Nutzen-Retest: fällt, wenn die Bezügerbasis weiter fest ab 65 summiert.

**T-R4 Arbeitende teilen sich die Bande** (Kern, `unit`)
- Eingabe: `rentenalter` 67; Startbevölkerung wie T-R3.
- Erwartet: `erwerbstaetige` 2026 = Summe 15–66 × 0,87 + Summe 67–95 × 0,13, exakt gegen die Kernrechnung.
- Deckt: FR-004.
- Grenz-/Zweig: nein — mittlere Stellung, prüft die Verschmelzung beider Quoten an der neuen Grenze.
- Nutzen-Retest: fällt, wenn die Quotengrenze bei 64/65 fix bleibt.

## Abdeckung Anforderungen

- FR-004, FR-006 → T-R2, T-R3, T-R4.
- NFR-003, NFR-004 → T-R1; `tests/validierung.test.js` bleibt unverändert grün.
- FR-016 (zehn Regler) → T04-3 (Regler-Schlüssel = Kern-Standardschlüssel) und T03-1 (Hebel-Wirksamkeit); Reglerbereich und Anzeige manuell.
- FR-018 («BSV-Basis» setzt auf Defaults) → T04-1.

## Lücken (zurück an die Designstufe)

Keine über die bewusste DOM-Grenze (Regler-Rendering, Schrittweite, Anzeigeformat) hinaus.
