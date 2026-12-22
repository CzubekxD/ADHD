/* Studio danych: zbieranie danych z Paska, Dopaminy i Tablicy, filtry, warunek na baterii i ścieżki na stronie.
   Uruchomienie: node studio/test.js (potrzebny jsdom, jak w pasek/test.js). */
const fs = require('fs');
const path = require('path');
const { JSDOM } = require('jsdom');

function sprawdz(nazwa, warunek, dodatek) {
  console.log((warunek ? '  ok  ' : ' BŁĄD ') + nazwa + (dodatek ? ' — ' + dodatek : ''));
  if (!warunek) process.exitCode = 1;
}
const dwie = n => String(n).padStart(2, '0');
const DZIS = new Date(); DZIS.setHours(12, 0, 0, 0);
const dzien = i => { const d = new Date(DZIS); d.setDate(d.getDate() - i); return d.getFullYear() + '-' + dwie(d.getMonth() + 1) + '-' + dwie(d.getDate()); };
const lok = (i, g, m) => dzien(i) + 'T' + dwie(g) + ':' + dwie(m);
const iso = (i, g, m) => new Date(lok(i, g, m)).toISOString();

const DANE = {
  'mcz.dane.v1': { wersja: 1, konfiguracja: null, dniWolne: [], wpisy: [
    { id: 'a', ts: iso(1, 8, 0), bateria: 70, szop: [{ id: 'stres', n: 2 }] },
    { id: 'b', ts: iso(1, 14, 0), bateria: 30, szop: [{ id: 'zmeczenie', n: 4 }], czerwonaFlaga: true },
    { id: 'c', ts: iso(40, 9, 0), bateria: 90, szop: [] }
  ] },
  'dopamina-v1': { wpisy: [
    { id: 'd1', ts: lok(1, 9, 30), typ: 'dopamina' },   // bateria 70 (wysoka)
    { id: 'd2', ts: lok(1, 15, 10), typ: 'walka' },     // bateria 30 (niska)
    { id: 'd3', ts: lok(1, 16, 0), typ: 'prawie' },     // bateria 30 (niska)
    { id: 'd4', ts: lok(1, 21, 0), typ: 'dopamina' },   // ponad 4 h od wpisu — bateria nieznana
    { id: 'd5', ts: lok(40, 10, 0), typ: 'dopamina' },  // poza 30 dniami
    { id: 'zly', ts: lok(1, 10, 0), typ: 'cos' }
  ] },
  'tablica-scoringowa-v1': {
    history: [{ date: dzien(1), closes: [[3, 600], [8, 975]] }],
    today: { date: dzien(0), tasks: [{ id: 't1', done: true, doneAt: iso(0, 11, 20) }, { id: 't2', done: false }] }
  }
};

/* --- moduł danych --- */
{
  const dom = new JSDOM('<!DOCTYPE html><body></body>', { runScripts: 'outside-only', url: 'https://example.org/' });
  const w = dom.window;
  Object.entries(DANE).forEach(([k, v]) => w.localStorage.setItem(k, JSON.stringify(v)));
  ['../wspolne/doba.js', '../pasek/config.js', '../pasek/storage.js', 'dane.js'].forEach(f => w.eval(fs.readFileSync(path.join(__dirname, f), 'utf8')));
  const S = w.StudioDane;
  const Z = S.zbierz(w.Magazyn, w.localStorage);
  sprawdz('zbiera wpisy Paska, sygnały Dopaminy i zamknięcia Tablicy', Z.pasek.length === 3 && Z.dopamina.length === 5 && Z.zadania.length === 3,
    [Z.pasek.length, Z.dopamina.length, Z.zadania.length].join('/'));
  sprawdz('zamknięcie z historii ma godzinę z minuty doby', Z.zadania.some(z => z.ts === dzien(1) + 'T16:15'));
  sprawdz('dzisiejsze zamknięcie bierze godzinę z doneAt', Z.zadania.some(z => z.ts === lok(0, 11, 20)));

  const f = (zakres, warunek, typDnia) => S.filtruj(Z, { zakres, warunek, typDnia: typDnia || 'wszystkie' }, DZIS);
  const wszystko = f('30dni', 'brak');
  sprawdz('30 dni pomija starsze wpisy', wszystko.pasek.length === 2 && wszystko.dopamina.length === 4);
  sprawdz('„wszystko” bierze też stare', f('wszystko', 'brak').dopamina.length === 5);
  sprawdz('czerwone flagi biorą się z wpisów Paska', wszystko.flagi.length === 1);
  const niska = f('30dni', 'niska');
  sprawdz('przy niskiej baterii zostają sygnały po wpisie 30', niska.dopamina.map(s => s.id).join() === 'd2,d3', niska.dopamina.map(s => s.id).join());
  sprawdz('sygnał bez znanej baterii jest liczony jako pominięty', niska.pominiete.dopamina.map(s => s.id).join() === 'd4', niska.pominiete.dopamina.map(s => s.id).join());
  sprawdz('wpisy Paska filtrują się po własnej baterii', niska.pasek.map(w => w.id).join() === 'b');
  const wysoka = f('30dni', 'wysoka');
  sprawdz('przy wysokiej baterii zostaje sygnał po wpisie 70', wysoka.dopamina.map(s => s.id).join() === 'd1');
  sprawdz('zamknięcie o 10:00 dzieje się przy wysokiej baterii', wysoka.zadania.length === 1);
  const k = S.kolumny(wszystko.dopamina);
  sprawdz('kolumny liczą sygnały według godziny i rodzaju', k[15].walka === 1 && k[16].prawie === 1 && k[9].dopamina === 1);
}

