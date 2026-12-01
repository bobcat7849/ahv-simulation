# AHV-Finanzsimulator — Solution Design

> **Status:** Solution-Design vom 28.11.2026 (Solution-Architect, beauftragt vom Orchestrator); am 29.11.2026 nach Nutzer-Feedback überarbeitet — Umsetzungsplan (M1–M6) gestrichen, Duplikate zu requirements.md und ADR-001 durch Verweise ersetzt.
> **Verbindliche Quelle:** `docs/requirements.md`, vom Nutzer bestätigt, Commit 8709829. Bei Widerspruch gilt requirements.md; dieses Design entscheidet nur, was die Anforderungen offen lassen — Schichten, Datenfluss, Modulstruktur, Daten-Eigentum, Validierungsmechanik — und wiederholt keine Anforderung.
> **Primärquelle für Modelllogik und Kalibrierwerte:** `prototype-ahv-finanzierung.html`, erstes `<script>`-Modul `AHV_MODELL` (kalibriert und bitgetestet gegen BSV-Anker in 63ae381 → f3a35bb → 40344b8 → 8709829).
> **Messwerte:** alle als «Messung» markierten Zahlen stammen aus zwei Node-Läufen des Prototypkerns, ohne Browser geladen und gerechnet — 28.11.2026 gegen HEAD 8709829, 29.11.2026 gegen HEAD 0a43320; der Kern ist zwischen beiden Läufen byte-identisch. Undatierte Messungen stammen aus dem Lauf vom 28.11.2026. Sie sind Test-Orakel, keine Anforderungen.

## 1. Architekturübersicht

Zwei Laufzeitumgebungen, ein geteilter Kern:

```
Browser (Doppelklick, offline — NFR-001)
  index.html — committetes Einzelartefakt, alles inline
     ├─ <style>  anwendung.css
     ├─ <script> ahv-modell.js   (Kern, zuerst)
     └─ <script> anwendung.js    (Schale, liest nur die Kern-Exporte)

Node (Entwicklung und Tests — NFR-004)
  tests/*.test.js  — require("../src/ahv-modell.js"), Anker-Vergleich gegen BSV_REF
  tools/baue.js    — baut index.html deterministisch aus src/

Datenfluss (in beiden Umgebungen identisch):
  Regler / Szenario / Modus
     → Parameterobjekt (zehn Hebel, FR-016)
     → AHV_MODELL.simuliere(p)        → { jahre[40], kennzahlen, parameter }
     → AHV_MODELL.ausgleichssatz(p)   → { wert | grenze, grenzeWert }
     → UI: Kennzahlen, Charts, Tabelle (ohne Seitenneuladen, FR-019)
   BSV_REF, HISTORIE → nur Anzeige: BSV-Marker (FR-022/023), Historie 1948–2025
      (FR-025) — nie Modellinput.
```

- **Rechenkern** (`src/ahv-modell.js`): reine Funktionen ohne DOM (NFR-003). Er besitzt die Kalibrierung (NFR-002), die Regler-Defaults, die Szenariotabelle und die eingefrorenen Referenzdaten (Daten-Eigentum §2).
- **UI-Schale** (`src/anwendung.js` + `src/anwendung.css` + `src/index.vorlage.html`): dünn und prototypgleich (FR-016–026). Kennt den Kern nur über dessen Exporte; im Artefakt gilt die Skript-Reihenfolge Kern vor Schale (globales lexikalisches Binding klassischer Skripte).
- **Artefakt** (`index.html`): generierte, committete Einzel-HTML — die Anwendung im Sinne von NFR-001.
- **Kalibrier-/Referenzdaten** liegen als benannte Konstanten im Kern und sind damit in beiden Umgebungen dieselben Werte: Anzeige und Validierung können nicht auseinanderlaufen.

## 2. Modulstruktur

**Strukturentscheidung:** ADR-001 (`docs/adr/ADR-001-quelltext-aufteilung-inline-build.md`) — Quelltext aufgeteilt, deterministischer Inline-Build, das committete `index.html` bleibt die Anwendung (NFR-001). Entscheidung, Begründung und verworfene Alternativen stehen allein im ADR.

