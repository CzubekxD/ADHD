/* Korelacje w Studiu danych: oś ekspozycji, iloraz częstości, kontrola pory dnia, bootstrap, tasowanie, progi.
   Wyniki policzone ręcznie w komentarzach. Uruchomienie: node studio/korelacje.test.js (potrzebny jsdom). */
const fs = require('fs');
const path = require('path');
const { JSDOM } = require('jsdom');

const dom = new JSDOM('<!DOCTYPE html><body></body>', { runScripts: 'outside-only' });
const w = dom.window;
w.eval(fs.readFileSync(path.join(__dirname, 'korelacje.js'), 'utf8'));
const K = w.Korelacje;
function sprawdz(nazwa, warunek, dodatek) {
  console.log((warunek ? '  ok  ' : ' BŁĄD ') + nazwa + (dodatek ? ' — ' + dodatek : ''));
  if (!warunek) process.exitCode = 1;
}
const dwie = n => String(n).padStart(2, '0');
const dz = i => { const d = new Date(2026, 9, 1 + i, 12); return d.getFullYear() + '-' + dwie(d.getMonth() + 1) + '-' + dwie(d.getDate()); };
const lok = (i, g, m) => dz(i) + 'T' + dwie(g) + ':' + dwie(m || 0);
const iso = (i, g, m) => new Date(lok(i, g, m)).toISOString();
const bliskie = (a, b, e) => a != null && Math.abs(a - b) < (e || 1e-9);
const grupaBaterii = x => (x.bateria < 40 ? 'L' : x.bateria >= 60 ? 'H' : null);
const pora = (x, m) => K.blok(m);
const BEZ_LOSOWANIA = { bootstrap: 0, tasowania: 0 };

/* --- oś ekspozycji --- */
{
  // dzień 0: 8:00 bateria 70 (do 12:00, bo okno 4 h), 14:00 bateria 30 (do 18:00); dzień 1: 23:00 bateria 30 (do północy)
  const wpisy = [{ ts: iso(0, 8), bateria: 70 }, { ts: iso(0, 14), bateria: 30 }, { ts: iso(1, 23), bateria: 30 }, { ts: iso(1, 10), bateria: null }];
  const syg = [{ ts: lok(0, 9, 30), typ: 'dopamina' }, { ts: lok(0, 15, 10), typ: 'walka' }, { ts: lok(0, 16), typ: 'prawie' }, { ts: lok(0, 21), typ: 'dopamina' }];
  const os = K.dni(wpisy, syg, { h: 4 });
  const d0 = os.dni.find(d => d.dzien === dz(0)), d1 = os.dni.find(d => d.dzien === dz(1));
  sprawdz('wpis obowiązuje do końca okna (8:00–12:00)', d0.mapa[8 * 60] >= 0 && d0.mapa[11 * 60 + 59] >= 0 && d0.mapa[12 * 60] === -1);
  sprawdz('przed pierwszym wpisem baterii nie znamy', d0.mapa[7 * 60 + 59] === -1);
  sprawdz('wpis nie przechodzi przez północ (23:00 → 60 minut)', Array.from(d1.mapa).filter(i => i >= 0).length === 60);
  const r = K.analiza(os, grupaBaterii, { pora }, BEZ_LOSOWANIA);
  // L: 14:00–18:00 i 23:00–24:00 = 5 h, 2 sygnały; H: 8:00–12:00 = 4 h, 1 sygnał; 21:00 bez znanej baterii
  sprawdz('znany czas w grupach w godzinach', bliskie(r.eL, 5) && bliskie(r.eH, 4), r.eL + ' / ' + r.eH);
  sprawdz('sygnały w grupach i bez znanej baterii', r.xL === 2 && r.xH === 1 && r.nieznane === 1 && r.wszystkie === 4);
  sprawdz('surowy iloraz częstości (2/5) / (1/4) = 1,6', bliskie(r.rr, 1.6));
  sprawdz('rodzaje sygnałów w grupach', r.typyL.walka === 1 && r.typyL.prawie === 1 && r.typyH.dopamina === 1);
  sprawdz('bez wspólnych pór dnia iloraz w obrębie pór jest pusty', r.warstwy.pora.rr === null);
  const tylkoWalka = K.analiza(os, grupaBaterii, { pora }, Object.assign({ typy: ['walka'] }, BEZ_LOSOWANIA));
  sprawdz('wybór rodzaju sygnału', tylkoWalka.xL === 1 && tylkoWalka.xH === 0 && tylkoWalka.wszystkie === 1);
  const filtr = K.dni(wpisy, syg, { h: 4, dzienOk: d => d === dz(1) });
  sprawdz('filtr dni pomija inne dni', filtr.dni.length === 1 && filtr.dni[0].dzien === dz(1));
  const g = K.godzinowo(os);
  sprawdz('znany czas według godziny zegara', bliskie(g.godziny[8], 2) === false && bliskie(g.godziny[8], 1) && bliskie(g.godziny[23], 1) && g.godziny[12] === 0);
  sprawdz('sygnały ze znaną baterią według godziny', g.sygnaly[9] === 1 && g.sygnaly[15] === 1 && g.sygnaly[21] === 0);
  const gNiska = K.godzinowo(os, x => x.bateria < 40);
  sprawdz('znany czas tylko przy niskiej baterii', gNiska.godziny[9] === 0 && bliskie(gNiska.godziny[15], 1) && gNiska.sygnaly[9] === 0);
}

