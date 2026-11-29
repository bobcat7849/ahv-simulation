# Spec — AHV-Finanzsimulator

**Status:** Vom Nutzer bestätigt am 2026-11-29. Synthese aus `docs/requirements.md` (bestätigt, 2026-11-28), `docs/design.md`, `docs/adr/ADR-001` und dem Prototyp `prototype-ahv-finanzierung.html` (Primärquelle für Modelllogik und Kalibrierwerte; alle Zahlen dieses Textes sind dort bzw. in design.md Messungen verankert). Bei Widerspruch gilt requirements.md.

## Problem Statement

Die AHV-Finanzierung ist in der öffentlichen Debatte abstrakt: Beitragssatz, MWST-Anteil, Bundesbeitrag, Fondsrendite, Alterung, Zuwanderung — alles wird behauptet, nichts ist greifbar. Der Nutzer (Nicht-Fachpublikum) kann heute nicht nachvollziehen, was ein einzelner Hebel über vier Jahrzehnte bewirkt: Kippt der Ausgleichsfonds, und wann? Wie weit steigt der finanzierungsnötige Beitragssatz? Was bringt ein Reformpaket tatsächlich? Er hat kein Werkzeug, das diese Fragen offline, ohne Installation und ohne Fachchinesisch durchspielbar macht — und die verfügbaren offiziellen Projektionen sind statisch und lassen keine eigenen Annahmen zu.

## Solution

Eine einzelne deutsche HTML-Seite, per Doppelklick offline zu öffnen. Sie simuliert die AHV-Gesamtfinanzen 2026 bis 2065 nominal in Jahresschritten und zeigt Einnahmen (nach Quelle), Ausgaben, Saldo, Fondsstand und den finanzierungsnötigen Beitragssatz als vier Kennzahlen, sechs Diagramme und eine Tabelle. Neun Regler wirken sofort ohne Seitenneuladen; drei geführte Szenarien setzen typische Debattenlagen auf Knopfdruck. BSV-Referenzpunkte 2026/2030/2035/2040 ordnen die Simulation in die offizielle Projektion ein, ein Historie-Modus zeigt die amtliche Reihe 1948–2025 mit acht Meilensteinen. Die Kalibrierung ist gegen die BSV-Anker 2026/2030/2035 automatisiert geprüft, sodass der Nutzer den Zahlen trauen kann.

## User Stories

