#!/usr/bin/env node
"use strict";
/* ============================================================================
   INLINE-BUILD (ADR-001): setzt die drei Marken der Seitenvorlage durch Stil-
   und Skriptblöcke (Kern vor Schale) und schreibt das Einzelartefakt.
   Reines Node, keine Abhängigkeiten, deterministisch, ohne Zeitstempel.
   Aufruf: node tools/baue.js [ziel]   (Standardziel: index.html im Repo-Root)
   ============================================================================ */

const fs = require("node:fs");
const path = require("node:path");

const WURZEL = path.resolve(__dirname, "..");

const lies = rel => fs.readFileSync(path.join(WURZEL, rel), "utf8");

/* Ersetzt eine Marke genau einmal — fehlt sie oder kommt sie doppelt vor, bricht
   der Build ab, statt still ein halbes Artefakt zu schreiben. */
function ersetze(text, marke, inhalt) {
  const teile = text.split(marke);
  if (teile.length !== 2) {
    throw new Error(`Marke ${marke} muss genau einmal in der Vorlage vorkommen (gefunden: ${teile.length - 1})`);
  }
  return teile[0] + inhalt + teile[1];
}

const vorlage = lies("src/index.vorlage.html");
const bloecke = {
  "<!--@stil-->": "<style>\n" + lies("src/anwendung.css").trimEnd() + "\n</style>",
  "<!--@modell-->": "<script>\n" + lies("src/ahv-modell.js").trimEnd() + "\n</script>",
  "<!--@anwendung-->": "<script>\n" + lies("src/anwendung.js").trimEnd() + "\n</script>"
};

let html = vorlage;
for (const [marke, inhalt] of Object.entries(bloecke)) html = ersetze(html, marke, inhalt);

const ziel = process.argv[2] ? path.resolve(process.argv[2]) : path.join(WURZEL, "index.html");
fs.writeFileSync(ziel, html);
console.log(`Artefakt geschrieben: ${ziel} (${Buffer.byteLength(html)} Bytes)`);
