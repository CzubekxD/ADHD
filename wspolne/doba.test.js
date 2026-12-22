/* Doba: stan baterii w chwili sygnału, dni wolne, wspólna oś godzin, histogram i ścieżka sygnałów.
   Uruchomienie: node wspolne/doba.test.js (potrzebny jsdom, jak w pasek/test.js). */
const fs = require('fs');
const path = require('path');
const { JSDOM } = require('jsdom');

const dom = new JSDOM('<!DOCTYPE html><body></body>', { runScripts: 'outside-only' });
const w = dom.window;
w.eval(fs.readFileSync(path.join(__dirname, 'doba.js'), 'utf8'));
w.eval(fs.readFileSync(path.join(__dirname, '..', 'pasek', 'config.js'), 'utf8'));
const D = w.Doba;
const KONF = JSON.parse(JSON.stringify(w.DOMYSLNA_KONFIGURACJA));
function sprawdz(nazwa, warunek, dodatek) {
  console.log((warunek ? '  ok  ' : ' BŁĄD ') + nazwa + (dodatek ? ' — ' + dodatek : ''));
  if (!warunek) process.exitCode = 1;
}
/* czas lokalny, jak zapisuje Dopamina; Pasek zapisuje ISO z „Z” — oba rozumie new Date */
const lok = (d, g, m) => '2026-10-' + String(d).padStart(2, '0') + 'T' + String(g).padStart(2, '0') + ':' + String(m).padStart(2, '0');
const iso = (d, g, m) => new Date(lok(d, g, m)).toISOString();

/* --- stan baterii --- */
const wpisy = [
  { id: 'a', ts: iso(20, 8, 0), bateria: 70 },
  { id: 'b', ts: iso(20, 14, 0), bateria: 30 },
  { id: 'c', ts: iso(20, 23, 30), bateria: 50 },
  { id: 'd', ts: iso(21, 9, 0), bateria: null }
];
sprawdz('sygnał po wpisie bierze ostatni wpis', D.stanBaterii(wpisy, lok(20, 15, 10), 4) === 30);
sprawdz('wpis obowiązuje najwyżej h godzin', D.stanBaterii(wpisy, lok(20, 18, 30), 4) === null && D.stanBaterii(wpisy, lok(20, 18, 0), 4) === 30);
sprawdz('przed pierwszym wpisem dnia baterii nie znamy', D.stanBaterii(wpisy, lok(20, 7, 59), 4) === null);
sprawdz('wpis nie przechodzi przez północ', D.stanBaterii(wpisy, lok(21, 0, 30), 4) === null);
sprawdz('wpis bez baterii się nie liczy', D.stanBaterii(wpisy, lok(21, 9, 30), 4) === null);
sprawdz('sygnał w tej samej minucie co wpis bierze ten wpis', D.stanBaterii(wpisy, lok(20, 14, 0), 4) === 30);
sprawdz('kolejność wpisów nie ma znaczenia', D.stanBaterii(wpisy.slice().reverse(), lok(20, 15, 0), 4) === 30);

/* --- dni wolne --- */
sprawdz('sobota jest wolna', D.czyWolny('2026-10-24', []));
sprawdz('wtorek jest roboczy', !D.czyWolny('2026-10-20', []));
sprawdz('11 listopada jest wolny', D.czyWolny('2026-11-11', []));
sprawdz('Boże Ciało 2026 (4 czerwca) jest wolne', D.czyWolny('2026-06-04', []));
sprawdz('dzień zaznaczony jako wolny', D.czyWolny('2026-10-20', ['2026-10-20']));

/* --- dzień i godzina według czasu urządzenia --- */
sprawdz('dzień i godzina wpisu z „Z”', D.dzien(iso(20, 23, 30)) === '2026-10-20' && D.godzina(iso(20, 23, 30)) === 23);

/* --- wspólna oś --- */
const z = D.zakresGodzin([5, 12], [7, 22]);
sprawdz('zakres godzin obejmuje dane i domyślny zakres', z[0] === 5 && z[1] === 22, z.join('–'));
sprawdz('bez danych zostaje domyślny zakres', D.zakresGodzin([], [7, 22]).join('–') === '7–22');

/* --- histogram --- */
const hWpisy = [
  { ts: iso(20, 9, 0), bateria: 70, szop: [{ id: 'stres', n: 4 }], czerwonaFlaga: true },
  { ts: iso(20, 15, 0), bateria: 30, szop: [{ id: 'zmeczenie', n: 2 }] }
];
const pelny = D.histogram(hWpisy, KONF);
sprawdz('histogram ma słupki, linię baterii i flagę', /Stres o 9:00/.test(pelny) && /<polyline/.test(pelny) && /Czerwone flagi o 9:00/.test(pelny));
const bezStresu = D.histogram(hWpisy, KONF, { czynniki: ['zmeczenie'], flagi: false });
sprawdz('wyłączony czynnik i flagi znikają', !/Stres o/.test(bezStresu) && /Zmęczenie o 15:00/.test(bezStresu) && !/Czerwone flagi/.test(bezStresu));
const samaLinia = D.histogram(hWpisy, KONF, { czynniki: [] });
sprawdz('„bez SZOPa” zostawia samą baterię', !/<rect/.test(samaLinia) && /<polyline/.test(samaLinia));
const bezBaterii = D.histogram(hWpisy, KONF, { bateria: false });
sprawdz('bez baterii nie ma linii ani jej osi', !/<polyline/.test(bezBaterii) && !/>bateria</.test(bezBaterii));
const zZakresem = D.histogram(hWpisy, KONF, { od: 0, do: 23 });
sprawdz('histogram przyjmuje wspólny zakres godzin', />0<\/text>/.test(zZakresem) && />22<\/text>/.test(zZakresem));

/* --- ścieżka sygnałów --- */
const rodzaje = [{ id: 'dopamina', nazwa: 'Dopamina', kolor: 'red' }, { id: 'walka', nazwa: 'Walka', kolor: 'blue', obrys: true }];
const s = D.sciezka({ 16: { dopamina: 2, walka: 1 }, 21: { dopamina: 1 } }, rodzaje, { od: 7, do: 22, opis: 'Dopamina w ciągu doby' });
sprawdz('ścieżka ma słupki z podpisem godziny', /Dopamina o 16:00 — 2/.test(s) && /Walka o 16:00 — 1/.test(s) && /Dopamina o 21:00 — 1/.test(s));
sprawdz('Walka to sam kontur', /fill="none" stroke="blue"/.test(s));
sprawdz('ścieżka ma opis dla czytnika', /aria-label="Dopamina w ciągu doby"/.test(s));
/* ta sama godzina na histogramie i na ścieżce stoi w tym samym miejscu */
const xHist = (D.histogram(hWpisy, KONF, { od: 7, do: 22 }).match(/<text x="([\d.]+)"[^>]*>15<\/text>/) || [])[1];
const xSciezki = (s.match(/<text x="([\d.]+)"[^>]*>15<\/text>/) || [])[1];
sprawdz('godzina 15 stoi pod sobą na histogramie i ścieżce', xHist && xHist === xSciezki, xHist + ' / ' + xSciezki);
const pusta = D.sciezka({}, rodzaje, { od: 7, do: 22, opis: 'pusto' });
sprawdz('pusta ścieżka rysuje się bez słupków', !/<rect/.test(pusta) && /<svg/.test(pusta));
