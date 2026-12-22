# Narzędzia ADHD — słowniczek

Nazwy rzeczy tak, jak mówimy o nich w rozmowie, w kodzie i w interfejsie.

## Studio danych

**Studio danych**:
Narzędzie, które tylko czyta dane innych narzędzi i pokazuje je razem na osi doby, żeby sprawdzić, kiedy i czy
pojawia się sygnał oraz co mu towarzyszy. Samo niczego nie zapisuje.
_Unikaj_: dashboard, raport, Looker

**Przebieg**:
Poziom mierzony w chwili wpisu, np. bateria albo natężenie czynnika SZOP. Ma wartość na osi Y.

**Sygnał**:
Coś, co stało się w konkretnej chwili i nie ma wartości, np. „Dopamina”, „Prawie”, „Walka”, czerwona flaga,
zamknięte zadanie z Tablicy. Liczy się, ile razy wystąpił.
_Unikaj_: zdarzenie (w interfejsie), event

**Doba skumulowana**:
Oś 0–23 godziny, na którą nakładamy wszystkie dni z wybranego zakresu. Słupek o 15:00 to suma z każdego dnia
o tej godzinie. Tak liczy już histogram w Pasku zdrowia.

**Warunek**:
Filtr, który zostawia tylko godziny, w których przebieg spełnia próg, np. „bateria < 40”. Pozwala zobaczyć sygnały
tylko przy niskiej baterii.

**Znany czas**:
Minuty, w których wiemy, jaka była bateria: wpis obowiązuje do następnego, najwyżej tyle godzin, ile „okno zmiany
baterii” w Pasku, i nigdy przez północ. Sygnał w znanym czasie ma baterię, sygnał poza nim — nie.
_Unikaj_: ekspozycja (w interfejsie)

**Para**:
Przebieg (bateria albo czynnik SZOP) i rodzaj sygnału, które Studio porównuje: jak często pojawiał się sygnał
w znanym czasie przy niskiej i przy wysokiej wartości przebiegu, w tych samych porach dnia.

**Ścieżka**:
Jeden rząd na osi doby z jednym rodzajem danych, np. ścieżka „Dopamina” pod wykresem baterii. Ścieżki włączasz
i wyłączasz.

## Relacje

- **Studio danych** pokazuje **przebiegi** i **sygnały** na wspólnej **dobie skumulowanej**, każdy rodzaj na
  swojej **ścieżce**.
- Do studia trafiają tylko dane z godziną: wpisy Paska, sygnały Dopaminy, zamknięcia zadań z Tablicy.
  WOOP i Plany Jeżeli… to… zostają poza nim.

## Przykład rozmowy

> **Ty:** „Chcę zobaczyć baterię i dopaminę bez SZOPa.”
> **Studio:** ścieżka baterii i ścieżka „Dopamina” są włączone, ścieżki czynników SZOP wyłączone. Na dobie
> skumulowanej z 30 dni widać, że sygnały „Dopamina” zbierają się po 15:00, gdy średnia bateria spada poniżej 40.
