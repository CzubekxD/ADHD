# Licz sygnały na godzinę znanej baterii

**Najlepszą miarą związku między Baterią a sygnałami Dopaminy nie jest współczynnik korelacji, tylko częstość zdarzeń na godzinę czasu, w którym stan baterii był znany.** Porównujemy ją między niską a wysoką Baterią (iloraz częstości), a na dobie skumulowanej uzupełniamy krzywą „co działo się z Baterią w godzinach przed sygnałem”. Bateria jest wpisywana nieregularnie i ma tylko 5 poziomów. Dopamina to punkty w czasie bez wartości. Pearson albo Spearman na takich danych albo nie ma czego liczyć, albo daje liczbę, której laik nie umie przeczytać. Do tego obie serie mają rytm dobowy: Bateria spada wieczorem, a sygnały mogą wieczorem gęstnieć. Surowe porównanie pokaże wtedy „związek”, którego nie ma. Kontrola jest prosta i mieści się w zwykłym JS bez serwera: permutujemy całe dni z zachowaniem godziny zegarowej i porównujemy wieczory z wieczorami. Niepewność liczymy przedziałami Wilsona i Poissona oraz bootstrapem po dniach. Aplikacje rynkowe (Bearable, Exist, Daylio, Whoop) prawie wszystko liczą na poziomie całych dni. Ich najcenniejsza lekcja to nie metoda, tylko interfejs: siła i pewność pokazane osobno, jawne progi danych („5 tak, 5 nie”) i ręczny wybór par zamiast listy dziesiątek „odkryć”. „Studio danych” może zrobić więcej niż one, bo ma znaczniki czasu co do minuty. Zostaje uczciwe tylko wtedy, gdy każdy wynik pokazuje, ile godzin i zdarzeń za nim stoi, i mówi „szło w parze”, a nie „spowodowało”.

## Poziom nieregularny i zdarzenie punktowe łączy oś ekspozycji

