/* ---------------------------------------------------------------
   DOBA — wspólna oś godzin dla Paska zdrowia i Studia danych
   Doba skumulowana: wszystkie dni z zakresu nałożone na godziny 0–23 (słowniczek: CONTEXT.md).

   Doba.histogram(wpisy, konf, opcje)   → SVG histogramu Paska: słupki SZOP, linia średniej baterii, ▲ flagi
   Doba.sciezka(kolumny, rodzaje, opcje) → SVG ścieżki sygnałów: słupki rodzajów na tej samej osi godzin
   Doba.zakresGodzin(godziny, domyslny) → [od, do] — wspólny dla wszystkich ścieżek, żeby godziny stały pod sobą
   Doba.stanBaterii(wpisy, chwila, h)   → bateria z ostatniego wpisu tego samego dnia, najwyżej h godzin wcześniej
   Doba.czyWolny(iso, dniWolne)         → weekend, święto w Polsce albo dzień zaznaczony jako wolny
   Doba.dzien(ts), Doba.godzina(ts)     → dzień 'RRRR-MM-DD' i godzina według czasu urządzenia
   --------------------------------------------------------------- */
(function () {
  'use strict';

  const dwie = n => String(n).padStart(2, '0');
  const naDate = d => d.getFullYear() + '-' + dwie(d.getMonth() + 1) + '-' + dwie(d.getDate());
  const esc = s => String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  const zaokr = (n, m = 0) => { const p = Math.pow(10, m); return Math.round(n * p) / p; };

  /* czas wpisu: Pasek zapisuje ISO z „Z”, Dopamina czas lokalny bez strefy — Date rozumie oba */
  const chwila = ts => (ts instanceof Date ? ts : new Date(ts));
  const dzien = ts => naDate(chwila(ts));
  const godzina = ts => chwila(ts).getHours();

  /* ===== dni wolne ===== */

  /* Wielkanoc metodą Meeusa — potrzebna do świąt ruchomych. */
  function wielkanoc(rok) {
    const a = rok % 19, b = Math.floor(rok / 100), c = rok % 100;
    const d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25);
    const g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30;
    const i = Math.floor(c / 4), k = c % 4;
    const l = (32 + 2 * e + 2 * i - h - k) % 7;
    const m = Math.floor((a + 11 * h + 22 * l) / 451);
    const miesiac = Math.floor((h + l - 7 * m + 114) / 31);
    const dz = ((h + l - 7 * m + 114) % 31) + 1;
    return new Date(rok, miesiac - 1, dz);
  }

  const cacheSwiat = {};
  function swietaPL(rok) {
    if (cacheSwiat[rok]) return cacheSwiat[rok];
    const w = wielkanoc(rok);
    const plus = n => { const d = new Date(w); d.setDate(d.getDate() + n); return naDate(d); };
    const zbior = new Set([
      rok + '-01-01', rok + '-01-06', rok + '-05-01', rok + '-05-03',
      rok + '-08-15', rok + '-11-01', rok + '-11-11', rok + '-12-25', rok + '-12-26',
      naDate(w), plus(1), plus(49), plus(50), plus(60)
    ]);
    cacheSwiat[rok] = zbior;
    return zbior;
  }

  function czyWolny(iso, dniWolne) {
    const [r, m, d] = iso.split('-').map(Number);
    const dz = new Date(r, m - 1, d).getDay();
    if (dz === 0 || dz === 6) return true;
    if (swietaPL(r).has(iso)) return true;
    return (dniWolne || []).indexOf(iso) !== -1;
  }

  /* ===== stan baterii w chwili sygnału ===== */

  /* Wpis baterii obowiązuje do następnego, ale najwyżej h godzin i nigdy przez północ.
     wpisy — wpisy Paska (dowolna kolejność); zwraca liczbę albo null, gdy baterii w tej chwili nie znamy. */
  function stanBaterii(wpisy, kiedy, h) {
    const t = chwila(kiedy).getTime(), dz = dzien(kiedy), okno = h * 3600e3;
    let najlepszy = null, czas = -Infinity;
    (wpisy || []).forEach(w => {
      if (w.bateria == null) return;
      const tw = chwila(w.ts).getTime();
      if (tw > t || t - tw > okno || tw <= czas || dzien(w.ts) !== dz) return;
      najlepszy = w; czas = tw;
    });
    return najlepszy ? najlepszy.bateria : null;
  }

  /* ===== oś godzin ===== */

  /* Geometria wspólna dla histogramu i ścieżek: ta sama szerokość i marginesy, więc 15:00 stoi pod 15:00. */
  const GEOM = { W: 720, mL: 40, mR: 42 };

  function zakresGodzin(godziny, domyslny) {
    const obecne = (godziny || []).map(Number);
    return [Math.min.apply(null, obecne.concat(domyslny[0])), Math.max.apply(null, obecne.concat(domyslny[1]))];
  }

  function os(od, doG) {
    const liczbaKolumn = doG - od + 1;
    const szerKol = (GEOM.W - GEOM.mL - GEOM.mR) / liczbaKolumn;
    return { liczbaKolumn, szerKol, szerSlupka: Math.min(30, szerKol * 0.62), x: g => GEOM.mL + (g - od) * szerKol + szerKol / 2 };
  }

  /* ===== histogram Paska ===== */

  /* Waga czynnika: natężenie albo 1, gdy natężeń nie używamy. */
  function waga(czynnik, konf) {
    if (!konf.natezenie.wlaczone) return 1;
    if (konf.natezenie.liczTylkoPotwierdzone && !czynnik.potwierdzone) return 0;
    return czynnik.n || konf.natezenie.domyslne;
  }

  /* opcje (wszystkie nieobowiązkowe):
       od, do    — zakres godzin; bez nich liczony z wpisów i konf.histogram.domyslnyZakres
       czynniki  — id czynników SZOP do pokazania (domyślnie wszystkie)
       bateria   — false chowa linię baterii
       flagi     — false chowa ▲ czerwonych flag */
  function histogram(dane, konf, opcje) {
    opcje = opcje || {};
    const W = 720, H = 300;
    const mL = 40, mR = 42, mT = 18, mB = 46;
    const wysWykr = H - mT - mB;
    const szop = opcje.czynniki ? konf.szop.filter(s => opcje.czynniki.includes(s.id)) : konf.szop;
    const zBateria = opcje.bateria !== false, zFlagami = opcje.flagi !== false;

    const godziny = {};
    dane.forEach(w => {
      const g = godzina(w.ts);
      if (!godziny[g]) godziny[g] = { szop: {}, bateria: [], flagi: 0, wpisy: 0 };
      const k = godziny[g];
      k.wpisy++;
      k.bateria.push(w.bateria);
      if (w.czerwonaFlaga) k.flagi++;
      (w.szop || []).forEach(c => { k.szop[c.id] = (k.szop[c.id] || 0) + waga(c, konf); });
    });

    const [odG, doG] = opcje.od != null ? [opcje.od, opcje.do] : zakresGodzin(Object.keys(godziny), konf.histogram.domyslnyZakres);
    const { liczbaKolumn, szerSlupka, x } = os(odG, doG);

    let maks = 0;
    Object.values(godziny).forEach(k => {
      // bez wyboru czynników liczymy wszystko, co jest we wpisach (także czynnik usunięty z ustawień)
      const suma = opcje.czynniki ? szop.reduce((a, s) => a + (k.szop[s.id] || 0), 0)
        : Object.values(k.szop).reduce((a, b) => a + b, 0);
      if (suma > maks) maks = suma;
    });
    if (maks === 0) maks = 1;
    const gornaOs = Math.ceil(maks / 4) * 4 || 4;

    const y = v => mT + wysWykr - (v / gornaOs) * wysWykr;
    const yBat = v => mT + wysWykr - (v / 100) * wysWykr;

    let out = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(opcje.opis || 'Histogram godzinny obciążenia SZOP z linią średniej baterii')}">`;

    /* siatka */
    for (let i = 0; i <= 4; i++) {
      const wart = gornaOs * i / 4;
      const yy = y(wart);
      out += `<line x1="${mL}" y1="${yy}" x2="${W - mR}" y2="${yy}" stroke="var(--linia)" stroke-width="1"/>`;
      out += `<text x="${mL - 8}" y="${yy + 4}" text-anchor="end" font-family="var(--mono)" font-size="10.5" fill="var(--slaby)">${zaokr(wart)}</text>`;
      if (zBateria) out += `<text x="${W - mR + 8}" y="${yBat(100 * i / 4) + 4}" font-family="var(--mono)" font-size="10.5" fill="var(--slaby)">${25 * i}</text>`;
    }

    /* słupki */
    for (let g = odG; g <= doG; g++) {
      const k = godziny[g];
      if (!k) continue;
      let dolem = 0;
      szop.forEach(s => {
        const v = k.szop[s.id] || 0;
        if (!v) return;
        const wys = (v / gornaOs) * wysWykr;
        const yy = y(dolem + v);
        out += `<rect x="${zaokr(x(g) - szerSlupka / 2, 1)}" y="${zaokr(yy, 1)}" width="${zaokr(szerSlupka, 1)}" height="${zaokr(wys, 1)}"
        rx="2" fill="${s.kolor}"><title>${esc(s.nazwa)} o ${g}:00 — ${zaokr(v, 1)}</title></rect>`;
        dolem += v;
      });
      if (zFlagami && k.flagi) {
        out += `<text x="${zaokr(x(g), 1)}" y="${zaokr(y(dolem) - 7, 1)}" text-anchor="middle" font-size="11" fill="var(--alarm)">▲<title>Czerwone flagi o ${g}:00 — ${k.flagi}</title></text>`;
      }
    }

    /* linia baterii */
    const punkty = [];
    for (let g = odG; g <= doG && zBateria; g++) {
      const k = godziny[g];
      if (!k || !k.bateria.length) continue;
      const sr = k.bateria.reduce((a, b) => a + b, 0) / k.bateria.length;
      punkty.push([x(g), yBat(sr), g, sr]);
    }
    if (punkty.length > 1) {
      out += `<polyline fill="none" stroke="var(--tusz)" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"
      points="${punkty.map(p => zaokr(p[0], 1) + ',' + zaokr(p[1], 1)).join(' ')}"/>`;
    }
    punkty.forEach(p => {
      out += `<circle cx="${zaokr(p[0], 1)}" cy="${zaokr(p[1], 1)}" r="3" fill="var(--tusz)">
      <title>Średnia bateria o ${p[2]}:00 — ${zaokr(p[3])}</title></circle>`;
    });

    /* oś godzin */
    const krok = liczbaKolumn > 16 ? 2 : 1;
    for (let g = odG; g <= doG; g++) {
      if ((g - odG) % krok !== 0) continue;
      out += `<text x="${zaokr(x(g), 1)}" y="${H - mB + 20}" text-anchor="middle" font-family="var(--mono)" font-size="10.5" fill="var(--slaby)">${g}</text>`;
    }
    out += `<line x1="${mL}" y1="${mT + wysWykr}" x2="${W - mR}" y2="${mT + wysWykr}" stroke="var(--linia-mocna)" stroke-width="1"/>`;
    out += `<text x="${mL}" y="${H - 8}" font-family="var(--mono)" font-size="10.5" fill="var(--slaby)">godzina →</text>`;
    if (zBateria) out += `<text x="${W - mR + 8}" y="${mT - 5}" font-family="var(--mono)" font-size="10.5" fill="var(--slaby)">bateria</text>`;
    out += `</svg>`;
    return out;
  }

  /* ===== ścieżka sygnałów ===== */

  /* kolumny — { 15: { dopamina: 2, walka: 1 }, … } (godzina → liczba sygnałów każdego rodzaju)
     rodzaje — [{ id, nazwa, kolor, obrys }] w kolejności od dołu słupka; obrys: true rysuje sam kontur
     opcje — { od, do, opis, skala: { max, krok } dla ułamków, format: v => tekst } */
  function sciezka(kolumny, rodzaje, opcje) {
    const W = GEOM.W, H = 150, mL = GEOM.mL, mR = GEOM.mR, mT = 14, mB = 34;
    const wysWykr = H - mT - mB;
    const odG = opcje.od, doG = opcje.do;
    const { liczbaKolumn, szerSlupka, x } = os(odG, doG);

    let maks = 0;
    Object.values(kolumny).forEach(k => {
      const suma = rodzaje.reduce((a, r) => a + (k[r.id] || 0), 0);
      if (suma > maks) maks = suma;
    });
    // liczby sygnałów: całkowita oś; opcje.skala = { max, krok } dla ułamków (np. sygnały na godzinę)
    const krokOsi = opcje.skala ? opcje.skala.krok : (maks > 8 ? Math.ceil(maks / 4) : (maks > 4 ? 2 : 1));
    const gornaOs = opcje.skala ? opcje.skala.max : Math.max(2, Math.ceil(maks / krokOsi) * krokOsi);
    const fmt = opcje.format || (v => String(v));
    const y = v => mT + wysWykr - (v / gornaOs) * wysWykr;

    let out = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(opcje.opis)}">`;
    for (let i = 0; i * krokOsi <= gornaOs + 1e-9; i++) {
      const v = zaokr(i * krokOsi, 3);
      out += `<line x1="${mL}" y1="${zaokr(y(v), 1)}" x2="${W - mR}" y2="${zaokr(y(v), 1)}" stroke="var(--s-linia)" stroke-width="1"/>`;
      out += `<text x="${mL - 8}" y="${zaokr(y(v) + 4, 1)}" text-anchor="end" font-size="10.5" fill="var(--s-przygaszony)">${fmt(v)}</text>`;
    }
    for (let g = odG; g <= doG; g++) {
      const k = kolumny[g];
      if (!k) continue;
      let dolem = 0;
      rodzaje.forEach(r => {
        const v = k[r.id] || 0;
        if (!v) return;
        const wys = (v / gornaOs) * wysWykr;
        const yy = y(dolem + v);
        const styl = r.obrys
          ? `fill="none" stroke="${r.kolor}" stroke-width="2"`
          : `fill="${r.kolor}"`;
        const wciecie = r.obrys ? 1 : 0;
        out += `<rect x="${zaokr(x(g) - szerSlupka / 2 + wciecie, 1)}" y="${zaokr(yy + wciecie, 1)}" width="${zaokr(szerSlupka - 2 * wciecie, 1)}" height="${zaokr(Math.max(0, wys - 2 * wciecie), 1)}"
        rx="${r.zaokr == null ? 2 : r.zaokr}" ${styl}><title>${esc(r.nazwa)} o ${g}:00 — ${fmt(v)}</title></rect>`;
        dolem += v;
      });
    }
    const krok = liczbaKolumn > 16 ? 2 : 1;
    for (let g = odG; g <= doG; g++) {
      if ((g - odG) % krok !== 0) continue;
      out += `<text x="${zaokr(x(g), 1)}" y="${H - mB + 20}" text-anchor="middle" font-size="10.5" fill="var(--s-przygaszony)">${g}</text>`;
    }
    out += `<line x1="${mL}" y1="${mT + wysWykr}" x2="${W - mR}" y2="${mT + wysWykr}" stroke="var(--s-linia-mocna)" stroke-width="1"/>`;
    out += `</svg>`;
    return out;
  }

  window.Doba = { dzien, godzina, czyWolny, swietaPL, stanBaterii, zakresGodzin, waga, histogram, sciezka, GEOM };
})();