1. Als Nutzer will ich die AHV-Finanzlage 2026–2065 in vier Kennzahlen auf einen Blick sehen — Fonds erschöpft ab Jahr (sonst «nicht bis 2065»), nötiger Beitragssatz 2065, Ausgleichssatz, Fondsstand Ende 2065 mit Jahressaldo 2065 —, damit ich ohne Fachkenntnis ermessen kann, wie knapp die Finanzierung wird. [FR-020, FR-013]
2. Als Nutzer will ich den Ausgleichssatz als den konstanten Lohnbeitragssatz sehen, der den Fonds Ende 2065 auf den Anfangsstand zurückführt, damit ich die Gesamtlast als eine Zahl vergleichen kann; und wenn er nicht erreichbar ist, die nächstliegende Grenze mit Richtungszeichen («< 0 %», «> 30 %»), damit ich weiss, dass kein konstanter Satz genügt. [FR-013, FR-014]
3. Als Nutzer will ich Kennzahlen nur als End- oder Extremwerte sehen und keinen über 40 Jahre gemittelten «Ø nötigen Satz», damit mich kein Durchschnitt in die Irre führt. [FR-015]
4. Als Nutzer will ich Fondsstand, Ausgaben, Einnahmen, Jahressaldo, den nötigen Satz im Vergleich zum gewählten Satz und die Bevölkerung 65+/20–64 als Verlaufsdiagramme sehen, damit ich die Dynamik der Jahrzehnte verstehe. [FR-020, FR-002]
5. Als Nutzer will ich die BSV-Referenzpunkte 2026, 2030, 2035, 2040 als eigene Marker in den Fonds-, Ausgaben- und Einnahmen-Diagrammen sehen und die Quelle als Fussnote (BSV Finanzperspektiven AHV, Nominalszenario, Stand 2.7.2026), damit ich einschätze, wie weit meine Simulation von der offiziellen Projektion abweicht — mit Kennzeichnung, dass der 2040-Punkt stark gerundet und trendbrechend ist, damit ich ihn nicht als Genauigkeitsmass lese. [FR-022, FR-023]
6. Als Nutzer will ich den Lohnbeitragssatz AN+AG zwischen 6 % und 14 % verstellen, damit ich sehe, was ein höherer oder tieferer Beitrag leistet. [FR-016, FR-005]
7. Als Nutzer will ich den MWST-Anteil zwischen 0 und 3 Prozentpunkten verstellen, damit ich die Wirkung der MWST-Finanzierung isoliert erlebe. [FR-016, FR-011]
8. Als Nutzer will ich den Bundesbeitrag zwischen 0 % und 40 % der Ausgaben verstellen, damit ich die Rolle des Bundes in der Finanzierung begreife. [FR-016, FR-011]
9. Als Nutzer will ich die Fondsrendite zwischen −2 % und 6 % verstellen, damit ich sehe, wie die Anlageleistung die Länge mildert oder verschärft — und dass ein negativer Fonds keine Zinslast erzeugt. [FR-016, FR-008]
10. Als Nutzer will ich die Nettowanderung zwischen 0 und 150'000 Personen p.a. verstellen, damit ich die Debatte um Zuwanderung und Erwerbsbevölkerung am Modell prüfe. [FR-016, FR-002]
11. Als Nutzer will ich die Lebenserwartung bis 2065 um 0 bis +8 Jahre erhöhen, damit ich die Alterung als eigentlichen Treiber der Ausgaben erlebe. [FR-016, FR-003]
12. Als Nutzer will ich das Lohnwachstum zwischen 0 % und 4 % p.a. verstellen, damit ich verstehe, wie die Beitragsbasis wächst. [FR-016, FR-005]
13. Als Nutzer will ich die Teuerung zwischen 0 % und 3 % p.a. als eigenen Regler verstellen, damit ich ihre Wirkung über den gemischten Rentenindex (50 % Preis, 50 % Lohn) nachvollziehe. [FR-016, FR-017, FR-006]
14. Als Nutzer will ich die Geburten zwischen 50'000 und 120'000 p.a. als eigenen Regler verstellen, damit ich die langfristige Bevölkerungsentwicklung von der Zuwanderung trennen kann. [FR-016, FR-017, FR-002]
15. Als Nutzer will ich nach jeder Reglerbewegung sofort alle Kennzahlen, Diagramme und Tabellenwerte neu berechnet sehen, ohne dass die Seite neu lädt, damit ich Ursache und Wirkung live erlebe. [FR-019]
16. Als Nutzer will ich drei geführte Szenarien auf Knopfdruck — «BSV-Basis» (Default-Parameter), «Reformpaket» (MWST-Anteil 1,5 Punkte, Lohnbeitragssatz 9,4 %, Fondsrendite 4,0 %), «Alterung verschärft» (+5 Jahre Lebenserwartung, 37'500 Nettowanderung) —, damit ich typische Debattenlagen ohne eigenes Tun durchspiele; ein Szenario «Beitragssatz eingefroren» will ich bewusst nicht, weil der Ausgleichssatz dieselbe Aussage sauberer zeigt. [FR-018]
17. Als Nutzer will ich die Jahreswerte als Tabelle mit Einnahmen je Quelle (Beiträge, MWST, Bund, Fondsertrag), Ausgaben, Saldo, Fondsstand und nötigem Beitragssatz sehen, mindestens alle fünf Jahre und das Jahr 2065, damit ich einzelne Jahre nachschlagen kann. [FR-021, FR-010]
18. Als Nutzer will ich zwischen der Projektion 2026–2065 und der Historie 1948–2025 umschalten, damit ich die heutige Lage in die acht Jahrzehnte seit AHV-Start einordne. [FR-024]
19. Als Nutzer will ich im Historie-Modus die amtliche Reihe BFS/BSV T 13.04.01.01 über ihre 17 Stützjahre für Fonds, Ausgaben und Einnahmen sehen und die Meilensteine AHV-Start 1948, Mischindex 1979, Demografieprozent 1999, Golderlös 2007, Fonds-Trennung 2011, STAF 2020, AHV 21 2024 und 13. Rente 2026 markiert finden, damit ich die Brüche der Geschichte erkenne. [FR-025]
20. Als Nutzer will ich die gesamte Oberfläche deutsch und in der Domänensprache der AHV beschriftet bekommen (z. B. Lohnbeitragssatz, Ausgleichsfonds, 13. AHV-Rente), damit mich die Begriffe nicht fremdeln. [FR-026]
21. Als Nutzer will ich die Anwendung als eine einzelne Datei per Doppelklick ohne Server, Netzwerk und CDN öffnen, damit ich sie ohne Installation und offline benutzen kann. [NFR-001]
22. Als Nutzer will ich einer Rechnung vertrauen, die die amtliche BSV-Projektion trifft — 2026 Ausgaben und Einnahmen unter 3 % Abweichung, 2030 Fondsstand ±2 Mrd CHF, 2035 ±3 Mrd —, und die dabei die 13. AHV-Rente ab Dezember 2026, den gemischten Rentenindex, die Kohorten-Demografie und die Fonds-Rückkopplung des nötigen Satzes korrekt abbildet, damit ich weiss, dass keine Kerngrösse geschönt ist. [FR-001–015, NFR-004]
23. Als Entwickler will ich den Rechenkern als reine Funktion ohne DOM-Zugriff ausserhalb der Seite ausführen können, damit ich dieselbe Kalibrierung automatisiert gegen die BSV-Anker prüfe und jede künftige Kalibrierwert-Änderung wieder durch dasselbe Tor muss. [NFR-003, NFR-004]
24. Als Entwickler will ich alle Kalibrierwerte und festen Modellannahmen an einem Ort, jeden mit kurzer Begründung oder Quelle, und die Regler-Defaults in einem eigenen Objekt, damit ich weiss, welche Zahl eine Annahme ist und woher sie stammt. [NFR-002]
25. Als Entwickler will ich Quelltext und ausgeliefertes Einzelartefakt getrennt pflegen — deterministischer Inline-Build, Artefakt nie von Hand editiert und per Test erzwungen —, damit Diffs des Rechenkerns sauber bleiben und die Anwendung trotzdem eine einzige HTML-Datei bleibt. [ADR-001]

## Implementation Decisions

Module und ihre Verträge (Struktur- und Dateizuordnung stehen verbindlich in design.md §2 und werden hier nicht wiederholt):

- **Rechenkern** — reine Funktionen, DOM-frei, in Node ohne Seite ausführbar. Besitzt als Daten-Eigentum die Kalibrierung (jeder Wert mit Quelle oder Begründung), die neun Regler-Defaults, die Szenariotabelle (id, titel, params; Erklärtexte bleiben in der Schale), die BSV-Referenzpunkte und die amtliche Historie; die letzten beiden sind reine Anzeige, nie Modellinput. Der Kern klampft nicht und validiert nicht — Bereichsdurchsetzung ist UI-Politik. Schnittstelle (aus dem Prototyp, gekürzt):

```
/* aus dem Prototyp — Modulschnittstelle des Rechenkerns (gekürzt) */
simuliere(eingaben)      → { jahre[40], kennzahlen, parameter }  // fehlende Schlüssel → Defaults
ausgleichssatz(eingaben) → { wert | grenze, grenzeWert }          // Bisektion über [0, 30] %
```

- **UI-Schale** — dünn und prototypgleich; kennt den Kern nur über dessen Exporte; erzeugt Regler (Bereiche nach Tabelle 1), Szenario-Tabs, Kennzahlen, Inline-SVG-Diagramme ohne Fremdcode, Tabelle und den Moduswechsel; rechnet nach jeder Eingabe neu, ohne Seitenneuladen.
- **Inline-Build** — reines Node-Skript ohne Abhängigkeiten; inlined Stile und beide Skripte (Kern vor Schale) deterministisch und ohne Zeitstempel in das committete Einzelartefakt; ein Frische-Test baut nach und vergleicht byte-identisch.
- **Artefakt** — das committete Einzel-HTML ist die Anwendung im Sinne der Offline-Anforderung; Hands-Editierungen fallen automatisch auf. Der Prototyp bleibt unangetastet als Kalibrierungsbeleg des bitgetesteten Zustands.

Architektur-Entscheide mit akzeptiertem Trade-off:

1. **Umzug, keine Neuimplementierung.** Der Prototypkern ist gegen BSV-Anker bitgetestet und wird 1:1 verschoben — gleiche Zahlen, gleiche Operationsreihenfolge. Genau vier dokumentierte Deltas: Node-Exportwächter, Szenariotabelle als benanntes Kernobjekt, fondsStart-Kommentarfix (Stand Beginn 2026, nicht Ende 2026), lohnStart-Begründung ehrlich nachliefern (gerundeter Kalibrierwert auf Lohnniveau 2026; keine Quelle erfinden). Trade-off: beim Umzug ist keine «Verbesserung» möglich — bewusst, denn jede Zahländerung wäre eine Kalibrieränderung durch das NFR-004-Tor.
2. **Anzeigedaten im Kern.** BSV-Referenz, Historie und Szenarien gehören zum Kernmodul — ein einziger Eigentümer; Anzeige und Validierung können nicht auseinanderlaufen; in Node direkt prüfbar. Trade-off: das «reine» Modul trägt konstante Anzeigedaten (DOM-frei, als reine Anzeige kommentiert) — akzeptiert.
3. **Kein Klampfen im Kern.** Der Kern nimmt Werte ausserhalb der Reglerbereiche an. Trade-off: akzeptiert, damit die Grenzzweige des Ausgleichssatzes über Funktionswerte prüfbar bleiben, ohne einen Testhaken zu öffnen.
4. **Keine Browser-Automatisierung.** Reine DOM-Fehler (Moduswechsel, Regler-Rendering) werden nur manuell gefangen, gemildert durch automatisierte Datenintegrität und die Abnahme-Checkliste. Trade-off: bewusst, weil Abhängigkeiten und Downloads dem Offline-Charakter widersprechen.
5. **Chrome entprotypisiert** *(ein bewusster Nicht-Paritäts-Delta, vom Nutzer bestätigt)*: Titel, Prototyp-Banner, «Frage»-Block und Wegwerf-Fusszeile werden durch produktgerechtes Deutsch ersetzt; alle Fachinhalte (Annahmen-Kurzliste, Formelblock, Legenden, Fussnoten) bleiben prototypgleich. Weitere dokumentierte Schalen-Abweichungen vom Prototyp: Regler-Reihenfolge und Beschriftung folgen requirements Tabelle 1 (nicht der Prototyp-Reihenfolge); das ungenutzte Prototyp-Feld `definition` entfällt; Anzeigeformate folgen der prototypgleichen `de-CH`-Formatierung (Punkt statt Komma).
6. **Migration als expand–contract.** Erst coexistieren der eingefrorene Prototyp und das wachsende Artefakt mit grün bleibenden Batches (Test-Suite, Frische, lauffähiges Artefakt nach jedem Schritt); die Abnahme erklärt das Artefakt zur Anwendung (contract), der Prototyp bleibt als Beleg stehen — kein Löschschritt.

## Testing Decisions

Guter Test prüft nur externes Verhalten an den drei vom Nutzer bestätigten Nähten:

- **Kern-API in Node:** oracle-getrieben mit den Messwerten aus design.md — Parität (Ausgaben 2026 = 58'534,7 Mio; Fonds 2030 = 55'199,0 Mio; Ausgleichssatz-Default 10,762 %), NFR-004-Anker mit Toleranzen (2026 < 3 %, 2030 ±2 Mrd, 2035 ±3 Mrd; 2040 nur informativ), Determinismus (zwei Aufrufe, identisches Ergebnis), Grenzfälle (bundesanteil 1,0 → `<`; der «>»-Zweig ist über Voll-Belastung in-range erreichbar, design.md §3.5), Fonds-Rückkopplung (rendite 0 → Fondsertrag 0 in allen Jahren; nach Fondskip Ertrag 0), 13. Rente (renteJahr 2026 = 33'258), Pfadformeln (MWST 2,5 %/Jahr; Mischindex 50/50), Demografie-Monotonie (65+ 2065: LE+0 ≈ 3,0 → LE+8 ≈ 3,8 Mio), Szenariowerte wörtlich gegen FR-018, Historie-Datenintegrität (17 aufsteigende Stützjahre 1948–2025, Werte ≥ 0, 8 Meilensteine) und ein Quellenwächter (BSV-Quellenstring präfixgeprüft gegen stilles Umankern). Module: der ganze Rechenkern; jedes Test trägt seine FR/NFR-Nummer im Namen.
- **Artefaktvertrag:** Offline-Scan (kein `http(s)://`, kein externes `src`/`href`/`@import`) und Frische (Nachbau byte-identisch).
- **DOM manuell:** Abnahme-Checkliste je Feature (Reglerbereiche nach Tabelle 1, Live-Update ohne Neuladen, Szenario-Sprünge, Moduswechsel tauscht nur die drei Kurvenkarten).

Prior Art: die BSV-Anker-Kalibrierung des Prototyps (63ae381 → f3a35bb → 40344b8 → 8709829) mit denselben Toleranzkriterien; die Messwerte in design.md §3/§5 als Orakel; node:test ohne Abhängigkeiten.

## Out of Scope

Individuelle Rentenprognosen, Frühbezüge, Ergänzungsleistungen, IV-Zahlungen, Reformen, die die Rentenhöhe selbst verändern, kleine Einnahmeposten (Ersatzbeiträge, Spielbankenabgabe, Eigenemission) [C-004]. Umwertungs-/Kursgewinne und IV-Darlehen im Fondsverlauf [OQ-001]. 2040 als Genauigkeitsmassstab [OQ-003]. Szenario «Beitragssatz eingefroren» [FR-018]; Lohnwachstum als Szenario [OQ-002]. Inflationsbereinigte oder diskontierte Werte [C-001]. Browser-Automatisierung, Frameworks, CDN, Abhängigkeiten, Persistenz, Mehrsprachigkeit. Umbau des Prototyps — er bleibt unangetastet als Kalibrierungsbeleg. Abhängigkeit von `steuer-schweiz` [C-005].

## Further Notes

- Bei Widerspruch gilt `docs/requirements.md`; diese Spec entscheidet nichts, was die Anforderungen bereits regeln.
- Bewusst ehrliche Lücke statt erfundener Quelle: lohnStart (86'500 CHF) trägt als gerundeter Kalibrierwert auf Lohnniveau 2026 seine Begründung [NFR-002].
- Akzeptierte NFR-004-Abweichungen: 2030 −1,4 Mrd, 2035 −2,9 Mrd — Einnahmepfad der Mittelsjahre, nicht fehlende Umwertungsgewinne [OQ-001].
- Einheiten-Mix (Kern CHF Mio, amtliche Historie CHF Mrd, nur Anzeige) ist eine bekannte Quelle stiller Fehler und durch Pfad- und Anker-Tests gepinnt.
