
/* ============================================================================
   MODELL — reines, liftbares Modul. Kein DOM, kein document, kein Event.
   Schnittstelle: AHV_MODELL.standard (Parameter),
   AHV_MODELL.szenarien (geführte Szenarien),
   AHV_MODELL.simuliere(parameter) -> { jahre, kennzahlen },
   AHV_MODELL.ausgleichssatz(parameter) -> { wert, grenze, grenzeWert }.
   1:1-Umzug aus prototype-ahv-finanzierung.html (erster <script>-Block),
   gleiche Zahlen und Operationsreihenfolge. Die vier Umzug-Deltas:
   Node-Exportwächter am Dateiende, Szenariotabelle SZENARIEN als benanntes
   Objekt (Ticket 04), fondsStart-Kommentarfix und lohnStart-Begründung.
   ============================================================================ */
const AHV_MODELL = (() => {
  "use strict";

  /* ---- Kalibrierung, Startjahr 2026. Jede Zahl ist benannt und begründet. ---- */
  const KAL = {
    startJahr: 2026,          // Simulationsbeginn und erste 13.-Rente-Auszahlung (FR-001, FR-007)
    endJahr: 2065,            // Horizontende: 40 Jahresschritte 2026–2065 (FR-001)
    maxAlter: 95,             // oberste Kohorte «95+» der BFS-Bevölkerung (FR-002)

    fondsStart: 60359,        // CHF Mio, Ausgleichsfonds der AHV, Stand Beginn 2026 (= Ende 2025); amtliche Reihe 2025 = 60,36 Mrd. Ende 2026 wird simuliert (60'120 Mio), nicht als Startwert verwendet.
    lohnStart: 86500,         // CHF Bruttolohn je Erwerbstätigen und Jahr; gerundeter Kalibrierwert auf Lohnniveau 2026, keine Quelle hinterlegt (NFR-002).
    renteStart: 30700,        // Ausgaben je Rentner (Bevölkerung ab Rentenalter), kalibriert für Rentenalter 65; HE und Verwaltung enthalten (Kalibrierwert, keine echte Ø-Rente). Basissatz ohne 13. Rente; der Faktor 13/12 schlägt ab 2026 auf.
    mwstMioProPunkt: 4842,    // CHF Mio MWST-Ertrag je Prozentpunkt, Basis 2026
    mwstWachstum: 0.025,      // MWST-Ertrag wächst nominal 2.5 %/Jahr, entkoppelt von der Teuerung (Kalibrierwert)
    dreizehnteAbJahr: 2026,   // 13. AHV-Rente

    // Ständige Wohnbevölkerung 2024, 5-Jahres-Bänder in Tausend, BFS gerundet.
    // Index i entspricht dem Bandstart 5*i; letztes Band ist 95+.
    bevoelkerung5J: [
      445, 470, 455,          // 0–14
      475, 515, 610, 650, 660, 640, 610, 590, 575, 540, // 15–64
      440, 380, 345, 305, 190, 70, 30                    // 65+
    ],

    // Sterberate je Altersjahr, Bandstart -> Rate, linear interpoliert.
    // Ergibt eine Lebenserwartung von rund 83 Jahren im Startjahr.
    sterblichkeit: [
      [0, 0.0035], [1, 0.00012], [15, 0.0005], [30, 0.0011],
      [50, 0.0045], [65, 0.013], [75, 0.035], [85, 0.13], [95, 0.32]
    ],

    // Verteilung der Nettowanderung auf Altersbänder (Start, Ende, Anteil).
    migrationForm: [
      [0, 19, 0.15], [20, 39, 0.55], [40, 64, 0.28], [65, 95, 0.02]
    ],

    erwerbsquote1564: 0.87,   // Erwerbstätige je Einwohner 15 bis Rentenalter−1, über BFS-Quote: Grenzgänger und Selbständige fehlen im Kohortenmodell
    erwerbsquote65plus: 0.13, // Erwerbstätige je Einwohner ab Rentenalter; Kalibrierwert, keine amtliche Quelle hinterlegt (NFR-002)

    rentenindexPreis: 0.5,    // gemischter Rentenindex: 50 % Teuerung
    rentenindexLohn: 0.5      //                         50 % Lohn
  };

  /* ---- Eingefrorene BSV-Vergleichswerte. Reine Anzeige, kein Modellinput. ---- */
  const BSV_REF = {
    quelle: "BSV Finanzperspektiven AHV, Nominalszenario (laufende Preise), Stand 2.7.2026",
    punkte: {
      2026: { ausgaben: 58478, einnahmen: 57174, fonds: 60378 },
      2030: { ausgaben: 66173, einnahmen: 63423, fonds: 56580 },
      2035: { ausgaben: 78117, einnahmen: 72803, fonds: 40034 },
      2040: { ausgaben: 85700, einnahmen: 82000, fonds: 20000 }
    }
  };

  /* ---- Amtliche Jahresreihe der AHV. Reine Anzeige, kein Modellinput.
     BFS/BSV T 13.04.01.01 «Finanzen der AHV 1948–2025», Stützjahre, CHF Mrd nominal.
     fonds = Kapitalkonto, ab 2011 inkl. IV-Darlehen (~10.3 Mrd) — dieselbe
     Definition wie die Modell-Referenz 2026 (60.4 Mrd). ---- */
  const HISTORIE = {
    quelle: "BFS/BSV T 13.04.01.01",
    reihe: [
      { jahr: 1948, einnahmen: 0.58, ausgaben: 0.13, fonds: 0.46 },
      { jahr: 1955, einnahmen: 0.85, ausgaben: 0.38, fonds: 3.80 },
      { jahr: 1960, einnahmen: 1.12, ausgaben: 0.73, fonds: 5.61 },
      { jahr: 1965, einnahmen: 1.93, ausgaben: 1.68, fonds: 7.22 },
      { jahr: 1970, einnahmen: 3.43, ausgaben: 3.00, fonds: 8.55 },
      { jahr: 1975, einnahmen: 8.44, ausgaben: 8.61, fonds: 11.00 },
      { jahr: 1980, einnahmen: 10.90, ausgaben: 10.73, fonds: 9.69 },
      { jahr: 1985, einnahmen: 14.75, ausgaben: 14.46, fonds: 12.25 },
      { jahr: 1990, einnahmen: 20.36, ausgaben: 18.33, fonds: 18.16 },
      { jahr: 1995, einnahmen: 24.51, ausgaben: 24.50, fonds: 23.84 },
      { jahr: 2000, einnahmen: 28.79, ausgaben: 27.72, fonds: 22.72 },
      { jahr: 2005, einnahmen: 33.71, ausgaben: 31.33, fonds: 29.39 },
      { jahr: 2010, einnahmen: 38.50, ausgaben: 36.60, fonds: 44.16 },
      { jahr: 2015, einnahmen: 41.18, ausgaben: 41.74, fonds: 44.23 },
      { jahr: 2020, einnahmen: 47.92, ausgaben: 45.98, fonds: 47.16 },
      { jahr: 2024, einnahmen: 56.49, ausgaben: 50.94, fonds: 55.44 },
      { jahr: 2025, einnahmen: 57.78, ausgaben: 53.34, fonds: 60.36 }
    ],
    /* Kurzlabel steht an der Linie, text ist der Tooltip. */
    meilensteine: [
      { jahr: 1948, label: "1948 AHV-Start", text: "AHV-Start 1948: erste Renten 40–125 Fr./Monat" },
      { jahr: 1979, label: "1979 Mischindex", text: "9. Revision 1979: Mischindex aus Preis und Lohn" },
      { jahr: 1999, label: "1999 Demografie%", text: "1999: Demografieprozent fliesst an die AHV" },
      { jahr: 2007, label: "2007 Golderlös", text: "2007: SNB-Golderlös +7.0 Mrd" },
      { jahr: 2011, label: "2011 Trennung", text: "2011: Fonds-Trennung AHV/IV/EO" },
      { jahr: 2020, label: "2020 STAF", text: "2020: STAF, +2 Mrd./Jahr vom Bund" },
      { jahr: 2024, label: "2024 AHV 21", text: "2024: AHV 21, MWST +0.4 Punkte" },
      { jahr: 2026, label: "2026 13. Rente", text: "2026: erste Auszahlung 13. Rente (Dez.)" }
    ]
  };

  /* ---- Die zehn Stellschrauben. Alles andere ist Kalibrierung. ---- */
  const STANDARD = {
    beitragssatz: 0.087,        // Lohnbeitrag AN+AG zusammen
    mwstPunkte: 1.0,            // Prozentpunkte MWST-Anteil
    bundesanteil: 0.202,        // gesetzlicher Bundesanteil an den Ausgaben
    rendite: 0.025,             // Gesamtanlageertrag des Fonds inkl. Kursgewinne, BSV-Mittel 2026–2040 ≈ 2.3 %
    migration: 75000,           // Nettowanderung Personen p.a.
    lohnwachstum: 0.018,        // nominales Lohnwachstum p.a.
    preisindex: 0.010,          // Teuerung p.a.
    lebenserwartungPlus: 3,     // zusätzliche Jahre Lebenserwartung bis 2065
    rentenalter: 65,            // Default = heutiges Rentenalter; Regler 62–70 (Tabelle 1)
    geburten: 82000             // Geburten p.a.
  };

  /* ---- Geführte Szenarien (FR-018): Überschreibungen über STANDARD.
     Die Erklärtexte sind Anzeige und bleiben Eigentum der Schale. ---- */
  const SZENARIEN = [
    { id: "bsvBasis", titel: "BSV-Basis", params: {} },
    {
      id: "reformpaket", titel: "Reformpaket",
      params: { mwstPunkte: 1.5, beitragssatz: 0.094, rendite: 0.040 }
    },
    {
      id: "alterung", titel: "Alterung verschärft",
      params: { lebenserwartungPlus: 5, migration: 37500 }
    }
  ];

  /* ---- Abgeleitete Tabellen, einmal beim Laden. ---- */
  const STERBERATE = (() => {
    const q = new Array(KAL.maxAlter + 1).fill(0);
    for (let x = 0; x <= KAL.maxAlter; x++) {
      let rate = 0;
      for (const [ab, r] of KAL.sterblichkeit) { if (x >= ab) rate = r; }
      q[x] = rate;
    }
    return q;
  })();

  const MIGRATIONS_GEWICHTE = (() => {
    const w = new Array(KAL.maxAlter + 1).fill(0);
    for (const [von, bis, anteil] of KAL.migrationForm) {
      const anzahl = bis - von + 1;
      for (let a = von; a <= bis; a++) w[a] = anteil / anzahl;
    }
    return w;
  })();

  function bevoelkerungStart() {
    const pop = new Array(KAL.maxAlter + 1).fill(0);
    KAL.bevoelkerung5J.forEach((tausend, i) => {
      const start = i * 5;
      const anzahl = Math.min(5, KAL.maxAlter + 1 - start);
      for (let k = 0; k < anzahl; k++) pop[start + k] = (tausend * 1000) / anzahl;
    });
    return pop;
  }

  function sterberate(alter) {
    const a = Math.max(0, Math.min(KAL.maxAlter, alter));
    const i = Math.floor(a);
    const j = Math.min(KAL.maxAlter, i + 1);
    return STERBERATE[i] + (STERBERATE[j] - STERBERATE[i]) * (a - i);
  }

  function summe(pop, von, bis) {
    let s = 0;
    for (let x = von; x <= bis; x++) s += pop[x];
    return s;
  }

  function erwerbstaetige(pop, rentenalter) {
    return summe(pop, 15, rentenalter - 1) * KAL.erwerbsquote1564
      + summe(pop, rentenalter, KAL.maxAlter) * KAL.erwerbsquote65plus;
  }

  /* Ein demografischer Jahresschritt: altern, sterben, gebären, zuwandern. */
  function naechstesJahr(pop, p, jahr) {
    const verschiebung = p.lebenserwartungPlus
      * (jahr - KAL.startJahr) / (KAL.endJahr - KAL.startJahr);
    const neu = new Array(KAL.maxAlter + 1).fill(0);
    for (let x = 0; x <= KAL.maxAlter; x++) {
      const ueberlebt = pop[x] * (1 - sterberate(x - verschiebung));
      neu[Math.min(x + 1, KAL.maxAlter)] += ueberlebt;
    }
    neu[0] += p.geburten;
    for (let x = 0; x <= KAL.maxAlter; x++) neu[x] += p.migration * MIGRATIONS_GEWICHTE[x];
    return neu;
  }

  function kennzahlenBilden(jahre) {
    const erschöpft = jahre.find(j => j.fonds < 0);
    const letztes = jahre[jahre.length - 1];
    return {
      erschöpfungsJahr: erschöpft ? erschöpft.jahr : null,
      fondsStart: jahre[0].fonds - jahre[0].saldo,
      fondsEnde: letztes.fonds,
      fondsMinimum: Math.min(...jahre.map(j => j.fonds)),
      satzEnde: letztes.noetigerSatz,
      saldoEnde: letztes.saldo
    };
  }

  /* Jahresrechnung, alles in CHF Mio gerechnet. */
  function simuliere(eingaben) {
    const p = Object.assign({}, STANDARD, eingaben);
    let pop = bevoelkerungStart();
    let lohn = KAL.lohnStart;
    let rente = KAL.renteStart;
    let mwstFaktor = 1;
    let fonds = KAL.fondsStart;
    const jahre = [];

    for (let jahr = KAL.startJahr; jahr <= KAL.endJahr; jahr++) {
      const dreizehnter = jahr >= KAL.dreizehnteAbJahr ? 13 / 12 : 1;

      const erwerb = erwerbstaetige(pop, p.rentenalter);
      const lohnmasse = erwerb * lohn / 1e6;
      const bezueger = summe(pop, p.rentenalter, KAL.maxAlter);
      const ausgaben = bezueger * rente * dreizehnter / 1e6;

      const beitraege = p.beitragssatz * lohnmasse;
      const mwst = p.mwstPunkte * KAL.mwstMioProPunkt * mwstFaktor;
      const bund = p.bundesanteil * ausgaben;
      const ertraege = Math.max(0, fonds) * p.rendite;

      const einnahmen = beitraege + mwst + bund + ertraege;
      const saldo = einnahmen - ausgaben;
      const noetigerSatz = (ausgaben - mwst - bund - ertraege) / lohnmasse;
      const stand = fonds + saldo;

      jahre.push({
        jahr: jahr,
        bevoelkerung65plus: bezueger, // Bevölkerung ab Rentenalter (Feldname aus Prototyp-Parität beibehalten)
        bevoelkerung2064: summe(pop, 20, 64),
        erwerbstaetige: erwerb,
        lohnmasse: lohnmasse,
        renteJahr: rente * dreizehnter,
        ausgaben: ausgaben,
        beitraege: beitraege,
        mwst: mwst,
        bund: bund,
        ertraege: ertraege,
        einnahmen: einnahmen,
        saldo: saldo,
        fonds: stand,
        noetigerSatz: noetigerSatz
      });

      fonds = stand;
      pop = naechstesJahr(pop, p, jahr);
      lohn *= 1 + p.lohnwachstum;
      rente *= 1 + KAL.rentenindexPreis * p.preisindex + KAL.rentenindexLohn * p.lohnwachstum;
      mwstFaktor *= 1 + KAL.mwstWachstum;
    }

    return { jahre: jahre, kennzahlen: kennzahlenBilden(jahre), parameter: p };
  }

  /* Ausgleichssatz: der konstante Lohnbeitragssatz AN+AG, bei dem der Fonds
     Ende 2065 genau wieder dem Anfangsbestand entspricht. Bisektion über die
     bestehende Simulation; der Endfonds steigt monoton mit dem Satz. */
  function ausgleichssatz(eingaben) {
    const p = Object.assign({}, STANDARD, eingaben);
    const UNTEN = 0;
    const OBEN = 0.30;
    const abweichung = s => simuliere(Object.assign({}, p, { beitragssatz: s }))
      .kennzahlen.fondsEnde - KAL.fondsStart;

    if (abweichung(UNTEN) >= 0) return { wert: null, grenze: "<", grenzeWert: UNTEN };
    if (abweichung(OBEN) <= 0) return { wert: null, grenze: ">", grenzeWert: OBEN };

    let unten = UNTEN;
    let oben = OBEN;
    for (let i = 0; i < 60 && oben - unten > 1e-9; i++) {
      const mitte = (unten + oben) / 2;
      if (abweichung(mitte) < 0) unten = mitte; else oben = mitte;
    }
    return { wert: (unten + oben) / 2, grenze: null, grenzeWert: null };
  }

  return {
    kalibrierung: KAL,
    standard: STANDARD,
    szenarien: SZENARIEN,
    bsvReferenz: BSV_REF,
    historie: HISTORIE,
    simuliere: simuliere,
    ausgleichssatz: ausgleichssatz
  };
})();

/* Node-Exportwächter (Umzug-Delta): im Browser bleibt AHV_MODELL als globales
   lexikalisches Binding klassischer Skripte für die Schale sichtbar; in Node
   gibt der Wächter den Kern an require() weiter. */
if (typeof module !== "undefined" && module.exports) {
  module.exports = AHV_MODELL;
}