**Grundsatz der Überführung: Umzug, keine Neuimplementierung.** Der Prototypkern ist gegen BSV-Anker bitgetestet; Modellcode wird 1:1 verschoben (gleiche Zahlen, gleiche Operationsreihenfolge). Genau vier dokumentierte Deltas: `module.exports`-Wächter für Node, Szenariotabelle `SZENARIEN` als benanntes Objekt, fondsStart-Kommentarfix (§3.2), lohnStart-Begründung (§3.2; NFR-002-Lücke im Prototyp — keine Quelle erfinden).

**Paritäts-Orakel** (Messung 28.11.2026; sie pinnen den 1:1-Umzug): Ausgaben 2026 = 58'534,7 Mio; Fonds 2030 = 55'199,0 Mio; Ausgleichssatz-Default = 10,762 %.

**Dateibaum:**

| Pfad | Rolle |
|---|---|
| `src/ahv-modell.js` | Rechenkern + alle Daten; DOM-frei (NFR-003) |
| `src/anwendung.js` | UI-Schale; liest nur die Kern-Exporte |
| `src/anwendung.css` | Stile, unverändert aus dem Prototyp |
| `src/index.vorlage.html` | Seitengerüst mit drei Marken: `<!--@stil-->`, `<!--@modell-->`, `<!--@anwendung-->` |
| `tools/baue.js` | Inline-Build: reines Node, keine Abhängigkeiten, deterministisch, ohne Zeitstempel |
| `index.html` | **Die Anwendung** (NFR-001): generiert, committet, Header «nicht von Hand editieren» |
| `tests/validierung.test.js`, `tests/modell.test.js`, `tests/artefakt.test.js` | node:test-Suite |
| `prototype-ahv-finanzierung.html` | Kalibrierungsbeleg des bitgetesteten Zustands; bleibt unangetastet |

**Schnittstelle des Kerns** (Prototyp-Parität, plus SZENARIEN):

| Export | Vertrag |
|---|---|
| `kalibrierung` (KAL) | feste Modellgrössen, je Wert Begründung oder Quelle (NFR-002); read-only |
| `standard` (STANDARD) | die zehn Regler-Defaults in einem eigenen Objekt (NFR-002, C-002, Tabelle 1) |
| `szenarien` (SZENARIEN) | `id`, `titel`, `params` je FR-018; Erklärtexte bleiben in der Schale |
| `bsvReferenz` (BSV_REF) | Quelle + BSV-Punkte (C-003); Anzeige (FR-022/023) und NFR-004-Orakel |
| `historie` (HISTORIE) | amtliche Reihe + Meilensteine (FR-025, C-003); reine Anzeige |
| `simuliere(eingaben)` | Eingabe = Teilmenge der zehn Hebel; fehlende Schlüssel fallen auf STANDARD zurück (validierte Prototyp-Semantik); Rückgabe `{ jahre[40], kennzahlen, parameter }` |
| `ausgleichssatz(eingaben)` | Rückgabe `{ wert \| grenze, grenzeWert }` (FR-013/014) |

Der Kern **klampft nicht und validiert nicht**: Reglerbereiche (FR-016, Tabelle 1) sind UI-Politik. Bewusst akzeptierte Konsequenz: `simuliere` nimmt Werte ausserhalb der Reglerbereiche an — so bleiben die FR-014-Grenzzweige ohne Testöffnung im Kern prüfbar (§3.5).

**Eigentum der Daten:** KAL, STANDARD, SZENARIEN, BSV_REF und HISTORIE gehören zum Kernmodul, nicht zur Schale. Begründung: NFR-004 braucht die BSV-Anker in Node (ein einziger Eigentümer, keine Doppelung); die Szenariowerte sind FR-018-verbindliche Fachgrössen und in Node direkt prüfbar; die Historie ist amtliche Domänendaten (C-003), keine Darstellung. Trade-off akzeptiert: das «reine» Modul trägt Anzeigedaten — sie sind konstant, DOM-frei und wie im Prototyp als «reine Anzeige, kein Modellinput» kommentiert.

