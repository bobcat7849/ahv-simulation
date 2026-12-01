"use strict";
/* Kern-API in Node — Naht «Kern» (unit), orakelgetrieben aus design.md §3/§5.
   Aufteilung gemäss design.md §2: Anker/Determinismus in validierung.test.js,
   Parität, Grenzfälle und Pfade in modell.test.js, Artefaktvertrag in
   artefakt.test.js. Jeder Testname trägt seine FR/NFR-Nummer. */

const { test } = require("node:test");
const assert = require("node:assert/strict");

const MODELL = require("../src/ahv-modell.js");

const jahr = (jahre, y) => jahre.find(j => j.jahr === y);

const FONDS_START = 60359; // CHF Mio, Beginn 2026 (FR-013)

const TEIL_ENTLASTUNG = {
  mwstPunkte: 3, bundesanteil: 0.40, rendite: 0.06,
  migration: 150000, lebenserwartungPlus: 0, geburten: 120000
};

const VOLL_ENTLASTUNG = Object.assign({}, TEIL_ENTLASTUNG, {
  lohnwachstum: 0.04, preisindex: 0
});

const VOLL_BELASTUNG = {
  mwstPunkte: 0, bundesanteil: 0, rendite: -0.02, migration: 0,
  lebenserwartungPlus: 8, geburten: 50000, lohnwachstum: 0, preisindex: 0.03
};

const fondsEnde = (satz, eingaben) =>
  MODELL.simuliere(Object.assign({}, eingaben, { beitragssatz: satz })).kennzahlen.fondsEnde;

test("T01-1 Parität des 1:1-Umzugs (FR-001, FR-006, FR-007, FR-009)", () => {
  const { jahre } = MODELL.simuliere({});
  const ausgaben2026 = jahr(jahre, 2026).ausgaben;
  const fonds2030 = jahr(jahre, 2030).fonds;

  assert.ok(Math.abs(ausgaben2026 - 58534.7) <= 0.1,
    `Ausgaben 2026 = ${ausgaben2026}, Orakel 58'534,7 ± 0,1 Mio`);
  assert.ok(Math.abs(fonds2030 - 55199.0) <= 0.1,
    `Fonds 2030 = ${fonds2030}, Orakel 55'199,0 ± 0,1 Mio`);
});

test("T01-5 Grenzfälle Ausgleichssatz: «<» und «>» (FR-014, NFR-003)", () => {
  // Funktionswerte ausserhalb der Reglerbereiche — Absicht, Kern klampft nicht.
  const unten = MODELL.ausgleichssatz({ bundesanteil: 1.0 });
  assert.equal(unten.wert, null);
  assert.equal(unten.grenze, "<", "bundesanteil 1.0 muss den «<»-Zweig auslösen");
  assert.equal(unten.grenzeWert, 0, "nächstliegende Grenze ist 0");

  const oben = MODELL.ausgleichssatz({ bundesanteil: -5 });
  assert.equal(oben.wert, null);
  assert.equal(oben.grenze, ">", "negativer Bundesanteil muss den «>»-Zweig auslösen");
  assert.equal(oben.grenzeWert, 0.30, "nächstliegende Grenze ist 30 %");
});

