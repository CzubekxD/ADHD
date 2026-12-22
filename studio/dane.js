/* ---------------------------------------------------------------
   STUDIO DANYCH — zbieranie i filtrowanie (bez rysowania, testowalne w jsdom)
   Studio tylko czyta dane innych narzędzi i niczego nie zapisuje.

   StudioDane.zbierz(magazyn, ls)        → { pasek, konf, dniWolne, dopamina, zadania, ma: {pasek, dopamina, zadania} }
   StudioDane.filtruj(zrodla, filtr, dzis) → { pasek, flagi, dopamina, zadania, pominiete, okno }
     (pominiete — sygnały, przy których warunku nie da się sprawdzić, bo baterii wtedy nie znamy)
   StudioDane.dzienOk(zrodla, filtr, dzis) → dzien => czy mieści się w zakresie i typie dnia
   StudioDane.kolumny(sygnaly)           → { 15: { dopamina: 2, walka: 1 }, … } — sygnały według godziny i rodzaju

   filtr = { zakres: 'dzis' | '7dni' | '30dni' | 'wszystko',
             typDnia: 'wszystkie' | 'robocze' | 'wolne',
             warunek: 'brak' | 'niska' | 'wysoka' }   // bateria poniżej 40 albo 60 i więcej
   --------------------------------------------------------------- */
(function () {
  'use strict';

  const TYPY_DOPAMINY = ['dopamina', 'prawie', 'walka'];
  const dwie = n => String(n).padStart(2, '0');
  const naDate = d => d.getFullYear() + '-' + dwie(d.getMonth() + 1) + '-' + dwie(d.getDate());
  const czytajJSON = (ls, k) => { try { return JSON.parse(ls.getItem(k) || 'null'); } catch (e) { return null; } };

  /* Warunek na baterii: te same progi co w raporcie o korelacjach (niska 0–39, wysoka 60–100). */
  const WARUNKI = {
    brak: () => true,
    niska: b => b != null && b < 40,
    wysoka: b => b != null && b >= 60
  };

  /* Zamknięcia zadań z Tablicy: historia zapisuje [punkty, minuta doby] dla każdego dnia;
     dzisiejsza tablica, zanim trafi do historii, ma godzinę w doneAt. */
  function zamknieciaTablicy(t) {
    if (!t) return [];
    const out = [];
    const dni = new Set();
    (Array.isArray(t.history) ? t.history : []).forEach(h => {
      if (!h || typeof h.date !== 'string') return;
      dni.add(h.date);
      (h.closes || []).forEach((c, i) => {
        const m = Array.isArray(c) ? Number(c[1]) : NaN;
        if (!isFinite(m) || m < 0 || m >= 1440) return;
        out.push({ id: h.date + '#' + i, ts: h.date + 'T' + dwie(Math.floor(m / 60)) + ':' + dwie(Math.round(m) % 60), typ: 'zadanie' });
      });
    });
    const dzis = t.today;
    if (dzis && typeof dzis.date === 'string' && !dni.has(dzis.date)) {
      (dzis.tasks || []).forEach(z => {
        if (!z || !z.done || !z.doneAt) return;
        const d = new Date(z.doneAt);
        if (isNaN(d)) return;
        out.push({ id: z.id || dzis.date + '#' + out.length, ts: naDate(d) + 'T' + dwie(d.getHours()) + ':' + dwie(d.getMinutes()), typ: 'zadanie' });
      });
    }
    return out;
  }

  function zbierz(magazyn, ls) {
    const pasek = magazyn ? magazyn.wpisy() : [];
    const surowa = czytajJSON(ls, 'dopamina-v1');
    const dopamina = (surowa && Array.isArray(surowa.wpisy) ? surowa.wpisy : [])
      .filter(w => w && typeof w.ts === 'string' && TYPY_DOPAMINY.includes(w.typ))
      .map(w => ({ id: w.id, ts: w.ts.slice(0, 16), typ: w.typ }));
    const zadania = zamknieciaTablicy(czytajJSON(ls, 'tablica-scoringowa-v1'));
    return {
      pasek, dopamina, zadania,
      konf: magazyn ? magazyn.konfiguracja() : null,
      dniWolne: magazyn ? magazyn.dniWolne() : [],
      ma: { pasek: pasek.length > 0, dopamina: dopamina.length > 0, zadania: zadania.length > 0 }
    };
  }

  /* pierwszy dzień zakresu ('RRRR-MM-DD') albo null dla „wszystko” */
  function odDnia(zakres, dzis) {
    const ile = { dzis: 0, '7dni': 6, '30dni': 29 }[zakres];
    if (ile == null) return null;
    const d = new Date(dzis.getFullYear(), dzis.getMonth(), dzis.getDate() - ile, 12);
    return naDate(d);
  }

  /* czy dzień ('RRRR-MM-DD') mieści się w zakresie i typie dnia z filtra */
  function dzienOk(zrodla, filtr, dzis) {
    dzis = dzis || new Date();
    const od = odDnia(filtr.zakres, dzis), doDnia = naDate(dzis);
    const D = window.Doba;
    return dz => {
      if (od && dz < od) return false;
      if (dz > doDnia) return false;
      if (filtr.typDnia === 'robocze' && D.czyWolny(dz, zrodla.dniWolne)) return false;
      if (filtr.typDnia === 'wolne' && !D.czyWolny(dz, zrodla.dniWolne)) return false;
      return true;
    };
  }

  function filtruj(zrodla, filtr, dzis) {
    const D = window.Doba;
    const okno = (zrodla.konf && zrodla.konf.analiza && zrodla.konf.analiza.oknoZmianyBateriiGodz) || 4;
    const pasuje = WARUNKI[filtr.warunek] || WARUNKI.brak;
    const ok = dzienOk(zrodla, filtr, dzis);
    const wDniu = ts => ok(D.dzien(ts));

    /* wpisy Paska mają baterię w sobie; sygnały biorą ją z ostatniego wpisu (Doba.stanBaterii) */
    const pasek = zrodla.pasek.filter(w => wDniu(w.ts) && pasuje(w.bateria));
    const pominiete = { dopamina: [], zadania: [] };
    const sygnaly = (lista, klucz) => lista.filter(s => {
      if (!wDniu(s.ts)) return false;
      if (filtr.warunek === 'brak' || !filtr.warunek) return true;
      const b = D.stanBaterii(zrodla.pasek, s.ts, okno);
      if (b == null) { pominiete[klucz].push(s); return false; }
      return pasuje(b);
    });

    return {
      pasek,
      flagi: pasek.filter(w => w.czerwonaFlaga).map(w => ({ id: w.id, ts: w.ts, typ: 'flaga' })),
      dopamina: sygnaly(zrodla.dopamina, 'dopamina'),
      zadania: sygnaly(zrodla.zadania, 'zadania'),
      pominiete, okno
    };
  }

  function kolumny(sygnaly) {
    const k = {};
    sygnaly.forEach(s => {
      const g = window.Doba.godzina(s.ts);
      k[g] = k[g] || {};
      k[g][s.typ] = (k[g][s.typ] || 0) + 1;
    });
    return k;
  }

  window.StudioDane = { zbierz, filtruj, dzienOk, kolumny, zamknieciaTablicy, WARUNKI };
})();
