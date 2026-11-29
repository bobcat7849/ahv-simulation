"use strict";
/* Validierung gegen die BSV-Anker — Naht «Kern» (unit), design.md §4.
   Der Kern ist in Node ohne Seite ausführbar; genau das ist der NFR-003-Nachweis. */

const { test } = require("node:test");
const assert = require("node:assert/strict");

const MODELL = require("../src/ahv-modell.js");

const jahr = (jahre, y) => jahre.find(j => j.jahr === y);
const relativ = (ist, soll) => Math.abs(ist - soll) / Math.abs(soll);

test("T01-2 NFR-004-Anker-Tor: Kalibrierung trifft die BSV-Referenz (NFR-004)", () => {
  const { jahre } = MODELL.simuliere({});
  const punkte = MODELL.bsvReferenz.punkte;
  const ref2026 = punkte[2026];

  assert.ok(relativ(jahr(jahre, 2026).ausgaben, ref2026.ausgaben) < 0.03,
    `Ausgaben 2026: ${jahr(jahre, 2026).ausgaben} vs. BSV ${ref2026.ausgaben} (Toleranz 3 %)`);
  assert.ok(relativ(jahr(jahre, 2026).einnahmen, ref2026.einnahmen) < 0.03,
    `Einnahmen 2026: ${jahr(jahre, 2026).einnahmen} vs. BSV ${ref2026.einnahmen} (Toleranz 3 %)`);

  // ±2 Mrd / ±3 Mrd in CHF Mio.
  assert.ok(Math.abs(jahr(jahre, 2030).fonds - punkte[2030].fonds) < 2000,
    `Fonds 2030 innerhalb ±2 Mrd (${jahr(jahre, 2030).fonds} vs. ${punkte[2030].fonds})`);
  assert.ok(Math.abs(jahr(jahre, 2035).fonds - punkte[2035].fonds) < 3000,
    `Fonds 2035 innerhalb ±3 Mrd (${jahr(jahre, 2035).fonds} vs. ${punkte[2035].fonds})`);

  // 2040 ist kein Abnahmekriterium (OQ-003): nur informativ, keine Assertion.
  console.log(`informativ 2040: Modell Fonds ${jahr(jahre, 2040).fonds} Mio, BSV ${punkte[2040].fonds} Mio`);
});

test("T01-3 Quellenwächter der BSV-Referenz (C-003, FR-023, NFR-004)", () => {
  assert.ok(MODELL.bsvReferenz.quelle.startsWith(
    "BSV Finanzperspektiven AHV, Nominalszenario (laufende Preise), Stand 2.7.2026"),
  `Quellenstring umgeankert: "${MODELL.bsvReferenz.quelle}"`);
});

test("T02-1 BSV_REF-Datenintegrität: vier Marker, drei Grössen (FR-022, FR-023, C-003)", () => {
  const punkte = MODELL.bsvReferenz.punkte;

  assert.deepEqual(Object.keys(punkte).map(Number), [2026, 2030, 2035, 2040],
    "genau vier BSV-Punkte, aufsteigend");

  for (const jahr of [2026, 2030, 2035, 2040]) {
    const punkt = punkte[jahr];
    assert.deepEqual(Object.keys(punkt).sort(), ["ausgaben", "einnahmen", "fonds"],
      `${jahr}: Fondsstand, Ausgaben, Einnahmen`);
    for (const feld of ["fonds", "ausgaben", "einnahmen"]) {
      assert.ok(Number.isFinite(punkt[feld]) && punkt[feld] > 0,
        `${jahr}.${feld} muss ein positiver CHF-Mio-Wert sein (ist ${punkt[feld]})`);
    }
  }
});

test("T01-4 Determinismus: reine Funktion (NFR-003)", () => {
  const eins = JSON.stringify(MODELL.simuliere({}));
  const zwei = JSON.stringify(MODELL.simuliere({}));

  assert.equal(eins, zwei, "zwei Aufrufe mit denselben Eingaben sind byte-identisch");
});