test("T01-6 Fonds-Rückkopplung des nötigen Satzes (FR-008, FR-012, FR-020)", () => {
  const { jahre, kennzahlen } = MODELL.simuliere({});
  const { rendite } = MODELL.standard;

  // (a) rendite = 0: Ertrag exakt 0 in allen 40 Jahren, nötiger Satz exakt aus den übrigen Posten.
  const ohneErtrag = MODELL.simuliere({ rendite: 0 }).jahre;
  assert.equal(ohneErtrag.length, 40);
  for (const j of ohneErtrag) {
    assert.equal(j.ertraege, 0, `${j.jahr}: Ertrag muss 0 sein`);
    assert.equal(j.noetigerSatz, (j.ausgaben - j.mwst - j.bund) / j.lohnmasse,
      `${j.jahr}: nötiger Satz ohne Fondsertrag`);
  }

  // (b) rendite > 0: Ertrag = max(0, Fonds Vorjahr) × Rendite, auch im Startjahr aus fondsStart.
  assert.equal(jahre[0].ertraege, Math.max(0, FONDS_START) * rendite, "2026: Ertrag auf Anfangsbestand");
  for (let i = 1; i < jahre.length; i++) {
    const erwartet = Math.max(0, jahre[i - 1].fonds) * rendite;
    assert.equal(jahre[i].ertraege, erwartet, `${jahre[i].jahr}: Ertrag auf Fonds Vorjahr`);
  }

  // (c) Defaults: sobald der Fonds im Vorjahr negativ ist, kein Ertrag (keine Schuldzinsen).
  assert.equal(kennzahlen.erschöpfungsJahr, 2040);
  for (const j of jahre) {
    if (jahr(jahre, j.jahr - 1) && jahr(jahre, j.jahr - 1).fonds < 0) {
      assert.equal(j.ertraege, 0, `${j.jahr}: Fonds Vorjahr negativ → Ertrag 0`);
    }
  }
  for (const j of jahre.filter(x => x.jahr > 2040)) {
    assert.equal(j.ertraege, 0, `${j.jahr}: nach dem Fondskip kein Ertrag`);
  }
});

test("T01-7 Pfadformeln MWST und Mischindex (FR-011, FR-006, FR-017)", () => {
  const { jahre } = MODELL.simuliere({});

  assert.equal(jahr(jahre, 2026).mwst, 4842, "MWST 2026 = 1,0 Punkt × 4'842 Mio");
  for (let i = 1; i < jahre.length; i++) {
    const verhaeltnis = jahre[i].mwst / jahre[i - 1].mwst;
    assert.ok(Math.abs(verhaeltnis - 1.025) < 1e-12, `${jahre[i].jahr}: MWST wächst 2,5 %/Jahr`);
  }

  const doppelt = MODELL.simuliere({ mwstPunkte: 2 }).jahre;
  for (let i = 0; i < jahre.length; i++) {
    assert.equal(doppelt[i].mwst, 2 * jahre[i].mwst, `${jahre[i].jahr}: doppelte Punkte → doppelter Ertrag`);
  }

  assert.equal(MODELL.simuliere({ mwstPunkte: 0 }).jahre.every(j => j.mwst === 0), true,
    "MWST-Punkte 0 → MWST überall 0");

  // 13. Rente (13/12) und eingefrorener Indexpfad.
  assert.ok(Math.abs(jahr(jahre, 2026).renteJahr - 33258) < 0.5, "renteJahr 2026 = 33'258 CHF (13/12)");
  const eingefroren = MODELL.simuliere({ preisindex: 0, lohnwachstum: 0 }).jahre;
  const erster = eingefroren[0].renteJahr;
  for (const j of eingefroren) {
    assert.equal(j.renteJahr, erster, `${j.jahr}: Indexpfad eingefroren → Rente konstant`);
  }
});

