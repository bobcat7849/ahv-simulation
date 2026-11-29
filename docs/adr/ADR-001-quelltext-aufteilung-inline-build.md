# ADR-001 — Quelltext-Aufteilung mit deterministischem Inline-Build

- **Status:** Angenommen im Solution-Design, 28.11.2026
- **Dient:** NFR-001, NFR-003, NFR-004 (requirements.md, Commit 8709829)
- **Designkontext:** `docs/design.md` §2

## Kontext

NFR-001 verlangt die Anwendung als eine einzelne HTML-Datei mit allen Stilen, Skripten und Daten inline (Doppelklick, offline, kein Server, kein CDN). Gleichzeitig verlangt NFR-003 einen reinen, DOM-freien Rechenkern, der ohne die HTML-Seite in einer anderen Codebasis ausführbar ist, und NFR-004 eine automatisierte Prüfung gegen BSV-Referenzwerte — sinnvoll nur ohne Browser. Der Prototyp löst das als einzelne HTML-Datei, in der der Kern als erster `<script>`-Block steckt. Node-Tests müssten den Kern bei jedem Lauf aus dem HTML schneiden, und Liftbarkeit (NFR-003) bliebe Kopierarbeit; der Kern ist der bitgetestete, wertvollste Teil des Projekts.

## Entscheidung

Der Quelltext wird aufgeteilt (`src/ahv-modell.js`, `src/anwendung.js`, `src/anwendung.css`, `src/index.vorlage.html`); `tools/baue.js` (reines Node, keine Abhängigkeiten) inlined die Teile deterministisch in ein committetes `index.html`. NFR-001 wird auf das Artefakt bezogen — die Anwendung bleibt ein Einzel-HTML; die Anforderung regelt die Auslieferung, nicht die Quelltextorganisation. Ein Frische-Test baut das Artefakt nach und vergleicht byte-identisch; Hands-Editierungen von `index.html` fallen dadurch automatisch auf.

## Konsequenzen

- **Positiv:** Der Kern ist eine eigene Datei — Node-Validierung (NFR-004) und Liftbarkeit (NFR-003) sind wörtlich erfüllt; Diffs des Kerns sind sauber; der Doppelklick bleibt erhalten, weil das committete Einzelartefakt die Anwendung ist.
- **Negativ, akzeptiert:** ein kleines Build-Skript und eine doppelte Darstellung (Quelle + generiertes Artefakt); die Regel «index.html nie von Hand editieren» muss vom Frische-Test durchgesetzt werden, nicht von Disziplin allein.
- **Alternativen verworfen:** (a) weiterhin alles inline — Validierung bräuchte einen HTML-Schneider, Liftbarkeit bliebe Kopieren; (b) `index.html` + `ahv-modell.js` als Auslieferungspaket — verstösst gegen NFR-001 (MUST: eine einzelne HTML-Datei, alles inline); (c) Build mit Bundler — Framework und Abhängigkeiten entgegen den Nutzervorgaben (kein Framework, kein CDN, offline).