/* --- Mantel–Haenszel po porach dnia --- */
{
  // dzień A: 8:00 bateria 30 (L), sygnały 9:00 i 10:00; dzień B: 8:00 bateria 90 (H), sygnał 11:00
  // blok 6–11: L 180 min, 2 sygnały; H 180 min, 0 — wkład 2·180/360 = 1 do licznika
  // blok 11–15: L 60 min, 0; H 60 min, 1 — wkład 1·60/120 = 0,5 do mianownika → MH = 2
  const os = K.dni([{ ts: iso(0, 8), bateria: 30 }, { ts: iso(1, 8), bateria: 90 }],
    [{ ts: lok(0, 9), typ: 'dopamina' }, { ts: lok(0, 10), typ: 'dopamina' }, { ts: lok(1, 11), typ: 'dopamina' }], { h: 4 });
  const r = K.analiza(os, grupaBaterii, { pora }, BEZ_LOSOWANIA);
  sprawdz('iloraz Mantela–Haenszela po porach dnia = 2', bliskie(r.warstwy.pora.rr, 2), String(r.warstwy.pora.rr));
}

/* --- silny związek i brak związku na 20 dniach --- */
function dwadziesciaDni(sygnalyPrzyNiskiej) {
  const wpisy = [], syg = [];
  for (let i = 0; i < 20; i++) {
    // dni parzyste: rano niska, po południu wysoka; nieparzyste odwrotnie — obie grupy o tych samych porach
    const [rano, popo] = i % 2 ? [70, 30] : [30, 70];
    wpisy.push({ ts: iso(i, 8), bateria: rano }, { ts: iso(i, 14), bateria: popo });
    const niska = i % 2 ? 14 : 8;
    if (sygnalyPrzyNiskiej) [1, 2, 3].forEach(g => syg.push({ ts: lok(i, niska + g), typ: g === 3 ? 'walka' : 'dopamina' }));
    else syg.push({ ts: lok(i, 9), typ: 'dopamina' }, { ts: lok(i, 15), typ: 'dopamina' });
    if (sygnalyPrzyNiskiej && i % 3 === 0) syg.push({ ts: lok(i, (i % 2 ? 8 : 14) + 1, 30), typ: 'prawie' });
  }
  return K.dni(wpisy, syg, { h: 4 });
}
{
  const r = K.analiza(dwadziesciaDni(true), grupaBaterii, { pora }, { ziarno: 'test' });
  const o = K.ocena(r, 'pora');
  // L: 20 dni × 4 h = 80 h, 60 sygnałów; H: 80 h, 7 sygnałów (dni 0, 3, 6, …, 18)
  sprawdz('silny związek: liczby w grupach', bliskie(r.eL, 80) && bliskie(r.eH, 80) && r.xL === 60 && r.xH === 7, `${r.xL}/${r.xH}`);
  sprawdz('silny związek: przedział z bootstrapu powyżej 1', r.warstwy.pora.ci && r.warstwy.pora.ci[0] > 1, JSON.stringify(r.warstwy.pora.ci));
  sprawdz('silny związek: tasowanie dni daje małe p', r.p < 0.05, String(r.p));
  sprawdz('silny związek: etykieta „wyraźniej”', o.poziom === 'wyrazniej' && !o.ostrzezenia.length, JSON.stringify(o));
  const r2 = K.analiza(dwadziesciaDni(true), grupaBaterii, { pora }, { ziarno: 'test' });
  sprawdz('to samo ziarno daje ten sam wynik', r2.p === r.p && r2.warstwy.pora.ci[0] === r.warstwy.pora.ci[0]);

  const zero = K.analiza(dwadziesciaDni(false), grupaBaterii, { pora }, { ziarno: 'test' });
  // po jednym sygnale o 9:00 i 15:00 każdego dnia: 20 przy niskiej, 20 przy wysokiej baterii
  sprawdz('brak związku: iloraz 1', zero.xL === 20 && zero.xH === 20 && bliskie(zero.warstwy.pora.rr, 1), String(zero.warstwy.pora.rr));
  sprawdz('brak związku: etykieta „wstępnie”, nie „wyraźniej”', K.ocena(zero, 'pora').poziom === 'wstepnie' && zero.p > 0.05, String(zero.p));
}