**Build-Vertrag:** `tools/baue.js` ersetzt die drei Marken der Vorlage durch `<style>`- bzw. `<script>`-Blöcke (Kern vor Schale) und schreibt `index.html` byte-deterministisch (ADR-001). Der Frische-Test baut nach und vergleicht byte-identisch — Hands-Editierungen von `index.html` fallen automatisch auf. Der Offline-Scan prüft NFR-001 am Artefakt (kein `http(s)://`, kein externes `src=`/`href=`/`@import`).

## 3. Datenmodell

**Einheiten:** Der Kern rechnet intern konsequent in **CHF Mio** (Bevölkerung in Personen, Sätze als Anteil 0–1). `HISTORIE` liegt als amtliche Reihe in **CHF Mrd** vor (nur Anzeige); `BSV_REF` in CHF Mio. Der Einheiten-Mix ist die häufigste Quelle stiller Fehler; Pfad-Tests (§5) pinnen ihn.

### 3.1 STANDARD — Regler-Defaults (eigenes Objekt, NFR-002)

Die zehn Schlüssel `beitragssatz`, `mwstPunkte`, `bundesanteil`, `rendite`, `migration`, `lohnwachstum`, `preisindex`, `lebenserwartungPlus`, `rentenalter`, `geburten` entsprechen eins zu eins den Hebeln der Tabelle 1 (FR-016); Defaults, Bereiche und die Trennung Teuerung/Geburten (FR-017) stehen in requirements.md, nicht hier. `rentenalter` trennt die Erwerbsbevölkerung (15 bis Rentenalter−1, Quote 0,87) von den Rentnern (ab Rentenalter, Quote 0,13; Ausgabenbasis nach FR-006); bei Default 65 bleiben alle Werte unverändert. Nicht gesetzliche Defaults tragen ihre Begründung im Code-Kommentar (NFR-002).

### 3.2 KAL — Kalibrierung (NFR-002)

Werte, Quellen und Begründungen folgen requirements.md (FR-001/002/004/006/007/011/013, C-002/C-003, OQ-004/OQ-005) und werden je Wert mit Begründung oder Quelle kommentiert aus dem Prototyp übernommen; das Design listet sie nicht erneut. Nur was den Umzug betrifft:

