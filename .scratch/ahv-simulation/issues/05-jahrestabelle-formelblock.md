# 05 — Jahrestabelle und Formelblock

**Status:** ready-for-agent
**Blocked by:** 03
**Realisiert:** FR-021, 010, 019

## What to build

Liefert die Tabelle (mind. alle fünf Jahre und 2065; Jahr, 65+ Mio, Beiträge, MWST, Bund, Erträge, Einnahmen, Ausgaben, Saldo, Fonds, nötiger Satz; Schulden hervorgehoben), live nachgeführt bei Reglern und Szenarien, plus den transparenten Formelblock. Grün bleibender expand–contract-Batch; Struktur gemäss design.md §2.

## Akzeptanzkriterien

- [ ] Tabelle zeigt mindestens alle fünf Jahre und das Jahr 2065 mit Jahr, 65+ Mio, Beiträge, MWST, Bund, Erträge, Einnahmen, Ausgaben, Saldo, Fonds, nötigem Satz; Schulden hervorgehoben.
- [ ] Tabelle folgt jeder Regler- und Szenario-Bewegung live.
- [ ] Transparenter Formelblock vorhanden.
- [ ] Manuelle Prüfung, Suite grün.

## Abnahme manuell (DOM, design.md §5)

- [ ] M05-1 Tabellenaufbau und Werte (FR-021, FR-010, FR-008, FR-026): Defaults,
      Tabelle prüfen — Zeilen 2026, 2030, 2035, …, 2065; elf Spalten wie oben;
      negative Salden und Fondsstände hervorgehoben; Saldo = Einnahmen − Ausgaben,
      Fonds = Vorjahresfonds + Saldo, Fonds 2040 erstmals negativ; Tabellenwerte
      stimmen mit den vier Kennzahlen-Karten überein (Fonds Ende, Saldo 2065).
- [ ] M05-2 Live-Nachführung (FR-019, FR-021): Rendite auf 6 % und Szenario
      «Reformpaket» wählen — Tabelle folgt sofort ohne Seitenneuladen, Zeilenset
      bleibt bestehen.
- [ ] M05-3 Formelblock (FR-026, NFR-002): transparenter Formelblock in
      Domänensprache vorhanden; Formeln stimmen mit FR-005/006/007/008/011/012
      überein (Abgleich mit der Checkliste, keine Zahlenprüfung).