test("T01-8 Ausgleichssatz: Wurzel, Extreme, Grenzzweige (FR-013, FR-014, FR-015)", () => {
  const prozent = r => {
    assert.equal(r.grenze, null, `Wurzel erwartet, bekam Grenze ${r.grenze}`);
    return r.wert * 100;
  };

  // (a) Defaults: 10,762 %
  const a = MODELL.ausgleichssatz({});
  assert.ok(Math.abs(prozent(a) - 10.762) < 0.05, `Default-Wurzel ${prozent(a)} % ≈ 10,762 %`);

  // (b) Lohnwachstum 2,5 % → 10,20 % (OQ-002)
  const b = MODELL.ausgleichssatz({ lohnwachstum: 0.025 });
  assert.ok(Math.abs(prozent(b) - 10.20) < 0.05, `Lohn 2,5 % → ${prozent(b)} % ≈ 10,20 %`);

  // (c) Teil-Extrem-Entlastung → 4,33 %
  const c = MODELL.ausgleichssatz(TEIL_ENTLASTUNG);
  assert.ok(Math.abs(prozent(c) - 4.3328) < 0.05, `Teil-Entlastung ${prozent(c)} % ≈ 4,33 %`);

  // (d) Voll-Belastung: «>»-Zweig über die Reglerbereiche erreichbar.
  const d = MODELL.ausgleichssatz(VOLL_BELASTUNG);
  assert.deepEqual(d, { wert: null, grenze: ">", grenzeWert: 0.30 });

  // (e) Bestes Entlastungs-Extrem: «<» bleibt unerreichbar, gewöhnliche Wurzel > 0.
  const e = MODELL.ausgleichssatz(VOLL_ENTLASTUNG);
  assert.ok(Math.abs(prozent(e) - 3.5374) < 0.05, `Voll-Entlastung ${prozent(e)} % ≈ 3,54 %`);
  assert.ok(e.wert > 0);

  // (f) Monotonie-Sonde: fondsEnde(s) nicht fallend, 61 Stützpunkte über [0, 30] %.
  for (const [name, eingaben] of Object.entries({
    Defaults: {}, "Voll-Entlastung": VOLL_ENTLASTUNG, "Voll-Belastung": VOLL_BELASTUNG
  })) {
    let vorher = -Infinity;
    for (let i = 0; i <= 60; i++) {
      const s = 0.30 * i / 60;
      const ende = fondsEnde(s, eingaben);
      assert.ok(ende >= vorher, `${name}: fondsEnde fällt bei s = ${s}`);
      vorher = ende;
    }
  }

  // (g) Gefundener Satz reproduziert fondsEnde ≈ fondsStart (Toleranz: < 1 Mio).
  for (const [name, eingaben, ergebnis] of [
    ["Defaults", {}, a],
    ["Lohn 2,5 %", { lohnwachstum: 0.025 }, b],
    ["Teil-Entlastung", TEIL_ENTLASTUNG, c],
    ["Voll-Entlastung", VOLL_ENTLASTUNG, e]
  ]) {
    const abweichung = fondsEnde(ergebnis.wert, eingaben) - FONDS_START;
    assert.ok(Math.abs(abweichung) < 1, `${name}: fondsEnde(s*) weicht ${abweichung} Mio ab`);
  }
});

test("T01-9 fondsStart ist der Stand Beginn 2026 (FR-013, NFR-002)", () => {
  const { jahre, kennzahlen } = MODELL.simuliere({});

  assert.ok(Math.abs(kennzahlen.fondsStart - FONDS_START) <= 1,
    `fondsStart = ${kennzahlen.fondsStart}, erwartet 60'359 ± 1 Mio`);
  assert.ok(Math.abs((jahre[0].fonds - jahre[0].saldo) - FONDS_START) <= 1,
    "jahre[0].fonds − jahre[0].saldo ergibt den Anfangsbestand");
  assert.ok(Math.abs(jahre[0].fonds - 60120) <= 1,
    `jahre[0].fonds (Ende 2026 simuliert) = ${jahre[0].fonds}, erwartet 60'120 ± 1 Mio`);
  assert.notEqual(kennzahlen.fondsStart, jahre[0].fonds,
    "fondsStart darf nicht der simulierte Ende-2026-Stand sein (Erratum)");
});

test("T01-10 Fehlende Schlüssel fallen auf Defaults (NFR-003, FR-016)", () => {
  assert.deepEqual(MODELL.simuliere({}), MODELL.simuliere(MODELL.standard));

  const teil = MODELL.simuliere({ rendite: 0 });
  assert.equal(teil.jahre.every(j => j.ertraege === 0), true, "nur rendite überschrieben");
  const standard = MODELL.simuliere({});
  assert.equal(teil.jahre[0].ausgaben, standard.jahre[0].ausgaben);
  assert.equal(teil.jahre[0].beitraege, standard.jahre[0].beitraege);

  const pruefeEndlich = (wert, pfad) => {
    if (typeof wert === "number") {
      assert.ok(Number.isFinite(wert), `${pfad} ist kein endlicher Wert: ${wert}`);
    } else if (wert && typeof wert === "object") {
      for (const [k, v] of Object.entries(wert)) pruefeEndlich(v, `${pfad}.${k}`);
    }
  };
  pruefeEndlich(teil, "simuliere({rendite: 0})");
});

test("T01-11 Kein Klampfen im Kern (NFR-003, FR-011)", () => {
  const standard = MODELL.simuliere({}).jahre[0].beitraege;
  const hoch = MODELL.simuliere({ beitragssatz: 0.5 }).jahre[0].beitraege;
  const verhaeltnis = hoch / standard;

  assert.ok(Math.abs(verhaeltnis - 0.5 / 0.087) < 1e-12,
    `beitragssatz 0,5 wirkt ungeklammert: Verhältnis ${verhaeltnis}, erwartet ${0.5 / 0.087}`);
});