/* --- progi i ostrzeżenia --- */
{
  const os = K.dni([{ ts: iso(0, 8), bateria: 30 }, { ts: iso(1, 8), bateria: 90 }], [{ ts: lok(0, 9), typ: 'dopamina' }], { h: 4 });
  const o = K.ocena(K.analiza(os, grupaBaterii, { pora }, BEZ_LOSOWANIA), 'pora');
  sprawdz('dwa dni to „za mało danych”, brakuje 5 dni', o.poziom === 'malo' && o.brakujeDni === 5);
  const duzoNieznanych = K.dni([{ ts: iso(0, 8), bateria: 30 }], [{ ts: lok(0, 9), typ: 'dopamina' }, { ts: lok(0, 20), typ: 'dopamina' }, { ts: lok(0, 21), typ: 'dopamina' }], { h: 4 });
  sprawdz('ostrzeżenie, gdy ponad 30% sygnałów bez znanej baterii', K.ocena(K.analiza(duzoNieznanych, grupaBaterii, { pora }, BEZ_LOSOWANIA), 'pora').ostrzezenia.includes('nieznane'));
  sprawdz('progi są w jednym miejscu', K.PROGI.malo.dni === 7 && K.PROGI.wyrazniej.dni === 14 && K.PROGI.natezenieAktywne === 3);
}

/* --- liczby dla ludzi --- */
const wi = K.wilson(3, 10);
sprawdz('przedział Wilsona dla 3 z 10 (0,108–0,603)', bliskie(wi[0], 0.1078, 1e-3) && bliskie(wi[1], 0.6032, 1e-3), wi.map(v => v.toFixed(4)).join('–'));
sprawdz('„co” w minutach i godzinach', K.co(2) === '30 min' && K.co(0.8) === '1 h 15 min' && K.co(0.25) === '4 h' && K.co(0) === null, [K.co(2), K.co(0.8), K.co(0.25)].join(' | '));
sprawdz('„razy” po polsku', K.razy(2.666) === '2,7' && K.razy(1) === '1,0' && K.razy(12.4) === '12');
sprawdz('bloki doby', K.blok(5 * 60 + 59) === 0 && K.blok(6 * 60) === 1 && K.blok(23 * 60 + 59) === 4);