- **fondsStart:** Der Prototyp-Kommentar «Stand Ende 2026» ist ein Erratum. Gemeint ist der Stand **Beginn 2026 (= Ende 2025)**, amtliche Reihe 2025 = 60,36 Mrd; die Formulierung in FR-013 gilt. Ende-2026 wird simuliert (Messung: 60'120 Mio); BSV-Ende-2026 (60'378) ist nur Referenzpunkt.
- **lohnStart** (86'500 CHF): gerundeter Kalibrierwert auf Lohnniveau 2026; der Prototyp trägt hier keine Begründung — in der Produktion nachliefern (eines der vier Umzug-Deltas), keine Quelle erfinden.
- **bevoelkerung5J / sterblichkeit:** BFS-2024-Bevölkerung in 19 Fünf-Jahres-Bändern (Summe ≈ 9,0 Mio), auf Einzeljahre gleichverteilt; Sterblichkeit als Band-Tabelle mit 9 Stützpunkten, linear interpoliert (Lebenserwartung Startjahr ≈ 83).

Abgeleitete Tabellen, einmal beim Laden berechnet, unveränderlich: `STERBERATE[x]` je Altersjahr (interpoliert) und `MIGRATIONS_GEWICHTE[x]` (Form auf Einzeljahre entfaltet). Der Lebenserwartungs-Hebel wirkt als Altersverschiebung `q(x − lebenserwartungPlus·(t−2026)/39)` (FR-003) — exakt, statt über Verbesserungsraten indirekt.

### 3.3 SZENARIEN (FR-018)

Werte und Begründung der drei geführten Szenarien (inklusive des bewusst fehlenden «Beitragssatz eingefroren») stehen in FR-018. Struktur je Szenario: `id`, `titel`, `params`; `bsvBasis` ist die leere Überschreibung (= STANDARD). Erklärtexte bleiben in der Schale.

### 3.4 Jahressatz und Kennzahlen

`simuliere().jahre[40]` — Feldliste:

| Feld | Einheit | Anforderung |
|---|---|---|
| `jahr` | — | FR-001 |
| `bevoelkerung65plus` / `bevoelkerung2064` | Personen | Bevölkerung ab Rentenalter (Feldname aus Prototyp-Parität) / Anzeige |
| `erwerbstaetige` | Personen | FR-004 |
| `lohnmasse` | CHF Mio | FR-005 |
| `renteJahr` | CHF | FR-006/007 |
| `ausgaben`, `beitraege`, `mwst`, `bund`, `ertraege`, `einnahmen` | CHF Mio | FR-006/007, FR-010/011, FR-008 |
| `saldo` | CHF Mio | FR-009; Begriffe: requirements.md §2 |
| `fonds` | CHF Mio, Ende Jahr | FR-009, FR-020 |
| `noetigerSatz` | Anteil | FR-012 (Fonds-Rückkopplung) |

`simuliere().kennzahlen`: `erschöpfungsJahr` (erstes fonds < 0, sonst null), `fondsStart` (= `jahre[0].fonds − jahre[0].saldo`), `fondsEnde`, `fondsMinimum`, `satzEnde`, `saldoEnde`. Alle Kennzahlen sind End- oder Extremwerte (FR-015).

**Karten-Orakel (Defaults)** (Messung 29.11.2026, gemessen am Prototypkern HEAD 0a43320, unverändert seit 8709829): nötiger Satz 2065 = 13,5 %; Saldo 2065 = −49'839,6 Mio; Fonds Ende 2065 = −703'299,8 Mio — die Werte der übrigen beiden Karten (Fonds erschöpft, Ausgleichssatz) stehen bereits in §2 und §5.

### 3.5 Ausgleichssatz-Suche (FR-013/014)

Bisektion von f(s) = fondsEnde(s) − fondsStart über s ∈ [0, 30] %; Abbruch nach 60 Iterationen oder Intervallbreite ≤ 1e-9. Messung: f monoton steigend in s (Sonde, 61 Stützpunkte; Defaults, Teil-Entlastung, Teil-Belastung — Hebelstände unten); Default-Wurzel 10,76 % (OQ-002 protokolliert gerundet 10,8), bei Lohnwachstum 2,5 % → 10,20 % (OQ-002: 10,2).

**Probe-Hebelstände** (Messung 29.11.2026) — die beiden gepinnten Extremwerte stammen aus Teil-Extremen; die nicht genannten Hebel stehen jeweils auf Default:

| Stand | Hebel | Ausgleichssatz |
|---|---|---|
| Teil-Entlastung | mwstPunkte 3, bundesanteil 0.40, rendite 0.06, migration 150'000, lebenserwartungPlus 0, geburten 120'000; lohnwachstum 1,8 % und preisindex 1,0 % auf Default | 4,33 % (genau 4,3328 %) |
| Teil-Belastung | lebenserwartungPlus 8, migration 0, geburten 50'000, rendite −0.02; übrige Defaults | 15,48 % (genau 15,4753 %) |

**Erreichbarkeit der Grenzfälle FR-014** (Messung 29.11.2026): Der «<»-Zweig ist über die Reglerbereiche FR-016 unerreichbar — das Minimum des Ausgleichssatzes über alle Vollextreme (die acht Hebel ausser beitragssatz, den die Bisektion selbst setzt, sämtlich entlastend, inkl. lohnwachstum 4 % und preisindex 0) liegt bei ≈ 3,54 % (3,5374 %) > 0. Der «>»-Zweig ist über die Reglerbereiche erreichbar: Voll-Belastung — alle acht Hebel belastend, inkl. lohnwachstum 0 und preisindex 3 % — liefert `{wert: null, grenze: ">", grenzeWert: 0.30}`. Beide Zweige bleiben gemäss FR-014 implementiert; testbar ist der «>»-Zweig innerhalb der Reglerbereiche (Testfall Voll-Belastung), der «<»-Zweig nur über Funktionswerte ausserhalb: `bundesanteil` 1,0 → `{grenze: "<"}` (gemessen). Der gefundene Satz muss fondsEnde wieder ≈ fondsStart bringen; die Toleranz verifiziert die QA-Stufe.

## 4. Validierung — NFR-004 automatisiert, ohne Browser

Weg: `tests/validierung.test.js` lädt `require("../src/ahv-modell.js")` — die Ausführung in Node ist selbst der NFR-003-Nachweis — und vergleicht `simuliere({})` gegen `bsvReferenz.punkte` (ein einziger Anker-Eigentümer, keine abgetippten Kopien). Integritätswächter: `bsvReferenz.quelle` muss mit «BSV Finanzperspektiven AHV, Nominalszenario (laufende Preise), Stand 2.7.2026» beginnen — verhindert stilles Umankern (C-003, FR-023). Determinismus ist Teil der Suite (zwei Aufrufe, identische JSON-Ergebnisse). Aufruf: `node --test` (Node ≥ 22 entlehnt keine Verzeichnis-Argumente — `node --test tests/` bricht auf Node 22.23 mit MODULE_NOT_FOUND; ohne Argument oder `node --test tests/*.test.js` läuft die Suite, null Abhängigkeiten, kein npm install).

Die Toleranzkriterien und die tolerierten Prototyp-Abweichungen (2030/2035; Fonds-Mittellage, 2040 trendbrechend) stehen in NFR-004 und OQ-001/003; 2040 wird nur informativ geloggt. Messung 28.11.2026: 2026 Ausgaben +0,10 %, Einnahmen +1,96 % — die NFR-004-Kriterien sind erfüllt. Derselbe Lauf ist das Nachkalibrier-Tor: jede künftige KAL- oder BSV_REF-Änderung muss ihn wieder grün passieren.

## 5. Teststrategie-Gerüst (Skizze — Ausarbeitung in der QA-Stufe)

Priorität nach Risiko: was zuerst stillbrechen kann, bekommt den ersten Test. Jeder Test trägt seine FR/NFR-Nummer im Namen.

| Risiko | möglicher Fehler | Orakel (gemessen, wo anwendbar) | Ebene |
|---|---|---|---|
| **Fonds-Rückkopplung** (FR-008/012) | nötiger Satz nutzt Ertrag aus einem ausgeglichenen statt dem simulierten Fonds | rendite = 0 → ertraege = 0 in allen Jahren und noetigerSatz = (ausgaben − mwst − bund)/lohnmasse exakt; rendite > 0 → ertraege(t) = max(0, fonds(t−1)) × rendite; nach Fondskip (Default 2040) ertraege = 0 (keine Schuldzinsen, FR-008) | Node |
| **Ausgleichssatz-Monotonie** (FR-013) | Bisektion konvergiert bei nicht-monotonem f gegen ein falsches Intervall | fondsEnde(s) nicht fallend, Sonde über [0, 30] %, für Defaults und beide Regler-Extreme; gefundener Satz reproduziert fondsEnde ≈ fondsStart | Node |
| **Grenzfälle** (FR-014) | Grenzzeichen vertauscht oder Zweig nie geprüft | `bundesanteil` 1,0 → `{grenze: "<"}` (0,9 liefert noch eine Wurzel von 0,1937 %; der Zweig feuert ab ≈ 0,925); der «>»-Zweig ist über Voll-Belastung in-range testbar (§3.5) | Node |
| **Moduswechsel Historie/Projektion** (FR-024/025) | Schale zeigt im falschen Modus die falsche Datenquelle | Datenintegrität automatisiert: HISTORIE 17 Stützjahre aufsteigend 1948–2025, Werte ≥ 0, 8 Meilensteine; das Umschalten selbst folgt dem validierten Prototypmuster (nur drei Kurvenkarten tauschen) und wird manuell geprüft (Abnahme-Checkliste) | Node (Daten) + manuell (DOM) |
| **13. Rente** (FR-007, OQ-005) | Faktor doppelt oder fehlend | renteJahr(2026) = 33'258; ausgaben(2026) = 58'534,7 Mio | Node |
| **Index-/MWST-Pfade** (FR-006/011) | Pfadformeln driften beim Umbau | mwst(t) = punkte × 4'842 × 1,025^(t−2026); rente(t) = 30'700 × Π(1 + 0,5·preis + 0,5·lohn) — je Jahr exakt | Node |
| **Demografie-Hebel** (FR-002/003) | Altersverschiebung wirkt in falscher Richtung oder Rate | Bevölkerung ab Rentenalter (2065) wächst monoton in lebenserwartungPlus: LE+0 3,0 → LE+3 3,3 → LE+8 3,8 Mio | Node |
| **Szenariowerte** (FR-018) | Tabellenwerte weichen von requirements ab | `szenarien` wörtlich gegen FR-018; Basis = STANDARD | Node |
| **Szenario-Sprung** (FR-018) | Tab-Klick setzt falsche Regler oder rechnet mit abweichenden Werten nach | Szenario-Kennzahlen (Messung 29.11.2026, gemessen am Prototypkern HEAD 0a43320, unverändert seit 8709829; via `simuliere(params)`/`ausgleichssatz(params)`): Basis = Defaults — Erschöpfungsjahr 2040, nötiger Satz 13,5 %, Ausgleichssatz 10,762 %, Fonds Ende −703'299,8 Mio; Reformpaket — Erschöpfungsjahr 2059, nötiger Satz 12,9 %, Ausgleichssatz 9,850 %, Fonds Ende −200'155,9 Mio; Alterung verschärft — Erschöpfungsjahr 2038, nötiger Satz 15,2 %, Ausgleichssatz 11,559 %, Fonds Ende −888'760,9 Mio | Node |
| **Artefakt** (NFR-001) | index.html enthält doch eine externe Referenz oder driftet von src/ | Offline-Scan (kein `http(s)://`, kein externes `src=`/`href=`/`@import`); Frische: Rebuild byte-identisch | Node |

Bewusste Grenze: **keine Browser-Automatisierung** — kein Puppeteer/Playwright, weil Abhängigkeiten und Downloads dem Offline-Charakter des Projekts widersprechen und die DOM-Schale dünn und Prototyp-parity bleibt. Akzeptiertes Restrisiko: reine DOM-Fehler (Moduswechsel, Regler-Rendering) werden nur manuell gefangen; gemildert durch automatisierte Datenintegrität und die manuelle Abnahme-Checkliste.

## 6. Risiken & Grenzen des Modells

Die entschiedenen Grenzen — keine Umwertungs-/Kursgewinne (OQ-001), 2040 kein Genauigkeitsmassstab (OQ-003), Erwerbsquote 0,87 (OQ-004), Ausgabenproxy ohne 13. Rente (OQ-005), Nominalrechnung (C-001), kleine Einnahmeposten (C-004) — stehen mit Entscheid und Begründung in requirements.md. Hier nur die Vereinfachungen, die requirements.md nicht ausspricht, und ihr Umgang:

| Vereinfachung | Wirkung | Umgang |
|---|---|---|
| Ausgabenproxy folgt nur Demografie × Mischindex (FR-006) | Reformen, die die Rentenhöhe selbst ändern, sind nicht darstellbar | als Kalibrierwert benannt; Formelblock im UI transparent |
| Startbevölkerung aus gerundeten 5-Jahres-Bändern, Summe ≈ 9,0 statt 8,96 Mio (FR-002) | ≈ +0,4 % Niveaufehler im Startjahr, demografisch rasch verwaschen | KAL-Kommentar; 2026-Anker trotzdem ±0,1 % |
| Sterbetafel als Band-Tabelle, Lebenserwartung ≈ 83 | Altersdetail grob; Gesamtausgaben robust (Index gekoppelt) | LE-Regler als exakte Altersverschiebung (FR-003) |
| MWST wächst 2,5 % p.a. entkoppelt von der Teuerung (FR-011) | bei Teuerung ≠ 2,5 % driftet der MWST-Anteil über 40 Jahre | bewusste Kalibrierwahl, benannt (NFR-002) |
| Frauen 64 / Männer 65 als eine Rentenalter-Schwelle zusammengefasst | Bezügerbasis minimal verzerrt; mit AHV 21 klein | vom Proxy 30'700 geschluckt |

**Aussagegrenze:** Der Simulator zeigt Grössenordnung und Hebelwirkung im nominalen 2026–2065, keine Prognose. Seine Aussagen gelten relativ zur kalibrierten Basis (NFR-004); Nachkalibrierung ist ein KAL/BSV_REF-Edit plus Validierungslauf (§4), kein Umbau.