test("T01-12 Kennzahlen-Feldset, Karten-Orakel und Fonds-Rekursion (FR-009, FR-015, FR-020)", () => {
  const { jahre, kennzahlen } = MODELL.simuliere({});

  assert.deepEqual(Object.keys(kennzahlen).sort(),
    ["erschöpfungsJahr", "fondsEnde", "fondsMinimum", "fondsStart", "saldoEnde", "satzEnde"],
    "genau sechs Kennzahlen, keine Durchschnittssemantik");

  for (let i = 1; i < jahre.length; i++) {
    assert.equal(jahre[i].fonds, jahre[i - 1].fonds + jahre[i].saldo,
      `${jahre[i].jahr}: Fonds = Vorjahr + Saldo`);
  }

  assert.equal(kennzahlen.erschöpfungsJahr, 2040);
  assert.ok(jahr(jahre, 2039).fonds >= 0, "2039 noch nicht unter null");
  assert.ok(jahr(jahre, 2040).fonds < 0, "2040 erstmals unter null");

  // Karten-Orakel (design.md §3.4, Messung 29.11.2026): Satz ±0,1 %-Punkte, Saldo/Fonds ±0,1 Mio.
  assert.ok(Math.abs(kennzahlen.satzEnde * 100 - 13.52367442) <= 0.1,
    `kartenSatzEnde = ${kennzahlen.satzEnde * 100} %, Orakel 13,5237 %-Punkte`);
  assert.ok(Math.abs(kennzahlen.saldoEnde - (-49839.6)) <= 0.1,
    `kartenSaldoEnde = ${kennzahlen.saldoEnde}, Orakel −49'839,6 Mio`);
  assert.ok(Math.abs(kennzahlen.fondsEnde - (-703299.8)) <= 0.1,
    `kartenFondsEnde = ${kennzahlen.fondsEnde}, Orakel −703'299,8 Mio`);
});

/* T03-1 prüft die Verkabelung der zehn Schalen-Regler: jeder Hebelwert muss im
   Kern ankommen und das Ergebnis bewegen. Die Schale selbst bleibt manuell
   (M03-1…M03-3, design.md §5). */
const HEBEL = [
  ["beitragssatz", 0.094],
  ["mwstPunkte", 1.5],
  ["bundesanteil", 0.25],
  ["rendite", 0.04],
  ["migration", 150000],
  ["lebenserwartungPlus", 5],
  ["rentenalter", 70],
  ["lohnwachstum", 0.025],
  ["preisindex", 0.02],
  ["geburten", 100000]
];

const nurHebel = (key, wert) =>
  MODELL.simuliere(Object.assign({}, MODELL.standard, { [key]: wert }));

/* Felder, die sich zwischen zwei Läufen in irgendeinem Jahr unterscheiden. */
const geaenderteFelder = (links, rechts) => {
  const felder = new Set();
  links.jahre.forEach((j, i) => {
    for (const feld of Object.keys(j)) {
      if (j[feld] !== rechts.jahre[i][feld]) felder.add(feld);
    }
  });
  return felder;
};

