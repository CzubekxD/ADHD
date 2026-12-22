/* Przykładowe dane dla strażnika stron: każde narzędzie ma coś do pokazania (widżety, karteczki, niepowodzenia).
   Daty liczone od stałego „dziś” strażnika (wtorek 20.10.2026, 14:00 — pora „Popołudnie”). */
const TERAZ = new Date('2026-10-20T14:00:00+02:00').getTime();
const DZIEN = 864e5;
const dzien = i => new Date(TERAZ - i * DZIEN).toISOString().slice(0, 10);
/* czas lokalny RRRR-MM-DDTGG:MM, i dni przed „dziś” strażnika — tak zapisuje Dopamina */
const lok = (i, g, m) => dzien(i) + 'T' + String(g).padStart(2, '0') + ':' + String(m).padStart(2, '0');
const iso = i => new Date(TERAZ - i * DZIEN).toISOString();

module.exports = {
  TERAZ,
  DANE: {
    'plany-jezeli-v1': { plans: [{ id: 'p1', root: { text: 'mam ochotę kupić coś impulsywnie', kids: [] }, runs: [{ at: TERAZ - 2 * DZIEN, ok: false }, { at: TERAZ - 4 * DZIEN, ok: true }], drill: { ok: 0, miss: 0 } }] },
    'woop-v1': { items: [{ id: 'w1', wish: 'Regularnie czytać wieczorem', outcome: 'spokój przed snem', obstacle: 'telefon w łóżku', plan: 'odkładam telefon do kuchni', updated: TERAZ, checks: { [dzien(0)]: 'ok', [dzien(2)]: 'miss', [dzien(3)]: 'ok', [dzien(5)]: 'skip' } }] },
    'mcz.dane.v1': { wpisy: [{ id: 'b1', ts: iso(3), bateria: 70, szop: [{ id: 'stres', n: 2 }] }, { id: 'b3', ts: new Date(TERAZ - DZIEN - 22 * 60e3).toISOString(), bateria: 30, szop: [{ id: 'zmeczenie', n: 4 }] }, { id: 'b2', ts: new Date(TERAZ - 2 * 3600e3).toISOString(), bateria: 50, czerwonaFlaga: true }] },
    'tablica-scoringowa-v1': { today: { date: dzien(1), tasks: [] }, history: [{ date: dzien(1), closes: [[3, 600], [8, 975]] }] },
    'skrzynka-v1': { kartki: [{ id: 'k1', tekst: 'nakręcanie się', dodano: iso(1) }, { id: 'k2', tekst: 'zadzwonić do dentysty', dodano: iso(4) }] },
    'dopamina-v1': { wpisy: [
      { id: 'd1', ts: lok(2, 21, 40), typ: 'dopamina' }, { id: 'd2', ts: lok(1, 16, 5), typ: 'walka' }, { id: 'd3', ts: lok(1, 16, 30), typ: 'prawie' },
      { id: 'd4', ts: lok(0, 11, 15), typ: 'prawie' }, { id: 'd5', ts: lok(0, 13, 10), typ: 'dopamina' }] },
    'adhd.kopia.ostatnia': iso(0)
  }
};
