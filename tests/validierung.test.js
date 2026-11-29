"use strict";
/* Validierung gegen die BSV-Anker und eingefrorene Referenzdaten — Naht «Kern» (unit),
   design.md §4 (Anker) und §5 (Datenintegrität T02-1/T06-1).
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

/* T06-1: Datenintegrität der amtlichen Reihe vor dem Zeichnen (design.md §5).
   Wörtliche Historiewerte bleiben ungepinnt (Shipped-Data-Regel, C-003); der
   Paritäts-Spotcheck gegen den Prototyp steht in der manuellen Abnahme. */
test("T06-1 HISTORIE-Datenintegrität: 17 Stützjahre, 8 Meilensteine (FR-025, C-003)", () => {
  const h = MODELL.historie;

  assert.deepEqual(Object.keys(h).sort(), ["meilensteine", "quelle", "reihe"],
    "Struktur: Quelle, Stützjahre, Meilensteine");
  assert.ok(h.quelle.startsWith("BFS/BSV T 13.04.01.01"),
    `Quellenbeleg umgeankert: "${h.quelle}"`);

  assert.equal(h.reihe.length, 17, "genau 17 Stützjahre");
  const jahre = h.reihe.map(p => p.jahr);
  assert.equal(jahre[0], 1948, "erstes Stützjahr 1948");
  assert.equal(jahre[jahre.length - 1], 2025, "letztes Stützjahr 2025");
  for (let i = 1; i < jahre.length; i++) {
    assert.ok(jahre[i] > jahre[i - 1], `Stützjahre aufsteigend (${jahre[i - 1]} → ${jahre[i]})`);
  }

  for (const punkt of h.reihe) {
    assert.deepEqual(Object.keys(punkt).sort(), ["ausgaben", "einnahmen", "fonds", "jahr"],
      `${punkt.jahr}: je Stützjahr Fondsstand, Ausgaben, Einnahmen`);
    for (const feld of ["fonds", "ausgaben", "einnahmen"]) {
      assert.ok(Number.isFinite(punkt[feld]) && punkt[feld] >= 0,
        `${punkt.jahr}.${feld} muss ein Wert ≥ 0 sein (ist ${punkt[feld]})`);
    }
  }

  // Einheiten-Wächter ohne Wert-Pinning: die Reihe liegt in CHF Mrd (design.md §3).
  // In CHF Mio wären alle Beträge um Faktor 1000 grösser und überschritten diese Schranke.
  const betraege = h.reihe.flatMap(p => [p.fonds, p.ausgaben, p.einnahmen]);
  assert.ok(Math.max(...betraege) < 1000, "HISTORIE liegt in CHF Mrd, nicht in CHF Mio");

  assert.equal(h.meilensteine.length, 8, "genau acht Meilensteine (FR-025)");
  assert.deepEqual(h.meilensteine.map(m => m.jahr),
    [1948, 1979, 1999, 2007, 2011, 2020, 2024, 2026],
    "Meilensteinjahre wörtlich nach FR-025");
  for (const m of h.meilensteine) {
    assert.ok(m.jahr >= 1948 && m.jahr <= 2026,
      `${m.jahr}: Meilenstein liegt in der Achse 1948–2026`);
    assert.equal(typeof m.label, "string", `${m.jahr}: Kurzlabel für die Linie`);
    assert.equal(typeof m.text, "string", `${m.jahr}: Tooltip-Text`);
  }
});
