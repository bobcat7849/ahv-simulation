"use strict";
/* Artefaktvertrag — Naht «Artefakt» (contract), NFR-001 / ADR-001.
   Manuell bleibt M01-1 (Abnahme-Checkliste 07): Doppelklick auf das Artefakt,
   deutscher Seitenkopf und vier Kennzahlen-Karten bei Defaults prüfen. */

const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { execFileSync } = require("node:child_process");

const WURZEL = path.resolve(__dirname, "..");
const ARTEFAKT = path.join(WURZEL, "index.html");

test("T01-13 Offline-Scan des Artefakts (NFR-001)", () => {
  const html = fs.readFileSync(ARTEFAKT, "utf8");

  assert.equal(/https?:\/\//.test(html), false, "kein http(s):// im Artefakt");
  assert.equal(/\bsrc\s*=/.test(html), false, "kein externes src=");
  assert.equal(/\bhref\s*=/.test(html), false, "kein externes href=");
  assert.equal(/@import/.test(html), false, "kein @import");
});

test("T01-14 Frische-Test: Nachbau byte-identisch (NFR-001, ADR-001)", () => {
  const ziel = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "ahv-bau-")), "index.html");

  execFileSync(process.execPath, [path.join(WURZEL, "tools/baue.js"), ziel], { cwd: WURZEL });

  const committet = fs.readFileSync(ARTEFAKT);
  const nachbau = fs.readFileSync(ziel);
  assert.equal(nachbau.equals(committet), true,
    "tools/baue.js muss das committete index.html byte-identisch nachbauen");
});