Badania EMA od dawna rozdzielają dwa rodzaje pomiaru: **próbkowanie zdarzeniowe**, gdy człowiek sam zgłasza zdarzenie, i próbkowanie czasowe albo losowe, gdy stan mierzy się w „zwykłych” chwilach ([Shiffman, Stone, Hufford 2008](https://pubmed.ncbi.nlm.nih.gov/18509902/); [Trull & Ebner-Priemer 2013](https://www.ifss.kit.edu/save_ifss-alt_2014-10-17/rd_download/dokumente_ap/2013_Trull_Ebner-Priemer.pdf)). Nasze dane to dokładnie ta para. Dopamina jest czysto zdarzeniowa. Bateria jest samoinicjowana w nieregularnych chwilach. Badania palenia pokazują, dlaczego ma znaczenie, *który* stan porównujemy. Nastrój w samej chwili zapalenia prawie nie różnił się od losowych chwil (średnia korelacja wewnątrzosobnicza **poniżej 0,04**). Pierwsze załamanie abstynencji przewidywała natomiast dynamika afektu w **około 4 godzinach przed** zdarzeniem. Krótkie skoki negatywnego afektu przewidywały załamanie do 12 h później, ale już nie po 24 h ([PMC2244586](https://pmc.ncbi.nlm.nih.gov/articles/PMC2244586); [PMC3336035](https://pmc.ncbi.nlm.nih.gov/articles/PMC3336035)). Wniosek dla nas: pytanie „jaka była Bateria przed sygnałem” ma sens w oknie kilku godzin, a odczyt Baterii nie może obowiązywać bez końca.

Stąd pierwszy klocek: **oś ekspozycji**. Każdy wpis Baterii obowiązuje od swojej chwili do następnego wpisu, ale najdłużej przez H godzin, i nie przechodzi przez noc. Ten sam odcinek niesie czynniki SZOP i czerwoną flagę z tego wpisu. Czas poza takimi odcinkami to „bateria nieznana”. Ten czas nie znika, tylko liczymy go osobno. Ekspozycja rozwiązuje problem mianownika. Jeśli niska Bateria trwa dłużej, na przykład całe wieczory, to w niskiej Baterii wypadnie więcej sygnałów nawet bez żadnego związku. Iloraz częstości wymaga więc czasu ekspozycji w mianowniku obu grup ([Fay, rateratio.test](https://packages.oit.ncsu.edu/cran/web/packages/rateratio.test/vignettes/rateratio.test.pdf); [Hanley, „Intensities”](https://jhanley.biostat.mcgill.ca/bios601/2-Intensities-2012.pdf)). Badacze EMA traktują stan między pomiarami jako **częściowo obserwowany**. Ostrzegają też, że udawanie pełnej wiedzy o nim obciąża wyniki ([PMC4808622](https://pmc.ncbi.nlm.nih.gov/articles/PMC4808622); [PMC3667965](https://pmc.ncbi.nlm.nih.gov/articles/PMC3667965)). Przenoszenie ostatniej wartości z limitem (LOCF z H) to uczciwy kompromis. Nie wymyśla stanów pośrednich, co ma znaczenie przy 5 porządkowych poziomach. Nie zagląda też w przyszłość, a zaglądanie psułoby pytanie „czy stan poprzedza zdarzenie”. Żadne źródło nie podaje gotowej długości ważności odczytu. H to decyzja projektowa i powinna być ustawieniem z analizą wrażliwości. W „Pasku zdrowia × SZOP” już istnieje okno `oknoZmianyBateriiGodz = 4` h, zbieżne z 4 godzinami Shiffmana, i to ono powinno być domyślnym H.

Na tej osi działają trzy komplementarne miary. **Iloraz częstości (RR)** odpowiada na pytanie „czy sygnały pojawiają się częściej przy niskiej Baterii”: sygnały na godzinę przy Baterii 0–39 dzielone przez sygnały na godzinę przy 60–100. Przedział ufności daje metoda warunkowa. Przy łącznej liczbie zdarzeń t liczba zdarzeń w grupie niskiej ma rozkład dwumianowy z p = E_L/(E_L+E_H), więc test i przedział sprowadzają się do zwykłej proporcji ([Fay](https://packages.oit.ncsu.edu/cran/web/packages/rateratio.test/vignettes/rateratio.test.pdf); [StatsDirect](https://www.statsdirect.com/help/rates/compare_crude_incidence_rates.htm)). Druga miara to **case-crossover** (Maclure 1991). Bateria tuż przed sygnałem, czyli „okno ryzyka”, jest porównywana z Baterią tej samej osoby w oknach referencyjnych. Każdy sygnał jest własną kontrolą. Schemat najlepiej pasuje do przerywanych, krótko działających ekspozycji i nagłych zdarzeń. Okna referencyjne stratyfikowane czasowo ograniczają obciążenie trendem ([Columbia Public Health](https://www.publichealth.columbia.edu/research/population-health-methods/case-crossover-design); [PMC11115970](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC11115970/)). U nas oknem referencyjnym jest ta sama pora dnia w innych dniach. Okna „po” odpadają, bo sygnał może sam zmieniać Baterię. Trzecia miara to **krzywa wokół zdarzenia**, odpowiednik event-triggered average z neuronauki: średnia Baterii w koszykach od −6 do +6 h wokół sygnałów ([eNeuro 2022](https://www.eneuro.org/content/early/2022/05/17/ENEURO.0505-21.2022.full.pdf)). To ona najlepiej odpowiada na życzenie „pokaż, kiedy i czy pojawia się sygnał”, bo pokazuje kształt w czasie, a nie jedną liczbę.

Korelacja w klasycznym sensie zostaje miarą pomocniczą. Ma sens na poziomie dnia: Spearman między średnią albo minimalną Baterią dnia a liczbą sygnałów na godzinę znanego czasu. Druga opcja to lagowana korelacja krzyżowa na koszykach godzinowych, gdzie szczyt przy dodatnim przesunięciu znaczy „Bateria wyprzedza sygnały”. Długość przesunięcia silnie zmienia wielkość takich współczynników ([PMC6395514](https://pmc.ncbi.nlm.nih.gov/articles/PMC6395514)). Przy 5 poziomach Baterii jest też mnóstwo remisów, więc porównanie częstości w pięciu przedziałach jest czytelniejsze niż jedno ρ.

## Pora dnia podrabia związek, a doba skumulowana go demaskuje

Najgroźniejszy fałszywy wniosek w tych danych to „niska Bateria ↔ Dopamina” wytworzony samym zegarem. Wystarczy, że obie rzeczy zależą od godziny. Doba skumulowana, czyli dni nałożone na 24 h tak jak w histogramie SZOP, robi tu dwie rzeczy naraz. Jest wykresem kontekstu: widać, o której godzinie gęstnieją sygnały i jak przebiega typowa Bateria. Jest też narzędziem kontroli: skoro znamy typową Baterię o każdej godzinie, możemy liczyć odchylenie od niej zamiast surowej wartości. Rozdzielanie zmiennej powtarzanej na stałą część osoby i chwilowe odchylenie to standard analiz wewnątrzosobniczych. Bez tego wychodzą „bezsensowne wyniki”, a metoda zakłada brak trendu w czasie ([Curran & Bauer 2011](https://pmc.ncbi.nlm.nih.gov/articles/PMC3059070)). U nas centrujemy względem pory dnia: b − średnia Bateria o tej godzinie w wybranym zakresie dni.

Do testu potrzebny jest model zerowy, który zachowuje rytm dobowy obu serii. Zwykłe tasowanie obserwacji zakłada wymienialność, a szeregi czasowe jej nie mają. Permutacja blokowa zachowuje zależność wewnątrz bloków ([Mehta i in.](https://arxiv.org/abs/1908.06486)). Przesunięcie cykliczne jednej serii zachowuje jej autokorelację ([IDTxl](https://www.github.com/pwollstadt/IDTxl/wiki/Generation-of-Surrogate-Data); [Harris, shift test](https://pdf.arxiv.org/pdf/2012.06862)). Ma jednak dwie słabości. Przy krótkich nagraniach jest mało różnych przesunięć ([arXiv 1801.08881](https://arxiv.org/pdf/1801.08881)). Przy wspólnym trendzie przesunięcia cykliczne nie kontrolowały fałszywych alarmów, a pomogło dopiero ograniczenie modelu zerowego do bloków czasu ([arXiv 2604.23716](https://arxiv.org/pdf/2604.23716)). W neuronauce przesuwanie całych prób okazało się najodporniejszym surogatem, a jednorodne „rozmywanie” zdarzeń bywa złym wyborem ([arXiv 1802.06164](https://arxiv.org/pdf/1802.06164)). Najlepiej pasuje więc **permutacja dni**. Zdarzenia z dnia d kładziemy na oś Baterii innego dnia, z zachowaniem godziny zegarowej i najlepiej w obrębie tego samego typu dnia (roboczy albo wolny, jak w filtrach SZOP). To niszczy powiązanie zdarzenia ze stanem, ale zostawia rytm dobowy. Krzywa obserwowana minus średnia krzywa z permutacji daje „nadmiar ponad zegar”, czyli odpowiednik shuffle predictor z analizy JPSTH ([Gerstein](https://brainworks.biologie.uni-freiburg.de/2021/book%20chapters/Gerstein-ecn-2021.pdf)). Pas 2,5–97,5 percentyla permutacji to cieniowanie na wykresie.

Jest też droga bez losowania: **stratyfikacja**. Liczymy RR osobno w blokach doby (rano, południe, popołudnie, wieczór) i łączymy estymatorem Mantela–Haenszela dla częstości. Ten sam mechanizm rozdziela czynniki SZOP od samej niskiej Baterii. Przebodźcowanie zwykle idzie w parze z niską Baterią, więc RR Przebodźcowania liczymy w obrębie poziomów Baterii. Dopiero wtedy wiadomo, czy czynnik dodaje coś ponad „po prostu jestem wyczerpany”.

## Kilka tygodni danych jednej osoby to mniej próbek, niż się wydaje

Wpisy z jednego dnia nie są niezależne. Efektywna liczebność próby przy autokorelacji bywa dużo mniejsza od liczby wpisów ([Medrano i in.](https://www.arxiv.org/pdf/2401.02387v1)). Większość badań n-of-1 ignoruje korelację seryjną, choć w symulacjach testy bootstrapowe trzymały błąd I rodzaju lepiej niż testy Walda ([Lin i in. 2016](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC5082548/); [Tang & Landes](https://arxiv.org/abs/1904.01622v2)). Praktyczna konsekwencja: jednostką losowania jest **dzień**. Bootstrap losuje dni z powtórzeniami i daje przedziały dla RR, różnicy Baterii i ρ, a permutacja dni daje p. Dla pojedynczych proporcji, na przykład „jaki odsetek sygnałów przypadł na aktywne Przebodźcowanie”, wystarczy **przedział Wilsona**. Ma on pokrycie bliskie nominalnemu nawet przy bardzo małym n, podczas gdy zwykły przedział Walda pokrywa za mało ([Agresti & Coull 1998](https://math.unm.edu/~james/Agresti1998.pdf)).

Cztery pułapki są specyficzne dla tego narzędzia. **Braki nielosowe**: w EMA bólu przewlekłego osoby z wysokim stresem i złym nastrojem rzadziej wypełniały pomiary, a wieczorne wypełnienia były niższe niż poranne ([Ono i in. 2019](https://pmc.ncbi.nlm.nih.gov/articles/PMC6379815)). W badaniu afektu i energii wykryto braki zarówno typu MNAR, jak i MAR ([Cho i in. 2025](https://mhealth.jmir.org/2025/1/e65350)). Wyczerpana osoba z ADHD wpisze mniej Baterii, więc najniższe poziomy będą niedoreprezentowane. Dlatego udział sygnałów w czasie „nieznanym” jest wynikiem samym w sobie, a nie odpadem. **Odwrotna przyczynowość**: sygnał może skłonić do wpisu Baterii albo ją obniżyć. Wpisy dodane tuż po sygnale nie mogą udawać stanu „przed”. **Regresja do średniej**: wpis zrobiony, bo „jest bardzo źle”, zwykle poprzedza poprawę niezależnie od tego, co się stało. Na to zjawisko nie znalazłem źródła specyficznego dla samoobserwacji, to ogólna statystyka. **Mnogość porównań**: 4 czynniki × 3 typy sygnałów × kilka okien to kilkadziesiąt par, a przy 20 parach jedna średnio „wyjdzie” przypadkiem. Benjamini–Hochberg kontroluje odsetek fałszywych odkryć ([FDR](https://en.wikipedia.org/wiki/False_discovery_rate)). Dla laika prostsza i lepsza obrona to jednak **brak automatycznego rankingu**. Użytkownik sam wybiera parę, co pokrywa się z życzeniem właściciela, żeby „odklikać to, czego potrzebuję”. Guava pokazała, jak wygląda alternatywa: 51 korelacji po pół roku, część uznana przez samego autora za przypadek, w tym „precle w czekoladzie w dni z lekiem” ([Guava](https://guavahealth.com/article/what-i-found-crunching-six-months-health-data)).

Bardziej rygorystyczna droga istnieje, ale jest osobnym produktem. TummyTrials prowadził 15 pacjentów z IBS przez zaplanowany, 12-dniowy eksperyment n-of-1 zamiast szukania korelacji w archiwum. Ludzie umieli go rzetelnie przeprowadzić, ale życie psuło plan ([Karkar i in., CHI 2017](https://people.cs.umass.edu/~rkarkar/pubs/conf-chi2017-tummytrials.pdf)). Korelacja w „Studiu” powinna więc kończyć się pytaniem „chcesz to sprawdzić przez tydzień?”, a nie werdyktem.

## Aplikacje liczą na dniach, ale uczą dobrego interfejsu

| Aplikacja | Miara | Ziarnistość i lag | Próg danych | Pewność |
|---|---|---|---|---|
| Exist.io | współczynnik −1…+1 i p-value; siła w % | dzień; gdy brak związku tego samego dnia, sprawdza dzień następny; przeliczane w niedziele | brak podanego | 1–5 gwiazdek z p (5 = p wyraźnie < 0,05) |
| Bearable | % zmiany wyniku w dni z czynnikiem vs bez | dzień (energia uśredniana); opcjonalne pory PRE/AM/MID/PM | 3+3 dni, zaleca 7+7, a nawet 14 | brak testu w źródłach |
| Daylio | „Wpływ na nastrój”: z vs bez | ten sam dzień / następny / poprzedni | brak liczb | Low / Medium / High |
| Whoop | szacowany „izolowany wkład” zachowania w recovery | następny poranek | 5 „tak” + 5 „nie” w 90 dni | koszyki: istotny / zwykły / pomijalny |
| Visible | budżet PacePoints i krzywa PaceSetter w ciągu dnia | w ciągu dnia, norma do 90 dni | 4 dni | Stability Score 1–5 |

Źródła tabeli: [Exist API](https://developer.exist.io/reference/correlations/), [Exist KB](https://kb.exist.io/article/37-what-are-correlations), [Exist: wiele dni](https://kb.exist.io/article/55-will-exist-find-correlations-across-multiple-days), [Bearable Factor Effect](https://bearable.app/support/howto/the-factor-effect-report/), [Bearable: jak szukać korelacji](https://bearable.app/support/howto/how-to-find-correlations/), [Bearable: pory dnia](https://bearable.app/support/howto/log-when-a-factor-happened/), [Daylio FAQ](https://daylio.net/faq/docs/daylio-faq/about/activity-and-mood-statistics/), [Whoop](https://whoop.com/eu/en/thelocker/monthly-performance-assessment-now-features-enhanced-recovery-analysis), [Visible](https://help.makevisible.com/en/articles/9562114-pacepoints-and-pacesetter).

Z tej tabeli płyną trzy nauki. Pierwsza: **nikt nie robi tego, co chcemy zrobić**. Bearable schodzi najwyżej do czterech pór dnia i sam przyznaje, że pory poprawiają korelacje tego samego dnia, ale mogą osłabiać te z dnia następnego ([Bearable](https://bearable.app/support/troubleshooting/my-correlations-are-wrong-dont-make-sense/)). Analiza z dokładnością do godziny, z ekspozycją, to dla „Studia” przewaga, a nie odstępstwo od praktyki. Najbliższy jest Visible, którego PaceSetter to skumulowana krzywa w ciągu dnia na tle linii odniesienia. To ten sam gest co doba skumulowana z tłem z permutacji. Druga: **siła i pewność to dwie osie**. Exist mówi wprost, że „bardzo silna zależność może mieć bardzo niską pewność, jeśli danych jest mało” ([Exist KB](https://kb.exist.io/article/37-what-are-correlations)). Gwiazdki wyliczone z p są jednak nieprzejrzyste. Liczby dni i zdarzeń obok wyniku mówią więcej. Trzecia: **czynnik bez grupy porównawczej kłamie**. Użytkownik Whoopa z lekami na ADHD miał 25 „tak” i 0 „nie”, a aplikacja i tak „szacowała wpływ” ([Whoop Community](https://community.whoop.com/t/issues-with-insights-impacts-accuracy/929)). W naszym przypadku to czynnik SZOP aktywny prawie zawsze albo Bateria, która nigdy nie bywa wysoka. Wynik trzeba wtedy zablokować i powiedzieć dlaczego. Recenzja How We Feel dokłada lekcję o przypisaniu do okna. Drzemka przepisała sen we wcześniejszych wpisach i zepsuła analizę ([App Store](https://apps.apple.com/us/app/-/id1562706384)). Reguła „dnia” i granicy nocy musi być stała i jawna.

## Laik rozumie „6 z 9 razy”, nie „r = 0,42”

Częstości naturalne potroiły odsetek poprawnych wniosków w klasycznym eksperymencie, z 16% do 46% ([Gigerenzer & Hoffrage 1995](https://pages.ucsd.edu/~scoulson/203/GG_How_1995.pdf)). Replikacje pokazują jednak węższy efekt ([PMC4604268](https://pmc.ncbi.nlm.nih.gov/articles/PMC4604268)). Formaty względne („2,7× częściej”) wyolbrzymiają efekt, więc zawsze stoją obok liczb bezwzględnych ze wspólnym mianownikiem ([Spiegelhalter](https://plus.maths.org/issue50/risk); [Heart 2020](https://heart.bmj.com/content/early/2020/08/11/heartjnl-2020-317593.full.pdf)). Tablice ikon usuwają zaniedbywanie mianownika u osób o niskiej i wysokiej sprawności liczbowej ([Garcia-Retamero & Galesic 2009](https://pmc.ncbi.nlm.nih.gov/articles/PMC2775772)). Liczbowa niepewność prawie nie obniża zaufania, w przeciwieństwie do słownego mętnienia. Tak wyszło w pięciu eksperymentach z 5780 osobami ([van der Bles i in., PNAS 2020](https://www.repository.cam.ac.uk/handle/1810/304699)). Dyskretne kropki zamiast gęstości poprawiają szacunki i decyzje ([Kay i in., CHI 2016](https://idl.uw.edu/papers/when-ish-is-my-bus); [Fernandes i in., CHI 2018](https://www.hullmanlab.northwestern.edu/paper%20discrete-outcome/2018/01/01/uncertainty-bus.html)). Pozycja na wspólnej skali jest odczytywana najdokładniej ([Cleveland & McGill 1984](https://vis.pku.edu.cn/course/visclass_f25/material/Graphical_perception.pdf)). Wykres z dwiema osiami Y pozwala skalowaniem „narysować” nieistniejącą korelację ([ONS](https://digitalblog.ons.gov.uk/2019/07/03/dueling-with-axis-the-problems-with-dual-axis-charts)).

Dla „Studia” wynikają z tego ścieżki, a nie nakładki. Każda seria dostaje własny pas na wspólnej osi 24 h. Wyjątkiem jest linia średniej Baterii nad słupkami SZOP, już znana z Paska i ze stałą skalą 0–100. Wynik pary to zdanie z liczbami bezwzględnymi, liczba względna w nawiasie, przedział „od–do” słowami i liczba godzin oraz dni pod spodem. Samoobserwacja u osób z ADHD i autyzmem wymaga dużej pracy interpretacyjnej i emocjonalnej ([Rudberg Selin i in. 2026](https://arxiv.org/abs/2603.22609)). Codzienne śledzenie nastroju bywa też odbierane jako przypominanie o chorobie ([JMIR Mental Health 2026](https://mental.jmir.org/2026/1/e84020/PDF)). Dlatego język ma być neutralny. Bez „uzależnienia”, „problemu”, „ryzyka”, „porażki”. „Dopamina” nie jest na czerwono, a „walka” nie dostaje pucharu. Brak danych to „za mało, żeby coś powiedzieć”, a nie „nie uzupełniłeś”. Polskie sformułowania w rekomendacji to propozycje do sprawdzenia z użytkownikami. Nie znalazłem polskojęzycznych badań komunikacji ryzyka.

## Rekomendacja: co zaimplementować w „Studiu danych”

Poniższe to plan do wdrożenia w plain JS, w module bez DOM, testowalnym w jsdom. Wzory są standardowe. Progi i wartości domyślne to decyzje projektowe oparte na źródłach powyżej i mają być widoczne w ustawieniach.

### Dane wejściowe i doba

Bateria to wpis z `ts`, przedziałem `b0…b4` (wartość obliczeniowa = `srodek`: 10/30/50/70/90), listą `szop` z natężeniem `n` 1–5 (z regułą `liczTylkoPotwierdzone` jak w Pasku) i `czerwonaFlaga`. Dopamina to zdarzenie `{id, ts, typ}` z typem `dopamina | prawie | walka`. Ustawienia osi bierzemy z Paska: zakres godzin `histogram.domyslnyZakres` (7–22, rozszerzany o godziny z danymi), waga SZOP = suma natężeń, filtry zakresu dat i typu dnia (roboczy/wolny), `oknoZmianyBateriiGodz` = 4 h jako domyślne H. Granica doby to północ lokalna. Odczyt nie przechodzi przez północ ani przez przerwę dłuższą niż H.

### Ścieżki doby skumulowanej (D = liczba dni w zakresie)

| Ścieżka | Co w koszyku godziny g (0–23) | Rysunek |
|---|---|---|
| Bateria | średnia `srodek` wpisów o g; liczba wpisów jako podpis | linia z kropkami, skala 0–100 |
| SZOP | suma natężeń per czynnik o g (jak histogram Paska) | słupki skumulowane, kolory z `KONF.szop` |
| Czerwone flagi | liczba flag o g | ▲ nad słupkiem |
| Dopamina | liczba zdarzeń per typ o g | słupki skumulowane albo kropki per typ |
| Znany czas | godziny ekspozycji E_g, czyli suma długości odcinków LOCF w g | cienki pas; szary, gdy E_g < 1 h |
| Sygnał na godzinę | λ_g = X_g / E_g z pasem permutacji | opcjonalna linia, tylko gdy E_g ≥ 2 h |

Ostatnia ścieżka odpowiada na „kiedy i czy pojawia się sygnał”. Odróżnia „o 21 jest dużo sygnałów, bo o 21 zawsze jestem przy telefonie” od „o 21 sygnałów jest więcej, niż wynika z tego, ile czasu wtedy obserwuję”.

### Oś ekspozycji

```
odcinek(i) = [t_i, min(t_{i+1}, t_i + H, północ_po_t_i))   // H domyślnie 4 h; do wyboru 2/3/4/6
stan(odcinek) = { poziom: b_i, szop: {f: n_f}, flaga }
zdarzenie τ ma stan = odcinek zawierający τ; brak → „nieznany”
wyklucz z „przed”: wpisy Baterii w ciągu 10 min PO zdarzeniu (analiza wrażliwości: z nimi i bez)
```

### Panel par: Bateria × Dopamina

Główna liczba to iloraz częstości. Niska = b0+b1, wysoka = b3+b4, b2 osobno. Dodatkowo podajemy λ dla każdego z 5 poziomów i każdego typu sygnału.

```
λ_L = X_L / E_L,  λ_H = X_H / E_H   (sygnałów na godzinę)
RR  = λ_L / λ_H
CI95 (Wald na logu, z korektą 0,5 gdy X=0):  exp( ln RR ± 1,96·√(1/X_L + 1/X_H) )
test dokładny:  X_L | t ~ Binomial(t = X_L+X_H, p0 = E_L/(E_L+E_H))   → p dwustronne pętlą
CI dla pojedynczej λ (Byar):  dół = x·(1 − 1/(9x) − z/(3√x))³ / E;  góra = (x+1)·(1 − 1/(9(x+1)) + z/(3√(x+1)))³ / E;  x=0 → góra = 3,689 / E
kontrola pory dnia (Mantel–Haenszel po blokach s: 6–11, 11–15, 15–19, 19–24):
RR_MH = Σ_s (X_Ls·E_Hs/E_s) / Σ_s (X_Hs·E_Ls/E_s)
```

Uzupełnieniem jest różnica case-crossover i krzywa wokół zdarzenia:

```
B_przed(τ) = ostatni odczyt w [τ−W, τ)   (W = H)
B_ref(τ)   = średnia odczytów o tej samej godzinie ±W/2 w innych dniach tego samego typu dnia
Δ = średnia_τ (B_przed − B_ref)      → „przed sygnałem Bateria była o |Δ| niższa niż zwykle o tej porze”
krzywa(k) dla k = −6…+6 h:  średnia (b − średnia_b_o_tej_godzinie) odczytów w [τ+k, τ+k+1)
```

Wśród sygnałów liczymy też **odsetek walk**: walka / (dopamina + prawie + walka) przy niskiej i wysokiej Baterii, z przedziałem Wilsona:

```
p̂ = x/n;  środek = (p̂ + z²/2n)/(1 + z²/n);  połowa = z·√(p̂(1−p̂)/n + z²/4n²)/(1 + z²/n);  z = 1,96
```

### Panel par: SZOP × Dopamina

Ta sama maszyneria. Czynnik f jest „aktywny”, gdy n_f ≥ 3 (próg do wyboru: ≥1 albo ≥4). Ekspozycję dzielimy na „f aktywny” i „f nieaktywny” w znanym czasie. Druga para to **obciążenie SZOP** (suma natężeń wpisu) w trzech klasach: 0–3, 4–7, ≥8. Trzecia to czerwona flaga tak/nie. Czynnik liczymy zawsze też w obrębie poziomów Baterii (RR_MH z warstwami b0…b4), żeby było widać, czy dodaje coś ponad niską Baterię. Wersja dla człowieka: „X% sygnałów przypadło na czas z aktywnym Przebodźcowaniem, choć trwało ono Y% znanego czasu”.

### Niepewność i model zerowy

```
bootstrap po dniach: B = 1000; losuj D dni z powtórzeniami; licz RR / Δ / krzywą; CI = percentyle 2,5 i 97,5
permutacja dni: B = 999; zdarzenia dnia d → oś Baterii dnia π(d), ta sama godzina, π w obrębie typu dnia
p = (1 + #{|ln RR_perm| ≥ |ln RR_obs|}) / (1 + B)
pas na krzywych = percentyle 2,5–97,5 permutacji; „nadmiar” = obserwowana − średnia permutacji
ziarno losowania stałe (np. z zakresu dat), żeby wynik nie skakał przy odświeżeniu
```

Na telefonie to ułamek sekundy dla kilkuset zdarzeń. Gdy D < 7, permutacji jest za mało na sensowny test i wtedy go nie pokazujemy.

### Progi pokazywania (wzorowane na Whoop 5+5 i Bearable 7+7 oraz 14)

| Etykieta | Warunek (wszystkie naraz) | Co widać |
|---|---|---|
| Za mało danych | D < 7 albo E_L lub E_H < 5 h, albo X_L + X_H < 10, albo któraś grupa ma < 3 dni | tylko liczniki: „brakuje jeszcze ok. N dni” |
| Wstępnie | D ≥ 7, E w każdej grupie ≥ 5 h, X ≥ 10 łącznie | wynik i przedział, szary opis „może się zmienić” |
| Wyraźniej | D ≥ 14, E w każdej grupie ≥ 10 h, X ≥ 20, przedział bootstrap nie obejmuje 1 i p_perm < 0,05 | wynik w kolorze kategorii |
| Ostrzeżenie | > 30% sygnałów w czasie „nieznanym” albo czynnik aktywny w > 90% lub < 10% znanego czasu | baner nad wynikiem |

### Teksty (z `ile()` z `wspolne/odmiana.js`)

Wynik: „Przy niskiej Baterii sygnały pojawiały się średnio co 1 h 15 min, przy wysokiej co 3 h 20 min (ok. 2,7 razy częściej; prawdopodobnie między 1,6 a 4,5 razy). Porównujemy te same pory dnia. Za wynikiem stoi 14 dni, 22 godziny znanej Baterii i 31 sygnałów.” Pewność: „Taki wzór pojawił się w 4 na 1000 przemieszanych wersji Twoich dni.” Kierunek: „Wykres pokazuje kolejność, nie przyczynę. Najpierw spadała Bateria, potem był sygnał, ale mogło też być odwrotnie.” Brak danych: „Za mało danych, żeby coś powiedzieć. Brakuje jeszcze ok. 4 dni z wpisami Baterii.” Braki: „W dni z niską Baterią wpisów bywa mniej. Wynik może je pomijać.” Domyślnie panel pokazuje jedną parę, czyli niską vs wysoką Baterię × wszystkie sygnały. Resztę użytkownik dokłada sam. Nie ma listy „najsilniejszych związków”.

### Szkic jądra w JS

```js
const Z = 1.96;
function wilson(x, n) { if (!n) return null; const p = x / n, d = 1 + Z*Z/n;
  const s = (p + Z*Z/(2*n)) / d, h = Z * Math.sqrt(p*(1-p)/n + Z*Z/(4*n*n)) / d; return [s - h, s + h]; }
function przedzialPoissona(x, E) { if (x === 0) return [0, 3.689 / E];
  const dol = x * (1 - 1/(9*x) - Z/(3*Math.sqrt(x))) ** 3, y = x + 1;
  const gora = y * (1 - 1/(9*y) + Z/(3*Math.sqrt(y))) ** 3; return [dol / E, gora / E]; }
function ilorazCzestosci(xL, eL, xH, eH) { const a = xL || 0.5, b = xH || 0.5;
  const rr = (a/eL) / (b/eH), se = Math.sqrt(1/a + 1/b);
  return { rr, ci: [rr * Math.exp(-Z*se), rr * Math.exp(Z*se)] }; }
function rrMH(warstwy) { let l = 0, m = 0; // warstwy: [{xL,eL,xH,eH}]
  for (const w of warstwy) { const e = w.eL + w.eH; if (!e) continue; l += w.xL*w.eH/e; m += w.xH*w.eL/e; }
  return m ? l / m : null; }
```

## Conclusion

Nie trzeba wybierać między uczciwą statystyką a czytelnym ekranem. Ta sama oś ekspozycji, czyli „ile godzin Bateria była znana i jaka”, jest jednocześnie poprawnym mianownikiem i najprostszym wyjaśnieniem dla człowieka („sygnał co godzinę zamiast co trzy”). Ta sama doba skumulowana, która w Pasku pokazuje SZOP, staje się w „Studiu” kontrolą zakłócenia przez zegar, gdy dołożymy do niej znany czas i pas z permutacji dni. Najbardziej niedoceniany wynik nie dotyczy związku, tylko braków: jeśli duża część sygnałów wpada w czas bez Baterii, to jest informacja o tym, *kiedy* człowiek przestaje się obserwować. Najpewniej są to chwile niskiej Baterii.

Największa niewiadoma to H, czyli jak długo wpis Baterii „obowiązuje”. Żadne źródło tego nie rozstrzyga. Wynik, który zmienia znak przy H = 2 h i H = 6 h, nie jest wynikiem, i taki test wrażliwości warto pokazywać zawsze. Drugi krok po korelacjach to nie mocniejsza statystyka, tylko zaproszenie do małego eksperymentu w stylu TummyTrials. Dopiero ono może zamienić „szło w parze” w „u mnie działa”.
