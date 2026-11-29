/* ============================================================================
   SCHALE — dünne Hülle, kennt den Kern nur über AHV_MODELL. Im Artefakt gilt
   die Skript-Reihenfolge Kern vor Schale (globales lexikalisches Binding).
   Stand Ticket 02: Kennzahlen und die sechs Verlaufsdiagramme der Projektion
   (Inline-SVG, BSV-Marker, Erschöpfungslinie, Fussnote). Die Seitenvorlage
   trägt Karten und Legenden; diese Schale füllt die SVG-Flächen und den
   Quellentext der Fussnote.
   Ohne Regler (Ticket 03) rechnet die Seite mit den Kern-Defaults; andere
   Hebelstände sind in der Konsole über AHV_MODELL.simuliere({…}) prüfbar.
   Szenarien (04), Jahrestabelle (05) und Historie (06) folgen.
   ============================================================================ */
(() => {
  "use strict";

  const MODUL = AHV_MODELL;
  const fmt0 = new Intl.NumberFormat("de-CH", { maximumFractionDigits: 0 });
  const fmt1 = new Intl.NumberFormat("de-CH", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  const mrd = v => (v / 1000);
  const satz = v => v * 100;

  const parameter = Object.assign({}, MODUL.standard);
  const ergebnis = MODUL.simuliere(parameter);
  const ausgleich = MODUL.ausgleichssatz(parameter);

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

  kennzahlenZeichnen();

  /* ---------------- Fussnote ----------------
     Quellentext allein aus dem Kern (FR-023): kein zweiter String in der Schale,
     damit Re-Ankern in bsvReferenz.quelle die Anzeige mitzieht (design.md:
     «Anzeige und Validierung können nicht auseinanderlaufen»). Der 2040-Hinweis
     bleibt Erklärtext und damit Eigentum der Seitenvorlage. */
  document.getElementById("bsvQuelle").textContent = MODUL.bsvReferenz.quelle;

  /* ---------------- Charts (Inline-SVG, kein Fremdcode) ----------------
     Geometrie 1:1 aus dem Prototyp. Der BSV-Block ist spec-geforderte
     Neuentwicklung: 2040 offen gezeichnet plus Tooltip (FR-023); BSV-Punkte
     bleiben reine Anzeige (FR-022), nie Modellinput. Die Historie-Zweige
     folgen in Ticket 06. */
  const BREITE = 560;
  const HOEHE = 210;
  const RAND_L = 52;
  const RAND_R = 14;
  const RAND_O = 16;
  const RAND_U = 28;
  const AKZENT_FARBE = "#2f6f68";
  const BSV_FARBE = "#a8412c";
  const LEISE_FARBE = "#8a8479";

  /* BSV-Punkte als Mrd. je Kennzahl, für die gemeinsame X-Achse des Modells. */
  const bsvReihe = feld => Object.entries(MODUL.bsvReferenz.punkte)
    .map(([jahr, p]) => ({ jahr: Number(jahr), wert: mrd(p[feld]) }));

  function zeichneChart(zielId, cfg) {
    const jahre = cfg.jahre;
    const jahrVon = jahre[0];
    const jahrBis = jahre[jahre.length - 1];
    const xs = j => RAND_L + (j - jahrVon) / (jahrBis - jahrVon) * (BREITE - RAND_L - RAND_R);
    const oben = RAND_O;
    const unten = HOEHE - RAND_U;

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
    const ys = v => oben + (max - v) / (max - min) * (unten - oben);

    let svg = '<svg viewBox="0 0 ' + BREITE + ' ' + HOEHE + '" role="img" aria-label="' + cfg.titel + '">';

    // Y-Gitter mit Beschriftung
    for (let i = 0; i <= 4; i++) {
      const wert = min + (max - min) * i / 4;
      const y = ys(wert);
      svg += '<line x1="' + RAND_L + '" y1="' + y.toFixed(1) + '" x2="' + (BREITE - RAND_R) + '" y2="' + y.toFixed(1) + '" stroke="#eceae5" stroke-width="1"/>';
      svg += '<text x="' + (RAND_L - 8) + '" y="' + (y + 3.5).toFixed(1) + '" text-anchor="end" font-size="10" fill="' + LEISE_FARBE + '">' + cfg.yLabel(wert) + '</text>';
    }

    // X-Beschriftung
    cfg.xTicks.forEach(j => {
      svg += '<text x="' + xs(j).toFixed(1) + '" y="' + (HOEHE - 8) + '" text-anchor="middle" font-size="10" fill="' + LEISE_FARBE + '">' + j + '</text>';
    });

    // Null-Linie
    if (cfg.nullLinie) {
      const y0 = ys(0);
      svg += '<line x1="' + RAND_L + '" y1="' + y0.toFixed(1) + '" x2="' + (BREITE - RAND_R) + '" y2="' + y0.toFixed(1) + '" stroke="#b8b2a7" stroke-width="1" stroke-dasharray="3 3"/>';
    }

    // Datenreihen
    cfg.serien.forEach(s => {
      const d = s.punkte.map((v, i) => (i === 0 ? "M" : "L") + xs(jahre[i]).toFixed(1) + " " + ys(v).toFixed(1)).join(" ");
      svg += '<path d="' + d + '" fill="none" stroke="' + s.farbe + '" stroke-width="1.9"' +
        (s.gestrichelt ? ' stroke-dasharray="5 3"' : "") + ' stroke-linejoin="round" stroke-linecap="round"/>';
    });

    // BSV-Referenzpunkte: reine Anzeige, eigene Farbe, nicht Teil der Modellkurve.
    // 2040 ist stark gerundet und trendbrechend (FR-023, OQ-003) und deshalb offen.
    if (cfg.referenz) {
      cfg.referenz.forEach(r => {
        const x = xs(r.jahr);
        const y = ys(r.wert);
        const gerundet = r.jahr === 2040;
        svg += '<g><title>' + (gerundet
          ? "BSV " + r.jahr + ": stark gerundet, trendbrechend"
          : "BSV " + r.jahr) + '</title>';
        svg += '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="3.2" fill="' +
          (gerundet ? "#faf8f5" : BSV_FARBE) + '" stroke="' + (gerundet ? BSV_FARBE : "#faf8f5") +
          '" stroke-width="1"/></g>';
      });
    }

    // Markierung der Fonds-Erschöpfung
    if (cfg.markerJahr) {
      const x = xs(cfg.markerJahr);
      const y0 = ys(0);
      svg += '<line x1="' + x.toFixed(1) + '" y1="' + oben + '" x2="' + x.toFixed(1) + '" y2="' + unten + '" stroke="#2f6f68" stroke-width="1" stroke-dasharray="2 3" opacity="0.65"/>';
      svg += '<circle cx="' + x.toFixed(1) + '" cy="' + y0.toFixed(1) + '" r="2.6" fill="#2f6f68"/>';
      svg += '<text x="' + (x + 5).toFixed(1) + '" y="' + (oben + 8) + '" font-size="10" fill="#2f6f68">' + cfg.markerJahr + '</text>';
    }

    svg += '</svg>';
    document.getElementById(zielId).innerHTML = svg;
  }

  function chartsZeichnen() {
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
      serien: [{ farbe: AKZENT_FARBE, punkte: jahre.map(j => mrd(j.fonds)) }],
      referenz: bsvReihe("fonds")
    });

    zeichneChart("chartAusgaben", {
      titel: "Ausgaben",
      jahre: achsenJahre,
      xTicks: xTicks,
      nullLinie: false,
      yLabel: v => fmt0.format(v),
      serien: [{ farbe: AKZENT_FARBE, punkte: jahre.map(j => mrd(j.ausgaben)) }],
      referenz: bsvReihe("ausgaben")
    });

    zeichneChart("chartEinnahmen", {
      titel: "Einnahmen",
      jahre: achsenJahre,
      xTicks: xTicks,
      nullLinie: false,
      yLabel: v => fmt0.format(v),
      serien: [{ farbe: AKZENT_FARBE, punkte: jahre.map(j => mrd(j.einnahmen)) }],
      referenz: bsvReihe("einnahmen")
    });

    zeichneChart("chartSaldo", {
      titel: "Jahressaldo",
      jahre: achsenJahre,
      xTicks: xTicks,
      nullLinie: true,
      yLabel: v => fmt0.format(v),
      serien: [{ farbe: AKZENT_FARBE, punkte: jahre.map(j => mrd(j.saldo)) }]
    });

    zeichneChart("chartSatz", {
      titel: "Beitragssatz",
      jahre: achsenJahre,
      xTicks: xTicks,
      nullLinie: false,
      yLabel: v => fmt0.format(v) + " %",
      serien: [
        { farbe: AKZENT_FARBE, punkte: jahre.map(j => satz(j.noetigerSatz)) },
        { farbe: "#232019", gestrichelt: true, punkte: jahre.map(() => satz(parameter.beitragssatz)) }
      ]
    });

    zeichneChart("chartBevoelkerung", {
      titel: "Bevölkerung",
      jahre: achsenJahre,
      xTicks: xTicks,
      nullLinie: false,
      yLabel: v => fmt1.format(v),
      serien: [
        { farbe: AKZENT_FARBE, punkte: jahre.map(j => j.bevoelkerung65plus / 1e6) },
        { farbe: "#232019", gestrichelt: true, punkte: jahre.map(j => j.bevoelkerung2064 / 1e6) }
      ]
    });
  }

  chartsZeichnen();
})();