test("T03-1 Hebel-Wirksamkeit und Orthogonalität der zehn Regler (FR-016, FR-017, NFR-003)", () => {
  const basis = MODELL.simuliere({});

  // (a) Jeder Hebel allein bewegt mindestens ein Jahresfeld: der Schlüssel ist
  // im Kern verdrahtet und wird nicht still ignoriert.
  for (const [key, wert] of HEBEL) {
    const geaendert = geaenderteFelder(basis, nurHebel(key, wert));
    assert.ok(geaendert.size > 0,
      `${key} = ${wert} ändert kein Jahresfeld — Hebel nicht verdrahtet?`);
  }

  // (b) Teuerung wirkt nur über den Rentenindex (FR-017): renteJahr ab 2027,
  // die Lohnmasse bleibt unberührt.
  const teuerung = nurHebel("preisindex", 0.02);
  assert.equal(jahr(teuerung.jahre, 2026).renteJahr, jahr(basis.jahre, 2026).renteJahr,
    "Teuerung wirkt auf die Rente erst ab 2027");
  assert.notEqual(jahr(teuerung.jahre, 2027).renteJahr, jahr(basis.jahre, 2027).renteJahr,
    "Teuerung muss den Rentenindex ab 2027 bewegen");
  for (let i = 0; i < basis.jahre.length; i++) {
    assert.equal(teuerung.jahre[i].lohnmasse, basis.jahre[i].lohnmasse,
      `${basis.jahre[i].jahr}: Teuerung darf die Lohnmasse nicht bewegen`);
  }

  // (c) Geburten wirken allein auf die Bevölkerungsfortschreibung (FR-017): die
  // 2026 Geborenen erreichen 2042 das Erwerbsalter, früher ändert sich nichts;
  // der Rentenindex bleibt unberührt.
  const geburten = nurHebel("geburten", 100000);
  const bis2041 = basis.jahre.slice(0, 16); // 2026–2041
  const geburtenBis2041 = geburten.jahre.slice(0, 16);
  assert.equal(geaenderteFelder({ jahre: bis2041 }, { jahre: geburtenBis2041 }).size, 0,
    "Geburten wirken nicht vor dem Erwerbsalter (2026–2041)");
  assert.ok(geaenderteFelder(basis, geburten).has("erwerbstaetige"),
    "Geburten müssen die Erwerbstätigen ab 2042 bewegen");
  assert.ok(geaenderteFelder(basis, geburten).has("bevoelkerung2064"),
    "Geburten müssen die Bevölkerung 20–64 ab 2042 bewegen");
  for (let i = 0; i < basis.jahre.length; i++) {
    assert.equal(geburten.jahre[i].renteJahr, basis.jahre[i].renteJahr,
      `${basis.jahre[i].jahr}: Geburten dürfen den Rentenindex nicht bewegen`);
  }
});

/* T04-1 und T04-2: Szenariotabelle wörtlich gegen FR-018 (Naht «Kern», unit)
   und die Szenario-Kennzahlen als Ausgabe-Orakel aus design.md §5. */
const SZENARIO_ORAKEL = {
  bsvBasis: { erschöpfungsJahr: 2040, satzEnde: 13.5, ausgleich: 10.762, fondsEnde: -703299.8 },
  reformpaket: { erschöpfungsJahr: 2059, satzEnde: 12.9, ausgleich: 9.850, fondsEnde: -200155.9 },
  alterung: { erschöpfungsJahr: 2038, satzEnde: 15.2, ausgleich: 11.559, fondsEnde: -888760.9 }
};

test("T04-1 SZENARIEN wörtlich gegen FR-018 (FR-018)", () => {
  const szenarien = MODELL.szenarien;

  assert.equal(Array.isArray(szenarien), true, "szenarien ist die benannte Kerntabelle");
  assert.deepEqual(szenarien.map(s => s.id), ["bsvBasis", "reformpaket", "alterung"],
    "genau drei Szenarien, keine weiteren");
  for (const sz of szenarien) {
    assert.deepEqual(Object.keys(sz).sort(), ["id", "params", "titel"],
      `${sz.id}: Struktur ist id, titel, params — Erklärtexte bleiben in der Schale`);
    assert.equal(typeof sz.titel, "string");
  }

  // «BSV-Basis»: leere Überschreibung = Defaults (FR-018).
  const basis = szenarien.find(s => s.id === "bsvBasis");
  assert.equal(basis.titel, "BSV-Basis");
  assert.deepEqual(basis.params, {}, "Basis bringt keine eigenen Werte mit");
  assert.deepEqual(MODELL.simuliere(basis.params), MODELL.simuliere({}),
    "Basis-Lauf ist der Default-Lauf");

  // «Reformpaket»: genau die drei FR-018-Hebel, alle übrigen auf Defaults.
  const reform = szenarien.find(s => s.id === "reformpaket");
  assert.equal(reform.titel, "Reformpaket");
  assert.deepEqual(reform.params, { mwstPunkte: 1.5, beitragssatz: 0.094, rendite: 0.040 });

  // «Alterung verschärft»: genau zwei Hebel.
  const alterung = szenarien.find(s => s.id === "alterung");
  assert.equal(alterung.titel, "Alterung verschärft");
  assert.deepEqual(alterung.params, { lebenserwartungPlus: 5, migration: 37500 });

  // Bewusst kein Szenario «Beitragssatz eingefroren»; Lohnwachstum ist keines (OQ-002).
  for (const sz of szenarien) {
    assert.equal("lohnwachstum" in sz.params, false, `${sz.id}: Lohnwachstum ist kein Szenario`);
  }
});

