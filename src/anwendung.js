/* ============================================================================
   SCHALE — dünne Hülle, kennt den Kern nur über AHV_MODELL. Im Artefakt gilt
   die Skript-Reihenfolge Kern vor Schale (globales lexikalisches Binding).
   Stand Ticket 06: Kennzahlen, die sechs Verlaufsdiagramme der Projektion
   (Inline-SVG, BSV-Marker, Erschöpfungslinie, Fussnote), der Umschalter
   Historie/Projektion mit der amtlichen Reihe 1948–2025 samt Meilensteinen,
   die zehn Regler mit Live-Neuberechnung, die drei geführten Szenarien
   (FR-018) und die Jahrestabelle (FR-021). Die Seitenvorlage trägt Karten,
   Legenden, Szenario-Bühne, Tabellenkopf, Formelblock und den Reset-Knopf;
   diese Schale baut Reglerfelder, Szenario-Tabs und Tabellenzeilen, füllt die
   SVG-Flächen und den Quellentext der Fussnote.
   Reglerbereiche (FR-016, Tabelle 1) setzt allein die Schale durch: die
   input-Elemente begrenzen den Wert, der Kern klampft nicht (NFR-003).
   ============================================================================ */
(() => {
  "use strict";

  const MODUL = AHV_MODELL;
  const fmt0 = new Intl.NumberFormat("de-CH", { maximumFractionDigits: 0 });
  const fmt1 = new Intl.NumberFormat("de-CH", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  const mrd = v => (v / 1000);
  const satz = v => v * 100;

  const parameter = Object.assign({}, MODUL.standard);
  let aktivesSzenario = MODUL.szenarien[0].id;
  let ergebnis;
  let ausgleich;
  let modus = "projektion";

  /* ---------------- Kennzahlen ---------------- */
  function kennzahl(titel, wert, zusatz, klasse) {
    return '<div class="kennzahl"><div class="titel">' + titel + '</div>' +
      '<div class="wert' + (klasse || "") + '">' + wert + '</div>' +
      '<div class="zusatz">' + zusatz + '</div></div>';
  }

  function kennzahlenZeichnen() {
    const k = ergebnis.kennzahlen;
    const box = document.getElementById("kennzahlen");
    const erschöpfung = k.erschöpfungsJahr
      ? String(k.erschöpfungsJahr)
      : "nicht bis 2065";
    const fondsKlasse = k.fondsEnde < 0 ? " schulden" : "";
    const fondsWert = k.fondsEnde < 0
      ? "Schulden " + fmt1.format(mrd(-k.fondsEnde)) + " Mrd."
      : fmt1.format(mrd(k.fondsEnde)) + " Mrd.";
    const ausgleichWert = ausgleich.wert === null
      ? ausgleich.grenze + " " + fmt1.format(satz(ausgleich.grenzeWert)) + " %"
      : fmt1.format(satz(ausgleich.wert)) + " %";

    box.innerHTML =
      kennzahl("Fonds erschöpft", erschöpfung, k.erschöpfungsJahr ? "erstmals unter null" : "bleibt im Plus") +
      kennzahl("Nötiger Satz 2065", fmt1.format(satz(k.satzEnde)) + " %", "gewählt: " + fmt1.format(satz(parameter.beitragssatz)) + " %") +
      kennzahl("Ausgleichssatz", ausgleichWert, "konstanter Satz 2026–2065, Fonds Ende 2065 = Start") +
      kennzahl("Fonds Ende 2065", fondsWert, "Saldo 2065: " + fmt1.format(mrd(k.saldoEnde)) + " Mrd.", fondsKlasse);
  }

  /* ---------------- Fussnote ----------------
     Quellentext allein aus dem Kern (FR-023): kein zweiter String in der Schale,
     damit Re-Ankern in bsvReferenz.quelle die Anzeige mitzieht (design.md:
     «Anzeige und Validierung können nicht auseinanderlaufen»). Der 2040-Hinweis
     bleibt Erklärtext und damit Eigentum der Seitenvorlage. */
  document.getElementById("bsvQuelle").textContent = MODUL.bsvReferenz.quelle;

  /* ---------------- Charts (Inline-SVG, kein Fremdcode) ----------------
     Geometrie 1:1 aus dem Prototyp. Der BSV-Block ist spec-geforderte
     Neuentwicklung: 2040 offen gezeichnet plus Tooltip (FR-023); BSV-Punkte
     bleiben reine Anzeige (FR-022), nie Modellinput. Die Historie läuft über
     denselben Zeichenweg, nur mit eigener Datenquelle und Achse (FR-025). */
  const BREITE = 560;
  const HOEHE = 210;
  const RAND_L = 52;
  const RAND_R = 14;
  const RAND_O = 16;
  const RAND_U = 28;

  /* Eine Farbtabelle für alle SVG-Literale; der 2040-Punkt hat seine eigene,
     benannte Sonderrolle (stark gerundet, trendbrechend — FR-023, OQ-003). */
  const FARBEN = {
    akzent: "#2f6f68",
    tinte: "#232019",
    leise: "#8a8479",
    bsv: "#a8412c",
    raster: "#eceae5",
    nullLinie: "#b8b2a7",
    meilenstein: "#b8b2a7",
    grund: "#faf8f5"
  };
  const BSV_SONDERJAHR = 2040;
  const MEILENSTEIN_SCHRIFT = 9.5;
  const MEILENSTEIN_ZEILE = 12;

  /* BSV-Punkte als Mrd. je Kennzahl, für die gemeinsame X-Achse des Modells. */
  const bsvReihe = feld => Object.entries(MODUL.bsvReferenz.punkte)
    .map(([jahr, p]) => ({ jahr: Number(jahr), wert: mrd(p[feld]) }));

  /* Grobe Textbreite in SVG-Einheiten — reicht, um Meilenstein-Labels
     kollisionsfrei auf Zeilen zu verteilen. */
  const textBreite = text => text.length * MEILENSTEIN_SCHRIFT * 0.56;

  /* Gerades Label-Layout: waagrechte Labels in Zeilen über dem Raster. Jede
     Zeile nimmt ein Label nur auf, wenn links genug Platz bleibt; Labels am
     Rand werden in den Zeichenbereich geschoben. */
  function meilensteinLayout(meilensteine, xs) {
    const belegt = [];
    return meilensteine.map(m => {
      const halb = textBreite(m.label) / 2;
      const x = xs(m.jahr);
      const mitte = Math.max(halb + 4, Math.min(BREITE - 4 - halb, x));
      let zeile = belegt.findIndex(rechts => mitte - halb > rechts + 6);
      if (zeile === -1) zeile = belegt.length;
      belegt[zeile] = mitte + halb;
      return { jahr: m.jahr, label: m.label, text: m.text, x: x, mitte: mitte, zeile: zeile };
    });
  }

  /* Ein Zeichenweg für beide Modi. cfg.jahre sind die Jahre der Datenpunkte,
     cfg.xVon/xBis die Achsengrenzen (Historie endet erst 2026, damit der
     Meilenstein «13. Rente» am rechten Rand sitzt). */
  function zeichneChart(zielId, cfg) {
    const jahre = cfg.jahre;
    const jahrVon = cfg.xVon !== undefined ? cfg.xVon : jahre[0];
    const jahrBis = cfg.xBis !== undefined ? cfg.xBis : jahre[jahre.length - 1];
    const xs = j => RAND_L + (j - jahrVon) / (jahrBis - jahrVon) * (BREITE - RAND_L - RAND_R);

    // Meilensteine bekommen einen eigenen Label-Streifen über dem Raster.
    const marken = cfg.meilensteine ? meilensteinLayout(cfg.meilensteine, xs) : [];
    const zeilen = marken.reduce((n, m) => Math.max(n, m.zeile + 1), 0);
    const streifen = zeilen ? zeilen * MEILENSTEIN_ZEILE + 6 : 0;
    const hoehe = HOEHE + streifen;
    const oben = RAND_O + streifen;
    const unten = hoehe - RAND_U;

    const alle = [];
    cfg.serien.forEach(s => s.punkte.forEach(v => alle.push(v)));
    if (cfg.referenz) cfg.referenz.forEach(r => alle.push(r.wert));
    let min = Math.min(...alle);
    let max = Math.max(...alle);
    if (cfg.nullLinie) { min = Math.min(min, 0); max = Math.max(max, 0); }
    const spanne = (max - min) || 1;
    min -= spanne * 0.10;
    max += spanne * 0.10;
    if (cfg.nullLinie) min = Math.min(min, 0);
    if (cfg.minNull) min = Math.max(min, 0);
    const ys = v => oben + (max - v) / (max - min) * (unten - oben);

    let svg = '<svg viewBox="0 0 ' + BREITE + ' ' + hoehe + '" role="img" aria-label="' + cfg.titel + '">';

    // Y-Gitter mit Beschriftung
    for (let i = 0; i <= 4; i++) {
      const wert = min + (max - min) * i / 4;
      const y = ys(wert);
      svg += '<line x1="' + RAND_L + '" y1="' + y.toFixed(1) + '" x2="' + (BREITE - RAND_R) + '" y2="' + y.toFixed(1) + '" stroke="' + FARBEN.raster + '" stroke-width="1"/>';
      svg += '<text x="' + (RAND_L - 8) + '" y="' + (y + 3.5).toFixed(1) + '" text-anchor="end" font-size="10" fill="' + FARBEN.leise + '">' + cfg.yLabel(wert) + '</text>';
    }

    // X-Beschriftung
    cfg.xTicks.forEach(j => {
      svg += '<text x="' + xs(j).toFixed(1) + '" y="' + (hoehe - 8) + '" text-anchor="middle" font-size="10" fill="' + FARBEN.leise + '">' + j + '</text>';
    });

    // Null-Linie
    if (cfg.nullLinie) {
      const y0 = ys(0);
      svg += '<line x1="' + RAND_L + '" y1="' + y0.toFixed(1) + '" x2="' + (BREITE - RAND_R) + '" y2="' + y0.toFixed(1) + '" stroke="' + FARBEN.nullLinie + '" stroke-width="1" stroke-dasharray="3 3"/>';
    }

    // Meilensteine: vertikale Linien im Raster, Kurzlabel im Streifen darüber
    marken.forEach(m => {
      const grundlinie = RAND_O + 9 + m.zeile * MEILENSTEIN_ZEILE;
      const steg = grundlinie + 4;
      svg += '<g><title>' + m.text + '</title>';
      svg += '<line x1="' + m.x.toFixed(1) + '" y1="' + oben.toFixed(1) + '" x2="' + m.x.toFixed(1) + '" y2="' + unten.toFixed(1) + '" stroke="' + FARBEN.meilenstein + '" stroke-width="1" stroke-dasharray="2 3"/>';
      svg += '<circle cx="' + m.x.toFixed(1) + '" cy="' + oben.toFixed(1) + '" r="2" fill="' + FARBEN.meilenstein + '"/>';
      svg += '<text x="' + m.mitte.toFixed(1) + '" y="' + grundlinie.toFixed(1) + '" text-anchor="middle" font-size="' + MEILENSTEIN_SCHRIFT + '" fill="' + FARBEN.leise + '">' + m.label + '</text>';
      if (Math.abs(m.mitte - m.x) > 1) {
        // versetztes Label: kurzer Steg zurück auf die Linie
        svg += '<line x1="' + m.mitte.toFixed(1) + '" y1="' + (steg + 2) + '" x2="' + m.x.toFixed(1) + '" y2="' + (steg + 2) + '" stroke="' + FARBEN.meilenstein + '" stroke-width="1"/>';
      }
      svg += '</g>';
    });

    // Datenreihen
    cfg.serien.forEach(s => {
      const d = s.punkte.map((v, i) => (i === 0 ? "M" : "L") + xs(jahre[i]).toFixed(1) + " " + ys(v).toFixed(1)).join(" ");
      svg += '<path d="' + d + '" fill="none" stroke="' + s.farbe + '" stroke-width="1.9"' +
        (s.gestrichelt ? ' stroke-dasharray="5 3"' : "") + ' stroke-linejoin="round" stroke-linecap="round"/>';
    });

    // Hinweiszeile im Raster (Historie: Nominalwerte)
    if (cfg.hinweis) {
      svg += '<text x="' + (RAND_L + 2) + '" y="' + (oben + 11) + '" font-size="9.5" fill="' + FARBEN.leise + '">' + cfg.hinweis + '</text>';
    }

    // BSV-Referenzpunkte: reine Anzeige, eigene Farbe, nicht Teil der Modellkurve.
    // 2040 ist stark gerundet und trendbrechend (FR-023, OQ-003) und deshalb offen.
    if (cfg.referenz) {
      cfg.referenz.forEach(r => {
        const x = xs(r.jahr);
        const y = ys(r.wert);
        const gerundet = r.jahr === BSV_SONDERJAHR;
        svg += '<g><title>' + (gerundet
          ? "BSV " + r.jahr + ": stark gerundet, trendbrechend"
          : "BSV " + r.jahr) + '</title>';
        svg += '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="3.2" fill="' +
          (gerundet ? FARBEN.grund : FARBEN.bsv) + '" stroke="' + (gerundet ? FARBEN.bsv : FARBEN.grund) +
          '" stroke-width="1"/></g>';
      });
    }

    // Markierung der Fonds-Erschöpfung
    if (cfg.markerJahr) {
      const x = xs(cfg.markerJahr);
      const y0 = ys(0);
      svg += '<line x1="' + x.toFixed(1) + '" y1="' + oben + '" x2="' + x.toFixed(1) + '" y2="' + unten + '" stroke="' + FARBEN.akzent + '" stroke-width="1" stroke-dasharray="2 3" opacity="0.65"/>';
      svg += '<circle cx="' + x.toFixed(1) + '" cy="' + y0.toFixed(1) + '" r="2.6" fill="' + FARBEN.akzent + '"/>';
      svg += '<text x="' + (x + 5).toFixed(1) + '" y="' + (oben + 8) + '" font-size="10" fill="' + FARBEN.akzent + '">' + cfg.markerJahr + '</text>';
    }

    svg += '</svg>';
    document.getElementById(zielId).innerHTML = svg;
  }

  function chartsZeichnen() {
    if (modus === "historie") { historieCharts(); return; }

    const jahre = ergebnis.jahre;
    const k = ergebnis.kennzahlen;
    const achsenJahre = jahre.map(j => j.jahr);
    const xTicks = [2026, 2035, 2045, 2055, 2065];

    zeichneChart("chartFonds", {
      titel: "Fondsstand",
      jahre: achsenJahre,
      xTicks: xTicks,
      nullLinie: true,
      markerJahr: k.erschöpfungsJahr,
      yLabel: v => fmt0.format(v),
      serien: [{ farbe: FARBEN.akzent, punkte: jahre.map(j => mrd(j.fonds)) }],
      referenz: bsvReihe("fonds")
    });

    zeichneChart("chartAusgaben", {
      titel: "Ausgaben",
      jahre: achsenJahre,
      xTicks: xTicks,
      nullLinie: false,
      yLabel: v => fmt0.format(v),
      serien: [{ farbe: FARBEN.akzent, punkte: jahre.map(j => mrd(j.ausgaben)) }],
      referenz: bsvReihe("ausgaben")
    });

    zeichneChart("chartEinnahmen", {
      titel: "Einnahmen",
      jahre: achsenJahre,
      xTicks: xTicks,
      nullLinie: false,
      yLabel: v => fmt0.format(v),
      serien: [{ farbe: FARBEN.akzent, punkte: jahre.map(j => mrd(j.einnahmen)) }],
      referenz: bsvReihe("einnahmen")
    });

    zeichneChart("chartSaldo", {
      titel: "Jahressaldo",
      jahre: achsenJahre,
      xTicks: xTicks,
      nullLinie: true,
      yLabel: v => fmt0.format(v),
      serien: [{ farbe: FARBEN.akzent, punkte: jahre.map(j => mrd(j.saldo)) }]
    });

    zeichneChart("chartSatz", {
      titel: "Beitragssatz",
      jahre: achsenJahre,
      xTicks: xTicks,
      nullLinie: false,
      yLabel: v => fmt0.format(v) + " %",
      serien: [
        { farbe: FARBEN.akzent, punkte: jahre.map(j => satz(j.noetigerSatz)) },
        { farbe: FARBEN.tinte, gestrichelt: true, punkte: jahre.map(() => satz(parameter.beitragssatz)) }
      ]
    });

    zeichneChart("chartBevoelkerung", {
      titel: "Bevölkerung",
      jahre: achsenJahre,
      xTicks: xTicks,
      nullLinie: false,
      yLabel: v => fmt1.format(v),
      serien: [
        { farbe: FARBEN.akzent, punkte: jahre.map(j => j.bevoelkerung65plus / 1e6) },
        { farbe: FARBEN.tinte, gestrichelt: true, punkte: jahre.map(j => j.bevoelkerung2064 / 1e6) }
      ]
    });
  }

  /* Historie: dieselben drei Karten und derselbe Zeichenweg, nur mit der
     amtlichen Reihe als Datenquelle und der Achse 1948–2026. Reine Anzeige —
     weder Regler, Szenario noch Reset können diese Werte verändern (FR-024/025). */
  function historieCharts() {
    const h = MODUL.historie;
    const jahre = h.reihe.map(p => p.jahr);
    const gemeinsam = {
      jahre: jahre,
      xVon: 1948,
      xBis: 2026,
      xTicks: [1950, 1970, 1990, 2010, 2025],
      meilensteine: h.meilensteine,
      hinweis: "Nominalwerte — keine Inflationsbereinigung",
      minNull: true,
      yLabel: v => fmt0.format(v)
    };

    zeichneChart("chartFonds", Object.assign({}, gemeinsam, {
      titel: "Fondsstand",
      nullLinie: true,
      serien: [{ farbe: FARBEN.akzent, punkte: h.reihe.map(p => p.fonds) }]
    }));

    zeichneChart("chartAusgaben", Object.assign({}, gemeinsam, {
      titel: "Ausgaben",
      nullLinie: false,
      serien: [{ farbe: FARBEN.akzent, punkte: h.reihe.map(p => p.ausgaben) }]
    }));

    zeichneChart("chartEinnahmen", Object.assign({}, gemeinsam, {
      titel: "Einnahmen",
      nullLinie: false,
      serien: [{ farbe: FARBEN.akzent, punkte: h.reihe.map(p => p.einnahmen) }]
    }));
  }

  /* ---------------- Umschalter Historie / Projektion (FR-024) ----------------
     Der Modus wechselt nur die Datenquelle der drei Kurvenkarten; Regler,
     Kennzahlen, Tabelle und die übrigen Karten bleiben Projektion und werden
     im Historiemodus ausgeblendet. Der Umschlagstand «BSV-Basis» und der
     Reset wirken nie auf die Historie. */
  const modusKnoepfe = Array.from(document.querySelectorAll("#modusTabs .tab"));

  function modusSetzen(neu) {
    modus = neu;
    document.body.classList.toggle("modus-historie", modus === "historie");
    modusKnoepfe.forEach(b => {
      const aktiv = b.dataset.modus === modus;
      b.classList.toggle("aktiv", aktiv);
      b.setAttribute("aria-pressed", aktiv ? "true" : "false");
    });
    chartsZeichnen();
  }

  modusKnoepfe.forEach(b => {
    b.addEventListener("click", () => {
      if (b.dataset.modus !== modus) modusSetzen(b.dataset.modus);
    });
  });

  /* ---------------- Jahrestabelle (FR-021, FR-010) ----------------
     Spalten sind Felder von simuliere().jahre[] (design.md §3.4); die Zahlen
     selbst sind in den Kern-Tests gepinnt. Zeilen: Startjahr, jedes fünfte
     Kalenderjahr und 2065 (FR-021). Negative Salden und Fondsstände sind
     Schulden und werden wie im Prototyp hervorgehoben. */
  const ZEILEN_RASTER = j => j.jahr === 2026 || j.jahr % 5 === 0 || j.jahr === 2065;

  function tabelleZeichnen() {
    document.getElementById("tabellenKörper").innerHTML = ergebnis.jahre
      .filter(ZEILEN_RASTER)
      .map(j => {
        const schuld = wert => (wert < 0 ? ' class="schulden"' : "");
        return "<tr>" +
          "<td>" + j.jahr + "</td>" +
          "<td>" + fmt1.format(j.bevoelkerung65plus / 1e6) + "</td>" +
          "<td>" + fmt1.format(mrd(j.beitraege)) + "</td>" +
          "<td>" + fmt1.format(mrd(j.mwst)) + "</td>" +
          "<td>" + fmt1.format(mrd(j.bund)) + "</td>" +
          "<td>" + fmt1.format(mrd(j.ertraege)) + "</td>" +
          "<td>" + fmt1.format(mrd(j.einnahmen)) + "</td>" +
          "<td>" + fmt1.format(mrd(j.ausgaben)) + "</td>" +
          "<td" + schuld(j.saldo) + ">" + fmt1.format(mrd(j.saldo)) + "</td>" +
          "<td" + schuld(j.fonds) + ">" + fmt1.format(mrd(j.fonds)) + "</td>" +
          "<td>" + fmt1.format(satz(j.noetigerSatz)) + " %</td>" +
          "</tr>";
      }).join("");
  }

  /* ---------------- Geführte Szenarien (FR-018) ----------------
     Die Szenariowerte gehören dem Kern (MODUL.szenarien, FR-018); die
     Erklärtexte sind Anzeige und damit Eigentum dieser Schale (design.md §3.3),
     wortgleich aus dem Prototyp. */
  const SZENARIO_TEXTE = {
    bsvBasis: "Alle Parameter auf dem kalibrierten Ausgangswert, ohne Reform. Achten Sie darauf, in welchem Jahr der Fonds unter null kippt und wie stark der nötige Beitragssatz bis 2065 steigt.",
    reformpaket: "MWST-Anteil +0.5 Punkte, Beitragssatz +0.7 Punkte, Rendite +0.5 Punkte. Achten Sie darauf, ob der Fonds bis 2065 im Plus bleibt und ob der nötige Satz am Ende noch über dem gewählten liegt.",
    alterung: "Die Lebenserwartung steigt um 5 statt 3 Jahre bis 2065, die Nettowanderung halbiert sich auf 37'500 Personen. Achten Sie auf den Unterschied beim nötigen Satz 2065 und auf den Fondsverlauf."
  };

  const szenarioKnoepfe = new Map();

  MODUL.szenarien.forEach(sz => {
    const knopf = document.createElement("button");
    knopf.type = "button";
    knopf.className = "tab";
    knopf.textContent = sz.titel;
    knopf.addEventListener("click", () => szenarioLaden(sz.id));
    document.getElementById("tabs").appendChild(knopf);
    szenarioKnoepfe.set(sz.id, knopf);
  });

  /* Ein Szenario ist ein vollständiger Ausgangszustand: Kern-Defaults plus
     seine Überschreibung, alle Regler sichtbar nachgeführt, ein Rechenweg. */
  function szenarioLaden(id) {
    const sz = MODUL.szenarien.find(s => s.id === id);
    Object.assign(parameter, MODUL.standard, sz.params);
    aktivesSzenario = id;
    reglerSetzen();
    neuRechnen();
    tabsMarkieren();
  }

  /* Markiert den aktiven Tab; nach einer Reglerbewegung ist keiner aktiv und
     die Oberfläche zeigt «Freies Spiel» mit Hinweis (FR-018). */
  function tabsMarkieren() {
    szenarioKnoepfe.forEach((knopf, id) => knopf.classList.toggle("aktiv", id === aktivesSzenario));
    const sz = MODUL.szenarien.find(s => s.id === aktivesSzenario);
    const text = document.getElementById("szenarioText");
    if (sz) {
      text.innerHTML = "<b>" + sz.titel + ".</b> " + SZENARIO_TEXTE[sz.id];
      document.getElementById("hinweis").textContent = "";
    } else {
      text.innerHTML = "<b>Freies Spiel.</b> Die Regler weichen vom gewählten Szenario ab. Bewegen Sie einen Regler weiter, um zu sehen, wie stark der Fondsverlauf auf einen einzelnen Hebel reagiert.";
      document.getElementById("hinweis").textContent = "Parameter angepasst: kein Szenario aktiv.";
    }
  }

  /* ---------------- Regler (FR-016, FR-017) ----------------
     Nur Darstellung: die Werte gehören dem Kern (NFR-002). Reglerwert =
     Modellwert × faktor; Bereich und Schrittweite sind Tabelle 1 und damit
     die einzige Stelle, die FR-016 durchsetzt. */
  const REGLER = [
    {
      key: "beitragssatz", label: "Lohnbeitragssatz AN+AG", faktor: 1000,
      min: 60, max: 140, step: 1,
      anzeige: v => fmt1.format(v * 100) + " %",
      spanne: ["6 %", "14 %"]
    },
    {
      key: "mwstPunkte", label: "MWST-Anteil", faktor: 10,
      min: 0, max: 30, step: 1,
      anzeige: v => fmt1.format(v) + " Prozentpunkte",
      spanne: ["0", "3 Punkte"]
    },
    {
      key: "bundesanteil", label: "Bundesbeitrag", faktor: 1000,
      min: 0, max: 400, step: 5,
      anzeige: v => fmt1.format(v * 100) + " % der Ausgaben",
      spanne: ["0 %", "40 %"]
    },
    {
      key: "rendite", label: "Fondsrendite", faktor: 1000,
      min: -20, max: 60, step: 1,
      anzeige: v => fmt1.format(v * 100) + " % p.a.",
      spanne: ["−2 %", "6 %"]
    },
    {
      key: "migration", label: "Nettowanderung", faktor: 0.001,
      min: 0, max: 150, step: 5,
      anzeige: v => fmt0.format(v) + " Personen p.a.",
      spanne: ["0", "150'000"]
    },
    {
      key: "lebenserwartungPlus", label: "Lebenserwartung bis 2065", faktor: 2,
      min: 0, max: 16, step: 1,
      anzeige: v => "+" + fmt1.format(v) + " Jahre",
      spanne: ["+0", "+8 Jahre"]
    },
    {
      key: "rentenalter", label: "Rentenalter", faktor: 1,
      min: 62, max: 70, step: 1,
      anzeige: v => fmt0.format(v) + " Jahre",
      spanne: ["62", "70"]
    },
    {
      key: "lohnwachstum", label: "Lohnwachstum", faktor: 1000,
      min: 0, max: 40, step: 1,
      anzeige: v => fmt1.format(v * 100) + " % p.a.",
      spanne: ["0 %", "4 %"]
    },
    {
      key: "preisindex", label: "Teuerung", faktor: 1000,
      min: 0, max: 30, step: 1,
      anzeige: v => fmt1.format(v * 100) + " % p.a.",
      spanne: ["0 %", "3 %"]
    },
    {
      key: "geburten", label: "Geburten", faktor: 0.001,
      min: 50, max: 120, step: 1,
      anzeige: v => fmt0.format(v) + " Kinder p.a.",
      spanne: ["50'000", "120'000"]
    }
  ];

  const reglerBox = document.getElementById("regler");
  const reglerFelder = new Map();

  REGLER.forEach(r => {
    const feld = document.createElement("div");
    feld.className = "regler-feld";
    feld.innerHTML =
      '<label for="r-' + r.key + '"><span>' + r.label + '</span>' +
      '<span class="wert" id="w-' + r.key + '"></span></label>' +
      '<input type="range" id="r-' + r.key + '" min="' + r.min + '" max="' + r.max + '" step="' + r.step + '">' +
      '<div class="spanne"><span>' + r.spanne[0] + '</span><span>' + r.spanne[1] + '</span></div>';
    reglerBox.appendChild(feld);

    const input = feld.querySelector("input");
    reglerFelder.set(r.key, input);
    input.addEventListener("input", () => {
      parameter[r.key] = parseFloat(input.value) / r.faktor;
      aktivesSzenario = null;
      tabsMarkieren();
      reglerBeschriften(r);
      neuRechnen();
    });
  });

  function reglerBeschriften(r) {
    document.getElementById("w-" + r.key).textContent = r.anzeige(parameter[r.key]);
  }

  /* Reglerstellungen aus dem Parameterobjekt — nach Start und nach dem Reset. */
  function reglerSetzen() {
    REGLER.forEach(r => {
      reglerFelder.get(r.key).value = String(Math.round(parameter[r.key] * r.faktor));
      reglerBeschriften(r);
    });
  }

  /* Ein Rechenweg für Start, Reglerbewegung, Szenario und Reset (FR-019):
     Kennzahlen, alle sechs Diagramme und die Jahrestabelle folgen dem
     Parameterobjekt, ohne Seitenneuladen. */
  function neuRechnen() {
    ergebnis = MODUL.simuliere(parameter);
    ausgleich = MODUL.ausgleichssatz(parameter);
    kennzahlenZeichnen();
    chartsZeichnen();
    tabelleZeichnen();
  }

  /* Reset und Start laden das erste Szenario («BSV-Basis» = Kern-Defaults,
     C-002/Tabelle 1): ein einziger Weg für Reglerstellung und Neuberechnung. */
  document.getElementById("reset").addEventListener("click", () => {
    szenarioLaden(MODUL.szenarien[0].id);
  });

  szenarioLaden(MODUL.szenarien[0].id);
})();
