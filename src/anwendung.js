/* ============================================================================
   SCHALE — dünne Hülle, kennt den Kern nur über AHV_MODELL. Im Artefakt gilt
   die Skript-Reihenfolge Kern vor Schale (globales lexikalisches Binding).
   Walking Skeleton: vier Kennzahlen bei Defaults. Regler (Ticket 03), Diagramme
   (Ticket 02), Szenarien (04), Jahrestabelle (05), Historie (06) folgen.
   ============================================================================ */
(() => {
  "use strict";

  const MODUL = AHV_MODELL;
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
})();