test("T04-2 Szenario-Orakel: vier Kennzahlen je Szenario (FR-018, FR-013, FR-015)", () => {
  for (const sz of MODELL.szenarien) {
    const orakel = SZENARIO_ORAKEL[sz.id];
    const { kennzahlen } = MODELL.simuliere(sz.params);
    const ausgleich = MODELL.ausgleichssatz(sz.params);

    assert.equal(kennzahlen.erschöpfungsJahr, orakel.erschöpfungsJahr,
      `${sz.id}: Erschöpfungsjahr`);
    assert.ok(Math.abs(kennzahlen.satzEnde * 100 - orakel.satzEnde) <= 0.05,
      `${sz.id}: nötiger Satz 2065 = ${kennzahlen.satzEnde * 100} %, Orakel ${orakel.satzEnde} %`);
    assert.equal(ausgleich.grenze, null, `${sz.id}: Ausgleichssatz ist eine Wurzel`);
    assert.ok(Math.abs(ausgleich.wert * 100 - orakel.ausgleich) <= 0.01,
      `${sz.id}: Ausgleichssatz = ${ausgleich.wert * 100} %, Orakel ${orakel.ausgleich} %`);
    assert.ok(Math.abs(kennzahlen.fondsEnde - orakel.fondsEnde) <= 0.1,
      `${sz.id}: Fonds Ende 2065 = ${kennzahlen.fondsEnde}, Orakel ${orakel.fondsEnde} Mio`);
  }
});

/* T04-3: Die Schale ist nicht DOM-frei ladbar (design.md §5 verbietet
   Browser-Automatisierung); die Naht ist deshalb der Schalentext — dieselbe
   Textprüfung, mit der artefakt.test.js das Artefakt prüft. Fällt, sobald ein
   zehnter Regler dazukommt oder ein Hebel umbenannt wird. */
test("T04-3 Schalen-Regler decken genau die Kern-Standardschlüssel (FR-016, NFR-002)", () => {
  const quelle = require("node:fs").readFileSync(
    require("node:path").resolve(__dirname, "../src/anwendung.js"), "utf8");
  const start = quelle.indexOf("const REGLER = [");
  const block = quelle.slice(start, quelle.indexOf("\n  ];", start));
  assert.ok(start > 0 && block.length > 0, "REGLER-Tabelle in der Schale gefunden");

  const schalenKeys = [...block.matchAll(/key:\s*"([^"]+)"/g)].map(m => m[1]);
  assert.deepEqual(schalenKeys.sort(), Object.keys(MODELL.standard).sort(),
    "Schalen-Regler und Kern-Standardobjekt tragen dieselben zehn Schlüssel");
});

/* T05-1: Szenario-Erklärtexte bleiben in der Schale (design.md §3.3), ihre
   Schlüssel sind aber die Kern-Ids. Diese Textprüfung fängt Drift, wenn ein
   Szenario im Kern umbenannt oder ergänzt wird — dieselbe Naht-Mechanik wie
   T04-3. */