/* --- strona --- */
{
  const html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8')
    .replace(/<script src="[^"]*"><\/script>/g, '');   // skrypty ładujemy ręcznie, poniżej
  const dom = new JSDOM(html, { runScripts: 'outside-only', pretendToBeVisual: true, url: 'https://example.org/studio/' });
  const w = dom.window;
  const bledy = [];
  w.addEventListener('error', e => bledy.push(e.message));
  Object.entries(DANE).forEach(([k, v]) => w.localStorage.setItem(k, JSON.stringify(v)));
  ['../wspolne/odmiana.js', '../wspolne/doba.js', '../pasek/config.js', '../pasek/storage.js', 'dane.js', '../wspolne/narzedzia.js'].forEach(f =>
    w.eval(fs.readFileSync(path.join(__dirname, f), 'utf8')));
  const skrypt = html.match(/<script>\n([\s\S]*?)<\/script>/)[1];
  try { w.eval(skrypt); } catch (e) { bledy.push(e.message); }
  const d = w.document;
  const $ = s => d.querySelector(s);
  const klik = el => el.dispatchEvent(new w.MouseEvent('click', { bubbles: true }));

  sprawdz('strona rysuje się bez błędów', bledy.length === 0, bledy.join('; '));
  sprawdz('są cztery ścieżki', ['pasek', 'dopamina', 'flagi', 'zadania'].every(id => $(`[data-karta="${id}"] svg`)));
  sprawdz('wszystkie ścieżki mają ten sam zakres godzin', new Set([...d.querySelectorAll('.sd-wykres svg')].map(s =>
    [...s.querySelectorAll('text')].filter(t => /^\d+$/.test(t.textContent) && Number(t.getAttribute('y')) > 100).map(t => t.getAttribute('x') + ':' + t.textContent).slice(-1)[0])).size === 1);
  sprawdz('podsumowanie Dopaminy liczy sygnały z odmianą', /4 sygnały: Dopamina 2 · Prawie 1 · Walka 1/.test($('[data-karta="dopamina"]').textContent), $('[data-karta="dopamina"] .sd-podsumowanie').textContent);

  klik($('[data-rodzaj="walka"]'));
  sprawdz('wyłączona „Walka” znika ze ścieżki', !/Walka o/.test($('[data-karta="dopamina"] svg').innerHTML) && $('[data-rodzaj="walka"]').getAttribute('aria-pressed') === 'false');
  klik($('[data-rodzaj="stres"]')); klik($('[data-rodzaj="zmeczenie"]')); klik($('[data-rodzaj="oczekiwania"]')); klik($('[data-rodzaj="przebodzcowanie"]'));
  sprawdz('„bez SZOPa” zostawia samą baterię', !$('[data-karta="pasek"] svg rect') && $('[data-karta="pasek"] svg polyline'));
  klik($('[data-sciezka="flagi"]'));
  sprawdz('wyłączona ścieżka chowa wykres, a przełącznik zostaje', !$('[data-karta="flagi"] svg') && $('[data-sciezka="flagi"]').getAttribute('aria-checked') === 'false');

  klik($('[data-filtr="warunek"][data-wartosc="niska"]'));
  const txt = $('[data-karta="dopamina"] .sd-podsumowanie').textContent;
  sprawdz('warunek „bateria poniżej 40” zostawia sygnały po niskiej baterii', /1 sygnał: Dopamina 0 · Prawie 1/.test(txt), txt);
  sprawdz('studio mówi, ile sygnałów pominęło', /Bez znanej baterii: 1 sygnał \(nie pokazujemy\)/.test(txt));
  sprawdz('przy warunku jest wyjaśnienie okna baterii', /najwyżej\s+4 godziny wcześniej/.test($('#widok').textContent));

  /* studio niczego nie zapisuje */
  const przed = JSON.stringify(Object.keys(DANE).map(k => w.localStorage.getItem(k)));
  klik($('[data-filtr="zakres"][data-wartosc="7dni"]'));
  sprawdz('klikanie niczego nie zapisuje', JSON.stringify(Object.keys(DANE).map(k => w.localStorage.getItem(k))) === przed && w.localStorage.length === Object.keys(DANE).length);

  /* bez danych: każda ścieżka mówi, skąd je wziąć */
  w.localStorage.clear();
  w.dispatchEvent(new w.StorageEvent('storage', { key: 'mcz.dane.v1' }));
  sprawdz('bez danych ścieżki prowadzą do narzędzi', $('[data-karta="pasek"] a[href="../pasek/"]') && $('[data-karta="dopamina"] a[href="../dopamina/"]') && $('[data-karta="zadania"] a[href="../tablica/"]'));
  sprawdz('wpis w rejestrze bez klucza danych', (() => { const n = w.NARZEDZIA.find(x => x.id === 'studio'); return n && !n.klucz && n.href === 'studio/'; })());
}
