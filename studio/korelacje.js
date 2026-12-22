/* ---------------------------------------------------------------
   STUDIO DANYCH — korelacje (bez rysowania, testowalne w jsdom)
   Metody i progi: docs/badania/korelacje.md. Liczymy na minutach doby:
   wpis baterii obowiązuje do następnego wpisu, najwyżej h godzin i nigdy przez północ.
   Minuty, w których bateria obowiązuje, to „znany czas”.

   Korelacje.dni(wpisyPaska, sygnaly, opcje)  → dni z mapą minut (który wpis obowiązuje) i sygnałami
   Korelacje.analiza(dni, grupa, warstwy, opcje) → częstości w grupach L i H, iloraz, przedział, p z tasowania
   Korelacje.ocena(wynik, dodatki)            → 'malo' | 'wstepnie' | 'wyrazniej' i ostrzeżenia
   Korelacje.wilson(x, n), Korelacje.co(lambda) → przedział odsetka, „co 1 h 15 min”
   --------------------------------------------------------------- */
(function () {
  'use strict';

  const Z = 1.96;
  const MIN_DOBY = 1440;

  /* Wszystkie progi w jednym miejscu — do przestawienia po miesiącu używania. */
  const PROGI = {
    malo: { dni: 7, godzinWGrupie: 5, sygnalow: 10, dniWGrupie: 3 },
    wyrazniej: { dni: 14, godzinWGrupie: 10, sygnalow: 20, p: 0.05 },
    nieznanyUdzial: 0.3,          // ostrzeżenie, gdy tyle sygnałów wypada w czasie bez znanej baterii
    skrajnyUdzialGrupy: [0.1, 0.9], // ostrzeżenie, gdy grupa L zajmuje mniej / więcej znanego czasu
    natezenieAktywne: 3,          // czynnik SZOP „aktywny” od tego natężenia
    bootstrap: 400,
    tasowania: 199
  };

  /* bloki doby do kontroli pory dnia (Mantel–Haenszel) */
  const BLOKI = [[0, 6], [6, 11], [11, 15], [15, 19], [19, 24]];
  const blok = minuta => BLOKI.findIndex(([od, doG]) => minuta >= od * 60 && minuta < doG * 60);

  const dwie = n => String(n).padStart(2, '0');
  const naDate = d => d.getFullYear() + '-' + dwie(d.getMonth() + 1) + '-' + dwie(d.getDate());
  const minutaDoby = d => d.getHours() * 60 + d.getMinutes();

  /* stałe ziarno, żeby wynik nie skakał przy odświeżeniu (mulberry32) */
  function losowe(ziarno) {
    let a = 0;
    for (let i = 0; i < ziarno.length; i++) a = (a * 31 + ziarno.charCodeAt(i)) | 0;
    return () => {
      a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* ===== oś ekspozycji ===== */

  /* wpisy — wpisy Paska; sygnaly — [{ ts, typ }]
     opcje — { h: okno w godzinach, dzienOk: dzien => bool (zakres dat, typ dnia), klasa: dzien => 'robocze'|'wolne' }
     Zwraca dni, w których jest znany czas albo sygnał: { dzien, klasa, mapa: Int32Array(1440) z indeksem wpisu albo -1,
     sygnaly: [{ minuta, typ }] }, oraz listę wpisów (indeksy w mapie). */
  function dni(wpisy, sygnaly, opcje) {
    const h = opcje.h || 4;
    const dzienOk = opcje.dzienOk || (() => true);
    const lista = (wpisy || []).filter(w => w.bateria != null)
      .map(w => ({ w, t: new Date(w.ts) })).filter(x => !isNaN(x.t)).sort((a, b) => a.t - b.t);
    const mapy = {};
    const dzien = dz => mapy[dz] || (mapy[dz] = { dzien: dz, klasa: opcje.klasa ? opcje.klasa(dz) : 'wszystkie', mapa: new Int32Array(MIN_DOBY).fill(-1), sygnaly: [] });

    lista.forEach((x, i) => {
      const dz = naDate(x.t);
      if (!dzienOk(dz)) return;
      const od = minutaDoby(x.t);
      const nast = lista[i + 1];
      let doM = Math.min(MIN_DOBY, od + Math.round(h * 60));
      if (nast && naDate(nast.t) === dz) doM = Math.min(doM, minutaDoby(nast.t));
      const m = dzien(dz).mapa;
      for (let k = od; k < doM; k++) m[k] = i;
    });
    (sygnaly || []).forEach(s => {
      const t = new Date(s.ts);
      if (isNaN(t)) return;
      const dz = naDate(t);
      if (!dzienOk(dz)) return;
      dzien(dz).sygnaly.push({ minuta: minutaDoby(t), typ: s.typ });
    });
    return { dni: Object.values(mapy).sort((a, b) => a.dzien.localeCompare(b.dzien)), wpisy: lista.map(x => x.w) };
  }

  /* znany czas (w godzinach) i sygnały ze znaną baterią według godziny zegara
     pasuje — wpis => bool (np. warunek „bateria poniżej 40”); bez niego cały znany czas */
  function godzinowo(os, pasuje) {
    const e = new Array(24).fill(0), x = new Array(24).fill(0);
    const ok = i => i >= 0 && (!pasuje || pasuje(os.wpisy[i]));
    os.dni.forEach(d => {
      for (let m = 0; m < MIN_DOBY; m++) if (ok(d.mapa[m])) e[Math.floor(m / 60)]++;
      d.sygnaly.forEach(s => { if (ok(d.mapa[s.minuta])) x[Math.floor(s.minuta / 60)]++; });
    });
    return { godziny: e.map(v => v / 60), sygnaly: x };
  }

  /* ===== analiza dwóch grup ===== */

  const ilorazMH = warstwy => {
    let l = 0, m = 0;
    Object.values(warstwy).forEach(w => {
      const e = w.eL + w.eH;
      if (!e) return;
      l += w.xL * w.eH / e; m += w.xH * w.eL / e;
    });
    return m > 0 ? l / m : (l > 0 ? Infinity : null);
  };
  const percentyl = (tab, p) => {
    const s = tab.filter(v => isFinite(v) && v != null).sort((a, b) => a - b);
    if (!s.length) return null;
    return s[Math.min(s.length - 1, Math.max(0, Math.floor(p * s.length)))];
  };

  /* os — wynik dni(); grupa — wpis => 'L' | 'H' | null; warstwy — { nazwa: (wpis, minuta) => klucz }
     opcje — { typy: lista typów sygnału (domyślnie wszystkie), ziarno, bootstrap, tasowania }
     Każda warstwa daje iloraz Mantela–Haenszela i przedział z bootstrapu po dniach.
     Tasowanie przenosi sygnały dnia na oś baterii innego dnia tej samej klasy (ta sama godzina zegara). */
  function analiza(os, grupa, warstwy, opcje) {
    opcje = opcje || {};
    const typOk = s => !opcje.typy || opcje.typy.includes(s.typ);
    const nazwy = Object.keys(warstwy);
    const gr = os.wpisy.map(w => grupa(w));

    /* liczniki dnia: dla każdej warstwy { klucz: { eL, eH, xL, xH } } w minutach i sygnałach */
    const liczDzien = d => {
      const w = {}; nazwy.forEach(n => { w[n] = {}; });
      const kom = (n, k) => w[n][k] || (w[n][k] = { eL: 0, eH: 0, xL: 0, xH: 0 });
      let eL = 0, eH = 0, xL = 0, xH = 0, nieznane = 0, wszystkie = 0;
      const typyL = {}, typyH = {};
      for (let m = 0; m < MIN_DOBY; m++) {
        const i = d.mapa[m];
        if (i < 0 || !gr[i]) continue;
        const g = gr[i];
        if (g === 'L') eL++; else eH++;
        nazwy.forEach(n => { kom(n, warstwy[n](os.wpisy[i], m))['e' + g]++; });
      }
      d.sygnaly.forEach(s => {
        if (!typOk(s)) return;
        wszystkie++;
        const i = d.mapa[s.minuta];
        if (i < 0) { nieznane++; return; }
        const g = gr[i];
        if (!g) return;
        if (g === 'L') { xL++; typyL[s.typ] = (typyL[s.typ] || 0) + 1; } else { xH++; typyH[s.typ] = (typyH[s.typ] || 0) + 1; }
        nazwy.forEach(n => { kom(n, warstwy[n](os.wpisy[i], s.minuta))['x' + g]++; });
      });
      return { eL, eH, xL, xH, nieznane, wszystkie, typyL, typyH, w };
    };
    const liczniki = os.dni.map(liczDzien);
    const zDanymi = liczniki.map((l, i) => ({ l, d: os.dni[i] })).filter(x => x.l.eL + x.l.eH > 0);

    const sumuj = lista => {
      const s = { eL: 0, eH: 0, xL: 0, xH: 0, w: {} };
      nazwy.forEach(n => { s.w[n] = {}; });
      lista.forEach(l => {
        s.eL += l.eL; s.eH += l.eH; s.xL += l.xL; s.xH += l.xH;
        nazwy.forEach(n => Object.entries(l.w[n]).forEach(([k, v]) => {
          const c = s.w[n][k] || (s.w[n][k] = { eL: 0, eH: 0, xL: 0, xH: 0 });
          c.eL += v.eL; c.eH += v.eH; c.xL += v.xL; c.xH += v.xH;
        }));
      });
      return s;
    };
    const razem = sumuj(liczniki);
    const wynik = {
      D: zDanymi.length,
      dniL: zDanymi.filter(x => x.l.eL > 0).length,
      dniH: zDanymi.filter(x => x.l.eH > 0).length,
      eL: razem.eL / 60, eH: razem.eH / 60, xL: razem.xL, xH: razem.xH,
      nieznane: liczniki.reduce((a, l) => a + l.nieznane, 0),
      wszystkie: liczniki.reduce((a, l) => a + l.wszystkie, 0),
      typyL: {}, typyH: {},
      warstwy: {}, p: null
    };
    liczniki.forEach(l => {
      Object.entries(l.typyL).forEach(([t, n]) => { wynik.typyL[t] = (wynik.typyL[t] || 0) + n; });
      Object.entries(l.typyH).forEach(([t, n]) => { wynik.typyH[t] = (wynik.typyH[t] || 0) + n; });
    });
    wynik.lambdaL = wynik.eL ? wynik.xL / wynik.eL : null;
    wynik.lambdaH = wynik.eH ? wynik.xH / wynik.eH : null;
    wynik.rr = wynik.eL && wynik.eH ? ((wynik.xL || 0.5) / wynik.eL) / ((wynik.xH || 0.5) / wynik.eH) : null;
    wynik.udzialL = wynik.eL + wynik.eH ? wynik.eL / (wynik.eL + wynik.eH) : null;
    nazwy.forEach(n => { wynik.warstwy[n] = { rr: ilorazMH(razem.w[n]), ci: null }; });
    if (!wynik.eL || !wynik.eH || wynik.D < 2) return wynik;

    /* bootstrap po dniach: losujemy dni z powtórzeniami, liczymy iloraz każdej warstwy */
    const los = losowe(opcje.ziarno || 'studio');
    const B = opcje.bootstrap == null ? PROGI.bootstrap : opcje.bootstrap;
    const proby = {}; nazwy.forEach(n => { proby[n] = []; });
    for (let b = 0; b < B; b++) {
      const lista = [];
      for (let i = 0; i < zDanymi.length; i++) lista.push(zDanymi[Math.floor(los() * zDanymi.length)].l);
      const s = sumuj(lista);
      nazwy.forEach(n => { proby[n].push(ilorazMH(s.w[n])); });
    }
    nazwy.forEach(n => {
      const lo = percentyl(proby[n], 0.025), hi = percentyl(proby[n], 0.975);
      wynik.warstwy[n].ci = lo == null ? null : [lo, hi];
    });

    /* tasowanie dni w obrębie klasy dnia; statystyka: |ln| ilorazu z poprawką 0,5 */
    const T = opcje.tasowania == null ? PROGI.tasowania : opcje.tasowania;
    const stat = (xL, xH) => Math.abs(Math.log(((xL + 0.5) / razem.eL) / ((xH + 0.5) / razem.eH)));
    const obs = stat(razem.xL, razem.xH);
    const klasy = {};
    os.dni.forEach((d, i) => { (klasy[d.klasa] = klasy[d.klasa] || []).push(i); });
    const sygnalyDnia = os.dni.map(d => d.sygnaly.filter(typOk).map(s => s.minuta));
    let ileWiecej = 0;
    for (let t = 0; t < T; t++) {
      const cel = new Array(os.dni.length);
      Object.values(klasy).forEach(ind => {
        const p = ind.slice();
        for (let i = p.length - 1; i > 0; i--) { const j = Math.floor(los() * (i + 1)); [p[i], p[j]] = [p[j], p[i]]; }
        ind.forEach((d, k) => { cel[d] = p[k]; });
      });
      let xL = 0, xH = 0;
      sygnalyDnia.forEach((minuty, d) => {
        const mapa = os.dni[cel[d]].mapa;
        minuty.forEach(m => { const i = mapa[m]; if (i < 0) return; const g = gr[i]; if (g === 'L') xL++; else if (g === 'H') xH++; });
      });
      if (stat(xL, xH) >= obs - 1e-12) ileWiecej++;
    }
    wynik.p = T ? (1 + ileWiecej) / (1 + T) : null;
    return wynik;
  }

  /* ===== ocena: czy wolno coś powiedzieć ===== */

  function ocena(w, glowna) {
    const p = PROGI, x = w.xL + w.xH;
    const war = w.warstwy[glowna] || {};
    const ostrzezenia = [];
    if (w.wszystkie && w.nieznane / w.wszystkie > p.nieznanyUdzial) ostrzezenia.push('nieznane');
    if (w.udzialL != null && (w.udzialL < p.skrajnyUdzialGrupy[0] || w.udzialL > p.skrajnyUdzialGrupy[1])) ostrzezenia.push('skrajny');
    let poziom;
    if (w.D < p.malo.dni || w.eL < p.malo.godzinWGrupie || w.eH < p.malo.godzinWGrupie || x < p.malo.sygnalow ||
        w.dniL < p.malo.dniWGrupie || w.dniH < p.malo.dniWGrupie || war.rr == null) poziom = 'malo';
    else if (w.D >= p.wyrazniej.dni && w.eL >= p.wyrazniej.godzinWGrupie && w.eH >= p.wyrazniej.godzinWGrupie &&
        x >= p.wyrazniej.sygnalow && war.ci && (war.ci[0] > 1 || war.ci[1] < 1) && w.p != null && w.p < p.wyrazniej.p) poziom = 'wyrazniej';
    else poziom = 'wstepnie';
    return { poziom, ostrzezenia, brakujeDni: Math.max(0, p.malo.dni - w.D) };
  }

  /* ===== drobne liczby dla ludzi ===== */

  function wilson(x, n) {
    if (!n) return null;
    const q = x / n, d = 1 + Z * Z / n;
    const s = (q + Z * Z / (2 * n)) / d, h = Z * Math.sqrt(q * (1 - q) / n + Z * Z / (4 * n * n)) / d;
    return [Math.max(0, s - h), Math.min(1, s + h)];
  }

  /* „co 1 h 15 min” z liczby sygnałów na godzinę */
  function co(lambda) {
    if (!lambda) return null;
    const min = Math.round(60 / lambda);
    if (min < 60) return min + ' min';
    const h = Math.floor(min / 60), m = Math.round((min % 60) / 5) * 5;
    if (h >= 10) return h + ' h';
    return m ? (m === 60 ? (h + 1) + ' h' : h + ' h ' + m + ' min') : h + ' h';
  }

  /* „2,7” — liczba po polsku, z jednym miejscem po przecinku poniżej 10 */
  const razy = v => (v >= 10 ? String(Math.round(v)) : (Math.round(v * 10) / 10).toFixed(1).replace('.', ','));

  window.Korelacje = { PROGI, BLOKI, blok, dni, godzinowo, analiza, ocena, wilson, co, razy, losowe };
})();