test("T05-1 Szenario-Texte der Schale decken genau die Kern-Szenarien (FR-018)", () => {
  const quelle = require("node:fs").readFileSync(
    require("node:path").resolve(__dirname, "../src/anwendung.js"), "utf8");
  const start = quelle.indexOf("const SZENARIO_TEXTE = {");
  const block = quelle.slice(start, quelle.indexOf("\n  };", start));
  assert.ok(start > 0 && block.length > 0, "SZENARIO_TEXTE in der Schale gefunden");

  const schalenKeys = [...block.matchAll(/^\s{4}([A-Za-z0-9_]+):\s*"/gm)].map(m => m[1]);
  assert.deepEqual(schalenKeys.sort(), MODELL.szenarien.map(s => s.id).sort(),
    "jede Kern-Szenario-Id hat genau einen Erklärtext in der Schale");
});

/* T-R1…T-R4: der Rentenalter-Regler. Die Startbevölkerung wird nur aus
   MODELL.kalibrierung abgeleitet (gleiche Kohortenaufteilung wie
   bevoelkerungStart im Kern), nie als Zahlenreihe abgetippt. */
const START_POP = (() => {
  const KAL = MODELL.kalibrierung;
  const pop = new Array(KAL.maxAlter + 1).fill(0);
  KAL.bevoelkerung5J.forEach((tausend, i) => {
    const start = i * 5;
    const anzahl = Math.min(5, KAL.maxAlter + 1 - start);
    for (let k = 0; k < anzahl; k++) pop[start + k] = (tausend * 1000) / anzahl;
  });
  return pop;
})();

const bandSumme = (pop, von, bis) => {
  let s = 0;
  for (let x = von; x <= bis; x++) s += pop[x];
  return s;
};

test("T-R1 Default-Äquivalenz: rentenalter 65 ist der Default (NFR-003)", () => {
  assert.deepEqual(MODELL.simuliere({}), MODELL.simuliere({ rentenalter: 65 }),
    "simuliere({}) und simuliere({rentenalter: 65}) müssen identisch sein");
});

test("T-R2 Richtung: Ausgaben fallen, Erwerbstätige steigen mit dem Rentenalter (FR-004, FR-006)", () => {
  const werte = [];
  for (let rentenalter = 62; rentenalter <= 70; rentenalter++) {
    werte.push(jahr(MODELL.simuliere({ rentenalter }).jahre, 2026));
  }

  for (let i = 1; i < werte.length; i++) {
    const alt = 61 + i;
    const neu = 62 + i;
    assert.ok(werte[i].ausgaben < werte[i - 1].ausgaben,
      `${alt}→${neu}: Ausgaben müssen streng fallen (${werte[i - 1].ausgaben} → ${werte[i].ausgaben})`);
    assert.ok(werte[i].erwerbstaetige > werte[i - 1].erwerbstaetige,
      `${alt}→${neu}: Erwerbstätige müssen streng steigen (${werte[i - 1].erwerbstaetige} → ${werte[i].erwerbstaetige})`);
  }

  assert.deepEqual(werte[3], jahr(MODELL.simuliere({}).jahre, 2026),
    "Default 65 liegt auf derselben Kurve");
});

test("T-R3 Bezügerbasis und konstante Ausgaben je Rentner (FR-006)", () => {
  const KAL = MODELL.kalibrierung;
  for (const rentenalter of [62, 70]) {
    const j = jahr(MODELL.simuliere({ rentenalter }).jahre, 2026);
    const erwartet = bandSumme(START_POP, rentenalter, KAL.maxAlter);
    assert.equal(j.bevoelkerung65plus, erwartet,
      `Rentenalter ${rentenalter}: Bezüger 2026 = Summe der Startbevölkerung ab ${rentenalter}`);

    // Kalibrierkonstanz: 30'700 CHF je Rentner bleiben bei jedem Rentenalter
    // unverändert (keine Reskalierung mit 65/rentenalter), 13/12 ab 2026.
    assert.equal(j.ausgaben, erwartet * KAL.renteStart * (13 / 12) / 1e6,
      `Rentenalter ${rentenalter}: Ausgaben 2026 = Bezüger × ${KAL.renteStart} CHF × 13/12`);
  }
});

test("T-R4 Arbeitende teilen sich die Bande am Rentenalter (FR-004)", () => {
  const KAL = MODELL.kalibrierung;
  const rentenalter = 67;
  const j = jahr(MODELL.simuliere({ rentenalter }).jahre, 2026);
  const erwartet = bandSumme(START_POP, 15, rentenalter - 1) * KAL.erwerbsquote1564
    + bandSumme(START_POP, rentenalter, KAL.maxAlter) * KAL.erwerbsquote65plus;

  assert.equal(j.erwerbstaetige, erwartet,
    `Rentenalter ${rentenalter}: Arbeitende 2026 = (15–66) × 0,87 + (67–95) × 0,13`);
});
