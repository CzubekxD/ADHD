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
  ['../wspolne/odmiana.js', '../wspolne/doba.js', '../pasek/config.js', '../pasek/storage.js', 'dane.js', 'korelacje.js', '../wspolne/narzedzia.js'].forEach(f =>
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

/* --- znany czas, sygnał na godzinę i panel par --- */
function strona(dane) {
  const html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8').replace(/<script src="[^"]*"><\/script>/g, '');
  const dom = new JSDOM(html, { runScripts: 'outside-only', pretendToBeVisual: true, url: 'https://example.org/studio/' });
  const w = dom.window;
  const bledy = [];
  w.addEventListener('error', e => bledy.push(e.message));
  Object.entries(dane).forEach(([k, v]) => w.localStorage.setItem(k, JSON.stringify(v)));
  ['../wspolne/odmiana.js', '../wspolne/doba.js', '../pasek/config.js', '../pasek/storage.js', 'dane.js', 'korelacje.js', '../wspolne/narzedzia.js'].forEach(f =>
    w.eval(fs.readFileSync(path.join(__dirname, f), 'utf8')));
  try { w.eval(html.match(/<script>\n([\s\S]*?)<\/script>/)[1]); } catch (e) { bledy.push(e.message); }
  const $ = s => w.document.querySelector(s);
  return { w, $, bledy, klik: el => el.dispatchEvent(new w.MouseEvent('click', { bubbles: true })) };
}
{
  const { $, bledy, klik } = strona(DANE);
  sprawdz('ścieżki „znany czas” i „sygnał na godzinę” są na stronie', $('[data-karta="znany"] svg') && $('[data-karta="naGodzine"] svg'), bledy.join('; '));
  // dzień 1: 8:00–12:00 i 14:00–18:00 = 8 h; dzień 40 poza 30 dniami
  sprawdz('znany czas sumuje okna wpisów', /Bateria znana łącznie przez 8 h/.test($('[data-karta="znany"]').textContent), $('[data-karta="znany"] .sd-podsumowanie').textContent);
  sprawdz('przy małej liczbie dni panel mówi „za mało danych”', /Za mało danych/.test($('[data-karta="para"]').textContent) && /Brakuje jeszcze ok\. 6 dni/.test($('[data-karta="para"]').textContent),
    $('[data-karta="para"] .sd-wynik').textContent.replace(/\s+/g, ' '));
  sprawdz('panel pokazuje liczby w grupach', /Bateria poniżej 40: 2 sygnały w 4 h/.test($('[data-karta="para"]').textContent) && /Bez znanej baterii: 1 z 4/.test($('[data-karta="para"]').textContent));
  klik($('[data-filtr="warunek"][data-wartosc="niska"]'));
  sprawdz('warunek zawęża znany czas', /łącznie przez 4 h \(tylko przy wybranym warunku\)/.test($('[data-karta="znany"]').textContent));
  klik($('[data-para="przebieg"][data-wartosc="zmeczenie"]'));
  sprawdz('wybór czynnika SZOP zmienia grupy panelu', /Zmęczenie \(natężenie 3 lub więcej\): 2 sygnały/.test($('[data-karta="para"]').textContent), $('[data-karta="para"] .sd-liczby').textContent.replace(/\s+/g, ' '));
  klik($('[data-para="sygnal"][data-wartosc="zadania"]'));
  sprawdz('sygnałem mogą być zamknięte zadania', $('[data-para="sygnal"][data-wartosc="zadania"]').getAttribute('aria-pressed') === 'true' && /: 1 sygnał w 4 h znanego czasu[\s\S]*: 1 sygnał w 4 h znanego czasu[\s\S]*Bez znanej baterii: 1 z 3/.test($('[data-karta="para"]').textContent), $('[data-karta="para"] .sd-liczby').textContent.replace(/\s+/g, ' '));
  sprawdz('panel bez błędów', bledy.length === 0, bledy.join('; '));
}
{
  // 16 dni: dni parzyste rano niska bateria, po południu wysoka; nieparzyste odwrotnie.
  // Przy niskiej baterii 3 sygnały (jedna Walka), przy wysokiej co trzeci dzień jeden „Prawie”.
  const wpisy = [], syg = [];
  for (let i = 1; i <= 16; i++) {
    const [rano, popo] = i % 2 ? [70, 30] : [30, 70];
    wpisy.push({ id: 'r' + i, ts: iso(i, 8, 0), bateria: rano, szop: rano < 40 ? [{ id: 'stres', n: 4 }] : [] },
      { id: 'p' + i, ts: iso(i, 14, 0), bateria: popo, szop: popo < 40 ? [{ id: 'stres', n: 4 }] : [] });
    const niska = i % 2 ? 14 : 8;
    [1, 2, 3].forEach(g => syg.push({ id: `s${i}-${g}`, ts: lok(i, niska + g, 0), typ: g === 3 ? 'walka' : 'dopamina' }));
    if (i % 3 === 0) syg.push({ id: 'h' + i, ts: lok(i, (i % 2 ? 8 : 14) + 1, 30), typ: 'prawie' });
  }
  const { $, bledy, klik } = strona({ 'mcz.dane.v1': { wersja: 1, konfiguracja: null, dniWolne: [], wpisy }, 'dopamina-v1': { wpisy: syg } });
  const t = () => $('[data-karta="para"]').textContent.replace(/\s+/g, ' ');
  sprawdz('wyraźny związek: etykieta „Wyraźniej”', $('.sd-etykieta').dataset.poziom === 'wyrazniej', $('.sd-etykieta').textContent);
  sprawdz('wyraźny związek: zdanie „co … razy częściej” z przedziałem', /pojawiały się średnio co 1 h 20 min, przy baterii 60 i więcej średnio co/.test(t()) && /razy częściej \(prawdopodobnie między [\d,]+ a [\d,]+ razy\)/.test(t()), t().slice(0, 260));
  sprawdz('wyraźny związek: liczby z odmianą', /16 dni/.test(t()) && /48 sygnałów/.test(t()));
  sprawdz('odsetek Walki w obu grupach', /Walka wśród sygnałów: przy niskiej baterii 16 z 48 \(prawdopodobnie \d+–\d+%\), przy wysokiej 0 z 5/.test(t()), (t().match(/Walka wśród[^.]*\./) || [''])[0]);
  sprawdz('zawsze jest zdanie o kolejności, nie przyczynie', /a nie co jest przyczyną/.test(t()));
  klik($('[data-para="przebieg"][data-wartosc="stres"]'));
  // Stres jest aktywny dokładnie wtedy, gdy bateria jest niska — przy tej samej baterii nie ma czego porównać
  sprawdz('czynnik SZOP: udział sygnałów i czasu', /48 z 53 sygnałów ze znaną baterią przypadło na czas z tym czynnikiem, choć zajmował 50% znanego czasu/.test(t()), (t().match(/\d+ z \d+ sygnałów ze znaną[^.]*\./) || [''])[0]);
  sprawdz('studio na danych bez błędów', bledy.length === 0, bledy.join('; '));
}
